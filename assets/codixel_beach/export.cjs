// Tách map bãi biển thành từng asset + manifest toạ độ, rồi ghép lại từ chính các file đó để đối chiếu.
// Chạy: node assets/codixel_beach/export.cjs   (đầu ra: assets/codixel_beach/export/, không sửa tay)
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");
const P = require(path.join(os.homedir(), ".claude/skills/codixel/core/pixel.js"));
const beach = require("./scene.cjs")(P);
const { W, H, OX, OY, T, FPS, parts, ORDER } = beach;
const OUT = path.join(__dirname, "export");
const ROOT = path.join(__dirname, "../..");

const empty = () => new P.Buf(W, H);
const keyOf = (b) => b.w + "x" + b.h + ":" + Buffer.from(b.px.buffer).toString("base64");

function bounds(b, box = null) {
  for (let y = 0; y < b.h; y++)
    for (let x = 0; x < b.w; x++)
      if (b.px[y * b.w + x] >>> 24) {
        if (!box) box = [x, y, x, y];
        else { if (x < box[0]) box[0] = x; if (y < box[1]) box[1] = y; if (x > box[2]) box[2] = x; if (y > box[3]) box[3] = y; }
      }
  return box;
}
const cut = (b, box) => P.crop(b, box[0], box[1], box[2] - box[0] + 1, box[3] - box[1] + 1);

// ---------- kho asset: ảnh trùng nhau chỉ lưu một lần ----------
const assets = new Map(); // tên -> { dir, frames: [Buf], keys: Map }
function store(base, dir, frames) {
  const unique = [], seen = new Map(), remap = [];
  for (const f of frames) {
    const k = keyOf(f);
    if (!seen.has(k)) { seen.set(k, unique.length); unique.push(f); }
    remap.push(seen.get(k));
  }
  const keys = [...seen.keys()];
  for (const [name, a] of assets)
    if (a.dir === dir && keys.every((k) => a.keys.has(k))) return { name, index: remap.map((i) => a.keys.get(keys[i])) };
  let name = base, n = 2;
  while (assets.has(name)) name = base + "_" + n++;
  assets.set(name, { dir, frames: unique, keys: seen });
  return { name, index: remap };
}

// một chuỗi khung có vị trí (và lật) theo thời gian -> một mục đặt trên map
function place(ref, list, footY) {
  const first = list[0];
  const moves = list.some((q) => q.x !== first.x || q.y !== first.y);
  const item = { asset: ref.name };
  if (moves) item.track = list.map((q, t) => [q.x, q.y, ref.index[t], q.flip ? 1 : 0]);
  else {
    item.x = first.x;
    item.y = first.y;
    if (first.flip) item.flip = true;
    if (ref.index.every((i) => i === ref.index[0])) { if (ref.index[0]) item.frame = ref.index[0]; }
    else item.seq = ref.index;
  }
  if (footY != null) item.footY = Math.round(footY);
  return item;
}

function exportShadow(p, strength) {
  const imgs = [];
  for (let t = 0; t < p.period; t++) {
    const s = beach.shadowMask(), b = empty();
    p.shadow(s, t);
    s.paint(b, ...strength);
    const box = bounds(b);
    imgs.push({ img: cut(b, box), x: box[0], y: box[1] });
  }
  // cùng một khung cho mọi ảnh bóng của vật này
  const w = Math.max(...imgs.map((q) => q.img.w)), h = Math.max(...imgs.map((q) => q.img.h));
  const frames = imgs.map((q) => { const c = new P.Buf(w, h); c.sprite(q.img, 0, 0); return c; });
  return place(store(p.name + "_shadow", "shadows", frames), imgs);
}

function exportPart(p) {
  if (p.sprite) {
    const list = [];
    for (let t = 0; t < p.period; t++) list.push(p.sprite(t));
    let box = null;
    for (const q of list) box = bounds(q.img, box);
    const moved = list.map((q) => ({ flip: q.flip, x: q.x + OX + (q.flip ? q.img.w - 1 - box[2] : box[0]), y: q.y + OY + box[1] }));
    return place(store(p.name, p.dir, list.map((q) => cut(q.img, box))), moved, p.footY != null ? p.footY + OY : moved[0].y + box[3] - box[1] + 1);
  }
  let box = null;
  for (let t = 0; t < p.period; t++) box = bounds(beach.renderPart(p, t), box);
  if (p.tile) box = [0, box[1], p.tile - 1, box[3]];   // một ô lặp ngang
  const frames = [];
  for (let t = 0; t < p.period; t++) frames.push(cut(beach.renderPart(p, t), box));
  return place(store(p.name, p.dir, frames), frames.map(() => ({ x: box[0], y: box[1] })), p.footY != null ? p.footY + OY : box[3] + 1);
}

// ---------- tách ----------
const layers = ORDER.map((l) => {
  const mine = parts.filter((p) => p.layer === l.id);
  const items = [];
  for (const sg of [0, 1])
    for (const p of mine) if (p.shadow && (p.sg ?? 1) === sg) items.push({ ...exportShadow(p, beach.shadowStrength(l.id)), shadow: true });
  for (const p of mine) if (p.draw || p.sprite) {
    const it = p.dir === "shadows" ? { ...exportPart(p), shadow: true } : exportPart(p);
    for (let x = 0; x < (p.tile ? W : 1); x += p.tile || 1) items.push(p.tile ? { ...it, x } : it);
  }
  return { id: l.id, need: l.need, items };
});

