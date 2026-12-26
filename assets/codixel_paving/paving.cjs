// node assets/codixel_paving/paving.cjs  -> assets/images/props/ground/pave_*_<mask>.webp (16 ô nối liền) và preview.png
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const K = require('../codixel_log_houses/parts.cjs');
const T = 16, hex = K.hex;
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
const mod = (a, n) => ((a % n) + n) % n;

// dải màu [khe, tối, vừa, sáng]
const RED = ['#7a3418', '#c0631f', '#da7c25', '#f4a640'], GREY = ['#4a4456', '#84828e', '#a2a0a8', '#c4c2c4'];
const SAND = ['#6e503a', '#b08e62', '#c9a97a', '#e2c798'], WOOD = ['#3e2418', '#83532e', '#a26c3c', '#c08c52'];
const WHITE = ['#8a8496', '#c6c2c6', '#dedad6', '#f2eee6'], SLATE = ['#252638', '#434a60', '#55607a', '#6e7b92'];
const BLUE = ['#2c4a66', '#3f7596', '#e8e2d0', '#f6f2e4'];

// một viên gạch: ex, ey là vị trí trong viên w×h; khe 1px, sáng trên-trái, tối dưới-phải
const brick = (ex, ey, w, h, tone) => (ex === 0 || ey === 0 ? 0 : ex === 1 || ey === 1 ? 3 : ex === w - 1 || ey === h - 1 ? 1 : tone);
const vary = (a, b) => (hash(a, b) % 5 === 0 ? 1 : 2);
const running = (x, y, w, h) => { const row = Math.floor(y / h), sx = x + (row & 1) * (w / 2); return brick(mod(sx, w), mod(y, h), w, h, vary(mod(Math.floor(sx / w), T / w), row)); };   // viên bị cắt ở mép ô phải cùng màu với nửa bên kia

// viên tròn/lục giác: chia theo tâm gần nhất, khe là chỗ cách đều hai tâm; jitter 0 = lưới đều
const cells = (x, y, w, h, jitter, ramp) => {
  const row = Math.floor(y / h), near = [];
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const r = row + j, c = Math.floor((x - (r & 1) * (w / 2)) / w) + i;
    // lặp theo chu kỳ 16 (hàng) để ô nào ghép cũng khớp mạch
    const k = hash(mod(c, 2), mod(r, 2));
    const cx = c * w + (r & 1) * (w / 2) + w / 2 + (jitter ? (k % 5) - 2 : 0), cy = r * h + h / 2 + (jitter ? ((k >>> 5) % 3) - 1 : 0);
    near.push([Math.hypot(x + .5 - cx, y + .5 - cy), x + .5 - cx, y + .5 - cy, k]);
  }
  near.sort((a, b) => a[0] - b[0]);
  const [[d, dx, dy, k], [d2]] = near;
  return [ramp, d2 - d < 1.1 ? 0 : d2 - d < 2.6 ? (dx + dy < 0 ? 3 : 1) : k % 5 === 0 ? 1 : 2];
};

// mỗi mẫu: (x, y trong không gian bản đồ) -> [dải, bậc]
const STYLES = [
  ['gach_do', 'Gạch đỏ so le', (x, y) => {
    const v = mod(y, T), row = v < 5 ? 0 : v < 10 ? 1 : 2, h = row === 2 ? 6 : 5, ey = v - row * 5, ex = mod(x + [0, 8, 4][row], T);
    return [RED, ey === 0 || ex === 0 ? 0 : ey === 1 ? 3 : ey === h - 1 ? 1 : ex === 1 ? 3 : 2];
  }],
  ['gach_xuong_ca', 'Gạch xương cá', (x, y) => { const u = mod(x + y, 8), v = mod(x - y, 8), a = (Math.floor((x + y) / 8) + Math.floor((x - y + 800) / 8)) & 1; return [RED, (a ? u : v) === 0 ? 0 : (a ? v : u) === 0 ? 0 : (a ? u : v) === 1 ? 3 : 2]; }],
  ['gach_bat_trang', 'Gạch Bát Tràng', (x, y) => [RED, brick(mod(x, 8), mod(y, 8), 8, 8, vary(x >> 3, y >> 3))]],
  ['da_vuong', 'Đá xám vuông', (x, y) => [GREY, brick(mod(x, 16), mod(y, 16), 16, 16, hash(x >> 1, y >> 1) % 7 === 0 ? 1 : 2)]],
  ['da_cuoi', 'Đá cuội', (x, y) => cells(x, y, 8, 8, 1, GREY)],
  ['da_phien', 'Đá phiến xanh', (x, y) => [SLATE, running(x, y, 16, 8)]],
  ['cam_thach', 'Cẩm thạch trắng', (x, y) => [WHITE, mod(x, 16) === 0 || mod(y, 16) === 0 ? 1 : (x + y * 2 + (hash(x >> 2, y >> 2) % 3)) % 19 === 0 ? 1 : mod(x, 16) === 1 || mod(y, 16) === 1 ? 3 : 2]],
  ['caro', 'Gạch caro', (x, y) => { const d = ((x >> 3) + (y >> 3)) & 1; return [d ? SLATE : WHITE, brick(mod(x, 8), mod(y, 8), 9, 9, 2) || (d ? 1 : 2)]; }],
  ['gach_hoa', 'Gạch hoa men xanh', (x, y) => { const ex = mod(x, 16), ey = mod(y, 16), dx = Math.abs(ex - 7.5), dy = Math.abs(ey - 7.5), r = dx + dy; return [BLUE, ex === 0 || ey === 0 ? 0 : r < 2.5 ? 1 : r < 4.5 ? 3 : r < 6.5 ? 1 : dx > 5 && dy > 5 ? 1 : 2]; }],
  ['van_go', 'Ván gỗ', (x, y) => { const row = y >> 2, sx = x + (hash(row, 7) % 16); return [WOOD, mod(y, 4) === 0 ? 0 : mod(sx, 16) === 0 ? 0 : mod(y, 4) === 1 ? 3 : hash(x >> 1, y) % 9 === 0 ? 1 : 2]; }],
  ['luc_giac', 'Gạch lục giác', (x, y) => cells(x, y, 8, 8, 0, SAND)],
  ['soi_trang', 'Sỏi trắng', (x, y) => { const h = (hash(x >> 1, y >> 1) % 9 + (hash(x, y) % 5 === 0 ? 3 : 0)) % 9; return [WHITE, h === 0 ? 0 : h < 3 ? 1 : h < 7 ? 2 : 3]; }],
];

