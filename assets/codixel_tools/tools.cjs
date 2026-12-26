// 9 icon thanh công cụ 24x24. node tools.cjs -> preview.png (bản xem trước)
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const N = 24;

/* ---------- ramp: [viền, tối, giữa, sáng, ánh] ---------- */
const M = {
  wood: ['#3d1f16', '#7a4426', '#a8663a', '#cd9154', '#eebd7c'],
  steel: ['#2a2b44', '#6c7494', '#9aa5bd', '#c9d3e0', '#ffffff'],
  red: ['#48121f', '#96283a', '#d2453f', '#ee7658', '#ffc3a0'],
  gold: ['#4f2a12', '#b06d22', '#e8a92f', '#f9d457', '#fff6bc'],
  teal: ['#14293f', '#2b6c82', '#3f9aa6', '#6cc7c0', '#c8f4e6'],
  water: ['#1d3a6e', '#3a74c4', '#58a6e6', '#98d4f6', '#ffffff'],
  skin: ['#5a2a22', '#d6906a', '#f4bd91', '#fddab2', '#fff0d8'],
  sack: ['#452a1e', '#a9804e', '#d3ad72', '#ead09a', '#fbeec4'],
  leaf: ['#123a2a', '#2f7a3a', '#55a83f', '#93d253', '#dcf593'],
  leather: ['#35170f', '#7c4024', '#ad5f30', '#d2854a', '#f0b274'],
};

const col = h => P.col([1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));

/* ---------- hình ---------- */
const disc = (cx, cy, r) => (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
const oval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const cap = (ax, ay, bx, by, r) => (x, y) => { const dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return (x - ax - dx * u) ** 2 + (y - ay - dy * u) ** 2 <= r * r; };
const poly = pts => (x, y) => { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) inside = !inside; } return inside; };
const any = (...fs) => (x, y) => fs.some(f => f(x, y));
const minus = (f, g) => (x, y) => f(x, y) && !g(x, y);

function icon(draw) {
  const grid = new Array(N * N).fill(null);   // [vật liệu, sắc độ, số bộ phận]
  let part = 0;
  const at = (x, y) => (x >= 0 && y >= 0 && x < N && y < N ? grid[y * N + x] : null);
  const api = {
    // bộ phận đặc: mép trên-trái đón sáng, mép dưới-phải khuất
    add(m, f, flat = null) {
      part++;
      const inside = [];
      for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (f(x + 0.5, y + 0.5)) inside.push([x, y]);
      const has = new Set(inside.map(([x, y]) => y * N + x));
      for (const [x, y] of inside) {
        const lit = !has.has((y - 1) * N + x) || !has.has(y * N + x - 1), dim = !has.has((y + 1) * N + x) || !has.has(y * N + x + 1);
        grid[y * N + x] = [m, flat !== null ? flat : dim ? 1 : lit ? 3 : 2, part];
      }
    },
    dot(m, t, list) { for (const [x, y] of list) if (x >= 0 && y >= 0 && x < N && y < N) grid[y * N + x] = [m, t, part]; },
  };
  draw(api);
  const buf = new P.Buf(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = at(x, y);
    if (c) { buf.pset(x, y, col(M[c[0]][c[1]])); continue; }
    const near = [at(x, y + 1), at(x - 1, y), at(x + 1, y), at(x, y - 1)].find(Boolean);
    if (near) buf.pset(x, y, col(M[near[0]][0]));
  }
  return buf;
}
// cán gỗ chéo từ góc dưới trái lên
const handle = (g, x1, y1) => { g.add('wood', cap(3.6, 20.4, x1, y1, 1.55)); g.dot('red', 2, [[4, 18], [5, 19]]); g.dot('red', 1, [[5, 18], [4, 17]]); };

