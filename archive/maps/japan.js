// màn Nhật Bản: núi Phú Sĩ phía xa, hoa anh đào tỉa pixel kỹ, chùa, hồ cá koi, cầu đỏ, phố Nhật, cửa hàng thời trang và ga tàu về trại
import { torii, stationImg, drawRail, drawPlatform } from './station.js';
export const JW = 44 * 16, JH = 28 * 16, HZ = 150, JRAIL = 428;
let japanBgImg = null;
export const setJapanBg = img => { japanBgImg = img; };
export const JSTATION = { x: 596, y: JRAIL - 14 };
export const JSHOPS = [
  { id: 'fashion', x: 478, y: 356, label: 'Tiệm thời trang (E)' },
  { id: 'ramen', x: 602, y: 356, label: 'Quán ramen (E)' },
  { id: 'tea', x: 140, y: 230, label: 'Quán trà đạo (E)' },
];

const INK = '#2b2320', WOOD = '#8a5a35', WOOD_D = '#5a3a22', WOOD_L = '#b37a4c';
const PINK = ['#fff0f5', '#f9c8d7', '#f2a6bd', '#e78aa8', '#c96f8f'];

function fuji(g) {
  const cx = 430, top = 22, base = HZ + 6;
  for (let x = cx - 225; x <= cx + 225; x++) {
    const dx = Math.abs(x - cx);
    const t = dx < 8 ? 0 : Math.pow((dx - 8) / 215, 1 / .9), y0 = Math.round(top + (base - top) * Math.min(1, t));
    if (y0 >= base) continue;
    const lit = x <= cx + 6;
    R(g, lit ? '#7f93bd' : '#5f7199', x, y0, 1, base - y0);
    const snowY = Math.round(70 + 8 * Math.sin(x * .22) + 6 * Math.sin(x * .51 + 1) + (dx > 60 ? (dx - 60) * .2 : 0));
    if (snowY > y0) R(g, lit ? '#f6faff' : '#d2dded', x, y0, 1, Math.min(snowY, base) - y0);
    if ((x * 7) % 23 === 0) R(g, lit ? '#6a7ea8' : '#4e5f86', x, Math.max(y0 + 30, snowY), 1, 20 + (x % 17));
  }
}
function sky(g) {
  const gr = g.createLinearGradient(0, 0, 0, HZ + 10); gr.addColorStop(0, '#8fcdf0'); gr.addColorStop(1, '#fbe6ee');
  g.fillStyle = gr; g.fillRect(0, 0, JW, HZ + 10);
  for (const [x, y, rx] of [[110, 52, 40], [280, 34, 34], [600, 58, 44], [668, 28, 28]]) { E_(g, x, y, rx, 9, '#ffffffcc'); E_(g, x + rx * .4, y - 6, rx * .6, 7, '#ffffffcc'); }
  fuji(g);
  const hz = g.createLinearGradient(0, HZ - 26, 0, HZ + 8); hz.addColorStop(0, 'rgba(251,230,238,0)'); hz.addColorStop(1, 'rgba(251,230,238,.9)');
  g.fillStyle = hz; g.fillRect(0, HZ - 26, JW, 34);
  for (const [x, rx, c] of [[40, 110, '#86b497'], [190, 120, '#8fbd9d'], [560, 130, '#86b497'], [690, 90, '#8fbd9d']]) E_(g, x, HZ + 4, rx, 14, c);
}
function grass(g) {
  for (let ty = Math.floor(HZ / 16); ty < JH / 16; ty++) for (let tx = 0; tx < JW / 16; tx++) R(g, (tx + ty) % 2 ? '#9bce8e' : '#92c685', tx * 16, ty * 16, 16, 16);
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 280; i++) { const x = rnd() * JW | 0, y = HZ + 6 + rnd() * (JH - HZ - 10) | 0; R(g, ['#fbdde6', '#ffffff', '#f7e27a', '#7fb673'][i % 4], x, y, 1, 1 + (i % 3 === 0)); }
}

