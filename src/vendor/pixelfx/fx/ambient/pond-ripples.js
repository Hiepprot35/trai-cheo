import { Rng, fit, ease, WHITE } from "../../core/index.js";

export const meta = {
  name: "Pond ripples",
  desc: "Continuous looping water ripples and twinkling sunlight glints across a pond surface.",
  tags: ["water", "pond", "ripple", "sparkle", "ambient", "loop"],
  size: [144, 76],
  origin: [72, 38],
  duration: 2.8,
  loop: true,
  fps: 24,
  bg: "water",
  options: { palette: ["#1d6fa5", "#3fa9f5", "#7fd4ff", "#c8f0ff", "#ffffff"], seed: 3 },
};

export function create(o) {
  const C = fit(o.palette, 5);
  const R = new Rng(o.seed);

  const ripples = Array.from({ length: 4 }, (_, i) => ({
    x: R.range(-44, 44),
    y: R.range(-18, 18),
    phase: (i / 4) * 2.8,
    period: 2.8,
    maxR: R.range(10, 17),
  }));

  const glints = Array.from({ length: 7 }, (_, i) => ({
    x: R.range(-54, 54),
    y: R.range(-22, 22),
    phase: R.range(0, 2.8),
    speed: R.range(1.6, 2.6),
  }));

  const ring = (p, cx, cy, rx, ry, inner, col, alpha) => {
    p.ellipse(cx, cy, rx, ry, (d) => (d >= inner ? col : 0), alpha);
  };

  let t = 0;
  return {
    update(dt) {
      t += dt;
    },
    draw(p) {
      // Vòng gợn rỗng ruột lặp liên tục trên mặt ao (tỉ lệ elip 2:1 hợp góc top-down)
      for (const r of ripples) {
        const u = ((t + r.phase) % r.period) / r.period;
        const rx = 2 + r.maxR * ease.outCubic(u);
        const ry = rx * 0.48;
        const alpha = (1 - u) * 0.9;
        if (alpha > 0.08) {
          ring(p, r.x, r.y, rx, ry, 0.72, u < 0.25 ? C[3] : C[2], alpha);
        }
        if (u > 0.22 && u < 0.95) {
          const u2 = (u - 0.22) / 0.73;
          const rx2 = 2 + (r.maxR * 0.72) * ease.outCubic(u2);
          ring(p, r.x, r.y, rx2, rx2 * 0.48, 0.68, C[1], (1 - u2) * 0.6);
        }
      }

      // Đốm nắng lấp lánh (hình dấu cộng pixel 3px)
      for (const g of glints) {
        const s = Math.sin(((t + g.phase) / 2.8) * Math.PI * 2 * g.speed);
        if (s > 0.55) {
          const gx = Math.round(g.x);
          const gy = Math.round(g.y);
          p.dot(gx, gy, WHITE, 1);
          if (s > 0.8) {
            p.dot(gx - 1, gy, C[3], 0.85);
            p.dot(gx + 1, gy, C[3], 0.85);
            p.dot(gx, gy - 1, C[3], 0.85);
            p.dot(gx, gy + 1, C[3], 0.85);
          }
        }
      }
    },
  };
}
