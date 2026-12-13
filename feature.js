(() => {
  "use strict";

  const Engine = window.DotMatrixEngine;
  if (!Engine) return;

  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  let isTransitioning = false;
  let currentSlug = document.body.dataset.feature || "log";
  let autoStart = performance.now();
  let isManualScrub = false;
  let manualP = 0.78;
  let sceneOpts = { variant: "flash", dayMode: "weekday" };

  function getControls() {
    return {
      canvas: document.getElementById("feature-canvas"),
      islandDot: document.querySelector(".island-dot"),
      islandLabel: document.querySelector(".island-label"),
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
        { k: "send", label: "Send" },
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
    const { canvas, islandDot, islandLabel, scrub } = getControls();
    if (canvas) {
      let p = manualP;
      if (!isManualScrub) {
        if (mqReduce.matches) {
          p = 0.78;
        } else {
          const cycle = ((nowMs - autoStart) % 4200) / 4200;
          const t = cycle < 0.76 ? cycle / 0.76 : 1;
          p = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }
        if (scrub) scrub.value = String(Math.round(p * 100));
      }

      const fit = Engine.syncCanvasSize(canvas);
      if (fit) {
        Engine.renderScene(currentSlug, fit.ctx, fit.w, fit.h, p, mqReduce.matches ? 0 : nowMs / 1000, sceneOpts);
      }
      const meta = Engine.getIslandMeta(currentSlug, p);
      if (islandDot) islandDot.style.backgroundColor = meta.color;
      if (islandLabel) islandLabel.textContent = meta.label;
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
        const newSlug = newDoc.body.dataset.feature;
        const newTitle = newDoc.title;
        const newPillNav = newDoc.querySelector(".fp-more nav");

        if (!newBody || !newSlug) {
          window.location.href = targetUrl;
          return;
        }

        const currentBody = document.querySelector(".fp-body");
        currentBody.classList.remove("fp-animate-in");
        currentBody.classList.add("fp-animate-out");

        setTimeout(() => {
          currentBody.innerHTML = newBody.innerHTML;
          currentBody.classList.remove("fp-animate-out");
          currentBody.classList.add("fp-animate-in");

          if (newPillNav) {
            const currentNav = document.querySelector(".fp-more nav");
            if (currentNav) currentNav.innerHTML = newPillNav.innerHTML;
          }

          currentSlug = newSlug;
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
