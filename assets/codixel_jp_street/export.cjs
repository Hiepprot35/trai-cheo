// Tách màn chơi thành asset game: node export.cjs  (cần python3 + Pillow để đổi sang WebP)
// Ra export/{tilesets,buildings,props,trees,sheets}/jps_*.webp và export/jps_map.json.
// Mọi ảnh vật đặt bằng điểm neo giữa đáy (setOrigin(0.5, 1)); 1 px ảnh = 1 px thế giới.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const H = { render: require('../codixel_log_houses/house.cjs').render, K: require('../codixel_log_houses/parts.cjs'), I: require('../codixel_log_houses/iso.cjs'), PADX: 8, HEAD: 32 };
// bảng màu nước theo mùa và bộ dựng thác lấy nguyên của trại
H.SEASONS = Function('return ' + fs.readFileSync(path.join(__dirname, '../codixel_terrain_pixel/render.cjs'), 'utf8').match(/const SEASONS = (\{[\s\S]*?\n\});/)[1])();
const FALLS = require('../codixel_terrain_rebuild/falls.cjs')(P, H.K);
const lib = require('./scene.cjs')(P, H, require('./palette.cjs'), require('./machiya.cjs'));
const S = lib.create(), { W, H: Hh, LOOP, MOMIJI, CREAM } = lib, K = H.K;
const OUT = path.join(__dirname, 'export');
const DIRS = ['tilesets', 'buildings', 'props', 'trees', 'sheets'];
for (const d of DIRS) {
  fs.mkdirSync(path.join(OUT, d), { recursive: true });
  for (const f of fs.readdirSync(path.join(OUT, d))) if (f.startsWith('jps_')) fs.unlinkSync(path.join(OUT, d, f));
}

const images = {}, pngs = [];
function save(key, dir, buf, extra = {}) {
  const file = path.join(OUT, dir, key + '.png');
  P.save(buf, file);
  pngs.push(file);
  images[key] = { file: `${dir}/${key}.webp`, w: extra.frames ? buf.w / extra.frames : buf.w, h: buf.h, ...extra };
}
const crop = (b, x, y, w, h) => {
  const o = new P.Buf(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = x + i, Y = y + j;
    if (X >= 0 && Y >= 0 && X < b.w && Y < b.h) o.px[j * w + i] = b.px[Y * b.w + X];
  }
  return o;
};
function bounds(bufs, min = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (const b of bufs) for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) if (b.px[j * b.w + i] >>> 24 >= min) {
    x0 = Math.min(x0, i); y0 = Math.min(y0, j); x1 = Math.max(x1, i); y1 = Math.max(y1, j);
  }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
const hash = bufs => bufs.map(b => b.w + 'x' + b.h + ':' + Buffer.from(b.px.buffer).toString('base64')).join('|');

/* ---------- lớp nền và bóng ---------- */
save('jps_ground', 'tilesets', S.G);
const shade = K.canvas(P, W, Hh);
const mask = S.shadowMask({ ground: 1, buildings: 1, props: 1, trees: 1 });
for (let i = 0; i < mask.length; i++) if (mask[i]) shade.dot(i % W, (i / W) | 0, lib.SHADOW, 0.66 * mask[i]);

/* ---------- vật ---------- */
// ảnh bán trong suốt nằm trong sprite (bóng sát chân) được chuyển sang lớp bóng chung
function solidOnly(buf, ox, oy) {
  const out = new P.Buf(buf.w, buf.h);
  for (let j = 0; j < buf.h; j++) for (let i = 0; i < buf.w; i++) {
    const c = buf.px[j * buf.w + i], a = c >>> 24;
    if (a === 255) out.px[j * buf.w + i] = c;
    else if (a) shade.dot(ox + i, oy + j, [c & 255, (c >>> 8) & 255, (c >>> 16) & 255], a / 255);
  }
  return out;
}
const DIR = { buildings: 'buildings', props: 'props', trees: 'trees' };
const byBase = {}, seen = new Map(), objects = [];
const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