// vẽ một ô theo mask hàng xóm (1 trên, 2 phải, 4 dưới, 8 trái).
// Cạnh hở: mép thẳng viền đậm, gờ trên bắt sáng, gờ dưới dày 2 px cho ra bề dày lớp gạch.
function tile(b, ox, oy, fn, mask, wx, wy) {
  const up = !(mask & 1), rt = !(mask & 2), dn = !(mask & 4), lf = !(mask & 8);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    if ((x === 0 && lf || x === T - 1 && rt) && (y === 0 && up || y === T - 1 && dn)) continue;   // góc ngoài bo 1 px
    const [ramp, i] = fn(wx + x, wy + y);
    let k = i;
    if ((up && y === 0) || (lf && x === 0) || (rt && x === T - 1) || (dn && y === T - 1)) k = 0;
    else if (dn && y >= T - 3) k = y === T - 3 ? 1 : 0;
    else if (up && y === 1) k = 3;
    b.dot(ox + x, oy + y, hex(ramp[k]));
  }
}

module.exports = { STYLES, tile };

if (require.main === module) {
  // bảng xem trước: mỗi mẫu một mảng 4×3 ô trên nền cỏ, phóng 3 lần
  const COLS = 4, W = 4 * T, H = 3 * T, GAP = 8, S = 3;
  const rows = Math.ceil(STYLES.length / COLS);
  const b = K.canvas(P, COLS * (W + GAP) + GAP, rows * (H + GAP) + GAP);
  const big = K.canvas(P, b.width * S || (COLS * (W + GAP) + GAP) * S, (rows * (H + GAP) + GAP) * S);
  const put = (x, y, c) => { for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) big.dot(x * S + i, y * S + j, c); };
  const W0 = COLS * (W + GAP) + GAP, H0 = rows * (H + GAP) + GAP;
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) put(x, y, hex('#6eb352'));
  const sink = { dot: put };
  STYLES.forEach(([, , fn], k) => {
    const ox = GAP + (k % COLS) * (W + GAP), oy = GAP + Math.floor(k / COLS) * (H + GAP);
    for (let ty = 0; ty < 3; ty++) for (let tx = 0; tx < 4; tx++) tile(sink, ox + tx * T, oy + ty * T, fn, (ty > 0) * 1 | (tx < 3) * 2 | (ty < 2) * 4 | (tx > 0) * 8, 0, 0);
  });
  P.save(big, path.join(__dirname, 'preview.png'));
  const out = path.join(__dirname, '../images/props/ground');
  const files = [];
  for (const [id, , fn] of STYLES) for (let mask = 0; mask < 16; mask++) {
    const c = K.canvas(P, T, T);
    tile(c, 0, 0, fn, mask, 0, 0);
    files.push(path.join(out, `pave_${id}_${mask}.png`));
    P.save(c, files[files.length - 1]);
  }
  require('child_process').execFileSync('python3', [path.join(__dirname, '../../scripts/to_webp.py'), ...files]);
  console.log(STYLES.map((s, i) => `${i + 1}. ${s[1]}`).join(' | '));
}
