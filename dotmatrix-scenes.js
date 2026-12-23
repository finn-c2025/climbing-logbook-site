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
    attempt: "#73858F",
    white: "#FFFFFF"
  };

  // Exact 5x7 font5x7 from GlassyBackground.swift
  const FONT = {
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
    "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
    D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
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
    ":": ["00", "01", "00", "00", "00", "01", "00"],
    ".": ["00", "00", "00", "00", "00", "01", "01"],
    "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
    "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
    "-": ["0000", "0000", "0000", "1111", "0000", "0000", "0000"],
    "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
    "·": ["000", "000", "000", "010", "000", "000", "000"],
    " ": ["00", "00", "00", "00", "00", "00", "00"]
  };

  // Exact 7x7 DotMatrixGlyph matrices from GlassyBackground.swift
  const GLYPHS = {
    mountain: [".......", "..#....", ".###.#.", ".######", "#######", "#######", "......."],
    stats:    [".....#.", ".....#.", "...#.#.", "...#.#.", ".#.#.#.", ".#.#.#.", ".#####."],
    lab:      ["...#...", "...#...", "..###..", "#######", "..###..", "...#...", "...#..."],
    play:     [".#.....", ".###...", ".#####.", ".######", ".#####.", ".###...", ".#....."],
    check:    [".......", "......#", ".....#.", "#...#..", ".#.#...", "..#....", "......."],
    bolt:     ["...##..", "..##...", ".##....", "######.", "...##..", "..##...", ".#....."],
    flag:     [".#.....", ".#####.", ".####..", ".#####.", ".#.....", ".#.....", ".#....."],
    ring:     ["..###..", ".#...#.", "#.....#", "#.....#", "#.....#", ".#...#.", "..###.."],
    climber:  ["...#.#.", "..###..", ".#.#...", "..###..", "..#.#..", ".#...#.", "......."],
    flame:    ["...#...", "..##...", ".####..", ".#.##.#", "#..#..#", ".#####.", "..###.."],
    pin:      ["..###..", ".#...#.", ".#.#.#.", ".#...#.", "..###..", "...#...", "...#..."]
  };

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const positiveMod = (v, m) => (m > 0 ? ((v % m) + m) % m : 0);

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

  // Exact DotMatrixGridView renderer with waveStagger
  function renderDotGrid(ctx, w, h, grid, accentMask, opts = {}) {
    const rows = grid.length;
    const cols = rows ? grid[0].length : 0;
    if (!rows || !cols) return;

    const pad = opts.pad ?? 4;
    const pitch = Math.min((w - pad * 2) / cols, (h - pad * 2) / rows);
    const totalW = cols * pitch;
    const totalH = rows * pitch;
    const ox = (w - totalW) * 0.5;
    const oy = (h - totalH) * 0.5;
    const dotR = pitch * (opts.radiusRatio ?? 0.38);
    const litColor = opts.litColor ?? PALETTE.ink;
    const accentColor = opts.accentColor ?? PALETTE.accentBright;
    const unlitAlpha = opts.unlitAlpha ?? 0.065;
    const reveal = opts.reveal ?? 1.0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = ox + (c + 0.5) * pitch;
        const cy = oy + (r + 0.5) * pitch;
        const val = grid[r][c];
        const isAcc = accentMask && accentMask[r] && accentMask[r][c];

        if (unlitAlpha > 0) {
          dot(ctx, cx, cy, dotR * 0.78, PALETTE.ink, unlitAlpha);
        }
        if (val > 0.02) {
          const diag = (r + c) / Math.max(1, rows + cols - 2);
          const local = clamp((reveal - diag * 0.28) / 0.72);
          if (local > 0.02) {
            dot(ctx, cx, cy, dotR * (0.45 + 0.55 * local), isAcc ? accentColor : litColor, val * local);
          }
        }
      }
    }
  }

  // Exact DotMatrixText (5x7 bitmap font with 1-dot inter-char gap)
  function drawDotText(ctx, text, cx, cy, unit, color, opts = {}) {
    const str = String(text).toUpperCase();
    const colsPerChar = [];
    for (let i = 0; i < str.length; i++) {
      const g = FONT[str[i]] || FONT[" "];
      colsPerChar.push(g[0].length);
    }
    const totalCols = colsPerChar.reduce((a, b) => a + b, 0) + Math.max(0, str.length - 1);
    const rawPitch = unit * 1.38;
    const rawW = totalCols * rawPitch;
    const scaleDown = opts.maxWidth && rawW > opts.maxWidth ? opts.maxWidth / rawW : 1;
    const pitch = rawPitch * scaleDown;
    const dotR = unit * 0.5 * scaleDown;
    const totalW = totalCols * pitch;
    const totalH = 7 * pitch;
    const startX = opts.align === "left" ? cx : opts.align === "right" ? cx - totalW : cx - totalW / 2;
    const startY = cy - totalH / 2;
    const alpha = opts.alpha ?? 1;
    const unlitAlpha = opts.unlitAlpha ?? 0;

    let colCursor = 0;
    for (let i = 0; i < str.length; i++) {
      const glyph = FONT[str[i]] || FONT[" "];
      const cw = glyph[0].length;
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < cw; c++) {
          const px = startX + (colCursor + c + 0.5) * pitch;
          const py = startY + (r + 0.5) * pitch;
          if (glyph[r][c] === "1") {
            dot(ctx, px, py, dotR, color, alpha);
          } else if (unlitAlpha > 0) {
            dot(ctx, px, py, dotR * 0.78, PALETTE.ink, unlitAlpha * alpha);
          }
        }
      }
      colCursor += cw + 1;
    }
  }

  // ---- Exact OnboardingAlpineWorldCanvas (OnboardingView.swift) ----

  const BIRD_FRAMES = [
    [[1, 0, 0, 0, 0, 0, 1], [0, 1, 0, 0, 0, 1, 0], [0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 1, 0, 0, 0]],
    [[0, 0, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 1, 1], [0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 0, 0, 0]],
    [[0, 0, 0, 0, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0], [0, 1, 0, 1, 0, 1, 0], [1, 0, 0, 0, 0, 0, 1]]
  ];

  const CLOUD_PATTERN = [
    [0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0],
    [0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ];

  function terrainRidgeY(worldX, w, h) {
    const baseFloor = h * 0.78;
    const u = worldX / Math.max(w, 600);
    const pA = Math.exp(-Math.pow((positiveMod(u, 1.4) - 0.38) / 0.22, 2)) * 165;
    const pB = Math.exp(-Math.pow((positiveMod(u + 0.55, 1.7) - 0.62) / 0.26, 2)) * 210;
    const pC = Math.exp(-Math.pow((positiveMod(u + 0.18, 1.1) - 0.50) / 0.18, 2)) * 120;
    const crag = Math.sin(worldX * 0.042) * 5.0 + Math.sin(worldX * 0.105) * 2.2;
    return baseFloor - Math.max(pA, pB, pC) + crag;
  }

  function renderOutdoorWorld(ctx, w, h, cameraX, time, activeIdx = -1, activeP = 0) {
    ctx.clearRect(0, 0, w, h);
    const scrollX = cameraX * w * 0.55;

    // 1. Exact Dot-Matrix Clouds
    const cloudSpecs = [
      { baseX: 0.18, yFrac: 0.16, speed: 4.0, step: 7.2, alpha: 0.72, parallax: 0.24 },
      { baseX: 0.62, yFrac: 0.12, speed: 3.1, step: 6.2, alpha: 0.58, parallax: 0.30 },
      { baseX: 0.90, yFrac: 0.22, speed: 5.2, step: 7.6, alpha: 0.66, parallax: 0.36 }
    ];
    cloudSpecs.forEach((spec, idx) => {
      const wrapW = w + 180;
      const drift = time * spec.speed + idx * 37;
      const ox = positiveMod(spec.baseX * wrapW + drift - scrollX * spec.parallax, wrapW) - 90;
      const oy = h * spec.yFrac + Math.sin(time * 0.35 + idx) * 4;
      for (let r = 0; r < CLOUD_PATTERN.length; r++) {
        for (let c = 0; c < CLOUD_PATTERN[r].length; c++) {
          if (CLOUD_PATTERN[r][c] !== 1) continue;
          const isUnderside = r === CLOUD_PATTERN.length - 1;
          dot(ctx, ox + c * spec.step, oy + r * spec.step, isUnderside ? 2.1 : 2.5, isUnderside ? PALETTE.accent : PALETTE.white, isUnderside ? 0.10 : spec.alpha);
        }
      }
    });

    // 2. Exact 3-Frame Animated Dot-Matrix Birds
    const birdSpecs = [
      { baseX: 0.14, yFrac: 0.20, speed: 22.0, pitch: 3.8, phase: 0.0, tint: false, parallax: 0.48 },
      { baseX: 0.24, yFrac: 0.23, speed: 20.0, pitch: 3.2, phase: 1.3, tint: true, parallax: 0.54 },
      { baseX: 0.60, yFrac: 0.15, speed: 16.5, pitch: 2.9, phase: 2.7, tint: false, parallax: 0.50 },
      { baseX: 0.84, yFrac: 0.26, speed: 25.0, pitch: 4.0, phase: 4.1, tint: true, parallax: 0.60 }
    ];
    birdSpecs.forEach((b, idx) => {
      const wrapW = w + 100;
      const cx = positiveMod(b.baseX * wrapW + time * b.speed - scrollX * b.parallax, wrapW) - 50;
      const cy = h * b.yFrac + Math.sin(time * 1.15 + b.phase) * 7.5;
      const cycle = (time * 0.55 + b.phase) % 3.4;
      const flapSeq = [0, 1, 2, 1];
      const frameIdx = cycle > 2.2 ? 1 : flapSeq[Math.floor(time * 6.5 + idx) % flapSeq.length];
      const matrix = BIRD_FRAMES[frameIdx];
      const dotR = b.pitch * 0.42;
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (matrix[r][c] === 1) {
            dot(ctx, cx + (c - 3) * b.pitch, cy + (r - 2) * b.pitch, dotR, b.tint ? PALETTE.accent : PALETTE.ink, b.tint ? 0.72 : 0.62);
          }
        }
      }
    });

    // 3. Exact Shimmering Air Motes
    for (let idx = 0; idx < 14; idx++) {
      const seed = idx * 1.73;
      const baseX = (Math.sin(seed * 3.1) * 0.5 + 0.5) * w;
      const px = positiveMod(baseX + time * (4.0 + (idx % 3) * 2.5) - scrollX * 0.68, w);
      const baseY = h * (0.14 + (idx % 5) * 0.10);
      const spanH = Math.max(h * 0.60, 1);
      const py = h * 0.70 - positiveMod(spanH - (baseY - h * 0.12) + time * (7.0 + (idx % 4) * 2.0), spanH);
      const shimmer = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(time * 2.1 + seed));
      dot(ctx, px, py, 1.35, PALETTE.accentBright, shimmer);
    }

    // 4. Exact Background Range (batched path, 9px pitch, inkPrimary 0.065)
    ctx.save();
    ctx.fillStyle = "rgba(14, 34, 41, 0.07)";
    ctx.beginPath();
    for (let cx = 4; cx < w; cx += 9) {
      const worldX = cx + scrollX * 0.42;
      const phase = positiveMod(worldX * 0.0045 + 0.2, 1.0);
      const tri = (1.0 - Math.abs(phase * 2.0 - 1.0)) * 92;
      const ry = h * 0.64 - tri + Math.sin(worldX * 0.024) * 18 + Math.sin(worldX * 0.068) * 6;
      for (let cy = ry; cy < h; cy += 9) {
        ctx.moveTo(cx + 1.25, cy);
        ctx.arc(cx, cy, 1.25, 0, Math.PI * 2);
      }
    }
    ctx.fill();

    // 5. Exact Foreground Range (4 alpha-bucketed paths, 7px pitch, 3-band depth shading)
    const crestPath = new Path2D();
    const tealHiPath = new Path2D();
    const tealMidPath = new Path2D();
    const fadePath = new Path2D();

    for (let cx = 3.5; cx < w; cx += 7) {
      const worldX = cx + scrollX;
      const rY = terrainRidgeY(worldX, w, h);
      for (let cy = rY; cy <= h; cy += 7) {
        const depth = cy - rY;
        if (depth < 7.5) {
          crestPath.moveTo(cx + 2.15, cy);
          crestPath.arc(cx, cy, 2.15, 0, Math.PI * 2);
        } else if (depth < 28) {
          tealHiPath.moveTo(cx + 1.8, cy);
          tealHiPath.arc(cx, cy, 1.8, 0, Math.PI * 2);
        } else if (depth < 56) {
          tealMidPath.moveTo(cx + 1.65, cy);
          tealMidPath.arc(cx, cy, 1.65, 0, Math.PI * 2);
        } else {
          fadePath.moveTo(cx + 1.4, cy);
          fadePath.arc(cx, cy, 1.4, 0, Math.PI * 2);
        }
      }
    }
    ctx.fillStyle = "rgba(14, 34, 41, 0.78)";
    ctx.fill(crestPath);
    ctx.fillStyle = "rgba(15, 118, 126, 0.56)";
    ctx.fill(tealHiPath);
    ctx.fillStyle = "rgba(15, 118, 126, 0.30)";
    ctx.fill(tealMidPath);
    ctx.fillStyle = "rgba(14, 34, 41, 0.08)";
    ctx.fill(fadePath);
    ctx.restore();

    // 6. Basecamp Planted Dot-Matrix Flagpole + Fluttering 6x10 Pennant (at worldX = 0.5 * w)
    const flagWX = w * 0.5;
    const flagSX = flagWX - scrollX;
    if (flagSX > -80 && flagSX < w + 80) {
      const summitY = terrainRidgeY(flagWX, w, h);
      dot(ctx, flagSX, summitY, 10, PALETTE.accentBright, 0.28);
      for (let i = 0; i <= 11; i++) {
        dot(ctx, flagSX, summitY - (i / 11) * 64, i === 0 ? 2.6 : 1.7, PALETTE.ink, 0.86);
      }
      const poleTopY = summitY - 64;
      for (let col = 0; col < 10; col++) {
        const taper = Math.floor(((1 - col / 10) * 6) * 0.5);
        const minR = taper;
        const maxR = 5 - taper;
        if (minR > maxR) continue;
        const wave = Math.sin(time * 4.8 - col * 0.65) * col * 0.38;
        for (let row = minR; row <= maxR; row++) {
          const isEdge = col === 0 || row === minR || row === maxR;
          dot(ctx, flagSX + 5 + col * 4.2, poleTopY + row * 4.2 + wave, isEdge ? 1.75 : 1.55, isEdge ? PALETTE.accent : PALETTE.accentBright, 0.92);
        }
      }
    }

    // 7. Active Landmark Summit Beacon + Flowing Ridge Pulse
    if (activeIdx >= 0) {
      const targetWX = (activeIdx + 1) * w * 0.55 + w * 0.5;
      const sx = targetWX - scrollX;
      if (sx > -40 && sx < w + 40) {
        const sy = terrainRidgeY(targetWX, w, h);
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.8);
        dot(ctx, sx, sy, 8 + pulse * 4, PALETTE.accentBright, 0.25 + activeP * 0.15);
        dot(ctx, sx, sy, 3.8, PALETTE.accent, 0.95);
      }
    }
  }

  // ---- Exact App Dot-Matrix Components ----

  function emptyMatrix(rows, cols) {
    return {
      grid: Array.from({ length: rows }, () => Array(cols).fill(0)),
      accent: Array.from({ length: rows }, () => Array(cols).fill(false))
    };
  }

  // Exact DotMatrixScene.makeHomeWall (14x22)
  function renderAppHomeWall(ctx, w, h, p, t) {
    const rows = 14, cols = 22;
    const { grid, accent } = emptyMatrix(rows, cols);
    for (let c = 0; c < cols; c++) grid[13][c] = 0.55;
    for (let r = 1; r < rows; r++) {
      const wc = Math.min(cols - 1, Math.max(12, 19 - Math.floor((rows - 1 - r) / 2)));
      for (let c = wc; c < cols; c++) grid[r][c] = 0.28;
      grid[r][wc] = 0.85;
    }
    const holds = [[11, 14], [9, 13], [7, 15], [5, 13], [3, 14], [2, 12]];
    const activeHolds = Math.max(1, Math.min(holds.length, Math.round(p * holds.length)));
    holds.forEach(([r, c], idx) => {
      if (idx < activeHolds) { grid[r][c] = 1.0; accent[r][c] = true; }
    });
    const step = Math.floor(t * 1.4) % 2;
    const head = step === 0 ? [4, 10] : [3, 11];
    const torso = step === 0 ? [[5, 10], [6, 10], [7, 10], [8, 9]] : [[4, 11], [5, 11], [6, 10], [7, 10]];
    const limbs = step === 0 ? [[5, 12], [4, 13], [9, 8], [10, 11], [11, 12]] : [[3, 13], [2, 12], [8, 9], [9, 11], [10, 12]];
    grid[head[0]][head[1]] = 1.0;
    torso.forEach(([r, c]) => { grid[r][c] = 0.95; });
    limbs.forEach(([r, c]) => { grid[r][c] = 0.78; });
    renderDotGrid(ctx, w, h, grid, accent, { litColor: PALETTE.ink, accentColor: PALETTE.accentBright, unlitAlpha: 0.04 });
  }

  // Exact DotMatrixScene.makeOutcome (12x18)
  function renderAppOutcome(ctx, w, h, p, _t, opts = {}) {
    const kind = opts.variant || (p < 0.28 ? "flash" : p < 0.56 ? "sent" : p < 0.78 ? "attempt" : "project");
    const rows = 12, cols = 18;
    const { grid, accent } = emptyMatrix(rows, cols);
    let accentColor = PALETTE.flash;

    if (kind === "sent") {
      accentColor = PALETTE.send;
      for (let r = 3; r < 11; r++) grid[r][6] = 0.85;
      for (let c = 7; c <= 11; c++) { grid[3][c] = 1.0; accent[3][c] = true; }
      for (let c = 7; c <= 10; c++) { grid[4][c] = 1.0; accent[4][c] = true; }
      for (let c = 7; c <= 11; c++) { grid[5][c] = 1.0; accent[5][c] = true; }
      [[2, 13], [3, 14], [7, 13], [8, 12]].forEach(([r, c]) => { grid[r][c] = 0.85; accent[r][c] = true; });
      for (let c = 4; c < 14; c++) grid[10][c] = 0.45;
    } else if (kind === "flash") {
      accentColor = PALETTE.flash;
      const bolt = [
        [1, 10], [1, 11], [2, 9], [2, 10], [3, 8], [3, 9],
        [4, 7], [4, 8], [5, 6], [5, 7], [5, 8], [5, 9], [5, 10], [5, 11],
        [6, 9], [6, 10], [7, 8], [7, 9], [8, 7], [8, 8], [9, 6], [10, 5]
      ];
      bolt.forEach(([r, c]) => { grid[r][c] = 1.0; accent[r][c] = true; });
      [[3, 5], [4, 4], [7, 12], [8, 11]].forEach(([r, c]) => { grid[r][c] = 0.55; accent[r][c] = true; });
    } else if (kind === "attempt") {
      accentColor = PALETTE.attempt;
      [[10, 3], [9, 4], [7, 5], [6, 7], [5, 9], [6, 11], [8, 12]].forEach(([r, c], idx) => {
        grid[r][c] = idx <= 4 ? 0.95 : 0.45;
      });
      grid[2][13] = 1.0; accent[2][13] = true;
      grid[2][14] = 1.0; accent[2][14] = true;
      grid[3][13] = 0.65; accent[3][13] = true;
    } else {
      accentColor = PALETTE.project;
      [[10, 3], [8, 5], [7, 8], [5, 10], [3, 12], [2, 15]].forEach(([r, c], idx) => {
        grid[r][c] = 1.0;
        if (idx >= 3) accent[r][c] = true;
      });
      [[9, 4], [7, 6], [6, 9], [4, 11], [2, 13]].forEach(([r, c]) => { grid[r][c] = 0.38; });
    }

    renderDotGrid(ctx, w, h, grid, accent, { litColor: PALETTE.ink, accentColor, unlitAlpha: 0.05 });
  }

  // Exact DotMatrixText grade display
  function renderAppGrade(ctx, w, h, p) {
    const grades = ["V2", "V3", "V4", "V5", "V6", "V7"];
    const g = grades[Math.min(grades.length - 1, Math.floor(p * grades.length))];
    drawDotText(ctx, g, w * 0.5, h * 0.5, Math.min(w, h) * 0.075, PALETTE.ink, { unlitAlpha: 0.06, maxWidth: w * 0.85 });
  }

  // Exact LiveOutcomeDotStrip (ClimbingLiveActivityWidget.swift)
  function renderAppLiveStrip(ctx, w, h, p) {
    const outcomes = [1, 2, 1, 2, 3, 2, 1, 2, 0, 2, 1, 2];
    const colors = { 1: PALETTE.flash, 2: PALETTE.send, 3: PALETTE.project, 0: PALETTE.attempt };
    const litCount = Math.max(1, Math.round(p * outcomes.length));
    const pitch = w / outcomes.length;
    const r = Math.min(pitch * 0.28, h * 0.34, 6);
    const cy = h * 0.5;
    for (let i = 0; i < outcomes.length; i++) {
      const cx = (i + 0.5) * pitch;
      if (i < litCount) {
        const isLast = i === litCount - 1;
        dot(ctx, cx, cy, isLast ? r * 1.25 : r, colors[outcomes[i]], 0.96);
      } else {
        dot(ctx, cx, cy, r * 0.65, PALETTE.ink, 0.10);
      }
    }
  }

  // Exact DotMatrixRing (24 dots + leading bright tip + DotMatrixText)
  function renderAppRing(ctx, w, h, p) {
    const count = 24;
    const cx = w * 0.5, cy = h * 0.5;
    const ringR = Math.min(w, h) * 0.40;
    const dotSize = Math.min(w, h) * 0.055;
    const pct = lerp(0.24, 0.82, p);
    const exactLit = pct * count;
    const leadingIdx = Math.min(count - 1, Math.max(0, Math.ceil(exactLit) - 1));

    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.5 + (i / count) * Math.PI * 2;
      const px = cx + Math.cos(ang) * ringR;
      const py = cy + Math.sin(ang) * ringR;
      dot(ctx, px, py, dotSize * 0.42, PALETTE.ink, 0.10);
      const fill = clamp(exactLit - i);
      if (fill > 0.02) {
        const isLead = i === leadingIdx;
        dot(ctx, px, py, dotSize * 0.5 * (isLead ? 1.24 : 0.55 + 0.45 * fill), isLead ? PALETTE.accentBright : PALETTE.accent, fill);
      }
    }
    drawDotText(ctx, `${Math.round(pct * 100)}%`, cx, cy, Math.min(w, h) * 0.024, PALETTE.ink, { maxWidth: ringR * 1.35 });
  }

  // Exact 10-dot DotMatrixMeter bars (Exertion, Fingers, Body)
  function renderAppMeters(ctx, w, h, p) {
    const rows = [
      { label: "EXERTION", val: 7.4, color: PALETTE.exertion, y: 0.22 },
      { label: "FINGERS", val: 6.2, color: PALETTE.send, y: 0.54 },
      { label: "BODY", val: 8.0, color: PALETTE.project, y: 0.86 }
    ];
    rows.forEach((m, idx) => {
      const prog = clamp((p - idx * 0.10) / 0.72);
      const filled = m.val * prog;
      const y = h * m.y;
      drawDotText(ctx, m.label, w * 0.05, y - h * 0.12, Math.min(w, h) * 0.013, PALETTE.ink, { align: "left", maxWidth: w * 0.52 });
      drawDotText(ctx, filled.toFixed(1), w * 0.95, y - h * 0.12, Math.min(w, h) * 0.014, m.color, { align: "right", maxWidth: w * 0.24 });

      const count = 10;
      const startX = w * 0.07;
      const spanW = w * 0.86;
      const pitch = spanW / (count - 1);
      const dotR = Math.min(w, h) * 0.036;
      for (let i = 0; i < count; i++) {
        const cx = startX + i * pitch;
        dot(ctx, cx, y, dotR * 0.76, PALETTE.ink, 0.10);
        const amt = clamp(filled - i);
        if (amt > 0.02) {
          dot(ctx, cx, y, dotR * (0.45 + 0.55 * amt), m.color, amt);
        }
      }
    });
  }

  // Exact DotMatrixScene.makeEnergyWave (8x22)
  function renderAppEnergyWave(ctx, w, h, p, t) {
    const rows = 8, cols = 22;
    const { grid, accent } = emptyMatrix(rows, cols);
    const amp = 0.55 + p * 0.40;
    for (let c = 0; c < cols; c++) {
      const x = c / (cols - 1);
      const yNorm = 0.5 + Math.sin(x * Math.PI * 3.0 + t * 2.4) * 0.36 * amp;
      const centerR = Math.min(rows - 1, Math.max(0, Math.round(yNorm * (rows - 1))));
      grid[centerR][c] = 1.0;
      if (centerR % 2 === 0 || c === cols - 2) accent[centerR][c] = true;
      for (let r = centerR + 1; r < rows; r++) {
        grid[r][c] = Math.max(0.18, 0.48 - (r - centerR) * 0.1);
      }
    }
    renderDotGrid(ctx, w, h, grid, accent, { litColor: PALETTE.accent, accentColor: PALETTE.accentBright, unlitAlpha: 0.04 });
  }

  // Exact DotMatrixScene.makeProjectRoute (10x24)
  function renderAppProjectRoute(ctx, w, h, p) {
    const rows = 10, cols = 24;
    const { grid, accent } = emptyMatrix(rows, cols);
    const count = 10;
    const highPoint = Math.max(1, Math.round(p * count));
    const isSent = p >= 0.94;

    for (let i = 0; i < count; i++) {
      const frac = i / (count - 1);
      const col = Math.min(cols - 3, Math.max(2, Math.round(2 + frac * (cols - 5))));
      const wave = Math.sin(frac * Math.PI * 1.4) * 1.5;
      const row = Math.min(rows - 2, Math.max(1, Math.round(rows - 2 - frac * (rows - 4) - wave * 0.4)));
      const reached = i + 1 <= highPoint;
      const isLeader = i + 1 === highPoint || (isSent && i === count - 1);
      grid[row][col] = isLeader ? 1.0 : reached ? 0.92 : 0.30;
      accent[row][col] = isLeader || (isSent && reached);
      if (isLeader && row > 0) {
        grid[row - 1][col] = 0.55;
        accent[row - 1][col] = true;
      }
    }
    if (isSent) {
      [[1, cols - 5], [1, cols - 3], [3, cols - 5], [3, cols - 3], [2, cols - 6], [2, cols - 2]].forEach(([rr, cc]) => {
        if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) {
          grid[rr][cc] = Math.max(grid[rr][cc], 0.85);
          accent[rr][cc] = true;
        }
      });
    }
    renderDotGrid(ctx, w, h, grid, accent, { litColor: PALETTE.project, accentColor: isSent ? PALETTE.accentBright : PALETTE.flash, unlitAlpha: 0.05 });
  }

  // Exact DotMatrixScene.makeWallAngle (12x18)
  function renderAppWallAngle(ctx, w, h, p, _t, opts = {}) {
    const angles = ["slab", "vertical", "overhang", "roof"];
    const kind = opts.angle || angles[Math.min(3, Math.floor(p * 4))];
    const rows = 12, cols = 18;
    const { grid, accent } = emptyMatrix(rows, cols);

    if (kind === "slab") {
      for (let r = 1; r < rows; r++) {
        const wc = Math.min(cols - 2, 7 + Math.floor(((rows - 1 - r) * 7) / 10));
        grid[r][wc] = 1.0; accent[r][wc] = true;
        for (let c = wc + 1; c < cols; c++) grid[r][c] = 0.22;
      }
      [[4, 8], [5, 7], [6, 7], [7, 6], [8, 6], [9, 8], [10, 8], [5, 9]].forEach(([r, c]) => { grid[r][c] = 0.95; });
    } else if (kind === "vertical") {
      for (let r = 0; r < rows; r++) {
        grid[r][12] = 1.0; accent[r][12] = true;
        for (let c = 13; c < cols; c++) grid[r][c] = 0.22;
      }
      [[3, 9], [4, 9], [5, 9], [6, 9], [7, 9], [4, 11], [6, 11], [8, 10], [9, 11]].forEach(([r, c]) => { grid[r][c] = 0.95; });
    } else if (kind === "overhang") {
      for (let r = 1; r < rows; r++) {
        const wc = Math.max(5, 13 - Math.floor(((rows - 1 - r) * 6) / 10));
        grid[r][wc] = 1.0; accent[r][wc] = true;
        for (let c = wc + 1; c < cols; c++) grid[r][c] = 0.22;
      }
      [[4, 7], [5, 6], [6, 6], [7, 7], [4, 9], [3, 7], [8, 8], [9, 9]].forEach(([r, c]) => { grid[r][c] = 0.95; });
    } else {
      for (let c = 2; c < cols; c++) { grid[2][c] = 1.0; accent[2][c] = true; grid[1][c] = 0.25; }
      for (let r = 2; r < rows; r++) { grid[r][15] = 0.85; for (let c = 16; c < cols; c++) grid[r][c] = 0.22; }
      [[4, 5], [4, 7], [4, 8], [4, 9], [4, 10], [3, 6], [3, 11], [5, 8]].forEach(([r, c]) => { grid[r][c] = 0.95; });
    }
    renderDotGrid(ctx, w, h, grid, accent, { litColor: PALETTE.ink, accentColor: PALETTE.accent, unlitAlpha: 0.04 });
  }

  // Exact 23x23 DotMatrixStyleRadarView (PrototypesView.swift lines 2275-2387)
  function renderAppStyleRadar(ctx, w, h, p, t) {
    const gridSize = 23;
    const pad = Math.min(w, h) * 0.14;
    const usable = Math.min(w, h) - pad * 2;
    const pitch = usable / gridSize;
    const dotR = pitch * 0.28;
    const ox = (w - usable) * 0.5;
    const oy = (h - usable) * 0.5;
    const center = (gridSize - 1) * 0.5;
    const maxR = 9.6;

    const reveal = clamp(p / 0.85);
    const tTop = lerp(0.28, 0.72, reveal);
    const tRight = lerp(0.28, 0.88, reveal);
    const tBottom = lerp(0.28, 0.78, reveal);
    const tLeft = lerp(0.28, 0.56, reveal);
    const selectedAxis = Math.floor(t * 0.7) % 4;

    const tips = [
      [center, center - maxR * tTop],
      [center + maxR * tRight, center],
      [center, center + maxR * tBottom],
      [center - maxR * tLeft, center]
    ];

    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        const dx = c - center;
        const dy = r - center;
        const cx = ox + (c + 0.5) * pitch;
        const cy = oy + (r + 0.5) * pitch;

        const rx = maxR * (dx >= 0 ? tRight : tLeft);
        const ry = maxR * (dy <= 0 ? tTop : tBottom);
        const dPoly = Math.abs(dx) / Math.max(rx, 0.5) + Math.abs(dy) / Math.max(ry, 0.5);

        if (dPoly < 1.08) {
          const inside = clamp((1.06 - dPoly) / 0.18);
          const rim = Math.exp(-Math.pow((dPoly - 0.96) / 0.12, 2.0));
          const lr = dotR * (0.46 + 0.46 * inside + 0.14 * rim);
          const col = rim > 0.45 ? PALETTE.accentBright : PALETTE.accent;
          const alpha = Math.min(1.0, 0.36 * inside + 0.64 * rim);
          if (alpha > 0.04) dot(ctx, cx, cy, lr, col, alpha);
        }

        const onSel =
          (selectedAxis === 0 && Math.abs(dx) < 0.4 && dy <= 0 && Math.abs(dy) <= maxR * tTop + 0.35) ||
          (selectedAxis === 1 && Math.abs(dy) < 0.4 && dx >= 0 && Math.abs(dx) <= maxR * tRight + 0.35) ||
          (selectedAxis === 2 && Math.abs(dx) < 0.4 && dy >= 0 && Math.abs(dy) <= maxR * tBottom + 0.35) ||
          (selectedAxis === 3 && Math.abs(dy) < 0.4 && dx <= 0 && Math.abs(dx) <= maxR * tLeft + 0.35);
        if (onSel) dot(ctx, cx, cy, dotR * 0.92, PALETTE.ink, 0.65);

        tips.forEach(([tx, ty], idx) => {
          const dTip = Math.hypot(c - tx, r - ty);
          const lim = idx === selectedAxis ? 1.2 : 0.8;
          if (dTip <= lim) {
            const isSel = idx === selectedAxis;
            const strength = clamp(1 - dTip / (isSel ? 1.25 : 0.85));
            dot(ctx, cx, cy, dotR * (isSel ? 0.78 + 0.44 * strength : 0.88), isSel ? PALETTE.accentBright : PALETTE.ink, 0.45 + 0.55 * strength);
          }
        });
      }
    }

    const lblUnit = Math.min(w, h) * 0.009;
    drawDotText(ctx, "SLAB", w * 0.5, pad * 0.45, lblUnit, selectedAxis === 0 ? PALETTE.accent : PALETTE.ink2);
    drawDotText(ctx, "VERT", w - pad * 0.48, h * 0.5, lblUnit, selectedAxis === 1 ? PALETTE.accent : PALETTE.ink2, { align: "right" });
    drawDotText(ctx, "OVHG", w * 0.5, h - pad * 0.45, lblUnit, selectedAxis === 2 ? PALETTE.accent : PALETTE.ink2);
    drawDotText(ctx, "ROOF", pad * 0.48, h * 0.5, lblUnit, selectedAxis === 3 ? PALETTE.accent : PALETTE.ink2, { align: "left" });
  }

  // Exact DotMatrixScene.makeBasecampMountain (12x24)
  function renderAppBasecamp(ctx, w, h, p, t) {
    const rows = 12, cols = 24;
    const { grid, accent } = emptyMatrix(rows, cols);
    const heights = [2, 3, 4, 6, 8, 9, 10, 8, 6, 5, 6, 7, 9, 11, 10, 8, 7, 5, 4, 5, 6, 4, 3, 2];
    for (let c = 0; c < cols; c++) {
      const mh = Math.max(1, Math.round(heights[c] * (0.4 + p * 0.6)));
      for (let r = Math.max(0, rows - mh); r < rows; r++) {
        const isPeak = r === rows - mh;
        grid[r][c] = isPeak ? 0.95 : 0.36;
        if (isPeak && (c === 6 || c === 13)) accent[r][c] = true;
      }
    }
    if (Math.floor(t * 2) % 2 === 0) {
      grid[0][13] = 0.9; accent[0][13] = true;
    }
    renderDotGrid(ctx, w, h, grid, accent, { litColor: PALETTE.ink, accentColor: PALETTE.accentBright, unlitAlpha: 0.04 });
  }

  // Large 7x7 DotMatrixGlyph morphing for AI Coach
  function renderAppCoachGlyph(ctx, w, h, p) {
    const keys = ["lab", "bolt", "flag", "flame", "check"];
    const key = keys[Math.min(keys.length - 1, Math.floor(p * keys.length))];
    const rows = GLYPHS[key].map((row) => row.split("").map((ch) => (ch === "#" ? 1 : 0)));
    renderDotGrid(ctx, w, h, rows, null, { litColor: PALETTE.accent, unlitAlpha: 0.06, radiusRatio: 0.36 });
  }

  // Exact 17-col x 8-row GymBusynessChartView (FirebaseServices.swift)
  function renderAppGymBusyness(ctx, w, h, p, _t, opts = {}) {
    const isWeekend = (opts.dayMode || (p > 0.5 ? "weekend" : "weekday")) === "weekend";
    const levels = isWeekend
      ? [0.10, 0.14, 0.24, 0.42, 0.62, 0.74, 0.78, 0.72, 0.66, 0.62, 0.54, 0.44, 0.34, 0.24, 0.18, 0.12, 0.08]
      : [0.14, 0.22, 0.28, 0.24, 0.22, 0.26, 0.34, 0.30, 0.28, 0.36, 0.52, 0.76, 0.92, 0.88, 0.64, 0.36, 0.16];

    drawDotText(ctx, isWeekend ? "WEEKENDS" : "WEEKDAYS", w * 0.5, h * 0.10, Math.min(w, h) * 0.011, PALETTE.ink, { maxWidth: w * 0.6 });

    const cols = levels.length, rows = 8;
    const chartTop = h * 0.22;
    const chartH = h * 0.58;
    const colPitch = w / cols;
    const rowPitch = chartH / rows;
    const dotR = Math.min(colPitch * 0.24, rowPitch * 0.36, 3.6);
    const reveal = clamp(p / 0.75);

    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) * colPitch;
      const lvl = levels[c];
      const litRows = Math.max(1, Math.round(lvl * rows * reveal));
      const col = lvl < 0.38 ? PALETTE.send : lvl < 0.72 ? PALETTE.flash : PALETTE.exertion;
      for (let r = 0; r < rows; r++) {
        const cy = chartTop + chartH - (r + 0.5) * rowPitch;
        if (r < litRows) {
          dot(ctx, cx, cy, dotR, col, r === litRows - 1 ? 0.95 : 0.48);
        } else {
          dot(ctx, cx, cy, dotR * 0.55, PALETTE.ink, 0.06);
        }
      }
    }
    drawDotText(ctx, "6A     12P     6P     10P", w * 0.5, h * 0.90, Math.min(w, h) * 0.0085, PALETTE.ink3, { maxWidth: w * 0.92 });
  }

  // Exact 5x18 ExpandedDotAscentGraph (ClimbingLiveActivityWidget.swift)
  function renderAppAscentGraph(ctx, w, h, p) {
    const codes = [1, 2, 1, 2, 3, 2, 1, 2, 0, 2, 1, 2, 1, 2, 3, 2, 1, 2];
    const litCols = Math.max(1, Math.round(p * codes.length));
    const rows = 5, cols = 18;
    const colPitch = w / cols;
    const rowPitch = h / rows;
    const dotR = Math.min(colPitch * 0.24, rowPitch * 0.34, 3.2);
    const colorMap = { 1: PALETTE.flash, 2: PALETTE.accentBright, 3: PALETTE.project, 0: PALETTE.attempt };
    const rowMap = { 1: 5, 2: 4, 3: 3, 0: 2 };

    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) * colPitch;
      const hasClimb = c < litCols;
      const code = codes[c];
      const litRows = hasClimb ? rowMap[code] : 0;
      for (let r = 0; r < rows; r++) {
        const cy = h - (r + 0.5) * rowPitch;
        if (r < litRows) {
          dot(ctx, cx, cy, r === litRows - 1 ? dotR * 1.15 : dotR, colorMap[code], r === litRows - 1 ? 0.95 : 0.45);
        } else {
          dot(ctx, cx, cy, dotR * 0.52, PALETTE.ink, 0.08);
        }
      }
    }
  }

  function drawMiniMountainGlyph(ctx, cx, cy, pitch, color) {
    const matrix = GLYPHS.mountain;
    const rows = matrix.length;
    const cols = matrix[0].length;
    const ox = cx - ((cols - 1) * pitch) * 0.5;
    const oy = cy - ((rows - 1) * pitch) * 0.5;
    const r = pitch * 0.42;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (matrix[row][col] === "#") {
          const px = ox + col * pitch;
          const py = oy + row * pitch;
          ctx.moveTo(px + r, py);
          ctx.arc(px, py, r, 0, Math.PI * 2);
        }
      }
    }
    ctx.fill();
    ctx.restore();
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawCode128Barcode(ctx, x, y, w, h, seedStr, isCarbon) {
    let seed = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      seed ^= seedStr.charCodeAt(i);
      seed = Math.imul(seed, 16777619) >>> 0;
    }
    const nextBit = () => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return (seed >>> 0) % 100;
    };

    const barColor = isCarbon ? "#16181A" : "#1A1A1A";
    const stripBg = "#F2F0EA";
    const padX = isCarbon ? 5 : 0;
    const padY = isCarbon ? 4 : 0;

    if (isCarbon) {
      ctx.save();
      ctx.fillStyle = stripBg;
      roundedRectPath(ctx, x, y, w, h, 4);
      ctx.fill();
      ctx.restore();
    }

    const innerX = x + padX + 4;
    const innerY = y + padY;
    const innerW = w - (padX + 4) * 2;
    const innerH = h - padY * 2;

    // Build deterministic Code 128-style bar widths (start, body, stop guards)
    const modules = [2, 1, 1, 2, 1, 2]; // start guard
    let totalMod = 9;
    while (totalMod < 82) {
      const r = nextBit();
      const bw = r < 46 ? 1 : r < 80 ? 2 : 3;
      modules.push(bw);
      totalMod += bw;
    }
    [2, 3, 1, 1, 1, 2].forEach((m) => {
      modules.push(m);
      totalMod += m;
    });

    const unit = innerW / totalMod;
    let cx = innerX;
    ctx.save();
    ctx.fillStyle = barColor;
    for (let i = 0; i < modules.length; i++) {
      const mw = modules[i] * unit;
      if (i % 2 === 0) {
        ctx.fillRect(cx, innerY, Math.max(0.75, mw), innerH);
      }
      cx += mw;
    }
    ctx.restore();
  }

  function traceThermalReceiptPath(ctx, x, y, w, h, toothW = 10, toothH = 5) {
    ctx.beginPath();
    ctx.moveTo(x, y + toothH);

    let cx = x;
    while (cx < x + w) {
      const mid = Math.min(cx + toothW * 0.5, x + w);
      const end = Math.min(cx + toothW, x + w);
      ctx.lineTo(mid, y);
      ctx.lineTo(end, y + toothH);
      cx += toothW;
    }

    ctx.lineTo(x + w, y + h - toothH);

    cx = x + w;
    while (cx > x) {
      const mid = Math.max(cx - toothW * 0.5, x);
      const end = Math.max(cx - toothW, x);
      ctx.lineTo(mid, y + h);
      ctx.lineTo(end, y + h - toothH);
      cx -= toothW;
    }

    ctx.closePath();
  }

  function drawReceiptDashedRule(ctx, x1, x2, y, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.setLineDash([3.5, 3.5]);
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.restore();
  }

  function drawThermalPhotoBox(ctx, x, y, w, h, isCarbon, borderColor) {
    ctx.save();
    ctx.fillStyle = isCarbon ? "#212428" : "#E6E2D8";
    ctx.fillRect(x, y, w, h);

    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Subtle monochrome halftone dither + overhang wall + climber silhouette
    const ink = isCarbon ? "#F2F0EA" : "#1A1A1A";
    const step = 4;
    for (let py = y + 2; py < y + h; py += step) {
      const yf = (py - y) / h;
      for (let px = x + 2; px < x + w; px += step) {
        const xf = (px - x) / w;
        const wallEdge = 0.62 - yf * 0.34 + Math.sin(yf * 11) * 0.025;
        let density = 0;
        if (xf > wallEdge) {
          density = 0.55 + (xf - wallEdge) * 0.7;
          // Holds on the overhang
          const holds = [
            [0.64, 0.28], [0.57, 0.44], [0.50, 0.62], [0.43, 0.78], [0.68, 0.68]
          ];
          for (const [hx, hy] of holds) {
            const d = Math.hypot(xf - hx, yf - hy);
            if (d < 0.055) density = 0.96;
          }
        } else {
          // Light gym backdrop texture
          density = 0.10 + (1 - yf) * 0.12 + ((Math.sin(px * 0.37 + py * 0.21) * 0.5 + 0.5) * 0.08);
        }

        // Climber silhouette reaching toward high hold
        const distHead = Math.hypot((xf - 0.37) * 1.6, yf - 0.30);
        const distTorso = Math.hypot((xf - 0.39) * 1.9, (yf - 0.50) * 0.72);
        if (distHead < 0.095 || distTorso < 0.115) {
          density = 0.88;
        }
        // Limbs (arms & legs)
        const nearLine = (ax, ay, bx, by, tol) => {
          const dx = bx - ax, dy = by - ay;
          const t = clamp(((xf - ax) * dx + (yf - ay) * dy) / (dx * dx + dy * dy));
          return Math.hypot(xf - (ax + t * dx), yf - (ay + t * dy)) < tol;
        };
        if (
          nearLine(0.39, 0.40, 0.57, 0.42, 0.032) ||
          nearLine(0.39, 0.42, 0.63, 0.28, 0.030) ||
          nearLine(0.39, 0.62, 0.50, 0.64, 0.034) ||
          nearLine(0.37, 0.62, 0.43, 0.80, 0.034)
        ) {
          density = 0.84;
        }

        if (density > 0.12) {
          const r = clamp(density, 0.1, 1) * 1.65;
          ctx.fillStyle = ink;
          ctx.globalAlpha = clamp(density * (isCarbon ? 0.82 : 0.78), 0.08, 0.92);
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 0.75;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.restore();
  }

  // Exact Thermal Receipt Printer Sheet (ShareCardRenderer.swift)
  function renderAppReceiptPrinter(ctx, w, h, p, t, opts = {}) {
    const isCarbon = opts.paper === "carbon";
    const isClimb = opts.receiptMode === "climb";

    const bg = isCarbon ? "#16181A" : "#F7F5EE";
    const ink = isCarbon ? "#F2F0EA" : "#1A1A1A";
    const inkSoft = isCarbon ? "rgba(242,240,234,0.58)" : "rgba(26,26,26,0.56)";
    const dash = isCarbon ? "rgba(242,240,234,0.24)" : "rgba(26,26,26,0.28)";
    const border = isCarbon ? "rgba(242,240,234,0.20)" : "rgba(26,26,26,0.14)";
    const mono = 'ui-monospace, "SF Mono", Menlo, Monaco, monospace';

    // 16-step tactile feed animation matching ShareCardSheet
    const raw = clamp(p / 0.88);
    const steps = 16;
    const frac = (raw * steps) % 1;
    const stepEase = 1 - Math.pow(1 - frac, 2);
    const stepped = raw >= 1 ? 1 : (Math.floor(raw * steps) + stepEase) / steps;
    const feed = lerp(0.06, 1.0, stepped);

    // Printer slot head geometry (derived uniformly so proportions stay crisp at any canvas size)
    const unit = Math.min(w / 320, h / 400);
    const s = unit;
    const headW = 300 * unit;
    const headH = 26 * unit;
    const headX = (w - headW) * 0.5;
    const headY = 6 * unit;
    const mouthW = headW * 0.92;
    const mouthH = 6 * unit;
    const mouthX = (w - mouthW) * 0.5;
    const mouthY = headY + headH - 9 * unit;
    const clipY = mouthY + mouthH * 0.5;

    // Receipt paper geometry
    const rw = 264 * unit;
    const rx = (w - rw) * 0.5;
    const rh = Math.min(h - clipY - 16 * unit, 356 * unit);
    const ry = clipY - (1 - feed) * rh;

    // Clipped Receipt Layer
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, clipY, w, h - clipY);
    ctx.clip();

    // Paper shape with drop shadow
    ctx.save();
    ctx.shadowColor = "rgba(14, 34, 41, 0.16)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    traceThermalReceiptPath(ctx, rx, ry, rw, rh, 10 * s, 5 * s);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();

    traceThermalReceiptPath(ctx, rx, ry, rw, rh, 10 * s, 5 * s);
    ctx.strokeStyle = border;
    ctx.lineWidth = 0.75;
    ctx.stroke();

    const padX = 18 * s;
    const leftX = rx + padX;
    const rightX = rx + rw - padX;
    const centerX = rx + rw * 0.5;
    const innerW = rw - padX * 2;
    const f = (px) => Math.max(7, px * s);

    if (!isClimb) {
      // Session Thermal Receipt
      drawMiniMountainGlyph(ctx, centerX, ry + rh * 0.068, 2.3 * s, ink);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = ink;
      ctx.font = `700 ${f(12.5)}px ${mono}`;
      ctx.fillText("CLIMBING LOGBOOK", centerX, ry + rh * 0.125);

      ctx.fillStyle = inkSoft;
      ctx.font = `500 ${f(9)}px ${mono}`;
      ctx.fillText("THE HANGOUT", centerX, ry + rh * 0.168);
      ctx.font = `400 ${f(8.2)}px ${mono}`;
      ctx.fillText("14 DEC · 18:10–19:42", centerX, ry + rh * 0.205);

      drawReceiptDashedRule(ctx, leftX, rightX, ry + rh * 0.242, dash);

      // Table Header
      const cNo = leftX;
      const cGrade = leftX + innerW * 0.15;
      const cWall = leftX + innerW * 0.36;
      ctx.textAlign = "left";
      ctx.fillStyle = inkSoft;
      ctx.font = `700 ${f(8)}px ${mono}`;
      ctx.fillText("NO", cNo, ry + rh * 0.285);
      ctx.fillText("GRADE", cGrade, ry + rh * 0.285);
      ctx.fillText("WALL", cWall, ry + rh * 0.285);
      ctx.textAlign = "right";
      ctx.fillText("OUTCOME", rightX, ry + rh * 0.285);

      const rows = [
        ["01", "V3", "SLAB", "FLASH", true],
        ["02", "V5", "OVERHANG", "SEND", false],
        ["03", "V6", "ROOF", "FLASH", true],
        ["04", "V7", "OVERHANG", "SEND", false],
        ["05", "V7", "VERTICAL", "PROJ", false]
      ];
      rows.forEach(([no, grade, wall, outcome, bold], idx) => {
        const yy = ry + rh * (0.335 + idx * 0.049);
        ctx.textAlign = "left";
        ctx.fillStyle = inkSoft;
        ctx.font = `500 ${f(9.2)}px ${mono}`;
        ctx.fillText(no, cNo, yy);
        ctx.fillStyle = ink;
        ctx.fillText(grade, cGrade, yy);
        ctx.fillText(wall, cWall, yy);
        ctx.textAlign = "right";
        ctx.font = `${bold ? 700 : 500} ${f(9.2)}px ${mono}`;
        ctx.fillText(outcome, rightX, yy);
      });

      drawReceiptDashedRule(ctx, leftX, rightX, ry + rh * 0.585, dash);

      // Summary totals
      ctx.textAlign = "left";
      ctx.fillStyle = ink;
      ctx.font = `700 ${f(10.5)}px ${mono}`;
      ctx.fillText("PEAK GRADE", leftX, ry + rh * 0.635);
      ctx.textAlign = "right";
      ctx.font = `700 ${f(15.5)}px ${mono}`;
      ctx.fillText("V7", rightX, ry + rh * 0.635);

      const totals = [
        ["SENDS", "4 / 5"],
        ["FLASH RATE", "40%"],
        ["WALL TIME", "1.5H"]
      ];
      totals.forEach(([lbl, val], idx) => {
        const yy = ry + rh * (0.69 + idx * 0.042);
        ctx.textAlign = "left";
        ctx.fillStyle = inkSoft;
        ctx.font = `500 ${f(8.8)}px ${mono}`;
        ctx.fillText(lbl, leftX, yy);
        ctx.textAlign = "right";
        ctx.fillStyle = ink;
        ctx.font = `600 ${f(9.2)}px ${mono}`;
        ctx.fillText(val, rightX, yy);
      });

      drawReceiptDashedRule(ctx, leftX, rightX, ry + rh * 0.805, dash);

      const bcH = Math.round(28 * s);
      const bcY = ry + rh * 0.828;
      drawCode128Barcode(ctx, leftX + 2, bcY, innerW - 4, bcH, "CLB-S-A4F9C10E", isCarbon);

      ctx.textAlign = "center";
      ctx.fillStyle = inkSoft;
      ctx.font = `400 ${f(7.8)}px ${mono}`;
      ctx.fillText("SESSION · 14 DEC", centerX, bcY + bcH + 12 * s);
    } else {
      // Individual Climb Ticket Stub
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = inkSoft;
      ctx.font = `700 ${f(8.5)}px ${mono}`;
      ctx.fillText("CLIMB TICKET", leftX, ry + rh * 0.068);
      ctx.textAlign = "right";
      ctx.fillStyle = ink;
      ctx.fillText("NO. 04", rightX, ry + rh * 0.068);

      drawReceiptDashedRule(ctx, leftX, rightX, ry + rh * 0.102, dash);

      const photoY = ry + rh * 0.128;
      const photoH = Math.round(62 * s);
      drawThermalPhotoBox(ctx, leftX, photoY, innerW, photoH, isCarbon, border);

      const ruleAfterPhoto = photoY + photoH + 10 * s;
      drawReceiptDashedRule(ctx, leftX, rightX, ruleAfterPhoto, dash);

      ctx.textAlign = "center";
      ctx.fillStyle = ink;
      ctx.font = `700 ${f(34)}px ${mono}`;
      ctx.fillText("V7", centerX, ruleAfterPhoto + 28 * s);

      ctx.font = `700 ${f(9.6)}px ${mono}`;
      ctx.fillText("SEND · OVERHANG", centerX, ruleAfterPhoto + 52 * s);

      ctx.fillStyle = inkSoft;
      ctx.font = `400 ${f(8.4)}px ${mono}`;
      ctx.fillText("2 TRIES · 19:14", centerX, ruleAfterPhoto + 67 * s);

      drawReceiptDashedRule(ctx, leftX, rightX, ry + rh * 0.568, dash);

      const meta = [
        ["LOCATION", "THE HANGOUT"],
        ["EXERTION", "8 / 10"],
        ["FINGERS", "7 / 10"],
        ["BODY", "8 / 10"]
      ];
      meta.forEach(([lbl, val], idx) => {
        const yy = ry + rh * (0.616 + idx * 0.044);
        ctx.textAlign = "left";
        ctx.fillStyle = inkSoft;
        ctx.font = `500 ${f(8.6)}px ${mono}`;
        ctx.fillText(lbl, leftX, yy);
        ctx.textAlign = "right";
        ctx.fillStyle = ink;
        ctx.font = `600 ${f(9)}px ${mono}`;
        ctx.fillText(val, rightX, yy);
      });

      drawReceiptDashedRule(ctx, leftX, rightX, ry + rh * 0.805, dash);

      const bcH = Math.round(25 * s);
      const bcY = ry + rh * 0.828;
      drawCode128Barcode(ctx, leftX + 4, bcY, innerW - 8, bcH, "CLB-C-7B2E901A", isCarbon);

      const footY = bcY + bcH + 13 * s;
      drawMiniMountainGlyph(ctx, centerX - 44 * s, footY, 1.45 * s, ink);
      ctx.textAlign = "left";
      ctx.fillStyle = inkSoft;
      ctx.font = `700 ${f(7.6)}px ${mono}`;
      ctx.fillText("CLIMBING LOGBOOK", centerX - 34 * s, footY + 0.5);
    }

    // Soft dark emergence shadow right beneath the printer mouth slit
    const shadowGrad = ctx.createLinearGradient(0, clipY, 0, clipY + 12);
    shadowGrad.addColorStop(0, "rgba(0, 0, 0, 0.22)");
    shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(rx, clipY, rw, 12);

    ctx.restore();

    // Hardware Printer Slot Head (drawn ABOVE emerging receipt)
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.24)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    const headGrad = ctx.createLinearGradient(0, headY, 0, headY + headH);
    headGrad.addColorStop(0, "#292E33");
    headGrad.addColorStop(1, "#171A1C");
    roundedRectPath(ctx, headX, headY, headW, headH, 9);
    ctx.fillStyle = headGrad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundedRectPath(ctx, headX, headY, headW, headH, 9);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 0.75;
    ctx.stroke();

    // Recessed paper mouth slit
    roundedRectPath(ctx, mouthX, mouthY, mouthW, mouthH, mouthH * 0.5);
    ctx.fillStyle = "rgba(0, 0, 0, 0.92)";
    ctx.fill();

    // Status LED dot
    const ledX = headX + headW - 14;
    const ledY = headY + 9;
    const isPrinting = p > 0.02 && p < 0.88;
    const isDone = p >= 0.88;
    if (isPrinting || isDone) {
      const pulse = isPrinting ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 14)) : 1.0;
      ctx.save();
      ctx.shadowColor = "rgba(60, 197, 174, 0.85)";
      ctx.shadowBlur = isPrinting ? 6 : 4;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = PALETTE.accentBright;
      ctx.beginPath();
      ctx.arc(ledX, ledY, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      ctx.beginPath();
      ctx.arc(ledX, ledY, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderWidget(kind, ctx, w, h, p, t, opts = {}) {
    ctx.clearRect(0, 0, w, h);
    const cp = clamp(p);
    switch (kind) {
      case "app-home-wall": renderAppHomeWall(ctx, w, h, cp, t); break;
      case "app-outcome": renderAppOutcome(ctx, w, h, cp, t, opts); break;
      case "app-grade": renderAppGrade(ctx, w, h, cp); break;
      case "app-live-strip": renderAppLiveStrip(ctx, w, h, cp); break;
      case "app-ring": renderAppRing(ctx, w, h, cp); break;
      case "app-meters": renderAppMeters(ctx, w, h, cp); break;
      case "app-energy-wave": renderAppEnergyWave(ctx, w, h, cp, t); break;
      case "app-project-route": renderAppProjectRoute(ctx, w, h, cp); break;
      case "app-wall-angle": renderAppWallAngle(ctx, w, h, cp, t, opts); break;
      case "app-style-radar": renderAppStyleRadar(ctx, w, h, cp, t); break;
      case "app-basecamp": renderAppBasecamp(ctx, w, h, cp, t); break;
      case "app-coach-glyph": renderAppCoachGlyph(ctx, w, h, cp); break;
      case "app-gym-busyness": renderAppGymBusyness(ctx, w, h, cp, t, opts); break;
      case "app-ascent-graph": renderAppAscentGraph(ctx, w, h, cp); break;
      case "app-receipt-printer": renderAppReceiptPrinter(ctx, w, h, cp, t, opts); break;
      default: break;
    }
  }

  function getLiveReadouts(slug, p, opts = {}) {
    const cp = clamp(p);
    switch (slug) {
      case "log": {
        const grades = ["V2", "V3", "V4", "V5", "V6", "V7"];
        const g = grades[Math.min(grades.length - 1, Math.floor(cp * grades.length))];
        const v = opts.variant || (cp < 0.28 ? "flash" : cp < 0.56 ? "sent" : cp < 0.78 ? "attempt" : "project");
        const col = v === "flash" ? PALETTE.flash : v === "sent" ? PALETTE.send : v === "project" ? PALETTE.project : PALETTE.attempt;
        return { island: `${g} · ${Math.max(1, Math.round(cp * 8))}`, islandColor: col };
      }
      case "review":
        return { crowd: cp > 0.55 ? "Moderate" : "Quiet" };
      case "projects":
        return { highPoint: `HIGH POINT ${Math.max(1, Math.round(lerp(1, 10, cp)))}/10` };
      case "archive": {
        const labels = ["V4 · 9 CLIMBS", "V5 · 11 CLIMBS", "V6 · 13 CLIMBS", "V7 · 14 CLIMBS"];
        return { hud: labels[Math.min(labels.length - 1, Math.floor(cp * labels.length))] };
      }
      case "receipts": {
        const paperLabel = opts.paper === "carbon" ? "CARBON" : "PAPER";
        const modeLabel = opts.receiptMode === "climb" ? "CLIMB TICKET" : "SESSION RECEIPT";
        if (cp < 0.88) {
          return { receipt: `PRINTING ${Math.round((cp / 0.88) * 100)}% · ${paperLabel}` };
        }
        return { receipt: `${modeLabel} · ${paperLabel}` };
      }
      case "overall":
        return { stat: `V7 · ${Math.round(lerp(72, 84, cp))}% SEND` };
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
