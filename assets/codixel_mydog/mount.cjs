// Sheet chó cưỡi cho game: 3 hướng, đứng / đi / kiệu / phi. Chạy: node assets/codixel_mydog/mount.cjs
const path = require("path");
const { P, compose, raster, volume, poly, ell, cap, any, line } = require("./build.cjs");
const { dog, GAIT, foot, bodyBob, W, H, GROUND } = require("./ride.cjs");
const PAD = 3;
const COLS = [["stand", 1], ["walk", 8], ["trot", 6], ["run", 6]];

const part = (fn, o = {}) => {
  const mat = o.mat || "fur", m = raster(fn, W, H), vol = volume(m, W, H, o.rad ?? 3);
  const base = o.lv ?? (mat === "fur" ? 3.25 : 2.2), k = o.k ?? (mat === "fur" ? 2.8 : 2.4);
  return { m, mat, range: o.range || (mat === "fur" ? [2, 4] : [1, 3]), crease: o.crease ?? 0, strip: o.strip, val: (x, y) => base + (vol(x, y) - 0.48) * k };
};
const lifts = (gait, f) => {
  const g = GAIT[gait], t = f / g.n;
  return Object.fromEntries(Object.entries(g.phase).map(([n, ph]) => [n, Math.round(foot(g, (t + ph) % 1)[1])]));
};
const bow = (b) => [
  part(poly([[32, 32 + b], [24, 29 + b], [24, 37 + b], [31, 35 + b]]), { mat: "red", crease: 1, lv: 2.6, range: [1, 4] }),
  part(poly([[34, 32 + b], [42, 29 + b], [42, 37 + b], [35, 35 + b]]), { mat: "red", crease: 1, lv: 2.3, range: [1, 4] }),
  part(ell(33, 33 + b, 2.4, 2.4), { mat: "red", crease: 1, lv: 2.8, range: [1, 4] }),
  part(poly([[30.5, 35 + b], [35.5, 35 + b], [36, 40 + b], [30, 40 + b]]), { mat: "tag", crease: 1, k: 1 }),
];

// nhìn từ phía trước (đi xuống): lớp sau = thân + chân, lớp trước = đầu + nơ
function down(gait, f) {
  const u = lifts(gait, f), b = bodyBob(gait, f);
  const fore = (x, up) => part(any(cap(x, 30 + b, x, GROUND - 2.5 - up, 4.2, 3), ell(x, GROUND - 2 - up, 4.2, 2.6)), { rad: 2, crease: 2, lv: 3.3 });
  const hind = (x, px, up) => part(any(ell(x, 31 + b, 7, 8), ell(px, GROUND - 2.5 - up, 3.6, 2.4)), { rad: 3, lv: 2.5, range: [1, 3], crease: 1 });
  const paws = [[27, GROUND - 2 - u.fn], [39, GROUND - 2 - u.ff]];
  const back = compose(W, H, [
    hind(22, 19.5, u.hf), hind(44, 46.5, u.hn),
    part(ell(33, 27 + b, 13.5, 12), { rad: 5, crease: 1, strip: 0.3 }),
    fore(27, u.fn), fore(39, u.ff),
  ], (set) => {
    for (const [x, y] of paws) line(set, [[x - 1, Math.round(y) + 1], [x - 1, Math.round(y) + 2], [x + 1, Math.round(y) + 1], [x + 1, Math.round(y) + 2]], "fur", 1);
  }, {}, PAD);
  const front = compose(W, H, [
    part(poly([[21.5, 15 + b], [23, 4.5 + b], [25, 4.5 + b], [31, 11 + b]]), { rad: 2, lv: 3.1 }),
    part(poly([[44.5, 15 + b], [43, 4.5 + b], [41, 4.5 + b], [35, 11 + b]]), { rad: 2, lv: 2.9 }),
    part(any(ell(33, 19 + b, 12, 10.5), ell(33, 22.5 + b, 13, 7)), { rad: 4, crease: 2, lv: 3.45 }),
    part(ell(33, 25 + b, 6, 4.6), { rad: 3, lv: 3.7, crease: 0 }),
    ...bow(b),
  ], (set) => {
    const L = (pts, m, l) => line(set, pts.map(([x, y]) => [x, y + b]), m, l);
    L([[24, 7], [24, 8], [24, 9], [25, 9], [25, 10], [26, 10], [25, 11], [26, 11]], "pink", 2);
    L([[42, 7], [42, 8], [42, 9], [41, 9], [41, 10], [40, 10], [41, 11], [40, 11]], "pink", 2);
    L([[27, 18], [28, 18], [27, 19], [28, 19], [38, 18], [39, 18], [38, 19], [39, 19]], "nose", 0);
    L([[28, 18], [39, 18]], "tag", 3);
    L([[32, 22], [33, 22], [34, 22]], "nose", 2); L([[31, 23], [32, 23], [33, 23], [34, 23], [35, 23]], "nose", 1); L([[32, 24], [33, 24], [34, 24]], "nose", 0);
    L([[33, 25], [33, 26], [32, 27], [31, 27], [34, 27], [35, 27]], "fur", 1);
    L([[32, 38], [33, 37], [33, 38], [34, 38]], "green", 1); L([[32, 39], [34, 39]], "red", 2);
  }, {}, PAD);
  return [back, front];
}

