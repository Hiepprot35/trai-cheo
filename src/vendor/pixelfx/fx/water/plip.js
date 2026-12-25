import { Rng, fit, clamp, ease, TAU, WHITE } from "../../core/index.js";

export const meta = {
  name: "Plip",
  desc: "A float drops into calm water: a small white tick, a few beads hop up and fall back, two flat rings spread and break apart.",
  tags: ["water", "fishing", "bobber", "ripple", "splash", "game", "one-shot"],
  size: [56, 36],
  origin: [28, 24],
  duration: 0.8,
  loop: false,
  fps: 24,
  bg: "dark",
  options: { palette: ["#2a7fc4", "#45a9e3", "#86d3f5", "#cdf1ff", "#ffffff"], size: 1, seed: 4 },
};

export function create(o) {
  const C = fit(o.palette, 5), R = new Rng(o.seed), k = o.size;
  const beads = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * TAU + R.range(-0.3, 0.3);
    return { vx: Math.cos(a) * R.range(14, 30) * k, vz: Math.sin(a) * R.range(6, 14) * k, vh: R.range(45, 85) * k, big: i % 3 === 0 };
  });
  let t = 0;

  // vòng gợn dẹt, đứt dần thành từng đoạn khi lan ra
  const ring = (p, u, rMax, col) => {
    if (u <= 0 || u >= 1) return;
    const rx = 2 + rMax * ease.outCubic(u), ry = rx * 0.42, n = Math.ceil(rx * 7);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      if (u > 0.55 && (Math.floor((i / n) * 14) % 2 || u > 0.82) && Math.floor((i / n) * 14) % 3 !== 0) continue;
      p.px(Math.round(Math.cos(a) * rx), Math.round(Math.sin(a) * ry), Math.sin(a) > 0.2 && u < 0.45 ? C[4] : col);
    }
  };

  return {
    update(dt) {
      t += dt;
    },
    draw(p) {
      ring(p, t / 0.66, 17 * k, C[3]);
      ring(p, (t - 0.16) / 0.6, 12 * k, C[2]);
      // cột nước ngắn bật lên ngay lúc chạm
      if (t < 0.2) {
        const h = Math.round(7 * k * Math.sin(clamp(t / 0.2) * Math.PI));
        for (let y = 0; y <= h; y++) p.px(0, -y, y > h - 2 ? WHITE : C[3]);
        p.px(-1, 0, C[4]);
        p.px(1, 0, C[2]);
        p.glow(0, -2, 9, C[2], 0.3 * (1 - t / 0.2));
      }
      for (const b of beads) {
        const h = b.vh * t - 0.5 * 330 * t * t;
        if (h < 0) continue;
        const x = Math.round(b.vx * t), y = Math.round(b.vz * t - h);
        p.px(x, y, b.big ? WHITE : C[3]);
        if (b.big) p.px(x, y + 1, C[2]);
      }
    },
  };
}
