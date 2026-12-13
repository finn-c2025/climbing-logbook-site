(() => {
  "use strict";

  const Engine = window.DotMatrixEngine;
  if (!Engine) return;

  const root = document.documentElement;
  const story = document.querySelector(".story");
  const intro = document.querySelector(".intro");
  const wrap = document.querySelector(".device-wrap");
  const device = document.querySelector(".device");
  const glow = document.querySelector(".glow");
  const bar = document.querySelector(".progress i");
  const heroCanvas = document.getElementById("hero-canvas");
  const stageCanvas = document.getElementById("stage-canvas");
  const islandDot = document.querySelector(".island-dot");
  const islandLabel = document.querySelector(".island-label");
  const cards = [...document.querySelectorAll(".card")];
  const railButtons = [...document.querySelectorAll(".dot-rail button")];
  const N = cards.length;
  const SLUGS = cards.map((c) => c.dataset.scene || "log");

  const mqMobile = matchMedia("(max-width: 767px)");
  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");

  const INTRO = 32;
  const PLAY = 68;
  const GLIDE_OUT = 28;
  const HOLD = 34;
  const LAST_HOLD = 70;
  const GLIDE_BACK = 26;
  const REL = 36;
  const SIDE_X = 0.24;
  const SIDE_X_NARROW = 0.27;
  const SIDE_SCALE = 0.88;
  const TILT = 11;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const glide = (t) => lerp(easeInOut(t), easeOut(t), 0.6);

  const sideOf = (i) => (i % 2 === 0 ? -1 : 1);
  cards.forEach((c, i) => {
    c.classList.add(sideOf(i) < 0 ? "r" : "l");
  });

  let mode = null;
  let active = -1;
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
    wrap.style.transform = "";
    device.style.cssText = "";
    intro.style.cssText = "";
    glow.style.cssText = "";
    cards.forEach((c) => {
      c.style.cssText = "";
      [...c.children].forEach((k) => {
        k.style.cssText = "";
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
      renderFrame(0.78, 0, performance.now() / 1000);
      return;
    }
    let y = INTRO * vh;
    segs = [];
    cards.forEach((_, i) => {
      const last = i === N - 1;
      const p0 = y;
      const p1 = p0 + PLAY * vh;
      const p2 = p1 + GLIDE_OUT * vh;
      const p3 = p2 + (last ? LAST_HOLD : HOLD) * vh;
      const p4 = p3 + (last ? 0 : GLIDE_BACK) * vh;
      segs.push({ p0, p1, p2, p3, p4 });
      y = p4;
    });
    total = y + REL * vh;
    story.style.height = total + innerHeight + "px";
    top = story.getBoundingClientRect().top + scrollY;
    onScroll();
  }

  function onScroll() {
    if (mode === "scroll") target = clamp(scrollY - top, 0, total);
  }

  function renderFrame(sceneP, scrollT, nowSec) {
    const slug = SLUGS[Math.max(0, active)] || "log";
    const heroFit = Engine.syncCanvasSize(heroCanvas);
    if (heroFit) {
      Engine.renderAlpineBackdrop(heroFit.ctx, heroFit.w, heroFit.h, scrollT, nowSec);
    }
    const stageFit = Engine.syncCanvasSize(stageCanvas);
    if (stageFit) {
      Engine.renderScene(slug, stageFit.ctx, stageFit.w, stageFit.h, sceneP, nowSec);
    }
    const meta = Engine.getIslandMeta(slug, sceneP);
    if (islandDot) islandDot.style.backgroundColor = meta.color;
    if (islandLabel) islandLabel.textContent = meta.label;
  }

  function renderScroll(pos, nowMs) {
    const vw = innerWidth;
    const X = (vw < 1000 ? SIDE_X_NARROW : SIDE_X) * vw;

    let a = -1;
    for (let i = 0; i < N; i++) if (pos >= segs[i].p0) a = i;

    let x = 0, y = 0, sc = 1, rx = 0, ry = 0, f = 0, landed = 0;
    if (a < 0) {
      const m = glide(clamp((pos - INTRO * vh * 0.25) / (INTRO * vh * 0.75)));
      y = lerp(14 * vh, 0, m);
      sc = lerp(0.82, 1, m);
      rx = lerp(5, 0, m);
    } else {
      const s = segs[a];
      const side = sideOf(a);
      let g = 0;
      if (pos < s.p1) g = 0;
      else if (pos < s.p2) g = glide(clamp((pos - s.p1) / (s.p2 - s.p1)));
      else if (pos < s.p3 || a === N - 1) g = 1;
      else g = 1 - glide(clamp((pos - s.p3) / (s.p4 - s.p3)));

      const swing =
        pos >= s.p1 && pos < s.p2
          ? Math.sin(Math.PI * clamp((pos - s.p1) / (s.p2 - s.p1)))
          : pos >= s.p3 && pos < s.p4
            ? Math.sin(Math.PI * clamp((pos - s.p3) / (s.p4 - s.p3)))
            : 0;
      x = side * X * g;
      sc = lerp(1, SIDE_SCALE, g);
      f = g;
      ry = -side * (TILT * g + 2.2 * swing);
      rx = 1.8 * swing;
    }

    const idle = Math.sin(nowMs / 1800) * 3.5;
    const idleR = Math.sin(nowMs / 2600) * 1.2;
    wrap.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${(y + idle).toFixed(1)}px), 0) scale(${sc.toFixed(4)})`;
    device.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${(ry + idleR).toFixed(2)}deg)`;
    device.style.setProperty("--sy", lerp(30, 18, f).toFixed(1) + "px");
    device.style.setProperty("--sb", lerp(60, 36, f).toFixed(1) + "px");
    device.style.setProperty("--so", lerp(0.18, 0.12, f).toFixed(3));

    if (a >= 0) {
      const s = segs[a];
      landed = Math.sin(Math.PI * clamp((pos - (s.p2 - 10 * vh)) / (24 * vh)));
    }
    glow.style.opacity = String((lerp(0.95, 0.55, f) + 0.25 * landed).toFixed(3));
    glow.style.transform = `translate3d(${(x * 0.85).toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(1 + 0.12 * landed).toFixed(3)})`;

    const ioAlpha = 1 - clamp(pos / (INTRO * vh * 0.55));
    intro.style.opacity = ioAlpha.toFixed(3);
    intro.style.transform = `translate3d(0, ${((1 - ioAlpha) * -24).toFixed(1)}px, 0)`;
    intro.style.visibility = ioAlpha < 0.01 ? "hidden" : "visible";

    const idx = Math.max(0, a);
    setActive(idx);
    const sg = segs[idx];
    const sceneP = a < 0 ? 0.08 : clamp((pos - sg.p0) / (sg.p1 - sg.p0));
    const scrollT = clamp(pos / Math.max(1, total));

    renderFrame(sceneP, scrollT, nowMs / 1000);

    cards.forEach((c, i) => {
      const g = segs[i];
      const dir = -sideOf(i);
      const es = g.p2 - 12 * vh;
      const tOut = i === N - 1 ? 0 : clamp((pos - g.p3) / (20 * vh));
      let any = 0;
      [...c.children].forEach((k, n) => {
        const tIn = easeOut(clamp((pos - es - n * 3.5 * vh) / (18 * vh)));
        const o = tIn * (1 - tOut);
        any = Math.max(any, o);
        const tx = dir * 52 * (1 - tIn) + dir * 36 * tOut;
        k.style.opacity = o.toFixed(3);
        k.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
        k.style.filter = o > 0.99 ? "none" : `blur(${((1 - o) * 6).toFixed(1)}px)`;
      });
      c.style.visibility = any < 0.01 ? "hidden" : "visible";
    });

    if (bar) bar.style.transform = `scaleX(${scrollT.toFixed(4)})`;
  }

  function tick(nowMs) {
    if (inView) {
      if (mode === "scroll" && segs.length) {
        smooth += (target - smooth) * 0.16;
        if (Math.abs(target - smooth) < 0.3) smooth = target;
        renderScroll(smooth, nowMs);
      } else if (mode === "stack") {
        if (mqReduce.matches) {
          renderFrame(0.78, 0.25, 0);
        } else {
          const elapsed = ((nowMs - stackStart) % 3400) / 3400;
          const p = elapsed < 0.78 ? easeInOut(elapsed / 0.78) : 1;
          const st = clamp(scrollY / Math.max(1, document.body.scrollHeight - innerHeight));
          renderFrame(p, st, nowMs / 1000);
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
      { rootMargin: "-48% 0px -38% 0px" }
    );
    cards.forEach((c) => io.observe(c));
    const o2 = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) setActive(0);
        });
      },
      { rootMargin: "-20% 0px -60% 0px" }
    );
    o2.observe(intro);
    io._o2 = o2;
  }

  function unbindObserver() {
    if (io) {
      io.disconnect();
      if (io._o2) io._o2.disconnect();
      io = null;
    }
  }

  railButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      if (mode === "scroll" && segs[idx]) {
        const dest = top + segs[idx].p2 - 2 * vh;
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
