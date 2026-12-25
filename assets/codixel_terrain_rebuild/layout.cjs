// Cấu trúc đồi nhiều tầng: lưới cao độ, vách, lối dốc, hồ, nền nhà và collision. Đơn vị là ô 16px.
const W = 148, H = 76, FACE = 3;

const RAMPS = [
  // x = cột trái, rộng 3 ô; y = hàng mép tầng trên. Sông chia Tây | Đông, mỗi bên có lối riêng
  { id: 'dong_bang_tay', x: 40, to: 1, ladder: true }, { id: 'dong_bang_giua', x: 60, to: 1, ladder: true },
  { id: 'dong_bang_dong', x: 82, to: 1, ladder: true }, { id: 'dong_bang_rung', x: 108, to: 1, ladder: true },
  { id: 'pho_tay', x: 48, to: 2, ladder: true }, { id: 'pho_giua', x: 61, to: 2, ladder: true },
  { id: 'pho_dong', x: 82, to: 2, ladder: true }, { id: 'pho_rung', x: 100, to: 2, ladder: true }, { id: 'thac', x: 117, to: 2, ladder: true },
  { id: 'dinh_tay', x: 56, to: 3, ladder: true }, { id: 'dinh_dong', x: 84, to: 3, ladder: true },
  { id: 'xuong_thung_lung', x: 119, to: 1, ladder: true },
];

// sông giữa bản đồ: [y px, tâm x px]. Thẳng đứng ở chỗ thác và cầu
const RIVER = [[40, 1072], [290, 1072], [340, 1088], [400, 1124], [450, 1136], [600, 1136], [660, 1158], [720, 1168], [1216, 1168]];
const RIVER_HALF = 18;
function riverX(y) {
  if (y < RIVER[0][0]) return null;
  let i = 0; while (i < RIVER.length - 2 && y > RIVER[i + 1][0]) i++;
  const [ay, ax] = RIVER[i], [by, bx] = RIVER[i + 1], t = Math.max(0, Math.min(1, (y - ay) / (by - ay)));
  return ax + (bx - ax) * t * t * (3 - 2 * t);
}
// hai cầu gỗ: hàng ô trên cùng, mặt cầu cao 3 ô, rộng 4 ô
const BRIDGES = [{ id: 'cau_pho', row: 46 }, { id: 'cau_cho', row: 62 }];
// đoạn vách quanh sông được giữ phẳng để thác đổ thẳng
const RIVER_COLS = { 3: [64, 69], 2: [68, 73], 1: [70, 75] };

// vùng cao độ: đường mép nam vẽ tay (cột, hàng) -> đồi có mũi nhô, vịnh lõm, không tầng nào giống tầng nào
const PLATEAUS = [
  { level: 1, edge: [[29, 44], [33, 50], [40, 53], [47, 54], [53, 51], [60, 52], [66, 54], [70, 53], [75, 53], [80, 53], [85, 51], [91, 51], [97, 54], [104, 53], [111, 51], [118, 52], [124, 52], [131, 51], [138, 51], [147, 52]] },
  { level: 2, edge: [[34, 24], [38, 30], [45, 33], [52, 32], [58, 27], [64, 29], [68, 32], [73, 32], [77, 32], [82, 35], [88, 33], [95, 29], [101, 31], [108, 30], [113, 24]] },
  { level: 2, edge: [[112, 17], [116, 16], [132, 16], [136, 13], [140, 8]] },
  { level: 3, edge: [[55, 5], [59, 11], [64, 13], [69, 13], [77, 11], [82, 14], [87, 13], [92, 9], [95, 4]] },
];
const HOLLOW = { cx: 129, cy: 33, rx: 12, ry: 7.5 };              // thung lũng trũng xuống tầng 0
const RIDGE = 3;                                                  // số hàng núi đá chắn phía bắc

const POOLS = [
  { id: 'ho_dinh_thac', cx: 126, cy: 11, rx: 4.5, ry: 2.6 },
  { id: 'ho_giua', cx: 126, cy: 22.6, rx: 4.8, ry: 3 },
  { id: 'ho_thung_lung', cx: 126, cy: 32.6, rx: 6.5, ry: 4.1 },
  { id: 'ho_tay', cx: 65, cy: 8, rx: 5, ry: 3 },
  { id: 'ao_ca', cx: 82.5, cy: 23.5, rx: 3.3, ry: 2.2, tidy: true },     // ao cá giữa vườn hoa
];
const CHANNELS = [{ x0: 125, x1: 126, y0: 13, y1: 17 }, { x0: 125, x1: 126, y0: 24, y1: 26 }];         // suối dẫn ra mép thác
// top = null: tự tìm mép vách của tầng fromLevel
const WATERFALLS = [
  { id: 'thac_tren', x: 125, width: 2, top: 17, fromLevel: 2, toLevel: 1 },
  { id: 'thac_duoi', x: 125, width: 2, top: 26, fromLevel: 1, toLevel: 0 },
  { id: 'song_thac_1', x: 66, width: 2, top: null, fromLevel: 3, toLevel: 2 },
  { id: 'song_thac_2', x: 70, width: 2, top: null, fromLevel: 2, toLevel: 1 },
  { id: 'song_thac_3', x: 72, width: 2, top: null, fromLevel: 1, toLevel: 0 },
];

