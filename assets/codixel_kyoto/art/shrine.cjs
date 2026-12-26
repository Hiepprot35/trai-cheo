// Chính điện Kyoto, vẽ bằng codixel: node shrine.cjs -> shrine.png (bản duyệt, chưa vào game)
'use strict';
const L = require('../../codixel_shared/kit.cjs');
const { H, WOOD, STONE, MOSS, GLOW, hash, TILE, RED, DARK, PLASTER, GOLD } = L;

const W = 276, HH = 226, CX = 138;
const K = L.kit(W, HH, CX), { b, px, box, bd } = K;

/* ---------- mái chính ---------- */
const RIDGE = 30, EAVE = 134, TOPHALF = 74, LOWHALF = 134, LIFT = 17;
const eaveY = x => Math.round(EAVE - LIFT * Math.pow(Math.min(1, Math.abs(x - CX) / LOWHALF), 3.2));
const mainRoof = () => K.roof({ ridge: RIDGE, eave: EAVE, topHalf: TOPHALF, lowHalf: LOWHALF, lift: LIFT });

/* ---------- đầu hồi giữa và nóc ---------- */
function gable() {
  const apex = 66, base = 120, half = 50;
  for (let x = CX - half - 10; x <= CX + half + 10; x++) {
    const t = Math.abs(x - CX) / (half + 10);
    const yf = Math.round(apex + (base - apex) * (t * 0.75 + t * t * 0.25));
    for (let y = yf - 22; y < yf; y++) {                        // mặt mái của đầu hồi chạy ngược lên
      const u = yf - y, col = (Math.abs(x - CX) + 2) % 7;
      let v = (x < CX ? 3.1 : 2.0) + (col === 0 ? -1.4 : col === 2 ? 0.9 : 0) + (u % 8 === 0 ? -0.8 : 0);
      px(x, y, bd(TILE, v, x, y));
    }
    box(x, yf - 23, 1, 2, TILE[4]);
    box(x, yf, 1, 3, DARK[1]); box(x, yf + 3, 1, 2, GOLD[x < CX ? 4 : 3]); box(x, yf + 5, 1, 3, DARK[2]);
    if (Math.abs(x - CX) <= half - 8) for (let y = yf + 8; y < base; y++) {
      let v = 4.1 - (x - CX) / half * 0.6 - (y < yf + 12 ? 1.5 : 0);
      px(x, y, bd(PLASTER, v, x, y));
    }
  }
  box(CX - 34, base - 3, 68, 3, RED[2]); box(CX - 34, base - 3, 68, 1, RED[4]);
  for (const dx of [-26, -16, 13, 23]) {                        // trụ ngắn đỡ xà đầu hồi
    const h = Math.abs(dx + 1.5) > 20 ? 9 : 16;
    box(CX + dx, base - 3 - h, 4, h, RED[2]); box(CX + dx, base - 3 - h, 1, h, RED[4]);
    box(CX + dx - 1, base - 5 - h, 6, 2, GOLD[3]);
  }
  for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) {  // huy hiệu cúc vàng
    const d = Math.hypot(i, j), a = Math.atan2(j, i);
    if (d > 9.3) continue;
    const t = d > 8.2 ? 1 : d < 2.6 ? 5 : Math.cos(a * 12) > 0.2 ? (i + j < 0 ? 4 : 3) : 2;
    px(CX + i, base - 17 + j, GOLD[t]);
  }
  for (let y = 36; y < apex - 3; y++) { box(CX - 4, y, 8, 1, TILE[2]); box(CX - 4, y, 2, 1, TILE[4]); box(CX + 3, y, 1, 1, TILE[0]); }
  box(CX - 7, apex - 5, 14, 9, TILE[1]); box(CX - 5, apex - 3, 10, 5, GOLD[3]); box(CX - 5, apex - 3, 10, 1, GOLD[5]);
}
function ridge() {
  const x0 = CX - TOPHALF - 4, w = TOPHALF * 2 + 8;
  box(x0, 22, w, 15, TILE[1]);
  box(x0, 22, w, 3, TILE[4]); box(x0, 25, w, 1, TILE[5]); box(x0, 36, w, 2, TILE[0]);
  for (let x = x0 + 4; x < x0 + w - 4; x += 8) { box(x, 28, 5, 6, TILE[3]); box(x, 28, 5, 1, TILE[5]); box(x + 4, 29, 1, 5, TILE[0]); }
  for (const s of [-1, 1]) {                                     // đuôi cá vàng (shibi)
    const ex = CX + s * (TOPHALF + 2);
    for (let i = 0; i < 17; i++) {
      const w2 = i < 6 ? 11 : 9 - Math.floor((i - 6) / 2), off = -s * Math.floor(i * i / 34);
      box(ex - Math.floor(w2 / 2) + off, 24 - i, Math.max(2, w2), 1, GOLD[i % 4 === 0 ? 2 : 3]);
      box(ex - Math.floor(w2 / 2) + off, 24 - i, 2, 1, GOLD[5]);
    }
  }
}

