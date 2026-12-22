// Nội thất các cửa hàng trong khu phố: bước vào cửa, ra quầy bấm E để mua. Mỗi cửa hàng một màu và đồ bày bán riêng.
export const SW = 22 * 16, SH = 13 * 16, SWALL = 72;
const shopBgs = {};
export function setShopBg(id, img) { shopBgs[id] = img; }
export const SHOP_SPOT = { x: 176, y: 134 };
export const SHOP_EXIT = [160, 192];

// tex: khóa ảnh mặt tiền ở sân (data.js dùng để biết cửa nào dẫn vào đâu)
export const SHOPS = {
  flower: { name: 'Hoa Tươi', tex: 'house_flower', catalog: 'flower', keeper: 'blonde', wall: '#f0cdd6', floor: ['#d8b48c', '#caa37a'], trim: '#d85678', sign: 'HOA TƯƠI', hello: 'Chào bạn! Hạt giống hoa tươi mới về, chọn vài loại đem trồng nhé.' },
  boba: { name: 'Trà Sữa', tex: 'house_boba', catalog: 'boba', keeper: 'barista', wall: '#bfe3d6', floor: ['#e7dcc4', '#d9ccb0'], trim: '#48a68a', sign: 'TRÀ SỮA', hello: 'Một ly trà sữa trân châu cho ấm bụng nhé?' },
  grocery: { name: 'Tạp Hoá', tex: 'house_grocery', catalog: 'grocery', keeper: 'guy', wall: '#f3dcae', floor: ['#c79a66', '#b98c5a'], trim: '#e08b3b', sign: 'TẠP HOÁ', hello: 'Hạt lúa, ngô, thóc cho gia súc đều có đủ đây!' },
  market: { name: 'Siêu Thị', tex: 'house_market', catalog: 'market', keeper: 'glasses', wall: '#cfe0f3', floor: ['#dfe4ea', '#cfd6de'], trim: '#3b74b8', sign: 'SIÊU THỊ', hello: 'Siêu thị có đủ thứ, cứ thoải mái chọn nhé.' },
  pharmacy: { name: 'Nhà Thuốc', tex: 'house_pharmacy', catalog: 'pharmacy', keeper: 'hrm', wall: '#dcf0e4', floor: ['#eef3ee', '#dfe8e0'], trim: '#3f9c6b', sign: 'NHÀ THUỐC', hello: 'Trời lạnh nhớ giữ ấm, có vitamin cho bạn đây.' },
  bakery_shop: { name: 'Tiệm Bánh', tex: 'house_bakery', catalog: 'bakery_shop', keeper: 'blondGuy', wall: '#efd8b4', floor: ['#c99a64', '#b78a56'], trim: '#4f77a8', sign: 'TIỆM BÁNH', hello: 'Bánh vừa ra lò, thơm lắm đó, thử một cái nhé!' },
  beer: { name: 'Quán Bia', tex: 'house_row', catalog: 'beer', keeper: 'guy', wall: '#e6c596', floor: ['#8c6239', '#7a5430'], trim: '#b87324', sign: 'QUÁN BIA', hello: 'Làm cốc bia hơi mát lạnh với đĩa nem chua rán nào bạn ơi!' },
};

const INK = '#3b2416', WOOD = '#8a5a35', WOOD_D = '#5a3a22', WOOD_L = '#c58a52';

function room(g, th) {
  for (let y = SWALL; y < SH; y += 16) for (let tx = 0; tx < SW / 16; tx++) {
    R(g, th.floor[(tx + (y >> 4)) % 2], tx * 16, y, 16, 16);
    R(g, 'rgba(0,0,0,.06)', tx * 16, y + 15, 16, 1);
  }
  R(g, th.wall, 0, 0, SW, SWALL);
  for (let x = 0; x < SW; x += 16) R(g, 'rgba(255,255,255,.12)', x, 0, 1, SWALL - 14);
  R(g, th.trim, 0, SWALL - 14, SW, 14); R(g, 'rgba(255,255,255,.25)', 0, SWALL - 14, SW, 1); R(g, 'rgba(0,0,0,.18)', 0, SWALL - 3, SW, 3);
  R(g, INK, 0, 0, SW, 3); R(g, INK, 0, 0, 5, SH); R(g, INK, SW - 5, 0, 5, SH);
  R(g, INK, 0, SH - 5, SHOP_EXIT[0], 5); R(g, INK, SHOP_EXIT[1], SH - 5, SW - SHOP_EXIT[1], 5);
  // thảm cửa
  R(g, th.trim, SHOP_EXIT[0] + 2, SH - 14, 28, 9); R(g, 'rgba(255,255,255,.3)', SHOP_EXIT[0] + 4, SH - 12, 24, 1);
}
function windowAt(g, x) {
  R(g, WOOD_D, x - 2, 10, 38, 34); R(g, '#a8d8ee', x, 12, 34, 30);
  R(g, '#e6f6ff', x + 3, 14, 8, 2); R(g, WOOD_D, x + 16, 12, 2, 30); R(g, WOOD_D, x, 26, 34, 2); R(g, WOOD_L, x - 3, 43, 40, 3);
}
function shelf(g, x, y, w, items) {
  R(g, WOOD_D, x, y + 12, w, 4); R(g, WOOD_L, x, y + 12, w, 1);
  items(g, x, y, w);
}
const goods = {
  jars: (g, x, y, w) => { for (let i = 4; i < w - 8; i += 10) { const c = ['#e8a04a', '#c8402f', '#7fa84a', '#f0d070'][(i / 10 | 0) % 4]; R(g, '#cfe6ee', x + i, y + 2, 7, 10); R(g, c, x + i + 1, y + 5, 5, 6); R(g, WOOD_D, x + i + 1, y + 1, 5, 2); } },
  boxes: (g, x, y, w) => { for (let i = 3; i < w - 10; i += 12) { const c = ['#e86a5a', '#4f9bd8', '#f0c04a', '#7bc47a'][(i / 12 | 0) % 4]; R(g, c, x + i, y + 3, 10, 9); R(g, 'rgba(255,255,255,.4)', x + i + 2, y + 5, 6, 2); } },
  bottles: (g, x, y, w) => { for (let i = 4; i < w - 8; i += 8) { const c = ['#f4f8ff', '#8fd0a8', '#e8a0c8', '#f0d070'][(i / 8 | 0) % 4]; R(g, c, x + i, y + 4, 5, 8); R(g, WOOD_D, x + i + 1, y + 2, 3, 2); } },
  vases: (g, x, y, w) => { for (let i = 4; i < w - 8; i += 11) { const c = ['#f4a6b8', '#ffd25a', '#c8a0e8', '#ff7a7a'][(i / 11 | 0) % 4]; R(g, '#8fb8d8', x + i, y + 7, 6, 5); E_(g, x + i + 3, y + 5, 4, 4, c); R(g, '#3f7a3f', x + i + 3, y + 7, 1, 3); } },
  cups: (g, x, y, w) => { for (let i = 4; i < w - 8; i += 9) { R(g, '#f4f8ff', x + i, y + 4, 6, 8); R(g, ['#c8a0e8', '#8fd0a8', '#f4a6b8'][(i / 9 | 0) % 3], x + i + 1, y + 6, 4, 5); R(g, WOOD_D, x + i + 2, y + 2, 2, 3); } },
  breads: (g, x, y, w) => { for (let i = 4; i < w - 10; i += 12) { E_(g, x + i + 5, y + 8, 6, 4, '#d9a05a'); R(g, '#f0c880', x + i + 2, y + 6, 6, 2); } },
};
const THEME_GOODS = { flower: 'vases', boba: 'cups', grocery: 'jars', market: 'boxes', pharmacy: 'bottles', bakery_shop: 'breads', beer: 'bottles' };