// nền nhà: cx = tâm (ô), base = hàng ngay dưới chân nhà. Chỉ giữ nhà bấm vào được
const SOCKETS = [
  // khu Tây, đồi trên: nhà ở
  ['house_home', 41, 26], ['house_furniture', 52, 27], ['house_pharmacy', 64, 26],
  // khu Tây, phố mua sắm
  ['house_grocery', 34, 43], ['house_market', 45, 43], ['house_flower', 56, 43],
  // khu Đông, phố ăn uống
  ['house_cafe', 88, 43, { sat: true, doorPath: true }], ['house_boba', 107, 43], ['house_row', 100, 27],
];

// lát đá thẳng hàng: quảng trường vườn hoa, phố chợ, lối vào nông trại và nhà ga
const PLAZAS = [
  [77, 20, 88, 27],                                                                   // quanh ao cá
  [75, 63, 77, 65], [78, 62, 85, 67], [86, 64, 117, 65],                              // đầu cầu, sân cây thông, phố chợ
  [116, 62, 125, 63], [124, 59, 126, 68], [124, 69, 134, 69],                         // vào nông trại, lối giữa, ra ga
];
// lối mòn lát đá nối thêm (các điểm thẳng hàng ngang hoặc dọc)
const PAVED = [
  [[83, 27], [83, 32]], [[85, 20], [85, 18]], [[88, 26], [93, 26], [93, 29], [100, 29]],
  [[83, 56], [83, 62]], [[109, 56], [109, 64]],
  // đường sang chợ làng (rộng 2 ô), ra tận mép phải bản đồ
  [[126, 62], [132, 62], [132, 63], [147, 63]], [[126, 63], [131, 63], [131, 64], [147, 64]],
];

const FORESTS = [
  { id: 'rung_dinh_tay', x0: 34, x1: 56, y0: 5, y1: 15 }, { id: 'rung_dinh_dong', x0: 94, x1: 112, y0: 5, y1: 15 },
  { id: 'rung_thieng', x0: 72, x1: 80, y0: 4, y1: 7 },
  { id: 'rung_thac', x0: 114, x1: 147, y0: 5, y1: 25 }, { id: 'rung_thung_lung', x0: 113, x1: 147, y0: 26, y1: 52 },
];
const COAST = 22, RAIL_ROW = 71, START = [78, 63];

const grid = fill => Array.from({ length: H }, () => Array(W).fill(fill));
const inMap = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const vnoise = (x, seed) => {
  const i = Math.floor(x), f = x - i, v = k => { let h = Math.imul(k * 374761393 + seed * 668265263, 1274126177); return ((h ^ (h >>> 15)) >>> 0) % 1000 / 1000; };
  return v(i) + (v(i + 1) - v(i)) * f * f * (3 - 2 * f);
};
const nearFixed = (level, x) => (x >= RIVER_COLS[level]?.[0] && x <= RIVER_COLS[level]?.[1]) || RAMPS.some(r => r.to === level && x >= r.x - 2 && x <= r.x + 4) || (x >= 120 && x <= 131);
function southEdge(p, x) {
  const e = p.edge, ramp = RAMPS.find(r => r.to === p.level && x >= r.x && x <= r.x + 2);
  const at = ramp ? ramp.x + 1 : x;
  let i = 0; while (i < e.length - 2 && at > e[i + 1][0]) i++;
  const [ax, ay] = e[i], [bx, by] = e[i + 1], t = Math.max(0, Math.min(1, (at - ax) / (bx - ax)));
  const jag = nearFixed(p.level, x) ? 0 : (vnoise(at / 3.2, p.level * 7) - .5) * 2.6;
  return Math.min(p.level === 1 ? 54 : H, Math.round(ay + (by - ay) * t + jag));
}
// vách cao thấp khác nhau theo đoạn; phẳng ở lối dốc và chỗ thác
const faceHeight = (level, x) => (nearFixed(level, x) ? FACE : 2 + Math.round(vnoise(x / 6.5, level * 31) * 2.3));

