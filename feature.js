(() => {
  "use strict";

  const Engine = window.DotMatrixEngine;
  if (!Engine) return;

  const LANDMARK_INDEX = {
    log: 1,
    review: 2,
    body: 3,
    projects: 4,
    style: 5,
    archive: 6,
    receipts: 7,
    coach: 8,
    overall: 9
  };

  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  let isTransitioning = false;
  let currentSlug = document.body.dataset.feature || "log";
  let cameraX = LANDMARK_INDEX[currentSlug] || 1;
  let targetCameraX = cameraX;
  let autoStart = performance.now();
  let isManualScrub = false;
  let manualP = 0.80;
  let sceneOpts = { variant: "flash", angle: "overhang", dayMode: "weekday", paper: "paper", receiptMode: "session" };

  function getControls() {
    return {
      worldCanvas: document.getElementById("world-canvas"),
      cluster: document.querySelector(".fp-float-cluster"),
      scrub: document.getElementById("fp-scrub"),
      replayBtn: document.getElementById("fp-replay"),
      variantWrap: document.getElementById("fp-variants")
    };
  }

  function renderVariantButtons() {
    const { variantWrap } = getControls();
    if (!variantWrap) return;

    if (currentSlug === "log") {
      variantWrap.innerHTML = [
        { k: "flash", label: "Flash" },
        { k: "sent", label: "Sent" },
        { k: "attempt", label: "Attempt" },
        { k: "project", label: "Project" }
      ]
        .map(
          (v) =>
            `<button type="button" class="fp-pill-btn${sceneOpts.variant === v.k ? " is-active" : ""}" data-variant="${v.k}">${v.label}</button>`
        )
        .join("");
      variantWrap.querySelectorAll("button").forEach((b) => {
        b.onclick = () => {
          sceneOpts.variant = b.dataset.variant;
          renderVariantButtons();
        };
      });
    } else if (currentSlug === "projects") {
      variantWrap.innerHTML = [
        { k: "slab", label: "Slab" },
        { k: "vertical", label: "Vertical" },
        { k: "overhang", label: "Overhang" },
        { k: "roof", label: "Roof" }
      ]
        .map(
          (v) =>
            `<button type="button" class="fp-pill-btn${sceneOpts.angle === v.k ? " is-active" : ""}" data-angle="${v.k}">${v.label}</button>`
        )
        .join("");
      variantWrap.querySelectorAll("button").forEach((b) => {
        b.onclick = () => {
          sceneOpts.angle = b.dataset.angle;
          renderVariantButtons();
        };
      });
    } else if (currentSlug === "receipts") {
      const paperBtns = [
        { k: "paper", label: "Paper" },
        { k: "carbon", label: "Carbon" }
      ]
        .map(
          (v) =>
            `<button type="button" class="fp-pill-btn${sceneOpts.paper === v.k ? " is-active" : ""}" data-paper="${v.k}">${v.label}</button>`
        )
        .join("");
      const modeBtns = [
        { k: "session", label: "Session" },
        { k: "climb", label: "Climb Ticket" }
      ]
        .map(
          (v) =>
            `<button type="button" class="fp-pill-btn${sceneOpts.receiptMode === v.k ? " is-active" : ""}" data-rmode="${v.k}">${v.label}</button>`
        )
        .join("");
      variantWrap.innerHTML = paperBtns + modeBtns;
      variantWrap.querySelectorAll("button[data-paper]").forEach((b) => {
        b.onclick = () => {
          sceneOpts.paper = b.dataset.paper;
          renderVariantButtons();
        };
      });
      variantWrap.querySelectorAll("button[data-rmode]").forEach((b) => {
        b.onclick = () => {
          sceneOpts.receiptMode = b.dataset.rmode;
          renderVariantButtons();
        };
      });
    } else if (currentSlug === "overall") {
      variantWrap.innerHTML = [
        { k: "weekday", label: "Weekdays" },
        { k: "weekend", label: "Weekends" }
      ]
        .map(
          (v) =>
            `<button type="button" class="fp-pill-btn${sceneOpts.dayMode === v.k ? " is-active" : ""}" data-day="${v.k}">${v.label}</button>`
        )
        .join("");
      variantWrap.querySelectorAll("button").forEach((b) => {
        b.onclick = () => {
          sceneOpts.dayMode = b.dataset.day;
          renderVariantButtons();
        };
      });
    } else {
      variantWrap.innerHTML = "";
    }
  }

  function bindInteractiveControls() {
    const { scrub, replayBtn } = getControls();
    if (scrub) {
      scrub.oninput = () => {
        isManualScrub = true;
        manualP = Number(scrub.value) / 100;
      };
    }
    if (replayBtn) {
      replayBtn.onclick = () => {
        isManualScrub = false;
        autoStart = performance.now();
      };
    }
    renderVariantButtons();
  }

  function loop(nowMs) {
    const { worldCanvas, cluster, scrub } = getControls();
    const nowSec = mqReduce.matches ? 0 : nowMs / 1000;

    let p = manualP;
    if (!isManualScrub) {
      if (mqReduce.matches) {
        p = 0.80;
      } else {
        const cycle = ((nowMs - autoStart) % 4200) / 4200;
        const t = cycle < 0.76 ? cycle / 0.76 : 1;
        p = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }
      if (scrub) scrub.value = String(Math.round(p * 100));
    }

    cameraX += (targetCameraX - cameraX) * 0.08;
    if (Math.abs(targetCameraX - cameraX) < 0.002) cameraX = targetCameraX;

    if (worldCanvas) {
      const worldFit = Engine.syncCanvasSize(worldCanvas);
      if (worldFit) {
        Engine.renderOutdoorWorld(worldFit.ctx, worldFit.w, worldFit.h, cameraX, nowSec, (LANDMARK_INDEX[currentSlug] || 1) - 1, p);
      }
    }

    if (cluster) {
      cluster.querySelectorAll("canvas[data-widget]").forEach((cv) => {
        const fit = Engine.syncCanvasSize(cv);
        if (fit) {
          Engine.renderWidget(cv.dataset.widget, fit.ctx, fit.w, fit.h, p, nowSec, sceneOpts);
        }
      });

      const readouts = Engine.getLiveReadouts(currentSlug, p, sceneOpts);
      const islandTxt = cluster.querySelector("[data-live='island']");
      const islandDot = cluster.querySelector("[data-live-dot]");
      if (islandTxt && readouts.island) islandTxt.textContent = readouts.island;
      if (islandDot && readouts.islandColor) islandDot.style.backgroundColor = readouts.islandColor;

      const crowdTxt = cluster.querySelector("[data-live='crowd']");
      if (crowdTxt && readouts.crowd) crowdTxt.textContent = readouts.crowd;

      const hpTxt = cluster.querySelector("[data-live='highpoint']");
      if (hpTxt && readouts.highPoint) hpTxt.textContent = readouts.highPoint;

      const hudTxt = cluster.querySelector("[data-live='hud']");
      if (hudTxt && readouts.hud) hudTxt.textContent = readouts.hud;

      const rcTxt = cluster.querySelector("[data-live='receipt']");
      if (rcTxt && readouts.receipt) rcTxt.textContent = readouts.receipt;

      const statTxt = cluster.querySelector("[data-live='stat']");
      if (statTxt && readouts.stat) statTxt.textContent = readouts.stat;
    }

    requestAnimationFrame(loop);
  }

  function handleFeatureNavigation(targetUrl) {
    if (isTransitioning) return;
    isTransitioning = true;

    fetch(targetUrl)
      .then((res) => res.text())
      .then((htmlText) => {
        const parser = new DOMParser();
        const newDoc = parser.parseFromString(htmlText, "text/html");
        const newBody = newDoc.querySelector(".fp-body");
        const newCluster = newDoc.querySelector(".fp-float-cluster");
        const newSlug = newDoc.body.dataset.feature;
        const newTitle = newDoc.title;
        const newPillNav = newDoc.querySelector(".fp-more nav");

        if (!newBody || !newCluster || !newSlug) {
          window.location.href = targetUrl;
          return;
        }

        const currentBody = document.querySelector(".fp-body");
        const currentCluster = document.querySelector(".fp-float-cluster");
        currentBody.classList.remove("fp-animate-in");
        currentBody.classList.add("fp-animate-out");

        setTimeout(() => {
          currentBody.innerHTML = newBody.innerHTML;
          currentBody.classList.remove("fp-animate-out");
          currentBody.classList.add("fp-animate-in");

          currentCluster.innerHTML = newCluster.innerHTML;

          if (newPillNav) {
            const currentNav = document.querySelector(".fp-more nav");
            if (currentNav) currentNav.innerHTML = newPillNav.innerHTML;
          }

          currentSlug = newSlug;
          targetCameraX = LANDMARK_INDEX[newSlug] || 1;
          document.body.dataset.feature = newSlug;
          isManualScrub = false;
          autoStart = performance.now();
          renderVariantButtons();

          history.pushState({ slug: newSlug }, newTitle, targetUrl);
          document.title = newTitle;

          bindNavLinks();
          isTransitioning = false;
        }, 280);
      })
      .catch(() => {
        window.location.href = targetUrl;
      });
  }

  function bindNavLinks() {
    const links = document.querySelectorAll(".fp-nav a, .fp-more a");
    links.forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (!href || href.indexOf("index.html") !== -1 || href.startsWith("#")) return;

      link.onclick = (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        handleFeatureNavigation(href);
      };
    });
  }

  window.addEventListener("popstate", () => {
    window.location.reload();
  });

  bindInteractiveControls();
  if (!mqReduce.matches) bindNavLinks();
  requestAnimationFrame(loop);
})();