function counter(g, th) {
  R(g, WOOD_D, 112, 112, 128, 18); for (let x = 118; x < 236; x += 12) R(g, INK, x, 114, 2, 14);
  R(g, th.trim, 108, 104, 136, 9); R(g, 'rgba(255,255,255,.35)', 108, 104, 136, 1);
  R(g, '#5a5a66', 214, 94, 16, 12); R(g, '#8fe0a8', 216, 96, 12, 5);
}
function rack(g, x, y, w, kind, th) {
  R(g, WOOD_D, x, y + 8, w, 14); R(g, WOOD, x, y + 8, w, 3); R(g, WOOD_L, x, y + 8, w, 1);
  const f = goods[THEME_GOODS[kind]]; f(g, x, y - 2, w);
  R(g, th.trim, x, y + 20, w, 2);
}
function plant(g, x, y) {
  R(g, '#b8643a', x - 5, y - 9, 10, 9); R(g, '#8a4a2a', x - 5, y - 9, 10, 1);
  E_(g, x, y - 16, 7, 7, '#3f7249'); E_(g, x - 4, y - 14, 4, 4, '#4e8a5a'); E_(g, x + 4, y - 14, 4, 4, '#2e5436');
}
function lamp(g, x) { R(g, INK, x, 0, 1, 14); E_(g, x, 18, 10, 5, '#c9955a'); E_(g, x, 19, 6, 3, '#ffe27a'); }

// Quán bia mở rộng kiểu pixel pub theo mẫu tham khảo nhưng giữ tông gỗ ấm giống Nhà Chẻo
const BW = 34 * 16, BH = 18 * 16; // 544 × 288
const B_SPOT = { x: 272, y: 146 };
const B_EXIT = [248, 296];

