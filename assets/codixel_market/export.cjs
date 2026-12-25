// Tách khu chợ thành asset game: node export.cjs  (cần python3 + Pillow để đổi sang WebP)
// Ra export/{tilesets,stalls,props,fx,npc,shadows}/mkt_*.webp và export/mkt_map.json.
// (x, y) trong JSON là điểm giữa đáy ảnh trong màn 320x240: setOrigin(0.5, 1). Vẽ theo depth tăng dần.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const lib = require('./scene.cjs')(P, Object.fromEntries(['kit', 'ground', 'stalls', 'props', 'npcs'].map(n => [n, require(`./${n}.cjs`)])));
const S = lib.create(), { W, H, FPS, LOOP } = lib;
const OUT = path.join(__dirname, 'export');
const DIRS = ['tilesets', 'stalls', 'props', 'fx', 'npc', 'shadows'];
for (const d of DIRS) {
  fs.mkdirSync(path.join(OUT, d), { recursive: true });
  for (const f of fs.readdirSync(path.join(OUT, d))) if (f.startsWith('mkt_')) fs.unlinkSync(path.join(OUT, d, f));
}

// ---------- tiện ích ----------
const PAD = 24, BW = W + PAD * 2, BH = H + PAD * 2;
const blank = () => { const b = new P.Buf(BW, BH); b.ox = -PAD; b.oy = -PAD; return b; };
const render = (draw, t) => { const b = blank(); draw(b, t, true); return b; };
function bounds(bufs) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (const b of bufs) for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) if (b.px[j * b.w + i] >>> 24) {
    x0 = Math.min(x0, i); y0 = Math.min(y0, j); x1 = Math.max(x1, i); y1 = Math.max(y1, j);
  }
  if (x1 < 0) return null;
  if ((x1 - x0 + 1) % 2) x1++;                 // bề rộng chẵn để điểm giữa đáy là số nguyên
  return { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
const cut = (b, r) => {
  const o = new P.Buf(r.w, r.h);
  for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) o.px[j * r.w + i] = b.px[(r.y0 + j) * b.w + r.x0 + i];
  return o;
};
const same = (a, b) => a.w === b.w && a.h === b.h && a.px.every((v, i) => v === b.px[i]);
const foot = r => ({ x: r.x0 - PAD + r.w / 2, y: r.y0 - PAD + r.h });

const images = {}, pngs = [], saved = [];
// Lưu ảnh, ảnh giống hệt nhau chỉ lưu một lần
function save(key, dir, frames) {
  const hit = saved.find(s => s.frames.length === frames.length && s.frames.every((f, i) => same(f, frames[i])));
  if (hit) return hit.key;
  const w = frames[0].w, h = frames[0].h;
  const cols = Math.max(1, Math.min(frames.length, Math.floor(2048 / w)));
  const sheet = frames.length === 1 ? frames[0] : P.pack(frames, { cols, pad: 0 });
  const file = path.join(OUT, dir, key + '.png');
  P.save(sheet, file);
  pngs.push(file);
  images[key] = { file: `${dir}/${key}.webp`, w, h, ...(frames.length > 1 ? { frames: frames.length, cols } : {}) };
  saved.push({ key, frames });
  return key;
}

// ---------- nền ----------
const objects = [];
const ground = P.crop(S.frame({ ground: 1 }, 0), 0, 0, W, H);
save('mkt_ground', 'tilesets', [ground]);

// ---------- bóng tiếp đất: mỗi vật một ảnh, vẽ ngay trên nền ----------
const shadowOf = {};
for (const s of S.shadows) if (s.kind !== 'oval' || !s.at) (shadowOf[s.owner] ||= []).push(s);
for (const [owner, list] of Object.entries(shadowOf)) {
  if (owner.startsWith('customer_') || owner.startsWith('vendor_')) continue;
  const b = blank();
  S.castShadows(b, null, 0, list);
  const r = bounds([b]);
  const key = save(`mkt_shadow_${owner}`, 'shadows', [cut(b, r)]);
  objects.push({ name: `shadow_${owner}`, key, layer: list[0].layer, ...foot(r), depth: 1 });
}

