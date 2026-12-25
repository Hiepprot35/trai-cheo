import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Wind gust", desc: "A thin pale streak of wind that sweeps past with a little curl at its head.",
  tags: ["weather", "wind", "game"], size: [72, 20], origin: [0, 10], duration: 0.9, loop: false, fps: 15.556, bg: "dark",
  options: { palette: ["#dcecf8", "#ffffff"], variant: 0, seed: 1 },
};
const at = (s, curl) => {
  if (s < 0.72 || !curl) return [s * 68, Math.sin(s * 5) * 2.5];
  const a = ((s - 0.72) / 0.28) * TAU * 0.8;
  return [0.72 * 68 + Math.sin(a) * 6, Math.sin(3.6) * 2.5 - (1 - Math.cos(a)) * 3.2];
};
export function draw(p, t, o) {
  const C = fit(o.palette, 2), u = t / meta.duration, head = u * 1.55, tail = head - 0.55;
  if (u >= 0.999) return;
  for (let s = Math.max(0, tail); s <= Math.min(1, head); s += 0.008) {
    const [x, y] = at(s, o.variant === 1), k = (s - tail) / 0.55;
    p.blend(Math.round(x), Math.round(y), k > 0.7 ? C[1] : C[0], k * 0.6 * Math.min(1, (1 - u) * 3));
  }
}
