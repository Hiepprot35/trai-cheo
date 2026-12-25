// Chó đi bộ / phi và nhân vật chính cưỡi (góc ngang). Chạy: node assets/codixel_mydog/ride.cjs
const path = require("path"), fs = require("fs");
const { P, compose, raster, volume, poly, ell, cap, any, line } = require("./build.cjs");
const DIR = __dirname, W = 66, H = 46, TOP = 16, GROUND = 43.5;

// ---------- dáng chân ----------
// pha đặt chân: đi bộ 4 nhịp (sau-xa, trước-xa, sau-gần, trước-gần), phi: hai chân sau rồi hai chân trước
const GAIT = {
  walk: { n: 8, duty: 0.62, A: 5.5, lift: 3, phase: { hf: 0, ff: 0.25, hn: 0.5, fn: 0.75 } },
  trot: { n: 6, duty: 0.42, A: 8, lift: 4, phase: { hn: 0, ff: 0, hf: 0.5, fn: 0.5 } },
  run: { n: 6, duty: 0.32, A: 9.5, lift: 5, phase: { hn: 0, hf: 0.1, fn: 0.5, ff: 0.62 } },
  stand: { n: 1, duty: 1, A: 0, lift: 0, phase: { hf: 0, ff: 0, hn: 0, fn: 0 } },
};
const foot = (g, u) => { // x lệch so với hông, độ nhấc
  if (u < g.duty) return [g.A * (1 - (2 * u) / g.duty), 0];
  const s = (u - g.duty) / (1 - g.duty);
  return [-g.A + 2 * g.A * P.ease.sine(s), Math.sin(Math.PI * s) * g.lift];
};
const bodyBob = (gait, f) => {
  if (gait === "walk") return [0, 1, 0, 0, 0, 1, 0, 0][f];  // nhún 2 lần mỗi chu kỳ
  if (gait === "run") return [1, 0, -1, -2, -1, 1][f];      // âm = bay lên
  if (gait === "trot") return [0, -1, 0, 0, -1, 0][f];
  return 0;
};

