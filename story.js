(() => {
  "use strict";

  const Engine = window.DotMatrixEngine;
  if (!Engine) return;

  const root = document.documentElement;
  const story = document.querySelector(".story");
  const intro = document.querySelector(".intro");
  const bar = document.querySelector(".progress i");
  const worldCanvas = document.getElementById("world-canvas");
  const cards = [...document.querySelectorAll(".card")];
  const constellations = [...document.querySelectorAll(".constellation")];
  const railButtons = [...document.querySelectorAll(".dot-rail button")];
  const N = cards.length;
  const SLUGS = cards.map((c) => c.dataset.scene || "log");

  const mqMobile = matchMedia("(max-width: 767px)");
  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");

  const INTRO = 18;
  const PLAY = 64;
  const HOLD = 42;
  const LAST_HOLD = 74;
  const TRANSIT = 30;
  const REL = 32;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Alternate sides: text on right & floating elements on left for even beats, vice-versa for odd
  const sideOf = (i) => (i % 2 === 0 ? -1 : 1);
  cards.forEach((c, i) => c.classList.add(sideOf(i) < 0 ? "r" : "l"));
  constellations.forEach((con, i) => con.classList.add(sideOf(i) < 0 ? "l" : "r"));

  // Build mobile stack clones inside cards once
  cards.forEach((c, i) => {
    if (!constellations[i]) return;
    const holder = document.createElement("div");
    holder.className = "stack-visual";
    holder.innerHTML = constellations[i].innerHTML;
    c.appendChild(holder);
  });

  let mode = null;
  let active = 0;
  let segs = [];
  let total = 1;
  let top = 0;
  let target = 0;
  let smooth = 0;
  let vh = 1;
  let inView = true;
  let stackStart = performance.now();
  let io = null;

  function setMode() {
    const next = mqMobile.matches || mqReduce.matches ? "stack" : "scroll";
    if (next === mode) return;
    mode = next;
    root.classList.toggle("mode-scroll", mode === "scroll");
    root.classList.toggle("mode-stack", mode === "stack");
    intro.style.cssText = "";
    cards.forEach((c) => {
      c.style.cssText = "";
      [...c.children].forEach((k) => {
        k.style.cssText = "";
      });
    });
    constellations.forEach((con) => {
      con.style.cssText = "";
      con.querySelectorAll(".float-el").forEach((el) => {
        el.style.cssText = "";
      });
    });
    story.style.height = "";
    if (mode === "stack") bindObserver();
    else unbindObserver();
    setActive(0, true);
    measure();
  }

  function setActive(i, force) {
    if (i === active && !force) return;
    active = i;
    stackStart = performance.now();
    cards.forEach((c, n) => c.setAttribute("aria-current", n === i ? "step" : "false"));
    railButtons.forEach((b, n) => b.setAttribute("aria-current", n === i ? "step" : "false"));
  }

  function measure() {
    vh = innerHeight / 100;
    if (mode !== "scroll") {
      renderStackFrame(0.82, performance.now() / 1000);
      return;
    }
    let y = INTRO * vh;
    segs = [];
    cards.forEach((_, i) => {
      const last = i === N - 1;
      const p0 = y;
      const p1 = p0 + PLAY * vh;
      const p2 = p1 + (last ? LAST_HOLD : HOLD) * vh;
      const p3 = p2 + (last ? 0 : TRANSIT) * vh;
      segs.push({ p0, p1, p2, p3 });
      y = p3;
    });
    total = y + REL * vh;
    story.style.height = total + innerHeight + "px";
    top = story.getBoundingClientRect().top + scrollY;
    onScroll();
    renderScroll(target, performance.now());
  }

  function onScroll() {
    if (mode === "scroll") target = clamp(scrollY - top, 0, total);
  }

  function updateContainerWidgets(container, slug, p, nowSec) {
    if (!container) return;
    container.querySelectorAll("canvas[data-widget]").forEach((cv) => {
      const fit = Engine.syncCanvasSize(cv);
      if (fit) {
        Engine.renderWidget(cv.dataset.widget, fit.ctx, fit.w, fit.h, p, nowSec);
      }
    });
    const readouts = Engine.getLiveReadouts(slug, p);
    const islandTxt = container.querySelector("[data-live='island']");
    const islandDot = container.querySelector("[data-live-dot]");
    if (islandTxt && readouts.island) islandTxt.textContent = readouts.island;
    if (islandDot && readouts.islandColor) islandDot.style.backgroundColor = readouts.islandColor;

    const crowdTxt = container.querySelector("[data-live='crowd']");
    if (crowdTxt && readouts.crowd) crowdTxt.textContent = readouts.crowd;

    const hpTxt = container.querySelector("[data-live='highpoint']");
    if (hpTxt && readouts.highPoint) hpTxt.textContent = readouts.highPoint;

    const hudTxt = container.querySelector("[data-live='hud']");
    if (hudTxt && readouts.hud) hudTxt.textContent = readouts.hud;

    const rcTxt = container.querySelector("[data-live='receipt']");
    if (rcTxt && readouts.receipt) rcTxt.textContent = readouts.receipt;

    const statTxt = container.querySelector("[data-live='stat']");
    if (statTxt && readouts.stat) statTxt.textContent = readouts.stat;
  }

  function renderScroll(pos, nowMs) {
    const nowSec = nowMs / 1000;
    let a = -1;
    for (let i = 0; i < N; i++) if (pos >= segs[i].p0) a = i;

    // Continuous outdoor camera travel (0 at intro -> 1..8 across landmarks)
    let cameraX = 0;
    if (a < 0) {
      cameraX = easeInOut(clamp(pos / (INTRO * vh)));
    } else {
      const s = segs[a];
      if (pos <= s.p2 || a === N - 1) {
        cameraX = a + 1;
      } else {
        const t = easeInOut(clamp((pos - s.p2) / (s.p3 - s.p2)));
        cameraX = lerp(a + 1, a + 2, t);
      }
    }

    const idx = Math.max(0, a);
    setActive(idx);
    const sg = segs[idx];
    const sceneP = a < 0 ? 0.1 : clamp((pos - sg.p0) / (sg.p1 - sg.p0));

    const worldFit = Engine.syncCanvasSize(worldCanvas);
    if (worldFit) {
      Engine.renderOutdoorWorld(worldFit.ctx, worldFit.w, worldFit.h, cameraX, nowSec, a, sceneP);
    }

    // Intro headline fades & rises away as camera leaves trailhead
    if (intro) {
      const ioAlpha = 1 - clamp(pos / (INTRO * vh * 0.65));
      intro.style.opacity = ioAlpha.toFixed(3);
      intro.style.transform = `translate3d(0, calc(-50% - ${((1 - ioAlpha) * 32).toFixed(1)}px), 0)`;
      intro.style.visibility = ioAlpha < 0.01 ? "hidden" : "visible";
    }

    // Cards & Floating Constellations
    cards.forEach((c, i) => {
      const g = segs[i];
      const dir = -sideOf(i);
      const es = g.p0 + 4 * vh;
      const tOut = i === N - 1 ? 0 : clamp((pos - g.p2) / Math.max(1, g.p3 - g.p2));
      let any = 0;
      [...c.children].forEach((k, n) => {
        if (k.classList.contains("stack-visual")) return;
        const tIn = easeOut(clamp((pos - es - n * 3.5 * vh) / (18 * vh)));
        const o = tIn * (1 - tOut);
        any = Math.max(any, o);
        const tx = dir * 48 * (1 - tIn) + dir * 32 * tOut;
        k.style.opacity = o.toFixed(3);
        k.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
        k.style.filter = o > 0.99 ? "none" : `blur(${((1 - o) * 5).toFixed(1)}px)`;
      });
      c.style.visibility = any < 0.01 ? "hidden" : "visible";

      const con = constellations[i];
      if (!con) return;
      const fDir = sideOf(i);
      let conAny = 0;
      const localP = clamp((pos - g.p0) / Math.max(1, g.p1 - g.p0));
      const floatEls = con.querySelectorAll(".float-el");
      floatEls.forEach((el, n) => {
        const tIn = easeOut(clamp((pos - g.p0 - n * 4 * vh) / (20 * vh)));
        const o = tIn * (1 - tOut);
        conAny = Math.max(conAny, o);
        const bob = Math.sin(nowSec * 1.4 + n * 1.3 + i) * 4.5;
        const fx = fDir * 42 * (1 - tIn) - tOut * 56 * (1 + n * 0.15);
        const fy = (1 - tIn) * (20 + n * 10) + bob;
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0)`;
      });
      con.style.visibility = conAny < 0.01 ? "hidden" : "visible";
      if (conAny >= 0.02) {
        updateContainerWidgets(con, SLUGS[i], localP, nowSec);
      }
    });

    if (bar) bar.style.transform = `scaleX(${clamp(pos / total).toFixed(4)})`;
  }

  function renderStackFrame(p, nowSec) {
    const st = clamp(scrollY / Math.max(1, document.body.scrollHeight - innerHeight));
    const worldFit = Engine.syncCanvasSize(worldCanvas);
    if (worldFit) {
      Engine.renderOutdoorWorld(worldFit.ctx, worldFit.w, worldFit.h, st * N, nowSec, active, p);
    }
    cards.forEach((c, i) => {
      const sv = c.querySelector(".stack-visual");
      if (sv) updateContainerWidgets(sv, SLUGS[i], i === active ? p : 0.82, nowSec);
    });
  }

  function tick(nowMs) {
    if (inView) {
      if (mode === "scroll" && segs.length) {
        smooth += (target - smooth) * 0.14;
        if (Math.abs(target - smooth) < 0.3) smooth = target;
        renderScroll(smooth, nowMs);
      } else if (mode === "stack") {
        if (mqReduce.matches) {
          renderStackFrame(0.82, 0);
        } else {
          const elapsed = ((nowMs - stackStart) % 3600) / 3600;
          const p = elapsed < 0.78 ? easeInOut(elapsed / 0.78) : 1;
          renderStackFrame(p, nowMs / 1000);
        }
      }
    }
    requestAnimationFrame(tick);
  }

  function bindObserver() {
    unbindObserver();
    io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) setActive(cards.indexOf(e.target));
        });
      },
      { rootMargin: "-40% 0px -40% 0px" }
    );
    cards.forEach((c) => io.observe(c));
  }

  function unbindObserver() {
    if (io) {
      io.disconnect();
      io = null;
    }
  }

  railButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      if (mode === "scroll" && segs[idx]) {
        const dest = top + segs[idx].p1;
        window.scrollTo({ top: dest, behavior: "smooth" });
      } else if (cards[idx]) {
        cards[idx].scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });

  new IntersectionObserver(
    (es) => {
      inView = es[0].isIntersecting;
    },
    { rootMargin: "120px 0px" }
  ).observe(story);

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", measure);
  addEventListener("load", measure);
  mqMobile.addEventListener("change", setMode);
  mqReduce.addEventListener("change", setMode);

  setMode();
  measure();
  requestAnimationFrame(tick);
})();
