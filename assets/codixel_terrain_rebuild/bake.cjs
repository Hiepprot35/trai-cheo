// node assets/codixel_terrain_rebuild/bake.cjs  -> PNG + terrain_meta.json
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const K = require('../codixel_log_houses/parts.cjs');
const M = require('./layout.cjs');
const { render, T } = require('./render.cjs')(P, K);
const OUT = __dirname, ROOT = path.join(__dirname, '../..');

const m = M.build(), { path: trail, lines } = M.trails(m), trees = M.treeSockets(m, trail);

// ---- kiểm đường đi: tới được mọi cửa; bịt dốc thì không leo lên được
const open = M.flood(m), sealed = M.flood(m, true), errors = [];
for (const s of m.sockets) if (!isFinite(open.dist[s.anchor.y >> 4][s.anchor.x >> 4])) errors.push('không tới được cửa ' + s.id);
let leaks = 0;
for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) if (m.L[y][x] > 0 && m.type[y][x] === 'ground' && isFinite(sealed.dist[y][x])) leaks++;
if (leaks) errors.push(`leo tầng không qua dốc: ${leaks} ô`);
if (errors.length) throw new Error(errors.join('\n'));

const terrain = render(m, { lines });
P.save(terrain, path.join(OUT, 'terrain_base.png'));             // nền tĩnh, nước thác là lớp riêng

// ---- thác nước động: sheet 8 khung cho game, GIF xem thử, khung đầu dán vào ảnh ghép
const F = require('./falls.cjs')(P, K);
const falls = m.waterfalls.map(w => ({ ...w, ...F.place(w, T) })).map(w => ({ ...w, frames: F.frames(w.len) }));
for (const w of falls) P.save(P.pack(w.frames, { cols: F.N }), path.join(OUT, `${w.id}_sheet.png`));
{
  const crop = Array.from({ length: F.N }, (_, t) => {
    const c = K.canvas(P, terrain.w, terrain.h); c.px.set(terrain.px);
    for (const w of falls) F.paste(c, w.frames[t], w.x, w.y);
    return P.crop(c, 1840, 130, 370, 440);
  });
  fs.writeFileSync(path.join(OUT, 'waterfall_preview.gif'), P.gif(crop, { delay: 90, scale: 2 }));
  P.save(P.sheet([0, 2, 4, 6].map(t => ({ buf: crop[t], label: 'khung ' + t })), { cols: 4, scale: 1 }), path.join(OUT, 'waterfall_frames.png'));
}

// ---- ảnh bố cục kèm lớp đánh dấu
const clone = b => { const c = K.canvas(P, b.w, b.h); c.px.set(b.px); return c; };
function frame(b, x, y, w, h, col) { b.box(x, y, w, 2, col); b.box(x, y + h - 2, w, 2, col); b.box(x, y, 2, h, col); b.box(x + w - 2, y, 2, h, col); }
function label(b, x, y, text, col = [255, 248, 224]) { b.box(x - 2, y - 2, text.length * 8 + 4, 14, [34, 24, 40], .82); P.text(b, x, y, text, col, 2); }

