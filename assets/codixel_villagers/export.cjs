// node export.cjs  -> export/: sprite sheet nền trong suốt cho từng nhân vật + sprites.json
const fs = require('fs'), path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const V = require('./villagers.cjs');
const out = path.join(__dirname, 'export');
fs.mkdirSync(out, { recursive: true });

const SIZE = 48, COLS = 8;
const IDLE_MS = 130, RUN_MS = 90;   // đúng nhịp của villagers.html
const manifest = {
  frameWidth: SIZE, frameHeight: SIZE, columns: COLS,
  origin: [0.5, 46 / SIZE],          // giữa hai chân, đáy đế ủng
  shadow: 'shadow.png',
  characters: {},
};
const check = [];
function sheet(file, frames) {
  const s = P.pack(frames, { cols: COLS, pad: 0 });
  P.save(s, path.join(out, file));
  check.push({ file, frames });
  return { file, frames: frames.length };
}
V.CAST.forEach(C => {
  const idle = Array.from({ length: V.IDLE }, (_, f) => C.idle(f));
  manifest.characters[C.id] = { name: C.name, role: C.role, idle: { ...sheet(C.id + '_idle.png', idle), frameDurationMs: IDLE_MS, startFrame: C.phase } };
});
manifest.characters.farmer.run = { ...sheet('farmer_run.png', Array.from({ length: V.RUN }, (_, f) => V.run(f))), frameDurationMs: RUN_MS, facing: 'right', flipForLeft: true };

// bóng dưới chân tách riêng để game tự đặt
const shadow = new P.Buf(SIZE, SIZE);
for (let y = 40; y < SIZE; y++) for (let x = 0; x < SIZE; x++)
  if (Math.hypot((x - 23.5) / 14, (y - 45.6) / 2.6) <= 1) shadow.pset(x, y, ((128 << 24) | (34 << 16) | (12 << 8) | 14) >>> 0);
P.save(shadow, path.join(out, 'shadow.png'));
fs.writeFileSync(path.join(out, 'sprites.json'), JSON.stringify(manifest, null, 2) + '\n');

// đọc lại file đã ghi, so từng điểm ảnh với khung gốc; đếm khung chạm mép
let bad = 0;
const edge = [];
for (const { file, frames } of check) {
  const png = P.load(path.join(out, file));
  frames.forEach((fr, i) => {
    const ox = (i % COLS) * SIZE, oy = Math.floor(i / COLS) * SIZE;
    let touches = false;
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const a = fr.px[y * SIZE + x], b = png.px[(oy + y) * png.w + ox + x];
      if (a !== b) bad++;
      if (a >>> 24 === 255 && (x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1)) touches = true;
    }
    if (touches && !edge.includes(file)) edge.push(file);
  });
  console.log(file.padEnd(20), png.w + 'x' + png.h, frames.length, 'khung');
}
console.log('điểm ảnh lệch:', bad);
console.log('sheet có khung chạm mép ô:', edge.join(', ') || 'không');

// nhân vật chính 4 hướng, đúng bố cục hero.json của game: cột = hướng * slots + khung, mỗi động tác một hàng
const M = require('./directions.cjs');
const CELL = M.CELL, SLOTS = 6;
const hero = {
  cell: [CELL, CELL],
  slots: SLOTS,
  directions: M.DIRS,
  rows: {},
  grips: M.GRIPS,        // vị trí bàn tay ở các thế đánh, để ghép vũ khí
  anchor: [CELL / 2, 58],   // điểm đặt chân trong ô: giữa hai chân, hàng đáy đế ủng
  scale: 0.85,              // hệ số thu nhỏ khi vẽ trong game, nhân thêm với CHAR_SCALE
};
const sheet4 = new P.Buf(CELL * SLOTS * M.DIRS.length, CELL * Object.keys(M.ROWS).length);
const cells = [];
Object.entries(M.ROWS).forEach(([act, R], row) => {
  hero.rows[act] = { row, count: R.count, fps: R.fps };
  M.DIRS.forEach((dir, d) => {
    for (let f = 0; f < R.count; f++) {
      const frame = M.draw(dir, act, f), ox = (d * SLOTS + f) * CELL, oy = row * CELL;
      for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) sheet4.px[(oy + y) * sheet4.w + ox + x] = frame.px[y * CELL + x];
      cells.push({ frame, ox, oy });
    }
  });
});
P.save(sheet4, path.join(out, 'hero.png'));
fs.writeFileSync(path.join(out, 'hero.json'), JSON.stringify(hero, null, 2) + '\n');
const back = P.load(path.join(out, 'hero.png'));
let diff = 0, filled = 0;
for (const { frame, ox, oy } of cells)
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) if (frame.px[y * CELL + x] !== back.px[(oy + y) * back.w + ox + x]) diff++;
for (let i = 0; i < back.px.length; i++) if (back.px[i] >>> 24) filled++;
const expected = cells.reduce((n, c) => n + c.frame.px.filter(v => v >>> 24).length, 0);
console.log('hero.png'.padEnd(20), back.w + 'x' + back.h, cells.length, 'khung, điểm ảnh lệch:', diff, ', điểm thừa ngoài khung:', filled - expected);

// 10 NPC đi 4 hướng, đúng bố cục sheet NPC của game: hàng = xuống, trái, phải, lên; cột = 4 khung bước.
// Tên có tiền tố lang_ để không đè sheet NPC cũ.
const W = require('./npcs4.cjs');
const npcOut = path.join(out, 'npc');
fs.mkdirSync(npcOut, { recursive: true });
let npcDiff = 0;
for (const C of W.CAST) {
  const sheet = new P.Buf(SIZE * W.FRAMES, SIZE * W.DIRS.length), cells = [];
  W.DIRS.forEach((dir, row) => {
    for (let f = 0; f < W.FRAMES; f++) {
      const frame = W.draw(C, dir, f);
      for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) sheet.px[(row * SIZE + y) * sheet.w + f * SIZE + x] = frame.px[y * SIZE + x];
      cells.push({ frame, ox: f * SIZE, oy: row * SIZE });
    }
  });
  const file = path.join(npcOut, 'lang_' + C.id + '.png');
  P.save(sheet, file);
  const back = P.load(file);
  for (const { frame, ox, oy } of cells)
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (frame.px[y * SIZE + x] !== back.px[(oy + y) * back.w + ox + x]) npcDiff++;
}
console.log('npc/lang_*.png'.padEnd(20), W.CAST.length, 'sheet 192x192, điểm ảnh lệch:', npcDiff);
