import { Lights, Rng, fit, ease, WHITE } from "../../core/index.js";

export const meta = {
  name: "Coin pop",
  desc: "A spinning pixel gold coin popping up with bright glint sparkles.",
  tags: ["ui", "coin", "pickup", "gold", "reward", "one-shot"],
  size: [48, 56],
  origin: [24, 44],
  duration: 0.78,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ["#5c3208", "#a8640c", "#e09f1f", "#ffd447", "#fff3a1", "#ffffff"], seed: 19 },
};

const COIN_WIDE = [
  "..####..",
  ".#oooo#.",
  "#oo#ooo#",
  "#oo#ooo#",
  "#oo#ooo#",
  "#oo#ooo#",
  ".#oooo#.",
  "..####..",
];

const COIN_MID = [
  ".####.",
  "#oooo#",
  "#o#oo#",
  "#o#oo#",
  "#o#oo#",
  "#o#oo#",
  "#oooo#",
  ".####.",
];

const COIN_THIN = [
  ".##.",
  "#oo#",
  "#oo#",
  "#oo#",
  "#oo#",
  "#oo#",
  "#oo#",
  ".##.",
];

export function create(o) {
  const C = fit(o.palette, 6);
  const R = new Rng(o.seed);
  const lights = new Lights();
  lights.add(0, -14, 15, C[3], 0.55, 0.25);

  const sparks = Array.from({ length: 6 }, () => {
    const a = R.range(0, Math.PI * 2);
    const sp = R.range(16, 40);
    return {
      x: 0,
      y: -12,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 12,
      life: R.range(0.28, 0.55),
      age: 0,
    };
  });

  let t = 0;
  return {
    update(dt) {
      t += dt;
      for (const s of sparks) {
        if (s.age > s.life) continue;
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.92;
        s.vy *= 0.92;
      }
      lights.update(dt);
    },
    draw(p) {
      const u = Math.min(1, t / 0.78);
      const a = u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.3);
      const cy = Math.round(-6 - 24 * ease.outCubic(Math.min(1, u * 1.25)));
      const phase = Math.floor(t * 14) % 4;
      const spr = phase === 0 ? COIN_WIDE : phase === 2 ? COIN_THIN : COIN_MID;
      const w = spr[0].length;
      const pal = { "#": C[1], o: phase === 0 ? C[3] : C[4] };
      p.sprite(spr, pal, -Math.floor(w / 2), cy - 4, { a });
      if (u < 0.35) p.dot(-1, cy - 2, WHITE, a);

      for (const s of sparks) {
        if (s.age > s.life) continue;
        const k = 1 - s.age / s.life;
        p.dot(Math.round(s.x), Math.round(s.y), k > 0.55 ? WHITE : C[4], k);
      }
      lights.draw(p);
    },
  };
}
