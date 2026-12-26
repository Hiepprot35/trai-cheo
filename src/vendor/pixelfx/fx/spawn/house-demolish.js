// A house pulled down: it creaks and spits dust, then caves in under a wide cloud while planks and grit fly.
// The host shakes its own building until CRACK, then sinks and crops it away over FALL seconds.
import { Particles, Lights, Bits, B, P, Rng, fit, clamp, ease, band, TAU, WHITE, hex } from "../../core/index.js";

export const CRACK = 0.5;
export const FALL = 0.55;

export const meta = {
  name: "House demolish",
  desc: "A building is pulled down: hammer cracks and puffs while it shudders, then it caves in under a rolling dust cloud, planks and grit flying and bouncing.",
  tags: ["spawn", "demolish", "destroy", "house", "dust", "debris", "one-shot"],
  size: [288, 216],
  origin: [144, 190],
  duration: 2.6,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#4a2a12", "#6b4226", "#8a5a35", "#b88352", "#e0b583", "#fff3d0"],
    dust: ["#7c6a55", "#a8936f", "#d2c1a0"],
    width: 110,
    height: 130,
    seed: 9,
  },
};

export function create(o) {
  const C = fit(o.palette, 6), D = fit(o.dust, 3), R = new Rng(o.seed), floor = () => 0;
  const W = o.width, H = o.height;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, hex("#ffe26b"), hex("#ffc23d"), hex("#c9781f")] });
  const bits = new Bits({ ground: floor }), lights = new Lights();
  const puff = (x, y, vx, vy, life, size, delay = 0) => ps.spawn(P.DUST, x, y, vx, vy, life, R.pick(D), size, delay);
  const cloud = (x, y, vx, vy, life, size) => ps.spawn(P.SMOKE, x, y, vx, vy, life, R.pick(D.slice(1)), size);
  const plank = (x, y, vx, vy, s, life) => bits.add({ kind: B.CHUNK, x, y, vx, vy, a: R.range(0, TAU), va: R.range(-11, 11), s, ramp: C.slice(1, 5), bounce: 0.3, life });
  let t = 0, nextCrack = 0.02, broke = false, nextFall = 0;

  return {
    update(dt) {
      t += dt;
      if (t < CRACK && (nextCrack -= dt) <= 0) {
        nextCrack = 0.11;
        const x = R.range(-W * 0.4, W * 0.4), y = -R.range(H * 0.15, H * 0.7);
        for (let i = 0; i < 4; i++) puff(x, y, R.range(-30, 30), R.range(-14, 8), R.range(0.3, 0.6), R.range(2, 3.5));
        for (let i = 0; i < 3; i++) plank(x, y, R.range(-60, 60), -R.range(20, 90), R.range(1.2, 2.2), R.range(0.5, 0.9));
        ps.spawn(P.STAR, x, y, 0, 0, 0.14, hex("#fff3a6"), 3);
        lights.add(x, y, 16, hex("#ffc23d"), 0.45, 0.14);
      }
      if (!broke && t >= CRACK) {
        broke = true;
        for (let i = 0; i < 34; i++) plank(R.range(-W * 0.45, W * 0.45), -R.range(8, H * 0.75), R.range(-140, 140), -R.range(40, 230), R.range(1.6, 4), R.range(0.8, 1.6));
        for (let i = 0; i < 40; i++) ps.spawn(P.GRIT, R.range(-W * 0.4, W * 0.4), -R.range(4, H * 0.6), R.range(-90, 90), -R.range(20, 160), R.range(0.6, 1.3), R.pick([C[1], C[2], D[0]]), R.range(1, 2.4));
        lights.add(0, -H * 0.2, W * 0.7, D[2], 0.4, 0.3);
      }
      // dust keeps pouring out of the foot while it caves in
      if (t >= CRACK && t < CRACK + FALL && (nextFall -= dt) <= 0) {
        nextFall = 0.04;
        const top = H * (1 - (t - CRACK) / FALL);
        for (const s of [-1, 1]) {
          puff(s * R.range(2, W * 0.5), -R.range(1, 8), s * R.range(40, 150), -R.range(2, 40), R.range(0.7, 1.5), R.range(4.5, 10));
          puff(R.range(-W * 0.45, W * 0.45), -top * R.range(0.3, 0.8), s * R.range(5, 45), -R.range(5, 30), R.range(0.5, 1), R.range(4, 8));
        }
        for (let i = 0; i < 2; i++) cloud(R.range(-W * 0.42, W * 0.42), -R.range(6, 6 + top * 0.35), R.range(-24, 24), -R.range(8, 34), R.range(0.9, 1.7), R.range(8, 13));
      }
      ps.update(dt);
      bits.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      // a ring of dust racing along the floor under the cloud
      const k = (t - CRACK - 0.15) / 0.6;
      if (k > 0 && k < 1) band(p, 0, -1, W * (0.4 + 0.45 * ease.outCubic(k)), 0.14, 2, 0.8 * (1 - k), D);
    },
    draw(p) {
      ps.draw(p, "back");
      bits.draw(p);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