// gom mọi ảnh khác nhau của từng tên trước, để biết tên nào cần đuôi _a, _b…
const items = S.obj.map(o => {
  const flat = !!o.flat, anim = !!o.anim;
  let frames, seq = null;
  if (anim) {
    const list = [], ids = new Map(), ticks = Math.round(o.period * 24);
    seq = [];
    for (let k = 0; k < ticks; k++) {
      const b = o.anim((k + 0.001) / 24), h = hash([b]);
      if (!ids.has(h)) { ids.set(h, list.length); list.push(b); }
      const id = ids.get(h), last = seq[seq.length - 1];
      if (last && last[0] === id) last[1] += 1; else seq.push([id, 1]);
    }
    frames = list;
  } else frames = [o.buf];
  return { o, flat, anim, frames, seq };
});

for (const it of items) {
  const { o, flat, anim } = it;
  if (flat) { it.key = 'jps_' + o.key; save(it.key, 'tilesets', o.buf); it.x = W / 2; it.y = Hh; continue; }
  if (anim) {
    // các bản cùng tên dùng chung một sheet: khung đánh số theo nội dung, không theo pha
    const group = items.filter(q => q.anim && q.o.key === o.key);
    let g = byBase[o.key];
    if (!g) {
      const all = new Map();
      for (const q of group) for (const f of q.frames) all.set(hash([f]), f);
      const list = [...all.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)), frames = list.map(e => e[1]);
      const box = bounds(frames, 255);
      if (box.w % 2) box.w += 1;
      g = byBase[o.key] = { box, ids: new Map(list.map((e, i) => [e[0], i])), key: `jps_${o.key}_sheet` };
      const cut = frames.map(f => { const c = crop(solidOnly(f, o.x, o.y), box.x, box.y, box.w, box.h); return c; });
      save(g.key, 'sheets', P.pack(cut, { cols: cut.length, pad: 0 }), { frames: cut.length });
    }
    it.key = g.key;
    it.x = o.x + g.box.x + g.box.w / 2;
    it.y = o.y + g.box.y + g.box.h;
    it.play = it.seq.map(([id, n]) => [g.ids.get(hash([it.frames[id]])), Math.round(n * 1000 / 24)]);
    continue;
  }
  const clean = solidOnly(o.buf, o.x, o.y), box = bounds([clean], 255);
  if (box.w % 2) box.w += 1;
  const cut = crop(clean, box.x, box.y, box.w, box.h), h = hash([cut]);
  it.x = o.x + box.x + box.w / 2;
  it.y = o.y + box.y + box.h;
  it.cut = cut;
  it.hash = o.key + '#' + h;
  const list = (byBase[o.key] = byBase[o.key] || []);
  if (!list.includes(it.hash)) list.push(it.hash);
}
for (const it of items) {
  if (!it.cut) continue;
  if (!seen.has(it.hash)) {
    const list = byBase[it.o.key], key = 'jps_' + it.o.key + (list.length > 1 ? '_' + LETTERS[list.indexOf(it.hash)] : '');
    seen.set(it.hash, key);
    save(key, DIR[it.o.layer], it.cut);
  }
  it.key = seen.get(it.hash);
}
for (const it of items) {
  const { o } = it;
  objects.push({ key: it.key, layer: o.layer, x: it.x, y: it.y, depth: o.z, solid: o.solid || [], ...(o.door ? { door: o.door } : {}), ...(it.play ? { play: it.play } : {}) });
}
save('jps_shadows', 'tilesets', shade);

/* ---------- nước và thác theo mùa ---------- */
for (const season of Object.keys(H.SEASONS)) {
  save(`jps_water_${season}`, 'tilesets', lib.waterLayer(season));
  save(`jps_fall_${season}_sheet`, 'sheets', P.pack(FALLS.frames(lib.fall.len, H.SEASONS[season].water), { cols: FALLS.N }), { frames: FALLS.N });
}

