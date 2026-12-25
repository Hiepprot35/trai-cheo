import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Fog tile", desc: "A seamless tile of drifting mist banks: three alpha bands with a paler crest on top of each bank.",
  tags: ["weather", "fog", "mist", "tile", "game"], size: [256, 128], origin: [0, 0], duration: 0.1, loop: true, fps: 10, bg: "dark",
  options: { palette: ["#c3d2e2", "#dbe7f1", "#f4f9fd"], variant: 0, seed: 5 },
};
export function draw(p, t, o) {
  const C = fit(o.palette, 3), s = o.seed + o.variant * 17;
  const d = (x, y) => tileFbm(x / 32, y / 16, 8, 8, s, 3);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) {
    const v = d(x, y) + ((x + 2 * y) % 4) * 0.008;
    if (v < 0.04) continue;
    const crest = v > 0.14 && d(x, y - 2) < 0.14;
    p.blend(x, y, crest ? C[2] : v > 0.3 ? C[1] : C[0], crest ? 0.5 : v > 0.3 ? 0.42 : v > 0.16 ? 0.28 : 0.14);
  }
}