// đường phố kiểu Nhật: đá lát, vỉa hè, vạch qua đường, lối đá lên chùa
function paths(g) {
  const stoneBlock = (x, y, w, h, base = '#d6c9ad', shade = '#b3a487', hi = '#e6dbc4') => {
    R(g, shade, x - 1, y - 1, w + 2, h + 2);
    R(g, base, x, y, w, h);
    R(g, hi, x, y, w, 1);
    for (let yy = y + 6; yy < y + h; yy += 8) {
      R(g, '#bfb193', x, yy, w, 1);
      const off = ((yy / 8) | 0) % 2 ? 6 : 0;
      for (let xx = x + off; xx < x + w; xx += 12) R(g, '#b8aa8c', xx, yy - 7, 1, 7);
    }
  };
  // lối đá lên chùa (Sandō) và sân chùa
  stoneBlock(334, 262, 36, 94, '#d9cdb3', '#a89a7e', '#ebe1cb');
  stoneBlock(296, 230, 112, 32, '#d9cdb3', '#a89a7e', '#ebe1cb');
  // lối nhỏ từ quán trà ra cầu đỏ
  stoneBlock(128, 224, 24, 42, '#d2c5aa', '#a4957a', '#e4d9c2');
  // phố mua sắm Shōtengai chạy ngang phía nam hồ cá và trước dãy cửa hàng
  const sy = 354, sh = 40;
  // bó vỉa đá xám
  R(g, '#7c828c', 22, sy - 2, 650, sh + 4);
  // vỉa hè lát đá sáng phía bắc & nam
  R(g, '#d8d0c0', 24, sy, 646, 8);
  R(g, '#d8d0c0', 24, sy + sh - 8, 646, 8);
  for (let x = 24; x < 670; x += 12) {
    R(g, '#b9b09f', x, sy, 1, 8);
    R(g, '#b9b09f', x, sy + sh - 8, 1, 8);
    R(g, '#ece6d8', x + 1, sy + 1, 10, 1);
  }
  // mặt đường đá xám Nhật (lòng đường)
  R(g, '#6a707a', 24, sy + 8, 646, sh - 16);
  for (let y = sy + 9; y < sy + sh - 9; y += 4)
    for (let x = 26 + ((y % 8 === 1) ? 4 : 0); x < 668; x += 8)
      R(g, (x + y) % 3 ? '#737983' : '#616770', x, y, 6, 3);
  // vạch kẻ đường đứt đoạn màu trắng mờ
  for (let x = 38; x < 658; x += 26) R(g, '#e6e8ed', x, sy + 19, 12, 2);
  // vạch qua đường (zebra crossing) ngay ngã ba lên chùa
  for (let y = sy + 9; y < sy + sh - 9; y += 5) R(g, '#f0f2f5', 340, y, 24, 3);
  // lối đá nối từ phố ra sân Ga Phú Sĩ
  stoneBlock(578, sy + sh - 2, 36, 12, '#d8ccb2', '#8f8470', '#ebe2ce');
}

function pond(g) {
  E_(g, 140, 300, 90, 40, '#b9c4d4'); E_(g, 140, 300, 86, 37, '#4f9ec2'); E_(g, 140, 302, 80, 32, '#6bb7d6');
  for (const [x, y] of [[100, 282], [180, 318], [120, 322], [190, 286]]) { E_(g, x, y, 6, 3, '#4e8a5a'); R(g, '#f4a6b8', x - 1, y - 2, 2, 2); }
  for (const [x, y] of [[110, 290], [166, 312], [140, 326]]) { E_(g, x, y, 5, 2, '#f08a3c'); R(g, '#ffffff', x - 2, y - 1, 2, 1); }
  for (const [x, y, r] of [[150, 280, 8], [90, 316, 6]]) { g.strokeStyle = '#ffffff66'; g.beginPath(); g.ellipse(x, y, r, r / 2, 0, 0, 7); g.stroke(); }
  // cầu đỏ vòm cong bắc ngang hồ
  for (let x = 48; x <= 232; x += 4) {
    const o = -Math.round(10 * Math.sin((x - 48) / 184 * Math.PI));
    R(g, '#8a3a2c', x, 302 + o, 4, 6); R(g, '#b5473a', x, 300 + o, 4, 3); R(g, '#d8574a', x, 291 + o, 4, 2);
    if ((x - 48) % 24 === 0) R(g, '#d8574a', x, 291 + o, 2, 12);
  }
}

