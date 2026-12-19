// màn Văn phòng lớn (Office): Phòng Chủ tịch, Phòng họp, Khu làm việc mở, Góc HRM, Pantry & Ga Văn phòng
import { stationImg, drawRail, drawPlatform } from './station.js';

export const OW = 56 * 16, OH = 38 * 16, OHZ = 104, ORAIL = 586;
export const OSTATION = { x: 448, y: ORAIL - 14 };
export const OSHOPS = [
  { id: 'pantry', x: 744, y: 454, label: 'Pantry cà phê (E)' },
];

const OL = '#2e2622';

function citySky(g) {
  const gr = g.createLinearGradient(0, 0, 0, OHZ);
  gr.addColorStop(0, '#7ab0e0');
  gr.addColorStop(1, '#dcebfa');
  g.fillStyle = gr;
  g.fillRect(0, 0, OW, OHZ);
  // mây nhẹ
  for (const [x, y, rx] of [[110, 26, 36], [300, 18, 42], [530, 30, 34], [740, 22, 40]]) {
    E_(g, x, y, rx, 8, '#ffffffcc');
    E_(g, x + rx * 0.38, y - 5, rx * 0.5, 5, '#ffffffcc');
  }
  // đường chân trời tòa nhà nhìn qua cửa kính lớn
  for (let x = 10; x < OW - 10; x += 38) {
    const h = 36 + ((x * 23) % 46);
    const col = ((x / 38) | 0) % 2 ? '#8ca0b8' : '#7b90a8';
    R(g, col, x, OHZ - h, 32, h);
    R(g, '#a9bdd4', x, OHZ - h, 4, h);
    for (let wy = OHZ - h + 6; wy < OHZ - 6; wy += 8) {
      for (let wx = x + 6; wx < x + 28; wx += 7) {
        R(g, (wx + wy) % 3 ? '#d8eeff' : '#fff5c4', wx, wy, 4, 4);
      }
    }
  }
}

