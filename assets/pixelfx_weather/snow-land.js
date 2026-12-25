import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Snow landing", desc: "A flake touches down: a tiny puff of specks, a small mound with a blue base that sits, then melts away in dither.",
  tags: ["weather", "snow", "game"], size: [16, 10], origin: [8, 6], duration: 1.6, loop: false, fps: 10, bg: "dark",
  options: { palette: ["#6c88b8", "#a9c4e8", "#dcebfd", "#ffffff"], variant: 0, seed: 1 },
};
export function draw(p, t, o) {
  const C = fit(o.palette, 4), u = t / meta.duration, big = o.variant ? 1 : 0;
  if (u >= 0.999) return;
  if (u < 0.2) {
    const a = u / 0.2;
    for (const s of [-1, 1]) p.px(s * Math.round(1 + a * 4), -Math.round(Math.sin(a * Math.PI) * 3), C[3]);
    p.px(0, -Math.round(2 - a * 2), C[3]);
  }
  const grow = clamp(u / 0.18, 0, 1), melt = clamp((u - 0.6) / 0.4, 0, 1), w = (2.5 + big * 1.5) * grow * (1 - melt * 0.6), a = 1 - melt;
  for (let x = -Math.round(w); x <= Math.round(w); x++) {
    p.dot(x, 1, C[0], a * 0.7);
    p.dot(x, 0, C[2], a);
    if (Math.abs(x) < w - 1) p.dot(x, -1, x < 0 ? C[3] : C[2], a);
    if (big && Math.abs(x) < w - 2.6) p.dot(x, -2, C[3], a);
  }
}
