// bản vẽ hai tầng nhà Chẻo
import { IW, IH } from '../../core/data.js';

/* ---------- bên trong nhà (mở rộng 26x16, chia phòng & bếp) ---------- */
export function buildRoom() {
  const [bg, g] = mk(IW, IH);
  const rug = (rx, ry, w, h, c) => { for (let y = 0; y < h; y++) { const t = (y + .5) / h * 2 - 1, half = Math.sqrt(Math.max(0, 1 - t * t)) * w / 2; R(g, c, rx - half, ry + y, half * 2, 1); } };
  // sàn gỗ ấm cho phòng khách (giữa) và phòng ngủ (phải)
  for (let y = 64; y < IH; y += 16) for (let x = 136; x < IW; x += 1) R(g, ((x >> 4) + (y >> 4)) % 2 ? '#b98852' : '#c4925a', x, y, 1, 16);
  for (let y = 64; y < IH; y += 16) { R(g, '#946537', 136, y, IW - 136, 1); for (let x = 136 + ((y >> 4) % 2) * 24; x < IW; x += 48) R(g, '#946537', x, y, 1, 16); }
  for (let i = 0; i < 260; i++) R(g, '#a7753f', 140 + rnd() * (IW - 144), 64 + rnd() * (IH - 64), 3 + rnd() * 5, 1);
  // sàn gạch ca-rô sáng cho khu BẾP (trái: x=0..136)
  for (let y = 64; y < IH; y += 12) for (let x = 0; x < 136; x += 12) {
    const w = Math.min(12, 136 - x), h = Math.min(12, IH - y);
    R(g, (((x / 12) | 0) + ((y / 12) | 0)) % 2 ? '#ece6d8' : '#c8d0d8', x, y, w, h);
  }
  // tường nền kem & len chân tường
  R(g, '#e8eef2', 0, 0, 136, 64);
  for (let x = 0; x < 136; x += 12) R(g, '#d5dee6', x, 0, 1, 48);
  R(g, '#ecd3a8', 136, 0, 146, 64);
  for (let x = 136; x < 282; x += 8) R(g, '#e1c498', x, 0, 2, 48);
  R(g, '#f0dec2', 282, 0, IW - 282, 64);
  for (let x = 282; x < IW; x += 10) R(g, '#e3cca8', x, 0, 2, 48);
  R(g, '#8a5a35', 0, 46, IW, 18); R(g, '#a8703f', 0, 46, IW, 2); R(g, '#6b4630', 0, 62, IW, 2);
  for (let x = 0; x < IW; x += 12) R(g, '#774c2c', x, 50, 1, 12);
  // đèn dây Giáng sinh trên trần
  R(g, '#5f3b22', 0, 0, IW, 5); R(g, '#7a4c2a', 0, 5, IW, 1);
  for (let x = 6; x < IW; x += 10) R(g, x % 20 === 6 ? '#ffd25a' : '#ff6b6b', x, 6, 2, 2);
  R(g, '#2f6b4a', 0, 4, IW, 2);
  // tường bao quanh, chừa cửa chính ở giữa phòng khách (x: 190..238)
  R(g, '#5f3b22', 0, 0, 6, IH); R(g, '#5f3b22', IW - 6, 0, 6, IH); R(g, '#7a4c2a', 5, 0, 1, IH); R(g, '#7a4c2a', IW - 6, 0, 1, IH);
  R(g, '#5f3b22', 0, IH - 6, 190, 6); R(g, '#5f3b22', 238, IH - 6, IW - 238, 6);
  R(g, '#7a4c2a', 0, IH - 6, 190, 1); R(g, '#7a4c2a', 238, IH - 6, IW - 238, 1);
  // vách ngăn chia BẾP | PHÒNG KHÁCH | PHÒNG NGỦ (chừa lối đi rộng ở y: 112..196)
  for (const wx of [136, 282]) {
    R(g, '#6b4226', wx, 46, 6, 66); R(g, '#9a6842', wx + 1, 46, 4, 66); R(g, '#4a2b16', wx, 108, 6, 4);
    R(g, '#6b4226', wx, 196, 6, IH - 196); R(g, '#9a6842', wx + 1, 196, 4, IH - 196); R(g, '#4a2b16', wx, 196, 6, 4);
  }
  // biển tên từng phòng trên tường
  const roomSign = (label, cx, y = 10) => {
    const t = pixText(label, '#fff6dc', 6, true);
    const w = t.width + 8, h = 11, x = Math.round(cx - w / 2);
    R(g, '#4a2b16', x, y, w, h); R(g, '#7c4c29', x + 1, y + 1, w - 2, h - 2);
    g.drawImage(t, x + 4, y + 2);
  };
  roomSign('BẾP', 70, 9);
  roomSign('PHÒNG KHÁCH', 214, 9);
  roomSign('PHÒNG NGỦ', 332, 9);

  // ---- KHU BẾP (bên trái): tủ lạnh, bếp gas, bồn rửa, bàn ăn ----
  // tủ lạnh trắng bạc
  R(g, '#8e9aa6', 14, 34, 24, 42); R(g, '#e4edf2', 16, 36, 20, 38); R(g, '#c5d3de', 16, 52, 20, 2);
  R(g, '#6d7a88', 32, 42, 2, 7); R(g, '#6d7a88', 32, 57, 2, 9);
  // dãy kệ bếp + bếp nấu + bồn rửa
  R(g, '#8a5a35', 42, 46, 86, 28); R(g, '#d8d2c7', 42, 46, 86, 10); R(g, '#f0ece4', 42, 46, 86, 2);
  R(g, '#6e4426', 44, 58, 26, 14); R(g, '#6e4426', 73, 58, 24, 14); R(g, '#6e4426', 100, 58, 26, 14);
  // bồn rửa + vòi nước
  R(g, '#6d7a88', 48, 48, 18, 7); R(g, '#a9d3ec', 50, 49, 14, 5); R(g, '#5a6672', 56, 42, 2, 7);
  // bếp gas + nồi súp
  R(g, '#33363b', 76, 48, 18, 7); R(g, '#e04f3e', 79, 50, 4, 3); R(g, '#e04f3e', 87, 50, 4, 3);
  R(g, '#c5ccd4', 78, 43, 10, 6); R(g, '#96a0ab', 78, 43, 10, 2);
  // thớt & bát đồ ăn
  R(g, '#c99763', 104, 49, 12, 5); R(g, '#d8324a', 118, 48, 4, 4);
  // thảm nhỏ trước bếp
  rug(84, 88, 60, 18, '#5f8760'); rug(84, 88, 52, 12, '#b9d6b0');

  // ---- KHU PHÒNG KHÁCH (ở giữa): lò sưởi, thảm đỏ lớn, cửa chính ----
  rug(214, 146, 118, 68, '#7f2733'); rug(214, 146, 110, 60, '#d8c39a'); rug(214, 146, 100, 52, '#b23a48'); rug(214, 146, 70, 34, '#8f2a38');
  for (let i = 0; i < 8; i++) R(g, '#f0d49a', 180 + i * 9, 145, 4, 2);
  // cửa chính
  R(g, '#4d2615', 190, IH - 8, 48, 8); R(g, '#8a4a2a', 192, IH - 6, 44, 6); R(g, '#cfc6b8', 186, IH - 5, 56, 2); R(g, '#e9f1f8', 196, IH - 3, 36, 3);
  // lò sưởi đá
  R(g, '#6e6a77', 170, 20, 88, 46); R(g, '#8d8a95', 172, 22, 84, 42);
  for (let y = 24; y < 64; y += 8) for (let x = 172 + ((y >> 3) % 2) * 6; x < 256; x += 12) { R(g, '#a6a3ae', x, y, 10, 6); R(g, '#76727e', x, y + 6, 10, 1); }
  R(g, '#5f3b22', 162, 24, 104, 7); R(g, '#8a5a35', 162, 24, 104, 3); R(g, '#3d2818', 162, 30, 104, 1);
  R(g, '#17100c', 188, 36, 52, 28); R(g, '#2a1a12', 188, 36, 52, 3); R(g, '#6e6a77', 184, 62, 60, 4);
  for (let x = 164; x < 264; x += 4) { R(g, '#2f7a52', x, 20 + Math.sin(x * .6) * 1.5, 5, 4); if (x % 12 === 2) R(g, '#d8324a', x + 1, 22, 2, 2); }
  for (let x = 168; x < 262; x += 14) R(g, '#ffe27a', x, 19, 2, 2);
  [[174, '#d8324a'], [250, '#2f9a5a'], [206, '#f6f6f6']].forEach(([sx, c]) => { R(g, c, sx, 29, 6, 9); R(g, c, sx, 35, 10, 4); R(g, '#fff', sx, 29, 6, 2); });
  // khung ảnh treo tường
  const frame = fx => { R(g, '#5f3b22', fx, 22, 22, 26); R(g, '#e8d7b0', fx + 2, 24, 18, 22); const s = dogSprite('sit', 'down', 0, 1, false, false, 0); g.drawImage(s.c, 0, 12, 20, 20, fx + 1, 25, 18, 18); };
  frame(260);
  // nệm cún
  const bed = (bx, by) => { rug(bx, by, 36, 20, '#a8523a'); rug(bx, by - 1, 30, 15, '#e8a98a'); rug(bx, by - 1, 22, 9, '#f6cdb4'); };
  bed(166, 214); bed(262, 214); bed(342, 216);

  // ---- NHÃN CẦU THANG LÊN T2 (cầu thang dùng PNG Craftpix cpi_stairs) ----
  const stLbl = pixText('T2 ▲', '#ffe699', 6, true);
  g.drawImage(stLbl, Math.round(378 - stLbl.width / 2), 18);

  const solids = [
    // vách ngăn chia phòng
    { x: 136, y: 46, w: 6, h: 66 }, { x: 136, y: 196, w: 6, h: IH - 196 },
    { x: 282, y: 46, w: 6, h: 66 }, { x: 282, y: 196, w: 6, h: IH - 196 },
    // đồ bếp Craftpix
    { x: 14, y: 50, w: 24, h: 26 }, { x: 42, y: 50, w: 86, h: 24 },
    { x: 46, y: 136, w: 46, h: 36 },
    // lò sưởi & bàn trà phòng khách Craftpix
    { x: 170, y: 40, w: 88, h: 26 },
    { x: 148, y: 132, w: 18, h: 28 },
    { x: 256, y: 132, w: 18, h: 28 },
    { x: 196, y: 140, w: 36, h: 24 },
    // đồ phòng ngủ Craftpix
    { x: 295, y: 68, w: 28, h: 42 },
    { x: 326, y: 76, w: 13, h: 16 },
    { x: 294, y: 166, w: 26, h: 28 },
    { x: 358, y: 172, w: 26, h: 18 },
  ];
  const dummyI = { width: 1, height: 1 };
  const props = [
    // Thảm Craftpix nằm dưới chân người & cún
    { img: dummyI, tex: 'cpi_rug_purple_round', x: 168, y: 108, sy: -100 },
    { img: dummyI, tex: 'cpi_rug_red_sm', x: 296, y: 108, sy: -100, scale: 1.15 },
    // Khu Bếp (Craftpix Interior.png)
    { img: dummyI, tex: 'cpi_shelf_filled', x: 42, y: 24, sy: 80 },
    { img: dummyI, tex: 'cpi_barrel', x: 18, y: 56, sy: 80 },
    { img: dummyI, tex: 'cpi_sacks', x: 98, y: 56, sy: 78 },
    { img: dummyI, tex: 'cpi_dining_set', x: 36, y: 122, sy: 176 },
    { img: dummyI, tex: 'cpi_basket_veg', x: 106, y: 100, sy: 117 },
    { img: dummyI, tex: 'cpi_bowl_herbs', x: 18, y: 100, sy: 117 },
    // Khu Phòng Khách (Craftpix Interior.png)
    { img: dummyI, tex: 'cpi_table_potions', x: 146, y: 40, sy: 78 },
    { img: dummyI, tex: 'cpi_plant_pot', x: 262, y: 60, sy: 75 },
    { img: dummyI, tex: 'cpi_sofa_blue', x: 148, y: 124, sy: 160 },
    { img: dummyI, tex: 'cpi_sofa_blue', x: 256, y: 124, sy: 160, flipX: true },
    { img: dummyI, tex: 'cpi_table_round', x: 194, y: 130, sy: 165 },
    { img: dummyI, tex: 'cpi_vase', x: 209, y: 126, sy: 166 },
    // Khu Phòng Ngủ (Craftpix Interior.png)
    { img: dummyI, tex: 'cpi_stairs', x: 356, y: 26, sy: 84 },
    { img: dummyI, tex: 'cpi_bed', x: 294, y: 62, sy: 110, scale: 1.25 },
    { img: dummyI, tex: 'cpi_nightstand', x: 326, y: 72, sy: 92 },
    { img: dummyI, tex: 'cpi_bookcase', x: 294, y: 152, sy: 196 },
    { img: dummyI, tex: 'cpi_crate_pair', x: 358, y: 166, sy: 190 },
    { img: dummyI, tex: 'cpi_plant_pot', x: 384, y: 166, sy: 182 },
  ];
  const glows = [{ x: 214, y: 52, r: 78, c: 2 }, { x: 378, y: 102, r: 34, c: 1 }, { x: 84, y: 66, r: 42, c: 0 }];
  const lighting = { mode: 'indoor', tint: 0xffecd6, glowMax: 0.42, flicker: true };
  const weather = { type: 'none' };
  return { bg, solids, props, glows, lighting, weather, bed: { x: 320, y: 120 }, stairs: { x: 378, y: 80 } };
}

