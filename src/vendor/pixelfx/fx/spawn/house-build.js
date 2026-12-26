// A house going up: a scaffold climbs with the walls, hammers strike sparks along the top, dust boils at the
// foot, then the scaffold drops away in a flash of twinkles. The host reveals its own building from the bottom
// up over RISE seconds (rise(t) gives the fraction); the effect only draws what goes around it.
import { Particles, Lights, Bits, B, P, Rng, fit, sparkle, flare, clamp, ease, TAU, WHITE, hex } from "../../core/index.js";

export const RISE = 1.5;
export const rise = (t) => clamp(t / RISE);

export const meta = {
  name: "House build",
  desc: "A building goes up: scaffolding climbs with the walls, hammers strike sparks and chips, dust boils at the foot, then the scaffold falls away in a flash of twinkles.",
  tags: ["spawn", "build", "construction", "house", "dust", "one-shot"],
  size: [272, 232],
  origin: [136, 208],
  duration: 2.8,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#4a2a12", "#6b4226", "#8a5a35", "#b88352", "#e0b583", "#fff3d0"],
    dust: ["#8a765c", "#b8a37e", "#d8c9a8"],
    width: 110,
    height: 130,
    seed: 5,
  },
};

export function create(o) {
  const C = fit(o.palette, 6), D = fit(o.dust, 3), R = new Rng(o.seed), floor = () => 0;
  const W = o.width, H = o.height, half = W / 2 + 3;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, hex("#ffe26b"), hex("#ffc23d"), hex("#c9781f")] });
  const bits = new Bits({ ground: floor }), lights = new Lights();
  const puff = (x, y, vx, vy, life, size) => ps.spawn(P.DUST, x, y, vx, vy, life, R.pick(D), size);
  const chip = (x, y, up) => bits.add({ kind: B.CHUNK, x, y, vx: R.range(-70, 70), vy: -R.range(up * 0.4, up), a: R.range(0, TAU), va: R.range(-12, 12), s: R.range(1.2, 2.4), ramp: C.slice(1, 5), bounce: 0.3, life: R.range(0.5, 1) });
  let t = 0, nextHit = 0.08, nextPuff = 0, side = 1, done = false;
  const top = () => -Math.max(8, H * rise(t));

  return {
    update(dt) {
      t += dt;
      if (t < RISE) {
        if ((nextPuff -= dt) <= 0) {
          nextPuff = 0.05;
          for (const s of [-1, 1]) for (let i = 0; i < 2; i++) puff(s * R.range(W * 0.2, W * 0.55), -R.range(1, 5), s * R.range(8, 40), -R.range(3, 14), R.range(0.45, 0.8), R.range(3, 6));
        }
        if ((nextHit -= dt) <= 0) {
          nextHit = R.range(0.11, 0.17);
          side = -side;
          const x = side * R.range(3, W * 0.45), y = top() + R.range(-2, 5);
          for (let i = 0; i < 7; i++) {
            const a = R.range(-Math.PI, 0), sp = R.range(50, 150);
            ps.spawn(P.SPARK, x, y, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.15, 0.35));
          }
          for (let i = 0; i < 2; i++) chip(x, y, 120);
          ps.spawn(P.STAR, x, y, 0, 0, 0.16, hex("#fff3a6"), 3);
          lights.add(x, y, 20, hex("#ffc23d"), 0.55, 0.16);
        }
      } else if (!done) {
        done = true;
        // the scaffold comes apart and drops
        for (const s of [-1, 1]) for (let y = -8; y > -H; y -= R.range(12, 22)) bits.add({ kind: B.CHUNK, x: s * half + R.range(-3, 3), y, vx: s * R.range(-20, 90), vy: -R.range(0, 100), a: R.range(0, TAU), va: R.range(-11, 11), s: 3.4, ramp: C.slice(1, 5), bounce: 0.25, life: R.range(0.6, 1.1) });
        for (let x = -half; x < half; x += 12) bits.add({ kind: B.CHUNK, x, y: -H, vx: R.range(-30, 30), vy: -R.range(10, 60), a: 0, va: R.range(-8, 8), s: 3, ramp: C.slice(1, 5), bounce: 0.25, life: R.range(0.7, 1.1) });
        for (let i = 0; i < 26; i++) {
          const s = i % 2 ? 1 : -1;
          puff(s * R.range(4, W * 0.5), -R.range(1, 6), s * R.range(40, 130), -R.range(4, 24), R.range(0.6, 1.2), R.range(4, 8));
        }
        for (let i = 0; i < 22; i++) ps.spawn(P.STAR, R.range(-W * 0.55, W * 0.55), -R.range(10, H), 0, -R.range(4, 18), R.range(0.45, 0.9), R.pick([WHITE, hex("#fff3a6"), hex("#ffd84a")]), R.range(1.2, 3), R.range(0, 0.45));
        lights.add(0, -H * 0.45, Math.max(W, H) * 0.7, C[5], 0.55, 0.45);
      }
      ps.update(dt);
      bits.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      ps.draw(p, "back");
    },
    draw(p) {
      if (t < RISE) {
        const y = top(), grow = ease.outBack(clamp(t / 0.2), 1.6);
        const postTop = y * grow - 9;
        for (const s of [-1, 1]) {
          const x = s * half;
          p.rect(x - 1, postTop, 3, -postTop, C[2]);
          p.line(x - 1, postTop, x - 1, 0, C[3]);
          p.line(x + 2, postTop, x + 2, 0, C[0]);
          for (let by = -16; by > postTop; by -= 16) p.line(x - 3, by, x + 3, by, C[1]);
          // braces in to the wall
          for (let by = 0; by - 16 > postTop; by -= 32) p.line(x, by, x - s * 9, by - 14, C[1]);
        }
        p.rect(-half - 4, y - 1, half * 2 + 9, 3, C[3]);
        p.line(-half - 4, y - 1, half + 4, y - 1, C[4]);
        p.line(-half - 4, y + 2, half + 4, y + 2, C[0]);
        // the fresh edge of the wall glows where it is being set
        p.glowLine(-W * 0.45, y + 3, W * 0.45, y + 3, 4, C[4], 0.3);
      } else {
        const k = (t - RISE) / 0.25;
        if (k < 1) {
          flare(p, 0, -H * 0.55, 34 * (1 - k * 0.5), 1 - k, C.slice(1));
          sparkle(p, 0, -H * 0.55, 13 * (1 - k), WHITE, C[5], 0.7);
          p.glowLine(-W * 0.55, -1, W * 0.55, -1, 5, C[5], 0.5 * (1 - k));
        }
      }
      bits.draw(p);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
