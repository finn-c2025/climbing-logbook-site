(() => {
  "use strict";

  const PALETTE = {
    canvasTop: "#F7FAFB",
    canvasMid: "#F2F7F8",
    canvasMist: "#D5E9EA",
    canvasMistDeep: "#B9D8DB",
    ink: "#0E2229",
    ink2: "#52656C",
    ink3: "#8B9DA3",
    ctaDark: "#122A31",
    accent: "#0F767E",
    accentBright: "#3CC5AE",
    send: "#0F7F7C",
    flash: "#D97706",
    project: "#2563EB",
    exertion: "#E05A47",
    white: "#FFFFFF"
  };

  // 5x7 Dot-Matrix Bitmap Font
  const FONT = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
    D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
    J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
    K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
    L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
    W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
    X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
    Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
    Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
    "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
    "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
    ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
    ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
    "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
    "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
    "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
    "$": ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
    "·": ["00000", "00000", "00000", "00100", "00000", "00000", "00000"],
    " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"]
  };

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  function syncCanvasSize(canvas) {
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function dot(ctx, x, y, r, color, alpha = 1) {
    if (alpha <= 0.01 || r <= 0.1) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDotText(ctx, text, cx, cy, unit, color, opts = {}) {
    const str = String(text).toUpperCase();
    const rawGap = opts.gap ?? unit * 1.3;
    const rawStep = unit * 1.25;
    const rawTotalW = str.length * (5 * rawStep) + Math.max(0, str.length - 1) * rawGap;
    const scaleDown = opts.maxWidth && rawTotalW > opts.maxWidth ? opts.maxWidth / rawTotalW : 1;
    const u = unit * scaleDown;
    const gap = rawGap * scaleDown;
    const step = u * 1.25;
    const totalW = str.length * (5 * step) + Math.max(0, str.length - 1) * gap;
    const startX = opts.align === "left" ? cx : opts.align === "right" ? cx - totalW : cx - totalW / 2;
    const startY = cy - (7 * step) / 2;
    const reveal = opts.reveal ?? 1;
    const alpha = opts.alpha ?? 1;
    const r = u * 0.48;

    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < str.length; i++) {
      const glyph = FONT[str[i]] || FONT[" "];
      const gx = startX + i * (5 * step + gap);
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 5; col++) {
          if (glyph[row][col] === "1") {
            const thresh = (i / Math.max(1, str.length)) * 0.65 + (col / 5) * 0.35;
            if (reveal >= thresh) {
              ctx.globalAlpha = alpha;
              ctx.beginPath();
              ctx.arc(gx + col * step + r, startY + row * step + r, r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    }
    ctx.restore();
  }

  function drawCloudDots(ctx, cx, cy, scale, alpha) {
    const pts = [
      [-2.3, 0.25], [-1.3, -0.4], [0, -0.75], [1.15, -0.35], [2.2, 0.25],
      [-1.55, 0.68], [-0.45, 0.56], [0.7, 0.62], [1.65, 0.7]
    ];
    pts.forEach(([px, py], idx) => {
      dot(ctx, cx + px * scale, cy + py * scale, scale * (idx % 2 === 0 ? 0.22 : 0.17), PALETTE.ink2, alpha);
    });
  }

  function drawBirdDots(ctx, cx, cy, scale, flap, alpha) {
    const yOff = Math.sin(flap) * scale * 0.45;
    const pts = [
      [-1.6, -0.5 + yOff], [-0.8, -0.25 + yOff * 0.5], [0, 0.15],
      [0.8, -0.25 + yOff * 0.5], [1.6, -0.5 + yOff]
    ];
    pts.forEach(([px, py]) => {
      dot(ctx, cx + px * scale, cy + py * scale, scale * 0.16, PALETTE.accent, alpha);
    });
  }

  function drawPineTreeDots(ctx, bx, by, height, color, alpha) {
    const rows = 6;
    for (let r = 0; r < rows; r++) {
      const frac = r / (rows - 1);
      const y = by - frac * height;
      const halfCols = Math.max(0, Math.round((1 - frac) * 2.6));
      for (let c = -halfCols; c <= halfCols; c++) {
        dot(ctx, bx + c * (height * 0.09), y, height * 0.036, color, alpha * (0.7 + frac * 0.3));
      }
    }
    dot(ctx, bx, by + height * 0.07, height * 0.04, PALETTE.ink2, alpha * 0.7);
  }

  function drawFlagDots(ctx, bx, by, height, t, alpha) {
    const poleDots = 7;
    for (let i = 0; i < poleDots; i++) {
      dot(ctx, bx, by - (i / (poleDots - 1)) * height, 2.2, PALETTE.ink, alpha);
    }
    for (let c = 1; c <= 4; c++) {
      for (let r = 0; r < 3; r++) {
        const wave = Math.sin(t * 3.5 - c * 0.8) * 1.8;
        dot(ctx, bx + c * 5, by - height + r * 4.5 + wave, 1.9, PALETTE.flash, alpha * 0.95);
      }
    }
  }

  function ridgeElevation(u, seed) {
    const a = Math.sin(u * 1.8 + seed) * 0.34;
    const b = Math.sin(u * 4.1 + seed * 1.7) * 0.20;
    const c = Math.cos(u * 7.8 - seed * 0.9) * 0.10;
    const peak = Math.pow(Math.max(0, Math.sin(u * 1.35 + seed * 0.5)), 3.0) * 0.44;
    return clamp(0.42 + a + b + c + peak, 0.08, 1.0);
  }

  // ---- Full-Bleed Continuous Outdoor Dot-Matrix World (cameraX in 0..8) ----

  function renderOutdoorWorld(ctx, w, h, cameraX, time, activeIdx = -1, activeP = 0) {
    ctx.clearRect(0, 0, w, h);

    // 1. Concentric dot-matrix sun halo in the upper sky
    const sunX = w * 0.78 - cameraX * w * 0.035;
    const sunY = h * 0.19;
    [1.0, 1.8, 2.7].forEach((ringScale, rIdx) => {
      const count = 14 + rIdx * 6;
      const rad = Math.min(w, h) * 0.045 * ringScale;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + time * (0.04 * (rIdx + 1));
        dot(ctx, sunX + Math.cos(ang) * rad, sunY + Math.sin(ang) * rad, 1.8 - rIdx * 0.3, PALETTE.accentBright, 0.22 - rIdx * 0.05);
      }
    });

    // 2. Drifting clouds & gliding birds across camera travel
    const clouds = [
      { wx: 0.4, y: 0.20, s: 13, a: 0.16 },
      { wx: 1.9, y: 0.14, s: 16, a: 0.13 },
      { wx: 3.4, y: 0.24, s: 12, a: 0.16 },
      { wx: 5.1, y: 0.16, s: 15, a: 0.14 },
      { wx: 6.8, y: 0.22, s: 13, a: 0.15 },
      { wx: 8.3, y: 0.15, s: 14, a: 0.13 }
    ];
    clouds.forEach((c) => {
      const cx = (c.wx - cameraX * 0.45) * w * 0.42 + w * 0.3 + Math.sin(time * 0.15 + c.wx) * 16;
      if (cx > -120 && cx < w + 120) {
        drawCloudDots(ctx, cx, c.y * h, c.s, c.a);
      }
    });

    const birds = [
      { wx: 0.8, y: 0.28, s: 7.5 },
      { wx: 1.0, y: 0.25, s: 6.0 },
      { wx: 3.2, y: 0.22, s: 7.0 },
      { wx: 5.7, y: 0.26, s: 7.5 },
      { wx: 6.0, y: 0.23, s: 5.8 }
    ];
    birds.forEach((b, idx) => {
      const bx = (b.wx - cameraX * 0.6) * w * 0.46 + w * 0.35 + ((time * 14) % 180) - 90;
      const by = b.y * h + Math.sin(time * 1.3 + idx) * 6;
      if (bx > -60 && bx < w + 60) {
        drawBirdDots(ctx, bx, by, b.s, time * 4 + idx * 1.4, 0.34);
      }
    });

    // 3. Landmark 7 (AI Coach) subtle atmospheric signal wave in upper sky
    if (Math.abs(cameraX - 7.0) < 1.3) {
      const fade = 1 - Math.abs(cameraX - 7.0) / 1.3;
      for (let i = 0; i < 36; i++) {
        const f = i / 35;
        const wx = w * 0.12 + f * w * 0.76;
        const wy = h * 0.29 + Math.sin(f * 8 - time * 2.2) * h * 0.025;
        dot(ctx, wx, wy, 1.8, PALETTE.accentBright, 0.24 * fade);
      }
    }

    // 4. Three parallax dot-matrix alpine layers
    const layers = [
      { pitch: 16, baseY: 0.80, amp: 0.32, seed: 1.1, pan: 0.42, color: PALETTE.ink3, maxAlpha: 0.16 },
      { pitch: 13, baseY: 0.86, amp: 0.29, seed: 3.2, pan: 0.82, color: PALETTE.accent, maxAlpha: 0.22 },
      { pitch: 11, baseY: 0.94, amp: 0.22, seed: 5.5, pan: 1.25, color: PALETTE.ink, maxAlpha: 0.26 }
    ];

    layers.forEach((layer) => {
      const step = layer.pitch;
      for (let x = -step; x <= w + step; x += step) {
        const u = (x / Math.max(700, w)) * 4.4 + cameraX * layer.pan;
        const elev = ridgeElevation(u, layer.seed);
        const ridgeY = h * layer.baseY - elev * h * layer.amp;
        for (let y = Math.ceil(ridgeY / step) * step; y <= h + step; y += step) {
          const depth = clamp((y - ridgeY) / (h * 0.22));
          const isCrest = y - ridgeY < step * 1.35;
          const r = isCrest ? step * 0.21 : lerp(step * 0.17, step * 0.09, depth);
          const alpha = isCrest ? layer.maxAlpha : layer.maxAlpha * (1 - depth * 0.75);
          dot(ctx, x, y, r, layer.color, alpha);
        }
      }
    });

    // 5. Landmark Pine Groves & Basecamp Flag along midground horizon
    const pines = [0.25, 0.45, 1.85, 2.1, 3.05, 3.3, 5.4, 7.6, 8.15];
    pines.forEach((wx, idx) => {
      const px = w * 0.5 + (wx - cameraX) * w * 0.52;
      if (px > -80 && px < w + 80) {
        const groundElev = ridgeElevation((px / Math.max(700, w)) * 4.4 + cameraX * 1.25, 5.5);
        const gy = h * 0.94 - groundElev * h * 0.22;
        drawPineTreeDots(ctx, px, gy + 4, 34 + (idx % 3) * 10, PALETTE.accent, 0.44);
      }
    });

    const flagX = w * 0.5 + (0.0 - cameraX) * w * 0.52;
    if (flagX > -60 && flagX < w + 60) {
      const flagElev = ridgeElevation((flagX / Math.max(700, w)) * 4.4 + cameraX * 1.25, 5.5);
      const fy = h * 0.94 - flagElev * h * 0.22;
      drawFlagDots(ctx, flagX, fy, 42, time, 0.85);
    }

    // 6. Active landmark skyline beacon (when browsing zones 1..8)
    if (activeIdx >= 0) {
      const markerWx = activeIdx + 1;
      const mx = w * 0.5 + (markerWx - cameraX) * w * 0.52;
      if (mx > 20 && mx < w - 20) {
        const mElev = ridgeElevation((mx / Math.max(700, w)) * 4.4 + cameraX * 1.25, 5.5);
        const my = h * 0.94 - mElev * h * 0.22;
        const pulse = 1 + Math.sin(time * 3.5) * 0.22;
        dot(ctx, mx, my - 4, 10 * pulse, PALETTE.accentBright, 0.22 * (0.4 + activeP * 0.6));
        dot(ctx, mx, my - 4, 4.2, PALETTE.accent, 0.85);
      }
    }
  }

  // ---- 13 Individual Floating Mini-Widget Renderers ----

  function renderLogDial(ctx, w, h, p, t, opts = {}) {
    const variant = opts.variant || (p < 0.34 ? "flash" : p < 0.68 ? "send" : "project");
    const col = variant === "flash" ? PALETTE.flash : variant === "send" ? PALETTE.send : PALETTE.project;
    const grades = ["V2", "V3", "V4", "V5", "V6", "V7"];
    const gIdx = Math.min(grades.length - 1, Math.floor(p * grades.length));

    const cx = w * 0.5;
    const cy = h * 0.52;
    const ringR = Math.min(w, h) * 0.34;
    const dotsCount = 24;

    for (let i = 0; i < dotsCount; i++) {
      const ang = -Math.PI * 0.85 + (i / (dotsCount - 1)) * Math.PI * 1.7;
      const active = i / (dotsCount - 1) <= p * 0.88 + 0.1;
      dot(ctx, cx + Math.cos(ang) * ringR, cy + Math.sin(ang) * ringR, active ? Math.min(w, h) * 0.025 : Math.min(w, h) * 0.015, active ? col : PALETTE.ink3, active ? 0.95 : 0.25);
    }

    const burst = (p * 3) % 1;
    const burstR = ringR * (0.45 + burst * 0.62);
    for (let k = 0; k < 14; k++) {
      const ang = (k / 14) * Math.PI * 2 + t * 0.4;
      dot(ctx, cx + Math.cos(ang) * burstR, cy + Math.sin(ang) * burstR, 1.8, col, (1 - burst) * 0.5);
    }

    drawDotText(ctx, grades[gIdx], cx, cy - h * 0.02, Math.max(3.6, Math.min(w, h) * 0.03), PALETTE.ink);
    drawDotText(ctx, variant.toUpperCase(), cx, h * 0.88, Math.max(1.8, Math.min(w, h) * 0.012), col, { maxWidth: w * 0.72 });
  }

  function renderLogTrail(ctx, w, h, p) {
    const total = 8;
    const lit = Math.max(1, Math.round(p * total));
    for (let i = 0; i < total; i++) {
      const x = w * 0.12 + (i / (total - 1)) * w * 0.76;
      const isLit = i < lit;
      const col = i % 3 === 0 ? PALETTE.flash : i % 3 === 1 ? PALETTE.send : PALETTE.project;
      dot(ctx, x, h * 0.38, isLit ? Math.min(w, h) * 0.08 : Math.min(w, h) * 0.045, isLit ? col : PALETTE.ink3, isLit ? 0.95 : 0.24);
    }
    drawDotText(ctx, `${lit} CLIMBS LOGGED`, w * 0.5, h * 0.74, Math.max(1.6, w * 0.0085), PALETTE.ink2, { maxWidth: w * 0.84 });
  }

  function renderReviewRing(ctx, w, h, p) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const ringR = Math.min(w, h) * 0.34;
    const ringDots = 28;
    const pct = Math.round(lerp(24, 82, smoothstep(0.05, 0.85, p)));
    const filled = Math.round((pct / 100) * ringDots);
    for (let i = 0; i < ringDots; i++) {
      const ang = -Math.PI / 2 + (i / ringDots) * Math.PI * 2;
      const on = i < filled;
      dot(ctx, cx + Math.cos(ang) * ringR, cy + Math.sin(ang) * ringR, on ? Math.min(w, h) * 0.025 : Math.min(w, h) * 0.015, on ? PALETTE.send : PALETTE.ink3, on ? 0.95 : 0.24);
    }
    drawDotText(ctx, `${pct}%`, cx, cy - h * 0.03, Math.max(3.4, Math.min(w, h) * 0.026), PALETTE.ink);
    drawDotText(ctx, "SEND RATE", cx, cy + h * 0.20, Math.max(1.5, Math.min(w, h) * 0.010), PALETTE.ink2, { maxWidth: w * 0.65 });
  }

  function renderReviewBars(ctx, w, h, p) {
    const bars = [
      { label: "V2", h: 3 }, { label: "V3", h: 5 }, { label: "V4", h: 7 },
      { label: "V5", h: 6 }, { label: "V6", h: 4 }, { label: "V7", h: 2 }
    ];
    const base = h * 0.76;
    const stepY = h * 0.09;
    bars.forEach((b, bi) => {
      const bx = w * 0.14 + bi * (w * 0.144);
      const count = Math.round(b.h * smoothstep(0.1 + bi * 0.06, 0.75 + bi * 0.04, p));
      for (let d = 0; d < 7; d++) {
        const on = d < count;
        const col = bi >= 4 ? PALETTE.flash : PALETTE.accent;
        dot(ctx, bx, base - d * stepY, on ? Math.min(w, h) * 0.028 : Math.min(w, h) * 0.016, on ? col : PALETTE.ink3, on ? 0.94 : 0.18);
      }
      drawDotText(ctx, b.label, bx, h * 0.90, Math.max(1.5, w * 0.008), PALETTE.ink2, { maxWidth: w * 0.12 });
    });
  }

  function renderBodyMeters(ctx, w, h, p) {
    const meters = [
      { label: "EXERTION", val: 7.4, color: PALETTE.exertion, y: 0.26 },
      { label: "FINGERS", val: 6.2, color: PALETTE.send, y: 0.54 },
      { label: "BODY", val: 8.0, color: PALETTE.project, y: 0.82 }
    ];
    meters.forEach((m, idx) => {
      const prog = smoothstep(idx * 0.12, 0.65 + idx * 0.1, p);
      const active = Math.round(m.val * prog);
      const y = h * m.y;
      drawDotText(ctx, m.label, w * 0.08, y - h * 0.12, Math.max(1.5, w * 0.0075), PALETTE.ink, { align: "left", maxWidth: w * 0.52 });
      drawDotText(ctx, (m.val * prog).toFixed(1), w * 0.92, y - h * 0.12, Math.max(1.6, w * 0.008), m.color, { align: "right", maxWidth: w * 0.24 });
      for (let i = 0; i < 10; i++) {
        const dx = w * 0.10 + (i / 9) * w * 0.80;
        const on = i < active;
        dot(ctx, dx, y, on ? Math.min(w, h) * 0.032 : Math.min(w, h) * 0.020, on ? m.color : PALETTE.ink3, on ? 0.95 : 0.22);
      }
    });
  }

  function renderBodyTrend(ctx, w, h, p, t) {
    drawDotText(ctx, "14-SESSION RECOVERY", w * 0.5, h * 0.22, Math.max(1.5, w * 0.0075), PALETTE.ink2, { maxWidth: w * 0.86 });
    const pts = 14;
    const base = h * 0.78;
    for (let i = 0; i < pts; i++) {
      const frac = i / (pts - 1);
      if (frac > smoothstep(0.15, 0.95, p) + 0.08) continue;
      const x = w * 0.08 + frac * w * 0.84;
      const wy = base - (Math.sin(i * 0.75 + t * 0.5) * 0.5 + 0.5) * h * 0.34;
      dot(ctx, x, wy, Math.min(w, h) * 0.042, i > 10 ? PALETTE.accentBright : PALETTE.accent, 0.92);
    }
  }

  function renderProjectRoute(ctx, w, h, p, t) {
    const gridStep = Math.min(w, h) * 0.10;
    for (let y = h * 0.14; y <= h * 0.88; y += gridStep) {
      for (let x = w * 0.14; x <= w * 0.86; x += gridStep) {
        dot(ctx, x, y, 1.3, PALETTE.ink3, 0.20);
      }
    }
    const holds = [
      [0.30, 0.84, "START"], [0.46, 0.74, ""], [0.64, 0.65, "CRIMP"],
      [0.50, 0.55, ""], [0.28, 0.47, "HEEL"], [0.44, 0.38, ""],
      [0.66, 0.29, "CRUX"], [0.52, 0.20, ""], [0.38, 0.13, "TOP"]
    ];
    const progressHold = p * (holds.length - 1);
    for (let i = 0; i < holds.length - 1; i++) {
      const [x1, y1] = holds[i];
      const [x2, y2] = holds[i + 1];
      const segOn = progressHold >= i;
      for (let s = 1; s <= 4; s++) {
        const f = s / 5;
        dot(ctx, lerp(x1, x2, f) * w, lerp(y1, y2, f) * h, Math.min(w, h) * 0.011, segOn ? PALETTE.project : PALETTE.ink3, segOn ? 0.62 : 0.20);
      }
    }
    holds.forEach(([hx, hy, label], idx) => {
      const x = hx * w;
      const y = hy * h;
      const reached = idx <= progressHold + 0.15;
      const isCurr = Math.abs(idx - progressHold) < 0.75;
      const col = idx === holds.length - 1 && reached ? PALETTE.send : reached ? PALETTE.project : PALETTE.ink3;
      if (isCurr) {
        dot(ctx, x, y, Math.min(w, h) * 0.055 * (1 + Math.sin(t * 5) * 0.18), col, 0.24);
      }
      dot(ctx, x, y, reached ? Math.min(w, h) * 0.032 : Math.min(w, h) * 0.022, col, reached ? 0.96 : 0.34);
      if (label) {
        drawDotText(ctx, label, x + (hx > 0.5 ? -w * 0.065 : w * 0.065), y, Math.max(1.5, w * 0.007), reached ? PALETTE.ink : PALETTE.ink3, { align: hx > 0.5 ? "right" : "left", maxWidth: w * 0.30 });
      }
    });
    if (p > 0.86) {
      const burst = (p - 0.86) / 0.14;
      const [tx, ty] = holds[holds.length - 1];
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        dot(ctx, tx * w + Math.cos(ang) * burst * w * 0.14, ty * h + Math.sin(ang) * burst * w * 0.14, 2.5, PALETTE.accentBright, 1 - burst * 0.5);
      }
    }
  }

  function renderStyleRadar(ctx, w, h, p, t) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.min(w, h) * 0.32;
    const axes = ["SLAB", "VERT", "OVHG", "ROOF", "CRIMP", "DYNO"];
    const vals = [0.64, 0.86, 0.78, 0.52, 0.88, 0.70];

    [0.33, 0.66, 1.0].forEach((rs) => {
      for (let i = 0; i < 30; i++) {
        const ang = -Math.PI / 2 + (i / 30) * Math.PI * 2;
        dot(ctx, cx + Math.cos(ang) * maxR * rs, cy + Math.sin(ang) * maxR * rs, 1.4, PALETTE.ink3, 0.25);
      }
    });

    const poly = [];
    const reveal = smoothstep(0.05, 0.85, p);
    axes.forEach((lbl, idx) => {
      const ang = -Math.PI / 2 + (idx / axes.length) * Math.PI * 2;
      for (let s = 1; s <= 5; s++) {
        dot(ctx, cx + Math.cos(ang) * (s / 5) * maxR, cy + Math.sin(ang) * (s / 5) * maxR, 1.3, PALETTE.ink3, 0.22);
      }
      drawDotText(ctx, lbl, cx + Math.cos(ang) * (maxR + Math.min(w, h) * 0.12), cy + Math.sin(ang) * (maxR + Math.min(w, h) * 0.10), Math.max(1.5, w * 0.0072), PALETTE.ink2, { maxWidth: w * 0.22 });
      const dyn = vals[idx] * lerp(0.35, 1.0, reveal) + Math.sin(t * 1.4 + idx) * 0.025;
      poly.push([cx + Math.cos(ang) * maxR * dyn, cy + Math.sin(ang) * maxR * dyn]);
    });

    ctx.save();
    ctx.beginPath();
    poly.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = "rgba(15, 118, 126, 0.18)";
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    poly.forEach(([px, py]) => {
      dot(ctx, px, py, Math.min(w, h) * 0.024, PALETTE.accentBright, 0.95);
      dot(ctx, px, py, Math.min(w, h) * 0.012, PALETTE.ink, 0.9);
    });
  }

  function renderArchiveSkyline(ctx, w, h, p) {
    const cx = w * 0.5;
    const step = Math.max(6, Math.round(w / 32));
    const pan = p * 3.2;
    const baseY = h * 0.84;
    const amp = h * 0.56;

    for (let x = w * 0.05; x <= w * 0.95; x += step) {
      const u = (x / w) * 4.2 + pan;
      const elev = ridgeElevation(u, 2.2);
      const ridgeY = baseY - elev * amp;
      const near = Math.abs(x - cx) < step * 1.4;
      for (let y = Math.ceil(ridgeY / step) * step; y <= baseY; y += step) {
        const isCrest = y - ridgeY < step * 1.25;
        dot(ctx, x, y, isCrest ? step * 0.30 : step * 0.20, near ? PALETTE.flash : isCrest ? PALETTE.ink : PALETTE.accent, near ? 0.95 : isCrest ? 0.85 : 0.42);
      }
    }
    const centerElev = ridgeElevation(0.5 * 4.2 + pan, 2.2);
    const summitY = baseY - centerElev * amp;
    ctx.save();
    ctx.strokeStyle = "rgba(15, 118, 126, 0.45)";
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(cx, h * 0.10);
    ctx.lineTo(cx, baseY + 4);
    ctx.stroke();
    ctx.restore();
    dot(ctx, cx, summitY, 7, PALETTE.flash, 0.28);
    dot(ctx, cx, summitY, 3.5, PALETTE.flash, 1);
  }

  function renderCoachWave(ctx, w, h, p, t) {
    const cols = 24;
    for (let i = 0; i < cols; i++) {
      const f = i / (cols - 1);
      const x = w * 0.08 + f * w * 0.84;
      const y1 = h * 0.5 + Math.sin(f * 6.5 - t * 3.0) * h * 0.24 * (0.5 + p * 0.5);
      const y2 = h * 0.5 + Math.cos(f * 5.0 + t * 2.2) * h * 0.18 * (0.5 + p * 0.5);
      dot(ctx, x, y1, 3.2, PALETTE.accentBright, 0.92);
      dot(ctx, x, y2, 2.1, PALETTE.project, 0.55);
    }
  }

  function renderCoachPlan(ctx, w, h, p) {
    const items = [
      { label: "WARMUP 4XV2", thresh: 0.2 },
      { label: "SLAB 3XV4", thresh: 0.5 },
      { label: "LIMIT 2XV6", thresh: 0.78 }
    ];
    items.forEach((item, idx) => {
      const y = h * (0.20 + idx * 0.30);
      const done = p >= item.thresh;
      const bx = w * 0.11;
      if (done) {
        dot(ctx, bx, y, Math.min(w, h) * 0.06, PALETTE.send, 1);
        dot(ctx, bx, y, Math.min(w, h) * 0.024, PALETTE.white, 1);
      } else {
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          dot(ctx, bx + Math.cos(ang) * Math.min(w, h) * 0.055, y + Math.sin(ang) * Math.min(w, h) * 0.055, 1.5, PALETTE.ink3, 0.65);
        }
      }
      drawDotText(ctx, item.label, w * 0.22, y, Math.max(1.5, w * 0.008), done ? PALETTE.ink : PALETTE.ink2, { align: "left", maxWidth: w * 0.70 });
    });
  }

  function renderOverallGym(ctx, w, h, p, _t, opts = {}) {
    const dayMode = opts.dayMode || (p > 0.5 ? "weekend" : "weekday");
    drawDotText(ctx, dayMode === "weekday" ? "WEEKDAY GYM" : "WEEKEND GYM", w * 0.5, h * 0.16, Math.max(1.5, w * 0.0075), PALETTE.ink, { maxWidth: w * 0.80 });
    const vals = dayMode === "weekday" ? [2, 3, 2, 4, 6, 7, 5, 3] : [3, 6, 7, 6, 5, 4, 2, 1];
    const base = h * 0.82;
    const stepY = h * 0.082;
    vals.forEach((v, idx) => {
      const bx = w * 0.12 + idx * (w * 0.108);
      const count = Math.max(1, Math.round(v * smoothstep(0.05, 0.7, p)));
      for (let r = 0; r < 7; r++) {
        const on = r < count;
        const col = v >= 6 ? PALETTE.exertion : PALETTE.accent;
        dot(ctx, bx, base - r * stepY, on ? Math.min(w, h) * 0.026 : Math.min(w, h) * 0.015, on ? col : PALETTE.ink3, on ? 0.92 : 0.18);
      }
    });
    drawDotText(ctx, "6A           12P           10P", w * 0.5, h * 0.92, Math.max(1.3, w * 0.006), PALETTE.ink3, { maxWidth: w * 0.86 });
  }

  function renderOverallWidgets(ctx, w, h, p) {
    drawDotText(ctx, "ASCENT PULSE", w * 0.28, h * 0.24, Math.max(1.4, w * 0.0065), PALETTE.ink2, { maxWidth: w * 0.42 });
    for (let i = 0; i < 6; i++) {
      const px = w * 0.10 + i * w * 0.068;
      const py = h * (0.70 - ((i % 3) + 1) * 0.11);
      const on = i / 5 <= p + 0.1;
      dot(ctx, px, py, Math.min(w, h) * 0.045, i === 5 ? PALETTE.flash : PALETTE.send, on ? 0.95 : 0.22);
    }
    drawDotText(ctx, "V7", w * 0.76, h * 0.44, Math.max(2.6, w * 0.012), PALETTE.ink);
    drawDotText(ctx, "30D PRO", w * 0.76, h * 0.74, Math.max(1.4, w * 0.0065), PALETTE.accent, { maxWidth: w * 0.36 });
  }

  function renderWidget(kind, ctx, w, h, p, t, opts = {}) {
    ctx.clearRect(0, 0, w, h);
    const cp = clamp(p);
    switch (kind) {
      case "log-dial": renderLogDial(ctx, w, h, cp, t, opts); break;
      case "log-trail": renderLogTrail(ctx, w, h, cp); break;
      case "review-ring": renderReviewRing(ctx, w, h, cp); break;
      case "review-bars": renderReviewBars(ctx, w, h, cp); break;
      case "body-meters": renderBodyMeters(ctx, w, h, cp); break;
      case "body-trend": renderBodyTrend(ctx, w, h, cp, t); break;
      case "project-route": renderProjectRoute(ctx, w, h, cp, t); break;
      case "style-radar": renderStyleRadar(ctx, w, h, cp, t); break;
      case "archive-skyline": renderArchiveSkyline(ctx, w, h, cp); break;
      case "coach-wave": renderCoachWave(ctx, w, h, cp, t); break;
      case "coach-plan": renderCoachPlan(ctx, w, h, cp); break;
      case "overall-gym": renderOverallGym(ctx, w, h, cp, t, opts); break;
      case "overall-widgets": renderOverallWidgets(ctx, w, h, cp); break;
      default: break;
    }
  }

  function getLiveReadouts(slug, p, opts = {}) {
    const cp = clamp(p);
    switch (slug) {
      case "log":
        return {
          island: cp > 0.6 ? "V6 · 6" : "V4 · 3",
          islandColor: (opts.variant || (cp < 0.34 ? "flash" : cp < 0.68 ? "send" : "project")) === "flash" ? PALETTE.flash : PALETTE.send
        };
      case "review":
        return {
          crowd: cp > 0.55 ? "Moderate" : "Quiet"
        };
      case "projects":
        return {
          highPoint: `HIGH POINT ${Math.max(1, Math.round(lerp(1, 12, cp)))}/12`
        };
      case "archive": {
        const labels = ["V4 · 9 CLIMBS", "V5 · 11 CLIMBS", "V6 · 13 CLIMBS", "V7 · 14 CLIMBS"];
        return {
          hud: labels[Math.min(labels.length - 1, Math.floor(cp * labels.length))]
        };
      }
      case "overall":
        return {
          stat: `V7 · ${Math.round(lerp(72, 84, cp))}% SEND`
        };
      default:
        return {};
    }
  }

  window.DotMatrixEngine = {
    PALETTE,
    syncCanvasSize,
    drawDotText,
    renderOutdoorWorld,
    renderWidget,
    getLiveReadouts
  };
})();