// cây hoa anh đào pixel tỉa kỹ: rễ bám đất, thân vỏ cây uốn nhẹ, cành nhánh, 5 sắc độ tán hoa & cánh hoa rơi quanh gốc
function sakura() {
  const [c, g] = mk(94, 106);
  // bóng đổ dưới gốc & vài cánh hoa rụng
  E_(g, 47, 99, 24, 5, 'rgba(55,75,55,.24)');
  for (const [px, py, col] of [[28, 99, PINK[1]], [32, 102, PINK[2]], [38, 100, PINK[0]], [58, 98, PINK[1]], [64, 101, PINK[2]], [52, 102, PINK[0]], [44, 103, PINK[1]]])
    R(g, col, px, py, 2, 1);

  // rễ & thân cây có gân vỏ và nhánh vươn lên tán
  const trunk = [
    [41, 96, 12, 4, WOOD_D], [43, 92, 8, 5, WOOD_D], [44, 72, 7, 22, WOOD_D],
    [45, 58, 6, 16, WOOD_D], [46, 54, 4, 6, WOOD_D],
    [35, 64, 11, 3, WOOD_D], [28, 58, 9, 4, WOOD_D], [23, 52, 6, 7, WOOD_D],
    [49, 60, 12, 3, WOOD_D], [58, 54, 9, 4, WOOD_D], [63, 48, 6, 6, WOOD_D],
  ];
  for (const [x, y, w, h, col] of trunk) R(g, col, x, y, w, h);
  R(g, WOOD_D, 37, 96, 5, 3); R(g, WOOD_D, 52, 96, 5, 3);
  R(g, '#3d2517', 35, 98, 4, 2); R(g, '#3d2517', 55, 98, 4, 2);
  R(g, WOOD, 44, 62, 2, 30); R(g, WOOD_L, 44, 68, 1, 18);
  R(g, WOOD, 36, 64, 8, 1); R(g, WOOD, 50, 60, 8, 1);
  R(g, '#3d2517', 49, 62, 2, 32); R(g, '#3d2517', 48, 92, 3, 7);

  // các cụm tán hoa chồng lớp theo pixel để tạo dáng bồng bềnh tự nhiên
  const clusters = [
    [47, 34, 24, 17],
    [22, 46, 18, 14], [72, 46, 18, 14],
    [31, 24, 17, 13], [62, 24, 17, 13],
    [47, 16, 15, 11],
    [16, 35, 11, 9], [78, 35, 11, 9],
    [34, 48, 14, 11], [60, 48, 14, 11],
    [47, 45, 15, 10],
  ];
  for (const [x, y, rx, ry] of clusters) E_(g, x, y + 2, rx + 1, ry + 1, PINK[4]);
  for (const [x, y, rx, ry] of clusters) E_(g, x, y, rx, ry, PINK[3]);
  for (const [x, y, rx, ry] of clusters) E_(g, x - 1, y - 2, rx - 2, ry - 2, PINK[2]);
  for (const [x, y, rx, ry] of clusters) E_(g, x - 2, y - 4, Math.max(4, rx - 5), Math.max(3, ry - 5), PINK[1]);
  for (let i = 0; i < 62; i++) {
    const cl = clusters[i % clusters.length];
    const ox = ((i * 19) % 17) - 8, oy = ((i * 13) % 11) - 6;
    const col = i % 3 === 0 ? PINK[0] : i % 3 === 1 ? PINK[1] : PINK[4];
    R(g, col, cl[0] + ox, cl[1] + oy + (col === PINK[4] ? 5 : -2), i % 4 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
  }
  for (const [x, y] of [[12, 48], [18, 56], [28, 58], [66, 58], [76, 55], [82, 47]]) {
    R(g, PINK[2], x, y, 2, 2); R(g, PINK[0], x, y, 1, 1);
    R(g, PINK[3], x + 1, y + 3, 1, 2);
  }
  return c;
}

function lantern() {
  const [c, g] = mk(14, 28), S = '#aab2bd', D = '#7d8693';
  R(g, D, 2, 24, 10, 4); R(g, S, 5, 14, 4, 10); R(g, S, 1, 11, 12, 3); R(g, '#ffe9a0', 4, 5, 6, 6); R(g, D, 3, 4, 8, 1); R(g, D, 3, 11, 8, 1);
  R(g, S, 0, 2, 14, 3); R(g, S, 2, 0, 10, 2); R(g, '#f4f8ff', 2, 0, 10, 1);
  return c;
}
function streetLamp() {
  const [c, g] = mk(14, 44);
  R(g, INK, 6, 6, 2, 36); R(g, '#4a525e', 5, 38, 4, 5);
  R(g, INK, 4, 6, 10, 2);
  R(g, '#5a3a22', 9, 8, 2, 2);
  E_(g, 10, 13, 3, 4, '#fff2b8'); R(g, '#e8c14a', 8, 9, 4, 1); R(g, '#e8c14a', 8, 16, 4, 1);
  return c;
}
function vending() {
  const [c, g] = mk(20, 32);
  R(g, INK, 0, 0, 20, 32);
  R(g, '#d83842', 1, 1, 18, 30);
  R(g, '#f05a62', 1, 1, 18, 2);
  R(g, '#e8f5ff', 3, 4, 14, 12);
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 4; i++)
      R(g, ['#3a8fd6', '#72bf6a', '#f2a23c', '#f4a6b8'][(i + row * 2) % 4], 4 + i * 3, 6 + row * 5, 2, 3);
  R(g, '#3a424e', 3, 18, 14, 2);
  R(g, '#2a303a', 3, 23, 14, 6);
  R(g, '#4c5460', 4, 24, 12, 2);
  R(g, '#ffe9a0', 14, 19, 2, 2);
  return c;
}

