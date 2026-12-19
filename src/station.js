// cổng torii, đường ray, ga và đoàn tàu kiểu Nhật cho sân chính
export const RAIL_Y = 880;
const RAIL_Y0 = RAIL_Y;
// x: tâm ga, near: chú thích hiển thị trong menu chọn ga
export const STATIONS = [
  { name: 'Ga Tiệm Bánh', x: 300, desc: 'Phía tây, gần tiệm bánh và vườn hoa' },
  { name: 'Ga Nhà Chẻo', x: 768, desc: 'Ở giữa trại, ngay đường lên nhà' },
  { name: 'Ga Quán Cà Phê', x: 1064, desc: 'Phía đông, cạnh quán cà phê' },
  { name: 'Ga Kho', x: 1280, desc: 'Cuối tuyến, gần kho và hồ băng' },
];
export const TORII = [{ x: 176, y: 512 }, { x: 1416, y: 512 }];

const INK = '#2b2320', RED = '#c8402f', RED_D = '#9c2f22', WOOD = '#8a5a35', WOOD_D = '#5a3a22';

// cổng torii đỏ có tuyết phủ trên xà
export function torii() {
  const [c, g] = mk(96, 72);
  R(g, INK, 0, 2, 96, 8); R(g, INK, 0, 0, 8, 4); R(g, INK, 88, 0, 8, 4);
  R(g, '#f4f8ff', 6, 0, 84, 3);
  R(g, RED, 6, 10, 84, 4); R(g, RED_D, 6, 13, 84, 1);
  R(g, RED, 8, 26, 80, 5); R(g, RED_D, 8, 30, 80, 1);
  for (const px of [14, 74]) { R(g, RED, px, 14, 8, 52); R(g, RED_D, px + 6, 14, 2, 52); R(g, INK, px - 2, 64, 12, 6); }
  R(g, INK, 41, 14, 14, 12); R(g, '#e8c14a', 41, 14, 14, 1); R(g, '#e8c14a', 41, 25, 14, 1); R(g, '#e8c14a', 47, 17, 2, 6);
  return c;
}

// đường ray + nền đá dăm + tà vẹt, vẽ thẳng lên ground
export function drawRail(g, w, RAIL_Y = RAIL_Y0) {
  R(g, '#5d626b', 0, RAIL_Y - 10, w, 20);
  for (let x = 0; x < w; x += 7) R(g, '#6f747d', x, RAIL_Y - 10 + ((x * 7) % 5), 2, 1);
  for (let x = 2; x < w; x += 9) R(g, WOOD_D, x, RAIL_Y - 8, 4, 16);
  R(g, '#aeb7c2', 0, RAIL_Y - 5, w, 2); R(g, '#6b7480', 0, RAIL_Y - 3, w, 1);
  R(g, '#aeb7c2', 0, RAIL_Y + 3, w, 2); R(g, '#6b7480', 0, RAIL_Y + 5, w, 1);
  R(g, '#f2f7ff', 0, RAIL_Y - 11, w, 1);
}
// sân ga: ván gỗ, vạch an toàn vàng
export function drawPlatform(g, cx, RAIL_Y = RAIL_Y0) {
  const x = cx - 74, y = RAIL_Y - 30;
  R(g, '#b9a07a', x, y, 148, 20);
  for (let i = 0; i < 148; i += 12) R(g, '#a68a63', x + i, y, 1, 20);
  R(g, '#e8c14a', x, y + 17, 148, 3); R(g, '#c9a02f', x, y + 20, 148, 1);
  R(g, '#f2f7ff', x, y - 1, 148, 1);
}

// mái ga ngói xanh, treo biển tên và hai đèn lồng đỏ
export function stationImg(name) {
  const label = pixText(name.toUpperCase(), '#fff6dc', 8, true);
  const w = Math.max(128, label.width + 36), h = 58;
  const [c, g] = mk(w, h);
  R(g, '#3f5a78', 0, 6, w, 14); R(g, '#2f4660', 0, 18, w, 3);
  for (let x = 0; x < w; x += 6) R(g, '#4d6c8e', x, 8, 5, 3), R(g, '#4d6c8e', x + 3, 13, 5, 3);
  R(g, '#f4f8ff', 4, 2, w - 8, 5); R(g, '#f4f8ff', 0, 5, w, 2);
  R(g, WOOD_D, 6, 21, w - 12, 20); R(g, WOOD, 8, 23, w - 16, 16);
  g.drawImage(label, Math.round((w - label.width) / 2), 27);
  for (const px of [10, w - 14]) { R(g, WOOD_D, px, 41, 4, 17); R(g, INK, px - 1, 55, 6, 3); }
  for (const lx of [16, w - 20]) { R(g, INK, lx + 1, 21, 1, 4); E_(g, lx + 2, 30, 4, 5, '#d8324a'); R(g, '#ffd25a', lx - 1, 25, 6, 1); R(g, '#ffd25a', lx - 1, 35, 6, 1); }
  return { img: c, lanterns: [16, w - 20].map(lx => lx + 2 - w / 2) };
}

// đoàn tàu 3 toa trắng sọc xanh lá và hồng anh đào, mũi tàu quay sang phải
export function trainImg() {
  const CAR = 64, n = 3, w = CAR * n + 4, [c, g] = mk(w, 34);
  for (let i = 0; i < n; i++) {
    const x = i * (CAR + 1), head = i === n - 1;
    R(g, '#e9eef2', x, 4, CAR, 22); R(g, '#c3ccd6', x, 2, CAR, 3); R(g, '#f4f8ff', x + 2, 0, CAR - 4, 3);
    R(g, '#1f8f6a', x, 17, CAR, 4); R(g, '#f4a6b8', x, 21, CAR, 2);
    for (let k = 0; k < 4; k++) R(g, '#ffe9a0', x + 6 + k * 14, 7, 9, 8), R(g, '#8fb7cf', x + 6 + k * 14, 7, 9, 2);
    R(g, '#3a4a5c', x + 28, 5, 6, 20); R(g, '#c3ccd6', x + 30, 5, 2, 20);
    R(g, '#2b3440', x + 4, 26, CAR - 8, 3);
    for (const wx of [x + 8, x + CAR - 16]) { R(g, INK, wx, 28, 8, 5); R(g, '#7e8794', wx + 2, 29, 4, 2); }
    if (i === 1) { R(g, INK, x + 20, 0, 1, 3); R(g, INK, x + 40, 0, 1, 3); R(g, INK, x + 20, 0, 21, 1); }
    if (head) { R(g, '#2b3440', x + CAR - 12, 7, 11, 11); R(g, '#8fb7cf', x + CAR - 11, 8, 9, 6); R(g, '#fff6b0', x + CAR - 3, 21, 3, 3); R(g, '#d8324a', x + CAR - 3, 18, 3, 2); }
  }
  for (let i = 1; i < n; i++) R(g, INK, i * (CAR + 1) - 1, 22, 2, 4);
  return c;
}
