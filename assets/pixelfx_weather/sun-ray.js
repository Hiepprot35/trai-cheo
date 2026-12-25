import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Sun ray", desc: "A soft shaft of light slanting from the upper left, in flat alpha bands.",
  tags: ["weather", "sun", "god rays", "game"], size: [128, 192], origin: [0, 0], duration: 0.1, loop: true, fps: 10, bg: "dark",
  options: { palette: ["#ffe6a0", "#fff6d4"], variant: 0, seed: 3 },
};
export function draw(p, t, o) {
  const C = fit(o.palette, 2), wide = o.variant ? 17 : 28;
  for (let y = 0; y < 192; y++) for (let x = 0; x < 128; x++) {
    const centre = 24 + y * 0.42, d = Math.abs(x - centre) / (wide * (0.6 + y / 320));
    if (d >= 1) continue;
    const fade = Math.min(1, y / 40) * Math.min(1, (191 - y) / 70);
    const a = Math.floor(clamp((1 - d * d) * fade, 0, 1) * 4 + ((x + y * 2) % 4) / 4) / 4;
    if (a > 0) p.blend(x, y, d < 0.4 ? C[1] : C[0], a * 0.44);
  }
}
