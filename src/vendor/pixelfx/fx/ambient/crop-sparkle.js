import { Rng, fit, TAU, WHITE } from "../../core/index.js";

export const meta = {
  name: "Crop sparkle",
  desc: "Subtle looping golden sparkles above crops that are ready to harvest.",
  tags: ["farm", "crop", "harvest", "sparkle", "ambient", "loop"],
  size: [28, 32],
  origin: [14, 24],
  duration: 2.0,
  loop: true,
  fps: 20,
  bg: "ground",
  options: { palette: ["#d98a12", "#ffd447", "#fff3a1", "#ffffff"], seed: 23 },
};

export function create(o) {
  const C = fit(o.palette, 4);
  const R = new Rng(o.seed);

  const stars = Array.from({ length: 3 }, (_, i) => ({
    x: R.range(-7, 7),
    y: R.range(-12, -2),
    phase: (i / 3) * TAU + R.range(0, 0.8),
    speed: R.range(2.4, 3.8),
  }));

  let t = 0;
  return {
    update(dt) {
      t += dt;
    },
    draw(p) {
      for (const s of stars) {
        const k = Math.sin(t * s.speed + s.phase);
        if (k < 0.25) continue;
        const gx = Math.round(s.x);
        const gy = Math.round(s.y - (k - 0.25) * 4);
        p.dot(gx, gy, WHITE, 1);
        if (k > 0.65) {
          p.dot(gx - 1, gy, C[2], 0.9);
          p.dot(gx + 1, gy, C[2], 0.9);
          p.dot(gx, gy - 1, C[1], 0.9);
          p.dot(gx, gy + 1, C[1], 0.9);
        }
      }
    },
  };
}
