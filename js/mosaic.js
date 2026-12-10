/** Mosaic tile helpers — grouted rectangles, not pixel-art sprites. */

const GROUT = "rgba(18, 22, 30, 0.85)";

export function shade(color, amount) {
  let r, g, b;
  if (color.startsWith("rgb")) {
    const m = color.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    r = +m[1];
    g = +m[2];
    b = +m[3];
  } else {
    const n = color.replace("#", "");
    const full = n.length === 3 ? n.split("").map((c) => c + c).join("") : n;
    const num = parseInt(full, 16);
    r = (num >> 16) & 255;
    g = (num >> 8) & 255;
    b = num & 255;
  }
  r = Math.max(0, Math.min(255, Math.round(r + amount)));
  g = Math.max(0, Math.min(255, Math.round(g + amount)));
  b = Math.max(0, Math.min(255, Math.round(b + amount)));
  return `rgb(${r},${g},${b})`;
}

export function drawTile(ctx, x, y, w, h, color, inset = 1.2) {
  ctx.fillStyle = GROUT;
  ctx.fillRect(x, y, w, h);
  const ix = x + inset;
  const iy = y + inset;
  const iw = Math.max(1, w - inset * 2);
  const ih = Math.max(1, h - inset * 2);
  const grad = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
  grad.addColorStop(0, shade(color, 28));
  grad.addColorStop(0.45, color);
  grad.addColorStop(1, shade(color, -34));
  ctx.fillStyle = grad;
  ctx.fillRect(ix, iy, iw, ih);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(ix, iy, iw, Math.max(1, ih * 0.22));
}

/** Draw a mosaic figure from a grid of color cells (null = empty). */
export function drawMosaicGrid(ctx, originX, originY, cell, grid, facing = 1) {
  const rows = grid.length;
  const cols = grid[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const color = grid[r][c];
      if (!color) continue;
      const col = facing === 1 ? c : cols - 1 - c;
      drawTile(ctx, originX + col * cell, originY + r * cell, cell, cell, color);
    }
  }
}

export function makeFighterGrid(palette, pose = "idle", attackReach = 0) {
  const S = palette.skin;
  const T = palette.shirt;
  const P = palette.pants;
  const A = palette.accent;
  const H = palette.hat;
  const PR = palette.prop;
  const N = null;

  // 10 wide x 16 tall body mosaic
  const g = Array.from({ length: 16 }, () => Array(10).fill(N));

  // hat / hair
  for (let c = 3; c <= 6; c++) g[0][c] = H;
  for (let c = 2; c <= 7; c++) g[1][c] = H;
  // head
  for (let r = 2; r <= 4; r++) for (let c = 3; c <= 6; c++) g[r][c] = S;
  g[3][3] = shade(S, -20);
  g[3][6] = shade(S, -20);
  // neck
  g[5][4] = S;
  g[5][5] = S;
  // torso
  for (let r = 6; r <= 9; r++) for (let c = 2; c <= 7; c++) g[r][c] = T;
  g[7][4] = A;
  g[7][5] = A;
  // arms
  g[6][1] = S;
  g[7][1] = S;
  g[8][1] = S;
  g[6][8] = S;
  g[7][8] = S;
  g[8][8] = S;
  // legs
  for (let r = 10; r <= 14; r++) {
    g[r][3] = P;
    g[r][4] = P;
    g[r][5] = P;
    g[r][6] = P;
  }
  g[10][4] = shade(P, 18);
  g[10][5] = shade(P, 18);
  // shoes
  g[15][2] = "#1a1f2a";
  g[15][3] = "#1a1f2a";
  g[15][6] = "#1a1f2a";
  g[15][7] = "#1a1f2a";

  if (pose === "walk") {
    g[12][2] = P;
    g[13][2] = P;
    g[12][7] = N;
    g[14][7] = P;
  }

  if (pose === "jump") {
    for (let r = 11; r <= 14; r++) {
      g[r][3] = N;
      g[r][6] = N;
    }
    g[11][2] = P;
    g[12][1] = P;
    g[11][7] = P;
    g[12][8] = P;
  }

  if (pose === "hurt") {
    g[2][2] = S;
    g[3][2] = S;
    g[6][0] = S;
  }

  // Prop on front hand; extend when attacking
  const propCells = Math.max(1, Math.min(5, Math.round(attackReach / 18)));
  if (pose.startsWith("atk") || pose === "idle" || pose === "walk") {
    const armRow = pose.startsWith("atk") ? 7 : 8;
    g[armRow][8] = S;
    g[armRow][9] = PR;
    if (pose.startsWith("atk")) {
      for (let i = 0; i < propCells; i++) {
        // extend beyond grid via separate draw; mark tip
        g[armRow - (i % 2)][9] = PR;
      }
      g[armRow][9] = shade(PR, 20);
      g[armRow - 1][9] = PR;
      if (pose === "atk-heavy") {
        g[armRow - 1][8] = PR;
        g[armRow - 2][9] = PR;
      }
      if (pose === "atk-special") {
        g[armRow][9] = A;
        g[armRow - 1][9] = A;
        g[armRow - 2][9] = PR;
      }
    }
  }

  return g;
}

