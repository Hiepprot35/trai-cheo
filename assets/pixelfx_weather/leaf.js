import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Weather leaf", desc: "A leaf tumbling over: it tilts, turns edge-on and shows its pale back, with a midrib and a stem. Last frame lies flat on the ground.",
  tags: ["weather", "leaves", "wind", "game"], size: [13, 13], origin: [6, 6], duration: 0.9, loop: true, fps: 10, bg: "dark",
  options: { palette: ["#5a240c", "#a8481a", "#de7a26", "#ffb850", "#ffe29a"], variant: 0, seed: 1 },
};
const RAMPS = [null, ["#4a0e18", "#8e2222", "#c83c2a", "#f07044", "#ffb08a"], ["#54400a", "#96741a", "#d4aa24", "#f8d640", "#fff6a6"], ["#10331e", "#24642a", "#46982e", "#7cc43c", "#c4ec78"], ["#1a3a1c", "#3a6e26", "#68a02c", "#a2c83c", "#e2ee80"]];
// frame 0..7 lộn vòng, frame 8 = nằm yên trên đất
export function draw(p, t, o) {
  const C = fit(RAMPS[o.variant] || o.palette, 5), n = Math.round(t * meta.fps), flat = n >= 8, ph = n / 8;
  const ang = flat ? 0.35 + o.variant : Math.sin(ph * TAU) * 0.9 + 0.5, turn = flat ? 1 : Math.cos(ph * TAU);
  const sq = Math.max(0.22, Math.abs(turn)) * (flat ? 0.72 : 1), back = turn < 0, ca = Math.cos(ang), sa = Math.sin(ang);
  const inside = (x, y) => {
    const u = x * ca + y * sa, v = (-x * sa + y * ca) / sq, k = u / 4.6;
    return Math.abs(k) <= 1 && Math.abs(v) <= 2.9 * Math.pow(1 - k * k, 0.7) + 0.15 ? [u, v] : null;
  };
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
    const h = inside(x, y);
    if (!h) continue;
    const [u, v] = h;
    let c = v < 0 ? C[3] : C[2];
    if (back) c = v < 0 ? C[4] : C[3];
    if (Math.abs(v) < 0.55 && u < 3) c = back ? C[2] : C[1];
    if (!inside(x, y + 1) || !inside(x + 1, y)) c = C[0];
    else if (!inside(x, y - 1) && v < 0) c = C[4];
    p.px(x, y, c);
  }
  p.px(Math.round(-5.2 * ca), Math.round(-5.2 * sa), C[0]);
}
