// vị trí đường ray và ga, cổng torii và đoàn tàu kiểu Nhật cho sân chính
export const RAIL_Y = 1136;
// x: tâm ga, near: chú thích hiển thị trong menu chọn ga
export const STATIONS = [
  { name: 'Ga Trại Chẻo', x: 2208, desc: 'Ga chính Trại Chẻo, khu thoáng phía Đông nông trại' },
];
export const TORII = [{ x: 1236, y: 940 }];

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
