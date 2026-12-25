// Tòa quán dựng bằng đúng bộ sinh nhà gỗ của game, để cùng góc nhìn với các nhà khác.
// Chỉ đọc ../codixel_log_houses, không sửa gì trong đó.
const { render, PADX, HEAD } = require("../codixel_log_houses/house.cjs");
const P = require("./pixel.js");

const DOOR_X = 72;                                   // giữa cửa, theo toạ độ thân nhà
const spec = require("../codixel_log_houses/specs.cjs").find((s) => s.name === "house_cafe");

// sheet: mỗi hàng một độ mở cửa (0..3), 8 cột là vòng khói, đèn, biển đung đưa
const COLS = 8, TAU = Math.PI * 2;
function bake() {
  const rows = [0, 1, 2, 3].map((open) => Array.from({ length: COLS }, (_, f) => {
    const breath = f >= 3 && f <= 6 ? 1 : 0;
    const b = render(spec, {
      open, breath, wind: f / COLS, smoke: f / COLS, sway: Math.sin((TAU * f) / COLS) * 1.3,
      glow: [0, 1, 2].map((k) => 0.62 + 0.3 * Math.sin((TAU * f) / COLS + k * 2.1)),
    });
    const out = new P.Buf(b.w, b.h);
    out.px.set(b.px);
    return out;
  }));
  const fw = rows[0][0].w, fh = rows[0][0].h, sheet = new P.Buf(fw * COLS, fh * rows.length);
  rows.forEach((row, r) => row.forEach((fr, f) => {
    for (let y = 0; y < fh; y++) sheet.px.set(fr.px.subarray(y * fw, (y + 1) * fw), (r * fh + y) * sheet.w + f * fw);
  }));
  // chỗ đặt trong cảnh: giữa cửa trùng lối đi x = 150, bậc cửa ở hàng 162
  return { sheet, info: { fw, fh, x: 150 - DOOR_X - PADX, y: 162 - (spec.h - 5 + 3) - HEAD } };
}
module.exports = { bake, spec };
