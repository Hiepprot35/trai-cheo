// Màn sự kiện YEP — Tiệc Tết (Year End Party) vào từ Văn phòng
export const YW = 44 * 16, YH = 34 * 16, YHZ = 104, YRAIL = YH - 16;
export const YSTATION = { x: 352, y: 500 }; // điểm quay lại Văn phòng

export const YSHOPS = [
  { id: 'stage_pageant', x: 294, y: 204, label: 'Thi King & Queen YEP (E)' },
  { id: 'stage_mic', x: 352, y: 204, label: 'Sân khấu • Nâng ly YEP (E)' },
  { id: 'checkin_yep', x: 132, y: 374, label: 'Nhận Lì Xì Tết (E)' },
  { id: 'lucky_draw', x: 572, y: 374, label: 'Bốc thăm may mắn (E)' },
  { id: 'buffet', x: 352, y: 406, label: 'Thưởng thức Tiệc Tết (E)' },
  { id: 'exit_office', x: 352, y: 500, label: 'Quay lại Văn phòng (E)' },
];

const YEP_KEY = 'trai-cheo-yep-v1';
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const YepLog = {
  load() {
    const t = todayStr();
    try {
      const raw = JSON.parse(localStorage.getItem(YEP_KEY) || 'null');
      if (raw && raw.day === t) {
        return { day: t, lixi: !!raw.lixi, draw: !!raw.draw, buffet: !!raw.buffet, toast: !!raw.toast, queen: !!raw.queen, queenName: raw.queenName || '' };
      }
    } catch { /* bỏ qua */ }
    return { day: t, lixi: false, draw: false, buffet: false, toast: false, queen: false, queenName: '' };
  },
  save(s) {
    try { localStorage.setItem(YEP_KEY, JSON.stringify(s)); } catch { /* bỏ qua */ }
    return s;
  },
  mark(field) {
    const s = this.load();
    const first = !s[field];
    s[field] = true;
    this.save(s);
    return { first, state: s };
  },
};

export const YEP_FORTUNES = [
  { text: 'Quẻ Đại Cát: Năm mới tiền vào như nước, KPI vượt 200%!', coins: 50 },
  { text: 'Quẻ Hồng Phát: Traffic SEO lên top 1 Google toàn tập!', coins: 45 },
  { text: 'Quẻ An Khang: Cả năm khoẻ mạnh, deadline nhẹ tênh!', coins: 35 },
  { text: 'Quẻ Nhân Duyên: Gặp toàn đồng đội dễ thương, sếp tâm lý!', coins: 40 },
  { text: 'Quẻ Tài Lộc: Trúng giải khuyến khích tiệc cuối năm!', coins: 30 },
  { text: 'Quẻ May Mắn: Cả năm đi làm không bao giờ tắc đường!', coins: 35 },
];