/* ---------- thân điện ---------- */
const FLOOR = 190;
function walls() {
  const x0 = 34, x1 = 242, y0 = 134;
  for (let y = y0; y < FLOOR; y++) for (let x = x0; x < x1; x++) {
    let v = 4.2 - (x - x0) / (x1 - x0) * 0.8 - (y < eaveY(x) + 22 ? 1.6 : 0);
    px(x, y, bd(PLASTER, v, x, y));
  }
  const beam = (y, h) => { box(x0, y, x1 - x0, h, RED[2]); box(x0, y, x1 - x0, 1, RED[4]); box(x0, y + h - 1, x1 - x0, 1, RED[0]); };
  beam(150, 6); beam(FLOOR - 6, 6);
  for (const x of [48, 76, 176, 204]) {                          // cửa lưới giấy sáng đèn
    box(x, 160, 24, 26, DARK[1]);
    for (let j = 0; j < 22; j++) for (let i = 0; i < 20; i++) px(x + 2 + i, 162 + j, bd(GLOW, 3.9 - j / 12, i, j));
    for (let i = 6; i < 22; i += 6) box(x + i, 162, 1, 22, DARK[2]);
    for (let j = 6; j < 22; j += 6) box(x + 2, 162 + j, 20, 1, DARK[2]);
    box(x, 160, 24, 1, DARK[4]);
  }
  box(106, 156, 64, 34, DARK[0]);                                // gian giữa mở
  for (let x = 110; x < 168; x += 7) box(x, 158, 2, 26, DARK[1]);
  box(126, 164, 24, 12, GOLD[1]); box(128, 166, 20, 8, GOLD[2]); for (let x = 130; x < 148; x += 5) box(x, 168, 2, 4, GOLD[5]);
  box(122, 178, 32, 12, WOOD.honey[2]); box(122, 178, 32, 3, WOOD.honey[4]);     // hòm công đức
  for (let x = 125; x < 152; x += 4) box(x, 179, 2, 2, DARK[0]);
  for (const x of [34, 68, 100, 170, 202, 234]) {                // cột son
    for (let i = 0; i < 8; i++) box(x + i, 148, 1, FLOOR - 148, RED[[3, 4, 4, 3, 3, 2, 1, 0][i]]);
    box(x - 2, 146, 12, 4, DARK[2]); box(x - 2, 146, 12, 1, DARK[4]);
    box(x, 154, 8, 3, GOLD[3]); box(x, 154, 8, 1, GOLD[5]);
    box(x - 1, FLOOR - 5, 10, 5, STONE[2]); box(x - 1, FLOOR - 5, 10, 1, STONE[5]);
  }
  for (let x = 102; x <= 174; x++) {                             // dây thừng thiêng
    const t = (x - 102) / 72, y = Math.round(150 + Math.sin(Math.PI * t) * 9), th = Math.round(3 + Math.sin(Math.PI * t) * 3);
    box(x, y, 1, th, WOOD.birch[(x + y) % 5 < 2 ? 2 : 4]); px(x, y, WOOD.birch[5]); px(x, y + th, WOOD.birch[0]);
  }
  for (const x of [112, 126, 150, 164]) for (let i = 0; i < 3; i++) {  // giấy shide gấp
    const y = 160 + i * 4 + (x > 118 && x < 158 ? 3 : 0);
    box(x + (i % 2) * 3 - 1, y, 4, 4, PLASTER[5]); box(x + (i % 2) * 3 - 1, y + 3, 4, 1, PLASTER[2]);
  }
  box(137, 156, 3, 10, WOOD.birch[1]); box(133, 160, 11, 9, GOLD[3]); box(135, 160, 3, 7, GOLD[5]); box(133, 168, 11, 2, GOLD[1]);
}
function base() {
  H.foundation(b, 20, 256, FLOOR, FLOOR + 9);
  box(20, FLOOR, 236, 2, WOOD.honey[4]); box(20, FLOOR + 2, 236, 2, WOOD.honey[1]);
  for (const [x0, x1] of [[20, 100], [176, 256]]) {              // lan can son
    box(x0, FLOOR - 13, x1 - x0, 3, RED[2]); box(x0, FLOOR - 13, x1 - x0, 1, RED[4]);
    box(x0, FLOOR - 6, x1 - x0, 2, RED[1]);
    for (let x = x0; x < x1; x += 13) { box(x, FLOOR - 15, 4, 17, RED[2]); box(x, FLOOR - 15, 1, 17, RED[4]); box(x, FLOOR - 18, 4, 3, GOLD[3]); px(x + 1, FLOOR - 18, GOLD[5]); }
  }
  for (let i = 0; i < 4; i++) {                                  // thềm đá
    const half = 40 + i * 5, y = FLOOR + i * 7;
    box(CX - half, y, half * 2, 3, STONE[i ? 4 : 5]); box(CX - half, y, half * 2, 1, STONE[5]);
    box(CX - half, y + 3, half * 2, 4, STONE[2]); box(CX - half, y + 6, half * 2, 1, STONE[1]);
    for (let x = CX - half + 9 + (i % 2) * 11; x < CX + half - 3; x += 23) box(x, y + 3, 1, 3, STONE[1]);
  }
  for (let k = 0; k < 130; k++) {                                // rêu chân móng
    const x = 20 + Math.floor(hash(k, 1) * 236), y = FLOOR + 9 - Math.floor(hash(k, 2) ** 2 * 7);
    if (Math.abs(x - CX) > 56) box(x, y, 2, 1, MOSS[1 + (k % 3)]);
  }
}

walls(); base(); mainRoof(); gable(); ridge();
for (let k = 0; k < 90; k++) {                                   // rêu trên mái
  const y = 100 + Math.floor(hash(k, 7) * 22), x = CX + (k % 2 ? 1 : -1) * (60 + Math.floor(hash(k, 8) * 45));
  box(x, y, 2 + (k % 2), 1, MOSS[1 + (k % 3)]);
}
K.save('shrine.png');