/* ---------- tầng 2 nhà Chẻo: phòng ngủ T2 & ban công rộng ---------- */
export function buildRoomFloor2() {
  const [bg, g] = mk(IW, IH);
  const rug = (rx, ry, w, h, c) => { for (let y = 0; y < h; y++) { const t = (y + .5) / h * 2 - 1, half = Math.sqrt(Math.max(0, 1 - t * t)) * w / 2; R(g, c, rx - half, ry + y, half * 2, 1); } };
  // sàn gỗ sồi sáng màu bên trái, sàn gạch ban công ấm bên phải
  for (let y = 64; y < IH; y += 16) for (let x = 0; x < 212; x += 1) R(g, ((x >> 4) + (y >> 4)) % 2 ? '#cca06e' : '#d6ac7a', x, y, 1, 16);
  for (let y = 64; y < IH; y += 16) { R(g, '#a87a4a', 0, y, 212, 1); for (let x = ((y >> 4) % 2) * 24; x < 212; x += 48) R(g, '#a87a4a', x, y, 1, 16); }
  for (let y = 64; y < IH; y += 14) for (let x = 212; x < IW; x += 14) {
    const w = Math.min(14, IW - x), h = Math.min(14, IH - y);
    R(g, (((x / 14) | 0) + ((y / 14) | 0)) % 2 ? '#dfd3c3' : '#cfc2b0', x, y, w, h);
  }
  // tường kem sọc nhạt
  R(g, '#f5e8d0', 0, 0, IW, 64);
  for (let x = 0; x < IW; x += 10) R(g, '#ead8b8', x, 0, 2, 48);
  R(g, '#9a6b42', 0, 46, IW, 18); R(g, '#b88352', 0, 46, IW, 2); R(g, '#6b4630', 0, 62, IW, 2);
  // vách ngăn giữa Phòng ngủ T2 | Ban công
  R(g, '#6b4226', 206, 46, 6, 64); R(g, '#9a6842', 207, 46, 4, 64); R(g, '#4a2b16', 206, 106, 6, 4);
  R(g, '#6b4226', 206, 202, 6, IH - 202); R(g, '#9a6842', 207, 202, 4, IH - 202); R(g, '#4a2b16', 206, 202, 6, 4);
  // biển tên
  const roomSign = (label, cx, y = 10) => {
    const t = pixText(label, '#fff6dc', 6, true);
    const w = t.width + 8, h = 11, x = Math.round(cx - w / 2);
    R(g, '#4a2b16', x, y, w, h); R(g, '#7c4c29', x + 1, y + 1, w - 2, h - 2);
    g.drawImage(t, x + 4, y + 2);
  };
  roomSign('PHÒNG NGỦ T2', 108, 9);
  roomSign('BAN CÔNG', 288, 9);
  // cửa kính lớn nhìn ra ban công & bầu trời khu đô thị
  R(g, '#5f3b22', 230, 22, 116, 42);
  R(g, '#a9d3ec', 234, 25, 108, 36);
  R(g, '#dff4ff', 234, 25, 108, 12);
  for (let i = 0; i < 7; i++) {
    const bx = 236 + i * 15;
    const bh = 10 + (i % 3) * 5;
    R(g, i % 2 ? '#5a708c' : '#4a5f7a', bx, 61 - bh, 14, bh);
  }
  R(g, '#5f3b22', 287, 25, 3, 36);
  R(g, '#5f3b22', 234, 42, 108, 2);
  // lan can ban công
  R(g, '#6e4426', 230, 52, 116, 3);
  for (let x = 234; x < 344; x += 8) R(g, '#8a5a35', x, 54, 2, 10);
  // khung tường bao quanh
  R(g, '#5f3b22', 0, 0, IW, 5);
  R(g, '#5f3b22', 0, 0, 6, IH); R(g, '#5f3b22', IW - 6, 0, 6, IH);
  R(g, '#5f3b22', 0, IH - 6, IW, 6);
  // nhãn cầu thang đi xuống Tầng 1 (dùng PNG Craftpix cpi_stairs)
  const stLbl = pixText('T1 ▼', '#ffe699', 6, true);
  g.drawImage(stLbl, Math.round(378 - stLbl.width / 2), 18);
  const solids = [
    { x: 206, y: 46, w: 6, h: 64 }, { x: 206, y: 202, w: 6, h: IH - 202 },
    { x: 24, y: 70, w: 28, h: 42 },
    { x: 58, y: 76, w: 13, h: 16 },
    { x: 96, y: 46, w: 26, h: 36 },
    { x: 128, y: 46, w: 42, h: 36 },
    { x: 88, y: 138, w: 38, h: 26 },
    { x: 230, y: 40, w: 116, h: 24 },
    { x: 264, y: 126, w: 38, h: 26 },
    { x: 220, y: 160, w: 46, h: 32 },
  ];
  const dummyI2 = { width: 1, height: 1 };
  const props = [
    // Thảm Craftpix nằm dưới chân người
    { img: dummyI2, tex: 'cpi_rug_red_lg', x: 74, y: 108, sy: -100, scale: 1.25 },
    // Phòng ngủ T2 (Craftpix Interior.png)
    { img: dummyI2, tex: 'cpi_bed', x: 24, y: 64, sy: 112, scale: 1.25 },
    { img: dummyI2, tex: 'cpi_nightstand', x: 58, y: 72, sy: 92 },
    { img: dummyI2, tex: 'cpi_bookcase', x: 96, y: 38, sy: 82 },
    { img: dummyI2, tex: 'cpi_bookcase_empty', x: 128, y: 38, sy: 82 },
    { img: dummyI2, tex: 'cpi_table_potions', x: 174, y: 42, sy: 80 },
    { img: dummyI2, tex: 'cpi_chair_right', x: 74, y: 134, sy: 158 },
    { img: dummyI2, tex: 'cpi_chair_left', x: 128, y: 134, sy: 158 },
    { img: dummyI2, tex: 'cpi_table_round', x: 88, y: 130, sy: 164 },
    { img: dummyI2, tex: 'cpi_vase', x: 103, y: 126, sy: 165 },
    { img: dummyI2, tex: 'cpi_crate', x: 18, y: 168, sy: 196 },
    { img: dummyI2, tex: 'cpi_sacks', x: 42, y: 176, sy: 198 },
    // Ban công (Craftpix Interior.png)
    { img: dummyI2, tex: 'cpi_stairs', x: 356, y: 26, sy: 84 },
    { img: dummyI2, tex: 'cpi_plant_pot', x: 222, y: 66, sy: 82 },
    { img: dummyI2, tex: 'cpi_plant_pot', x: 332, y: 66, sy: 82 },
    { img: dummyI2, tex: 'cpi_stool_back', x: 278, y: 102, sy: 118 },
    { img: dummyI2, tex: 'cpi_table_round', x: 264, y: 118, sy: 152 },
    { img: dummyI2, tex: 'cpi_stool_front', x: 278, y: 144, sy: 165 },
    { img: dummyI2, tex: 'cpi_shelf_filled', x: 220, y: 144, sy: 194 },
    { img: dummyI2, tex: 'cpi_barrel', x: 356, y: 160, sy: 186 },
    { img: dummyI2, tex: 'cpi_crate_sm', x: 376, y: 166, sy: 183 },
  ];
  const glows = [{ x: 288, y: 42, r: 72, c: 1 }, { x: 378, y: 60, r: 30, c: 0 }];
  const lighting = { mode: 'indoor', tint: 0xfff0dc, glowMax: 0.34, flicker: false };
  const weather = { type: 'none' };
  return { bg, solids, props, glows, lighting, weather, bed: { x: 44, y: 116 }, stairs: { x: 378, y: 80 } };
}