function officeFloorAndWalls(g) {
  // tường nền phía bắc + khung kính toàn cảnh
  R(g, '#eef1f5', 0, OHZ - 4, OW, 40);
  // khung cửa kính lớn
  for (let x = 24; x < OW - 24; x += 72) {
    R(g, '#4f5d70', x, 8, 66, OHZ - 10);
    // chừa phần kính trong suốt để lộ citySky bằng cách vẽ lại vùng kính
    g.clearRect(x + 3, 11, 60, OHZ - 16);
  }
  // vẽ lại nền trời phía sau phần kính vừa khoét
  const [skyBg, sx] = mk(OW, OHZ);
  citySky(sx);
  g.globalCompositeOperation = 'destination-over';
  g.drawImage(skyBg, 0, 0);
  g.globalCompositeOperation = 'source-over';

  // dải gạch tường + chân tường phía trên
  R(g, '#d9dfe8', 0, OHZ, OW, 20);
  R(g, '#b8c2d0', 0, OHZ + 18, OW, 4);
  R(g, '#4f5d70', 0, 0, OW, 8);
  // tường biên trái/phải
  R(g, '#4f5d70', 0, 0, 18, ORAIL - 50);
  R(g, '#4f5d70', OW - 18, 0, 18, ORAIL - 50);

  // nền sàn ngoài hành lang ga tàu (phía nam)
  for (let ty = 32; ty < 38; ty++) {
    for (let tx = 0; tx < OW / 16; tx++) {
      R(g, (tx + ty) % 2 ? '#c9ced6' : '#bfc5ce', tx * 16, ty * 16, 16, 16);
    }
  }

  // 1) Khu làm việc mở (trung tâm): thảm xám sáng kẻ ô hiện đại
  for (let y = OHZ + 22; y < ORAIL - 52; y += 16) {
    for (let x = 18; x < OW - 18; x += 16) {
      const alt = ((x >> 4) + (y >> 4)) % 2;
      R(g, alt ? '#dfe4ec' : '#d6dce6', x, y, 16, 16);
    }
  }

  // 2) Phòng Chủ tịch (trên trái: x 18..290, y 126..270): sàn gỗ óc chó sang trọng + thảm đỏ
  for (let y = OHZ + 22; y < 270; y += 12) {
    for (let x = 18; x < 292; x += 24) {
      R(g, ((x / 24 + y / 12) | 0) % 2 ? '#b88454' : '#ab7747', x, y, 24, 12);
      R(g, '#8f6036', x, y + 11, 24, 1);
    }
  }
  R(g, '#8a2b38', 72, 168, 164, 78);
  R(g, '#a83c4c', 78, 174, 152, 66);
  R(g, '#e0c07a', 82, 178, 144, 58);
  R(g, '#8a2b38', 86, 182, 136, 50);

  // 3) Phòng họp lớn (trên phải: x 560..878, y 126..270): thảm xanh xám lịch sự
  for (let y = OHZ + 22; y < 270; y += 16) {
    for (let x = 560; x < OW - 18; x += 16) {
      R(g, ((x >> 4) + (y >> 4)) % 2 ? '#c5d1e0' : '#bcc8d9', x, y, 16, 16);
    }
  }

  // 4) Góc Pantry (dưới phải: x 646..878, y 390..532): sàn gạch gỗ sáng ấm
  for (let y = 390; y < ORAIL - 52; y += 16) {
    for (let x = 646; x < OW - 18; x += 16) {
      R(g, ((x >> 4) + (y >> 4)) % 2 ? '#e6d7be' : '#dbc9ad', x, y, 16, 16);
    }
  }

  // 5) Lối đi sảnh chính đá kem chạy thẳng từ cửa ga tàu lên trung tâm
  for (let y = 126; y < ORAIL - 52; y += 16) {
    for (let x = 400; x < 496; x += 16) {
      R(g, ((x >> 4) + (y >> 4)) % 2 ? '#f0ede6' : '#e6e2da', x, y, 16, 16);
    }
  }
  R(g, '#c8c3b8', 399, 126, 2, ORAIL - 178);
  R(g, '#c8c3b8', 495, 126, 2, ORAIL - 178);

  // vách kính ngăn Phòng Chủ tịch (có cửa mở rộng ở x: 220..274)
  R(g, '#4f5d70', 290, OHZ + 20, 6, 146);
  R(g, '#96c2de88', 18, 262, 200, 12);
  R(g, '#4f5d70', 18, 262, 200, 3);
  R(g, '#4f5d70', 18, 272, 200, 3);
  R(g, '#4f5d70', 274, 262, 22, 13);

  // vách kính ngăn Phòng họp lớn (có cửa mở rộng ở x: 582..638)
  R(g, '#4f5d70', 558, OHZ + 20, 6, 146);
  R(g, '#4f5d70', 558, 262, 24, 13);
  R(g, '#96c2de88', 638, 262, 240, 12);
  R(g, '#4f5d70', 638, 262, 240, 3);
  R(g, '#4f5d70', 638, 272, 240, 3);

  // tường kính mặt tiền phía nam ngăn với sân ga (chừa cổng lớn x: 396..500)
  R(g, '#4f5d70', 0, ORAIL - 56, 396, 10);
  R(g, '#4f5d70', 500, ORAIL - 56, OW - 500, 10);
  R(g, '#96c2de99', 24, ORAIL - 54, 366, 5);
  R(g, '#96c2de99', 506, ORAIL - 54, 366, 5);

  // biển tên khu vực treo tường
  const sign = (txt, sx, sy, bgC = '#2c3e55') => {
    const t = pixText(txt, '#ffffff', 7, true);
    const w = t.width + 10;
    R(g, OL, sx - 1, sy - 1, w + 2, 13);
    R(g, bgC, sx, sy, w, 11);
    g.drawImage(t, sx + 5, sy + 2);
  };
  sign('PHÒNG CHỦ TỊCH', 102, 106, '#6e2836');
  sign('PHÒNG HỌP LỚN', 668, 106, '#2b4f73');
  sign('KHU LÀM VIỆC', 398, 106, '#2f5d58');
  sign('GÓC HRM', 56, 382, '#7d344e');
  sign('PANTRY & CAFÉ', 706, 382, '#735032');
}

