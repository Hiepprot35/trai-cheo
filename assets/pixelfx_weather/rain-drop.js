import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Rain drop", desc: "A slanted rain streak in three depths, bright head, fading tail, thin shade edge so it reads on grass.",
  tags: ["weather", "rain", "game"], size: [12, 18], origin: [8, 16], duration: 0.2, loop: true, fps: 10, bg: "dark",
  options: { palette: ["#3c5a86", "#6f98cc", "#a9d0f4", "#eef9ff"], variant: 0, seed: 1 },
};
const LEN = [6, 9, 13], SLANT = [0.12, 0.2, 0.32];
// variant = độ nghiêng (0..2) * 3 + độ xa (0..2); (0,0) là đầu giọt mưa
export function draw(p, t, o) {
  const C = fit(o.palette, 4), d = o.variant % 3, s = SLANT[Math.floor(o.variant / 3)], len = LEN[d];
  for (let i = 0; i < len; i++) {
    const u = i / len, x = -Math.round(i * s), y = -i;
    p.blend(x, y, u < 0.18 ? C[3] : u < 0.55 ? C[2] : C[1], (1 - u * 0.75) * (0.62 + d * 0.16));
    if (d > 0 && u < 0.6) p.blend(x - 1, y, C[0], 0.3);
  }
  if (d === 2) p.px(0, 0, WHITE);
}