const TOOLS = {
  hand: icon(g => {
    g.add('skin', any(cap(8, 6.5, 8.5, 13, 1.6), cap(11.8, 4.5, 11.8, 12, 1.6), cap(15.6, 5.5, 15.2, 12, 1.6), cap(18.8, 9, 17.6, 14, 1.5), cap(4.6, 12.5, 8.5, 16, 1.7), poly([[7, 11], [19, 11], [18.5, 18], [15, 20.5], [10, 20.5], [7, 17]])));
    g.dot('skin', 1, [[10, 7], [10, 8], [10, 9], [10, 10], [13, 7], [13, 8], [13, 9], [13, 10], [17, 10], [17, 11]]);
    g.add('red', any(disc(11.4, 14.6, 1.8), disc(14.6, 14.6, 1.8), poly([[9.6, 15], [16.4, 15], [13, 19]])));
    g.dot('red', 4, [[11, 14]]);
    g.add('teal', poly([[9, 20.5], [16.5, 20.5], [16.5, 23], [9, 23]]));
  }),
  hoe: icon(g => {
    handle(g, 15.5, 8.5);
    // cổ mảnh uốn qua đầu cán rồi bẻ xuống, lưỡi loe dần ra một miệng phẳng rộng
    g.add('steel', any(cap(15.5, 6.5, 18.5, 6.5, 1.3), cap(18.5, 6.5, 19.5, 11.5, 1.3)));
    g.add('steel', poly([[18, 11], [21, 11], [23, 17], [23, 21], [13, 21], [13, 19], [17, 14.5]]));
    g.dot('steel', 4, [[13, 19], [14, 19], [15, 19], [16, 19], [17, 19], [18, 19], [19, 19], [20, 19], [21, 19], [22, 19]]);   // miệng mài sáng
    g.dot('steel', 1, [[15, 17], [16, 17], [17, 17], [18, 17], [19, 17], [20, 17], [21, 17], [22, 17]]);                       // gờ vát
    g.add('wood', disc(15.6, 7.6, 2.2));                                              // bầu gỗ đỡ cổ cuốc
    g.add('gold', cap(13.6, 8.6, 15.6, 10.6, 1.1));                                   // đai ôm cán
  }),
  axe: icon(g => {
    handle(g, 18, 5);
    g.add('steel', poly([[12, 6], [15, 3], [13, 1.5], [6, 3.5], [3.5, 9], [5, 13.5], [9, 12], [11.5, 11], [15, 10]]));
    g.dot('steel', 4, [[5, 5], [4, 6], [4, 7], [4, 8], [4, 9], [5, 10], [5, 11], [6, 4], [7, 3]]);
    g.dot('steel', 1, [[7, 6], [6, 8], [7, 10]]);
    g.add('red', poly([[12.5, 5.5], [15.5, 8.5], [13, 11], [10, 8]]));
    g.add('wood', disc(18.6, 4.6, 1.8));
  }),
  can: icon(g => {
    g.add('teal', minus(oval(8.5, 10, 6, 6), oval(8.5, 10.5, 3.8, 3.8)));           // quai
    g.add('teal', cap(12, 18, 19.5, 8.5, 1.5));                                       // vòi dài
    g.add('teal', poly([[2, 11], [14, 11], [13.5, 22], [2.5, 22]]));                   // thân
    g.add('gold', poly([[16.5, 6], [19, 3.5], [23, 8.5], [20.5, 10.5]]));             // gương sen
    g.add('gold', poly([[2, 11], [14, 11], [14, 13], [2, 13]]));
    g.add('gold', poly([[2.5, 19], [13.6, 19], [13.6, 21], [2.5, 21]]));
    g.dot('teal', 4, [[4, 14], [4, 15], [4, 16]]);
    g.dot('water', 3, [[22, 13], [22, 14], [19, 15], [19, 16], [21, 18], [21, 19]]);
    g.dot('water', 2, [[22, 15], [19, 17], [21, 20]]);
  }),
  seed: icon(g => {
    g.add('sack', poly([[7, 8], [17, 8], [21, 16], [20, 21], [16, 22.5], [8, 22.5], [4, 21], [3, 16]]));
    g.add('sack', poly([[6, 4], [9.5, 6], [12, 4], [14.5, 6], [18, 4], [16, 9], [8, 9]]));
    g.add('red', poly([[7.5, 8], [16.5, 8], [16.5, 10], [7.5, 10]]));
    g.add('leaf', any(oval(9, 14, 3.2, 2.2), oval(15, 13.6, 3.2, 2.2), cap(12, 15, 12, 19, 0.9)));
    g.dot('leaf', 4, [[8, 13], [15, 12]]);
    g.dot('gold', 2, [[7, 20], [9, 21], [16, 20], [14, 21]]);
    g.dot('gold', 4, [[6, 19], [15, 19]]);
  }),
  ball: icon(g => {
    const b = disc(12, 12, 9);
    g.add('red', b);
    g.add('sack', (x, y) => b(x, y) && Math.abs(y - (15 - (x - 12) ** 2 / 22 - (x - 12) * 0.25)) < 1.6, 3);
    g.dot('red', 4, [[7, 7], [8, 6], [9, 6], [7, 8]]);
    g.dot('red', 3, [[10, 6], [8, 7], [6, 9], [6, 10], [9, 7]]);
    g.dot('red', 1, [[17, 18], [16, 19], [18, 16], [19, 14], [15, 19], [18, 17]]);
  }),
  call: icon(g => {
    g.add('wood', minus(disc(12, 4, 3), disc(12, 4, 1.2)));
    g.add('gold', any(oval(12, 10.5, 6, 5), poly([[6, 10], [18, 10], [19, 17], [5, 17]])));
    g.add('gold', poly([[3, 16.5], [21, 16.5], [21, 19], [3, 19]]));
    g.add('wood', disc(12, 21, 2.1));
    g.add('red', poly([[6.5, 13], [17.5, 13], [17.8, 14.6], [6.2, 14.6]]));
    g.dot('gold', 4, [[8, 9], [8, 10], [9, 7], [10, 7], [8, 11]]);
  }),
  demolish: icon(g => {
    handle(g, 15, 9);
    // đầu búa tạ nằm chéo, vuông góc với cán
    g.add('steel', poly([[11.5, 2.5], [21.5, 12.5], [18, 16], [8, 6]]));
    g.add('gold', poly([[14.6, 5.6], [18.4, 9.4], [15, 12.8], [11.2, 9]]));
    g.dot('steel', 4, [[9, 5], [10, 4], [11, 3], [12, 4], [10, 5]]);
    g.dot('steel', 1, [[18, 13], [19, 12], [20, 12], [17, 14]]);
  }),
  bag: icon(g => {
    g.add('leather', minus(oval(12, 7, 5, 5), oval(12, 7.5, 2.8, 3)));
    g.add('leather', any(poly([[5, 9], [19, 9], [21, 13], [21, 20], [18.5, 22.5], [5.5, 22.5], [3, 20], [3, 13]])));
    g.add('wood', poly([[5, 8], [19, 8], [20.5, 14], [15, 16], [9, 16], [3.5, 14]]));
    g.add('gold', poly([[10.5, 13.5], [13.5, 13.5], [13.5, 18], [10.5, 18]]));
    g.dot('gold', 0, [[11, 16], [12, 16]]);
    g.dot('leather', 1, [[6, 18], [7, 18], [6, 19], [7, 19], [16, 18], [17, 18], [16, 19], [17, 19]]);
    g.dot('leather', 4, [[6, 17], [16, 17]]);
  }),
};
const ORDER = ['hand', 'hoe', 'can', 'seed', 'axe', 'ball', 'call', 'demolish', 'bag'];
module.exports = { TOOLS, ORDER, N };