function dog(gait, f, pad = TOP) {
  const g = GAIT[gait], t = f / g.n, b = bodyBob(gait, f);
  const hb = gait === "run" ? [1, 1, 0, -1, -1, 0][f] : 0; // đầu gật ngược nhịp
  const part = (fn, o = {}) => {
    const mat = o.mat || "fur", m = raster(fn, W, H), vol = volume(m, W, H, o.rad ?? 3);
    const base = o.lv ?? (mat === "fur" ? 3.25 : 2.2), k = o.k ?? (mat === "fur" ? 2.8 : 2.4);
    return { m, mat, range: o.range || (mat === "fur" ? [2, 4] : [1, 3]), crease: o.crease ?? 0, strip: o.strip, val: (x, y) => base + (vol(x, y) - 0.48) * k };
  };
  const paws = [];
  const leg = (name, hx, hy, hind, far) => {
    const [dx, up] = foot(g, (t + g.phase[name]) % 1);
    const fx = hx + dx + (hind ? -0.5 : 1), fy = GROUND - 2 - up;
    const k = P.ik(hx, hy + b, fx, fy, 7.2, 7, hind ? 1 : -1);
    paws.push([Math.round(fx + 1.5), Math.round(fy)]);
    return part(any(cap(hx, hy + b, k[0], k[1], hind ? 5 : 3.8, 2.8), cap(k[0], k[1], fx, fy, 2.8, 2.3), ell(fx + 1.2, fy + 0.3, 3.3, 2.2)),
      far ? { rad: 2, lv: 1.9, k: 1.4, range: [1, 2], crease: 2 } : { rad: 2, lv: 3.2, crease: 2 });
  };
  const y = (v) => v + b, hy = (v) => v + b + hb;
  const parts = [
    leg("hf", 19, 30, true, true), leg("ff", 38, 30, false, true),
    // đuôi cuộn lên lưng
    part(any(cap(13, y(22), 7, y(16), 4, 4), cap(7, y(16), 9, y(10), 4, 3.6), cap(9, y(10), 15, y(10), 3.6, 3), cap(15, y(10), 17, y(14), 3, 2.2)), { rad: 2, lv: 3.4 }),
    part(poly([[50, hy(11)], [53, hy(2.5)], [55, hy(3)], [58, hy(10)]]), { rad: 2, lv: 2.4, range: [2, 3] }), // tai xa
    part(any(ell(23, y(26), 13, 10), ell(34, y(26), 11, 10.5), cap(20, y(29), 37, y(29), 7)), { rad: 6, strip: 0.3, crease: 1 }), // thân
    part(ell(18, y(27), 9, 9.5), { rad: 4, crease: 1, lv: 3.3 }),                       // đùi sau
    leg("hn", 16, 30, true, false), leg("fn", 41, 30, false, false),
    part(cap(38, y(24), 47, hy(16), 8, 7.5), { rad: 4, crease: 1, lv: 3.35 }),          // cổ
    // đai nơ đỏ quanh bụng (làm yên)
    part(poly([[24, y(15.5)], [30, y(15.5)], [32, y(22)], [32, y(30)], [29.5, y(36.5)], [25, y(36)], [27, y(30)], [27, y(22)]]), { mat: "red", crease: 1 }),
    part(any(ell(49, hy(15), 9.5, 9), ell(46, hy(19), 7, 6)), { rad: 4, crease: 2, lv: 3.45 }), // đầu
    part(any(ell(56, hy(18.5), 5.2, 4.2), cap(52, hy(16.5), 57, hy(18), 4.4, 3.5)), { rad: 3, lv: 3.6 }), // mõm
    part(poly([[41, hy(11)], [42, hy(1.5)], [44, hy(1.5)], [50, hy(8)]]), { rad: 2, crease: 2, lv: 3.1 }), // tai gần
    // nơ + thẻ ở cổ
    part(poly([[43, hy(23)], [37, hy(20)], [36, hy(26)], [42, hy(25)]]), { mat: "red", crease: 2, lv: 2.6, range: [1, 4] }),
    part(poly([[45, hy(23)], [50, hy(21)], [50.5, hy(27)], [45, hy(25.5)]]), { mat: "red", crease: 2, lv: 2.3, range: [1, 4] }),
    part(ell(44, hy(24), 2.2, 2.2), { mat: "red", crease: 1, lv: 2.8, range: [1, 4] }),
    part(poly([[42.5, hy(26)], [46.5, hy(26)], [47, hy(31)], [42, hy(31)]]), { mat: "tag", crease: 1, k: 1 }),
  ];
  const d = compose(W, H, parts, (set) => {
    const L = (pts, m, l) => line(set, pts.map(([x, v]) => [x, v + b + hb]), m, l);
    const B = (pts, m, l) => line(set, pts.map(([x, v]) => [x, v + b]), m, l);
    L([[43, 4], [43, 5], [43, 6], [44, 6], [44, 7], [45, 7], [44, 8], [45, 8], [46, 8]], "pink", 2); L([[43, 7], [43, 8]], "pink", 1);
    L([[53, 5], [54, 6], [54, 7]], "pink", 1);
    L([[52, 12], [53, 12], [52, 13], [53, 13]], "nose", 0); L([[53, 12]], "tag", 3); // mắt mở
    L([[59, 16], [60, 16]], "nose", 2); L([[58, 17], [59, 17], [60, 17], [61, 17]], "nose", 1); L([[59, 18], [60, 18]], "nose", 0);
    L([[59, 21], [58, 22], [57, 22], [56, 22], [55, 22], [54, 21]], "fur", 1);
    B([[25, 17], [28, 22], [28, 30], [26, 35]], "gold", 1); B([[29, 17], [31, 22], [31, 30], [29, 34]], "gold", 2);
    B([[29, 23], [29, 29]], "green", 1);
    L([[44, 27], [43, 28], [44, 28], [45, 28]], "green", 1); L([[43, 30], [45, 30]], "red", 2);
    for (const [px, py] of paws.slice(2)) line(set, [[px, py], [px, py + 1]], "fur", 1);
  }, {}, pad);
  return { img: d, b };
}

