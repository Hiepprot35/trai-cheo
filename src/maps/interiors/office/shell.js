// Văn phòng: nền, tường và khung cảnh ngoài cửa kính.
import { OW, OH, OHZ, ORAIL } from './data.js';
import { OL } from '../office.js';

export function citySky(g) {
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

export function officeFloorAndWalls(g) {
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