const layout = clone(terrain);
const TINTS = [[70, 130, 255], [70, 220, 120], [255, 205, 60], [255, 90, 90]];
for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) {
  if (m.type[y][x] !== 'water') layout.box(x * T, y * T, T, T, TINTS[m.L[y][x]], .2);
  if (!m.walk[y][x]) for (let i = 0; i < T; i += 4) layout.box(x * T + i, y * T + 15 - i, 2, 2, [190, 30, 50], .75);
  for (const [dx, dy] of [[1, 0], [0, 1]]) if (M.inMap(x + dx, y + dy) && m.L[y][x] !== m.L[y + dy][x + dx]) layout.box(x * T + (dx ? 15 : 0), y * T + (dy ? 15 : 0), dx ? 2 : T, dy ? 2 : T, [255, 255, 255], .7);
}
for (const s of m.sockets) {
  const f = s.footprint;
  frame(layout, f.x * T, f.y * T, f.w * T, f.h * T, [255, 244, 200]);
  layout.box(s.anchor.x - 3, s.anchor.y - 3, 7, 7, [255, 60, 200]);
  label(layout, f.x * T + 4, f.y * T + 6, s.sprite.replace('house_', '').replace(/_/g, ' ').toUpperCase());
}
for (const w of m.waterfalls) {
  frame(layout, w.x * T, w.top * T, w.width * T, M.FACE * T, [90, 240, 255]);
  layout.box(w.x * T + 13, w.top * T - 3, 7, 7, [90, 240, 255]); layout.box(w.x * T + 13, (w.top + M.FACE) * T - 3, 7, 7, [30, 140, 255]);
  label(layout, (w.x + 3) * T, w.top * T + 18, w.id.toUpperCase().replace(/_/g, ' '), [150, 245, 255]);
}
for (const r of m.ramps) { frame(layout, r.x * T, r.y * T, r.w * T, r.h * T, [255, 170, 40]); label(layout, r.x * T + 4, r.y * T + 4, `${r.from}-${r.to}`, [255, 200, 90]); }
for (const t of trees) layout.box(t.x - 2, t.y - 2, 4, 4, t.kind === 'deep' ? [30, 90, 60] : [240, 130, 170]);
label(layout, 12, 12, 'CAO DO: 0 XANH DUONG  1 XANH LA  2 VANG  3 DO');
label(layout, 12, 32, 'GACH DO: CHAN  HONG: ANCHOR NHA  XANH: THAC  CAM: DOC');
P.save(layout, path.join(OUT, 'map_layout_preview.png'));

// ---- so với cấu trúc cũ (hai dải vách thẳng trong src/maps/hills.js)
const oldStairs = x => [656, 1128, 1536].some(s => x >= s && x < s + 48);
const oldBlocked = (x, y) => x < m.COAST * T || [[320, 400], [752, 832]].some(([a, b]) => y >= a + 16 && y < b - 2 && x >= 408 && x < 1856 && !oldStairs(x));
const oldLevel = (x, y) => (x < 408 || x >= 1856 ? 0 : y < 320 ? 2 : y < 752 ? 1 : 0);
const diff = clone(terrain);
diff.box(0, 0, diff.w, diff.h, [28, 22, 38], .45);
let changed = { blocked: 0, freed: 0, level: 0 };
for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) {
  const px = x * T + 8, py = y * T + 8, was = oldBlocked(px, py), now = !m.walk[y][x];
  if (oldLevel(px, py) !== m.L[y][x]) { diff.box(x * T, y * T, T, T, [255, 210, 70], .22); changed.level++; }
  if (now && !was) { diff.box(x * T + 2, y * T + 2, 12, 12, [240, 60, 70], .7); changed.blocked++; }
  if (!now && was) { diff.box(x * T + 2, y * T + 2, 12, 12, [60, 230, 220], .8); changed.freed++; }
}
for (const [a, b] of [[320, 400], [752, 832]]) frame(diff, 408, a, 1448, b - a, [255, 255, 255]);
label(diff, 12, 12, 'DO: MOI BI CHAN  XANH NGOC: MOI DI DUOC  VANG: DOI CAO DO');
label(diff, 12, 32, 'KHUNG TRANG: HAI VACH CU');
P.save(diff, path.join(OUT, 'diff_overlay.png'));

