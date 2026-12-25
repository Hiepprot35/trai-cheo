import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Rain splash", desc: "A drop hits the ground: a white tick, two droplets thrown up in arcs, a flat ripple ring that widens and breaks up.",
  tags: ["weather", "rain", "splash", "game"], size: [22, 14], origin: [11, 9], duration: 0.4, loop: false, fps: 22.5, bg: "dark",
  options: { palette: ["#4d729f", "#7fa9da", "#b9dcf8", "#f2fbff"], variant: 0, seed: 1 },
};
export function draw(p, t, o) {
  const C = fit(o.palette, 4), u = t / meta.duration;
  if (u >= 0.999) return;
  if (u < 0.15) { p.px(-1, 0, WHITE); p.px(0, 0, WHITE); p.px(0, -1, C[3]); p.px(0, -2, C[2]); }
  if (u > 0.08 && u < 0.62) {                                     // hai tia bắn lên rồi rơi
    const a = (u - 0.08) / 0.54, h = Math.sin(a * Math.PI) * (o.variant ? 6 : 4.5), x = 1 + a * (o.variant ? 6 : 5);
    for (const s of [-1, 1]) { p.px(s * Math.round(x), -Math.round(h), a < 0.6 ? C[3] : C[2]); if (a < 0.5) p.blend(s * Math.round(x - 1), -Math.round(h * 0.6), C[2], 0.7); }
    if (o.variant && a < 0.6) p.px(0, -Math.round(h * 1.15), C[3]);
  }
  if (u > 0.12) {                                                  // vòng gợn dẹt
    const a = (u - 0.12) / 0.88, rx = 2 + Math.sqrt(a) * 7.5, ry = 1 + Math.sqrt(a) * 2.6, al = (1 - a) * 0.9;
    for (let g = 0; g < 64; g++) {
      const th = (g / 64) * TAU;
      if (a > 0.55 && rand(o.seed, g >> 2, 3) < (a - 0.55) * 1.9) continue;
      p.blend(Math.round(Math.cos(th) * rx), Math.round(Math.sin(th) * ry), Math.sin(th) > 0 ? C[2] : C[1], al);
    }
  }
}
