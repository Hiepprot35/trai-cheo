import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Cloud shadow tile", desc: "A seamless tile of cloud shadows seen from above: soft-edged dark patches that slide across the land.",
  tags: ["weather", "cloud", "shadow", "tile", "game"], size: [512, 256], origin: [0, 0], duration: 0.1, loop: true, fps: 10, bg: "light",
  options: { palette: ["#14233f", "#1c2c4a"], variant: 0, seed: 11 },
};
export function draw(p, t, o) {
  const C = fit(o.palette, 2);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) {
    const v = tileFbm(x / 128, y / 64, 4, 4, o.seed, 4);
    if (v > 0.16) p.blend(x, y, C[0], 0.42);
    else if (v > 0.1) p.blend(x, y, C[1], 0.3);
    else if (v > 0.07 && (x + y) % 2 === 0) p.blend(x, y, C[1], 0.3);
  }
}
