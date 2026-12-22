// Bản đồ đi bộ thế giới Spirited Away: Nhà Tắm Dầu (Aburaya), Cầu Đỏ, Chợ Linh Hồn & Ga Tàu Trên Nước
export const STW = 960;
export const STH = 540;

const mk = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return [c, g];
};
const R = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

function drawLantern(g, x, y, s = 1) {
  const w = Math.round(8 * s), h = Math.round(10 * s);
  R(g, '#2e1612', x - 1, y - 3, 2, 4);
  R(g, '#3a1a12', x - w / 2, y, w, 2);
  R(g, '#c62828', x - w / 2, y + 2, w, h - 2);
  R(g, '#ff6d3d', x - w / 2 + 1, y + 3, w - 2, h - 4);
  R(g, '#ffe082', x - w / 2 + 2, y + 4, w - 4, h - 6);
  R(g, '#3a1a12', x - w / 2, y + h, w, 2);
  R(g, '#d98a2b', x - 1, y + h + 2, 2, 3);
}

function drawToro(g, x, y) {
  R(g, '#2e2a28', x - 7, y - 2, 14, 4);
  R(g, '#6a6560', x - 6, y - 1, 12, 3);
  R(g, '#7c7670', x - 3, y - 14, 6, 13);
  R(g, '#968f88', x - 2, y - 14, 2, 13);
  R(g, '#6a6560', x - 6, y - 17, 12, 3);
  R(g, '#3a2a1e', x - 5, y - 24, 10, 7);
  R(g, '#ffd56b', x - 3, y - 22, 6, 4);
  R(g, '#fff3b0', x - 1, y - 21, 2, 2);
  R(g, '#524e4a', x - 8, y - 27, 16, 3);
  R(g, '#8a847e', x - 5, y - 29, 10, 2);
  R(g, '#a49e96', x - 2, y - 31, 4, 2);
}

function drawTorii(g, cx, by) {
  R(g, '#54120e', cx - 34, by - 64, 10, 64);
  R(g, '#b8251e', cx - 32, by - 62, 6, 62);
  R(g, '#54120e', cx + 24, by - 64, 10, 64);
  R(g, '#b8251e', cx + 26, by - 62, 6, 62);
  R(g, '#362d2c', cx - 34, by - 10, 10, 10);
  R(g, '#362d2c', cx + 24, by - 10, 10, 10);
  // Nuki crossbar
  R(g, '#54120e', cx - 42, by - 50, 84, 7);
  R(g, '#c92e24', cx - 40, by - 49, 80, 5);
  // Kasagi top beam
  R(g, '#2d1c1a', cx - 48, by - 66, 96, 5);
  R(g, '#54120e', cx - 46, by - 62, 92, 6);
  R(g, '#d63428', cx - 44, by - 61, 88, 4);
  // Center plaque
  R(g, '#2b1b16', cx - 7, by - 58, 14, 12);
  R(g, '#e5b84b', cx - 5, by - 56, 10, 8);
  R(g, '#4a2218', cx - 2, by - 54, 4, 4);
}

function drawStall(g, x, y, w, roofCol, signText) {
  // Shadow
  R(g, 'rgba(18,12,24,0.35)', x - 4, y + 36, w + 8, 8);
  // Posts & warm back wall
  R(g, '#3d2218', x, y, w, 40);
  R(g, '#663a24', x + 4, y + 6, w - 8, 22);
  R(g, '#ffd984', x + 8, y + 10, w - 16, 14);
  R(g, '#fff2c2', x + 12, y + 12, w - 24, 8);
  // Counter
  R(g, '#4e2a1b', x, y + 26, w, 14);
  R(g, '#8c5332', x + 2, y + 28, w - 4, 4);
  R(g, '#a86942', x + 4, y + 28, w - 8, 2);
  // Striped awning roof
  R(g, '#281412', x - 8, y - 14, w + 16, 18);
  for (let i = 0; i < w + 12; i += 12) {
    R(g, (i / 12) % 2 === 0 ? roofCol : '#f5ead6', x - 6 + i, y - 12, Math.min(12, w + 12 - i), 12);
  }
  R(g, '#4a211b', x - 6, y - 12, w + 12, 2);
  // Hanging noren curtains
  for (let i = 8; i < w - 12; i += 16) {
    R(g, roofCol, x + i, y, 12, 10);
    R(g, '#ffe6b8', x + i + 4, y + 3, 4, 4);
  }
  // Lanterns on both corners
  drawLantern(g, x + 2, y + 2, 0.9);
  drawLantern(g, x + w - 2, y + 2, 0.9);
  // Tiny sign label
  g.fillStyle = '#fff5d8';
  g.font = 'bold 8px monospace';
  g.textAlign = 'center';
  g.fillText(signText, x + w / 2, y - 3);
}