// nhìn từ phía sau (đi lên): lớp sau = đầu + thân + chân, lớp trước = đuôi cuộn
function up(gait, f) {
  const u = lifts(gait, f), b = bodyBob(gait, f);
  const hind = (x, lift) => part(any(cap(x, 31 + b, x, GROUND - 2.5 - lift, 5.2, 3), ell(x, GROUND - 2 - lift, 4.2, 2.6)), { rad: 2, crease: 2, lv: 3.2 });
  const paw = (x, lift) => part(ell(x, GROUND - 3 - lift, 3.6, 2.6), { rad: 2, lv: 2, range: [1, 3] });
  const back = compose(W, H, [
    paw(21, u.ff), paw(45, u.fn),
    part(poly([[22, 14 + b], [24, 4.5 + b], [26, 4.5 + b], [31, 11 + b]]), { rad: 2, lv: 2.9 }),
    part(poly([[44, 14 + b], [42, 4.5 + b], [40, 4.5 + b], [35, 11 + b]]), { rad: 2, lv: 2.6 }),
    part(ell(33, 17 + b, 11, 9.5), { rad: 4, lv: 3.3 }),
    part(any(ell(33, 27 + b, 14, 11.5), ell(33, 31 + b, 15, 9.5)), { rad: 5, crease: 2, strip: 0.3 }),
    hind(25, u.hf), hind(41, u.hn),
    part(poly([[19.5, 21 + b], [33, 23 + b], [46.5, 21 + b], [47, 25 + b], [33, 27.5 + b], [19, 25 + b]]), { mat: "red", crease: 1 }),
  ], (set) => {
    const L = (pts, m, l) => line(set, pts.map(([x, y]) => [x, y + b]), m, l);
    L([[21, 23], [25, 24], [29, 25], [33, 25], [37, 25], [41, 24], [45, 23]], "gold", 1);
    for (const [x, lift] of [[25, u.hf], [41, u.hn]]) { const y = Math.round(GROUND - 1 - lift); line(set, [[x, y], [x, y + 1]], "fur", 1); }
  }, {}, PAD);
  const front = compose(W, H, [
    part(any(cap(33, 36 + b, 27.5, 31 + b, 4, 4), cap(27.5, 31 + b, 29.5, 25.5 + b, 4, 3.8), cap(29.5, 25.5 + b, 37, 24.5 + b, 3.8, 3.4), cap(37, 24.5 + b, 39.5, 30 + b, 3.4, 2.4)), { rad: 2, lv: 3.45 }),
  ], (set) => { line(set, [[33, 31 + b], [33, 30 + b], [34, 29 + b], [35, 30 + b]], "fur", 2); }, {}, PAD);
  return [back, front];
}

const side = (gait, f) => [dog(gait, f, PAD).img, null];
const views = [side, down, up];
const probe = dog("stand", 0, PAD).img, FW = probe.w, FH = probe.h;
const ncols = COLS.reduce((a, [, n]) => a + n, 0);
const sheet = new P.Buf(FW * ncols, FH * 5); // hàng: side, down-sau, down-trước, up-sau, up-trước
let col = 0, issues = 0;
for (const [gait, n] of COLS) for (let f = 0; f < n; f++, col++) {
  views.forEach((view, v) => {
    view(gait, f).forEach((img, layer) => {
      if (img) sheet.sprite(img, col * FW, (v === 0 ? 0 : 1 + (v - 1) * 2 + layer) * FH);
    });
  });
}
P.save(sheet, path.join(__dirname, "dog_mount_sheet.png"));
console.log("khung", FW + "x" + FH, "cot", ncols, "sheet", sheet.w + "x" + sheet.h);