if (require.main === module) {
  // trên: phóng to; dưới: đúng cỡ trên thanh công cụ (ô 48x52) phóng 2 lần
  const big = P.sheet(ORDER.map(id => ({ buf: TOOLS[id], label: id.toUpperCase() })), { cols: 9, scale: 8 });
  const bar = new P.Buf(ORDER.length * 52 + 8, 62); bar.clear(col('#a06c42'));
  ORDER.forEach((id, i) => {
    const x = 6 + i * 52, on = i === 0;
    bar.rect(x, 5, 48, 52, col(on ? '#3b82c4' : '#4a2a12'));
    bar.rect(x + 2, 7, 44, 48, col(on ? '#fff6d6' : '#f0c58c'));
    TOOLS[id].px.forEach((v, k) => { if (v >>> 24) bar.pset(x + 12 + (k % N), 16 + ((k / N) | 0), v); });
  });
  const small = bar.scaled(2), out = new P.Buf(Math.max(big.w, small.w), big.h + small.h + 12);
  out.clear([22, 22, 28]);
  for (const [b, dy] of [[big, 0], [small, big.h + 12]]) b.px.forEach((v, k) => { if (v >>> 24) out.pset(k % b.w, dy + ((k / b.w) | 0), v); });
  P.save(out, path.join(__dirname, 'preview.png'));
  console.log('preview.png', out.w, out.h);
}