// ---------- nhân vật chính ngồi trên lưng ----------
const hero = P.load(path.join(DIR, "../codixel_villagers/export/hero.png"));
const cellW = 64, cellH = 64;
const side = P.crop(hero, 12 * cellW, 0, cellW, cellH); // idle, nhìn phải
const hb0 = P.bounds(side);
function rider(gait, f) {
  const d = dog(gait, f);
  const bob = gait === "run" ? bodyBob("run", (f + GAIT.run.n - 1) % GAIT.run.n) : d.b; // người nảy trễ 1 khung
  const out = new P.Buf(d.img.w, d.img.h);
  out.px.set(d.img.px);
  const body = P.crop(side, hb0.x, hb0.y, hb0.w, hb0.h - 7); // bỏ chân, giữ đầu + thân
  const x0 = 18, seatY = TOP + 19 + bob, y0 = seatY - body.h;
  out.sprite(body, x0, y0);
  // chân gần: đùi ngả trước, ống chân và ủng thả bên hông chó
  const px = (x, y, w, h, c) => out.rect(x, y, x + w, y + h, c);
  const hx = x0 + Math.round(body.w / 2) - 1, OL = [46, 26, 40], SKIN = [244, 208, 176], SKIN2 = [214, 164, 140], SKIRT = [70, 74, 104], BOOT = [104, 62, 58], BOOT2 = [140, 90, 76], SOCK = [236, 232, 228];
  px(hx - 2, seatY - 2, 9, 5, OL); px(hx - 1, seatY - 1, 7, 3, SKIRT);
  px(hx + 3, seatY + 1, 5, 7, OL); px(hx + 4, seatY + 2, 3, 3, SKIN); px(hx + 4, seatY + 4, 3, 1, SKIN2); px(hx + 4, seatY + 5, 3, 2, SOCK);
  px(hx + 3, seatY + 7, 7, 5, OL); px(hx + 4, seatY + 8, 4, 3, BOOT); px(hx + 6, seatY + 9, 3, 2, BOOT); px(hx + 4, seatY + 8, 4, 1, BOOT2);
  return out;
}

module.exports = { dog, rider, GAIT, foot, bodyBob, W, H, GROUND };
if (require.main !== module) return;

// ---------- xem thử ----------
const bg = [86, 108, 84], N = 24, DELAY = 60;
const frames = Array.from({ length: N }, (_, i) => {
  const s = new P.Buf(230, H + TOP + 8);
  s.clear(bg);
  const gy = TOP + 45;
  s.rect(0, gy, s.w, s.h, [72, 94, 70]);
  // vạch đất trôi đúng tốc độ để soi chân có trượt không (px sprite / khung)
  [["walk", 0, 2.2], ["walk", 76, 2.2], ["run", 154, 8.8]].forEach(([, x, v]) => {
    for (let k = 0; k < 5; k++) { const px = x + ((((k * 16 - i * v) % 72) + 72) % 72); s.rect(px, gy + 2, px + 3, gy + 3, [112, 134, 100]); }
  });
  s.sprite(dog("walk", i % 8).img, 2, 0);
  s.sprite(rider("walk", i % 8), 78, 0);
  s.sprite(rider("run", i % 6), 156, 0);
  return s;
});
fs.writeFileSync(path.join(DIR, "preview_ride.gif"), P.gif(frames, { delay: DELAY, scale: 5 }));

const cells = [];
for (let f = 0; f < 8; f++) cells.push({ buf: rider("walk", f), label: "DI " + f, scale: 4 });
for (let f = 0; f < 6; f++) cells.push({ buf: rider("run", f), label: "PHI " + f, scale: 4 });
const man = new P.Buf(cellW, H + TOP + 2); man.sprite(side, 0, man.h - cellH);
cells.push({ buf: dog("stand", 0).img, label: "CHO DUNG", scale: 4 }, { buf: man, label: "NHAN VAT", scale: 4 });
P.save(P.sheet(cells, { cols: 4, bg, check: [[96, 120, 92], [92, 115, 88]] }), path.join(DIR, "preview_ride.png"));
console.log("hero bounds", JSON.stringify(hb0), "| lo/nub", ["walk", "run"].map((g) => Array.from({ length: GAIT[g].n }, (_, f) => { const e = P.edgeCheck(dog(g, f).img); return e.holes.length + "/" + e.nubs.length; }).join(" ")).join(" || "));
