// Đưa quán vào game: sheet nhà cà phê + bàn ghế sân. Chạy: node assets/codixel_cafe/export_game.cjs
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const P = require("./pixel.js");
const { bake, SPECS } = require("../codixel_log_houses/bake.cjs");
const { table, chair, lamp, plant, fence, sideFence, gatePost, catSit, FUR, C, mul, set, box } = require("./cafe.js").parts;

const ROOT = path.join(__dirname, "../..");
const pngs = [];

// 1. nhà: cùng định dạng 8 cột x 5 hàng như các nhà khác; chỉ đụng tới house_cafe
const spec = SPECS.find((s) => s.name === "house_cafe");
const rows = bake(spec);
const sheetPng = path.join(ROOT, "assets/images/buildings/log/house_cafe_sheet.png");
fs.copyFileSync(path.join(ROOT, "assets/codixel_log_houses/house_cafe_sheet.png"), sheetPng);
pngs.push(sheetPng);
const fr = rows[0][0], dataFile = path.join(ROOT, "src/maps/farm/logHousesData.js");
const meta = `  house_cafe: ${JSON.stringify({ fw: fr.w, fh: fr.h, bodyW: spec.w, bodyH: spec.h, door: fr.door })},`;
const data = fs.readFileSync(dataFile, "utf8");
if (!/^  house_cafe: .*$/m.test(data)) throw new Error("không thấy dòng house_cafe trong logHousesData.js");
fs.writeFileSync(dataFile, data.replace(/^  house_cafe: .*$/m, meta));

// 2. bàn, ghế, ly tách rời để khách ngồi vào giữa; cùng một khung 96x64, chân bàn ở (48, 58)
const dir = path.join(ROOT, "assets/images/props/cafe");
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const CX = 96, BASE = 100;                                  // hàm vẽ của bản chơi cần buffer cỡ cả cảnh
const draw = (fn) => { const b = new P.Buf(384, 288); fn(b); return b; };
const shadow = (b, rx) => {                                 // bóng đổ nhạt xuống cỏ
  for (let y = BASE - 5; y <= BASE + 3; y++) for (let x = CX - 48; x < CX + 48; x++) {
    const d = ((x - CX) / rx) ** 2 + ((y - BASE + 1) / 4.5) ** 2;
    if (d <= 1 && !(b.px[y * b.w + x] >>> 24)) b.px[y * b.w + x] = 0x48261c14;
  }
};
const save = (name, b) => {
  const out = new P.Buf(96, 64);
  for (let y = 0; y < 64; y++) out.px.set(b.px.subarray((BASE - 58 + y) * b.w + CX - 48, (BASE - 58 + y) * b.w + CX + 48), y * 96);
  const png = path.join(dir, `${name}.png`);
  P.save(out, png);
  pngs.push(png);
};
for (const [name, cloth] of [["red", C.pot], ["moss", C.moss]]) {
  save(`cafe_table_${name}`, draw((b) => { table(b, CX, BASE, cloth, [0, 0]); shadow(b, 20); }));
}
for (const [name, side] of [["l", -1], ["r", 1]]) {
  save(`cafe_chair_${name}`, draw((b) => chair(b, CX + side * 29, BASE - 1, side)));
  const bare = draw((b) => table(b, CX, BASE, C.pot, [0, 0]));
  const full = draw((b) => table(b, CX, BASE, C.pot, side < 0 ? [1, 0] : [0, 1]));
  for (let i = 0; i < full.px.length; i++) if (full.px[i] === bare.px[i]) full.px[i] = 0;
  save(`cafe_cup_${name}`, full);
}
// 3. sân hiên: sàn ván, hàng rào, cổng, đèn, chậu cây như bản chơi
const cut = (name, x0, y0, w, h, fn) => {
  const b = draw(fn), out = new P.Buf(w, h);
  for (let y = 0; y < h; y++) out.px.set(b.px.subarray((y0 + y) * b.w + x0, (y0 + y) * b.w + x0 + w), y * w);
  const png = path.join(dir, `${name}.png`);
  P.save(out, png);
  pngs.push(png);
};
const D = C.wood;
// toạ độ cắt trùng toạ độ cảnh bản chơi (preview.png) để src/maps/farm/outdoor.js đặt lại y nguyên
cut("cafe_deck", 0, 0, 372, 114, (b) => {
  for (let y = 0; y < 112; y++) for (let x = 0; x < 372; x++) {
    const row = (y / 8) | 0, v = y % 8, u = (x + 6 + row * 29) % 52;
    const tone = P.hash((x + 6 + row * 29) / 52 | 0, row, 4) < 0.18 ? 2 : 3;
    set(b, x, y, mul(D[v === 7 || u === 0 ? 1 : v === 0 ? tone + 1 : tone], 0.93, 0.9, 0.95));
  }
  box(b, 0, 0, 1, 112, D[0]); box(b, 371, 0, 1, 112, D[0]); box(b, 0, 112, 372, 2, D[1]);
});
cut("cafe_fence_back_l", 6, 144, 66, 20, (b) => fence(b, 8, 68, 146));
cut("cafe_fence_back_r", 322, 144, 60, 20, (b) => fence(b, 324, 378, 146));
cut("cafe_fence_front_l", 4, 251, 124, 20, (b) => fence(b, 6, 126, 253));
cut("cafe_fence_front_r", 174, 251, 206, 20, (b) => fence(b, 176, 380, 253));
cut("cafe_fence_side", 3, 154, 10, 114, (b) => sideFence(b, 6));
cut("cafe_gate_post", 93, 237, 13, 37, (b) => gatePost(b, 100));
cut("cafe_lamp", 92, 38, 17, 66, (b) => lamp(b, 100, 100, -100));              // k rất âm: không vẽ quầng sáng vào ảnh
cut("cafe_plant", 84, 54, 34, 50, (b) => plant(b, 100, 100, 0, false));
cut("cafe_plant_flower", 84, 54, 34, 50, (b) => plant(b, 100, 100, 0, true));
cut("cafe_cat_ginger", 84, 70, 36, 36, (b) => catSit(b, 100, 100, FUR[0], 4, 0));
cut("cafe_cat_grey", 84, 70, 36, 36, (b) => catSit(b, 100, 100, FUR[1], 4, 0.5));
execFileSync("python3", [path.join(ROOT, "scripts/to_webp.py"), ...pngs]);
console.log("đã xuất", meta.trim());