function drawBathhouse(g, cx, by) {
  const bx = cx - 150, bw = 300;
  // Soft atmospheric glow behind building
  const rad = g.createRadialGradient(cx, by - 95, 24, cx, by - 95, 210);
  rad.addColorStop(0, 'rgba(255,180,82,0.34)');
  rad.addColorStop(0.55, 'rgba(218,76,48,0.12)');
  rad.addColorStop(1, 'rgba(218,76,48,0)');
  g.fillStyle = rad;
  g.fillRect(cx - 220, 0, 440, by + 30);

  // Foundation stone base
  R(g, '#2e242a', bx - 8, by - 16, bw + 16, 18);
  R(g, '#5c5058', bx - 6, by - 14, bw + 12, 14);
  for (let sx = bx; sx < bx + bw; sx += 24) R(g, '#463b42', sx, by - 14, 2, 14);

  // Tier 1 (grand ground floor)
  R(g, '#401414', bx, by - 82, bw, 68);
  R(g, '#9e2620', bx + 4, by - 78, bw - 8, 62);
  R(g, '#c2362a', bx + 8, by - 76, bw - 16, 10);
  // Shoji windows ground floor
  for (let wx = bx + 22; wx < bx + bw - 32; wx += 36) {
    if (Math.abs(wx + 12 - cx) < 36) continue;
    R(g, '#3d1c12', wx, by - 62, 24, 30);
    R(g, '#ffca6b', wx + 2, by - 60, 20, 26);
    R(g, '#fff1b5', wx + 4, by - 58, 16, 20);
    R(g, '#7a3e22', wx + 11, by - 60, 2, 26);
    R(g, '#7a3e22', wx + 2, by - 47, 20, 2);
  }
  // Grand arched entrance doorway
  R(g, '#361311', cx - 32, by - 62, 64, 48);
  R(g, '#ffba52', cx - 26, by - 54, 52, 40);
  R(g, '#ffe89c', cx - 22, by - 50, 44, 36);
  R(g, '#521e18', cx - 3, by - 50, 6, 36);
  // Red noren banner over door
  R(g, '#b8211a', cx - 30, by - 58, 60, 14);
  g.fillStyle = '#ffdf7e';
  g.font = 'bold 10px monospace';
  g.textAlign = 'center';
  g.fillText('NHÀ TẮM DẦU', cx, by - 48);

  // Tier 1 curved teal pagoda roof
  R(g, '#16282a', bx - 22, by - 94, bw + 44, 14);
  R(g, '#275955', bx - 18, by - 92, bw + 36, 10);
  R(g, '#3d7d74', bx - 14, by - 92, bw + 28, 3);
  R(g, '#d6a444', bx - 22, by - 84, bw + 44, 2);

  // Tier 2 (middle banquet floor)
  const b2x = cx - 116, b2w = 232;
  R(g, '#3d1212', b2x, by - 140, b2w, 48);
  R(g, '#a82c22', b2x + 4, by - 136, b2w - 8, 42);
  for (let wx = b2x + 18; wx < b2x + b2w - 28; wx += 32) {
    R(g, '#3d1c12', wx, by - 128, 22, 24);
    R(g, '#ffd070', wx + 2, by - 126, 18, 20);
    R(g, '#fff2bd', wx + 4, by - 124, 14, 14);
    R(g, '#7a3e22', wx + 10, by - 126, 2, 20);
  }
  // Tier 2 balcony rail
  R(g, '#4a1b14', b2x - 4, by - 102, b2w + 8, 6);
  R(g, '#d99e3a', b2x - 2, by - 101, b2w + 4, 2);

  // Tier 2 curved teal pagoda roof
  R(g, '#16282a', b2x - 20, by - 152, b2w + 40, 13);
  R(g, '#275955', b2x - 16, by - 150, b2w + 32, 9);
  R(g, '#3d7d74', b2x - 12, by - 150, b2w + 24, 3);
  R(g, '#d6a444', b2x - 20, by - 142, b2w + 40, 2);

  // Tier 3 (Yubaba's top penthouse tower)
  const b3x = cx - 72, b3w = 144;
  R(g, '#381012', b3x, by - 190, b3w, 40);
  R(g, '#96241d', b3x + 4, by - 186, b3w - 8, 34);
  for (let wx = b3x + 18; wx < b3x + b3w - 22; wx += 30) {
    R(g, '#3d1c12', wx, by - 178, 20, 18);
    R(g, '#ffca6b', wx + 2, by - 176, 16, 14);
    R(g, '#fff3c4', wx + 4, by - 174, 12, 10);
  }
  // Top roof & golden finial crest
  R(g, '#142628', b3x - 18, by - 202, b3w + 36, 12);
  R(g, '#295e59', b3x - 14, by - 200, b3w + 28, 8);
  R(g, '#458a80', b3x - 10, by - 200, b3w + 20, 3);
  // Central gable roof
  R(g, '#142628', cx - 42, by - 214, 84, 14);
  R(g, '#2d6862', cx - 36, by - 212, 72, 10);
  R(g, '#e6b84c', cx - 10, by - 220, 20, 8);
  R(g, '#ffd96e', cx - 4, by - 226, 8, 6);

  // Hanging red lantern strings along eaves
  for (const lx of [bx + 18, bx + 62, bx + 106, bx + 194, bx + 238, bx + 282]) {
    drawLantern(g, lx, by - 82, 1);
  }
  for (const lx of [b2x + 12, b2x + 76, b2x + 156, b2x + 220]) {
    drawLantern(g, lx, by - 140, 0.85);
  }
}

