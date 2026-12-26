// Tiệc YEP: góc check-in đặt ngoài văn phòng.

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