// ---- bộ cụm ghép: cắt từ chính bản đồ để khớp từng pixel, nền tầng 0 để trong suốt
const bare = render(m, { transparentGround: true });
const CHUNKS = [
  ['vach thang', 62, 52, 6, 8], ['mep go da', 93, 50, 9, 10], ['goc tay', 27, 42, 8, 13], ['doc len', 74, 51, 7, 8],
  ['dinh doi', 54, 0, 14, 17], ['bac thang 2 tang', 109, 11, 12, 22], ['khe thac', 121, 13, 10, 17], ['thung lung', 115, 23, 29, 20],
  ['mep hong dong', 137, 2, 9, 18], ['ho dinh', 120, 7, 12, 8],
];
const COLS = 5, CW = 30 * T, rows = [];
for (let i = 0; i < CHUNKS.length; i += COLS) rows.push(CHUNKS.slice(i, i + COLS));
const sheetH = rows.reduce((a, r) => a + Math.max(...r.map(c => c[4])) * T + 28, 8);
const sheet = K.canvas(P, Math.max(...rows.map(r => r.reduce((a, c) => a + c[3] * T + 24, 8))), sheetH);
let oy = 8;
for (const r of rows) {
  let ox = 8;
  for (const [name, x, y, w, h] of r) {
    P.text(sheet, ox, oy, name.toUpperCase(), [90, 70, 60], 2);
    for (let j = 0; j < h * T; j++) for (let i = 0; i < w * T; i++) sheet.px[(oy + 18 + j) * sheet.w + ox + i] = bare.px[(y * T + j) * bare.w + x * T + i];
    ox += w * T + 24;
  }
  oy += Math.max(...r.map(c => c[4])) * T + 28;
}
P.save(sheet, path.join(OUT, 'terrain_chunks_sheet.png'));

// ---- dữ liệu cấu trúc
const code = { bridge: 'B', ground: '.', face: '#', ramp: '=', water: '~' };
const meta = {
  tile: T, cols: m.W, rows: m.H, pixelSize: { w: m.W * T, h: m.H * T }, light: 'top-left',
  elevation: m.L.map(r => r.join('')),
  terrain: { legend: { '.': 'nền', '#': 'mặt vách', B: 'cầu gỗ', '=': 'dốc/bậc', '~': 'nước' }, grid: m.type.map(r => r.map(t => code[t]).join('')) },
  walkable: m.walk.map(r => r.map(v => (v ? '1' : '0')).join('')),
  houses: m.sockets,
  waterfalls: m.waterfalls.map(w => ({ id: w.id, fromLevel: w.fromLevel, toLevel: w.toLevel, width: w.width * T, start: { x: (w.x + w.width / 2) * T, y: w.top * T }, end: { x: (w.x + w.width / 2) * T, y: (w.top + M.FACE) * T }, sheet: `${w.id}_sheet.png`, frames: F.N, frame: { w: F.W, h: F.place(w, T).len + F.H_PAD }, at: { x: F.place(w, T).x, y: F.place(w, T).y } })),
  pools: m.pooldefs.map(p => ({ id: p.id, cx: Math.round(p.cx * T), cy: Math.round(p.cy * T), rx: Math.round(p.rx * T), ry: Math.round(p.ry * T) })),
  ramps: m.ramps.map(r => ({ id: r.id, from: r.from, to: r.to, rect: { x: r.x * T, y: r.y * T, w: r.w * T, h: r.h * T } })),
  forests: m.forests, treeSockets: trees,
  railRow: m.RAIL_ROW, spawn: { x: m.START[0] * T + 8, y: m.START[1] * T + 8 },
};
fs.writeFileSync(path.join(OUT, 'terrain_meta.json'), JSON.stringify(meta, null, 1) + '\n');

// ---- thử cảm giác: đặt nhà gỗ và cây có sẵn đúng vào socket (không thuộc địa hình)
for (const w of falls) F.paste(terrain, w.frames[0], w.x, w.y);
require('./mood.cjs')(P, K, m, terrain, trees, ROOT, path.join(OUT, 'map_mood_preview.png'), execFileSync);
console.log('ô đổi:', JSON.stringify(changed), '| nhà:', m.sockets.length, '| cây socket:', trees.length, '| dốc:', m.ramps.length);
