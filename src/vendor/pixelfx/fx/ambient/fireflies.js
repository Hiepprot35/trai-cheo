import { Lights, Rng, fit, TAU, WHITE } from "../../core/index.js";

export const meta = {
  name: "Fireflies",
  desc: "Warm drifting golden-green pixel fireflies pulsing softly at dusk and night.",
  tags: ["ambient", "night", "fireflies", "glow", "loop"],
  size: [140, 100],
  origin: [70, 50],
  duration: 4.0,
  loop: true,
  fps: 24,
  bg: "dark",
  options: { palette: ["#5fa826", "#9be043", "#e6ff70", "#fff7a8", "#ffffff"], seed: 13 },
};

export function create(o) {
  const C = fit(o.palette, 5);
  const R = new Rng(o.seed);
  const lights = new Lights();

  const bugs = Array.from({ length: 10 }, () => ({
    bx: R.range(-56, 56),
    by: R.range(-36, 36),
    ax: R.range(6, 16),
    ay: R.range(5, 12),
    wx: R.range(0.6, 1.4),
    wy: R.range(0.7, 1.5),
    px: R.range(0, TAU),
    py: R.range(0, TAU),
    pf: R.range(0, TAU),
    wf: R.range(1.6, 3.2),
  }));

  let t = 0;
  return {
    update(dt) {
      t += dt;
      lights.update(dt);
    },
    draw(p) {
      for (const b of bugs) {
        const pulse = 0.5 + 0.5 * Math.sin(t * b.wf + b.pf);
        if (pulse < 0.18) continue;
        const x = b.bx + Math.sin(t * b.wx + b.px) * b.ax;
        const y = b.by + Math.cos(t * b.wy + b.py) * b.ay;
        const a = Math.min(1, pulse * 1.15);
        p.glow(x, y, 7 + pulse * 4, C[2], 0.42 * a);
        p.dot(Math.round(x), Math.round(y), pulse > 0.72 ? WHITE : C[3], a);
        if (pulse > 0.65) {
          p.dot(Math.round(x) + 1, Math.round(y), C[2], a * 0.55);
          p.dot(Math.round(x), Math.round(y) + 1, C[1], a * 0.45);
        }
      }
      lights.draw(p);
    },
  };
}
