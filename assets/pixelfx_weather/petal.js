import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Weather petal", desc: "A notched cherry petal turning as it floats; variants are two pinks and a whole five-petal blossom that spins.",
  tags: ["weather", "petals", "sakura", "game"], size: [11, 11], origin: [5, 5], duration: 0.9, loop: true, fps: 10, bg: "dark",
  options: { palette: ["#8e3460", "#d26a94", "#f2a2c0", "#ffd2e2", "#fff4f8"], variant: 0, seed: 1 },
};
export function draw(p, t, o) {
  const C = fit(o.palette, 5), n = Math.round(t * meta.fps), flat = n >= 8, ph = n / 8;
  if (o.variant === 2) {                                                   // cả bông
    const rot = (flat ? 0 : ph) * (TAU / 5);
    for (let k = 0; k < 5; k++) {
      const a = rot + (k / 5) * TAU, cx = Math.cos(a) * 2.4, cy = Math.sin(a) * 2.4 * (flat ? 0.6 : 1);
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x - cx, y - cy); if (d < 1.55) p.px(x, y, d < 0.8 ? C[3] : k % 2 ? C[2] : C[1]); }
    }
    p.px(0, 0, 0xff4ac4f6);
    return;
  }
  const ang = flat ? 0.4 : Math.sin(ph * TAU) * 1.1 + 0.7, turn = flat ? 0.8 : Math.cos(ph * TAU), sq = Math.max(0.25, Math.abs(turn)), ca = Math.cos(ang), sa = Math.sin(ang);
  const inside = (x, y) => {
    const u = x * ca + y * sa, v = (-x * sa + y * ca) / sq, k = u / 3.2;
    if (Math.abs(k) > 1 || (u > 2 && Math.abs(v) < 0.5)) return null;
    return Math.abs(v) <= 2.1 * Math.sqrt(1 - k * k) * (0.7 + 0.3 * (k + 1) / 2) + 0.15 ? [u, v] : null;
  };
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
    const h = inside(x, y);
    if (!h) continue;
    let c = h[0] < -1.4 ? C[1] : h[1] < 0 ? C[3 + (o.variant ? 0 : 1)] : C[2 + (o.variant ? 0 : 1)];
    if (turn < 0) c = h[1] < 0 ? C[4] : C[3];
    if (!inside(x, y + 1)) c = C[1];
    p.px(x, y, c);
  }
}
