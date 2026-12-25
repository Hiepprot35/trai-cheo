import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Weather bolt", desc: "A forked lightning strike: a thin leader, a double white flash with a violet halo, then broken afterglow.",
  tags: ["weather", "lightning", "storm", "game"], size: [96, 220], origin: [48, 214], duration: 0.42, loop: false, fps: 16.667, bg: "dark",
  options: { palette: ["#4835c2", "#6a6cff", "#78b8ff", "#c6ebff", "#ffffff"], variant: 0, seed: 5 },
};
function path(seed) {
  const main = [[0, -212]], forks = [];
  let x = (rand(seed, 1, 2) - 0.5) * 30, y = -212;
  main[0][0] = x;
  for (let i = 0; y < -6; i++) {
    y = Math.min(0, y + 9 + rand(seed, i, 3) * 9);
    x = clamp(x + (rand(seed, i, 4) - 0.5) * 20 - x * (y > -70 ? 0.25 : 0.02), -30, 30);
    main.push([x, y]);
    if (i > 2 && y < -50 && rand(seed, i, 5) < 0.3) {
      let fx = x, fy = y; const f = [[fx, fy]], dir = rand(seed, i, 6) < 0.5 ? -1 : 1;
      for (let j = 0; j < 4; j++) { fx = clamp(fx + dir * (4 + rand(seed, i, j, 7) * 7), -46, 46); fy += 6 + rand(seed, i, j, 8) * 8; f.push([fx, fy]); }
      forks.push(f);
    }
  }
  main[main.length - 1] = [0, 0];
  return { main, forks };
}
export function draw(p, t, o) {
  const C = fit(o.palette, 5), n = Math.round(t * meta.fps);
  if (n >= 7) return;
  const { main, forks } = path(o.seed + o.variant * 31);
  const k = [0.25, 1, 0.45, 0.95, 0.7, 0.4, 0.2][n], full = k > 0.6;
  const stroke = (pts, w) => {
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      if (n >= 5 && rand(o.seed, i, n) < 0.45) continue;
      if (full) for (const dx of [-w - 1, w + 1]) p.line(x0 + dx, y0, x1 + dx, y1, C[1], 0.45);
      if (full) for (let dx = -w; dx <= w; dx++) p.line(x0 + dx, y0, x1 + dx, y1, Math.abs(dx) === w && w ? C[3] : C[4], 1);
      else p.line(x0, y0, x1, y1, C[2], k + 0.2);
    }
  };
  if (n === 0) stroke(main.slice(0, Math.ceil(main.length * 0.55)), 0);
  else { stroke(main, full ? 1 : 0); forks.forEach((f) => stroke(f, 0)); }
  if (full) { p.glow(0, -2, 22, C[2], 0.55); p.glow(0, -2, 9, C[4], 0.7); }
}
