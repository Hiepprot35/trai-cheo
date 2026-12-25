import { Lights, Rng, fit, ease, WHITE } from "../../core/index.js";

export const meta = {
  name: "Hearts burst",
  desc: "Playful floating pixel hearts popping up when petting dogs or animals.",
  tags: ["ui", "love", "heart", "pet", "one-shot"],
  size: [56, 56],
  origin: [28, 44],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ["#7f1d3a", "#d62851", "#ff5c8a", "#ffa8c5", "#ffe0eb"], seed: 5 },
};

const HEART = [
  ".##.##.",
  "#######",
  "#######",
  ".#####.",
  "..###..",
  "...#...",
];

const HEART_SM = [
  "#.#",
  "###",
  ".#.",
];

export function create(o) {
  const C = fit(o.palette, 5);
  const R = new Rng(o.seed);
  const lights = new Lights();
  lights.add(0, -10, 14, C[2], 0.4, 0.25);

  const items = Array.from({ length: 5 }, (_, i) => ({
    x: R.range(-10, 10),
    y: R.range(-6, 0),
    vx: R.range(-16, 16),
    vy: -R.range(24, 42),
    sway: R.range(2.5, 4.5),
    phase: R.range(0, 6.28),
    life: R.range(0.65, 0.92),
    age: 0,
    big: i < 2,
    pal: { "#": i % 2 === 0 ? C[2] : C[1] },
  }));

  let t = 0;
  return {
    update(dt) {
      t += dt;
      for (const h of items) {
        if (h.age > h.life) continue;
        h.age += dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.vx *= 0.94;
      }
      lights.update(dt);
    },
    draw(p) {
      for (const h of items) {
        if (h.age > h.life) continue;
        const u = h.age / h.life;
        const a = u < 0.65 ? 1 : Math.max(0, 1 - (u - 0.65) / 0.35);
        const sx = Math.round(h.x + Math.sin(t * h.sway + h.phase) * 2.5);
        const sy = Math.round(h.y);
        if (h.big) {
          p.sprite(HEART, h.pal, sx - 3, sy - 3, { a });
          if (u < 0.45) p.dot(sx - 1, sy - 2, WHITE, a * 0.9);
        } else {
          p.sprite(HEART_SM, h.pal, sx - 1, sy - 1, { a });
        }
      }
      // Chớp lấp lánh nhẹ quanh tim
      if (t < 0.25) {
        const k = 1 - ease.outCubic(t / 0.25);
        p.dot(-8, -14 - t * 18, C[4], k);
        p.dot(9, -12 - t * 20, WHITE, k);
      }
      lights.draw(p);
    },
  };
}