// ---------- ghi file ----------
fs.rmSync(OUT, { recursive: true, force: true });
const files = [];
const save = (buf, rel) => {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  P.save(buf, file);
  files.push(file);
};
const table = {};
for (const [name, a] of assets) {
  const fw = a.frames[0].w, fh = a.frames[0].h, n = a.frames.length;
  if (n === 1) {
    table[name] = { file: `${a.dir}/${name}.png`, width: fw, height: fh };
    save(a.frames[0], table[name].file);
  } else {
    const cols = Math.max(1, Math.min(n, Math.floor(4096 / fw), Math.ceil(Math.sqrt((n * fh) / fw))));
    table[name] = { file: `${a.dir}/${name}_sheet.png`, frameWidth: fw, frameHeight: fh, frames: n, columns: cols };
    save(P.pack(a.frames, { cols }), table[name].file);
  }
}
// ảnh trọn lớp (khung 0), nền trong suốt
const LAYER_IMAGES = { "0_ground": "ground", "1_structures": "structures", "2_props": "props", "3_characters": "npcs", "4_fx": "fx" };
for (const [file, toggle] of Object.entries(LAYER_IMAGES)) {
  const out = empty();
  for (const l of ORDER) if (l.need.includes(toggle)) {
    const b = l.draw(0);
    for (let i = 0; i < b.px.length; i++) {
      const v = b.px[i], a = v >>> 24;
      if (a) over(out, i, v);
    }
  }
  save(out, `layers/beach_layer_${file}.png`);
}
function over(dst, i, v) {
  const u = dst.px[i], ua = (u >>> 24) / 255, sa = (v >>> 24) / 255, oa = sa + ua * (1 - sa);
  const m = (k) => Math.round((((v >>> (8 * k)) & 255) * sa + ((u >>> (8 * k)) & 255) * ua * (1 - sa)) / oa);
  dst.px[i] = ((Math.round(oa * 255) << 24) | (m(2) << 16) | (m(1) << 8) | m(0)) >>> 0;
}

// ---------- đối chiếu: chỉ dùng file PNG vừa ghi + manifest ----------
const loaded = new Map();
const image = (name) => {
  if (!loaded.has(name)) loaded.set(name, P.load(path.join(OUT, table[name].file)));
  return loaded.get(name);
};
function rebuild(t, stack) {
  const out = empty();
  for (const l of layers)
    for (const it of l.items) {
      const a = table[it.asset];
      let x = it.x, y = it.y, f = it.frame || 0, flip = it.flip;
      if (it.track) [x, y, f, flip] = it.track[t % it.track.length];
      else if (it.seq) f = it.seq[t % it.seq.length];
      const img = image(it.asset), fw = a.frameWidth || a.width, fh = a.frameHeight || a.height, cols = a.columns || 1;
      const sx = (f % cols) * fw, sy = Math.floor(f / cols) * fh;
      for (let j = 0; j < fh; j++)
        for (let i = 0; i < fw; i++) {
          const v = img.px[(sy + j) * img.w + sx + (flip ? fw - 1 - i : i)];
          const px = x + i, py = y + j;
          if (!(v >>> 24) || px < 0 || py < 0 || px >= W || py >= H) continue;
          over(out, py * W + px, v);
          if (it.shadow && stack) stack[py * W + px]++;
        }
    }
  return out;
}
let worst = 0;
for (const t of [0, 5, 17, 30, 41, 55, 80, 95]) {
  const stack = new Uint8Array(W * H), a = beach.frame(t), b = rebuild(t, stack);
  let off = 0, overlap = 0;
  for (let i = 0; i < a.px.length; i++) {
    const x = P.unpack(a.px[i]), y = P.unpack(b.px[i]);
    if (Math.max(...x.map((v, k) => Math.abs(v - y[k]))) <= 4) continue;
    if (stack[i] > 1) overlap++;
    else off++;
  }
  worst = Math.max(worst, off);
  console.log(`khung ${t}: lệch ${off} điểm ngoài chỗ bóng chồng nhau, ${overlap} điểm ở chỗ bóng chồng`);
}

// ---------- manifest ----------
for (const a of Object.values(table)) a.file = a.file.replace(/\.png$/, ".webp");
const json = [
  "{",
  `  "map": ${JSON.stringify({ width: W, height: H, origin: [OX, OY], tile: 16, fps: FPS, loopFrames: T })},`,
  '  "assets": {',
  Object.keys(table).sort().map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(table[k])}`).join(",\n"),
  "  },",
  '  "layers": [',
  layers.map((l) => `    { "id": ${JSON.stringify(l.id)}, "need": ${JSON.stringify(l.need)}, "items": [\n` + l.items.map((i) => "      " + JSON.stringify(i)).join(",\n") + "\n    ] }").join(",\n"),
  "  ]",
  "}",
].join("\n");
JSON.parse(json);
fs.writeFileSync(path.join(OUT, "manifest.json"), json + "\n");

// ---------- bảng xem trước ----------
const label = (name) => name.replace(/^beach_/, "").replace(/_/g, "-");
const cells = [...assets].filter(([, a]) => a.dir !== "shadows" && a.frames[0].w <= 120).sort(([a], [b]) => a.localeCompare(b))
  .map(([name, a]) => ({ buf: a.frames[0], label: label(name) + (a.frames.length > 1 ? " (" + a.frames.length + ")" : ""), scale: 3 }));
P.save(P.sheet(cells, { cols: 7, bg: [40, 38, 56], check: [[70, 68, 92], [60, 58, 80]] }), path.join(__dirname, "assets_preview.png"));

// đổi sang WebP không mất dữ liệu theo chuẩn dự án
execFileSync("python3", [path.join(ROOT, "scripts/to_webp.py"), ...files]);

const count = (d) => [...assets.values()].filter((a) => a.dir === d).length;
console.log("asset:", assets.size, "|", ["ground", "structures", "props", "chars", "fx", "shadows"].map((d) => d + " " + count(d)).join(", "), "| lệch nhiều nhất:", worst);
