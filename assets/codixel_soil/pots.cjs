// Đất trong nhà kính: chậu đất nung thấy rõ miệng đầy đất, luống gỗ đánh hai hàng, ụn đất nhỏ ôm gốc cây.
// node pots.cjs TMP : TMP có Plants.png. Ra TMP/pots_1x.png và TMP/pots_big.png (trái: trong game, phải: mới).
const fs = require('fs'), path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const rgb = h => P.rgb(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const CLAY = { o: '#4e2a32', c: '#80402f', m: '#a85c3c', h: '#c67a4c', H: '#de9c66' };
const DIRT = ['#3a262a', '#4c3430', '#614437', '#775642', '#8e6b50', '#a88060'].map(rgb);
const art = (rows, pal) => { const b = new P.Buf(rows[0].length, rows.length); rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') b.pset(x, y, pal[ch]); })); return b; };

// chậu 16×14, miệng elip đầy đất; hàng 4 là mặt đất nơi cây mọc lên
const POT = art([
  '....oooooooo....',
  '..ooHHHHHHHHoo..',
  '.oHHDDDDDDDDhho.',
  'oHhDdssssssdDhco',
  'oHhdsSLsssSsshco',
  'oHhhssssLSsshhco',
  'ommhhddddddhhcco',
  '.ommHHHhhhhmcco.',
  '..oooooooooooo..',
  '..oHhhmmmmmcco..',
  '..oHhmmmmmmcco..',
  '...oHhmmmmcco...',
  '...oHhmmmccco...',
  '....oooooooo....',
], { ...Object.fromEntries(Object.entries(CLAY).map(([k, v]) => [k, rgb(v)])), D: DIRT[0], d: DIRT[1], s: DIRT[2], S: DIRT[3], L: DIRT[4] });

// ụn đất đội lên quanh gốc, vẽ đè 2px chân thân
const HEAP = {
  s: art(['..LS...', '.LSSsd.', 'ssdddds'], { L: DIRT[5], S: DIRT[4], s: DIRT[3], d: DIRT[1] }),
  m: art(['...LLS...', '.LSSSssd.', 'sssdddddd'], { L: DIRT[5], S: DIRT[4], s: DIRT[3], d: DIRT[1] }),
};

// lòng luống gỗ (4..w-4 × 4..28): hai hàng đánh luống, mép lượn, cục đất; gốc cây đứng ở y = 14 và 25
function bedSoil(w) {
  const b = new P.Buf(w - 8, 24), rn = P.rng(11);
  for (let x = 0; x < b.w; x++) {
    const wave = Math.round(Math.sin(x * 0.42) * 0.7 + Math.sin(x * 0.17 + 2) * 0.6);
    for (let y = 0; y < 24; y++) {
      const r = y % 12, end = Math.min(x, b.w - 1 - x);                 // đầu luống bo tròn
      const yy = r + (r > 1 && r < 10 ? wave : 0);
      let k = yy < 1 ? 0 : yy < 2 ? 1 : yy < 3 ? 3 : yy < 6 ? 3 : yy < 8 ? 2 : yy < 10 ? 1 : 0;
      if (end < 3 && (r < 3 - end || r > 8 + end)) k = 0;
      else if (end === 0) k = Math.min(k, 1);
      if (y < 2) k = 0;                                                  // bóng thành sau
      b.pset(x, y, DIRT[k]);
    }
  }
  for (let i = 0; i < Math.round(b.w / 3.4); i++) {
    const x = 2 + (rn() * (b.w - 6) | 0), y = (rn() < 0.5 ? 0 : 12) + 3 + (rn() * 5 | 0);
    b.pset(x, y, DIRT[4]); b.pset(x + 1, y, DIRT[4]); b.pset(x + 2, y, DIRT[3]); b.pset(x, y + 1, DIRT[1]); b.pset(x + 1, y + 1, DIRT[1]); b.pset(x + 2, y + 1, DIRT[1]);
  }
  return b;
}

module.exports = { P, POT, HEAP, bedSoil };
if (require.main !== module) return;

const tmp = process.argv[2], root = path.join(__dirname, '..', '..');
const sheet = P.load(path.join(tmp, 'Plants.png'));
const src = fs.readFileSync(path.join(root, 'src/systems/farm/garden/seeds.js'), 'utf8');
const RECTS = Object.fromEntries([...src.matchAll(/kind: '(\w+)'.*?plantRects: (\[\[.*?\]\])/gs)].map(m => [m[1], JSON.parse(m[2])]));
const SHEET_SOIL = ['#854738', '#6c3833'].map(rgb);
const over = (dst, s, x, y) => { for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.px[j * s.w + i]; if ((c >>> 24) > 127) dst.pset(x + i, y + j, c); } };
const exp = n => P.load(path.join(root, `assets/codixel_greenhouse/export/${n}.png`));

// cây như plantCanvas (24×28, đã xoá mảng đất đỏ); box = giữ đáy khung cũ như trong game
function crop(kind, st) {
  const [x, y, w, h] = RECTS[kind][st];
  const raw = P.crop(sheet, x, y, w, h), bb = P.bounds(raw);
  let im = P.crop(raw, bb.x, bb.y, bb.w, bb.h);
  for (let i = 0; i < im.px.length; i++) if (SHEET_SOIL.includes(im.px[i])) im.px[i] = 0;
  const k = Math.min(1, 23 / im.w, 27 / im.h);
  if (k < 1) im = P.resize(im, Math.round(im.w * k), Math.round(im.h * k), { mode: true });
  return im;
}
const oldPlant = (dst, kind, st, cx, bottom) => { const im = crop(kind, st); over(dst, im, Math.round(cx - im.w / 2), bottom - 1 - im.h); };
// cây mới: chân thân đặt đúng vào (cx, gy) rồi đắp ụn đất
function sprout(dst, kind, st, cx, gy, heap = HEAP.s) {
  const im = crop(kind, st), bb = P.bounds(im), foot = bb.y + bb.h - 1;
  let lo = im.w, hi = 0;
  for (let j = Math.max(0, foot - 2); j <= foot; j++) for (let i = 0; i < im.w; i++) if (im.px[j * im.w + i] >>> 24) { lo = Math.min(lo, i); hi = Math.max(hi, i); }
  const mid = Math.round((lo + hi) / 2);
  over(dst, im, cx - mid, gy - foot);
  over(dst, heap, cx - (heap.w >> 1), gy - 1);
}

const CROPS = [['radish', 2], ['chili', 2], ['wheat', 1], ['radish', 0]];
function scene(isNew) {
  const b = new P.Buf(128, 150), oldPot = exp('gh_pot_soil');
  const tile = exp('gh_floor_brick');
  for (let y = 0; y < b.h; y += tile.h) for (let x = 0; x < b.w; x += tile.w) over(b, tile, x, y);
  // bốn chậu: ba chậu có cây, một chậu trống
  [18, 48, 78, 108].forEach((cx, i) => {
    const bottom = 36, c = i < 3 ? CROPS[i] : null;
    if (isNew) { over(b, POT, cx - 8, bottom - 13); if (c) sprout(b, c[0], c[1], cx, bottom - 13 + 4); }
    else { over(b, oldPot, cx - 7, bottom - 13); if (c) oldPlant(b, c[0], c[1], cx, bottom - 7); }
  });
  const bedAt = (name, x, y, w, list) => {
    const im = exp(name); over(b, im, x, y);
    if (isNew) over(b, bedSoil(w), x + 4, y + 4);
    for (const [row, col, kind, st] of list) {
      const cx = x + w / 2 + col;
      if (isNew) sprout(b, kind, st, cx, y + [14, 25][row], HEAP.m);
      else oldPlant(b, kind, st, cx, y + [17, 30][row]);
    }
  };
  bedAt('gh_bed_small', 8, 56, 48, [[0, -11, 'onion', 2], [0, 11, 'onion', 1], [1, -11, 'radish', 0], [1, 11, 'chili', 2]]);
  const im = exp('gh_bed_small'); over(b, im, 72, 56); if (isNew) over(b, bedSoil(48), 76, 60);   // luống trống
  bedAt('gh_bed', 16, 108, 96, [[0, -33, 'cauliflower', 2], [0, -11, 'cauliflower', 2], [0, 11, 'broccoli', 2], [0, 33, 'broccoli', 1], [1, -33, 'radish', 2], [1, -11, 'onion', 2], [1, 11, 'radish', 1], [1, 33, 'onion', 0]]);
  return b;
}
const a = scene(false), n = scene(true), S = 6;
const out = new P.Buf(a.w * S * 2 + 24, a.h * S);
out.rect(0, 0, out.w, out.h, rgb('#1e181c'));
over(out, a.scaled(S), 0, 0); over(out, n.scaled(S), a.w * S + 24, 0);
P.save(n, path.join(tmp, 'pots_1x.png')); P.save(out, path.join(tmp, 'pots_big.png'));