/* ---------- hiệu ứng ---------- */
// khói và hơi trà: trộn chéo hai pha cách nhau một chu kỳ để vòng lặp khép kín
function loopSmoke(key, smoke, t0, speed, seconds, fps) {
  const n = seconds * fps, ox = 40, oy = 60;
  const at = t => { const c = new P.Buf(80, 72); smoke.draw(c, ox, oy, t0 + t * speed); return c; };
  const frames = Array.from({ length: n }, (_, i) => {
    const a = at(i / fps), b = at(i / fps - seconds), w = i / n, out = new P.Buf(80, 72);
    for (let p = 0; p < out.px.length; p++) {
      const c1 = a.px[p], c2 = b.px[p], a1 = (c1 >>> 24) / 255 * (1 - w), a2 = (c2 >>> 24) / 255 * w, al = a1 + a2;
      if (al < 0.03) continue;
      const mix = s => Math.round((((c1 >>> s) & 255) * a1 + ((c2 >>> s) & 255) * a2) / al);
      out.px[p] = ((Math.round(al * 255) << 24) | (mix(16) << 16) | (mix(8) << 8) | mix(0)) >>> 0;
    }
    return out;
  });
  const box = bounds(frames);
  save(key, 'sheets', P.pack(frames.map(f => crop(f, box.x, box.y, box.w, box.h)), { cols: n, pad: 0 }), { frames: n, fps, originX: +((ox - box.x) / box.w).toFixed(3), originY: +((oy - box.y) / box.h).toFixed(3) });
}
loopSmoke('jps_smoke_sheet', S.smokeVent, 0, 0.55, 3, 12);
loopSmoke('jps_steam_sheet', S.smokeTea, 3, 0.5, 3, 12);

// tia "cốc" khi ống tre gõ đá, neo ở giữa đáy
const kon = Array.from({ length: 4 }, (_, i) => {
  const c = K.canvas(P, 16, 14), k = (i + 0.5) / 4, d = 3 + Math.round(k * 4), a = 1 - k * 0.8;
  for (const [dx, dy] of [[-1, -1], [-1.4, 0.1], [-0.3, -1.4]]) for (let s = 0; s < 3; s++) c.dot(14 + dx * (d + s), 11 + dy * (d + s), CREAM[4], a);
  return c;
});
save('jps_kon_sheet', 'sheets', P.pack(kon, { cols: 4, pad: 0 }), { frames: 4, fps: 9, originX: +(14 / 16).toFixed(3), originY: +(11 / 14).toFixed(3) });

// quầng đèn: cảnh dùng quầng sáng chung của game, ở đây chỉ ghi vị trí và bán kính
const glow = (x, y, r) => ({ x: Math.round(x), y: Math.round(y), r: Math.round(r) });
const vent = S.obj.find(o => o.id === 'soba').house.vent, tea = S.obj.find(o => o.steam).steam, clack = S.obj.find(o => o.clack).clack;
const fx = {
  glows: [
    ...S.obj.filter(o => o.glow).map(o => glow(o.glow[0], o.glow[1], o.glow[2] * 1.4)),
    ...lib.WINDOWS.map(([x, y, r]) => glow(x, y, r)),
  ],
  fall: { x: lib.fall.x - FALLS.W / 2, y: lib.fall.y, fps: 11 },
  river: { rows: lib.riverRows, cuts: lib.riverCuts },
  smoke: [{ key: 'jps_smoke_sheet', x: vent[0], y: vent[1] }, { key: 'jps_steam_sheet', x: tea[0], y: tea[1] + 4 }],
  kon: { key: 'jps_kon_sheet', x: clack[0], y: clack[1], period: lib.SHISHI_T, at: 5.12 },
};

fs.writeFileSync(path.join(OUT, 'jps_map.json'), JSON.stringify({
  size: [W, Hh], origin: [lib.OX, lib.OY], tile: 16,
  notes: 'x, y là điểm giữa đáy ảnh (setOrigin(0.5, 1)); depth là setDepth; solid là các hộp va chạm [x, y, w, h] theo toạ độ màn; door là [x trái, y chân, rộng]; play là [khung, mili giây] lặp lại.',
  layers: [{ key: 'jps_ground', depth: -20 }, { key: 'jps_shadows', depth: -10 }],
  images, objects, fx,
}, null, 1));
execFileSync('python3', [path.join(__dirname, '../../scripts/to_webp.py'), ...pngs]);
console.log(Object.keys(images).length, 'ảnh,', objects.length, 'vật');