export function drawSubwayBackground(ctx, w, h, t = 0) {
  const tile = 18;
  // wall base mosaic — warm ceramic / subway tile feel
  const wallColors = ["#c4b49a", "#b8a88c", "#a89878", "#d0c4a8", "#9a8a6e"];
  for (let y = 0; y < h * 0.62; y += tile) {
    for (let x = 0; x < w; x += tile) {
      const n = ((x * 13 + y * 7) % wallColors.length);
      drawTile(ctx, x, y, tile, tile, wallColors[n], 1.4);
    }
  }

  // mosaic mural band (skyline silhouette suggestion)
  const bandY = Math.floor(h * 0.18);
  for (let x = 0; x < w; x += tile) {
    const sky = ["#1f6f8b", "#2a7f9a", "#163f55", "#3a90a8"];
    drawTile(ctx, x, bandY, tile, tile * 2, sky[(x / tile) % sky.length | 0], 1.2);
  }
  // building blocks
  for (let i = 0; i < 14; i++) {
    const bx = 40 + i * 64;
    const bh = 40 + ((i * 37) % 70);
    for (let y = bandY + tile * 2 - bh; y < bandY + tile * 2; y += tile / 2) {
      for (let x = bx; x < bx + 36; x += tile / 2) {
        drawTile(ctx, x, y, tile / 2, tile / 2, i % 2 ? "#2a3140" : "#3a4254", 0.8);
      }
    }
  }

  // IRT mosaic nameplate
  ctx.fillStyle = GROUT;
  ctx.fillRect(w / 2 - 130, 28, 260, 44);
  for (let x = w / 2 - 126; x < w / 2 + 126; x += 12) {
    for (let y = 32; y < 68; y += 12) {
      drawTile(ctx, x, y, 12, 12, "#1f4d6e", 1);
    }
  }
  ctx.fillStyle = "#e8e2d4";
  ctx.font = "700 22px 'Bebas Neue', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("14 STREET", w / 2, 58);

  // pillars
  for (let px of [120, w / 2, w - 120]) {
    for (let y = 80; y < h * 0.62; y += tile) {
      drawTile(ctx, px - 18, y, 36, tile, "#8a8070", 1.5);
    }
  }

  // platform edge
  const platY = h * 0.62;
  for (let x = 0; x < w; x += tile) {
    drawTile(ctx, x, platY, tile, tile, "#4a5568", 1.3);
    drawTile(ctx, x, platY + tile, tile, tile, "#e0b44a", 1.1);
  }

  // track / void
  ctx.fillStyle = "#0a0c10";
  ctx.fillRect(0, platY + tile * 2, w, h - platY - tile * 2);
  for (let x = 0; x < w; x += 40) {
    ctx.fillStyle = "#3a3f48";
    ctx.fillRect(x, h - 36, 28, 6);
  }

  // flickering station lights (subtle)
  const flicker = 0.55 + Math.sin(t * 0.004) * 0.08;
  ctx.fillStyle = `rgba(255, 220, 140, ${0.07 * flicker})`;
  ctx.fillRect(0, 0, w, platY);

  // distant train glow
  const gx = ((t * 0.04) % (w + 200)) - 100;
  const glow = ctx.createRadialGradient(gx, h - 20, 10, gx, h - 20, 120);
  glow.addColorStop(0, "rgba(255,180,60,0.25)");
  glow.addColorStop(1, "rgba(255,180,60,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(gx - 120, h - 80, 240, 80);
}

export function drawPropExtension(ctx, x, y, facing, color, length, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.rotate(angle);
  const cell = 10;
  const tiles = Math.max(2, Math.ceil(length / cell));
  for (let i = 0; i < tiles; i++) {
    drawTile(ctx, i * cell, -cell / 2, cell, cell, i === tiles - 1 ? shade(color, 25) : color, 1);
  }
  ctx.restore();
}
