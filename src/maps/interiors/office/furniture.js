// Văn phòng: hình vẽ nội thất (dùng OL làm màu viền).
import { OL } from '../office.js';

/* ---------- nội thất văn phòng ---------- */
export function execDesk() {
  const [c, g] = mk(92, 42);
  R(g, '#4f2c1b', 2, 12, 88, 28);
  R(g, '#7a452b', 2, 6, 88, 10);
  R(g, '#945738', 4, 7, 84, 3);
  R(g, '#2c221d', 10, 18, 72, 2);
  // laptop + tập hồ sơ + đèn bàn
  R(g, '#c7ccd4', 32, 8, 22, 10); R(g, '#4da3e8', 34, 9, 18, 7);
  R(g, '#f5f0e6', 64, 10, 14, 6); R(g, '#d9a441', 12, 8, 6, 7);
  R(g, '#ffe69a', 14, 5, 4, 3);
  return outline(c, OL);
}

export function bossChair() {
  const [c, g] = mk(28, 34);
  R(g, '#2b2424', 4, 2, 20, 22);
  R(g, '#453b3b', 6, 4, 16, 18);
  R(g, '#1f1a1a', 2, 16, 4, 10); R(g, '#1f1a1a', 22, 16, 4, 10);
  R(g, '#332b2b', 6, 22, 16, 6);
  R(g, '#525966', 12, 28, 4, 5); R(g, '#525966', 6, 31, 16, 2);
  return outline(c, '#1c1818');
}

export function deskChair(backColor = '#3f5873', cushion = '#537396') {
  const [c, g] = mk(20, 26);
  // chân sao + bánh xe xoay
  R(g, '#323945', 4, 21, 12, 2);
  R(g, '#323945', 9, 17, 2, 5);
  R(g, '#1f232b', 3, 22, 3, 2); R(g, '#1f232b', 14, 22, 3, 2); R(g, '#1f232b', 9, 23, 2, 2);
  // nệm ghế + tay vịn
  R(g, '#283240', 3, 13, 14, 5);
  R(g, cushion, 4, 13, 12, 3);
  R(g, '#283240', 2, 9, 2, 6); R(g, '#283240', 16, 9, 2, 6);
  // lưng ghế xoay (nhìn từ phía sau khi quay mặt vào bàn)
  R(g, '#222b36', 4, 2, 12, 12);
  R(g, backColor, 5, 3, 10, 10);
  R(g, cushion, 6, 4, 8, 3);
  return outline(c, '#1c2029');
}

export function workDeskBank() {
  // dãy bàn làm việc 3 chỗ có màn hình đôi, bàn phím, vách ngăn thấp
  const [c, g] = mk(144, 42);
  R(g, '#a3896e', 2, 14, 140, 24);
  R(g, '#ebe6dc', 2, 6, 140, 14);
  R(g, '#d9d2c5', 2, 18, 140, 2);
  // vách ngăn vải xanh xám
  R(g, '#526b82', 4, 2, 136, 6);
  R(g, '#6a87a1', 4, 2, 136, 2);
  // 3 cụm máy tính
  for (let i = 0; i < 3; i++) {
    const bx = 12 + i * 44;
    R(g, '#262b33', bx, 6, 16, 10); R(g, '#6cb8f0', bx + 1, 7, 14, 7);
    R(g, '#262b33', bx + 18, 6, 16, 10); R(g, '#8ce0a8', bx + 19, 7, 14, 7);
    R(g, '#3d424d', bx + 6, 18, 18, 4);
    R(g, '#f0f0f0', bx + 28, 17, 4, 5); // ly nước/cà phê
    R(g, '#4f5d70', bx + 14, 28, 16, 8); // ghế xoay ló dưới bàn
  }
  return outline(c, OL);
}

export function singleDesk() {
  const [c, g] = mk(60, 38);
  R(g, '#8f6b47', 2, 14, 56, 20);
  R(g, '#d9c8ae', 2, 6, 56, 12);
  R(g, '#c4b196', 2, 16, 56, 2);
  R(g, '#262b33', 14, 5, 16, 10); R(g, '#7bc4f5', 15, 6, 14, 7);
  R(g, '#262b33', 32, 5, 14, 10); R(g, '#f5d27a', 33, 6, 12, 7);
  R(g, '#404652', 20, 17, 16, 3);
  R(g, '#f2f2f2', 46, 13, 5, 5);
  return outline(c, OL);
}