// Góc sự kiện Tiệc Tết YEP kiểu 2.5D pixel có chiều sâu, rào dây nhung & thấy rõ bạt backdrop đằng sau
export function yepGateProp() {
  const [c, g] = mk(216, 98);

  // 1) Bóng đổ & thảm đỏ hình thang tạo chiều sâu 2.5D trải xuống nền sảnh
  g.fillStyle = 'rgba(28,8,12,0.34)';
  g.fillRect(10, 82, 196, 12);
  // Nền thảm góc quây (bên trong hẹp hơn phía trước một chút để tạo phối cảnh)
  for (let y = 50; y <= 84; y++) {
    const k = (y - 50) / 34;
    const lx = Math.round(24 - k * 14);
    const rx = Math.round(192 + k * 14);
    R(g, '#6e121e', lx, y, rx - lx, 1);
    if (y >= 53 && y <= 81) {
      R(g, y % 2 ? '#9c1f2e' : '#a82233', lx + 3, y, rx - lx - 6, 1);
      R(g, '#d4af37', lx + 3, y, 2, 1);
      R(g, '#d4af37', rx - 5, y, 2, 1);
    }
  }
  R(g, '#d4af37', 24, 52, 168, 2);
  R(g, '#d4af37', 12, 82, 192, 2);
  // Thảm đỏ chính giữa dẫn thẳng từ bạt ra ngoài sảnh
  R(g, '#b82536', 78, 52, 60, 44);
  R(g, '#e5c158', 78, 52, 2, 44);
  R(g, '#e5c158', 136, 52, 2, 44);
  R(g, '#e5c158', 80, 94, 56, 2);

  // 2) Tấm bạt backdrop lớn đằng sau (thấy rõ khung sắt, nếp bạt, chữ & hoạ tiết Tết)
  // Khung sắt đỡ bạt phía sau
  R(g, '#3a3e47', 26, 10, 164, 44);
  R(g, '#525866', 28, 12, 160, 2);
  // Mặt bạt đỏ căng phẳng ở hậu cảnh (sâu vào trong)
  R(g, '#8c1726', 30, 14, 156, 38);
  R(g, '#a81e30', 32, 16, 152, 34);
  // Nếp bạt bóng nhẹ + viền vàng kim quanh bạt
  for (let x = 44; x < 176; x += 24) {
    R(g, '#b8283b', x, 16, 4, 34);
    R(g, '#961929', x + 4, 16, 2, 34);
  }
  R(g, '#e5c158', 32, 16, 152, 2);
  R(g, '#e5c158', 32, 48, 152, 2);
  // Chữ in trên tấm bạt đằng sau (rõ ràng, lọt qua khoảng mở cổng)
  const bt1 = pixText('YEP 2026', '#ffe88a', 8, true);
  g.drawImage(bt1, Math.floor((216 - bt1.width) / 2), 23);
  const bt2 = pixText('MỪNG XUÂN SUM VẦY', '#fff5d6', 6, true);
  g.drawImage(bt2, Math.floor((216 - bt2.width) / 2), 36);
  // Pháo hoa / sao vàng in trên bạt 2 góc trong
  for (const [sx, sy] of [[48, 28], [58, 38], [158, 38], [168, 26]]) {
    R(g, '#ffe88a', sx - 3, sy, 7, 1);
    R(g, '#ffe88a', sx, sy - 3, 1, 7);
    R(g, '#fff', sx, sy, 1, 1);
  }
  // Đèn rọi spotlight hắt nhẹ lên mặt bạt
  for (const [lx, rx] of [[52, 30], [164, 30]]) {
    g.fillStyle = 'rgba(255,232,140,0.12)';
    g.beginPath();
    g.moveTo(lx, 12); g.lineTo(lx - 18, 50); g.lineTo(lx + 18, 50);
    g.closePath(); g.fill();
  }

  // 3) Hai vách hông 2.5D phủ rèm/khăn đỏ nghiêng vào trong (tạo chiều sâu thật)
  const drawSideWall = (left) => {
    for (let i = 0; i < 16; i++) {
      const k = i / 15;
      const x = left ? (12 + i) : (203 - i);
      const topY = Math.round(6 + k * 8);
      const botY = Math.round(70 - k * 18);
      const shade = i % 3 === 0 ? '#781420' : i % 3 === 1 ? '#991b2b' : '#b82536';
      R(g, shade, x, topY, 1, botY - topY);
      // Diềm vàng mép trên mái nghiêng
      R(g, '#e5c158', x, topY, 1, 2);
      // Chân viền đỏ sẫm tiếp xúc thảm
      R(g, '#520c15', x, botY - 2, 1, 2);
    }
    // Bàn/bệ phụ quây 2 góc trước phủ khăn đỏ có độ dày 3D
    const bx = left ? 22 : 162;
    R(g, '#590f18', bx, 56, 32, 16);
    R(g, '#a82233', bx, 50, 32, 8);
    R(g, '#c92e40', bx + 2, 51, 28, 4);
    R(g, '#e5c158', bx, 57, 32, 2);
    R(g, '#ffe066', bx + 4, 59, 24, 1);
    // Hộp quà / giỏ Tết nhỏ trên bệ khăn đỏ
    R(g, left ? '#2563eb' : '#d97706', bx + 8, 44, 9, 7);
    R(g, '#ffe066', bx + 11, 44, 3, 7);
    R(g, '#d92626', bx + 19, 46, 7, 5);
    R(g, '#ffe88a', bx + 21, 46, 3, 5);
  };
  drawSideWall(true);
  drawSideWall(false);

  // 4) Mái hiên / khung vòm trước nhô ra phía người chơi (có độ dày & bóng gầm)
  // Mặt trên mái vòm (chiều dày 3D)
  R(g, '#7a1622', 8, 2, 200, 10);
  R(g, '#b82536', 10, 3, 196, 6);
  R(g, '#e5c158', 8, 2, 200, 2);
  // Gầm mái tối phía dưới tạo cảm giác sâu vào trong
  R(g, '#3d0b12', 12, 10, 192, 5);

  // Khăn đỏ xếp ly viền tua rua vàng phủ mép mái trước
  for (let x = 14; x < 202; x += 12) {
    R(g, '#d12f42', x + 1, 7, 9, 6);
    R(g, '#8f1927', x, 12, 12, 2);
    R(g, '#ffe066', x + 2, 13, 8, 2);
  }

  // Hai trụ cổng mặt trước nhô ra (dày 3D có mặt bên & mặt trước)
  for (const [px, sideX] of [[66, 74], [142, 139]]) {
    R(g, '#520d16', sideX, 12, 3, 52); // mặt cạnh tối (chiều sâu)
    R(g, '#8f1b28', px, 12, 8, 54);    // mặt trước
    R(g, '#c92e40', px + 1, 12, 3, 54);
    R(g, '#e5c158', px - 1, 12, 10, 3);
    R(g, '#e5c158', px - 1, 63, 10, 3);
  }

  // Rèm đỏ buộc dây vàng hai bên khung vòm trước
  for (const [cx, flip] of [[54, false], [150, true]]) {
    R(g, '#8f1927', cx, 14, 12, 42);
    R(g, '#c92e40', flip ? cx + 4 : cx + 2, 14, 5, 40);
    R(g, '#e5c158', cx, 36, 12, 2);
    R(g, '#ffe066', flip ? cx + 2 : cx + 9, 38, 2, 5);
  }

  // Bảng tên chính gắn mặt trước mái vòm: TIỆC TẾT YEP
  R(g, '#520d16', 62, 0, 92, 15);
  R(g, '#e5c158', 62, 0, 92, 2);
  R(g, '#e5c158', 62, 13, 92, 2);
  R(g, '#b82838', 64, 2, 88, 11);
  const t = pixText('TIỆC TẾT YEP', '#ffe88a', 7, true);
  g.drawImage(t, Math.floor((216 - t.width) / 2), 4);

  // 2 đèn lồng đỏ treo mặt trước hai trụ
  for (const lx of [42, 165]) {
    R(g, '#e5c158', lx + 4, 14, 1, 5);
    R(g, '#d92626', lx, 19, 9, 10);
    R(g, '#ff6b52', lx + 2, 21, 3, 6);
    R(g, '#e5c158', lx + 1, 19, 7, 1);
    R(g, '#e5c158', lx + 1, 28, 7, 1);
    R(g, '#ffd25a', lx + 4, 29, 1, 4);
  }

  // Hoa đào & hoa mai nhỏ gắn góc mái
  for (const [fx, fy, c1, c2] of [[20, 4, '#ff8fb1', '#ffc2d6'], [30, 3, '#ff8fb1', '#ffd6e4'], [182, 3, '#ffe066', '#fff2a6'], [192, 4, '#ffe066', '#fff2a6']]) {
    R(g, c1, fx, fy, 4, 4); R(g, c2, fx + 1, fy + 1, 2, 2);
  }

  // 5) Cọc chắn đồng + dây nhung đỏ quây 3 chiều (chéo từ cạnh hông ra trước)
  const stanchion = (sx, sy) => {
    g.fillStyle = 'rgba(20,6,10,0.4)';
    g.fillRect(sx - 4, sy + 20, 9, 3);
    R(g, '#73541a', sx - 3, sy + 18, 7, 3);
    R(g, '#e5c158', sx - 1, sy + 4, 3, 15);
    R(g, '#fff1a6', sx, sy + 4, 1, 14);
    E_(g, sx, sy + 2, 3, 3, '#f2cf68');
  };
  const rope = (x1, y1, x2, y2, sag = 5) => {
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const rx = Math.round(x1 + (x2 - x1) * k);
      const ry = Math.round(y1 + (y2 - y1) * k + Math.sin(k * Math.PI) * sag);
      R(g, '#6e111d', rx, ry + 1, 2, 2);
      R(g, '#d92638', rx, ry, 2, 2);
      if (i % 4 === 0) R(g, '#ff6b7a', rx, ry, 1, 1);
    }
  };
  // Dây nhung xiên từ vách hông ra cọc trước (tạo chiều sâu phối cảnh)
  rope(10, 62, 18, 72, 3);
  rope(206, 62, 198, 72, 3);
  // Dây nhung mặt trước quây hai bên (chừa lối rộng chính giữa x: 74..142)
  rope(18, 72, 46, 72, 5);
  rope(46, 72, 74, 72, 5);
  rope(142, 72, 170, 72, 5);
  rope(170, 72, 198, 72, 5);

  stanchion(10, 56);
  stanchion(18, 66);
  stanchion(46, 66);
  stanchion(74, 66);
  stanchion(142, 66);
  stanchion(170, 66);
  stanchion(198, 66);
  stanchion(206, 56);

  return outline(c, '#3d1518');
}