function buildBeerBar(th) {
  const [bg, g] = mk(BW, BH);
  const INK = '#3a2318';

  // 1) Sàn gỗ ấm kiểu Nhà Chẻo (buildRoom)
  for (let y = SWALL; y < BH; y += 16) {
    for (let x = 0; x < BW; x += 1) {
      R(g, ((x >> 4) + (y >> 4)) % 2 ? '#b98852' : '#c4925a', x, y, 1, 16);
    }
    R(g, '#946537', 0, y, BW, 1);
    for (let x = ((y >> 4) % 2) * 24; x < BW; x += 48) R(g, '#946537', x, y, 1, 16);
  }
  for (let i = 0; i < 280; i++) {
    R(g, '#a7753f', (i * 53) % (BW - 8) + 4, SWALL + 4 + ((i * 37) % (BH - SWALL - 10)), 3 + (i % 4), 1);
  }

  // 2) Tường sau ấm cúng kiểu Nhà Chẻo (tường trên đỏ rượu ấm + lam gỗ)
  R(g, '#7c3430', 0, 0, BW, 32);
  for (let x = 0; x < BW; x += 12) R(g, '#6e2c29', x, 0, 2, 32);
  R(g, '#5f3b22', 0, 0, BW, 5);
  R(g, '#7a4c2a', 0, 5, BW, 1);
  // Dây đèn vàng ấm giống Nhà Chẻo
  for (let x = 8; x < BW; x += 12) R(g, x % 24 === 8 ? '#ffd25a' : '#ff8a5b', x, 6, 2, 2);
  // Lam gỗ chân tường phía sau quầy
  R(g, '#8a5a35', 0, 32, BW, SWALL - 32);
  R(g, '#a8703f', 0, 32, BW, 2);
  R(g, '#6b4630', 0, SWALL - 2, BW, 2);
  for (let x = 0; x < BW; x += 12) R(g, '#774c2c', x, 36, 1, SWALL - 40);

  // Tường bao quanh & thảm cửa ra vào rộng
  R(g, '#5f3b22', 0, 0, 5, BH); R(g, '#5f3b22', BW - 5, 0, 5, BH);
  R(g, '#7a4c2a', 4, 0, 1, BH); R(g, '#7a4c2a', BW - 5, 0, 1, BH);
  R(g, '#5f3b22', 0, BH - 5, B_EXIT[0], 5);
  R(g, '#5f3b22', B_EXIT[1], BH - 5, BW - B_EXIT[1], 5);
  R(g, '#7a4c2a', 0, BH - 5, B_EXIT[0], 1);
  R(g, '#7a4c2a', B_EXIT[1], BH - 5, BW - B_EXIT[1], 1);
  R(g, '#b87324', B_EXIT[0] + 2, BH - 14, B_EXIT[1] - B_EXIT[0] - 4, 9);
  R(g, '#e6b85c', B_EXIT[0] + 4, BH - 12, B_EXIT[1] - B_EXIT[0] - 8, 1);

  // 3) Biển trang trí tường trên: Menu, BEER, BAR, giá ly treo, TV bóng đá, áp phích, cửa đôi kho
  R(g, '#5f3b22', 14, 9, 54, 20); R(g, '#283630', 16, 11, 50, 16);
  for (let i = 0; i < 4; i++) {
    R(g, '#e8e4d4', 19, 13 + i * 3, 24 + (i % 2) * 8, 1);
    R(g, '#ffd25a', 55, 13 + i * 3, 7, 1);
  }
  R(g, '#4a2b16', 92, 10, 52, 17); R(g, '#d99a2b', 93, 11, 50, 15); R(g, '#5e2c1a', 94, 12, 48, 13);
  const beerT = pixText('BEER', '#ffe680', 7, true);
  g.drawImage(beerT, 99, 14);
  R(g, '#ffd24c', 129, 15, 6, 7); R(g, '#fff8dc', 129, 14, 6, 2); R(g, '#ffd24c', 135, 16, 2, 4);
  R(g, '#4a2b16', 176, 9, 54, 18); R(g, '#a8b8c8', 177, 10, 52, 16); R(g, '#4a5a6a', 179, 12, 48, 12);
  const barT = pixText('BAR', '#e6f4ff', 8, true);
  g.drawImage(barT, Math.round(203 - barT.width / 2), 13);
  // Giá ly treo giữa phòng
  R(g, '#5a3a22', 252, 9, 52, 3);
  for (let i = 0; i < 9; i++) {
    const gx = 256 + i * 5;
    R(g, '#c8dce8', gx, 12, 2, 4);
    R(g, '#e6f6ff', gx - 1, 16, 4, 2);
  }
  // TV chiếu sân bóng đá lớn
  R(g, '#22262e', 324, 8, 68, 23); R(g, '#3f8a48', 326, 10, 64, 19);
  R(g, '#64b86a', 326, 10, 32, 19);
  R(g, '#f4f8ff', 358, 10, 1, 19);
  R(g, '#f4f8ff', 326, 14, 9, 11); R(g, '#3f8a48', 326, 15, 8, 9);
  R(g, '#f4f8ff', 381, 14, 9, 11); R(g, '#64b86a', 382, 15, 8, 9);
  E_(g, 358, 19, 5, 4, '#f4f8ff'); E_(g, 358, 19, 3, 3, '#52a35a');
  R(g, '#ffd25a', 340, 16, 2, 2); R(g, '#ffd25a', 348, 22, 2, 2);
  R(g, '#38bdf8', 368, 18, 2, 2); R(g, '#38bdf8', 376, 15, 2, 2);
  // Biển nhỏ bên phải TV
  R(g, '#4a2b16', 410, 10, 48, 17); R(g, '#2c3d55', 412, 12, 44, 13);
  const pubT = pixText('CHILL', '#ffe6b0', 6, true);
  g.drawImage(pubT, Math.round(434 - pubT.width / 2), 15);
  // Cửa đôi vào kho/bếp góc phải
  R(g, '#4a2b16', 478, 20, 36, 40);
  R(g, '#a8b0b8', 480, 22, 15, 38); R(g, '#a8b0b8', 497, 22, 15, 38);
  R(g, '#d0d6dc', 481, 23, 13, 2); R(g, '#d0d6dc', 498, 23, 13, 2);
  E_(g, 487, 32, 3, 3, '#4f6272'); E_(g, 504, 32, 3, 3, '#4f6272');

  // 4) Kệ chai rượu/bia, giá rượu vang, tủ lạnh kính, máy pha/bồn rửa phía sau quầy
  const bottleShelf = (sx, sy, sw) => {
    R(g, '#3a2318', sx, sy, sw, 40); R(g, '#6e4426', sx + 2, sy + 2, sw - 4, 36);
    R(g, '#4a2e1a', sx + 3, sy + 4, sw - 6, 15);
    R(g, '#4a2e1a', sx + 3, sy + 21, sw - 6, 15);
    const cols = ['#e84a5f', '#f4c04a', '#4fa8d8', '#78c474', '#d8a0f0', '#f48c4a'];
    for (let row = 0; row < 2; row++) {
      const by = sy + (row === 0 ? 7 : 24);
      for (let bx = sx + 5; bx < sx + sw - 7; bx += 5) {
        const c = cols[((bx + row * 7) / 5 | 0) % cols.length];
        R(g, '#d8e8f0', bx, by, 3, 11);
        R(g, c, bx, by + 4, 3, 7);
        R(g, '#5a3a22', bx + 1, by - 1, 1, 2);
      }
    }
  };
  bottleShelf(14, 32, 46);
  R(g, '#4a2b16', 64, 34, 24, 38);
  for (let ry = 38; ry < 68; ry += 7) {
    R(g, '#8a5a35', 66, ry, 20, 2);
    R(g, '#9c2f2a', 68, ry - 2, 6, 3); R(g, '#ffd25a', 77, ry - 2, 5, 3);
  }
  bottleShelf(92, 32, 46);

  const fridge = (fx, fy) => {
    R(g, '#3a424d', fx, fy, 20, 40); R(g, '#b8d8e8', fx + 2, fy + 3, 16, 33);
    R(g, '#e6f6ff', fx + 3, fy + 4, 3, 30);
    for (let ry = fy + 9; ry < fy + 34; ry += 7) {
      R(g, '#7a8a99', fx + 2, ry, 16, 1);
      for (let cx = fx + 3; cx < fx + 16; cx += 4) R(g, cx % 8 === 0 ? '#ffd24c' : '#52b878', cx, ry - 4, 2, 4);
    }
  };
  fridge(142, 32);

  // Tủ ướp keg bia tươi & bồn rửa inox ở giữa
  R(g, '#3d4652', 168, 40, 52, 32);
  R(g, '#7c8896', 170, 42, 48, 24);
  for (let i = 0; i < 4; i++) {
    R(g, '#b8d4e4', 172 + i * 11, 46, 9, 18);
    R(g, '#ffd24c', 174 + i * 11, 51, 3, 7); R(g, '#66bb6a', 178 + i * 11, 52, 2, 6);
  }
  R(g, '#4a5664', 228, 42, 72, 30); R(g, '#96a4b4', 230, 44, 68, 6);
  for (let x = 236; x < 292; x += 6) {
    R(g, '#d8e0e8', x, 47, 2, 7);
    R(g, x % 12 === 0 ? '#ffd24c' : '#e05a4a', x, 45, 2, 2);
  }

  bottleShelf(308, 32, 46);
  fridge(358, 32);
  bottleShelf(384, 32, 46);
  fridge(436, 32);

  // 5) Quầy bar gỗ dài rộng chính giữa quán (kiểu ấm giống Nhà Chẻo)
  const bx0 = 36, bx1 = 508, by0 = 108, by1 = 134;
  R(g, 'rgba(30,16,8,0.28)', bx0 + 2, by1, bx1 - bx0, 5);
  R(g, '#3a3438', bx0, by0, bx1 - bx0, 10);
  R(g, '#5a5358', bx0 + 2, by0 + 1, bx1 - bx0 - 4, 7);
  R(g, '#787076', bx0 + 2, by0 + 1, bx1 - bx0 - 4, 2);
  R(g, '#5a3a22', bx0, by0 + 10, bx1 - bx0, 16);
  R(g, '#c9975a', bx0 + 2, by0 + 11, bx1 - bx0 - 4, 13);
  for (let px = bx0 + 6; px < bx1 - 18; px += 24) {
    R(g, '#8a5a35', px, by0 + 11, 20, 13);
    R(g, '#dca96a', px + 1, by0 + 12, 18, 11);
    R(g, '#b88346', px + 1, by0 + 21, 18, 2);
  }
  R(g, '#3a2318', bx0, by1 - 1, bx1 - bx0, 2);

  // 2 tháp vòi bia tươi
  for (const tx0 of [104, 384]) {
    R(g, '#d0d8e0', tx0, 102, 24, 5); R(g, '#788492', tx0 + 2, 107, 20, 2);
    for (let i = 0; i < 4; i++) {
      const tx = tx0 + 4 + i * 5;
      R(g, '#c8d4dc', tx, 94, 2, 9);
      R(g, ['#d84a3a', '#ffd24c', '#4fa868', '#d8a0e0'][i], tx, 91, 2, 4);
    }
  }
  // Cốc bia hơi, đĩa lạc rang & menu nhỏ trên quầy
  for (const gx of [162, 168, 174, 224, 230, 336, 342, 434, 440]) {
    R(g, '#3a2318', gx - 1, 100, 5, 8);
    R(g, '#f5b82e', gx, 102, 3, 5);
    R(g, '#fff8e0', gx, 101, 3, 2);
  }
  // Máy tính tiền POS
  R(g, '#2e343d', 286, 100, 16, 10); R(g, '#66d9ef', 288, 102, 12, 5);
  // Ly cocktail & menu đứng
  R(g, '#a8e6cf', 458, 103, 4, 4); R(g, '#ff8b94', 464, 102, 4, 5);
  R(g, '#3a2318', 480, 100, 10, 9); R(g, '#fff6dc', 481, 101, 8, 7); R(g, '#c8402f', 482, 102, 6, 2);

  // 6) Hàng 10 ghế đẩu bar nhiều màu (chừa lối giữa x: 246..298 để đứng mua đồ)
  const stoolCols = ['#3c9a9e', '#c84646', '#7e5a9b', '#3c9a9e', '#c84646', '#7e5a9b', '#3c9a9e', '#c84646', '#7e5a9b', '#3c9a9e'];
  const stoolXs = [62, 102, 142, 182, 222, 322, 362, 402, 442, 482];
  stoolXs.forEach((sx, i) => {
    R(g, '#3a2318', sx - 5, by1 + 2, 10, 3);
    R(g, '#b8c4d0', sx - 1, by1 + 1, 2, 10);
    R(g, '#525e6c', sx - 4, by1 + 10, 8, 2);
    E_(g, sx, by1, 6, 3, INK);
    E_(g, sx, by1 - 1, 5, 2, stoolCols[i]);
  });

  // 7) Bốn bàn tròn đứng uống bia ở khu vực sảnh rộng phía dưới
  const highTable = (tx, ty, c1, c2) => {
    R(g, 'rgba(30,16,8,0.25)', tx - 9, ty + 2, 18, 4);
    R(g, '#525e6c', tx - 5, ty + 1, 10, 3);
    R(g, '#a8b4c0', tx - 1, ty - 12, 2, 13);
    E_(g, tx, ty - 14, 10, 4, INK);
    E_(g, tx, ty - 15, 9, 3, '#c8d0d8');
    R(g, c1, tx - 5, ty - 20, 3, 5); R(g, '#fff8e0', tx - 5, ty - 21, 3, 1);
    R(g, c2, tx + 2, ty - 20, 3, 5);
  };
  highTable(96, 198, '#f5b82e', '#ff8b94');
  highTable(182, 232, '#a8e6cf', '#f5b82e');
  highTable(362, 232, '#f5b82e', '#a8e6cf');
  highTable(448, 198, '#ff8b94', '#f5b82e');

  // Bàn nhậu gỗ trung tâm cho Bát Tràng & Troll (chất đầy cốc bia + đĩa mồi)
  const btX = 252, btY = 186, btW = 40, btH = 18;
  R(g, 'rgba(30,16,8,0.28)', btX + 2, btY + btH + 4, btW, 5);
  // Ghế đẩu gỗ 2 bên
  for (const stx of [btX - 16, btX + btW + 4]) {
    R(g, INK, stx, btY + 12, 12, 9);
    R(g, '#7a4b26', stx + 1, btY + 13, 10, 4);
    R(g, '#a8703f', stx + 1, btY + 13, 10, 1);
    R(g, '#5a3418', stx + 2, btY + 17, 2, 4);
    R(g, '#5a3418', stx + 8, btY + 17, 2, 4);
  }
  // Chân & mặt bàn gỗ ấm kiểu Nhà Chẻo
  R(g, '#5a3418', btX + 3, btY + btH - 2, 4, 9);
  R(g, '#5a3418', btX + btW - 7, btY + btH - 2, 4, 9);
  R(g, INK, btX, btY, btW, btH);
  R(g, '#8a5a35', btX + 1, btY + btH - 4, btW - 2, 3);
  R(g, '#c98e4e', btX + 1, btY + 1, btW - 2, btH - 5);
  R(g, '#dca96a', btX + 2, btY + 2, btW - 4, 2);
  R(g, '#a8703f', btX + 2, btY + 7, btW - 4, 1);
  // Rất nhiều cốc bia hơi & đĩa mồi nhậu trên bàn
  for (const [mx, my] of [[256, 181], [261, 183], [266, 180], [278, 181], [283, 183], [287, 180], [258, 188], [284, 188]]) {
    R(g, INK, mx - 1, my - 1, 5, 7);
    R(g, '#f5b82e', mx, my + 1, 3, 4);
    R(g, '#fff8e0', mx, my, 3, 2);
  }
  // Đĩa nem chua rán & lạc rang giữa bàn
  E_(g, 272, 190, 6, 3, '#f4efe6');
  R(g, '#d97736', 269, 188, 3, 2); R(g, '#c85a2e', 273, 189, 3, 2); R(g, '#e6b85c', 271, 190, 2, 1);
  E_(g, 272, 183, 5, 2, '#f4efe6');
  R(g, '#e6c280', 270, 182, 4, 2);

  // 8) Đèn thả ấm dọc theo quầy bar
  for (const lx of [96, 184, 272, 360, 448]) {
    R(g, INK, lx, 0, 1, 12);
    E_(g, lx, 15, 8, 4, '#b87324');
    E_(g, lx, 16, 5, 2, '#ffe27a');
  }

  // 9) Chậu cây trang trí 2 góc dưới
  plant(g, 24, 266);
  plant(g, BW - 24, 266);

  const solids = [
    { x: bx0, y: by0 + 2, w: bx1 - bx0, h: 26 },
    { x: 252, y: 186, w: 40, h: 20 },
    { x: 84, y: 186, w: 24, h: 16 },
    { x: 170, y: 220, w: 24, h: 16 },
    { x: 350, y: 220, w: 24, h: 16 },
    { x: 436, y: 186, w: 24, h: 16 },
    { x: 16, y: 256, w: 16, h: 12 },
    { x: BW - 32, y: 256, w: 16, h: 12 },
  ];

  // 2 NPC event chính + 11 NPC phụ nhộn nhịp khắp quán bia
  const bt = { speaker: 'Người dân làng gốm Bát Tràng', sprite: 'npc_bat_trang' };
  const tr = { speaker: 'Troll', sprite: 'npc_troll' };
  const me = { speaker: 'Bạn', sprite: 'player' };

  const beerEventScript = [
    { ...bt, text: 'Ơ bạn chủ trại! Đúng lúc quá, ngồi xuống đây làm cốc bia hơi với tụi anh cho mát đi!' },
    { ...tr, text: 'Vào đi bạn ơi, nay tụi mình rủ nhau ra đây xả hơi chém gió tí cho đỡ mệt đầu!' },
    { ...bt, text: 'Thật chứ… nay anh áp lực công việc quá, bị dí KPI suốt cả tuần nay, đầu muốn nổ tung rồi. *Ực… ực…*' },
    { ...tr, text: 'Áp lực sao bằng em! Em bị mấy ông trong công ty dí, đối tác còn sàm sỡ mãi mới chịu ký hợp đồng, về nhà lại chuyện người yêu các thứ…' },
    { ...me, text: '…, khó nói.' },
    { ...bt, text: 'Haha thôi cạn ly đi cho nhẹ lòng! Đời có mấy khi ngồi đủ mặt thế này đâu!' },
    { ...tr, text: 'Chuẩn luôn! Bia còn lạnh, chuyện gì để mai tính tiếp. 1-2-3 DZÔ!' },
    {
      ...bt,
      text: 'Nâng ly với tụi anh một cái nào!',
      choices: [
        {
          label: 'DZÔ! Giải sầu tối nay luôn!',
          reply: [
            { ...me, text: 'Thôi cũng khó nói thật… làm một cốc giải sầu với hai người vậy. 1-2-3 DZÔ!' },
            { ...bt, text: '*Keng!* Đấy, uống xong thấy nhẹ người hẳn luôn!' },
            { ...tr, text: 'Khí thế thế mới là bạn thân chứ!' },
          ],
        },
        {
          label: 'Uống nửa cốc thôi, nghe hai người than',
          reply: [
            { ...me, text: 'Mình uống nửa cốc thôi, ngồi nghe hai người xả cho đỡ áp lực nhé.' },
            { ...tr, text: 'Được luôn, có người ngồi nghe tụi này tâm sự là quý lắm rồi! *Keng!*' },
            { ...bt, text: 'Uống từ từ cũng được, miễn vui là chuẩn bài!' },
          ],
        },
      ],
    },
    { ...bt, text: 'À khoan! Ánh đèn vàng chỗ này đẹp quá trời, hay làm một tấm ảnh kỷ niệm đi!' },
    { ...tr, text: 'Chuẩn! Bạn ơi, đứng ra kia giơ máy lên chụp giúp tụi mình một tấm nhé, chụp có tâm vào!' },
  ];

  const npcs = [
    {
      name: 'Người dân làng gốm Bát Tràng',
      tex: 'npc_bat_trang',
      sprite: 'npc_bat_trang',
      isEvent: true,
      beerEvent: true,
      x: 240, y: 206,
      action: 'wave',
      ambientDist: 68,
      ambientCd: 11,
      lines: [
        'Hôm trước tao nặn cái bình gốm to bằng cái xe buýt luôn á! *Ực ực*',
        'Uống bia bằng cốc gốm Bát Tràng mới giữ lạnh lâu nha!',
        'Nào Troll, thêm két nữa đi! Lát bắt bạn này chụp cho tấm ảnh!',
      ],
      script: beerEventScript,
    },
    {
      name: 'Troll',
      tex: 'npc_troll',
      sprite: 'npc_troll',
      isEvent: true,
      beerEvent: true,
      x: 304, y: 206,
      action: 'chat',
      ambientDist: 68,
      ambientCd: 12,
      lines: [
        'Tao uống 20 cốc vẫn tỉnh bơ, chỉ hơi xoay trời chút thôi! *Ực*',
        'Chém gió ít thôi ông làng gốm, cạn ly đi!',
        'Đeo kính nhìn rõ lắm, đừng hòng trốn chầu bia nha!',
      ],
      script: beerEventScript,
    },
    // Nhân viên pha bia thứ 2 đứng sau quầy bên trái
    { name: 'Nam Bartender', sprite: 'barista', x: 152, y: 102, action: 'brew', roamBar: true, minX: 60, maxX: 210, lines: ['Vòi bia tươi bên này rót bọt mịn lắm nhé!', 'Order thêm đĩa khô mực không bạn ơi?'] },
    // Khách ngồi ở các ghế đẩu quanh quầy bar
    { name: 'Anh Hùng', sprite: 'guy', x: 62, y: 140, action: 'sip', lines: ['Bia hơi ở đây mát lạnh đã khát thật!', 'Trận bóng trên TV căng thẳng phết!'] },
    { name: 'Chị Hà', sprite: 'glasses', x: 142, y: 140, action: 'chat', lines: ['Quán mở rộng thế này ngồi thoải mái hẳn.', 'Tí nữa nhớ gọi thêm nem chua rán nhé!'] },
    { name: 'Sophie', sprite: 'blonde', x: 222, y: 140, action: 'wave', lines: ['Không khí quán gỗ ấm áp giống bên châu Âu ghê!', 'Cho mình thêm một ly bia tươi nữa nha!'] },
    { name: 'Lucas', sprite: 'blondGuy', x: 362, y: 140, action: 'music', lines: ['Ánh đèn vàng này chill xỉu luôn á.', 'Nâng ly mừng quán bia khai trương!'] },
    { name: 'Cô Camille', sprite: 'frenchLady', x: 442, y: 140, action: 'sip', lines: ['Lạc rang giòn tan ăn với bia quá hợp luôn.', 'Hai bạn giữa sảnh chém gió to nhất quán luôn á!'] },
    // Khách đứng quanh 2 bàn cao 2 bên
    { name: 'Đầu bếp Hải', sprite: 'chef', x: 74, y: 198, action: 'chat', lines: ['Tan ca làm một cốc bia tươi là hết sảy!', 'Đĩa khô mực nướng thơm nức mũi luôn!'] },
    { name: 'An Nhạc sĩ', sprite: 'musician', x: 120, y: 198, action: 'music', lines: ['Đang nghĩ vài giai điệu chill cho quán bia nè.', 'Chúc cả quán một buổi tối thật vui!'] },
    { name: 'Bác Hùng', sprite: 'artist', x: 472, y: 198, action: 'chat', lines: ['Đứng góc này ngắm cả quán nhộn nhịp phết!', 'Gỗ ốp tường màu ấm nhìn ưng mắt thật đấy.'] },
    // 2 khách đi dạo tự do trong sảnh quán bia
    { name: 'Bé Na', outfit: 'sakura', x: 148, y: 256, action: 'wave', roam: true, speed: 18, lines: ['Mình đi vòng vòng hóng chuyện cho vui!', 'Troll với bạn làng gốm nói chuyện hài xỉu!'] },
    { name: 'Chị Mai', outfit: 'matcha', x: 336, y: 256, action: 'music', roam: true, speed: 17, lines: ['Quán đông mà vẫn rộng rãi đi lại dễ ghê.', 'Bật bài nhạc chill chill nghe mê quá!'] },
    // 7 vũ công quán bia nhảy đồng bộ (4 người trên 4 bàn cao + 3 người dưới sàn)
    { name: 'Vũ công Vy', dancePrefix: 'beer_dancer_1', x: 96, y: 184, action: 'music', lines: ['Lên bàn quẩy luôn cho cháy bạn ơi!', 'Nhìn tụi mình nhảy đều tăm tắp chưa nè~'] },
    { name: 'Vũ công Linh', dancePrefix: 'beer_dancer_2', x: 182, y: 218, action: 'music', lines: ['Nhạc tối nay sung quá, đứng trên bàn cực đã!', '1-2-3 cùng bắt nhịp với tụi mình nha!'] },
    { name: 'Vũ công My', dancePrefix: 'beer_dancer_3', x: 362, y: 218, action: 'music', lines: ['Chị em tụi mình tập bài 10 động tác này cả tuần đó!', 'Cạn ly đi rồi quẩy tiếp nào!'] },
    { name: 'Vũ công Nhi', dancePrefix: 'beer_dancer_4', x: 448, y: 184, action: 'music', lines: ['Từ trên bàn nhìn xuống cả quán vui xỉu!', 'Quán bia này tối nay nóng nhất khu luôn!'] },
    { name: 'Vũ công Trang', dancePrefix: 'beer_dancer_5', x: 392, y: 256, action: 'music', lines: ['Quẩy lên nào bạn ơi! Nhạc tối nay sung quá!', 'Chị em tụi mình nhảy đồng bộ chuẩn bài chưa?'] },
    { name: 'Vũ công Hana', dancePrefix: 'beer_dancer_1', x: 422, y: 256, action: 'music', lines: ['Ngồi uống bia xem nhảy là hết sảy luôn!', 'Lên bàn cùng tụi mình cho vui đi!'] },
    { name: 'Vũ công Chi', dancePrefix: 'beer_dancer_2', x: 452, y: 256, action: 'music', lines: ['1-2-3 cùng bắt nhịp với tụi mình nha!', 'Tối nay quán bia đông vui quá trời!'] },
  ];

  return {
    id: 'beer', bg, solids, th,
    w: BW, h: BH, spot: B_SPOT, exit: B_EXIT, npcs,
    bounds: { x0: 10, x1: BW - 10, y0: SWALL + 6, y1: BH - 1 },
    keeper: { x: 272, y: 102, sprite: th.keeper },
    lighting: { mode: 'indoor', tint: 0xffecd6, glowMax: 0.42 },
    weather: { type: 'none' },
    glows: [
      { x: 96, y: 20, r: 44, c: 2 },
      { x: 184, y: 20, r: 44, c: 0 },
      { x: 272, y: 20, r: 48, c: 2 },
      { x: 360, y: 20, r: 44, c: 1 },
      { x: 448, y: 20, r: 44, c: 2 },
      { x: 272, y: 112, r: 58, c: 2 },
    ],
  };
}

