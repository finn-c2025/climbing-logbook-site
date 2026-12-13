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
    J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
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
    const rawGap = opts.gap ?? unit * 1.35;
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
          } else if (opts.ghostAlpha) {
            ctx.globalAlpha = opts.ghostAlpha * alpha;
            ctx.beginPath();
            ctx.arc(gx + col * step + r, startY + row * step + r, r * 0.72, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
    ctx.restore();
  }

  function drawScreenBackground(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, PALETTE.canvasTop);
    g.addColorStop(0.55, PALETTE.canvasMid);
    g.addColorStop(1, "#E2F1F2");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle micro-dot grid inside screen
    const step = Math.max(10, Math.round(w / 24));
    ctx.fillStyle = "rgba(14, 34, 41, 0.05)";
    for (let y = step * 0.5; y < h; y += step) {
      for (let x = step * 0.5; x < w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawPill(ctx, x, y, w, h, fill, stroke, alpha = 1) {
    const r = Math.min(h / 2, w / 2, 18);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCloudDots(ctx, cx, cy, scale, alpha) {
    const pts = [
      [-2.2, 0.2], [-1.2, -0.4], [0, -0.7], [1.1, -0.35], [2.1, 0.25],
      [-1.5, 0.65], [-0.4, 0.55], [0.7, 0.6], [1.6, 0.7]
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

  // Varied multi-harmonic mountain elevation (natural ridges)
  function ridgeElevation(u, seed) {
    const a = Math.sin(u * 1.9 + seed) * 0.36;
    const b = Math.sin(u * 4.3 + seed * 1.7) * 0.22;
    const c = Math.cos(u * 8.1 - seed * 0.9) * 0.11;
    const peak = Math.pow(Math.max(0, Math.sin(u * 1.45 + seed * 0.5)), 3.2) * 0.45;
    return clamp(0.45 + a + b + c + peak, 0.08, 1.0);
  }

  function renderAlpineBackdrop(ctx, w, h, scrollT, time) {
    ctx.clearRect(0, 0, w, h);

    // Drifting clouds & gliding birds tracked to scrollT
    const cloudDrift = scrollT * w * 0.25 + time * 8;
    const clouds = [
      { x: 0.16, y: 0.22, s: 13, a: 0.14 },
      { x: 0.48, y: 0.15, s: 16, a: 0.11 },
      { x: 0.82, y: 0.26, s: 12, a: 0.15 }
    ];
    clouds.forEach((c) => {
      const cx = ((c.x * w - cloudDrift) % (w + 160) + (w + 160)) % (w + 160) - 80;
      drawCloudDots(ctx, cx, c.y * h, c.s, c.a);
    });

    const birds = [
      { x: 0.28, y: 0.30, s: 8, sp: 1.8 },
      { x: 0.34, y: 0.26, s: 6.5, sp: 2.2 },
      { x: 0.72, y: 0.21, s: 7.5, sp: 1.5 }
    ];
    birds.forEach((b, idx) => {
      const bx = ((b.x * w - scrollT * w * 0.35 + time * 14) % (w + 120) + (w + 120)) % (w + 120) - 60;
      const by = b.y * h + Math.sin(time * 1.2 + idx) * 6;
      drawBirdDots(ctx, bx, by, b.s, time * 4 + idx * 1.3, 0.32);
    });

    // 3 Depth layers of dot-matrix mountain ridges extending cleanly past edges and bottom
    const layers = [
      { pitch: 15, baseY: 0.80, amp: 0.30, seed: 1.2, pan: 0.18, color: PALETTE.ink3, maxAlpha: 0.16 },
      { pitch: 12, baseY: 0.86, amp: 0.28, seed: 3.1, pan: 0.36, color: PALETTE.accent, maxAlpha: 0.22 },
      { pitch: 10, baseY: 0.94, amp: 0.24, seed: 5.4, pan: 0.58, color: PALETTE.ink, maxAlpha: 0.28 }
    ];

    layers.forEach((layer) => {
      const step = layer.pitch;
      for (let x = -step; x <= w + step; x += step) {
        const u = (x / Math.max(600, w)) * 5.2 + scrollT * layer.pan * 2.5;
        const elev = ridgeElevation(u, layer.seed);
        const ridgeY = h * layer.baseY - elev * h * layer.amp;
        for (let y = Math.ceil(ridgeY / step) * step; y <= h + step; y += step) {
          const depth = clamp((y - ridgeY) / (h * 0.24));
          const isCrest = y - ridgeY < step * 1.35;
          const r = isCrest ? step * 0.22 : lerp(step * 0.18, step * 0.10, depth);
          const alpha = isCrest ? layer.maxAlpha : layer.maxAlpha * (1 - depth * 0.72);
          dot(ctx, x, y, r, layer.color, alpha);
        }
      }
    });
  }

  // ---- Individual App Screen Scenes ----

  function renderLog(ctx, w, h, p, t, opts = {}) {
    const variant = opts.variant || (p < 0.34 ? "flash" : p < 0.68 ? "send" : "project");
    const themeColor = variant === "flash" ? PALETTE.flash : variant === "send" ? PALETTE.send : PALETTE.project;
    const grades = ["V2", "V3", "V4", "V5", "V6", "V7"];
    const gIdx = Math.min(grades.length - 1, Math.floor(p * grades.length));

    drawDotText(ctx, "SESSION 00:42", w * 0.5, h * 0.125, Math.max(1.8, w * 0.0075), PALETTE.ink2, { maxWidth: w * 0.80 });
    drawDotText(ctx, "LOG CLIMB", w * 0.5, h * 0.175, Math.max(1.9, w * 0.008), PALETTE.accent, { maxWidth: w * 0.80 });

    // Sweeping dot-matrix grade dial
    const cx = w * 0.5;
    const cy = h * 0.40;
    const ringR = Math.min(w, h) * 0.25;
    const dotsCount = 24;
    for (let i = 0; i < dotsCount; i++) {
      const ang = -Math.PI * 0.85 + (i / (dotsCount - 1)) * Math.PI * 1.7;
      const dx = cx + Math.cos(ang) * ringR;
      const dy = cy + Math.sin(ang) * ringR;
      const active = i / (dotsCount - 1) <= p * 0.85 + 0.12;
      dot(ctx, dx, dy, active ? w * 0.013 : w * 0.008, active ? themeColor : PALETTE.ink3, active ? 0.95 : 0.28);
    }

    // Center giant grade readout
    drawDotText(ctx, grades[gIdx], cx, cy - h * 0.01, Math.max(5.5, w * 0.024), PALETTE.ink);

    // Outcome burst rings
    const burst = ((p * 3) % 1);
    const burstR = ringR * (0.45 + burst * 0.65);
    for (let k = 0; k < 16; k++) {
      const ang = (k / 16) * Math.PI * 2 + t * 0.4;
      dot(ctx, cx + Math.cos(ang) * burstR, cy + Math.sin(ang) * burstR, w * 0.007, themeColor, (1 - burst) * 0.55);
    }

    // 3 Outcome pills
    const pills = [
      { id: "flash", label: "FLASH", color: PALETTE.flash },
      { id: "send", label: "SEND", color: PALETTE.send },
      { id: "project", label: "PROJ", color: PALETTE.project }
    ];
    const pw = w * 0.255;
    const ph = h * 0.056;
    const py = h * 0.62;
    const gap = w * 0.032;
    const startX = cx - (pw * 3 + gap * 2) / 2;
    pills.forEach((item, idx) => {
      const px = startX + idx * (pw + gap);
      const isSel = item.id === variant;
      drawPill(ctx, px, py, pw, ph, isSel ? item.color : "rgba(255,255,255,0.8)", "rgba(14,34,41,0.1)", 1);
      drawDotText(ctx, item.label, px + pw / 2, py + ph / 2, Math.max(1.4, w * 0.006), isSel ? PALETTE.white : PALETTE.ink2, { maxWidth: pw * 0.78 });
    });

    // Live climb trail dots at bottom
    const totalTrail = 8;
    const lit = Math.max(1, Math.round(p * totalTrail));
    const trailY = h * 0.77;
    for (let i = 0; i < totalTrail; i++) {
      const tx = w * 0.16 + (i / (totalTrail - 1)) * w * 0.68;
      const isLit = i < lit;
      const col = i % 3 === 0 ? PALETTE.flash : i % 3 === 1 ? PALETTE.send : PALETTE.project;
      dot(ctx, tx, trailY, isLit ? w * 0.017 : w * 0.01, isLit ? col : PALETTE.ink3, isLit ? 0.95 : 0.24);
    }

    drawDotText(ctx, `${lit} LOGGED TODAY`, cx, h * 0.85, Math.max(1.7, w * 0.007), PALETTE.ink2, { maxWidth: w * 0.82 });
  }

  function renderReview(ctx, w, h, p, t) {
    const cx = w * 0.5;
    drawDotText(ctx, "SESSION REVIEW", cx, h * 0.13, Math.max(2.2, w * 0.009), PALETTE.accent);

    // Send-rate dot ring
    const ringCy = h * 0.33;
    const ringR = Math.min(w, h) * 0.18;
    const ringDots = 28;
    const targetPct = Math.round(lerp(24, 82, smoothstep(0.05, 0.85, p)));
    const filledCount = Math.round((targetPct / 100) * ringDots);

    for (let i = 0; i < ringDots; i++) {
      const ang = -Math.PI / 2 + (i / ringDots) * Math.PI * 2;
      const dx = cx + Math.cos(ang) * ringR;
      const dy = ringCy + Math.sin(ang) * ringR;
      const on = i < filledCount;
      dot(ctx, dx, dy, on ? w * 0.013 : w * 0.0085, on ? PALETTE.send : PALETTE.ink3, on ? 0.95 : 0.24);
    }
    drawDotText(ctx, `${targetPct}%`, cx, ringCy, Math.max(4.2, w * 0.018), PALETTE.ink);

    // Grade bar dot columns (V2..V7)
    const bars = [
      { label: "V2", h: 3 },
      { label: "V3", h: 5 },
      { label: "V4", h: 7 },
      { label: "V5", h: 6 },
      { label: "V6", h: 4 },
      { label: "V7", h: 2 }
    ];
    const barTop = h * 0.68;
    const barUnit = w * 0.017;
    bars.forEach((b, bi) => {
      const bx = w * 0.18 + bi * (w * 0.128);
      const showDots = Math.round(b.h * smoothstep(0.15 + bi * 0.06, 0.75 + bi * 0.04, p));
      for (let d = 0; d < 7; d++) {
        const dy = barTop - d * (barUnit * 1.55);
        const on = d < showDots;
        const col = bi >= 4 ? PALETTE.flash : PALETTE.accent;
        dot(ctx, bx, dy, on ? w * 0.013 : w * 0.008, on ? col : PALETTE.ink3, on ? 0.92 : 0.16);
      }
      drawDotText(ctx, b.label, bx, barTop + h * 0.042, Math.max(1.8, w * 0.007), PALETTE.ink2);
    });

    // Crowd selector
    const crowdLabels = ["QUIET", "MOD", "BUSY"];
    const activeCrowd = p > 0.55 ? 1 : 0;
    const cy = h * 0.83;
    crowdLabels.forEach((lbl, idx) => {
      const px = w * 0.18 + idx * w * 0.24;
      const isOn = idx === activeCrowd;
      drawPill(ctx, px, cy, w * 0.20, h * 0.052, isOn ? PALETTE.ctaDark : "rgba(255,255,255,0.8)", "rgba(14,34,41,0.1)", 1);
      drawDotText(ctx, lbl, px + w * 0.10, cy + h * 0.026, Math.max(1.7, w * 0.0068), isOn ? PALETTE.white : PALETTE.ink2);
    });
  }

  function renderBody(ctx, w, h, p, t) {
    const cx = w * 0.5;
    drawDotText(ctx, "BODY MEASURES", cx, h * 0.13, Math.max(1.8, w * 0.0075), PALETTE.accent, { maxWidth: w * 0.82 });

    const meters = [
      { label: "EXERTION", val: 7.4, color: PALETTE.exertion, y: 0.27 },
      { label: "FINGERS", val: 6.2, color: PALETTE.send, y: 0.41 },
      { label: "BODY", val: 8.0, color: PALETTE.project, y: 0.55 }
    ];

    meters.forEach((m, idx) => {
      const prog = smoothstep(idx * 0.12, 0.65 + idx * 0.1, p);
      const activeDots = Math.round(m.val * prog);
      const y = h * m.y;
      drawDotText(ctx, m.label, w * 0.12, y - h * 0.04, Math.max(1.5, w * 0.0062), PALETTE.ink, { align: "left", maxWidth: w * 0.50 });
      drawDotText(ctx, (m.val * prog).toFixed(1), w * 0.88, y - h * 0.04, Math.max(1.7, w * 0.007), m.color, { align: "right", maxWidth: w * 0.22 });

      for (let i = 0; i < 10; i++) {
        const dx = w * 0.155 + (i / 9) * w * 0.69;
        const on = i < activeDots;
        dot(ctx, dx, y, on ? w * 0.020 : w * 0.013, on ? m.color : PALETTE.ink3, on ? 0.95 : 0.22);
      }
    });

    // 14-session fatigue wave
    drawDotText(ctx, "14-SESSION TREND", cx, h * 0.67, Math.max(1.5, w * 0.0062), PALETTE.ink2, { maxWidth: w * 0.82 });
    const pts = 14;
    const waveBase = h * 0.80;
    for (let i = 0; i < pts; i++) {
      const frac = i / (pts - 1);
      if (frac > smoothstep(0.2, 0.95, p) + 0.08) continue;
      const x = w * 0.14 + frac * w * 0.72;
      const waveY = waveBase - (Math.sin(i * 0.75 + t * 0.4) * 0.5 + 0.5) * h * 0.08;
      dot(ctx, x, waveY, w * 0.013, i > 10 ? PALETTE.accentBright : PALETTE.accent, 0.9);
      dot(ctx, x, waveBase + h * 0.02, w * 0.006, PALETTE.ink3, 0.22);
    }
  }

  function renderProjects(ctx, w, h, p, t) {
    const cx = w * 0.5;
    drawDotText(ctx, "PROJECT BLUEPRINT", cx, h * 0.125, Math.max(2.0, w * 0.0082), PALETTE.project);
    drawDotText(ctx, "V7 · 12 MOVES", cx, h * 0.17, Math.max(1.9, w * 0.0075), PALETTE.ink2);

    // Subtle overhang grid
    const gridStep = w * 0.095;
    for (let y = h * 0.23; y <= h * 0.78; y += gridStep) {
      for (let x = w * 0.15; x <= w * 0.85; x += gridStep) {
        dot(ctx, x, y, 1.2, PALETTE.ink3, 0.18);
      }
    }

    // 10-hold climbing path bottom -> top
    const holds = [
      [0.34, 0.75, "START"],
      [0.48, 0.69, ""],
      [0.64, 0.63, "CRIMP"],
      [0.52, 0.56, ""],
      [0.32, 0.50, "HEEL"],
      [0.44, 0.43, ""],
      [0.66, 0.37, "CRUX"],
      [0.54, 0.30, ""],
      [0.42, 0.25, "TOP"]
    ];
    const progressHold = p * (holds.length - 1);

    // Connecting dotted line
    for (let i = 0; i < holds.length - 1; i++) {
      const [x1, y1] = holds[i];
      const [x2, y2] = holds[i + 1];
      const segOn = progressHold >= i;
      for (let s = 1; s <= 4; s++) {
        const f = s / 5;
        dot(ctx, lerp(x1, x2, f) * w, lerp(y1, y2, f) * h, w * 0.007, segOn ? PALETTE.project : PALETTE.ink3, segOn ? 0.55 : 0.18);
      }
    }

    // Holds
    holds.forEach(([hx, hy, label], idx) => {
      const x = hx * w;
      const y = hy * h;
      const reached = idx <= progressHold + 0.15;
      const isCurrent = Math.abs(idx - progressHold) < 0.75;
      const col = idx === holds.length - 1 && reached ? PALETTE.send : reached ? PALETTE.project : PALETTE.ink3;
      if (isCurrent) {
        const pulse = 1 + Math.sin(t * 5) * 0.18;
        dot(ctx, x, y, w * 0.036 * pulse, col, 0.22);
      }
      dot(ctx, x, y, reached ? w * 0.022 : w * 0.015, col, reached ? 0.95 : 0.32);
      if (label) {
        drawDotText(ctx, label, x + (hx > 0.5 ? -w * 0.055 : w * 0.055), y, Math.max(1.5, w * 0.006), reached ? PALETTE.ink : PALETTE.ink3, { align: hx > 0.5 ? "right" : "left" });
      }
    });

    // Top-out burst
    if (p > 0.86) {
      const burst = (p - 0.86) / 0.14;
      const [tx, ty] = holds[holds.length - 1];
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        dot(ctx, tx * w + Math.cos(ang) * burst * w * 0.11, ty * h + Math.sin(ang) * burst * w * 0.11, w * 0.009, PALETTE.accentBright, 1 - burst * 0.5);
      }
    }

    const highMove = Math.min(12, Math.max(1, Math.round(lerp(1, 12, p))));
    drawPill(ctx, w * 0.18, h * 0.83, w * 0.64, h * 0.06, "rgba(255,255,255,0.85)", "rgba(14,34,41,0.1)", 1);
    drawDotText(ctx, `HIGH POINT ${highMove}/12`, cx, h * 0.86, Math.max(1.9, w * 0.0076), PALETTE.ink);
  }

  function renderStyle(ctx, w, h, p, t) {
    const cx = w * 0.5;
    const cy = h * 0.49;
    const maxR = Math.min(w, h) * 0.27;
    const axes = ["SLAB", "VERT", "OVHG", "ROOF", "CRIMP", "DYNO"];
    const baseVals = [0.64, 0.86, 0.78, 0.52, 0.88, 0.70];

    drawDotText(ctx, "STYLE RADAR", cx, h * 0.13, Math.max(2.2, w * 0.009), PALETTE.accent);
    drawDotText(ctx, "CLIMBING DNA", cx, h * 0.175, Math.max(1.8, w * 0.0075), PALETTE.ink2);

    // Concentric hexagonal dot rings
    [0.33, 0.66, 1.0].forEach((ringScale) => {
      const ringPts = 30;
      for (let i = 0; i < ringPts; i++) {
        const ang = -Math.PI / 2 + (i / ringPts) * Math.PI * 2;
        dot(ctx, cx + Math.cos(ang) * maxR * ringScale, cy + Math.sin(ang) * maxR * ringScale, 1.4, PALETTE.ink3, 0.25);
      }
    });

    // Spokes + labels
    const polyPts = [];
    const reveal = smoothstep(0.05, 0.85, p);
    axes.forEach((lbl, idx) => {
      const ang = -Math.PI / 2 + (idx / axes.length) * Math.PI * 2;
      for (let s = 1; s <= 5; s++) {
        const r = (s / 5) * maxR;
        dot(ctx, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 1.3, PALETTE.ink3, 0.22);
      }
      const lx = cx + Math.cos(ang) * (maxR + w * 0.105);
      const ly = cy + Math.sin(ang) * (maxR + h * 0.055);
      drawDotText(ctx, lbl, lx, ly, Math.max(1.6, w * 0.0064), PALETTE.ink2);

      const dyn = baseVals[idx] * lerp(0.35, 1.0, reveal) + Math.sin(t * 1.4 + idx) * 0.025;
      polyPts.push([cx + Math.cos(ang) * maxR * dyn, cy + Math.sin(ang) * maxR * dyn]);
    });

    // Translucent polygon fill + dotted perimeter
    ctx.save();
    ctx.beginPath();
    polyPts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = "rgba(15, 118, 126, 0.16)";
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    polyPts.forEach(([px, py]) => {
      dot(ctx, px, py, w * 0.017, PALETTE.accentBright, 0.95);
      dot(ctx, px, py, w * 0.009, PALETTE.ink, 0.9);
    });

    drawDotText(ctx, "BALANCED CRIMP", cx, h * 0.84, Math.max(2.0, w * 0.008), PALETTE.ink);
  }

  function renderArchive(ctx, w, h, p, t) {
    const cx = w * 0.5;
    drawDotText(ctx, "MOUNTAIN ARCHIVE", cx, h * 0.13, Math.max(2.1, w * 0.0086), PALETTE.accent);

    // Drifting clouds & birds inside screen
    drawCloudDots(ctx, ((w * 0.24 - p * 40 + t * 5) % (w + 60)), h * 0.25, 7, 0.22);
    drawCloudDots(ctx, ((w * 0.78 - p * 60 + t * 7) % (w + 60)), h * 0.21, 6, 0.18);
    drawBirdDots(ctx, ((w * 0.62 - p * 50 + t * 10) % (w + 40)), h * 0.30, 5, t * 4, 0.45);

    // Panning dot-matrix peaks
    const step = Math.max(7, Math.round(w / 30));
    const pan = p * 3.2;
    const baseY = h * 0.76;
    const amp = h * 0.32;

    for (let x = w * 0.04; x <= w * 0.96; x += step) {
      const u = (x / w) * 4.5 + pan;
      const elev = ridgeElevation(u, 2.2);
      const ridgeY = baseY - elev * amp;
      const nearPlayhead = Math.abs(x - cx) < step * 1.4;
      for (let y = Math.ceil(ridgeY / step) * step; y <= baseY + step; y += step) {
        const depth = clamp((y - ridgeY) / (h * 0.26));
        const isCrest = y - ridgeY < step * 1.25;
        const col = nearPlayhead ? PALETTE.flash : isCrest ? PALETTE.ink : PALETTE.accent;
        const a = nearPlayhead ? 0.95 : isCrest ? 0.85 : 0.45 * (1 - depth * 0.6);
        dot(ctx, x, y, isCrest ? step * 0.28 : step * 0.20, col, a);
      }
    }

    // Playhead vertical line + summit beacon
    const centerElev = ridgeElevation((0.5) * 4.5 + pan, 2.2);
    const summitY = baseY - centerElev * amp;
    ctx.save();
    ctx.strokeStyle = "rgba(15, 118, 126, 0.45)";
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(cx, h * 0.23);
    ctx.lineTo(cx, baseY + 8);
    ctx.stroke();
    ctx.restore();
    dot(ctx, cx, summitY, w * 0.026, PALETTE.flash, 0.3);
    dot(ctx, cx, summitY, w * 0.015, PALETTE.flash, 1);

    // Session HUD pill
    const readouts = ["V4 · 9 CLIMBS", "V5 · 11 CLIMBS", "V6 · 13 CLIMBS", "V7 · 14 CLIMBS"];
    const idx = Math.min(readouts.length - 1, Math.floor(p * readouts.length));
    drawPill(ctx, w * 0.14, h * 0.82, w * 0.72, h * 0.065, "rgba(255,255,255,0.88)", "rgba(14,34,41,0.1)", 1);
    drawDotText(ctx, readouts[idx], cx, h * 0.852, Math.max(1.9, w * 0.0076), PALETTE.ink);
  }

  function renderCoach(ctx, w, h, p, t) {
    const cx = w * 0.5;
    drawDotText(ctx, "AI CLIMBING COACH", cx, h * 0.13, Math.max(1.6, w * 0.0068), PALETTE.accent, { maxWidth: w * 0.82 });

    // Luminous dot sine-wave AI signal
    const waveCols = 22;
    for (let i = 0; i < waveCols; i++) {
      const f = i / (waveCols - 1);
      const x = w * 0.14 + f * w * 0.72;
      const y1 = h * 0.25 + Math.sin(f * 6.5 - t * 3.2) * h * 0.032;
      const y2 = h * 0.25 + Math.cos(f * 5.0 + t * 2.4) * h * 0.022;
      dot(ctx, x, y1, w * 0.013, PALETTE.accentBright, 0.9);
      dot(ctx, x, y2, w * 0.008, PALETTE.project, 0.55);
    }

    // 3-item session plan checklist
    const items = [
      { label: "WARMUP 4XV2", thresh: 0.2 },
      { label: "SLAB 3XV4", thresh: 0.5 },
      { label: "LIMIT 2XV6", thresh: 0.78 }
    ];
    items.forEach((item, idx) => {
      const y = h * (0.40 + idx * 0.115);
      const done = p >= item.thresh;
      drawPill(ctx, w * 0.11, y - h * 0.042, w * 0.78, h * 0.084, "rgba(255,255,255,0.84)", done ? "rgba(15,118,126,0.28)" : "rgba(14,34,41,0.08)", 1);
      // Dot check circle
      const bx = w * 0.19;
      if (done) {
        dot(ctx, bx, y, w * 0.024, PALETTE.send, 1);
        dot(ctx, bx, y, w * 0.010, PALETTE.white, 1);
      } else {
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          dot(ctx, bx + Math.cos(ang) * w * 0.022, y + Math.sin(ang) * w * 0.022, 1.6, PALETTE.ink3, 0.65);
        }
      }
      drawDotText(ctx, item.label, w * 0.27, y, Math.max(1.5, w * 0.0062), done ? PALETTE.ink : PALETTE.ink2, { align: "left", maxWidth: w * 0.58 });
    });

    // Next focus pill
    const showNext = smoothstep(0.65, 0.95, p);
    drawPill(ctx, w * 0.11, h * 0.78, w * 0.78, h * 0.082, PALETTE.ctaDark, null, 0.25 + showNext * 0.75);
    drawDotText(ctx, "NEXT: FOOTWORK", cx, h * 0.821, Math.max(1.6, w * 0.0064), PALETTE.white, { alpha: 0.4 + showNext * 0.6, maxWidth: w * 0.68 });
  }

  function renderOverall(ctx, w, h, p, t, opts = {}) {
    const cx = w * 0.5;
    const dayMode = opts.dayMode || (p > 0.5 ? "weekend" : "weekday");
    drawDotText(ctx, "STATS & TIMINGS", cx, h * 0.125, Math.max(2.0, w * 0.008), PALETTE.accent);

    // Top 30-day hero numbers
    const gradeNum = p > 0.6 ? "V7" : "V6";
    const rateNum = `${Math.round(lerp(72, 84, p))}%`;
    drawDotText(ctx, gradeNum, w * 0.30, h * 0.22, Math.max(4.0, w * 0.016), PALETTE.ink);
    drawDotText(ctx, rateNum, w * 0.70, h * 0.22, Math.max(4.0, w * 0.016), PALETTE.send);
    drawDotText(ctx, "MAX", w * 0.30, h * 0.29, Math.max(1.6, w * 0.0065), PALETTE.ink2);
    drawDotText(ctx, "SEND", w * 0.70, h * 0.29, Math.max(1.6, w * 0.0065), PALETTE.ink2);

    // Gym Timings Weekday / Weekend tabs + dot bars
    drawDotText(ctx, dayMode === "weekday" ? "WEEKDAY GYM" : "WEEKEND GYM", cx, h * 0.37, Math.max(1.8, w * 0.0072), PALETTE.ink);
    const weekdayVals = [2, 3, 2, 4, 6, 7, 5, 3];
    const weekendVals = [3, 6, 7, 6, 5, 4, 2, 1];
    const vals = dayMode === "weekday" ? weekdayVals : weekendVals;
    const chartBase = h * 0.57;
    vals.forEach((v, idx) => {
      const bx = w * 0.15 + idx * (w * 0.10);
      const count = Math.max(1, Math.round(v * smoothstep(0.05, 0.7, p)));
      for (let r = 0; r < 7; r++) {
        const on = r < count;
        const col = v >= 6 ? PALETTE.exertion : PALETTE.accent;
        dot(ctx, bx, chartBase - r * (w * 0.036), on ? w * 0.011 : w * 0.007, on ? col : PALETTE.ink3, on ? 0.92 : 0.18);
      }
    });

    // Bottom mini Pro Dot-Matrix Widgets preview
    drawDotText(ctx, "PRO WIDGETS", cx, h * 0.65, Math.max(1.7, w * 0.0068), PALETTE.accent);
    const cardW = w * 0.38;
    const cardH = h * 0.17;
    const cy = h * 0.70;
    drawPill(ctx, w * 0.10, cy, cardW, cardH, "rgba(255,255,255,0.88)", "rgba(14,34,41,0.1)", 1);
    drawPill(ctx, w * 0.52, cy, cardW, cardH, "rgba(255,255,255,0.88)", "rgba(14,34,41,0.1)", 1);

    // Widget 1: Ascent Pulse mini dots
    drawDotText(ctx, "PULSE", w * 0.29, cy + cardH * 0.26, Math.max(1.5, w * 0.006), PALETTE.ink2);
    for (let i = 0; i < 6; i++) {
      const px = w * 0.16 + i * w * 0.052;
      const py = cy + cardH * (0.72 - ((i % 3) + 1) * 0.10);
      dot(ctx, px, py, w * 0.011, i === 5 ? PALETTE.flash : PALETTE.send, 0.95);
    }

    // Widget 2: Summit mini gauge
    drawDotText(ctx, "V7", w * 0.71, cy + cardH * 0.45, Math.max(2.4, w * 0.0095), PALETTE.ink);
    drawDotText(ctx, "14D", w * 0.71, cy + cardH * 0.76, Math.max(1.5, w * 0.006), PALETTE.accent);
  }

  function renderScene(slug, ctx, w, h, p, t, opts = {}) {
    drawScreenBackground(ctx, w, h);
    const cp = clamp(p);
    switch (slug) {
      case "log": renderLog(ctx, w, h, cp, t, opts); break;
      case "review": renderReview(ctx, w, h, cp, t, opts); break;
      case "body": renderBody(ctx, w, h, cp, t, opts); break;
      case "projects": renderProjects(ctx, w, h, cp, t, opts); break;
      case "style": renderStyle(ctx, w, h, cp, t, opts); break;
      case "archive": renderArchive(ctx, w, h, cp, t, opts); break;
      case "coach": renderCoach(ctx, w, h, cp, t, opts); break;
      case "overall": renderOverall(ctx, w, h, cp, t, opts); break;
      default: renderLog(ctx, w, h, cp, t, opts); break;
    }
  }

  function getIslandMeta(slug, p) {
    const cp = clamp(p);
    switch (slug) {
      case "log": return { label: cp > 0.6 ? "V6 · 6" : "V4 · 3", color: cp < 0.34 ? PALETTE.flash : PALETTE.send };
      case "review": return { label: `${Math.round(lerp(24, 82, cp))}%`, color: PALETTE.send };
      case "body": return { label: "FEEL 7.4", color: PALETTE.exertion };
      case "projects": return { label: `${Math.max(1, Math.round(lerp(1, 12, cp)))}/12`, color: PALETTE.project };
      case "style": return { label: "RADAR", color: PALETTE.accentBright };
      case "archive": return { label: cp > 0.65 ? "V7 · 14" : "V5 · 11", color: PALETTE.flash };
      case "coach": return { label: "AI PLAN", color: PALETTE.accentBright };
      case "overall": return { label: "PRO · V7", color: PALETTE.send };
      default: return { label: "LIVE", color: PALETTE.accentBright };
    }
  }

  window.DotMatrixEngine = {
    PALETTE,
    syncCanvasSize,
    drawDotText,
    renderAlpineBackdrop,
    renderScene,
    getIslandMeta
  };
})();
