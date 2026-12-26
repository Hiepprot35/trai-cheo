// Tiệc YEP: hình vẽ bàn tiệc, quầy và loa.

export function blossomTree(kind = 'dao') {
  const [c, g] = mk(58, 72);
  const main = kind === 'dao' ? '#ff8fb3' : '#ffd84d';
  const hi = kind === 'dao' ? '#ffd1e1' : '#fff2a6';
  const sh = kind === 'dao' ? '#d95782' : '#d9a426';
  // chậu gốm đỏ vàng
  R(g, '#9c2630', 18, 56, 22, 13);
  R(g, '#c43743', 20, 56, 6, 13);
  R(g, '#e5c158', 17, 55, 24, 3);
  R(g, '#e5c158', 18, 67, 22, 2);
  // thân cây nâu uốn lượn
  R(g, '#593622', 26, 30, 6, 26);
  R(g, '#73472d', 27, 30, 2, 26);
  R(g, '#593622', 17, 28, 12, 4);
  R(g, '#593622', 30, 24, 12, 4);
  // tán hoa tròn nhiều lớp
  const blobs = [
    [29, 18, 18, 13, sh], [18, 26, 12, 9, sh], [40, 24, 12, 9, sh],
    [29, 16, 16, 11, main], [18, 24, 10, 8, main], [40, 22, 10, 8, main],
    [25, 13, 8, 5, hi], [37, 19, 6, 4, hi], [15, 22, 5, 4, hi],
  ];
  for (const [cx, cy, rx, ry, col] of blobs) E_(g, cx, cy, rx, ry, col);
  // phong bao lì xì nhỏ treo trên cành
  for (const [lx, ly] of [[16, 31], [34, 29], [43, 27]]) {
    R(g, '#d92626', lx, ly, 4, 6);
    R(g, '#ffd25a', lx + 1, ly + 2, 2, 1);
  }
  return outline(c, '#3a1f16');
}

export function banquetTable() {
  const [c, g] = mk(64, 46);
  // ghế tròn nhỏ 4 phía
  for (const [sx, sy] of [[4, 18], [52, 18], [26, 2], [26, 36]]) {
    E_(g, sx + 4, sy + 4, 6, 5, '#6e3d28');
    E_(g, sx + 4, sy + 3, 5, 4, '#a6333d');
    E_(g, sx + 4, sy + 2, 4, 2, '#d4af37');
  }
  // mặt bàn phủ khăn đỏ viền vàng
  E_(g, 32, 26, 25, 15, '#7a1925');
  E_(g, 32, 22, 25, 15, '#b82536');
  E_(g, 32, 22, 22, 13, '#d4af37');
  E_(g, 32, 22, 20, 11, '#fff3db');
  // mâm tiệc ở giữa (bánh chưng, đĩa món, bình trà, cốc)
  R(g, '#4f8a42', 26, 17, 12, 10); // bánh chưng xanh
  R(g, '#72ab63', 27, 18, 10, 4);
  R(g, '#e8dcc0', 31, 17, 2, 10);
  R(g, '#e8dcc0', 26, 21, 12, 2);
  E_(g, 19, 22, 4, 3, '#ffd27a'); // đĩa nem / đồ nhắm
  E_(g, 45, 22, 4, 3, '#ff8f7a'); // đĩa tôm / thịt
  R(g, '#d93232', 22, 14, 4, 5); // ly
  R(g, '#d93232', 39, 14, 4, 5);
  return outline(c, '#3d1518');
}

export function lixiDesk() {
  const [c, g] = mk(68, 42);
  R(g, '#7a1925', 2, 12, 64, 28);
  R(g, '#b82536', 2, 12, 64, 16);
  R(g, '#e5c158', 2, 11, 64, 3);
  R(g, '#e5c158', 4, 34, 60, 2);
  // xấp bao lì xì đỏ vàng trên bàn
  for (let i = 0; i < 4; i++) {
    R(g, '#e62e2e', 10 + i * 7, 14, 6, 8);
    R(g, '#ffd25a', 12 + i * 7, 17, 2, 2);
  }
  // giỏ quà Tết nhỏ
  R(g, '#b57b3c', 44, 10, 16, 12);
  R(g, '#d92626', 46, 5, 5, 7);
  R(g, '#2e7d47', 52, 6, 6, 6);
  R(g, '#ffd25a', 45, 11, 14, 2);
  return outline(c, '#3d1518');
}

export function luckyBooth() {
  const [c, g] = mk(68, 46);
  R(g, '#6e1923', 2, 14, 64, 30);
  R(g, '#b82536', 2, 14, 64, 14);
  R(g, '#e5c158', 2, 13, 64, 3);
  // vòng quay may mắn nhỏ màu rực rỡ
  E_(g, 34, 11, 12, 12, '#e5c158');
  E_(g, 34, 11, 10, 10, '#d92626');
  R(g, '#ffd84d', 34, 2, 10, 9);
  R(g, '#3b82f6', 25, 11, 9, 9);
  R(g, '#22c55e', 34, 11, 9, 9);
  E_(g, 34, 11, 3, 3, '#fff');
  R(g, '#ffe88a', 32, 0, 4, 3); // kim chỉ
  return outline(c, '#3d1518');
}

export function buffetTable() {
  const [c, g] = mk(112, 38);
  R(g, '#7a1925', 2, 10, 108, 26);
  R(g, '#b82536', 2, 10, 108, 12);
  R(g, '#e5c158', 2, 9, 108, 3);
  R(g, '#fff3db', 6, 12, 100, 10);
  // các khay đồ ăn Tết
  R(g, '#4f8a42', 12, 13, 14, 8); // bánh chưng
  R(g, '#f5c26b', 32, 13, 16, 8); // nem rán
  R(g, '#ff8f7a', 54, 13, 16, 8); // thịt kho / tôm
  R(g, '#ffd84d', 76, 13, 12, 8); // mứt Tết
  R(g, '#3b82f6', 92, 10, 8, 10); // bình nước
  R(g, '#a3d5ff', 94, 12, 4, 6);
  return outline(c, '#3d1518');
}

export function speakerTower() {
  const [c, g] = mk(22, 42);
  R(g, '#24262e', 1, 1, 20, 40);
  R(g, '#383c47', 2, 2, 18, 38);
  E_(g, 11, 12, 6, 6, '#15171c'); E_(g, 11, 12, 3, 3, '#525866');
  E_(g, 11, 28, 7, 7, '#15171c'); E_(g, 11, 28, 4, 4, '#525866');
  R(g, '#e5c158', 1, 1, 20, 2);
  return outline(c, '#14151a');
}

export function podiumMic() {
  const [c, g] = mk(26, 36);
  R(g, '#5c2618', 4, 14, 18, 21);
  R(g, '#8c3c28', 6, 14, 14, 18);
  R(g, '#e5c158', 3, 12, 20, 3);
  R(g, '#d4af37', 12, 3, 2, 10);
  E_(g, 13, 3, 3, 3, '#94a3b8');
  return outline(c, '#2d1510');
}