export function meetingTable() {
  const [c, g] = mk(196, 62);
  // ghế phía sau
  for (let i = 0; i < 4; i++) {
    const cx = 24 + i * 44;
    R(g, '#3d5169', cx, 2, 20, 14);
    R(g, '#526b8a', cx + 2, 4, 16, 10);
  }
  // mặt bàn họp dài
  R(g, '#5c3c24', 8, 18, 180, 32);
  R(g, '#b08256', 6, 12, 184, 28);
  R(g, '#c99c6e', 10, 14, 176, 6);
  // giấy tờ & laptop trên bàn họp
  for (let i = 0; i < 3; i++) {
    R(g, '#f7f5f0', 26 + i * 54, 19, 14, 9);
    R(g, '#363d4a', 46 + i * 54, 17, 16, 10);
    R(g, '#72b8ed', 47 + i * 54, 18, 14, 7);
  }
  // ghế phía trước
  for (let i = 0; i < 4; i++) {
    const cx = 24 + i * 44;
    R(g, '#3d5169', cx, 42, 20, 16);
    R(g, '#526b8a', cx + 2, 44, 16, 10);
  }
  return outline(c, OL);
}

export function whiteboard() {
  const [c, g] = mk(104, 42);
  R(g, '#4f5d70', 2, 2, 100, 36);
  R(g, '#f7fafc', 5, 5, 94, 30);
  // biểu đồ KPI vui nhộn trên bảng trắng
  R(g, '#d8566a', 12, 22, 8, 9);
  R(g, '#e5b842', 24, 16, 8, 15);
  R(g, '#4ea874', 36, 10, 8, 21);
  R(g, '#3d7cc4', 48, 14, 8, 17);
  R(g, '#66758c', 64, 10, 28, 2);
  R(g, '#66758c', 64, 16, 22, 2);
  R(g, '#66758c', 64, 22, 26, 2);
  R(g, '#d8566a', 64, 28, 18, 2);
  return outline(c, '#2d3748');
}

export function bookshelf() {
  const [c, g] = mk(58, 48);
  R(g, '#5e3c24', 2, 2, 54, 44);
  const colors = ['#c8424a', '#3d73a8', '#4b8f5e', '#d9a441', '#7d4d99', '#e8e2d5'];
  for (let row = 0; row < 3; row++) {
    const y = 6 + row * 12;
    R(g, '#362112', 6, y, 46, 10);
    for (let x = 8; x < 48; x += 6) {
      R(g, colors[(x + row) % colors.length], x, y + 1 + (x % 2), 5, 9 - (x % 2));
    }
  }
  return outline(c, OL);
}

export function roundTable() {
  const [c, g] = mk(48, 36);
  R(g, '#526b8a', 0, 10, 12, 16);
  R(g, '#526b8a', 36, 10, 12, 16);
  E_(g, 24, 22, 14, 10, '#6e4e32');
  E_(g, 24, 16, 16, 10, '#e8dcc8');
  E_(g, 24, 15, 14, 8, '#f5eee2');
  R(g, '#d8566a', 18, 13, 6, 4);
  R(g, '#f0f0f0', 27, 13, 4, 4);
  return outline(c, OL);
}

export function officeSofa() {
  const [c, g] = mk(68, 30);
  R(g, '#4b6b8c', 2, 4, 64, 24);
  R(g, '#668ab0', 4, 6, 60, 12);
  R(g, '#364f69', 2, 22, 64, 6);
  R(g, '#d99e38', 12, 11, 8, 8);
  R(g, '#d8566a', 48, 11, 8, 8);
  return outline(c, '#223142');
}

export function pantryCounter() {
  const [c, g] = mk(116, 44);
  R(g, '#5e4028', 2, 18, 112, 24);
  R(g, '#ebe6dd', 2, 10, 112, 12);
  R(g, '#cfc8bc', 2, 20, 112, 2);
  // máy pha cà phê
  R(g, '#363b45', 14, 2, 20, 16); R(g, '#d84a4a', 18, 5, 4, 3); R(g, '#f7f5f0', 21, 13, 6, 4);
  // chồng cốc & bánh ngọt
  for (let i = 0; i < 3; i++) R(g, '#ffffff', 46 + i * 7, 10, 5, 6);
  R(g, '#c9935b', 74, 8, 16, 8); R(g, '#f5d47a', 76, 6, 12, 3);
  // bình nước nóng lạnh
  R(g, '#eef4fa', 96, 2, 14, 18); R(g, '#6ec6f5', 97, 0, 12, 6);
  return outline(c, OL);
}

