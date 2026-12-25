import { fit, rng, clamp, TAU } from "../../core/index.js";

export const meta = {
  name: "Bush rustle",
  desc: "Something pushes into a bush: a handful of leaves kick out of the crown, flip over showing their pale backs, flutter down and settle.",
  tags: ["nature", "leaves", "bush", "rustle", "game"],
  size: [64, 52],
  origin: [32, 40],
  duration: 0.9,
  loop: false,
  fps: 20,
  bg: "ground",
  options: { palette: ["#17382a", "#2f6a32", "#56a03c", "#a4d654", "#eefa9c"], count: 11, ticks: true, seed: 5 },
};

// mỗi dáng lá là danh sách [dx, dy, bậc màu]: ngửa phải, ngửa trái, nghiêng mỏng, lật lưng
const FLAT_R = [[0, -1, 3], [1, -1, 3], [2, -1, 0], [-1, 0, 2], [0, 0, 4], [1, 0, 2], [2, 0, 0], [-2, 1, 0], [-1, 1, 1], [0, 1, 0], [1, 1, 0]];
const FLAT_L = FLAT_R.map(([x, y, c]) => [-x, y, c]);
const EDGE = [[0, -2, 3], [0, -1, 4], [1, -1, 0], [0, 0, 3], [1, 0, 0], [0, 1, 1], [0, 2, 0]];
const BACK = [[-1, -1, 4], [0, -1, 4], [-2, 0, 3], [-1, 0, 3], [0, 0, 4], [1, 0, 3], [2, 0, 0], [-1, 1, 0], [0, 1, 1], [1, 1, 0]];
const SHAPES = [FLAT_R, EDGE, FLAT_L, BACK];

export function draw(p, t, o) {
  const C = fit(o.palette, 5), D = meta.duration;
  // vệt rung hai bên tán, chỉ trong 0.15 giây đầu
  if (o.ticks && t < 0.15) {
    const k = t / 0.15;
    for (const side of [-1, 1]) {
      const x = side * (15 + Math.round(k * 4));
      for (let i = 0; i < 3; i++) {
        const y = -17 + i * 6;
        p.px(x, y, C[4]);
        if (k < 0.6) p.px(x - side, y - 1, C[3]);
      }
    }
  }
  for (let i = 0; i < o.count; i++) {
    const r = rng(o.seed, i);
    const side = i % 2 ? 1 : -1;
    const x0 = side * r.range(2, 10), y0 = r.range(-19, -9);
    const vx = side * r.range(24, 64), vy = r.range(-92, -40);
    const life = r.range(0.55, D - 0.03), floor = r.range(-3, 5);
    const spin = r.range(7, 13), ph = r.range(0, TAU), sway = r.range(1.5, 3.5);
    if (t >= life) continue;
    // bay lên nhanh rồi rơi chậm như lá: cản ngang và dọc mạnh, vận tốc rơi tới hạn thấp
    const drag = 5, fall = 34, f = (1 - Math.exp(-drag * t)) / drag;
    let x = x0 + vx * f + Math.sin(t * spin * 0.8 + ph) * sway * clamp(t * 4);
    let y = y0 + fall * t + (vy - fall) * f;
    const landed = y >= floor;
    if (landed) y = floor;
    const k = t / life;
    const shape = landed ? (side < 0 ? FLAT_L : FLAT_R) : SHAPES[Math.floor(t * spin + ph) & 3];
    // cuối đời lá thu nhỏ dần còn một chấm, không mờ nửa trong suốt
    if (k > 0.9) p.px(x, y, C[1]);
    else if (k > 0.78) { p.px(x, y, C[2]); p.px(x + 1, y, C[1]); }
    else for (const [dx, dy, c] of shape) p.px(Math.round(x) + dx, Math.round(y) + dy, C[c]);
  }
}