function elevation() {
  let L = grid(0);
  for (const p of PLATEAUS) for (let x = p.edge[0][0]; x <= p.edge[p.edge.length - 1][0]; x++) for (let y = 0; y <= southEdge(p, x); y++) if (inMap(x, y)) L[y][x] = Math.max(L[y][x], p.level);
  // bỏ các mấu rộng dưới 3 ô: co rồi nở lại theo từng tầng
  const open = L.map(r => r.map(() => 0));
  for (let lv = 1; lv <= 3; lv++) {
    const has = (x, y) => L[Math.max(0, Math.min(H - 1, y))][Math.max(0, Math.min(W - 1, x))] >= lv;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let core = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) core = core && has(x + dx, y + dy);
      if (!core) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inMap(x + dx, y + dy)) open[y + dy][x + dx] = Math.max(open[y + dy][x + dx], lv);
    }
  }
  L = open;
  const hollow = grid(false), h = HOLLOW;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = Math.atan2((y - h.cy) / h.ry, (x - h.cx) / h.rx);
    if (Math.hypot((x - h.cx) / h.rx, (y - h.cy) / h.ry) < 1 + Math.sin(a * 3 + 1) * .09 + Math.sin(a * 7) * .06) { L[y][x] = 0; hollow[y][x] = true; }
  }
  return { L, hollow };
}