// cửa hàng phố Nhật (machiya) góc nhìn 3/4 từ trên xuống: mái ngói dốc rộng chiếm ~45% chiều cao, hiên đổ bóng, mặt tiền thấp gọn
function jpShop({ w = 92, roofC = '#3f5a78', roofD = '#2c4259', wallC = '#f3ead5', trimC = WOOD_D, norenC = '#d86c8c', label = 'SHOP', kind = 'fashion' }) {
  const h = 68, [c, g] = mk(w, h);
  // bóng đổ bám đất
  R(g, 'rgba(24,32,28,.28)', 3, h - 5, w - 6, 5);
  // mặt tiền thấp (3/4 foreshortened facade)
  R(g, trimC, 6, 30, w - 12, h - 33);
  R(g, wallC, 8, 32, w - 16, h - 37);
  for (let x = 11; x < w - 11; x += 10) R(g, kind === 'ramen' ? '#634028' : '#dfd2b8', x, 32, 1, h - 37);
  // bóng đổ dưới mái hiên hắt lên mặt tiền
  R(g, 'rgba(24,20,18,.28)', 6, 30, w - 12, 4);

  // mái ngói dốc hình thang (nhìn từ cao xuống thấy rõ mặt mái rộng)
  const rTop = 4, rBot = 30, rH = rBot - rTop;
  for (let y = rTop; y < rBot; y++) {
    const t = (y - rTop) / rH;
    const inset = Math.round(11 * (1 - t));
    const rowW = w - inset * 2;
    R(g, y >= rBot - 3 ? roofD : roofC, inset, y, rowW, 1);
    // hàng ngói lượn sóng theo chiều ngang
    if ((y - rTop) % 5 === 0) {
      R(g, roofD, inset, y, rowW, 1);
    } else if ((y - rTop) % 5 === 1) {
      const off = (((y - rTop) / 5) | 0) % 2 ? 3 : 0;
      for (let x = inset + 2 + off; x < inset + rowW - 3; x += 6) R(g, '#f6faff28', x, y, 4, 2);
    }
    // viền mái tối hai bên
    R(g, INK, inset, y, 1, 1);
    R(g, INK, inset + rowW - 1, y, 1, 1);
  }
  // nóc mái (ridge beam) & chút tuyết/sáng bắt nắng
  R(g, roofD, 11, rTop - 1, w - 22, 3);
  R(g, '#f4f8ff', 13, rTop - 2, w - 26, 2);
  // mép hiên dày phía trước
  R(g, roofD, 0, rBot - 1, w, 4);
  R(g, INK, 0, rBot + 2, w, 1);

  // cửa sổ trưng bày thu gọn theo góc nhìn từ trên xuống
  R(g, trimC, 12, 44, 22, 14);
  R(g, '#fff0c4', 14, 46, 18, 10);
  if (kind === 'fashion') {
    R(g, '#6b4630', 15, 48, 16, 1);
    R(g, '#f29ab5', 16, 49, 6, 6); R(g, '#fff0d6', 16, 52, 6, 1);
    R(g, '#7cb890', 24, 49, 6, 6); R(g, '#f2c96b', 24, 52, 6, 1);
  } else if (kind === 'ramen') {
    for (let x = 18; x < 31; x += 5) R(g, WOOD_D, x, 46, 1, 10);
    R(g, WOOD_D, 14, 51, 18, 1);
  } else {
    R(g, '#5f9e6c', 19, 49, 6, 4); R(g, '#fff', 27, 50, 3, 3);
  }
  // cửa chính & rèm noren gọn dưới hiên
  const dx = w - 40;
  R(g, trimC, dx - 1, 41, 28, h - 44);
  R(g, '#fff0c4', dx + 1, 43, 24, h - 47);
  for (let x = dx + 7; x < dx + 24; x += 6) R(g, WOOD, x, 43, 1, h - 47);
  R(g, WOOD_D, dx + 12, 43, 2, h - 47);
  for (let i = 0; i < 3; i++) {
    const nx = dx + 1 + i * 8;
    R(g, norenC, nx, 41, 7, 8);
    R(g, '#fff6dc', nx + 2, 44, 3, 2);
  }
  R(g, INK, dx, 40, 26, 1);
  // biển hiệu gỗ gắn ngay dưới mép hiên
  const txt = pixText(label, '#fff6dc', 7, true);
  const sw = Math.min(w - 18, txt.width + 10), sx = Math.round((w - sw) / 2);
  R(g, INK, sx - 1, 29, sw + 2, 11);
  R(g, trimC, sx, 30, sw, 9);
  g.drawImage(txt, Math.round((w - txt.width) / 2), 31);
  // đèn lồng đỏ treo dưới góc hiên
  R(g, INK, 10, 32, 1, 3); E_(g, 10, 37, 3, 3, '#d8324a'); R(g, '#ffd25a', 8, 35, 4, 1);
  if (kind === 'ramen') { R(g, INK, w - 10, 32, 1, 3); E_(g, w - 10, 37, 3, 3, '#d8324a'); R(g, '#ffd25a', w - 12, 35, 4, 1); }
  // bậc đá cửa vào
  R(g, '#a8a399', dx - 3, h - 4, 32, 3); R(g, '#c9c3b8', dx - 3, h - 4, 32, 1);
  return c;
}

