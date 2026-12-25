// Xem thử hoạt ảnh chó ngủ (bản A). Chạy: node assets/codixel_mydog/anim.cjs
const path = require("path"), fs = require("fs");
const { poseA, P } = require("./build.cjs");
const DIR = __dirname, PAD = 1, N = 40, DELAY = 150; // 40 khung x 150ms = 6s = 2 nhịp thở (20 nhịp/phút)

const breath = (f) => {
  const u = ((f % 20) + 20) % 20;
  return u <= 7 ? P.ease.sine(u / 7) : u <= 17 ? 1 - P.ease.sine((u - 7) / 10) : 0; // hít 1.2s, thở ra 1.5s, nghỉ
};
const FLICK = { 28: 1, 30: 1 }; // vẫy tai trái 2 cái
const poseAt = (f) => ({
  lift: breath(f) >= 0.4 ? 1 : 0,       // lưng
  bow: breath(f - 1) >= 0.5 ? 1 : 0,    // nơ đi sau lưng 1 khung
  tag: breath(f - 2) >= 0.6 ? 1 : 0,    // thẻ đi sau nơ
  ear: FLICK[f] || 0,
});
const frames = Array.from({ length: N }, (_, f) => poseA(poseAt(f), PAD));

// ---------- xương ----------
const rest = frames[0], K = 62 / 1320;
const J = (x, y) => [Math.round(x * K) + 1, Math.round(y * K) + 1 + PAD];
const BONES = [ // tên, cha, khớp, đầu mút, màu, có cử động
  ["body", null, [230, 470], [900, 300], [90, 170, 255]],
  ["bow", "body", [690, 300], [690, 40], [255, 90, 200]],
  ["tag", "bow", [640, 245], [545, 430], [255, 210, 60]],
  ["head", "body", [960, 500], [820, 840], [120, 220, 120]],
  ["ear_l", "head", [720, 545], [590, 450], [255, 140, 60]],
  ["ear_r", "head", [1085, 665], [1215, 610], [180, 120, 255]],
  ["fore_l", "body", [460, 650], [545, 885], [60, 220, 220]],
  ["fore_r", "body", [1100, 690], [1260, 835], [230, 80, 80]],
  ["hind", "body", [210, 500], [170, 610], [170, 170, 90]],
];
const rig = new P.Rig(rest);
for (const [n, par, a, b] of BONES) rig.bone(n, par, ...J(...a), ...J(...b));
const S = 7;
const bonesImg = P.ruler(rest, S, { step: 8 });
rig.drawBones(bonesImg, 0, 0, {}, { scale: S });

const color = Object.fromEntries(BONES.map((b) => [b[0], b[4]]));
const own = new P.Buf(rest.w, rest.h);
for (let y = 0; y < rest.h; y++) for (let x = 0; x < rest.w; x++) {
  const c = rest.px[y * rest.w + x];
  if (!(c >>> 24)) continue;
  const o = rest.owner[(y - 1) * rest.ow + x - 1];
  own.pset(x, y, o ? P.mix(P.unpack(c), color[o], 0.65) : P.unpack(c));
}
const legend = new P.Buf(76, BONES.length * 12 + 4);
BONES.forEach(([n, , , , c], i) => { legend.rect(2, 3 + i * 12, 12, 13 + i * 12, c); P.text(legend, 16, 3 + i * 12, n.toUpperCase(), [240, 240, 240], 2); });

const bg = [86, 108, 84], check = [[96, 120, 92], [92, 115, 88]];
const show = (f, label) => ({ buf: frames[f], label: label || "KHUNG " + f, scale: 5 });
P.save(P.sheet([
  { buf: bonesImg, label: "XUONG", scale: 1 }, { buf: own, label: "VUNG CUA TUNG XUONG", scale: S }, { buf: legend, scale: 2 },
  show(0, "0 NGHI"), show(3), show(4), show(5),
  show(6), show(8, "8 HIT DAY"), show(14), show(27),
  show(28, "28 VAY TAI"), show(29), show(30, "30 VAY TAI"), show(39, "39 CUOI"),
], { cols: 4, bg, check }), path.join(DIR, "preview_anim.png"));

const flat = frames.map((f) => {
  const b = new P.Buf(f.w + 8, f.h + 6);
  b.clear(bg);
  b.sprite(f, 4, 2);
  return b;
});
fs.writeFileSync(path.join(DIR, "preview_anim.gif"), P.gif(flat, { delay: DELAY, scale: 8 }));

const diff = (a, b) => a.px.reduce((n, c, i) => n + (c !== b.px[i] ? 1 : 0), 0);
const solid = frames[0].px.filter((c) => c >>> 24).length;
const d = frames.map((f, i) => diff(f, frames[(i + 1) % N]));
console.log("max % doi/khung", ((Math.max(...d) / solid) * 100).toFixed(1), "| khung co doi:", d.map((v, i) => (v ? i + ">" + v : "")).filter(Boolean).join(" "));
console.log("lo/nub:", JSON.stringify([...new Set(frames.map((f) => { const e = P.edgeCheck(f); return e.holes.length + "/" + e.nubs.length + "/" + e.strips.length; }))]));
const approved = P.load(path.join(DIR, "dog_pose_64.png"));
let off = 0;
for (let y = 0; y < approved.h; y++) for (let x = 0; x < approved.w; x++) if (approved.get(x, y) !== frames[0].get(x, y + PAD)) off++;
console.log("khung nghi lech ban A da duyet:", off, "px | cuoi->dau:", diff(frames[N - 1], frames[0]));

// ---------- sprite sheet cho game (nền trong suốt, 1x) ----------
const sheet = P.pack(frames, { cols: 8 });
P.save(sheet, path.join(DIR, "dog_sleep_sheet.png"));
const { w: fw, h: fh, cols, rows, count } = sheet.frame;
fs.writeFileSync(path.join(DIR, "dog_sleep_sheet.json"),
  JSON.stringify({ image: "dog_sleep_sheet.png", frameWidth: fw, frameHeight: fh, frames: count, columns: cols, rows, frameDelayMs: DELAY, loop: true }, null, 2) + "\n");
const back = P.load(path.join(DIR, "dog_sleep_sheet.png"));
const bad = frames.filter((f, i) => diff(f, P.crop(back, (i % cols) * fw, ((i / cols) | 0) * fh, fw, fh))).length;
console.log("sheet", back.w + "x" + back.h, "| khung", fw + "x" + fh, "x", count, "| cot", cols, "hang", rows, "| khung sai:", bad, "| px trong suot:", back.px.filter((c) => !(c >>> 24)).length);