function build() {
  const { L, hollow } = elevation();
  const type = grid('ground'), face = grid(null);
  // vách: ô phía nam một mép cao hơn
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    for (let k = 1; k <= 4; k++) {
      if (y - k < 0 || L[y - k][x] <= L[y][x]) continue;
      const fh = faceHeight(L[y - k][x], x);
      if (k <= fh) { face[y][x] = { row: k - 1, up: L[y - k][x], h: fh }; type[y][x] = 'face'; }
      break;
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < COAST; x++) { type[y][x] = 'water'; face[y][x] = null; L[y][x] = 0; }
  const pools = grid(false);
  for (const p of POOLS) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (((x - p.cx) / p.rx) ** 2 + ((y - p.cy) / p.ry) ** 2 <= 1 && type[y][x] === 'ground') { type[y][x] = 'water'; pools[y][x] = true; }
  }
  for (const c of CHANNELS) for (let y = c.y0; y <= c.y1; y++) for (let x = c.x0; x <= c.x1; x++) if (type[y][x] === 'ground') { type[y][x] = 'water'; pools[y][x] = true; }
  // sông: ô nền có tâm nằm trong lòng sông
  for (let y = 0; y < H; y++) {
    const cx = riverX(y * 16 + 8);
    if (cx == null) continue;
    for (let x = 0; x < W; x++) if (Math.abs(x * 16 + 8 - cx) <= RIVER_HALF + 2 && type[y][x] === 'ground') { type[y][x] = 'water'; pools[y][x] = true; }
  }
  // cầu: 3 hàng ô đi được bắc ngang sông
  const bridges = BRIDGES.map(b => {
    const col = Math.round(riverX((b.row + 1.5) * 16) / 16) - 2;
    for (let y = b.row; y < b.row + 3; y++) for (let x = col; x < col + 4; x++) type[y][x] = 'bridge';
    return { ...b, col, x0: col * 16, x1: (col + 4) * 16, y0: b.row * 16, y1: (b.row + 3) * 16 };
  });
  // lối dốc: thay 3 hàng vách (và mép trên) bằng bậc đi được
  const ramps = RAMPS.map(r => {
    let top = -1;
    for (let y = 0; y < H - FACE; y++) if (face[y][r.x + 1] && face[y][r.x + 1].row === 0 && face[y][r.x + 1].up === r.to) { top = y; break; }
    if (top < 0) throw new Error('không thấy vách cho lối ' + r.id);
    for (let y = top - 1; y < top + FACE; y++) for (let x = r.x; x < r.x + 3; x++) { type[y][x] = 'ramp'; face[y][x] = null; }
    return { ...r, y: top - 1, w: 3, h: FACE + 1, from: L[top + FACE][r.x + 1] };
  });

  // đi được: nền/dốc, trừ ô nền sát một nền khác tầng (mép vực hai bên và phía sau)
  const walk = grid(false);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (type[y][x] === 'bridge') { walk[y][x] = true; continue; }
    if (type[y][x] === 'ramp') { walk[y][x] = ramps.some(r => y >= r.y && y < r.y + r.h && (x === r.x + 1 || (y === r.y && x >= r.x && x < r.x + 3))); continue; }
    if (type[y][x] !== 'ground' || y === RAIL_ROW) { walk[y][x] = type[y][x] === 'ground'; continue; }
    if (y < RIDGE) continue;
    walk[y][x] = ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inMap(x + dx, y + dy) && type[y + dy][x + dx] === 'ground' && L[y + dy][x + dx] > L[y][x]);
  }

  // socket thác phải trùng đúng hàng đầu của vách
  const falls = WATERFALLS.map(w => {
    if (w.top != null) return w;
    const top = face.findIndex(r => r[w.x]?.row === 0 && r[w.x].up === w.fromLevel);
    return { ...w, top };
  });
  for (const w of falls) for (let x = w.x; x < w.x + w.width; x++) if (face[w.top][x]?.row !== 0) throw new Error(`thác ${w.id} không khớp mép vách tại cột ${x}`);
  // cửa hang ở chân vách tầng 1 khu Tây
  const caveCol = 34, caveTop = face.findIndex(r => r[caveCol]?.row === 0 && r[caveCol].up === 1);
  const cave = { x: caveCol * 16 + 8, y: (caveTop + face[caveTop][caveCol].h) * 16 };
  const { LOG_HOUSES } = readHouses();
  const taken = [];
  const sockets = SOCKETS.map(([name, wantX, wantY, opt = {}], i) => {
    const h = LOG_HOUSES[name], w = Math.ceil(h.bodyW / 16), level = L[wantY - 1][wantX];
    const fits = (cx, base) => {
      const x0 = cx - (w >> 1);
      for (let y = base - 3; y <= base; y++) for (let x = x0 - 1; x <= x0 + w; x++) if (type[y]?.[x] !== 'ground' || L[y][x] !== level) return false;
      return !taken.some(t => Math.abs(t.cx - cx) < (t.w + w) / 2 + (opt.sat || t.sat ? 0 : 1.5) && Math.abs(t.base - base) < 5);   // sat: cho phép đứng sát nhà bên
    };
    let spot = null;
    for (let d = 0; d < 9 && !spot; d++) for (let dy = -d; dy <= d && !spot; dy++) for (let dx = -d; dx <= d; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === d && fits(wantX + dx, wantY + dy)) { spot = [wantX + dx, wantY + dy]; break; }
    if (!spot) throw new Error(`không có chỗ cho ${name} gần (${wantX},${wantY}) tầng ${level}`);
    const [cx, base] = spot, x0 = cx - (w >> 1), y0 = base - 3;
    taken.push({ cx, base, w, sat: opt.sat });
    for (let y = y0; y < base; y++) for (let x = x0; x < x0 + w; x++) walk[y][x] = false;
    const dx = h.door ? Math.round(h.door.x + h.door.w / 2 - h.fw / 2) : 0;
    return { id: `${name}_${i}`, sprite: name, level, anchor: { x: cx * 16 + 8, y: base * 16 }, door: h.door ? { x: cx * 16 + 8 + dx, y: base * 16 + 8 } : null, footprint: { x: x0, y: y0, w, h: 3 }, body: { w: h.bodyW, h: h.bodyH }, pathX: opt.doorPath ? cx * 16 + 8 + dx : cx * 16 + 8 };
  });
  return { W, H, L, type, face, walk, hollow, pools, plazas: PLAZAS, ramps, sockets, pooldefs: POOLS, forests: FORESTS, waterfalls: falls, channels: CHANNELS, bridges, cave, riverHalf: RIVER_HALF, RIDGE, COAST, RAIL_ROW, START };
}

function readHouses() {
  const src = require('fs').readFileSync(require('path').join(__dirname, '../../src/maps/logHousesData.js'), 'utf8');
  return { LOG_HOUSES: Function(src.replace('export const LOG_HOUSES =', 'return'))() };
}

// loang từ START; trả về mảng ô cha để dựng đường đi
function flood(m, blockedRamps = false, cost = null) {
  const prev = grid(null), dist = grid(Infinity), [sx, sy] = m.START, q = [[0, sx, sy]];
  dist[sy][sx] = 0;
  while (q.length) {
    let bi = 0; for (let i = 1; i < q.length; i++) if (q[i][0] < q[bi][0]) bi = i;
    const [d, x, y] = q.splice(bi, 1)[0];
    if (d > dist[y][x]) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + dx, b = y + dy;
      if (!inMap(a, b) || !m.walk[b][a] || (blockedRamps && m.type[b][a] === 'ramp')) continue;
      const nd = d + (cost ? cost(a, b) : 1);
      if (nd < dist[b][a]) { dist[b][a] = nd; prev[b][a] = [x, y]; q.push([nd, a, b]); }
    }
  }
  return { prev, dist };
}