/* ---------- nội thất văn phòng ---------- */
function execDesk() {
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

function bossChair() {
  const [c, g] = mk(28, 34);
  R(g, '#2b2424', 4, 2, 20, 22);
  R(g, '#453b3b', 6, 4, 16, 18);
  R(g, '#1f1a1a', 2, 16, 4, 10); R(g, '#1f1a1a', 22, 16, 4, 10);
  R(g, '#332b2b', 6, 22, 16, 6);
  R(g, '#525966', 12, 28, 4, 5); R(g, '#525966', 6, 31, 16, 2);
  return outline(c, '#1c1818');
}

function workDeskBank() {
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

function singleDesk() {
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

function meetingTable() {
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

function whiteboard() {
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

function bookshelf() {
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

function roundTable() {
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

function officeSofa() {
  const [c, g] = mk(68, 30);
  R(g, '#4b6b8c', 2, 4, 64, 24);
  R(g, '#668ab0', 4, 6, 60, 12);
  R(g, '#364f69', 2, 22, 64, 6);
  R(g, '#d99e38', 12, 11, 8, 8);
  R(g, '#d8566a', 48, 11, 8, 8);
  return outline(c, '#223142');
}

function pantryCounter() {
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

function officePlant(kind = 'fig') {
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

function filingCab() {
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

export function buildOffice() {
  const [bg, g] = mk(OW, OH);
  citySky(g);
  officeFloorAndWalls(g);
  drawRail(g, OW, ORAIL);
  drawPlatform(g, OSTATION.x, ORAIL);

  const props = [], solids = [];
  const add = (img, fx, fy) => props.push({ img, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy });
  const solid = (x, y, w, h) => solids.push({ x, y, w, h });

  // va chạm tường biên & vách kính
  solid(0, 0, OW, OHZ + 22);
  solid(0, 0, 18, ORAIL - 50);
  solid(OW - 18, 0, 18, ORAIL - 50);
  solid(290, OHZ + 20, 6, 146);
  solid(18, 262, 200, 13);
  solid(274, 262, 22, 13);
  solid(558, OHZ + 20, 6, 146);
  solid(558, 262, 24, 13);
  solid(638, 262, 240, 13);
  solid(0, ORAIL - 56, 396, 10);
  solid(500, ORAIL - 56, OW - 500, 10);

  // Phòng Chủ tịch (trên trái)
  add(bookshelf(), 68, 152); solid(40, 124, 56, 28);
  add(bossChair(), 154, 174); solid(142, 156, 24, 16);
  add(execDesk(), 154, 204); solid(110, 172, 88, 30);

  // Phòng họp lớn (trên phải)
  add(whiteboard(), 724, 150); solid(674, 126, 100, 22);
  add(meetingTable(), 724, 222); solid(632, 176, 184, 42);

  // Khu Trưởng phòng (trên giữa hơi lệch trái, dưới phòng Chủ tịch)
  add(singleDesk(), 148, 328); solid(120, 298, 56, 28);
  add(filingCab(), 48, 328); solid(36, 300, 24, 28);

  // Khu làm việc mở (trung tâm - 2 dãy bàn lớn 3 chỗ + 1 dãy bên phải)
  add(workDeskBank(), 300, 344); solid(230, 314, 140, 28);
  add(workDeskBank(), 300, 424); solid(230, 394, 140, 28);
  add(workDeskBank(), 586, 344); solid(516, 314, 140, 28);

  // Góc HRM (dưới trái)
  add(roundTable(), 118, 456); solid(96, 430, 44, 24);
  add(officeSofa(), 196, 514); solid(164, 488, 64, 24);

  // Pantry & Lounge (dưới phải)
  add(pantryCounter(), 744, 446); solid(688, 412, 112, 32);
  add(officeSofa(), 744, 514); solid(712, 488, 64, 24);

  // Cây cối văn phòng rải khắp không gian cho xanh mát
  const fig = officePlant('fig'), mon = officePlant('monstera'), palm = officePlant('palm');
  const plants = [
    [fig, 260, 158], [palm, 38, 250], [mon, 336, 158], [fig, 530, 158],
    [palm, 852, 158], [mon, 850, 250], [fig, 38, 360], [palm, 38, 514],
    [mon, 376, 514], [fig, 520, 514], [palm, 852, 366], [mon, 852, 514],
  ];
  for (const [img, px, py] of plants) {
    add(img, px, py);
    solid(px - 8, py - 8, 16, 8);
  }

  // Ga tàu phía nam để đi về trại Chẻo hoặc các nước khác
  const { img, lanterns } = stationImg('GA VĂN PHÒNG');
  add(img, OSTATION.x, ORAIL - 30);
  solid(OSTATION.x - img.width / 2 + 8, ORAIL - 36, 8, 6);
  solid(OSTATION.x + img.width / 2 - 16, ORAIL - 36, 8, 6);
  props.sort((a, b) => a.sy - b.sy);

  // 2 bé Chẻo mascot dạo/ngồi trong văn phòng
  const seats = [
    { x: 448, y: 210, model: 0, hat: false, n: 1 },
    { x: 678, y: 492, model: 2, hat: true, n: 2 },
  ];

  // NPCs: Chủ tịch, Trưởng phòng (đeo kính, tóc hơi ít), HRM, Lead + 2 nhân viên phụ
  const npcs = [
    {
      name: 'Chủ tịch', sprite: 'chairman', x: 154, y: 222, action: 'wave',
      ambientCd: 9, ambientDist: 62,
      lines: [
        'Chào mừng bạn ghé thăm tổng hành dinh! Thấy văn phòng rộng rãi chứ?',
        'Quý này KPI tăng đẹp lắm, cả công ty cố gắng phát huy nhé!',
        'Trưởng phòng đâu rồi? Nhắc anh ấy đi kiểm tra tiến độ dự án đi.',
        'Nuôi bé Chẻo ở sảnh cũng giúp anh em giảm stress phết đấy.',
      ],
    },
    {
      name: 'Trưởng phòng', sprite: 'deptHead', x: 148, y: 348, action: 'chat',
      ambientCd: 8, ambientDist: 62,
      lines: [
        'Deadline sát nút rồi mà code vẫn còn bug à… hói hết cả đầu rồi đây!',
        'Tôi đeo kính soi kỹ từng dòng báo cáo đấy nhé, đừng qua mặt tôi.',
        'Tháng này tóc rụng thêm mấy sợi vì vụ release tối qua…',
        'Thôi được rồi, làm xong task sớm thì tôi duyệt cho về với Chẻo sớm!',
        'Em nhắc Lead chuẩn bị slide họp 3 giờ chiều với Chủ tịch hộ tôi nhé.',
      ],
    },
    {
      name: 'HRM', sprite: 'hrm', x: 118, y: 478, action: 'wave',
      ambientCd: 8, ambientDist: 64,
      lines: [
        'Chào bạn! Nhớ chấm công đầy đủ trước 9 giờ sáng nhé.',
        'Tháng này công ty tổ chức team building ra Trại Chẻo chơi đấy!',
        'Bạn cần đăng ký nghỉ phép hay hỏi về lương thưởng cứ gặp chị nha.',
        'Bầu không khí văn phòng mình xanh mát dễ chịu quá ha!',
        'Nhắc mọi người uống đủ nước và ra Pantry lấy bánh ăn nhẹ nhé.',
      ],
    },
    {
      name: 'Team Lead', sprite: 'lead', x: 356, y: 374, action: 'walk',
      path: [[246, 374], [462, 374], [462, 300], [560, 374]], speed: 15,
      ambientCd: 8, ambientDist: 60,
      lines: [
        'Daily standup 5 phút nha anh em, hôm nay ai bị blocker gì không?',
        'Task này dễ mà, chắc tầm 15 phút là xong… (chắc thế).',
        'Để mình review PR cho xong rồi ra Pantry làm ly espresso.',
        'Đừng đẩy thẳng code lên main nữa nha mấy ông thần!',
        'Team mình làm xong sprint này là được thưởng thêm Xu đấy!',
      ],
    },
    {
      name: 'Anh Minh (Dev)', sprite: 'guy', x: 724, y: 242, action: 'chat',
      ambientCd: 11, ambientDist: 52,
      lines: [
        'Đang ngồi phòng họp đợi Trưởng phòng soi chart KPI nè…',
        'Máy cà phê ngoài Pantry hôm nay pha đậm vị ghê!',
      ],
    },
    {
      name: 'Chị Hà (QA)', sprite: 'glasses', x: 644, y: 454, action: 'sip',
      ambientCd: 11, ambientDist: 52,
      lines: [
        'Lại mới tìm thêm 3 con bug nhỏ ngay trước giờ nghỉ trưa…',
        'Bé Chẻo ở góc Pantry béo tròn nhìn cưng xỉu luôn á!',
      ],
    },
  ];

  const glows = [
    { x: 154, y: 170, r: 46, c: 0 },
    { x: 724, y: 196, r: 52, c: 0 },
    { x: 300, y: 344, r: 56, c: 1 },
    { x: 744, y: 432, r: 42, c: 0 },
  ];
  for (const lx of lanterns) glows.push({ x: OSTATION.x + lx, y: ORAIL - 30 - img.height + 30, r: 24, c: 2 });

  const lighting = { mode: 'outdoor', glowMax: 0.55, glowOffset: 0.12, dayTint: [252, 252, 255] };
  const weather = { type: 'none' };
  return { bg, props, solids, glows, lighting, weather, seats, npcs };
}
