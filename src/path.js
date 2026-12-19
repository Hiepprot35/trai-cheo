// A* grid pathfinding + local line-of-sight & sliding helpers for Chẻo dogs

export function buildNavGrid(w, h, solids, b, cell = 16, pad = 4) {
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const blocked = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    const cy = r * cell + cell * 0.5;
    for (let c = 0; c < cols; c++) {
      const cx = c * cell + cell * 0.5;
      if (cx < b.x0 || cx > b.x1 || cy < b.y0 || cy > b.y1) {
        blocked[r * cols + c] = 1;
        continue;
      }
      for (const s of solids) {
        if (cx + pad > s.x && cx - pad < s.x + s.w && cy + pad > s.y && cy - pad < s.y + s.h) {
          blocked[r * cols + c] = 1;
          break;
        }
      }
    }
  }
  return { cols, rows, cell, blocked };
}

function nearestWalkable(grid, c0, r0, maxR = 6) {
  const { cols, rows, blocked } = grid;
  const clampC = Math.max(0, Math.min(cols - 1, c0));
  const clampR = Math.max(0, Math.min(rows - 1, r0));
  if (!blocked[clampR * cols + clampC]) return [clampC, clampR];
  for (let rad = 1; rad <= maxR; rad++) {
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
        const nc = clampC + dc, nr = clampR + dr;
        if (nc >= 0 && nc < cols && nr >= 0 && nr < rows && !blocked[nr * cols + nc]) {
          return [nc, nr];
        }
      }
    }
  }
  return null;
}

const DIRS = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414],
];

export function findPath(grid, sx, sy, gx, gy, maxExpand = 900) {
  const { cols, rows, cell, blocked } = grid;
  const start = nearestWalkable(grid, Math.floor(sx / cell), Math.floor(sy / cell), 5);
  const goal = nearestWalkable(grid, Math.floor(gx / cell), Math.floor(gy / cell), 5);
  if (!start || !goal) return null;
  const [sc, sr] = start;
  const [gc, gr] = goal;
  if (sc === gc && sr === gr) return [{ x: gx, y: gy }];

  const total = cols * rows;
  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  const sIdx = sr * cols + sc;
  const gIdx = gr * cols + gc;
  const h = (c, r) => {
    const dx = Math.abs(c - gc), dy = Math.abs(r - gr);
    return dx + dy + (1.414 - 2) * Math.min(dx, dy);
  };

  gScore[sIdx] = 0;
  fScore[sIdx] = h(sc, sr);
  const open = [sIdx];
  inOpen[sIdx] = 1;

  let expanded = 0;
  let bestIdx = sIdx;
  let bestH = fScore[sIdx];

  while (open.length && expanded < maxExpand) {
    // lấy node có fScore thấp nhất
    let bi = 0, bf = fScore[open[0]];
    for (let i = 1; i < open.length; i++) {
      const f = fScore[open[i]];
      if (f < bf) { bf = f; bi = i; }
    }
    const cur = open[bi];
    open[bi] = open[open.length - 1];
    open.pop();
    inOpen[cur] = 0;

    if (cur === gIdx) { bestIdx = cur; break; }
    if (closed[cur]) continue;
    closed[cur] = 1;
    expanded++;

    const cc = cur % cols;
    const cr = (cur / cols) | 0;
    const ch = h(cc, cr);
    if (ch < bestH) { bestH = ch; bestIdx = cur; }

    for (const [dc, dr, cost] of DIRS) {
      const nc = cc + dc, nr = cr + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (closed[nIdx] || blocked[nIdx]) continue;
      // tránh cắt góc xuyên qua vật cản
      if (dc !== 0 && dr !== 0) {
        if (blocked[cr * cols + nc] || blocked[nr * cols + cc]) continue;
      }
      const tg = gScore[cur] + cost;
      if (tg < gScore[nIdx]) {
        cameFrom[nIdx] = cur;
        gScore[nIdx] = tg;
        fScore[nIdx] = tg + h(nc, nr);
        if (!inOpen[nIdx]) { open.push(nIdx); inOpen[nIdx] = 1; }
      }
    }
  }

  if (bestIdx === sIdx) return null;
  const pts = [];
  let cur = bestIdx;
  while (cur !== -1 && cur !== sIdx) {
    const c = cur % cols;
    const r = (cur / cols) | 0;
    pts.push({ x: c * cell + cell * 0.5, y: r * cell + cell * 0.5 });
    cur = cameFrom[cur];
  }
  pts.reverse();
  if (bestIdx === gIdx && pts.length) {
    pts[pts.length - 1] = { x: gx, y: gy };
  }
  return pts;
}

export function lineClear(solids, x0, y0, x1, y1, hitFn, hw = 3, hh = 3, step = 6) {
  const dx = x1 - x0, dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  if (dist < step) return !hitFn(solids, x1, y1, hw, hh);
  const n = Math.ceil(dist / step);
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    if (hitFn(solids, x0 + dx * t, y0 + dy * t, hw, hh)) return false;
  }
  return true;
}