// đường mòn: gộp các lối ngắn nhất từ đồng bằng tới từng cửa nhà và đỉnh mỗi dốc
function trails(m) {
  const path = grid(false), lines = [];
  const goals = [...m.bridges.flatMap(b => [[b.col - 2, b.row + 1], [b.col + 5, b.row + 1]]), ...m.sockets.map(s => [s.pathX >> 4, s.anchor.y >> 4]), [138, 33], [121, 13]];
  for (const [gx, gy] of goals) {
    const { prev } = flood(m, false, (x, y) => (path[y][x] ? 1 : 3 + vnoise(x / 3.7 + Math.floor(y / 4) * 11.3, 5) * 4) + (m.walk[y + 1]?.[x] && m.walk[y - 1]?.[x] ? 0 : 1.5));
    let c = [gx, gy];
    const line = [];
    while (c) { const [x, y] = c; line.push(c); if (path[y][x]) break; c = prev[y][x]; }
    for (const [x, y] of line) path[y][x] = true;
    if (line.length > 1) lines.push(line);
  }
  const free = (x, y) => m.walk[y]?.[x] && m.type[y][x] === 'ground';
  for (const pts of PAVED) {
    const line = [pts[0]];
    for (let i = 1; i < pts.length; i++) for (let [x, y] = line[line.length - 1]; x !== pts[i][0] || y !== pts[i][1];) { x += Math.sign(pts[i][0] - x); y += Math.sign(pts[i][1] - y); line.push([x, y]); }
    for (const [x, y] of line) if (free(x, y)) path[y][x] = true;
    lines.push(line);
  }
  for (const [x0, y0, x1, y1] of m.plazas) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (free(x, y)) path[y][x] = true;
  return { path, lines };
}

function treeSockets(m, path) {
  const r = rng(97), out = [];
  const nearBusy = (x, y) => {
    for (let dy = -2; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const a = x + dx, b = y + dy;
      if (!inMap(a, b)) continue;
      if (path[b][a] || m.type[b][a] !== 'ground' || m.L[b][a] !== m.L[y][x]) return true;
    }
    if (m.ramps.some(q => x >= q.x - 2 && x < q.x + q.w + 2 && y >= q.y - 2 && y < q.y + q.h + 4)) return true;   // không che thang
    return m.sockets.some(s => x >= s.footprint.x - 2 && x < s.footprint.x + s.footprint.w + 2 && y >= s.footprint.y - 8 && y < s.footprint.y + 6);
  };
  const noise2 = (x, y, seed) => {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, v = (a, b) => { const h = Math.imul(a * 374761393 + b * 668265263 + seed * 1442695041, 1274126177); return ((h ^ (h >>> 15)) >>> 0) % 1000 / 1000; };
    const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy);
    return (v(i, j) * (1 - u) + v(i + 1, j) * u) * (1 - w) + (v(i, j + 1) * (1 - u) + v(i + 1, j + 1) * u) * w;
  };
  const near = (x, y, d) => out.some(t => Math.hypot(t.x - x, (t.y - y) * 1.35) < d);
  for (const f of m.forests) {
    const area = (f.x1 - f.x0 + 1) * (f.y1 - f.y0 + 1);
    for (let k = 0; k < area * 5; k++) {
      const px = Math.round((f.x0 + r() * (f.x1 - f.x0 + 1)) * 16), py = Math.round((f.y0 + r() * (f.y1 - f.y0 + 1)) * 16);
      const a = px >> 4, y = py >> 4;
      if (!inMap(a, y) || y < 1 || nearBusy(a, y)) continue;
      const d = noise2(px / 78, py / 62, 3), pine = noise2(px / 120, py / 100, 9) > .55;
      if (d < .34) {                                                          // khoảng trống: chỉ có bụi thấp
        if (r() < .12 && !near(px, py, 34)) out.push({ x: px, y: py, forest: f.id, idx: 4 + (r() < .5 ? 1 : 0), level: m.L[y][a] });
        continue;
      }
      if (near(px, py, d > .6 ? 21 : 33)) continue;
      const big = r() < (d > .55 ? .7 : .3);
      out.push({ x: px, y: py, forest: f.id, idx: pine ? (big ? 3 : 1) : (big ? 2 : 0), level: m.L[y][a] });
    }
  }
  return out.sort((a, b) => a.y - b.y);
}

module.exports = { riverX, build, flood, trails, treeSockets, W, H, FACE, grid, inMap, rng };