// chùa 3 tầng góc nhìn 3/4 từ trên xuống: mái ngói rộng xòe rõ mặt trên, tường tầng thu ngắn
function pagoda() {
  const [c, g] = mk(120, 132);
  const tier = (cy, w, wallH, roofH) => {
    const x = 60 - w / 2;
    // tường ngắn có bóng mái đổ xuống
    R(g, '#f1e3c6', x + 8, cy, w - 16, wallH);
    R(g, '#c8402f', x + 8, cy, 3, wallH); R(g, '#c8402f', x + w - 11, cy, 3, wallH);
    R(g, '#6b4a2e', 60 - 5, cy + 2, 10, wallH - 2); R(g, '#ffe9a0', 60 - 3, cy + 4, 6, Math.max(4, wallH - 5));
    R(g, 'rgba(20,25,22,.28)', x + 8, cy, w - 16, 3);
    // mái ngói xòe rộng nhìn rõ độ dốc từ cao xuống
    for (let y = 0; y < roofH; y++) {
      const t = y / roofH;
      const rw = Math.round((w - 10) + 28 * t);
      const rx = Math.round(60 - rw / 2);
      R(g, y >= roofH - 2 ? '#254d4c' : '#3f7a78', rx, cy - roofH + y, rw, 1);
      if (y % 4 === 0) R(g, '#2f5f5e', rx, cy - roofH + y, rw, 1);
      else if (y % 4 === 1) for (let tx = rx + 3; tx < rx + rw - 4; tx += 6) R(g, '#eef6f528', tx, cy - roofH + y, 4, 1);
      if (y === 0) R(g, '#f4f8ff', rx + 4, cy - roofH, rw - 8, 2);
    }
    // đầu đao cong hai bên mái
    R(g, '#3f7a78', x - 11, cy - 4, 5, 3); R(g, '#3f7a78', x + w + 6, cy - 4, 5, 3);
    R(g, '#254d4c', x - 10, cy - 1, w + 20, 2);
  };
  E_(g, 60, 128, 44, 6, 'rgba(25,35,30,.24)');
  R(g, '#9aa3ad', 18, 120, 84, 10); R(g, '#c6d0dc', 18, 118, 84, 3);
  tier(104, 72, 14, 18);
  tier(76, 58, 12, 16);
  tier(50, 44, 10, 15);
  R(g, '#d8b24a', 59, 6, 2, 30); R(g, '#d8b24a', 55, 13, 10, 2); R(g, '#d8b24a', 56, 19, 8, 2);
  return c;
}
function bench() { const [c, g] = mk(26, 14); R(g, WOOD, 0, 2, 26, 4); R(g, WOOD_D, 1, 6, 3, 8); R(g, WOOD_D, 22, 6, 3, 8); R(g, '#c58a52', 0, 2, 26, 1); return c; }