function drawShopRug(g, x, y, w, h, c1, c2) {
  R(g, c1, x, y, w, h);
  R(g, c2, x + 2, y + 2, w - 4, h - 4);
  R(g, 'rgba(255,255,255,0.22)', x + 4, y + 4, w - 8, h - 8);
  for (let i = 0; i < w; i += 6) {
    R(g, c2, x + i, y - 1, 2, 1);
    R(g, c2, x + i, y + h, 2, 1);
  }
}
function drawFairyLights(g, x0, x1, y) {
  const cols = ['#ffe680', '#ffd0a6', '#b8f0d8', '#ffd6e8'];
  R(g, 'rgba(59,36,22,0.55)', x0, y, x1 - x0, 1);
  for (let x = x0 + 6; x < x1 - 4; x += 14) {
    const drop = Math.round(Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 5);
    const col = cols[((x / 14) | 0) % cols.length];
    R(g, col, x, y + drop + 1, 2, 2);
  }
}
function drawMenuBoard(g, x, y, w, h, title, accent) {
  R(g, WOOD_D, x, y, w, h);
  R(g, '#2e3c34', x + 2, y + 2, w - 4, h - 4);
  R(g, accent, x + 4, y + 4, w - 8, 2);
  for (let ry = y + 9; ry < y + h - 4; ry += 5) {
    R(g, '#e8e2d0', x + 5, ry, Math.max(6, w - 18), 1);
    R(g, '#ffd87a', x + w - 10, ry, 5, 1);
  }
}
function drawDisplayCrate(g, x, y, col1, col2) {
  R(g, WOOD_D, x, y, 20, 14);
  R(g, WOOD, x + 1, y + 1, 18, 12);
  R(g, WOOD_L, x + 1, y + 6, 18, 1);
  for (let i = 0; i < 3; i++) {
    E_(g, x + 5 + i * 5, y + 1, 3, 3, i % 2 === 0 ? col1 : col2);
  }
}
const SHOP_NPCS = {
  flower: [
    { name: 'Chị Thảo', sprite: 'shopper_girl', x: 76, y: 162, action: 'chat', roam: true, speed: 15, lines: ['Mùi hoa hồng ở đây thơm quá đi mất!', 'Mình đang tìm ít hạt giống hướng dương trồng trước sân.'] },
    { name: 'Bà Mai', sprite: 'shopper_grandma', x: 268, y: 164, action: 'music', roam: true, speed: 11, lines: ['Hoa tươi mỗi sáng nhìn lòng nhẹ tênh cháu ạ.', 'Bà mua mấy chậu cúc về cắm bàn trà.'] },
    { name: 'Khách du lịch Minh', sprite: 'shopper_tourist', x: 184, y: 168, action: 'wave', roam: true, speed: 16, lines: ['Chụp một tấm ở tiệm hoa này chắc đẹp lắm!', 'Ở đây có bán phong lan tím hiếm không nhỉ?'] },
  ],
  boba: [
    { name: 'An', sprite: 'shopper_hoodie', x: 84, y: 164, action: 'sip', roam: true, speed: 16, lines: ['Trà sữa ô long ít đường 50% đá là chân ái!', 'Uống xong lại có sức đi chăm mấy bé Chẻo.'] },
    { name: 'Bé Linh', sprite: 'shopper_school', x: 256, y: 166, action: 'music', roam: true, speed: 18, lines: ['Tan học là phải ghé làm một ly trân châu đường đen!', 'Bánh pudding ở đây mềm lắm luôn.'] },
    { name: 'Anh Khoa', sprite: 'shopper_office', x: 166, y: 168, action: 'chat', roam: true, speed: 14, lines: ['Chiều làm việc căng thẳng, ra mua ly trà cho tỉnh.', 'Cho thêm gấp đôi trân châu trắng nhé!'] },
  ],
  grocery: [
    { name: 'Cô Hằng', sprite: 'shopper_aunt', x: 74, y: 164, action: 'chat', roam: true, speed: 14, lines: ['Hạt lúa ở đây chắc mẩy, gà bò nhà cô ăn mê lắm!', 'Mua thêm ít ngô ngọt về làm giống.'] },
    { name: 'Chú Bình', sprite: 'shopper_uncle', x: 274, y: 162, action: 'chat', roam: true, speed: 13, lines: ['Tiệm tạp hoá này cái gì cũng có, giá lại mềm.', 'Hôm nay trời mát, gieo thêm vài luống lúa thôi.'] },
    { name: 'Nam', sprite: 'shopper_boy', x: 180, y: 170, action: 'wave', roam: true, speed: 17, lines: ['Mẹ nhờ ra mua 2 bao thóc với ít gia vị.', 'Nghe bảo hôm nay hàng mới về đấy!'] },
  ],
  market: [
    { name: 'Chị Nga', sprite: 'shopper_aunt', x: 64, y: 158, action: 'chat', roam: true, speed: 15, lines: ['Siêu thị mát rượi, đồ xếp ngăn nắp ghê!', 'Giảm giá cuối tuần nhiều món hời lắm.'] },
    { name: 'Anh Phong', sprite: 'shopper_office', x: 266, y: 158, action: 'chat', roam: true, speed: 16, lines: ['Mua nhanh ít đồ ăn tối rồi về nấu cơm.', 'Kệ này còn sữa tươi không nhỉ?'] },
    { name: 'Minh Anh', sprite: 'shopper_girl', x: 164, y: 182, action: 'music', roam: true, speed: 17, lines: ['Cứ vào siêu thị là giỏ đầy lúc nào không hay!', 'Thích nhất dãy bánh kẹo ngoài góc kia.'] },
  ],
  pharmacy: [
    { name: 'Bà Liên', sprite: 'shopper_grandma', x: 86, y: 164, action: 'chat', roam: true, speed: 11, lines: ['Trời trở lạnh rồi, mua ít vitamin giữ sức khoẻ.', 'Nhớ uống nước ấm mỗi sáng nhé cháu.'] },
    { name: 'Anh Đức', sprite: 'shopper_office', x: 268, y: 164, action: 'chat', roam: true, speed: 14, lines: ['Mua ít dầu gió với trà thảo mộc cho dễ ngủ.', 'Làm ngoài trại gió lớn nhớ mang áo ấm!'] },
    { name: 'Bé Huy', sprite: 'shopper_school', x: 176, y: 168, action: 'wave', roam: true, speed: 16, lines: ['Mẹ dặn ghé mua hộp băng cá nhân.', 'Trong tiệm thuốc thơm mùi bạc hà dịu ghê.'] },
  ],
  bakery_shop: [
    { name: 'Đầu bếp Tâm', sprite: 'shopper_baker', x: 86, y: 162, action: 'chat', roam: true, speed: 14, lines: ['Mẻ bánh sừng bò sáng nay nở xốp đúng chuẩn luôn!', 'Mùi bơ thơm nức cả góc phố.'] },
    { name: 'Lan Anh', sprite: 'shopper_girl', x: 264, y: 164, action: 'sip', roam: true, speed: 16, lines: ['Bánh mì ngọt nóng hổi ăn buổi sáng tuyệt nhất!', 'Lấy thêm 2 cái mang về cho mấy bé Chẻo.'] },
    { name: 'Tuấn', sprite: 'shopper_boy', x: 178, y: 170, action: 'music', roam: true, speed: 17, lines: ['Tiệm bánh này lúc nào cũng thơm phức!', 'Đang đợi mẻ bánh su kem mới ra lò.'] },
  ],
};

