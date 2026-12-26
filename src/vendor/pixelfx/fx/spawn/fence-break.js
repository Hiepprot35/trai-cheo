// One panel of fence knocked out: a pale crack, splinters that tumble and bounce, a small skid of dust.
import { Particles, Bits, Lights, B, P, Rng, fit, sparkle, TAU, WHITE } from "../../core/index.js";

export const meta = {
  name: "Fence break",
  desc: "A fence panel knocked out: a quick crack of light, splinters and rails tumbling and bouncing, a small puff of dust.",
  tags: ["spawn", "demolish", "fence", "wood", "debris", "one-shot"],
  size: [80, 64],
  origin: [40, 52],
  duration: 1.1,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#4a2a12", "#6b4226", "#8a5a35", "#b88352", "#e0b583", "#fff3d0"],
    dust: ["#8a765c", "#b8a37e", "#d8c9a8"],
    seed: 3,
  },
};

export function create(o) {
  const C = fit(o.palette, 6), D = fit(o.dust, 3), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor }), bits = new Bits({ ground: floor }), lights = new Lights();
  for (let i = 0; i < 9; i++) bits.add({ kind: B.CHUNK, x: R.range(-6, 6), y: -R.range(3, 14), vx: R.range(-75, 75), vy: -R.range(50, 160), a: R.range(0, TAU), va: R.range(-14, 14), s: R.range(1.2, 2.8), ramp: C.slice(1, 5), bounce: 0.3, life: R.range(0.55, 1) });
  for (let i = 0; i < 10; i++) {
    const s = i % 2 ? 1 : -1;
    ps.spawn(P.DUST, s * R.range(1, 6), -R.range(1, 7), s * R.range(15, 70), -R.range(2, 22), R.range(0.35, 0.8), R.pick(D), R.range(2, 4));
  }
  lights.add(0, -8, 14, C[4], 0.35, 0.14);
  let t = 0;
  return {
    update(dt) {
      t += dt;
      ps.update(dt);
      bits.update(dt);
      lights.update(dt);
    },
    draw(p) {
      ps.draw(p, "back");
      bits.draw(p);
      if (t < 0.1) sparkle(p, 0, -9, 5 * (1 - t / 0.1), WHITE, C[5], 0.35);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