// ---------- vật và hiệu ứng ----------
const N = LOOP * FPS;
const used = {};
for (const it of S.items) {
  if (it.layer === 'npcs') continue;
  const name = used[it.name] === undefined ? (used[it.name] = 0, it.name) : `${it.name}_${++used[it.name]}`;
  const bufs = Array.from({ length: N }, (_, i) => render(it.draw, i / FPS));
  const r = bounds(bufs);
  if (!r) continue;
  const cuts = bufs.map(b => cut(b, r));
  // chu kỳ ngắn nhất, rồi bỏ khung trùng
  let period = 1;
  while (period < N && !(N % period === 0 && cuts.every((c, i) => same(c, cuts[i % period])))) period++;
  const uniq = [], seq = cuts.slice(0, period).map(c => {
    let k = uniq.findIndex(u => same(u, c));
    if (k < 0) k = uniq.push(c) - 1;
    return k;
  });
  const dir = it.layer === 'fx' ? 'fx' : it.layer === 'props' ? 'props' : 'stalls';
  const key = save(`mkt_${name}`, dir, uniq);
  objects.push({ name, key, layer: it.layer, ...foot(r), depth: +it.depth.toFixed(2), ...(uniq.length > 1 ? { anim: { fps: FPS, seq } } : {}) });
}

// ---------- NPC: mỗi người một sheet 6 khung: trước, sau, đi ngang x4 (quay phải, lật để sang trái) ----------
const npcFrame = spr => {
  const b = new P.Buf(16, 26); b.ox = -8; b.oy = -25;
  for (let j = 0; j < spr.h; j++) for (let i = 0; i < spr.w; i++) if (spr.px[j * spr.w + i] >>> 24) b.pset(spr.ox + i, spr.oy + j, spr.px[j * spr.w + i]);
  return b;
};
for (const [who, c] of Object.entries(S.chars)) save(`mkt_npc_${who}`, 'npc', [c.front, c.back, ...c.side].map(npcFrame));
const shadowNpc = blank();
S.castShadows(shadowNpc, null, 0, [{ kind: 'oval', cx: 1, cy: 0, rx: 7, ry: 2.4, a: 0.36 }].map(s => ({ ...s, cx: 101, cy: 100 })));
const nr = bounds([shadowNpc]);
save('mkt_shadow_npc', 'shadows', [cut(shadowNpc, nr)]);
const npcShadow = { key: 'mkt_shadow_npc', dx: foot(nr).x - 100, dy: foot(nr).y - 100 };
const npcs = S.items.filter(i => i.npc).map(({ name, depth, npc }) => ({
  name, key: `mkt_npc_${npc.who}`, x: npc.x, y: npc.y, depth, frame: npc.dir === 'back' ? 1 : 0,
  idle: { period: npc.period, phase: npc.phase }, shadow: !name.startsWith('vendor_'),
}));
const w = S.walker;
npcs.push({ name: 'customer_stroller', key: 'mkt_npc_stroller', y: w.y, depth: w.y, shadow: true,
  walk: { from: w.from, to: w.to, seconds: w.walk, pause: 1, pxPerFrame: 3, frames: [2, 3, 4, 5] } });

const map = {
  size: [W, H], tile: 16,
  note: 'x,y = giữa đáy ảnh (origin 0.5,1). NPC: origin (0.5, 25/26), (x,y) = chân; dir sang trái thì setFlipX. idle: hạ nửa trên 1 px khi sin(2πt/period+phase) < -0.25.',
  ground: 'mkt_ground', npcOrigin: [0.5, 25 / 26], npcShadow, images,
  objects: objects.sort((a, b) => a.depth - b.depth), npcs,
};
fs.writeFileSync(path.join(OUT, 'mkt_map.json'), JSON.stringify(map, null, 1));
execFileSync('python3', [path.join(__dirname, '../../scripts/to_webp.py'), ...pngs]);
console.log(Object.keys(images).length, 'ảnh,', objects.length, 'vật,', npcs.length, 'NPC');
