import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Snowflake", desc: "Four snowflake sizes from a speck to a turning six-arm crystal, each with a blue shade so it reads on snowy ground.",
  tags: ["weather", "snow", "game"], size: [11, 11], origin: [5, 5], duration: 1, loop: true, fps: 6, bg: "dark",
  options: { palette: ["#5a76a6", "#93add6", "#d4e6fb", "#ffffff"], variant: 0, seed: 1 },
};
export function draw(p, t, o) {
  const C = fit(o.palette, 4), v = o.variant, ph = t / meta.duration, pts = new Map();
  const set = (x, y, c) => pts.set(x + "," + y, [x, y, c]);
  if (v === 0) set(0, 0, C[3]);
  else if (v === 1) { set(0, 0, C[3]); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(x, y, C[2]); }
  else {
    const arms = v === 2 ? 4 : 6, len = v === 2 ? 2 : 3.4, turn = ph * (TAU / arms);
    for (let k = 0; k < arms; k++) {
      const a = turn + (k / arms) * TAU;
      for (let r = 1; r <= len; r += 0.6) set(Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r), r > len - 0.7 ? C[2] : C[3]);
    }
    set(0, 0, C[3]);
  }
  // viền bóng xanh ở mép dưới-phải
  for (const [x, y] of pts.values()) for (const [dx, dy] of [[1, 0], [0, 1]]) if (!pts.has((x + dx) + "," + (y + dy))) p.blend(x + dx, y + dy, v > 1 ? C[1] : C[0], v ? 0.75 : 0.55);
  for (const [x, y, c] of pts.values()) p.px(x, y, c);
}
