// Tách bản rộng thành asset game: python3 prep.py && node export.cjs
// Ra export/mktw_*.webp và export/mktw_map.json. (x, y) là điểm giữa đáy ảnh (setOrigin 0.5, 1).
// Cỏ, đường, ao, cây, nhà, đạo cụ, người: game tự vẽ bằng mã và ảnh sẵn có, ở đây chỉ ghi chỗ đặt.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { P, scene } = require('./load.cjs');
const OUT = path.join(__dirname, 'export'), { W, H } = scene;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const meta = JSON.parse(fs.readFileSync(path.join(__dirname, 'cache/meta.json'), 'utf8'));

const images = {}, pngs = [], saved = [];
const same = (a, b) => a.w === b.w && a.h === b.h && a.px.every((v, i) => v === b.px[i]);
function save(key, frames) {
  const hit = saved.find(s => s.frames.length === frames.length && s.frames.every((f, i) => same(f, frames[i])));
  if (hit) return hit.key;
  const { w, h } = frames[0];
  const sheet = frames.length === 1 ? frames[0] : P.pack(frames, { cols: Math.max(1, Math.min(frames.length, Math.floor(2048 / w))), pad: 0 });
  const file = path.join(OUT, key + '.png');
  P.save(sheet, file);
  pngs.push(file);
  images[key] = { w, h, ...(frames.length > 1 ? { frames: frames.length } : {}) };
  saved.push({ key, frames });
  return key;
}
const buf = (x0, y0, w, h) => { const b = new P.Buf(w, h); b.ox = x0; b.oy = y0; return b; };
function bounds(b) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) if (b.px[j * b.w + i] >>> 24) {
    x0 = Math.min(x0, i); y0 = Math.min(y0, j); x1 = Math.max(x1, i); y1 = Math.max(y1, j);
  }
  return x1 < 0 ? null : { x0: x0 + b.ox, y0: y0 + b.oy, x1: x1 + b.ox + 1, y1: y1 + b.oy + 1 };
}

const objects = [], props = [], used = new Set();
const ascii = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9_]/gi, '_');
const N = 192, FPS = 8;
for (const it of scene.items) {
  if (it.layer === 'npcs' || it.name === 'leaves') continue;
  if (it.game) {
    const m = meta[it.name];
    props.push({ name: it.name, x: Math.round(it.game.x - m.dx), y: Math.round(it.game.y + m.pad), depth: Math.round(it.depth), w: m.w, h: m.h });
    continue;
  }
  // dò khung bao trên cả màn ở vài thời điểm rồi chỉ vẽ trong cửa sổ đó
  let box = null;
  for (const t of [0, 0.4, 0.75, 1.1, 1.6, 2.3]) {
    const full = buf(0, 0, W, H);
    it.draw(full, t, true);
    const b = bounds(full);
    if (b) box = box ? { x0: Math.min(box.x0, b.x0), y0: Math.min(box.y0, b.y0), x1: Math.max(box.x1, b.x1), y1: Math.max(box.y1, b.y1) } : b;
  }
  if (!box) continue;
  const wx = box.x0 - 6, wy = box.y0 - 6, ww = box.x1 - box.x0 + 12, wh = box.y1 - box.y0 + 12;
  const bufs = Array.from({ length: N }, (_, i) => { const b = buf(wx, wy, ww, wh); it.draw(b, i / FPS, true); return b; });
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (const b of bufs) { const r = bounds(b); if (r) { x0 = Math.min(x0, r.x0); y0 = Math.min(y0, r.y0); x1 = Math.max(x1, r.x1); y1 = Math.max(y1, r.y1); } }
  if ((x1 - x0) % 2) x1++;
  const cuts = bufs.map(b => {
    const o = new P.Buf(x1 - x0, y1 - y0);
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) o.px[j * o.w + i] = b.px[(y0 - b.oy + j) * b.w + x0 - b.ox + i] || 0;
    return o;
  });
  let period = 1;
  while (period < N && !(N % period === 0 && cuts.every((c, i) => same(c, cuts[i % period])))) period++;
  const uniq = [], seq = cuts.slice(0, period).map(c => { let k = uniq.findIndex(u => same(u, c)); if (k < 0) k = uniq.push(c) - 1; return k; });
  let name = ascii(it.name), n = 1;
  while (used.has(name)) name = `${ascii(it.name)}_${++n}`;
  used.add(name);
  const key = save(`mktw_${name}`, uniq);
  objects.push({ key, x: x0 + (x1 - x0) / 2, y: y1, depth: +it.depth.toFixed(2), ...(uniq.length > 1 ? { seq } : {}) });
}

// bóng của mọi vật đứng yên: một ảnh trải cả màn, game in thẳng xuống nền
const shade = buf(0, 0, W, H);
scene.castShadows(shade, { stalls: 1, props: 1, nature: 1 }, 0);
save('mktw_shadows', [shade]);

const round = a => Math.round(a);
const map = {
  size: [W, H], fps: FPS, images,
  path: scene.path.map(r => r.join('')),
  ponds: scene.ponds.map(p => ({ cx: round(p.cx), cy: round(p.cy), rx: p.rx, ry: p.ry })),
  objects: objects.sort((a, b) => a.depth - b.depth),
  props: props.sort((a, b) => a.depth - b.depth),
};
fs.writeFileSync(path.join(OUT, 'mktw_map.json'), JSON.stringify(map));
execFileSync('python3', [path.join(__dirname, '../../../scripts/to_webp.py'), ...pngs]);
console.log(Object.keys(images).length, 'ảnh,', objects.length, 'vật,', props.length, 'đạo cụ của game');
