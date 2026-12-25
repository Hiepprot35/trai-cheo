// màn Văn phòng lớn (Office): Phòng Chủ tịch, Phòng họp, Khu làm việc mở, Góc HRM, Pantry & sảnh thang máy (văn phòng nằm trong toà Golden Palace)
import { yepGateProp } from './yep.js';

export const OW = 56 * 16, OH = 38 * 16, OHZ = 104, ORAIL = 586;
// chỗ bước ra khỏi thang máy (lên từ sảnh Golden Palace); ORAIL chỉ còn là mép nam của sàn
export const OSTATION = { x: 790, y: 298 };
export const OSHOPS = [
  { id: 'checkin', x: 726, y: 296, label: 'Máy chấm công (E)' },
  { id: 'workdesk', x: 586, y: 356, label: 'Làm việc tại bàn (E)' },
  { id: 'pantry', x: 744, y: 454, label: 'Pantry cà phê (E)' },
  { id: 'yep', x: 428, y: 218, label: 'Vào Tiệc Tết YEP (E)' },
  { id: 'exit', x: OSTATION.x, y: OSTATION.y - 6, label: 'Thang máy xuống sảnh (E)' },
];

const WORK_KEY = 'trai-cheo-work-v1';
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const nowHM = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export const WorkLog = {
  load() {
    const t = todayStr();
    try {
      const raw = JSON.parse(localStorage.getItem(WORK_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        if (raw.day !== t) {
          return { day: t, checkedIn: false, inTime: '', worked: false, saleDone: false, saleCount: raw.saleCount || 0, checkedOut: false, outTime: '', totalDays: raw.totalDays || 0 };
        }
        return {
          day: t,
          checkedIn: !!raw.checkedIn,
          inTime: raw.inTime || '',
          worked: !!raw.worked,
          saleDone: !!raw.saleDone,
          saleCount: raw.saleCount || 0,
          checkedOut: !!raw.checkedOut,
          outTime: raw.outTime || '',
          totalDays: raw.totalDays || 0,
        };
      }
    } catch { /* bỏ qua */ }
    return { day: t, checkedIn: false, inTime: '', worked: false, saleDone: false, saleCount: 0, checkedOut: false, outTime: '', totalDays: 0 };
  },
  save(s) {
    try { localStorage.setItem(WORK_KEY, JSON.stringify(s)); } catch { /* bỏ qua */ }
    return s;
  },
  checkIn() {
    const s = this.load();
    if (s.checkedIn) return { ok: false, state: s };
    s.checkedIn = true; s.inTime = nowHM();
    this.save(s);
    return { ok: true, state: s };
  },
  doWork() {
    const s = this.load();
    if (!s.checkedIn) return { ok: false, reason: 'not_in', state: s };
    if (s.worked) return { ok: false, reason: 'done', state: s };
    s.worked = true;
    this.save(s);
    return { ok: true, state: s };
  },
  completeSale(words = 0) {
    const s = this.load();
    if (words < 10) return { ok: false, reason: 'short', state: s };
    const firstToday = !s.saleDone;
    s.saleDone = true;
    if (firstToday) s.saleCount = (s.saleCount || 0) + 1;
    this.save(s);
    return { ok: true, firstToday, state: s };
  },
  checkOut() {
    const s = this.load();
    if (!s.checkedIn) return { ok: false, reason: 'not_in', state: s };
    if (s.checkedOut) return { ok: false, reason: 'done', state: s };
    s.checkedOut = true; s.outTime = nowHM();
    s.totalDays = (s.totalDays || 0) + 1;
    this.save(s);
    return { ok: true, state: s };
  },
};

export const WORK_TASKS = [
  'Đã fix xong 3 bug, đẩy PR và cập nhật báo cáo KPI!',
  'Đã hoàn thành API mới và test xanh lè cả bộ unit test!',
  'Đã review PR cho team và chốt kế hoạch sprint tiếp theo!',
  'Đã xử lý xong task ưu tiên và báo cáo tiến độ cho Trưởng phòng!',
];

export const SALE_PROMPTS = [
  'Ticket từ Lead: Viết 10 từ SEO rủ khách đi Trại Chẻo cuối tuần.',
  'Ticket từ Lead: Viết 10 từ SEO giới thiệu Son 3CE Kuromi Olive Hàn Quốc.',
  'Ticket từ Lead: Viết 10 từ SEO tuýp Sữa rửa tay Dang Dang dịu nhẹ.',
  'Ticket từ Lead: Viết 10 từ SEO combo cà phê & bánh flan ở Trại Chẻo.',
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
  const floorTop = OHZ + 22;
  const wallTop = ORAIL - 56;
  const wallBot = ORAIL - 46;

  // tường nền phía bắc + khung kính toàn cảnh (giữ citySky đã vẽ phía sau, không khoét clearRect)
  R(g, '#4f5d70', 0, 0, OW, 8);
  let wx = 0;
  for (let x = 24; x < OW - 24; x += 72) {
    // trụ tường giữa các khung kính
    if (x > wx) {
      R(g, '#dfe5ed', wx, 8, x - wx, OHZ - 8);
      if (x - wx > 2) R(g, '#cbd3de', wx, 8, 2, OHZ - 8);
    }
    // khung kính + thanh chia nhẹ bên trong
    const fw = Math.min(66, OW - 24 - x);
    R(g, '#4f5d70', x, 8, fw, 3);
    R(g, '#4f5d70', x, 8, 3, OHZ - 8);
    R(g, '#4f5d70', x + fw - 3, 8, 3, OHZ - 8);
    R(g, '#4f5d70', x, OHZ - 5, fw, 5);
    if (fw > 34) R(g, '#4f5d7088', x + Math.floor(fw / 2), 11, 2, OHZ - 16);
    wx = x + fw;
  }
  if (wx < OW) R(g, '#dfe5ed', wx, 8, OW - wx, OHZ - 8);

  // bệ cửa sổ & tường chân phía bắc
  R(g, '#eef1f5', 0, OHZ - 4, OW, 4);
  R(g, '#d9dfe8', 0, OHZ, OW, 18);
  R(g, '#b8c2d0', 0, OHZ + 18, OW, 4);

  // helper tạo mảng lát gạch/thảm kẹp gọn trong ranh giới phòng
  const clipZone = (x0, y0, x1, y1, draw) => {
    g.save();
    g.beginPath();
    g.rect(x0, y0, x1 - x0, y1 - y0);
    g.clip();
    draw();
    g.restore();
  };

  // nền sân ga tàu phía nam: gạch lát bê tông mịn có ron nhẹ + đốm đá
  clipZone(0, wallTop, OW, OH, () => {
    for (let y = wallTop; y < OH; y += 16) {
      const row = ((y - wallTop) / 16) | 0;
      const off = (row % 2) * 12;
      for (let x = -12 + off; x < OW; x += 24) {
        const alt = ((x + y) >> 4) & 1;
        R(g, alt ? '#c9cfd8' : '#c0c7d1', x, y, 24, 16);
        R(g, '#d5dbe3', x + 1, y + 1, 22, 1);
        R(g, '#aeb6c2', x, y + 15, 24, 1);
        R(g, '#aeb6c2', x + 23, y, 1, 16);
        R(g, '#b4bcc7', x + 6 + (row % 3) * 4, y + 7, 2, 1);
        R(g, '#d3d9e2', x + 14 - (row % 2) * 3, y + 11, 2, 1);
      }
    }
  });

  // 1) Khu làm việc mở (trung tâm): thảm nỉ ô vuông hiện đại, ron mờ & vân dệt mịn
  clipZone(18, floorTop, OW - 18, wallTop, () => {
    for (let y = floorTop; y < wallTop; y += 16) {
      for (let x = 18; x < OW - 18; x += 16) {
        const tx = ((x - 18) / 16) | 0;
        const ty = ((y - floorTop) / 16) | 0;
        const alt = (tx + ty) % 2;
        R(g, alt ? '#dfe4ec' : '#d8dee7', x, y, 16, 16);
        // vân dệt thảm mịn theo hướng vuông góc mỗi ô
        if (alt) {
          for (let i = 2; i < 15; i += 4) R(g, '#e6ebf2', x + i, y + 2, 1, 12);
          R(g, '#cfd6e0', x + 5, y + 11, 2, 1);
        } else {
          for (let j = 2; j < 15; j += 4) R(g, '#ced5df', x + 2, y + j, 12, 1);
          R(g, '#e2e7ef', x + 10, y + 5, 2, 1);
        }
        // đường ron ghép tấm thảm thật nhẹ
        R(g, '#c6cdd8', x, y + 15, 16, 1);
        R(g, '#c6cdd8', x + 15, y, 1, 16);
      }
    }
  });

  // 2) Phòng Chủ tịch (trên trái: x 18..290, y 126..262): sàn gỗ óc chó so le có vân gỗ + thảm đỏ viền vàng
  clipZone(18, floorTop, 290, 262, () => {
    for (let y = floorTop; y < 262; y += 10) {
      const row = ((y - floorTop) / 10) | 0;
      const off = (row % 3) * 14;
      for (let x = 18 - off; x < 290; x += 36) {
        const seed = (((x * 13 + row * 7) | 0) & 3);
        const base = ['#b58252', '#aa7748', '#be8b5b', '#a37143'][seed];
        R(g, base, x, y, 36, 10);
        // highlight cạnh trên + vân gỗ
        R(g, '#c99869', x + 1, y + 1, 34, 1);
        R(g, '#8d5f35', x + 6 + seed * 3, y + 4, 12, 1);
        R(g, '#96663c', x + 18 - seed * 2, y + 7, 10, 1);
        // khe ván gỗ
        R(g, '#7c512c', x, y + 9, 36, 1);
        R(g, '#7c512c', x + 35, y, 1, 10);
      }
    }
    // bóng nhẹ dưới thảm đỏ
    R(g, '#4f2c1638', 74, 170, 164, 78);
    // thảm nhung đỏ hoa văn vàng
    R(g, '#75202d', 72, 168, 164, 78);
    R(g, '#9c3242', 76, 172, 156, 70);
    R(g, '#e0be72', 80, 176, 148, 62);
    R(g, '#8a2b38', 83, 179, 142, 56);
    R(g, '#a33847', 87, 183, 134, 48);
    // họa tiết góc thảm
    for (const [cx, cy] of [[84, 180], [218, 180], [84, 228], [218, 228]]) {
      R(g, '#e8c97e', cx, cy, 6, 6);
      R(g, '#8a2b38', cx + 2, cy + 2, 2, 2);
    }
    // tua rua hai đầu thảm
    for (let ry = 172; ry < 244; ry += 4) {
      R(g, '#e8d4a2', 69, ry, 3, 2);
      R(g, '#e8d4a2', 236, ry, 3, 2);
    }
  });

  // 3) Phòng họp lớn (trên phải: x 564..878, y 126..262): thảm xanh xám có viền khung lịch sự
  clipZone(564, floorTop, OW - 18, 262, () => {
    for (let y = floorTop; y < 262; y += 16) {
      for (let x = 564; x < OW - 18; x += 16) {
        const tx = ((x - 564) / 16) | 0;
        const ty = ((y - floorTop) / 16) | 0;
        const alt = (tx + ty) % 2;
        R(g, alt ? '#c5d2e2' : '#bcc9da', x, y, 16, 16);
        R(g, alt ? '#cfdbe9' : '#c6d2e1', x + 2, y + 3, 12, 1);
        R(g, '#aebcd0', x + 3, y + 9, 10, 1);
        R(g, '#aab8cc', x, y + 15, 16, 1);
        R(g, '#aab8cc', x + 15, y, 1, 16);
      }
    }
    // dải viền thảm xanh đậm chạy quanh phòng họp
    R(g, '#889bb5', 568, floorTop + 4, OW - 18 - 572, 3);
    R(g, '#889bb5', 568, 255, OW - 18 - 572, 3);
    R(g, '#889bb5', 568, floorTop + 4, 3, 254 - floorTop);
    R(g, '#889bb5', OW - 25, floorTop + 4, 3, 254 - floorTop);
  });

  // 4) Góc Pantry (dưới phải: x 646..878, y 390..530): gạch gỗ sáng so le ấm cúng + nẹp đồng
  clipZone(646, 390, OW - 18, wallTop, () => {
    for (let y = 390; y < wallTop; y += 14) {
      const row = ((y - 390) / 14) | 0;
      const off = (row % 2) * 14;
      for (let x = 646 - off; x < OW - 18; x += 28) {
        const alt = (((x + row * 7) | 0) % 2) === 0;
        R(g, alt ? '#eadcc4' : '#e0cfb3', x, y, 28, 14);
        R(g, '#f4ead8', x + 1, y + 1, 26, 1);
        R(g, '#ccb796', x + 5, y + 6, 10, 1);
        R(g, '#cbb594', x, y + 13, 28, 1);
        R(g, '#cbb594', x + 27, y, 1, 14);
      }
    }
    R(g, '#b89f78', 646, 390, 2, wallTop - 390);
    R(g, '#b89f78', 646, 390, OW - 18 - 646, 2);
  });

  // 5) Lối đi sảnh chính đá kem terrazzo bóng nhẹ + thảm đón khách trước cửa
  clipZone(400, floorTop, 496, wallBot, () => {
    for (let y = floorTop; y < wallBot; y += 16) {
      for (let x = 400; x < 496; x += 16) {
        const alt = (((x - 400) >> 4) + ((y - floorTop) >> 4)) % 2;
        R(g, alt ? '#f2efe8' : '#e9e4db', x, y, 16, 16);
        // vân sáng đá kem & hạt terrazzo nhỏ
        R(g, '#faf8f3', x + 2, y + 2, 10, 1);
        R(g, '#d8d2c6', x + 4, y + 8, 2, 2);
        R(g, '#cdc5b7', x + 11, y + 5, 1, 2);
        R(g, '#d6cfc2', x, y + 15, 16, 1);
        R(g, '#d6cfc2', x + 15, y, 1, 16);
      }
    }
  });
  R(g, '#bdb6a8', 398, floorTop, 2, wallBot - floorTop);
  R(g, '#e6e1d7', 400, floorTop, 1, wallBot - floorTop);
  R(g, '#bdb6a8', 496, floorTop, 2, wallBot - floorTop);
  R(g, '#e6e1d7', 495, floorTop, 1, wallBot - floorTop);

  // bóng đổ nhẹ từ tường & vách kính xuống mặt sàn để tăng chiều sâu 2.5D
  R(g, '#2e3a4a24', 18, floorTop, OW - 36, 5);
  R(g, '#2e3a4a18', 18, 274, 200, 4);
  R(g, '#2e3a4a18', 638, 274, 240, 4);
  R(g, '#2e3a4a1c', 18, floorTop, 4, wallTop - floorTop);
  R(g, '#2e3a4a1c', OW - 22, floorTop, 4, wallTop - floorTop);

  // tường biên trái/phải
  R(g, '#4f5d70', 0, 0, 18, wallBot);
  R(g, '#4f5d70', OW - 18, 0, 18, wallBot);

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
  R(g, '#4f5d70', 0, wallTop, OW, 10);
  R(g, '#96c2de99', 24, wallTop + 2, OW - 48, 5);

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
  sign('KHU LÀM VIỆC', 268, 294, '#2f5d58');
  sign('GÓC HRM', 56, 382, '#7d344e');
  sign('PANTRY & CAFÉ', 706, 382, '#735032');
  sign('CHẤM CÔNG', 700, 238, '#246b57');
  sign('BÀN CỦA BẠN', 554, 294, '#365f9e');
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

function deskChair(backColor = '#3f5873', cushion = '#537396') {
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

function timeClockKiosk() {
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
function liftDoors() {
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

export function buildOffice() {
  const [bg, g] = mk(OW, OH);
  citySky(g);
  officeFloorAndWalls(g);
  // tường khép sảnh phía nam (chỗ này trước là sân ga)
  R(g, '#4f5d70', 0, ORAIL - 46, 18, OH - ORAIL + 46); R(g, '#4f5d70', OW - 18, ORAIL - 46, 18, OH - ORAIL + 46);
  R(g, '#4f5d70', 0, ORAIL - 46, OW, OH - ORAIL + 46); R(g, '#8a94a6', 18, ORAIL - 46, OW - 36, 2);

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
  solid(0, ORAIL - 56, OW, 10);

  // Phòng Chủ tịch (trên trái)
  add(bookshelf(), 68, 152); solid(40, 124, 56, 28);
  add(bossChair(), 154, 174); solid(142, 156, 24, 16);
  add(execDesk(), 154, 204); solid(110, 172, 88, 30);

  // Phòng họp lớn (trên phải)
  add(whiteboard(), 724, 150); solid(674, 126, 100, 22);
  add(meetingTable(), 724, 222); solid(632, 176, 184, 42);

  // Khu Trưởng phòng (trên giữa hơi lệch trái, dưới phòng Chủ tịch)
  add(singleDesk(), 148, 328); solid(120, 298, 56, 28);
  add(deskChair('#543f59', '#745a7a'), 148, 352);
  add(filingCab(), 48, 328); solid(36, 300, 24, 28);

  // Khu làm việc mở (trung tâm - 2 dãy bàn lớn 3 chỗ + 1 dãy bên phải) + ghế xoay từng chỗ
  add(workDeskBank(), 300, 344); solid(230, 314, 140, 28);
  add(workDeskBank(), 300, 424); solid(230, 394, 140, 28);
  add(workDeskBank(), 586, 344); solid(516, 314, 140, 28);
  const stdChair = deskChair('#3f5873', '#537396');
  const myChair = deskChair('#2b6cb0', '#4f94db');
  const warmChair = deskChair('#6e483c', '#8f6253');
  for (const bx of [256, 300, 344]) {
    add(stdChair, bx, 362);
    add(stdChair, bx, 442);
  }
  add(stdChair, 542, 362);
  add(myChair, 586, 362); // ghế ngồi làm việc của bạn
  add(stdChair, 630, 362);

  // Góc HRM (dưới trái)
  add(roundTable(), 118, 456); solid(96, 430, 44, 24);
  add(officeSofa(), 196, 514); solid(164, 488, 64, 24);

  // Pantry & Lounge (dưới phải) + ghế bar nhỏ
  add(pantryCounter(), 744, 446); solid(688, 412, 112, 32);
  add(warmChair, 710, 464);
  add(warmChair, 750, 464);
  add(officeSofa(), 744, 514); solid(712, 488, 64, 24);

  // Máy chấm công đặt ngay cạnh thang máy
  add(timeClockKiosk(), 726, 294); solid(719, 284, 14, 10);

  // Góc sự kiện Tiệc Tết YEP 2.5D có bạt backdrop & dây nhung quây 3 chiều sát tường bắc
  add(yepGateProp(), 428, 222);
  solid(328, 152, 66, 66);
  solid(462, 152, 66, 66);

  // Cây cối văn phòng rải khắp không gian cho xanh mát
  const fig = officePlant('fig'), mon = officePlant('monstera'), palm = officePlant('palm');
  const plants = [
    [fig, 260, 158], [palm, 38, 250], [mon, 308, 156], [fig, 548, 156],
    [palm, 852, 158], [mon, 850, 250], [fig, 38, 360], [palm, 38, 514],
    [mon, 340, 514], [fig, 520, 514], [palm, 852, 366], [mon, 852, 514],
  ];
  for (const [img, px, py] of plants) {
    add(img, px, py);
    solid(px - 8, py - 8, 16, 8);
  }

  // thang máy xuống sảnh Golden Palace
  add(liftDoors(), OSTATION.x, OSTATION.y - 20);
  solid(OSTATION.x - 36, 262, 72, 16);
  props.sort((a, b) => a.sy - b.sy);

  // 2 bé Chẻo mascot dạo/ngồi trong văn phòng
  const seats = [
    { x: 486, y: 234, model: 0, hat: false, n: 1 },
    { x: 678, y: 492, model: 2, hat: true, n: 2 },
  ];

  // NPCs: Chủ tịch, Trưởng phòng (đeo kính, tóc hơi ít), HRM, Lead + 2 nhân viên phụ
  const npcs = [
    {
      name: 'Chủ tịch', sprite: 'chairman', x: 154, y: 222, action: 'wave',
      ambientCd: 11, ambientDist: 56,
      lines: ['Lại đây chọn chủ đề trao đổi nhé! (Bấm E để mở hội thoại)'],
      script: [
        {
          speaker: 'Chủ tịch', sprite: 'chairman',
          text: 'Chào em! Hôm nay em lên văn phòng gặp tôi có việc gì nào?',
          choices: [
            {
              label: 'Báo cáo tiến độ dự án & kết quả KPI',
              reward: {
                giftKey: 'chairman_3ce_kuromi',
                item: 'lip_3ce_kuromi',
                coins: 30,
                coinsRepeat: 10,
                msg: 'Chủ tịch thưởng Son 3CE Kuromi Olive Hàn Quốc & +30 Xu!',
                repeatMsg: 'Chủ tịch khen làm tốt (+10 Xu, son 3CE Kuromi đã nhận trước đó)!',
              },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Dạ em báo cáo nhanh: các task quan trọng đã xong, KPI quý này tăng rất đẹp ạ!' },
                { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Xuất sắc! Tinh thần làm việc thế này xứng đáng có thưởng lớn.' },
                { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Tôi tặng riêng em thỏi Son 3CE Kuromi Olive Hàn Quốc phiên bản giới hạn kèm 30 Xu nhé!' },
                { speaker: 'Bạn', sprite: 'office_player', text: 'Ôi xịn quá, em cảm ơn Chủ tịch nhiều lắm ạ!' },
              ],
            },
            {
              label: 'Kể chuyện mấy bé Chẻo béo ở trại',
              reward: { coins: 20, msg: 'Chủ tịch cười vui và lì xì +20 Xu!' },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Ở Trại Chẻo mới đón thêm khách, mấy bé béo tròn lăn khắp sân luôn ạ!' },
                { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Haha nghe đã thấy giải trí rồi. Làm việc căng thẳng nhớ về chơi với mấy bé cho thư giãn nhé!' },
                { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Cầm 20 Xu mua thêm ít bánh cho tụi nhỏ nha.' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Trưởng phòng', sprite: 'deptHead', x: 148, y: 348, action: 'chat',
      ambientCd: 10, ambientDist: 56,
      lines: ['Deadline dí sát nút rồi… (Bấm E để nói chuyện)'],
      script: [
        {
          speaker: 'Trưởng phòng', sprite: 'deptHead',
          text: 'Ơi em ơi, hôm nay deadline dí sát quá, em muốn bàn gì nào?',
          choices: [
            {
              label: 'Hỏi tiến độ deadline & báo cáo',
              reward: { coins: 15, msg: 'Đã cập nhật tiến độ với Trưởng phòng (+15 Xu)!' },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Chủ tịch dặn em hỏi thăm tiến độ dự án ạ. Mà anh có vẻ hơi mệt nha.' },
                { speaker: 'Trưởng phòng', sprite: 'deptHead', text: 'Tháng này release mấy đợt liên tiếp, tóc tôi vốn đã ít nay lại rụng thêm mấy sợi rồi đây này!' },
                { speaker: 'Trưởng phòng', sprite: 'deptHead', text: 'Đeo kính soi kỹ từng dòng báo cáo rồi mà bug cứ từ đâu nhảy ra… xong sớm tôi duyệt về sớm luôn!' },
              ],
            },
            {
              label: 'Rủ anh nghỉ tay uống cà phê Pantry',
              reward: { coins: 15, msg: 'Trưởng phòng cảm kích (+15 Xu)!' },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Anh tạm gác bàn phím ra Pantry làm ly cà phê cho đỡ căng thẳng đi ạ.' },
                { speaker: 'Trưởng phòng', sprite: 'deptHead', text: 'Ôi may có em nhắc, anh nãy giờ chưa uống ngụm nước nào! Lát nhớ nhắn Team Lead chốt slide nha.' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'HRM', sprite: 'hrm', x: 118, y: 478, action: 'wave',
      ambientCd: 10, ambientDist: 58,
      lines: ['Nhớ chấm công nha! (Bấm E để trao đổi)'],
      script: [
        {
          speaker: 'HRM', sprite: 'hrm',
          text: 'Chào bạn! Sáng nay bạn đã quẹt thẻ chấm công chưa? Bạn muốn hỏi chị việc gì nào?',
          choices: [
            {
              label: 'Báo cáo chấm công & nhận phúc lợi tháng',
              reward: {
                giftKey: 'hrm_hand_wash',
                item: 'hand_wash',
                coins: 20,
                coinsRepeat: 10,
                msg: 'HRM tặng Sữa rửa tay Dang Dang & +20 Xu!',
                repeatMsg: 'HRM khen đi làm đều (+10 Xu, Sữa rửa tay Dang Dang đã nhận trước đó)!',
              },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Dạ em vừa xuống tàu là chạy thẳng vào máy chấm công liền ạ!' },
                { speaker: 'HRM', sprite: 'hrm', text: 'Chăm chỉ quá trời! Tháng này công ty có gói quà chăm sóc cá nhân cho nhân viên đi làm đúng giờ.' },
                { speaker: 'HRM', sprite: 'hrm', text: 'Chị tặng bạn tuýp Sữa rửa tay Dang Dang (The Orchid Skin) màu xanh sữa dịu nhẹ kèm 20 Xu nhé!' },
                { speaker: 'Bạn', sprite: 'office_player', text: 'Ôi tuýp xinh quá, em cảm ơn chị HRM nhiều ạ!' },
              ],
            },
            {
              label: 'Hỏi lịch team building Trại Chẻo',
              reward: { coins: 15, msg: 'Đã nắm lịch team building (+15 Xu)!' },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Chị ơi bao giờ công ty mình đi team building ra Trại Chẻo thế ạ?' },
                { speaker: 'HRM', sprite: 'hrm', text: 'Cuối tháng này nha! Chị đang chốt số lượng người và đặt vé tàu cho cả công ty.' },
                { speaker: 'Bạn', sprite: 'office_player', text: 'Tuyệt quá, để em về dọn sân trại đón mọi người luôn!' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Team Lead', sprite: 'lead', x: 356, y: 374, action: 'walk',
      path: [[246, 374], [462, 374], [462, 300], [560, 374]], speed: 15,
      ambientCd: 10, ambientDist: 54,
      lines: ['Daily standup nào! (Bấm E để họp)'],
      script: [
        {
          speaker: 'Team Lead', sprite: 'lead',
          text: 'À vừa đúng lúc! Hôm nay bạn muốn trao đổi nhanh phần nào?',
          choices: [
            {
              label: 'Daily standup & review PR',
              reward: { coins: 15, msg: 'Hoàn tất daily standup (+15 Xu)!' },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Trưởng phòng đang hỏi slide báo cáo 3 giờ chiều với Chủ tịch đấy anh ơi.' },
                { speaker: 'Team Lead', sprite: 'lead', text: 'Hả? 3 giờ chiều nay rồi á? Mình tưởng tuần sau… thôi xong!' },
                { speaker: 'Team Lead', sprite: 'lead', text: 'Task này chắc sửa 15 phút là xong… nhớ đừng push thẳng code lên nhánh main nhé!' },
              ],
            },
            {
              label: 'Hỏi mẹo fix bug nhanh',
              reward: { coins: 15, msg: 'Đã bỏ túi thêm kinh nghiệm (+15 Xu)!' },
              reply: [
                { speaker: 'Team Lead', sprite: 'lead', text: 'Bí kíp là cứ đọc kỹ log từ dưới lên, đừng quên check localStorage và cache!' },
                { speaker: 'Team Lead', sprite: 'lead', text: 'Cần pair-debug thì ới mình ở dãy bàn trung tâm nha.' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Anh Minh (Dev)', sprite: 'guy', x: 724, y: 242, action: 'chat',
      ambientCd: 12, ambientDist: 50,
      lines: ['Đang chờ họp… (Bấm E)'],
      script: [
        { speaker: 'Anh Minh (Dev)', sprite: 'guy', text: 'Chào bạn, ngồi xuống bàn họp đợi với mình chút nhé.' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Hôm nay phòng họp căng thẳng không anh?' },
        { speaker: 'Anh Minh (Dev)', sprite: 'guy', text: 'Cột KPI xanh lè trên bảng trắng kìa nên chắc Chủ tịch vui thôi. Chứ anh Trưởng phòng thì vẫn soi từng pixel!' },
        { speaker: 'Anh Minh (Dev)', sprite: 'guy', text: 'Tí họp xong ra Pantry làm ly espresso cho tỉnh táo nhé.' },
      ],
    },
    {
      name: 'Chị Hà (QA)', sprite: 'glasses', x: 644, y: 454, action: 'sip',
      ambientCd: 12, ambientDist: 50,
      lines: ['Lại lòi ra 3 bug… (Bấm E)'],
      script: [
        { speaker: 'Chị Hà (QA)', sprite: 'glasses', text: 'Suỵt… chị vừa test ra thêm 3 con bug nhỏ ngay trước giờ nghỉ trưa!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Trời ơi, Team Lead nghe được chắc xỉu luôn quá.' },
        { speaker: 'Chị Hà (QA)', sprite: 'glasses', text: 'Thôi để chị uống xong cốc trà này rồi log ticket nhẹ nhàng cho team sửa.' },
        { speaker: 'Chị Hà (QA)', sprite: 'glasses', text: 'May mà có bé Chẻo béo ở góc Pantry, nhìn cục bông đó là hết stress liền!' },
      ],
    },
    {
      name: 'Bé Linh (Design)', sprite: 'blonde', x: 256, y: 360, action: 'chat',
      ambientCd: 14, ambientDist: 44,
      lines: ['Chỉnh xong nút bo tròn 8px rồi!', 'Ai cho mình xin mã màu xanh sữa với?'],
      script: [
        { speaker: 'Bé Linh (Design)', sprite: 'blonde', text: 'Chào bạn! Mình đang chỉnh lại bảng màu UI theo tông pastel dịu mắt hơn.' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Trông xinh xắn lắm luôn, cố lên nhé!' },
      ],
    },
    {
      name: 'Anh Dũng (BE)', sprite: 'guy', x: 300, y: 360, action: 'sip',
      ambientCd: 15, ambientDist: 44,
      lines: ['API chạy xanh lè!', 'Ai vừa drop database môi trường dev thế?!'],
      script: [
        { speaker: 'Anh Dũng (BE)', sprite: 'guy', text: 'Hôm nay server chạy mượt lắm, không có bug gì lớn cả!' },
        { speaker: 'Anh Dũng (BE)', sprite: 'guy', text: 'Bạn ngồi bàn bên phải làm việc xong nhớ commit gọn gàng nhé.' },
      ],
    },
    {
      name: 'Chị Mai (PM)', sprite: 'frenchLady', x: 256, y: 440, action: 'wave',
      ambientCd: 14, ambientDist: 48,
      lines: ['Cập nhật Jira giúp chị nhé!', 'Sprint này cả team làm đỉnh quá!'],
      script: [
        { speaker: 'Chị Mai (PM)', sprite: 'frenchLady', text: 'Chào buổi sáng! Tiến độ hôm nay ổn áp không em?' },
        { speaker: 'Chị Mai (PM)', sprite: 'frenchLady', text: 'Xong task thì nhớ quẹt thẻ tan ca đúng giờ nha.' },
      ],
    },
    {
      name: 'Khánh (Intern)', sprite: 'blondGuy', x: 344, y: 440, action: 'music',
      ambientCd: 14, ambientDist: 46,
      lines: ['Em đang học git rebase ạ…', 'Cà phê ở Pantry ngon quá trời!'],
      script: [
        { speaker: 'Khánh (Intern)', sprite: 'blondGuy', text: 'Anh/chị ơi, cho em hỏi git push --force có sao không ạ?' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Đừng nha Khánh ơi!! Team Lead xỉu tại chỗ đó!' },
      ],
    },
    {
      name: 'Tuấn (Mobile)', sprite: 'artist', x: 542, y: 360, action: 'chat',
      ambientCd: 13, ambientDist: 44,
      lines: ['Ngồi cạnh bạn làm việc vui ghê!', 'Build Xcode sắp xong rồi…'],
      script: [
        { speaker: 'Tuấn (Mobile)', sprite: 'artist', text: 'Bạn về bàn ngồi rồi hả? Ngồi vào ghế bên cạnh bấm E là mở màn hình máy tính làm việc liền đó!' },
        { speaker: 'Tuấn (Mobile)', sprite: 'artist', text: 'View cửa sổ sau lưng mát mắt cực.' },
      ],
    },
    {
      name: 'Chị Trang (HR)', sprite: 'hrm', x: 184, y: 468, action: 'chat',
      ambientCd: 15, ambientDist: 48,
      lines: ['Nhớ đăng ký ăn trưa nha!', 'Hôm nay văn phòng đông vui ghê!'],
      script: [
        { speaker: 'Chị Trang (HR)', sprite: 'hrm', text: 'Hôm nay công ty có đông đủ mọi người nên rôm rả hẳn!' },
        { speaker: 'Chị Trang (HR)', sprite: 'hrm', text: 'Chúc bạn một ngày làm việc thật vui nhé.' },
      ],
    },
    {
      name: 'Nam (FE)', sprite: 'lead', x: 468, y: 460, action: 'walk',
      path: [[432, 460], [640, 460], [640, 392], [432, 392]], speed: 14,
      ambientCd: 13, ambientDist: 48,
      lines: ['Ra Pantry lấy trà sữa đây!', 'CSS canh giữa khó ghê…'],
      script: [
        { speaker: 'Nam (FE)', sprite: 'lead', text: 'Mình đang đi lấy thêm ly nước mát rồi quay lại code tiếp đây.' },
        { speaker: 'Nam (FE)', sprite: 'lead', text: 'Bàn bạn có view nhìn ra thành phố đẹp nhất văn phòng luôn á!' },
      ],
    },
    {
      name: 'Chị Vy (Sale)', sprite: 'glasses', x: 664, y: 242, action: 'wave',
      ambientCd: 15, ambientDist: 48,
      lines: ['Vừa chốt thêm khách mới rồi!', 'Phòng họp mát lạnh luôn!'],
      script: [
        { speaker: 'Chị Vy (Sale)', sprite: 'glasses', text: 'Hôm nay phòng họp kín lịch cả ngày, doanh số tăng vèo vèo!' },
        { speaker: 'Chị Vy (Sale)', sprite: 'glasses', text: 'Chút nữa cả phòng liên hoan nhẹ ở Pantry nhé.' },
      ],
    },
  ];

  const glows = [
    { x: 154, y: 170, r: 46, c: 0 },
    { x: 724, y: 196, r: 52, c: 0 },
    { x: 300, y: 344, r: 56, c: 1 },
    { x: 726, y: 272, r: 22, c: 1 },
    { x: 586, y: 334, r: 30, c: 1 },
    { x: 744, y: 432, r: 42, c: 0 },
    { x: 428, y: 204, r: 54, c: 2 },
  ];
  glows.push({ x: OSTATION.x, y: OSTATION.y - 48, r: 22, c: 1 });

  const lighting = { mode: 'outdoor', glowMax: 0.55, glowOffset: 0.12, dayTint: [252, 252, 255] };
  const weather = { type: 'none' };
  return { bg, props, solids, glows, lighting, weather, seats, npcs };
}

export const officePins = () => [
  { x: 154, y: 204, label: 'Phòng Chủ tịch', color: '#991b1b' },
  { x: 148, y: 328, label: 'Trưởng phòng', color: '#7c3aed' },
  { x: 118, y: 456, label: 'Góc HRM', color: '#db2777' },
  { x: 724, y: 210, label: 'Phòng họp lớn', color: '#2563eb' },
  { x: 726, y: 296, label: 'Máy chấm công', color: '#059669' },
  { x: 586, y: 356, label: 'Bàn của bạn', color: '#0284c7' },
  { x: 744, y: 454, label: 'Pantry & Café', color: '#b45309' },
  { x: 428, y: 204, label: 'Góc Tiệc Tết YEP', color: '#dc2626' },
  { x: OSTATION.x, y: OSTATION.y, label: 'Thang máy xuống sảnh', color: '#1d4ed8' },
];