export function buildSpiritedTown() {
  const [bg, g] = mk(STW, STH);

  // 1. Twilight sky gradient
  const sky = g.createLinearGradient(0, 0, 0, 230);
  sky.addColorStop(0, '#121536');
  sky.addColorStop(0.45, '#2b2454');
  sky.addColorStop(0.78, '#6e3552');
  sky.addColorStop(1, '#c96852');
  g.fillStyle = sky;
  g.fillRect(0, 0, STW, 230);

  // Stars & glowing crescent moon
  for (let i = 0; i < 65; i++) {
    const sx = (i * 173 + 29) % STW;
    const sy = (i * 97 + 13) % 135;
    R(g, i % 4 === 0 ? '#fff6cf' : '#d2dcff', sx, sy, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
  }
  g.fillStyle = '#fff1b8';
  g.beginPath(); g.arc(140, 62, 22, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1d1c45';
  g.beginPath(); g.arc(148, 56, 19, 0, Math.PI * 2); g.fill();

  // Distant misty mountains
  g.fillStyle = '#241e3d';
  g.beginPath();
  g.moveTo(0, 228); g.lineTo(140, 142); g.lineTo(290, 196); g.lineTo(480, 128);
  g.lineTo(660, 188); g.lineTo(810, 134); g.lineTo(STW, 184); g.lineTo(STW, 228);
  g.closePath(); g.fill();

  // 2. Cobblestone Spirit Plaza (y: 224..316)
  R(g, '#3d303c', 0, 224, STW, 96);
  for (let y = 228; y < 316; y += 12) {
    for (let x = ((y / 12) % 2) * 12; x < STW; x += 24) {
      const shade = ((x * 7 + y * 13) % 3);
      R(g, shade === 0 ? '#5c4b52' : shade === 1 ? '#524249' : '#665359', x + 1, y + 1, 22, 10);
      R(g, '#735f64', x + 2, y + 2, 20, 2);
    }
  }
  // Stone embankment along north edge of river
  R(g, '#29202a', 0, 314, STW, 12);
  R(g, '#4f434e', 0, 316, STW, 8);
  for (let x = 0; x < STW; x += 20) R(g, '#3a303a', x, 316, 2, 8);

  // 3. Calm Spirit River (y: 326..420)
  const riv = g.createLinearGradient(0, 326, 0, 420);
  riv.addColorStop(0, '#182442');
  riv.addColorStop(0.5, '#1d3254');
  riv.addColorStop(1, '#162742');
  g.fillStyle = riv;
  g.fillRect(0, 326, STW, 94);
  // Shimmering lantern reflections in water
  for (let i = 0; i < 42; i++) {
    const rx = (i * 89 + 18) % STW;
    const ry = 336 + ((i * 37) % 74);
    R(g, i % 3 === 0 ? 'rgba(255,204,102,0.42)' : 'rgba(130,196,238,0.22)', rx, ry, 10 + (i % 14), 2);
  }
  // Warm golden reflection column under bathhouse
  const wRef = g.createLinearGradient(360, 326, 360, 420);
  wRef.addColorStop(0, 'rgba(255,176,82,0.34)');
  wRef.addColorStop(1, 'rgba(255,120,64,0.04)');
  g.fillStyle = wRef;
  g.fillRect(360, 326, 240, 94);

  // 4. Riverfront Promenade Walkway (y: 420..484)
  R(g, '#29202a', 0, 418, STW, 8);
  R(g, '#52444d', 0, 420, STW, 5);
  R(g, '#3f333d', 0, 425, STW, 60);
  for (let y = 428; y < 482; y += 12) {
    for (let x = ((y / 12) % 2) * 12; x < STW; x += 24) {
      const shade = ((x * 5 + y * 11) % 3);
      R(g, shade === 0 ? '#5e4f55' : shade === 1 ? '#53444b' : '#69585e', x + 1, y + 1, 22, 10);
    }
  }

  // 5. Flooded Sea Train tracks at bottom (y: 484..540)
  const sea = g.createLinearGradient(0, 484, 0, STH);
  sea.addColorStop(0, '#1e3a5f');
  sea.addColorStop(1, '#12243e');
  g.fillStyle = sea;
  g.fillRect(0, 484, STW, 56);
  // Wooden sleepers & steel rails submerged in shallow water
  for (let x = 6; x < STW; x += 14) R(g, 'rgba(72,48,36,0.65)', x, 496, 5, 22);
  R(g, '#96b4cf', 0, 500, STW, 2);
  R(g, '#96b4cf', 0, 513, STW, 2);
  for (let i = 0; i < 30; i++) R(g, 'rgba(195,228,255,0.28)', (i * 97 + 11) % STW, 490 + (i % 40), 12 + (i % 10), 2);

  // 6. Grand Aburaya Bathhouse centered north
  drawBathhouse(g, 480, 232);

  // 7. Flanking Spirit Market Stalls & Torii Gate
  drawTorii(g, 136, 250);
  drawStall(g, 210, 214, 108, '#c6362c', 'BÁNH BAO');
  drawStall(g, 646, 214, 114, '#2f7a68', 'TRÀ & KẸO SAO');
  drawTorii(g, 838, 250);

  // 8. Iconic Red Arched Bridge crossing the river (x: 422..538, y: 312..428)
  R(g, '#2e1614', 420, 312, 120, 116);
  // Bridge wooden plank deck
  R(g, '#6e3f28', 428, 314, 104, 112);
  for (let y = 318; y < 424; y += 8) {
    R(g, '#8a5234', 430, y, 100, 6);
    R(g, '#59311e', 430, y + 6, 100, 1);
  }
  // Red lacquer bridge railings on left & right sides
  for (const rx of [420, 530]) {
    R(g, '#4f1210', rx, 312, 10, 116);
    R(g, '#c92e24', rx + 2, 314, 6, 112);
    for (let py = 318; py <= 422; py += 26) {
      R(g, '#54120e', rx - 1, py, 12, 8);
      R(g, '#e6b84c', rx + 2, py + 1, 6, 4);
    }
  }
  // Hanging bridge lanterns
  drawLantern(g, 425, 344, 0.9);
  drawLantern(g, 535, 344, 0.9);
  drawLantern(g, 425, 396, 0.9);
  drawLantern(g, 535, 396, 0.9);

  // 9. Water Train Platform (left side of riverfront)
  R(g, '#3a2c26', 44, 464, 152, 24);
  R(g, '#735846', 48, 466, 144, 18);
  R(g, '#d9b56c', 50, 480, 140, 3);
  // Shelter roof & sign
  R(g, '#222b36', 52, 418, 136, 12);
  R(g, '#3c546b', 56, 420, 128, 8);
  R(g, '#4a3224', 60, 430, 5, 36);
  R(g, '#4a3224', 175, 430, 5, 36);
  R(g, '#f5e8cc', 82, 426, 76, 16);
  g.fillStyle = '#2c2233';
  g.font = 'bold 8px monospace';
  g.textAlign = 'center';
  g.fillText('GA TRÊN NƯỚC', 120, 437);
  drawLantern(g, 60, 434, 0.85);
  drawLantern(g, 180, 434, 0.85);

  // 10. Stone Lanterns (Tōrō) framing the plaza and walkway
  for (const [tx, ty] of [[186, 306], [358, 306], [602, 306], [786, 306], [288, 474], [648, 474], [836, 474]]) {
    drawToro(g, tx, ty);
  }

  // Warm glow coordinates
  const glows = [
    { x: 480, y: 184, r: 58, c: 1 }, // bathhouse entrance
    { x: 264, y: 230, r: 44, c: 1 }, // bánh bao stall
    { x: 702, y: 230, r: 44, c: 1 }, // trà & kẹo sao stall
    { x: 425, y: 348, r: 26, c: 2 },
    { x: 535, y: 348, r: 26, c: 2 },
    { x: 425, y: 400, r: 26, c: 2 },
    { x: 535, y: 400, r: 26, c: 2 },
    { x: 186, y: 284, r: 24, c: 1 },
    { x: 358, y: 284, r: 24, c: 1 },
    { x: 602, y: 284, r: 24, c: 1 },
    { x: 786, y: 284, r: 24, c: 1 },
    { x: 288, y: 452, r: 24, c: 1 },
    { x: 648, y: 452, r: 24, c: 1 },
    { x: 836, y: 452, r: 24, c: 1 },
    { x: 120, y: 440, r: 30, c: 1 },
  ];

  // Solid collision boxes (player can walk smoothly across the plaza, over the red bridge, and along the riverfront!)
  const solids = [
    // River left of bridge
    { x: 0, y: 316, w: 428, h: 108 },
    // River right of bridge
    { x: 532, y: 316, w: 428, h: 108 },
    // Bridge railings
    { x: 420, y: 314, w: 10, h: 112 },
    { x: 530, y: 314, w: 10, h: 112 },
    // Bathhouse & stalls back line
    { x: 0, y: 0, w: STW, h: 224 },
    { x: 206, y: 220, w: 116, h: 36 },
    { x: 642, y: 220, w: 122, h: 36 },
    { x: 332, y: 214, w: 114, h: 20 },
    { x: 514, y: 214, w: 114, h: 20 },
    // Flooded sea below promenade
    { x: 0, y: 484, w: STW, h: 60 },
  ];

  // All 14 Spirited Away 2D pixel characters (crisp 1:1 Stardew Valley scale)
  const npcs = [
    {
      name: 'Chihiro (Sen)', tex: 'sa_chihiro', x: 462, y: 438, scale: 1.0,
      lines: [
        'Cậu cũng đi tàu trên nước tới Vùng Đất Linh Hồn à?',
        'Đừng ăn đồ của các vị thần kẻo bị biến thành lợn như bố mẹ mình đó!',
        'Nếu gặp Yubaba thì nhớ đừng bao giờ quên tên thật của mình nhé!',
      ],
    },
    {
      name: 'Haku', tex: 'npc_haku', x: 480, y: 356, scale: 1.0,
      lines: [
        'Chào mừng cậu đến với thị trấn Nhà Tắm Dầu — Aburaya.',
        'Hãy nín thở khi đi qua cây cầu đỏ này, nếu không linh hồn sẽ nhận ra cậu là người đấy!',
        'Bà Yubaba đang đứng đợi trước cổng nhà tắm đó, cậu cứ mạnh dạn nói chuyện nhé.',
      ],
    },
    {
      name: 'Vô Diện (Kaonashi)', tex: 'sa_noface', x: 392, y: 304, scale: 1.0, giftKey: 'sa_noface_gold',
      lines: [
        '…À… à… (Vô Diện lặng lẽ chìa ra một thỏi vàng óng ánh tặng bạn!)',
        '…À… à… (Cậu ấy chỉ muốn được đi tàu ngắm biển cùng bạn thôi.)',
      ],
    },
    {
      name: 'Yubaba', tex: 'yubaba_full', x: 480, y: 266, scale: 1.0, isYubaba: true,
      lines: [
        'Hừ! Lại thêm một kẻ mới tới xin việc ở Nhà Tắm Dầu ta à?',
        'Muốn thử thách đoán đàn lợn cứu bé Chẻo thì bấm E vào cửa Nhà Tắm ngay đi!',
      ],
    },
    {
      name: 'Lin', tex: 'sa_lin', x: 266, y: 278, scale: 1.0,
      lines: [
        'Bánh bao linh hồn nóng hổi đây! Ăn vào là đầy sức làm việc ở nhà tắm liền!',
        'Mụ Yubaba khó tính lắm, cẩn thận kẻo bị bà ta cướp mất tên đó nha!',
      ],
    },
    {
      name: 'Kamaji', tex: 'sa_kamaji', x: 702, y: 278, scale: 1.0,
      lines: [
        'Tay chân ta cả sáu cái đều đang bận pha trà thảo mộc cho khách đây!',
        'Lũ Bồ Hóng rất thích kẹo sao Konpeitō, rắc một ít là tụi nó làm việc hăng say ngay!',
      ],
    },
    {
      name: 'Boh (Bé khổng lồ)', tex: 'sa_boh', x: 618, y: 306, scale: 1.0,
      lines: [
        'Mẹ ơi đừng mắng Boh! Boh đang chơi vui với bạn mới ở ngoài sân này!',
        'Ở đây có nhiều đèn lồng đỏ đẹp ghê luôn!',
      ],
    },
    {
      name: 'Chuột Boh', tex: 'sa_mouse', x: 586, y: 312, scale: 1.0,
      lines: [
        'Chít chít! (Bé chuột nhỏ vẫy tay lia lịa bên cạnh Boh.)',
      ],
    },
    {
      name: 'Thần Củ Cải (Oshira-sama)', tex: 'sa_radish', x: 162, y: 298, scale: 1.0,
      lines: [
        '…(Thần Củ Cải khẽ cúi đầu chào bạn bằng dáng vẻ hiền từ, im lặng như trong phim.)',
      ],
    },
    {
      name: 'Thần Vịt (Otori-sama)', tex: 'sa_otori', x: 734, y: 468, scale: 1.0,
      lines: [
        'Quạc! Nước sông buổi tối ấm quá trời, thư giãn hết cả người!',
      ],
    },
    {
      name: 'Ếch Quản Gia (Aogaeru)', tex: 'sa_frogman', x: 342, y: 276, scale: 1.0,
      lines: [
        'Ồ! Hình như hôm nay Vô Diện lại mang nhiều vàng lắm đấy!',
        'Khách VIP đông nghẹt, bận rộn suốt đêm luôn!',
      ],
    },
    {
      name: 'Quản Đốc Nhà Tắm', tex: 'sa_foreman', x: 544, y: 276, scale: 1.0,
      lines: [
        'Nhanh tay lên nào! Khách linh hồn từ khắp nơi sắp tràn qua cầu đỏ rồi!',
      ],
    },
    {
      name: 'Ba Đầu (Kashira)', tex: 'sa_heads', x: 804, y: 300, scale: 1.0,
      lines: [
        'Hự! Hự! Hự! (Ba cái đầu xanh nảy tưng tưng đồng thanh cười ha hả.)',
      ],
    },
    {
      name: 'Nhân Viên Nhà Tắm', tex: 'sa_worker', x: 196, y: 468, scale: 1.0,
      lines: [
        'Chuyến tàu trên nước sắp tới bến rồi, muốn về Trại Chẻo cứ bấm E ở ga nhé!',
      ],
    },
    {
      name: 'Zeniba', tex: 'sa_zeniba', x: 686, y: 446, scale: 1.0,
      lines: [
        'Cháu ngoan lắm! Bức thư nào, sợi chỉ nào cũng lưu giữ ký ức mà.',
        'Ta là chị song sinh của Yubaba nhưng ta thích đan len yên bình hơn nhiều!',
      ],
    },
    {
      name: 'Thần Sông', tex: 'sa_river_spirit', x: 300, y: 454, scale: 1.0,
      lines: [
        'Tốt lắm… nước sông đã trong lành trở lại rồi.',
        'Cảm ơn những người bạn đã giữ gìn dòng chảy của Vùng Đất Linh Hồn.',
      ],
    },
    {
      name: 'Khách Mặt Nạ Cáo', tex: 'sa_mask_spirit', x: 544, y: 452, scale: 1.0,
      lines: [
        'Đèn lồng đỏ đêm nay lung linh quá! Mình vừa ghé quầy bánh bao ăn no nê luôn.',
        'Bầu không khí lễ hội ở Nhà Tắm Dầu lúc nào cũng náo nhiệt hết!',
      ],
    },
    {
      name: 'Haku (Rồng Nhỏ)', tex: 'sa_haku_mini', x: 518, y: 344, scale: 1.0,
      lines: [
        'Khi cần bay vượt sông qua màn đêm, ta luôn sẵn sàng trở lại hình rồng Kohaku.',
        'Đừng quên tên thật của mình nhé, Cheehiroo.',
      ],
    },
    {
      name: 'Chim Yu-bird', tex: 'sa_bird', x: 648, y: 312, scale: 1.0,
      lines: [
        'Quạ! Quạ! (Chú quạ béo vỗ cánh phành phạch đi cạnh Boh và Chuột Boh.)',
      ],
    },
    {
      name: 'Thần Bùn (Ô Uế)', tex: 'sa_stink', x: 108, y: 304, scale: 1.0,
      lines: [
        'Ư… ư… (Vị thần phủ đầy bùn lầy lặng lẽ chờ vào bồn tắm thảo mộc!)',
        'Nghe nói bồn tắm nước ấm ở Aburaya sẽ gột sạch hết rác bẩn!',
      ],
    },
    {
      name: 'Soát Vé Tàu Biển', tex: 'sa_train_conductor', x: 88, y: 458, scale: 1.0,
      lines: [
        'Chuyến tàu một chiều ra biển sắp khởi hành… xin vui lòng xuất trình vé.',
        'Bấm E ở ga tàu để di chuyển giữa các khu vực nhé.',
      ],
    },
    {
      name: 'Cô Hầu Nhà Tắm', tex: 'sa_bath_maid', x: 422, y: 274, scale: 1.0,
      lines: [
        'Nước nóng và khăn sạch đã sẵn sàng hết rồi! Mời quý khách vào thư giãn!',
        'Cậu có thấy ông Kamaji ở phòng lò hơi bên dưới không?',
      ],
    },
    {
      name: 'Ếch Đầu Bếp', tex: 'sa_frog_worker', x: 298, y: 282, scale: 1.0,
      lines: [
        'Ộp! Bánh bao hấp xửng tre vừa ra lò thơm phức đây!',
        'Ăn một cái là ấm bụng suốt cả đêm ở thị trấn linh hồn liền!',
      ],
    },
    {
      name: 'Khách Mai Rùa', tex: 'sa_slug_guest', x: 760, y: 286, scale: 1.0,
      lines: [
        'Không khí ở cầu đỏ mát rượi quá, mình đứng ngắm đèn lồng mãi chẳng chán.',
      ],
    },
    {
      name: 'Khách Mặt Nạ Đỏ', tex: 'sa_daruma_spirit', x: 604, y: 452, scale: 1.0,
      lines: [
        'Hahaha! Đêm hội ở Nhà Tắm Dầu lúc nào cũng rộn ràng nhất Vùng Đất Linh Hồn!',
      ],
    },
    {
      name: 'Thần Đèn Lồng', tex: 'sa_konpeito_spirit', x: 356, y: 452, scale: 1.0,
      lines: [
        'Tách tách… chiếc đèn lồng đỏ này sẽ soi sáng đường cậu đi qua bờ sông!',
      ],
    },
  ];

  // Bouncing soot sprites (Susuwatari)
  const soots = [
    { x: 224, y: 302, phase: 0.2 },
    { x: 312, y: 304, phase: 1.5 },
    { x: 656, y: 302, phase: 2.8 },
    { x: 752, y: 466, phase: 4.1 },
  ];

  return {
    bg,
    glows,
    solids,
    npcs,
    soots,
    station: { x: 120, y: 458 },
    bathDoor: { x: 480, y: 238 },
    bounds: { x0: 24, x1: STW - 24, y0: 226, y1: 478 },
  };
}
