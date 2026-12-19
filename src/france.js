// màn Pháp (Paris): bố cục riêng — quảng trường đài phun nước trung tâm, Tháp Eiffel, sông Seine phía đông, ga tàu phía tây và dàn NPC kiểu Tây/tóc vàng
import { stationImg, drawRail, drawPlatform } from './station.js';
export const FW = 44 * 16, FH = 28 * 16, FHZ = 150, FRAIL = 428;
export const FSTATION = { x: 122, y: FRAIL - 14 };
export const FSHOPS = [
  { id: 'fashion', x: 132, y: 266, label: 'Tiệm thời trang Paris (E)' },
  { id: 'bakery', x: 248, y: 228, label: 'Tiệm bánh Boulangerie (E)' },
  { id: 'cafe', x: 562, y: 342, label: 'Café de Paris (E)' },
];

const INK = '#2b2320', WOOD = '#8a5a35', WOOD_D = '#5a3a22';
const GOLD = ['#ffe8a3', '#f4c563', '#d89b3c', '#b37528', '#7c4c18'];

function eiffel(g) {
  const cx = 352, base = FHZ + 4;
  R(g, '#4f4654', cx - 34, base - 26, 68, 26);
  R(g, '#39323d', cx - 30, base - 22, 60, 22);
  E_(g, cx, base + 2, 18, 16, '#f6dfb8');
  R(g, '#f6dfb8', cx - 18, base - 1, 36, 4);
  for (let y = base - 26; y >= 22; y--) {
    const t = (base - 26 - y) / (base - 48);
    const hw = Math.max(2, Math.round(28 * Math.pow(1 - t, 1.35) + 2));
    R(g, t > 0.55 ? '#665b6e' : '#564c5e', cx - hw, y, hw * 2, 1);
    if (y % 7 === 0) R(g, '#3c3442', cx - hw - 1, y, hw * 2 + 2, 1);
  }
  R(g, '#3c3442', cx - 22, base - 32, 44, 5);
  R(g, '#7c6e85', cx - 20, base - 31, 40, 2);
  R(g, '#3c3442', cx - 12, base - 72, 24, 4);
  R(g, '#7c6e85', cx - 10, base - 71, 20, 2);
  R(g, '#3c3442', cx - 1, 10, 2, 14);
  E_(g, cx, 10, 2, 2, '#ffe98a');
  for (const [dx, dy] of [[-12, -44], [10, -40], [-6, -64], [5, -60], [-3, -92], [3, -84], [0, -108]]) {
    R(g, '#ffe99a', cx + dx, base + dy, 2, 2);
  }
}

function sky(g) {
  const gr = g.createLinearGradient(0, 0, 0, FHZ + 10);
  gr.addColorStop(0, '#6a9ad4');
  gr.addColorStop(0.58, '#e8b9a6');
  gr.addColorStop(1, '#fbe6c8');
  g.fillStyle = gr; g.fillRect(0, 0, FW, FHZ + 10);
  for (const [x, y, rx] of [[96, 48, 42], [238, 32, 34], [568, 52, 46], [652, 28, 28]]) {
    E_(g, x, y, rx, 9, '#fff5e6cc');
    E_(g, x + rx * 0.35, y - 5, rx * 0.55, 7, '#fff5e6cc');
  }
  for (let x = 0; x < FW; x += 28) {
    const h = 18 + ((x * 13) % 18);
    R(g, '#7e7385', x, FHZ - h, 26, h + 6);
    R(g, '#52495a', x - 1, FHZ - h - 4, 28, 5);
    for (let wx = x + 4; wx < x + 22; wx += 7) R(g, '#ffe4a8aa', wx, FHZ - h + 6, 3, 4);
  }
  eiffel(g);
  const hz = g.createLinearGradient(0, FHZ - 20, 0, FHZ + 10);
  hz.addColorStop(0, 'rgba(251,230,200,0)');
  hz.addColorStop(1, 'rgba(251,230,200,.82)');
  g.fillStyle = hz; g.fillRect(0, FHZ - 20, FW, 30);
}