export function buildShop(id) {
  const th = SHOPS[id];
  if (id === 'beer') return buildBeerBar(th);
  if (id === 'grocery' && shopBgs.grocery) {
    const gw = 448, gh = 252;
    const [bg, g] = mk(gw, gh);
    g.drawImage(shopBgs.grocery, 0, 0, gw, gh);
    const solids = [
      // Back wall shelves & rice sacks
      { x: 0, y: 0, w: gw, h: 108 },
      // Center counter + glass snack case (pixel-measured)
      { x: 158, y: 116, w: 150, h: 32 },
      // Counter right return wing
      { x: 294, y: 104, w: 16, h: 20 },
      // Left top produce crate + white rice box
      { x: 34, y: 112, w: 74, h: 32 },
      // Right top produce crate + potato boxes
      { x: 336, y: 112, w: 78, h: 32 },
      // Left middle produce rack + green basket
      { x: 62, y: 152, w: 86, h: 52 },
      // Right middle produce rack + garlic basket
      { x: 300, y: 152, w: 86, h: 52 },
      // Side bottle shelves (left & right walls)
      { x: 0, y: 108, w: 38, h: 130 },
      { x: gw - 38, y: 108, w: 38, h: 130 },
      // Bottom corner produce baskets (left & right of doorway)
      { x: 0, y: 214, w: 104, h: 28 },
      { x: 344, y: 214, w: 104, h: 28 },
    ];
    const npcs = [
      { name: 'Cô Hằng', sprite: 'shopper_aunt', x: 176, y: 204, action: 'chat', roam: true, speed: 14, lines: ['Hạt lúa ở đây chắc mẩy, gà bò nhà cô ăn mê lắm!', 'Mua thêm ít ngô ngọt về làm giống.'] },
      { name: 'Chú Bình', sprite: 'shopper_uncle', x: 274, y: 196, action: 'chat', roam: true, speed: 13, lines: ['Tiệm tạp hoá này cái gì cũng có, giá lại mềm.', 'Hôm nay trời mát, gieo thêm vài luống lúa thôi.'] },
      { name: 'Nam', sprite: 'shopper_boy', x: 224, y: 214, action: 'wave', roam: true, speed: 17, lines: ['Mẹ nhờ ra mua 2 bao thóc với ít gia vị.', 'Nghe bảo hôm nay hàng mới về đấy!'] },
    ];
    return {
      id, bg, solids, th,
      w: gw, h: gh,
      spot: { x: 238, y: 162 },
      exit: [196, 252],
      npcs,
      bounds: { x0: 42, x1: gw - 42, y0: 112, y1: gh - 1 },
      keeper: { x: 244, y: 112, sprite: th.keeper },
      lighting: { mode: 'indoor', tint: 0xfff0d8, glowMax: 0.28 },
      weather: { type: 'none' },
      glows: [{ x: 102, y: 40, r: 44, c: 2 }, { x: 346, y: 40, r: 44, c: 2 }, { x: 224, y: 116, r: 34, c: 2 }],
    };
  }
  const [bg, g] = mk(SW, SH);
  room(g, th);
  // Subtle wainscoting wood panels on lower wall
  for (let x = 0; x < SW; x += 22) {
    R(g, 'rgba(59,36,22,0.12)', x, SWALL - 26, 20, 12);
    R(g, 'rgba(255,255,255,0.10)', x + 1, SWALL - 25, 18, 1);
  }
  windowAt(g, 22); windowAt(g, SW - 58);
  drawFairyLights(g, 14, SW - 14, 7);
  const wide = pixText(th.sign, '#fff6dc', 8, true);
  const signX = Math.round((SW - (wide.width + 12)) / 2);
  R(g, INK, signX, 11, wide.width + 12, 18);
  R(g, th.trim, signX + 1, 12, wide.width + 10, 16);
  R(g, 'rgba(255,255,255,0.28)', signX + 2, 12, wide.width + 8, 1);
  g.drawImage(wide, signX + 6, 15);
  // Wall shelves & menu board
  const gd = goods[THEME_GOODS[id]];
  shelf(g, 76, 36, 58, gd); shelf(g, 218, 36, 58, gd);
  shelf(g, 76, 53, 58, goods[id === 'market' ? 'boxes' : THEME_GOODS[id]]);
  shelf(g, 218, 53, 58, goods[id === 'pharmacy' ? 'bottles' : THEME_GOODS[id]]);
  drawMenuBoard(g, 146, 34, 60, 26, th.name, th.trim);
  // Cozy floor rug in front of counter
  drawShopRug(g, 120, 134, 112, 34, th.trim, '#fff4dc');
  // Main counter + register + themed topper
  counter(g, th);
  R(g, '#f4d98c', 120, 99, 7, 6); R(g, '#e07a5f', 122, 97, 3, 2); // tip jar
  if (id === 'bakery_shop') {
    // Glass pastry display case on counter
    R(g, '#d8eef5', 142, 94, 48, 12); R(g, '#8fb8d8', 142, 94, 48, 1);
    E_(g, 152, 102, 5, 3, '#d9a05a'); E_(g, 166, 102, 5, 3, '#f4a6b8'); E_(g, 180, 102, 5, 3, '#c98842');
  } else if (id === 'boba') {
    // Cup stack & shaker on counter
    R(g, '#f4f8ff', 144, 95, 6, 9); R(g, '#d8a878', 145, 98, 4, 5);
    R(g, '#c0c8d0', 156, 94, 6, 10);
  } else if (id === 'pharmacy') {
    // Green cross sign on wall
    R(g, '#f8fff8', 170, 62, 12, 10);
    R(g, '#3f9c6b', 175, 63, 2, 8); R(g, '#3f9c6b', 172, 66, 8, 2);
  }
  // Merchandise racks & themed crates
  rack(g, 26, 134, 72, id, th); rack(g, 254, 134, 72, id, th);
  if (id === 'market') {
    rack(g, 26, 166, 72, 'market', th); rack(g, 254, 166, 72, 'market', th);
    // Coolers along back-left/right wall
    R(g, '#b8d8f0', 22, 74, 28, 30); R(g, '#e6f6ff', 25, 77, 22, 22); R(g, '#6a8fb0', 22, 98, 28, 6);
    R(g, '#b8d8f0', 302, 74, 28, 30); R(g, '#e6f6ff', 305, 77, 22, 22); R(g, '#6a8fb0', 302, 98, 28, 6);
  } else if (id === 'flower') {
    drawDisplayCrate(g, 34, 82, '#ff7a98', '#ffd25a');
    drawDisplayCrate(g, 294, 82, '#c8a0e8', '#7cd89a');
  } else if (id === 'grocery') {
    drawDisplayCrate(g, 34, 82, '#e8c47a', '#d9a04a'); // grain sacks
    drawDisplayCrate(g, 294, 82, '#e86a5a', '#7bc47a');
  } else if (id === 'boba') {
    // Cozy side stools
    E_(g, 42, 94, 7, 4, '#c58a52'); E_(g, 62, 94, 7, 4, '#c58a52');
    E_(g, 292, 94, 7, 4, '#c58a52'); E_(g, 312, 94, 7, 4, '#c58a52');
  } else if (id === 'bakery_shop') {
    // Warm oven back-left
    R(g, '#6e6460', 24, 74, 32, 26); R(g, '#2e2420', 29, 81, 22, 12); R(g, '#ff9848', 32, 85, 16, 6);
  }
  plant(g, 18, 120); plant(g, SW - 18, 120);
  lamp(g, 100); lamp(g, 252);
  const solids = [
    { x: 108, y: 106, w: 136, h: 24 },
    { x: 26, y: 142, w: 72, h: 14 }, { x: 254, y: 142, w: 72, h: 14 },
    { x: 12, y: 112, w: 12, h: 8 }, { x: SW - 24, y: 112, w: 12, h: 8 },
  ];
  if (id === 'market') solids.push({ x: 26, y: 174, w: 72, h: 14 }, { x: 254, y: 174, w: 72, h: 14 });
  return {
    id, bg, solids, th,
    w: SW, h: SH, spot: SHOP_SPOT, exit: SHOP_EXIT,
    npcs: (SHOP_NPCS[id] || []).map(n => ({ ...n })),
    bounds: { x0: 12, x1: SW - 12, y0: SWALL + 8, y1: SH - 1 },
    keeper: { x: 176, y: 100, sprite: th.keeper },
    lighting: { mode: 'indoor', tint: 0xffecd6, glowMax: 0.36 },
    weather: { type: 'none' },
    glows: [{ x: 100, y: 22, r: 42, c: 2 }, { x: 252, y: 22, r: 42, c: 2 }, { x: 176, y: 98, r: 28, c: 2 }],
  };
}
