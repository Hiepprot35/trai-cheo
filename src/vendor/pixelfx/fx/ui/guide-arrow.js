import { fit, WHITE } from "../../core/index.js";

export const meta = {
  name: "Guide arrow",
  desc: "A bouncy glowing golden pixel arrow pointing down at a quest or destination target.",
  tags: ["ui", "guide", "arrow", "waypoint", "quest", "loop"],
  size: [36, 42],
  origin: [18, 36],
  duration: 1.2,
  loop: true,
  fps: 24,
  bg: "ground",
  options: { palette: ["#7a4308", "#c97a12", "#ffd23c", "#fff5a8", "#ffffff"], seed: 1 },
};

const ARROW = [
  "....####....",
  "....#oo#....",
  "....#oo#....",
  "....#oo#....",
  ".####oo####.",
  ".#oooooooo#.",
  "..#oooooo#..",
  "...#oooo#...",
  "....#oo#....",
  ".....##.....",
];

export function create(o) {
  const C = fit(o.palette, 5);
  let t = 0;
  return {
    update(dt) {
      t += dt;
    },
    draw(p) {
      // Vòng sáng nhấp nháy ở chân mục tiêu
      const u = (t % 1.2) / 1.2;
      const rx = 3 + 9 * u;
      const ry = rx * 0.48;
      p.ellipse(0, -1, rx, ry, (d) => (d >= 0.7 ? C[2] : 0), (1 - u) * 0.85);

      // Mũi tên pixel vàng nhấp nhô lên xuống
      const bob = Math.round(Math.sin(t * Math.PI * 2 / 1.2) * 3.5);
      const pal = { "#": C[0], o: C[2] };
      p.glow(0, -16 + bob, 11, C[2], 0.45);
      p.sprite(ARROW, pal, -6, -24 + bob);
      p.dot(-1, -18 + bob, WHITE, 0.9);
      p.dot(0, -22 + bob, C[3], 0.9);
    },
  };
}