export function officePlant(kind = 'fig') {
  const [c, g] = mk(28, 46);
  // chậu gốm trắng/terracotta
  R(g, kind === 'monstera' ? '#e8e4dc' : '#b8684b', 8, 30, 12, 14);
  R(g, kind === 'monstera' ? '#cfcac0' : '#944e35', 7, 29, 14, 3);
  R(g, '#4f3524', 9, 30, 10, 2);
  if (kind === 'fig') {
    R(g, '#6b4630', 13, 14, 2, 16);
    E_(g, 14, 12, 10, 10, '#366b47');
    E_(g, 12, 10, 8, 8, '#4e9162');
    E_(g, 10, 8, 4, 4, '#70b382');
  } else if (kind === 'monstera') {
    E_(g, 8, 22, 6, 5, '#3b7d53');
    E_(g, 20, 20, 6, 5, '#2e6341');
    E_(g, 14, 14, 8, 7, '#4e9e6a');
    R(g, '#7ac492', 11, 11, 3, 2);
  } else {
    R(g, '#528f5e', 13, 14, 2, 16);
    E_(g, 14, 16, 11, 4, '#3d784c');
    E_(g, 14, 11, 9, 5, '#59a66b');
    E_(g, 14, 7, 5, 4, '#7ac488');
  }
  return outline(c, '#1c3624');
}

export function filingCab() {
  const [c, g] = mk(24, 38);
  R(g, '#6f7c8c', 2, 2, 20, 34);
  R(g, '#8c99a8', 3, 3, 18, 3);
  for (let i = 0; i < 3; i++) {
    const y = 8 + i * 9;
    R(g, '#576370', 4, y, 16, 7);
    R(g, '#dce4ed', 10, y + 3, 4, 2);
  }
  return outline(c, '#283038');
}

export function timeClockKiosk() {
  const [c, g] = mk(22, 42);
  // chân đế & thân trụ
  R(g, '#3e4a59', 5, 36, 12, 4);
  R(g, '#58677a', 9, 20, 4, 16);
  // hộp máy chấm công gắn trên trụ
  R(g, '#2e3845', 3, 3, 16, 20);
  R(g, '#4b5a6e', 4, 4, 14, 18);
  // màn hình LED xanh lá
  R(g, '#183d32', 5, 6, 12, 9);
  R(g, '#5ce6a0', 6, 7, 10, 7);
  R(g, '#183d32', 8, 9, 6, 1);
  R(g, '#183d32', 8, 11, 4, 1);
  // khe quẹt thẻ / vân tay sáng xanh dương
  R(g, '#202630', 6, 16, 10, 4);
  R(g, '#62c4ff', 9, 17, 4, 2);
  return outline(c, '#1b222b');
}

// cửa thang máy trên sảnh: lối duy nhất ra vào văn phòng
export function liftDoors() {
  const [c, g] = mk(72, 48);
  R(g, '#8a94a6', 2, 2, 68, 46);
  R(g, '#aeb8c8', 2, 2, 68, 2);
  R(g, '#2e3845', 6, 4, 60, 13);
  const label = pixText('THANG MAY', '#fff6dc', 8, true);
  g.drawImage(label, Math.round((72 - label.width) / 2), 5);
  for (const x of [9, 39]) {
    R(g, '#4b5a6e', x, 19, 24, 29);
    R(g, '#c3ccd9', x + 2, 21, 10, 27); R(g, '#b3bdcc', x + 12, 21, 10, 27);
    R(g, '#58677a', x + 11, 21, 2, 27);
    R(g, '#e6ebf2', x + 4, 23, 2, 20);
  }
  R(g, '#2e3845', 34, 27, 4, 9);
  R(g, '#5ce6a0', 35, 29, 2, 2); R(g, '#62c4ff', 35, 33, 2, 2);
  return outline(c, '#1b222b');
}