function ground(g) {
  for (let ty = Math.floor(FHZ / 16); ty < FH / 16; ty++) {
    for (let tx = 0; tx < FW / 16; tx++) {
      R(g, (tx + ty) % 2 ? '#cbc2ae' : '#c0b7a2', tx * 16, ty * 16, 16, 16);
    }
  }
  // thảm cỏ Champ de Mars chạy ngang phía bắc
  R(g, '#88b36d', 0, FHZ, FW, 82);
  let s = 37; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 160; i++) {
    const x = rnd() * FW | 0, y = FHZ + 6 + rnd() * 72 | 0;
    R(g, ['#a0c982', '#f7e27a', '#f2b86c', '#749e5c'][i % 4], x, y, 2, 1);
  }
  // quảng trường tròn trung tâm lát đá cuội kiểu Paris
  E_(g, 352, 276, 94, 62, '#a39a86');
  E_(g, 352, 276, 88, 56, '#d9d0bd');
  E_(g, 352, 276, 62, 40, '#c8bfa9');
  // trục đường đá nối thẳng từ đài phun nước xuống đại lộ
  R(g, '#d8cbb2', 328, 150, 48, 224);
  // đại lộ đá cuội ở tầng thấp hơn (sy = 358) nối ga phía tây sang café bờ sông
  const sy = 358, sh = 38;
  R(g, '#6a6870', 22, sy - 2, 650, sh + 4);
  R(g, '#dcd3c2', 24, sy, 646, 8);
  R(g, '#dcd3c2', 24, sy + sh - 8, 646, 8);
  R(g, '#5d616b', 24, sy + 8, 646, sh - 16);
  for (let y = sy + 9; y < sy + sh - 9; y += 4) {
    for (let x = 26 + ((y % 8 === 2) ? 4 : 0); x < 668; x += 8) {
      R(g, (x + y) % 3 ? '#666b75' : '#535760', x, y, 6, 3);
    }
  }
  for (let x = 40; x < 650; x += 28) R(g, '#e6e8ed', x, sy + 18, 14, 2);
  // lối đi vào ga Paris phía tây
  R(g, '#d8cbb2', 104, sy + sh - 2, 36, 16);
  // lối đá sang Mode Paris & Boulangerie
  R(g, '#d8cbb2', 118, 266, 28, 94);
  R(g, '#d8cbb2', 220, 228, 108, 24);
}

function seineEast(g) {
  // sông Seine uốn ở bờ ĐÔNG (khác hẳn hồ bên trái của Nhật)
  E_(g, 636, 276, 82, 86, '#a6b1be');
  E_(g, 636, 276, 76, 80, '#4682a8');
  E_(g, 636, 276, 66, 70, '#5f9ec2');
  for (const [x, y, r] of [[612, 242, 10], [648, 288, 12], [620, 326, 8]]) {
    g.strokeStyle = '#ffffff55'; g.beginPath(); g.ellipse(x, y, r, r / 2, 0, 0, 7); g.stroke();
  }
  // cầu đá nhỏ bắc sang bờ sông phía đông
  for (let x = 562; x <= 684; x += 4) {
    const o = -Math.round(6 * Math.sin((x - 562) / 122 * Math.PI));
    R(g, '#8d8476', x, 274 + o, 4, 6);
    R(g, '#ded6c6', x, 271 + o, 4, 4);
    R(g, '#f2ead8', x, 264 + o, 4, 2);
  }
}

function fountain() {
  const [c, g] = mk(64, 52);
  E_(g, 32, 34, 28, 14, '#7c7872');
  E_(g, 32, 32, 26, 12, '#dcd6c8');
  E_(g, 32, 32, 21, 9, '#4c96bd');
  E_(g, 32, 32, 16, 6, '#7bc4e6');
  R(g, '#cfc8b8', 29, 14, 6, 18);
  E_(g, 32, 14, 10, 4, '#ede6d8');
  E_(g, 32, 14, 7, 2, '#7bc4e6');
  R(g, '#e6f7ff', 31, 4, 2, 10);
  R(g, '#ffffff', 26, 8, 2, 8); R(g, '#ffffff', 36, 8, 2, 8);
  R(g, '#b8e8ff', 22, 16, 2, 12); R(g, '#b8e8ff', 40, 16, 2, 12);
  return c;
}