export function buildJapan() {
  const [bg, g] = mk(JW, JH);
  if (japanBgImg) {
    g.drawImage(japanBgImg, 0, 0, JW, JH);
  } else {
    sky(g); grass(g); paths(g); pond(g);
    drawRail(g, JW, JRAIL);
  }
  drawPlatform(g, JSTATION.x, JRAIL);
  const props = [], solids = [];
  const add = (img, fx, fy, tex, label, labelDy) => props.push({ img, tex, label, labelDy, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy });
  const solid = (x, y, w, h) => solids.push({ x, y, w, h });
  const tree = sakura();
  for (const [x, y] of [[52, 218], [220, 215], [492, 224], [560, 228], [662, 226], [268, 344], [668, 334]]) {
    add(tree, x, y, 'tree_sakura'); solid(x - 6, y - 8, 12, 8);
  }
  add(pagoda(), 352, 238, 'jp_pagoda'); solid(316, 218, 72, 20);
  const gate = torii(); add(gate, 352, 346, 'jp_torii'); solid(352 - 34, 338, 8, 8); solid(352 + 26, 338, 8, 8);
  const lan = lantern();
  for (const [x, y] of [[318, 294], [386, 294], [318, 350], [386, 350]]) { add(lan, x, y, 'jp_lantern'); solid(x - 4, y - 5, 8, 5); }
  const fashionShop = jpShop({ w: 92, roofC: '#4a5a8a', roofD: '#323f66', wallC: '#f7eee0', norenC: '#e8789a', label: 'THỜI TRANG', kind: 'fashion' });
  add(fashionShop, 478, 352, 'jp_fashion'); solid(438, 326, 80, 26);
  const ramenShop = jpShop({ w: 92, roofC: '#2f4660', roofD: '#1f3042', wallC: '#8a5a35', trimC: '#3d2517', norenC: '#b8323e', label: 'RAMEN', kind: 'ramen' });
  add(ramenShop, 602, 352, 'jp_ramen'); solid(562, 326, 80, 26);
  const teaShop = jpShop({ w: 82, roofC: '#3f6e52', roofD: '#2a4d38', wallC: '#f0e6ce', norenC: '#4e8a5a', label: 'TRÀ ĐẠO', kind: 'tea' });
  add(teaShop, 140, 224, 'jp_tea'); solid(104, 200, 72, 24);
  add(vending(), 540, 352, 'jp_vending'); solid(531, 340, 18, 12);
  const sl = streetLamp();
  for (const [x, y] of [[86, 354], [282, 354], [418, 354], [526, 396], [240, 396]]) { add(sl, x, y, 'jp_lamp'); solid(x - 3, y - 5, 6, 5); }
  const bn = bench();
  add(bn, 228, 348, 'jp_bench'); solid(215, 342, 26, 6);
  add(bn, 470, 398, 'jp_bench'); solid(457, 392, 26, 6);
  const dummy = { width: 1, height: 1 };
  for (const [x, y] of [[518, 356], [648, 356], [564, 396]]) { add(dummy, x, y, 'jp_bicycle'); solid(x - 10, y - 6, 20, 6); }
  for (const [x, y] of [[552, 354], [436, 396]]) { add(dummy, x, y, 'prop_trash_bin'); solid(x - 5, y - 6, 10, 6); }
  solid(72, 270, 136, 22); solid(72, 316, 136, 22);
  const { img, lanterns } = stationImg('GA PHU SI'); add(img, JSTATION.x, JRAIL - 30, 'jp_station', 'GA PHU SI', 43);
  solid(JSTATION.x - img.width / 2 + 8, JRAIL - 36, 8, 6); solid(JSTATION.x + img.width / 2 - 16, JRAIL - 36, 8, 6);
  props.sort((a, b) => a.sy - b.sy);
  const seats = [
    { x: 96, y: 248, model: 0, hat: false, n: 1 },
    { x: 425, y: 376, model: 1, hat: true, n: 2 },
    { x: 565, y: 376, model: 2, hat: false, n: 3 },
    { x: 292, y: 376, model: 1, hat: true, n: 4 },
  ];
  // NPC phố Nhật: đứng chào trước cửa hàng, dạo bộ trên vỉa hè/phố đá, ngắm hoa và đợi tàu
  const npcs = [
    { x: 454, y: 358, outfit: 'sakura', action: 'wave', line: 'Mời ghé tiệm thời trang Kyoto! Bấm E trước cửa để thử đồ nhé.' },
    { x: 580, y: 358, sprite: 'barista', action: 'brew', line: 'Ramen miso nóng hổi vừa ra lò, ăn xong đi dạo ngắm hoa là hết sảy!' },
    { x: 162, y: 234, outfit: 'matcha', action: 'sip', line: 'Ngồi đây nhâm nhi trà đạo ngắm cá koi bơi lội yên bình thật đấy.' },
    { x: 326, y: 326, sprite: 'guy', tint: 0xdbe6ff, action: 'wave', line: 'Đứng trước cổng torii nhìn thẳng lên chùa ba tầng và núi Phú Sĩ đẹp mê luôn!' },
    { x: 556, y: 412, outfit: 'indigo', action: 'music', line: 'Chuyến tàu về trại Chẻo sắp vào ga rồi, đi nhớ kiểm tra đồ nhé!' },
    { x: 120, y: 360, sprite: 'guy', action: 'walk', path: [[96, 360], [312, 360]], speed: 15, line: 'Mùa anh đào năm nay nở rộ khắp cả phố luôn!' },
    { x: 642, y: 386, sprite: 'glasses', action: 'walk', path: [[642, 386], [390, 386]], speed: 13, line: 'Mình vừa mua được bộ yukata mới ở tiệm ngay kia, xinh lắm.' },
    { x: 248, y: 388, outfit: 'sunny', action: 'walk', path: [[248, 388], [94, 388]], speed: 14, line: 'Gió thổi nhẹ cánh hoa rơi xuống đường lát đá thích ghê!' },
    { name: 'Miko Haruka', sprite: 'miko', x: 268, y: 312, action: 'wave', lines: ['Chào mừng đến đền Phú Sĩ dưới tán anh đào!', 'Chúc bạn một chuyến du xuân thật bình an.'] },
  ];
  // nguồn sáng chung (đèn đá, đèn phố, đèn lồng & cửa sổ cửa hàng, máy bán nước, ga Phú Sĩ)
  const glows = [];
  for (const [x, y] of [[318, 294], [386, 294], [318, 350], [386, 350]]) glows.push({ x, y: y - 20, r: 28, c: 0 });
  for (const [x, y] of [[86, 354], [282, 354], [418, 354], [526, 396], [240, 396]]) glows.push({ x: x + 3, y: y - 31, r: 36, c: 1 });
  // đèn lồng đỏ & ô kính ấm ở 3 cửa hàng
  glows.push({ x: 442, y: 313, r: 24, c: 2 }, { x: 460, y: 332, r: 32, c: 0 }); // THỜI TRANG
  glows.push({ x: 566, y: 313, r: 24, c: 2 }, { x: 638, y: 313, r: 24, c: 2 }, { x: 602, y: 332, r: 34, c: 0 }); // RAMEN
  glows.push({ x: 109, y: 185, r: 22, c: 2 }, { x: 140, y: 204, r: 28, c: 0 }); // TRÀ ĐẠO
  // máy bán nước tự động & đèn lồng ga Phú Sĩ
  glows.push({ x: 540, y: 334, r: 26, c: 1 });
  for (const lx of lanterns) glows.push({ x: JSTATION.x + lx, y: JRAIL - 30 - img.height + 30, r: 24, c: 2 });
  const lighting = { mode: 'outdoor', glowMax: 0.72, glowOffset: 0.08, dayTint: [255, 248, 250] };
  const weather = { type: 'four_seasons', initial: 'spring_calm', autoCycle: true };
  return { bg, props, solids, glows, lighting, weather, seats, npcs };
}