function blossomTree(kind = 'dao') {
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

function banquetTable() {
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

function lixiDesk() {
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

function luckyBooth() {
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

function buffetTable() {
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

function speakerTower() {
  const [c, g] = mk(22, 42);
  R(g, '#24262e', 1, 1, 20, 40);
  R(g, '#383c47', 2, 2, 18, 38);
  E_(g, 11, 12, 6, 6, '#15171c'); E_(g, 11, 12, 3, 3, '#525866');
  E_(g, 11, 28, 7, 7, '#15171c'); E_(g, 11, 28, 4, 4, '#525866');
  R(g, '#e5c158', 1, 1, 20, 2);
  return outline(c, '#14151a');
}

function podiumMic() {
  const [c, g] = mk(26, 36);
  R(g, '#5c2618', 4, 14, 18, 21);
  R(g, '#8c3c28', 6, 14, 14, 18);
  R(g, '#e5c158', 3, 12, 20, 3);
  R(g, '#d4af37', 12, 3, 2, 10);
  E_(g, 13, 3, 3, 3, '#94a3b8');
  return outline(c, '#2d1510');
}

export function buildYep() {
  const [bg, g] = mk(YW, YH);

  // Nền ngoài viền tối ấm
  R(g, '#2a0e14', 0, 0, YW, YH);

  // Tường hội trường đỏ đô + vàng kim sang trọng
  R(g, '#661822', 18, 12, YW - 36, YHZ + 10);
  R(g, '#82202d', 18, 22, YW - 36, YHZ - 14);
  for (let px = 32; px < YW - 32; px += 48) {
    R(g, '#9c2a39', px, 26, 36, YHZ - 28);
    R(g, '#d4af37', px, 26, 36, 2);
    R(g, '#d4af37', px, YHZ - 4, 36, 2);
  }
  R(g, '#e5c158', 18, YHZ + 10, YW - 36, 6);
  R(g, '#4a1118', 18, YHZ + 16, YW - 36, 4);

  // Dây đèn lồng đỏ & đèn vàng giăng ngang trên cao
  R(g, '#e5c158', 24, 34, YW - 48, 1);
  for (let lx = 56; lx < YW - 56; lx += 68) {
    R(g, '#e5c158', lx + 4, 34, 1, 6);
    R(g, '#d92626', lx, 40, 10, 12);
    R(g, '#ff6b52', lx + 2, 42, 4, 8);
    R(g, '#e5c158', lx + 1, 40, 8, 1);
    R(g, '#e5c158', lx + 1, 51, 8, 1);
    R(g, '#ffd25a', lx + 4, 52, 2, 4);
  }

  // Backdrop Sân khấu lớn ở giữa tường bắc
  R(g, '#4d1018', 208, 22, 288, 92);
  R(g, '#b82536', 214, 26, 276, 84);
  R(g, '#e5c158', 214, 26, 276, 3);
  R(g, '#e5c158', 214, 107, 276, 3);
  R(g, '#e5c158', 214, 26, 3, 84);
  R(g, '#e5c158', 487, 26, 3, 84);
  const title1 = pixText('TIỆC TẾT • YEP 2026', '#ffe88a', 10, true);
  const title2 = pixText('MỪNG XUÂN SUM VẦY', '#fff5d6', 7, true);
  g.drawImage(title1, Math.floor((YW - title1.width) / 2), 48);
  g.drawImage(title2, Math.floor((YW - title2.width) / 2), 72);
  // pháo hoa / sao vàng trang trí 2 góc backdrop
  for (const [sx, sy] of [[242, 54], [258, 42], [446, 42], [462, 56]]) {
    R(g, '#ffe88a', sx - 3, sy, 7, 1);
    R(g, '#ffe88a', sx, sy - 3, 1, 7);
    R(g, '#fff', sx, sy, 1, 1);
  }

  // Sàn thảm đỏ đô toàn hội trường
  R(g, '#751b26', 18, YHZ + 20, YW - 36, YH - YHZ - 40);
  for (let ty = YHZ + 20; ty < YH - 24; ty += 16) {
    for (let tx = 18; tx < YW - 18; tx += 16) {
      if (((tx + ty) / 16) % 2 === 0) R(g, '#82202d', tx, ty, 16, 16);
    }
  }
  // Thảm lối đi đỏ tươi viền vàng dẫn thẳng từ cửa vào lên sân khấu
  R(g, '#a82233', 316, 200, 72, 316);
  R(g, '#e5c158', 316, 200, 3, 316);
  R(g, '#e5c158', 385, 200, 3, 316);

  // Bục sân khấu gỗ cao ở phía trên giữa
  R(g, '#522416', 196, 120, 312, 84);
  R(g, '#8f472c', 196, 120, 312, 68);
  R(g, '#a65738', 196, 120, 312, 4);
  R(g, '#e5c158', 196, 186, 312, 3);
  R(g, '#9c1f2e', 196, 189, 312, 15);
  R(g, '#e5c158', 196, 202, 312, 2);
  // Bậc thang lên sân khấu ở giữa
  R(g, '#a65738', 328, 188, 48, 8);
  R(g, '#7a3c24', 328, 196, 48, 8);

  // Cổng / biển LỐI VỀ VĂN PHÒNG ở tường nam
  R(g, '#4d1018', 308, 496, 88, 28);
  R(g, '#e5c158', 312, 498, 80, 2);
  const exitT = pixText('VỀ VĂN PHÒNG', '#ffe88a', 6, true);
  g.drawImage(exitT, Math.floor((YW - exitT.width) / 2), 505);

  const props = [], solids = [];
  const add = (img, fx, fy) => props.push({ img, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy });
  const solid = (x, y, w, h) => solids.push({ x, y, w, h });

  // Tường biên
  solid(0, 0, YW, YHZ + 24);
  solid(0, 0, 22, YH);
  solid(YW - 22, 0, 22, YH);
  solid(0, YH - 22, YW, 22);

  // Cây hoa đào & hoa mai 2 bên sân khấu
  add(blossomTree('dao'), 148, 186); solid(136, 170, 24, 14);
  add(blossomTree('mai'), 556, 186); solid(544, 170, 24, 14);
  add(blossomTree('mai'), 68, 260); solid(56, 244, 24, 14);
  add(blossomTree('dao'), 636, 260); solid(624, 244, 24, 14);

  // Loa & bục micro sân khấu
  add(speakerTower(), 218, 182); solid(208, 166, 20, 14);
  add(speakerTower(), 486, 182); solid(476, 166, 20, 14);
  add(podiumMic(), 352, 176); solid(342, 162, 20, 12);

  // 4 bàn tiệc tròn đỏ vàng
  for (const [tx, ty] of [[182, 286], [522, 286], [218, 434], [486, 434]]) {
    add(banquetTable(), tx, ty);
    solid(tx - 24, ty - 26, 48, 22);
  }

  // Quầy Lì Xì (trái), Vòng quay may mắn (phải), Buffet Tết (giữa dưới)
  add(lixiDesk(), 132, 368); solid(100, 344, 64, 22);
  add(luckyBooth(), 572, 368); solid(540, 344, 64, 22);
  add(buffetTable(), 352, 388); solid(298, 366, 108, 20);

  const npcs = [
    {
      name: 'Chủ tịch', sprite: 'chairman', x: 294, y: 184, action: 'wave',
      ambientCd: 11, ambientDist: 64,
      lines: ['Chúc cả công ty năm mới vạn sự như ý!', 'Nâng ly chúc mừng YEP 2026 nào!'],
      script: [
        { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Chào em! Cảm ơn em cả năm qua đã cố gắng hết mình cùng Trại Chẻo và công ty nhé!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Dạ em cảm ơn Chủ tịch nhiều ạ! Chúc sếp và cả nhà năm mới phát tài rực rỡ!' },
        { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Em nhớ ghé Quầy Lì Xì bên trái, Bốc thăm may mắn bên phải rồi lên sân khấu nâng ly nhé!' },
      ],
    },
    {
      name: 'Chị Trang (HR)', sprite: 'hrm', x: 132, y: 334, action: 'wave',
      ambientCd: 12, ambientDist: 56,
      lines: ['Vào nhận bao lì xì đỏ chót nè!', 'Chúc năm mới vui vẻ phát tài!'],
      script: [
        { speaker: 'Chị Trang (HR)', sprite: 'hrm', text: 'Lại đây nhận lì xì đầu năm lấy lộc nào em ơi! Bấm E ở Quầy Lì Xì trước mặt nhé!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Dạ em cảm ơn chị Trang ạ! Không khí tiệc Tết ấm áp quá trời.' },
      ],
    },
    {
      name: 'Tuấn (Mobile)', sprite: 'artist', x: 572, y: 334, action: 'chat',
      ambientCd: 13, ambientDist: 52,
      lines: ['Mong bốc trúng giải đặc biệt quá!', 'Năm nay thưởng nóng ngon ghê!'],
      script: [
        { speaker: 'Tuấn (Mobile)', sprite: 'artist', text: 'Thử vận may ở quầy bốc thăm đi bạn ơi, toàn quẻ đại cát với Xu xịn không à!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Để mình bốc thử xem năm mới có lên top 1 không nè!' },
      ],
    },
    {
      name: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead', x: 138, y: 282, action: 'sip',
      ambientCd: 14, ambientDist: 52,
      lines: ['Tối nay không bàn deadline nha!', 'Một hai ba dzô!'],
      script: [
        { speaker: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead', text: 'Tiệc YEP rồi, gác hết ticket với deadline sang một bên đi em! Ăn ngon uống vui nhé.' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Dạ vâng anh, năm mới em lại chiến tiếp cùng team ạ!' },
      ],
    },
    {
      name: 'Chị Vy (Sale)', sprite: 'glasses', x: 566, y: 282, action: 'wave',
      ambientCd: 14, ambientDist: 52,
      lines: ['Doanh số vượt KPI luôn rồi!', 'Bánh chưng bàn này ngon cực!'],
      script: [
        { speaker: 'Chị Vy (Sale)', sprite: 'glasses', text: 'Chị vừa chốt xong đơn cuối năm kịp ăn tiệc nè, nhẹ hết cả người luôn!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Chúc mừng chị Vy nha, quá đỉnh luôn!' },
      ],
    },
    {
      name: 'Nam (FE)', sprite: 'lead', x: 320, y: 274, action: 'walk',
      path: [[320, 268], [384, 268], [384, 326], [320, 326]], speed: 15,
      ambientCd: 13, ambientDist: 48,
      lines: ['Tiệc Tết năm nay lung linh ghê!', 'Chờ màn karaoke mở màn nè!'],
      script: [
        { speaker: 'Nam (FE)', sprite: 'lead', text: 'Bạn định lên sân khấu hát bài gì mở màn YEP tối nay đó?' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Đợi mình nâng ly chúc mừng cả công ty trước đã nha!' },
      ],
    },
    {
      name: 'Khánh (Intern)', sprite: 'guy', x: 424, y: 404, action: 'sip',
      ambientCd: 15, ambientDist: 48,
      lines: ['Bánh chưng với nem rán ngon xỉu!', 'Lần đầu đi YEP vui quá!'],
      script: [
        { speaker: 'Khánh (Intern)', sprite: 'guy', text: 'Quầy buffet ở giữa có đủ bánh chưng, nem rán, mứt Tết ngon mê ly luôn bạn ơi!' },
      ],
    },
    // 2 đối thủ thi Queen mặc 2 bộ đầm mới thêm (dress2.png & dress3.png)
    {
      name: 'Mai (Marketing)', rivalId: 'mai', outfit: 'yepgown2', x: 256, y: 246, action: 'wave',
      ambientCd: 11, ambientDist: 56,
      lines: ['Đầm kem đào nay cháy sân khấu luôn!', 'Hồi hộp vòng ứng xử quá!'],
      script: [
        { speaker: 'Mai (Marketing)', sprite: 'blonde', text: 'Hôm nay mình diện đầm công chúa kem đào đi thi Queen nè! Chúc bạn thi tốt nhé, nhưng mình không nhường đâu!' },
      ],
    },
    {
      name: 'Linh (Design)', rivalId: 'linh', outfit: 'yepgown3', x: 448, y: 246, action: 'wave',
      ambientCd: 11, ambientDist: 56,
      lines: ['Đầm xanh đêm ngân hà hợp đèn YEP ghê!', 'Chuẩn bị câu trả lời kỹ lắm rồi!'],
      script: [
        { speaker: 'Linh (Design)', sprite: 'frenchLady', text: 'Tối nay mình mặc đầm ngân hà xanh tím để toả sáng trên sân khấu đó. Hẹn gặp bạn ở vòng ứng xử nha!' },
      ],
    },
    // Thêm khách mời dự tiệc cho hội trường đông vui rộn ràng
    {
      name: 'An (BA)', sprite: 'blonde', x: 226, y: 312, action: 'chat',
      ambientCd: 14, ambientDist: 46,
      lines: ['Hội trường năm nay đẹp xỉu!', 'Ai thắng Queen nhớ khao trà sữa nha!'],
      script: [{ speaker: 'An (BA)', sprite: 'blonde', text: 'Năm nay có tận 3 thí sinh mặc đầm dạ hội lộng lẫy quá trời, không biết ai giành vương miện đây!' }],
    },
    {
      name: 'Hoàng (QA)', sprite: 'blondGuy', x: 482, y: 312, action: 'sip',
      ambientCd: 15, ambientDist: 46,
      lines: ['Hôm nay nghỉ bắt bug một tối!', 'Cổ vũ nhiệt tình nào!'],
      script: [{ speaker: 'Hoàng (QA)', sprite: 'blondGuy', text: 'Cuối năm hết bug rồi, ngồi nhâm nhi cổ vũ phần thi King & Queen thôi!' }],
    },
    {
      name: 'Thuỷ (Content)', sprite: 'frenchLady', x: 274, y: 404, action: 'music',
      ambientCd: 13, ambientDist: 48,
      lines: ['Nhạc Tết vang khắp phòng luôn!', 'Đồ ăn ngon quá đi!'],
      script: [{ speaker: 'Thuỷ (Content)', sprite: 'frenchLady', text: 'Nhớ trả lời câu hỏi SEO thật chuẩn nhé, câu đó ăn điểm cao lắm đó!' }],
    },
    {
      name: 'Minh (Backend)', sprite: 'guy', x: 432, y: 326, action: 'walk',
      path: [[432, 320], [500, 320], [500, 386], [432, 386]], speed: 14,
      ambientCd: 14, ambientDist: 48,
      lines: ['Server ổn định, yên tâm ăn tiệc!', 'Đứng cổ vũ từ đầu đến cuối luôn!'],
      script: [{ speaker: 'Minh (Backend)', sprite: 'guy', text: 'Lên sân khấu tự tin lên nha, trả lời đúng trọng tâm là ăn đứt đối thủ!' }],
    },
  ];

  const glows = [
    { x: 352, y: 150, r: 88, c: 0 },
    { x: 148, y: 164, r: 44, c: 2 },
    { x: 556, y: 164, r: 44, c: 2 },
    { x: 132, y: 352, r: 48, c: 1 },
    { x: 572, y: 352, r: 48, c: 1 },
    { x: 352, y: 382, r: 58, c: 0 },
    { x: 352, y: 492, r: 40, c: 2 },
  ];
  for (let lx = 56; lx < YW - 56; lx += 68) glows.push({ x: lx + 5, y: 48, r: 30, c: 2 });

  const lighting = { mode: 'outdoor', glowMax: 0.45, glowOffset: 0.16, dayTint: [255, 244, 232] };
  const weather = { type: 'none' };
  return { bg, props, solids, glows, lighting, weather, seats: [], npcs };
}

// Tạo kịch bản thi King & Queen có chấm điểm đáp án + đối thủ (Mai & Linh) trả lời random
export function buildPageantContest(onDone) {
  let myScore = 0;
  let maiScore = 0;
  let linhScore = 0;
  const randPts = () => [3, 2, 1, 0][Math.floor(Math.random() * 4)];
  const rivalComment = (name, pts) => pts === 3 ? `${name} trả lời xuất sắc (+3đ)!`
    : pts === 2 ? `${name} trả lời khá ổn (+2đ).`
    : pts === 1 ? `${name} hơi run nhẹ (+1đ).`
    : `${name} bị lạc đề mất rồi (0đ)!`;

  const scoreLine = () => {
    const m = randPts(), l = randPts();
    maiScore += m; linhScore += l;
    return `${rivalComment('Mai', m)} ${rivalComment('Linh', l)}`;
  };

  return [
    {
      speaker: 'Chủ tịch', sprite: 'chairman',
      text: 'Chào mừng đến với chung kết QUEEN • YEP 2026! Hôm nay có 3 thí sinh: Bạn (Đầm Đuôi Cá), Mai (Đầm Kem Đào) và Linh (Đầm Ngân Hà). Ai điểm cao nhất sau 3 câu sẽ đăng quang!',
    },
    {
      speaker: 'Chị Trang (HR)', sprite: 'hrm',
      text: 'Câu 1 (3đ): Khi sát deadline cuối năm mà đồng đội quá tải, đáp án nào ghi điểm cao nhất?',
      choices: [
        {
          label: 'A. Chủ động chia việc, phối hợp gỡ từng đầu mục đúng hạn.',
          onPick: () => { myScore += 3; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Em sẽ chủ động nhận thêm việc trong khả năng để cả team về đích cùng nhau ạ!' },
            { speaker: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead', text: 'Đáp án chuẩn mực! Bạn (+3đ). ' + scoreLine() },
          ],
        },
        {
          label: 'B. Đi mua trà sữa cho cả phòng rồi tính sau.',
          onPick: () => { myScore += 1; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Em sẽ đi mua trà sữa trước cho cả phòng vui rồi tính tiếp ạ!' },
            { speaker: 'Chị Vy (Sale)', sprite: 'glasses', text: 'Dễ thương đó nhưng hơi chậm tiến độ nha! Bạn (+1đ). ' + scoreLine() },
          ],
        },
        {
          label: 'C. Tắt máy đi ngủ sớm cho khoẻ.',
          onPick: () => { myScore += 0; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Em nghĩ chắc… tắt máy đi ngủ sớm cho khoẻ ạ.' },
            { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Ồ hơi lạc đề mất rồi! Bạn (0đ). ' + scoreLine() },
          ],
        },
      ],
    },
    {
      speaker: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead',
      text: 'Câu 2 (3đ): Yếu tố cốt lõi nhất để bài viết SEO lên Top 1 bền vững là gì?',
      choices: [
        {
          label: 'A. Hiểu đúng ý định người đọc & tối ưu nội dung giá trị.',
          onPick: () => { myScore += 3; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Quan trọng nhất là đúng Search Intent, viết có tâm và tối ưu kỹ thuật đều đặn ạ!' },
            { speaker: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead', text: 'Chính xác tuyệt đối! Bạn (+3đ). ' + scoreLine() },
          ],
        },
        {
          label: 'B. Nhồi thật nhiều từ khoá lặp đi lặp lại trong bài.',
          onPick: () => { myScore += 0; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Cứ lặp lại từ khoá thật nhiều lần chắc là lên top thôi ạ!' },
            { speaker: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead', text: 'Sai mất rồi, Google phạt spam đó! Bạn (0đ). ' + scoreLine() },
          ],
        },
        {
          label: 'C. Viết thật dài cho có vẻ chuyên nghiệp.',
          onPick: () => { myScore += 1; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Em cứ viết thật dài để nhìn bài đầy đặn hơn ạ.' },
            { speaker: 'Chị Trang (HR)', sprite: 'hrm', text: 'Cũng có ý nhưng chưa đúng trọng tâm! Bạn (+1đ). ' + scoreLine() },
          ],
        },
      ],
    },
    {
      speaker: 'Chị Vy (Sale)', sprite: 'glasses',
      text: 'Câu 3 (3đ): Nếu trở thành Queen đêm YEP 2026, bạn chọn thông điệp nào cho cả công ty?',
      choices: [
        {
          label: 'A. Cảm ơn tập thể đã đồng hành & chúc cả nhà bứt phá!',
          onPick: () => { myScore += 3; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Vương miện này thuộc về tinh thần đoàn kết của cả nhà! Chúc năm mới bứt phá rực rỡ!' },
            { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Câu trả lời xứng đáng hoa hậu! Bạn (+3đ). ' + scoreLine() },
          ],
        },
        {
          label: 'B. Hôm nay mình xinh nhất nên mình xứng đáng!',
          onPick: () => { myScore += 1; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Thật ra hôm nay em mặc đầm xinh nhất nên em xứng đáng ạ!' },
            { speaker: 'Chị Vy (Sale)', sprite: 'glasses', text: 'Tự tin ghê nha! Bạn (+1đ). ' + scoreLine() },
          ],
        },
        {
          label: 'C. Em chỉ mong hết tiệc sớm để về đi ngủ thôi.',
          onPick: () => { myScore += 0; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Em hơi buồn ngủ rồi, mong hết tiệc sớm ạ…' },
            { speaker: 'Chị Trang (HR)', sprite: 'hrm', text: 'Trời ơi cả hội trường cười xỉu! Bạn (0đ). ' + scoreLine() },
          ],
        },
      ],
    },
    {
      speaker: 'Chủ tịch', sprite: 'chairman',
      text: 'Đã có kết quả chung cuộc từ Ban Giám Khảo! Hãy cùng hướng mắt lên sân khấu đón chờ khoảnh khắc trao vương miện!',
      choices: [
        {
          label: 'Công bố người chiến thắng!',
          onPick: () => {
            let winnerId = 'player', winnerName = 'Bạn';
            if (maiScore > myScore && maiScore >= linhScore) { winnerId = 'mai'; winnerName = 'Mai (Marketing)'; }
            else if (linhScore > myScore && linhScore > maiScore) { winnerId = 'linh'; winnerName = 'Linh (Design)'; }
            if (onDone) onDone({ winnerId, winnerName, myScore, maiScore, linhScore });
          },
          reply: [],
        },
      ],
    },
  ];
}

// Vương miện Queen pixel art gắn trực tiếp lên đầu nhân vật trong cutscene trao giải
export function queenCrownSprite() {
  const [c, g] = mk(17, 12);
  // Nền vương miện vàng kim 3 đỉnh + 2 đỉnh phụ
  R(g, '#b87a10', 2, 7, 13, 4);
  R(g, '#f0b828', 2, 6, 13, 4);
  R(g, '#ffe45e', 3, 6, 11, 2);
  // 5 chóp nhọn vương miện
  R(g, '#f0b828', 2, 4, 2, 3); R(g, '#ffe45e', 2, 3, 2, 2); R(g, '#fff8c4', 2, 2, 1, 1);
  R(g, '#f0b828', 5, 4, 2, 3); R(g, '#ffe45e', 5, 3, 1, 2);
  R(g, '#f0b828', 7, 2, 3, 5); R(g, '#ffe45e', 8, 1, 1, 5); R(g, '#fff8c4', 8, 0, 1, 2);
  R(g, '#f0b828', 10, 4, 2, 3); R(g, '#ffe45e', 11, 3, 1, 2);
  R(g, '#f0b828', 13, 4, 2, 3); R(g, '#ffe45e', 13, 3, 2, 2); R(g, '#fff8c4', 14, 2, 1, 1);
  // Đá quý đỏ, xanh dương, xanh lá giống mẫu
  R(g, '#ff2e55', 8, 7, 1, 2); R(g, '#ff9bb0', 8, 7, 1, 1); // ruby giữa
  R(g, '#38bdf8', 4, 8, 2, 1); // sapphire trái
  R(g, '#38bdf8', 11, 8, 2, 1); // sapphire phải
  R(g, '#22c55e', 6, 7, 1, 1); // emerald
  R(g, '#22c55e', 10, 7, 1, 1); // emerald
  R(g, '#9c650c', 2, 10, 13, 1); // bóng viền đáy
  return outline(c, '#3a1f10');
}

export const yepPins = () => [
  { x: 294, y: 204, label: 'Thi King & Queen', color: '#d97706' },
  { x: 352, y: 204, label: 'Sân khấu nâng ly', color: '#dc2626' },
  { x: 132, y: 374, label: 'Quầy Lì Xì Tết', color: '#e11d48' },
  { x: 572, y: 374, label: 'Bốc thăm may mắn', color: '#7c3aed' },
  { x: 352, y: 406, label: 'Buffet Tết', color: '#b45309' },
  { x: 352, y: 500, label: 'Về Văn phòng', color: '#2563eb' },
];