function autumnTree() {
  const [c, g] = mk(72, 92);
  E_(g, 36, 86, 18, 4, 'rgba(40,45,35,.22)');
  R(g, WOOD_D, 33, 56, 6, 30); R(g, WOOD, 34, 58, 2, 26);
  const cs = [[36, 34, 20, 16], [20, 44, 14, 12], [52, 44, 14, 12], [36, 20, 14, 10]];
  for (const [x, y, rx, ry] of cs) E_(g, x, y + 2, rx + 1, ry + 1, GOLD[4]);
  for (const [x, y, rx, ry] of cs) E_(g, x, y, rx, ry, GOLD[3]);
  for (const [x, y, rx, ry] of cs) E_(g, x - 1, y - 2, rx - 2, ry - 2, GOLD[2]);
  for (const [x, y, rx, ry] of cs) E_(g, x - 2, y - 4, Math.max(4, rx - 5), Math.max(3, ry - 5), GOLD[1]);
  for (let i = 0; i < 36; i++) {
    const cl = cs[i % cs.length];
    const ox = ((i * 17) % 15) - 7, oy = ((i * 11) % 9) - 4;
    R(g, i % 3 === 0 ? GOLD[0] : GOLD[2], cl[0] + ox, cl[1] + oy, i % 4 === 0 ? 2 : 1, 1);
  }
  return c;
}

function parisLamp() {
  const [c, g] = mk(14, 46);
  R(g, '#283038', 6, 8, 2, 36); R(g, '#3d4752', 4, 40, 6, 4);
  R(g, '#283038', 3, 7, 8, 2);
  E_(g, 7, 5, 4, 4, '#fff2b8'); R(g, '#d8b24a', 4, 1, 6, 1); R(g, '#d8b24a', 4, 8, 6, 1);
  return c;
}

function parisShop({ w = 94, awning = '#b8323e', awning2 = '#f7eee0', label = 'PARIS', kind = 'fashion' }) {
  const h = 72, [c, g] = mk(w, h);
  R(g, 'rgba(30,35,40,.22)', 2, h - 4, w - 4, 4);
  R(g, '#6a6272', 2, 4, w - 4, 16);
  R(g, '#52495a', 0, 16, w, 4);
  for (let x = 8; x < w - 10; x += 14) R(g, '#ffe6b0', x, 8, 6, 7);
  R(g, '#ede2cf', 4, 20, w - 8, h - 22);
  R(g, '#d6c8b0', 4, 20, w - 8, 2);
  for (let x = 4; x < w - 4; x += 6) {
    R(g, ((x - 4) / 6) % 2 ? awning2 : awning, x, 31, 6, 8);
  }
  R(g, INK, 4, 30, w - 8, 1);
  R(g, '#3a3028', 10, 42, 26, 22);
  R(g, '#fff0c4', 12, 44, 22, 18);
  if (kind === 'fashion') {
    R(g, '#c8506e', 15, 48, 6, 10); R(g, '#4a6ea8', 25, 48, 6, 10);
  } else if (kind === 'bakery') {
    R(g, '#d89b3c', 14, 52, 6, 4); R(g, '#b37528', 22, 50, 8, 5);
  } else {
    R(g, '#7a4a2a', 15, 50, 5, 5); R(g, '#fff', 23, 50, 5, 5);
  }
  const dx = w - 38;
  R(g, '#3a3028', dx - 1, 40, 26, h - 41);
  R(g, '#ffe8b8', dx + 1, 42, 22, h - 45);
  R(g, '#5a3a22', dx + 11, 42, 2, h - 45);
  const txt = pixText(label, '#fff6dc', 7, true);
  const sw = Math.min(w - 16, txt.width + 10), sx = Math.round((w - sw) / 2);
  R(g, INK, sx - 1, 19, sw + 2, 11);
  R(g, '#2e384e', sx, 20, sw, 9);
  g.drawImage(txt, Math.round((w - txt.width) / 2), 21);
  return c;
}

function bench() {
  const [c, g] = mk(28, 14);
  R(g, WOOD, 0, 2, 28, 4); R(g, '#283038', 1, 6, 3, 8); R(g, '#283038', 24, 6, 3, 8); R(g, '#c58a52', 0, 2, 28, 1);
  return c;
}

