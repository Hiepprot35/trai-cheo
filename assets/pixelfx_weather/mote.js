import { fit, rand, wrap, clamp, tileFbm, TAU, WHITE } from "../../src/vendor/pixelfx/core/index.js";

export const meta = {
  name: "Sun mote", desc: "A warm glint in the sunlight that swells into a small cross and fades.",
  tags: ["weather", "sun", "light", "game"], size: [11, 11], origin: [5, 5], duration: 1.6, loop: true, fps: 8, bg: "dark",
  options: { palette: ["#c89a44", "#f2d27a", "#fff2c4", "#ffffff"], variant: 0, seed: 1 },
};
export function draw(p, t, o) {
  const C = fit(o.palette, 4), k = Math.sin((t / meta.duration) * Math.PI), big = o.variant ? 1 : 0;
  const arm = Math.round(k * (1.4 + big * 1.8));
  for (let r = 1; r <= arm; r++) for (const [x, y] of [[r, 0], [-r, 0], [0, r], [0, -r]]) p.blend(x, y, r === arm ? C[1] : C[2], 0.85);
  p.blend(0, 0, k > 0.6 ? C[3] : C[2], 0.35 + k * 0.65);
  if (big && k > 0.7) for (const [x, y] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) p.blend(x, y, C[1], 0.5);
}