export function buildFrance() {
  const [bg, g] = mk(FW, FH);
  sky(g); ground(g); seineEast(g);
  drawRail(g, FW, FRAIL); drawPlatform(g, FSTATION.x, FRAIL);

  const props = [], solids = [];
  const add = (img, fx, fy) => props.push({ img, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy });
  const solid = (x, y, w, h) => solids.push({ x, y, w, h });

  const tree = autumnTree();
  for (const [x, y] of [[44, 212], [182, 208], [326, 206], [462, 216], [526, 224], [48, 356], [472, 344], [664, 392]]) {
    add(tree, x, y); solid(x - 5, y - 7, 10, 7);
  }
  // đài phun nước ở giữa quảng trường
  add(fountain(), 352, 294); solid(324, 266, 56, 26);

  // bố trí lại hoàn toàn 3 cửa hàng
  add(parisShop({ w: 94, awning: '#36588c', label: 'MODE PARIS', kind: 'fashion' }), 132, 266); solid(87, 226, 90, 40);
  add(parisShop({ w: 94, awning: '#b8323e', label: 'BOULANGERIE', kind: 'bakery' }), 248, 228); solid(203, 188, 90, 40);
  add(parisShop({ w: 88, awning: '#3f6e52', label: 'CAFÉ PARIS', kind: 'cafe' }), 562, 342); solid(520, 304, 84, 38);

  const lamp = parisLamp();
  for (const [x, y] of [[276, 276], [428, 276], [198, 356], [474, 356], [620, 396]]) { add(lamp, x, y); solid(x - 3, y - 5, 6, 5); }
  const bn = bench();
  add(bn, 286, 326); solid(272, 320, 28, 6);
  add(bn, 418, 326); solid(404, 320, 28, 6);
  solid(578, 198, 126, 60); solid(578, 286, 126, 68);

  const { img, lanterns } = stationImg('GA PARIS'); add(img, FSTATION.x, FRAIL - 30);
  solid(FSTATION.x - img.width / 2 + 8, FRAIL - 36, 8, 6); solid(FSTATION.x + img.width / 2 - 16, FRAIL - 36, 8, 6);
  props.sort((a, b) => a.sy - b.sy);

  const seats = [
    { x: 308, y: 314, model: 0, hat: true, n: 1 },
    { x: 516, y: 364, model: 1, hat: false, n: 2 },
    { x: 204, y: 248, model: 2, hat: true, n: 3 },
  ];
  const npcs = [
    { x: 158, y: 274, sprite: 'frenchLady', action: 'wave', line: 'Bonjour! Ghé Mode Paris bấm E để thử đồ mùa thu nhé.' },
    { x: 272, y: 236, sprite: 'artist', action: 'brew', line: 'Croissant bơ nóng hổi vừa ra lò thơm khắp quảng trường!' },
    { x: 536, y: 350, sprite: 'blonde', action: 'sip', line: 'Ngồi uống espresso nhìn sông Seine hoàng hôn đúng là hết ý.' },
    { x: 388, y: 288, sprite: 'blondGuy', action: 'wave', line: 'Đài phun nước trung tâm tối bật đèn đẹp lắm, thử kéo thanh giờ xem!' },
    { x: 224, y: 366, sprite: 'blonde', action: 'walk', path: [[210, 366], [492, 366]], speed: 14, line: 'Đi dạo vòng quanh quảng trường Eiffel nghe lá vàng rơi thích ghê.' },
    { x: 468, y: 256, sprite: 'frenchLady', action: 'walk', path: [[448, 256], [566, 256]], speed: 12, line: 'Đứng trên cầu đá phía đông chụp ảnh hoàng hôn cực đỉnh!' },
    { x: 332, y: 388, sprite: 'blondGuy', action: 'walk', path: [[190, 388], [520, 388]], speed: 16, line: 'Chờ tàu về lại trại Chẻo chơi với mấy bé cún thôi nào.' },
  ];

  const glows = [];
  for (const [x, y] of [[276, 276], [428, 276], [198, 356], [474, 356], [620, 396]]) glows.push({ x, y: y - 40, r: 38, c: 1 });
  glows.push({ x: 352, y: 278, r: 44, c: 1 }, { x: 132, y: 246, r: 34, c: 0 }, { x: 248, y: 208, r: 34, c: 0 }, { x: 562, y: 322, r: 32, c: 0 });
  glows.push({ x: 352, y: 10, r: 22, c: 1 }, { x: 352, y: 84, r: 36, c: 0 }, { x: 352, y: 126, r: 42, c: 0 });
  for (const lx of lanterns) glows.push({ x: FSTATION.x + lx, y: FRAIL - 30 - img.height + 30, r: 24, c: 2 });

  const lighting = { mode: 'outdoor', glowMax: 0.74, glowOffset: 0.08, dayTint: [255, 246, 232] };
  const weather = { type: 'leaves', initial: 'breeze', autoCycle: true };
  return { bg, props, solids, glows, lighting, weather, seats, npcs };
}
