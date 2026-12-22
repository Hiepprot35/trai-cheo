// màn Hàn Quốc (Seoul): bố cục riêng — ga Seoul ở giữa, phố Myeongdong phía trên, Hanok bên tây bắc, tháp Namsan bên đông
import { stationImg, drawRail, drawPlatform } from './station.js';
export const KW = 44 * 16, KH = 28 * 16, KHZ = 150, KRAIL = 428;
let koreaBgImg = null;
export const setKoreaBg = img => { koreaBgImg = img; };
export const KSTATION = { x: 352, y: KRAIL - 14 };
export const KSHOPS = [
  { id: 'fashion', x: 508, y: 262, label: 'Tiệm thời trang Hanbok (E)' },
  { id: 'food', x: 618, y: 262, label: 'Quán Tteokbokki (E)' },
  { id: 'tea', x: 148, y: 364, label: 'Quán Bingsu & Trà (E)' },
];

const INK = '#2b2320', WOOD = '#8a5a35', WOOD_D = '#5a3a22';
const GINKGO = ['#fff4b8', '#f9d85c', '#e8b630', '#c9911a', '#8f6210'];

function namsan(g) {
  E_(g, 558, KHZ + 10, 175, 42, '#627a91');
  E_(g, 558, KHZ + 12, 160, 32, '#738da3');
  const cx = 558, top = 16;
  R(g, '#c5cfdb', cx - 3, 46, 6, KHZ - 66);
  R(g, '#e6edf5', cx - 2, 46, 2, KHZ - 66);
  R(g, '#526275', cx - 10, 44, 20, 14);
  R(g, '#d84a64', cx - 10, 42, 20, 3);
  R(g, '#ffe6b0', cx - 8, 48, 16, 4);
  R(g, '#c5cfdb', cx - 2, top, 4, 28);
  R(g, '#e8eef5', cx - 1, top - 8, 2, 10);
  E_(g, cx, top - 8, 2, 2, '#ff6b81');
}

function sky(g) {
  const gr = g.createLinearGradient(0, 0, 0, KHZ + 10);
  gr.addColorStop(0, '#78aad6');
  gr.addColorStop(1, '#e6ddf5');
  g.fillStyle = gr; g.fillRect(0, 0, KW, KHZ + 10);
  for (const [x, y, rx] of [[104, 46, 38], [260, 32, 30], [450, 50, 36], [656, 26, 28]]) {
    E_(g, x, y, rx, 9, '#ffffffcc'); E_(g, x + rx * 0.4, y - 5, rx * 0.55, 6, '#ffffffcc');
  }
  for (let x = 16; x < 430; x += 30) {
    const h = 22 + ((x * 17) % 30);
    R(g, '#7c8ca8', x, KHZ - h, 24, h + 6);
    for (let wy = KHZ - h + 5; wy < KHZ; wy += 6) {
      for (let wx = x + 3; wx < x + 20; wx += 6) R(g, '#d8e8ffaa', wx, wy, 3, 3);
    }
  }
  namsan(g);
}

function ground(g) {
  for (let ty = Math.floor(KHZ / 16); ty < KH / 16; ty++) {
    for (let tx = 0; tx < KW / 16; tx++) {
      R(g, (tx + ty) % 2 ? '#98c28c' : '#8fba84', tx * 16, ty * 16, 16, 16);
    }
  }
  // sân đá Hanok góc tây bắc
  R(g, '#d2c7b0', 78, 224, 144, 62);
  // trục đường đá thẳng đứng dẫn từ phố Myeongdong xuống ga Seoul ở giữa
  R(g, '#d2c7b0', 322, 274, 60, 128);
  // phố Myeongdong chuyển lên TẦNG TRÊN (sy = 278)
  const sy = 278, sh = 38;
  R(g, '#6a7280', 22, sy - 2, 650, sh + 4);
  R(g, '#e0dcd2', 24, sy, 646, 8);
  R(g, '#e0dcd2', 24, sy + sh - 8, 646, 8);
  for (let x = 24; x < 670; x += 14) { R(g, '#bcb7ad', x, sy, 1, 8); R(g, '#bcb7ad', x, sy + sh - 8, 1, 8); }
  R(g, '#5e6672', 24, sy + 8, 646, sh - 16);
  for (let x = 38; x < 658; x += 26) R(g, '#f0f2f5', x, sy + 18, 12, 2);
  for (let y = sy + 9; y < sy + sh - 9; y += 5) R(g, '#f0f2f5', 340, y, 24, 3);
  // lối đi vào quán Bingsu góc tây nam
  R(g, '#d2c7b0', 124, 314, 50, 56);
}

// nhà Hanok góc nhìn 3/4 từ trên xuống: mái ngói giwa rộng dốc sâu, đầu đao cong, tường cửa giấy thu gọn
function hanok() {
  const [c, g] = mk(124, 88);
  // bóng đổ bám đất
  R(g, 'rgba(26,32,32,.26)', 6, 82, 112, 5);
  // nền đá cao
  R(g, '#8a929e', 14, 73, 96, 10); R(g, '#c2cad6', 14, 71, 96, 3);
  // tường ngắn có cột đỏ & cửa giấy hanji thu gọn
  R(g, '#ede2cc', 20, 48, 84, 24);
  R(g, '#b83c32', 20, 48, 5, 24); R(g, '#b83c32', 99, 48, 5, 24);
  R(g, '#b83c32', 44, 48, 4, 24); R(g, '#b83c32', 76, 48, 4, 24);
  R(g, '#ffe9b0', 50, 52, 24, 18);
  for (let x = 56; x < 72; x += 6) R(g, WOOD_D, x, 52, 1, 18);
  R(g, WOOD_D, 50, 61, 24, 1);
  R(g, 'rgba(22,20,20,.26)', 20, 48, 84, 4);
  // dải họa tiết dancheong dưới mép hiên
  for (let x = 16; x < 108; x += 8) R(g, (x / 8) % 2 ? '#2e8a72' : '#d84a4a', x, 46, 6, 3);
  // mái ngói giwa xòe rộng nhìn rõ mặt trên từ cao xuống
  const rTop = 8, rBot = 46, rH = rBot - rTop;
  for (let y = rTop; y < rBot; y++) {
    const t = (y - rTop) / rH;
    const inset = Math.round(16 * (1 - t) * (1 - t * 0.25));
    const rowW = 124 - inset * 2;
    R(g, y >= rBot - 4 ? '#283240' : '#3d4b60', inset, y, rowW, 1);
    if ((y - rTop) % 5 === 0) R(g, '#2d3748', inset, y, rowW, 1);
    else if ((y - rTop) % 5 === 1) {
      for (let x = inset + 3; x < inset + rowW - 4; x += 6) R(g, '#5a6d87', x, y, 3, 2);
    }
    R(g, INK, inset, y, 1, 1);
    R(g, INK, inset + rowW - 1, y, 1, 1);
  }
  // nóc mái (yongmaru) & đầu đao cong hai bên
  R(g, '#283240', 15, rTop - 1, 94, 4);
  R(g, '#e8eef5', 18, rTop - 2, 88, 2);
  R(g, '#394659', 1, rBot - 7, 7, 4); R(g, '#394659', 116, rBot - 7, 7, 4);
  R(g, '#232c38', 2, rBot - 2, 120, 3);
  return c;
}

function ginkgoTree() {
  const [c, g] = mk(76, 94);
  E_(g, 38, 88, 18, 4, 'rgba(45,55,40,.22)');
  R(g, WOOD_D, 35, 56, 6, 32); R(g, WOOD, 36, 58, 2, 28);
  const cs = [[38, 34, 22, 16], [22, 46, 14, 12], [54, 46, 14, 12], [38, 20, 15, 11]];
  for (const [x, y, rx, ry] of cs) E_(g, x, y + 2, rx + 1, ry + 1, GINKGO[4]);
  for (const [x, y, rx, ry] of cs) E_(g, x, y, rx, ry, GINKGO[3]);
  for (const [x, y, rx, ry] of cs) E_(g, x - 1, y - 2, rx - 2, ry - 2, GINKGO[2]);
  for (const [x, y, rx, ry] of cs) E_(g, x - 2, y - 4, Math.max(4, rx - 5), Math.max(3, ry - 5), GINKGO[1]);
  for (let i = 0; i < 36; i++) {
    const cl = cs[i % cs.length];
    const ox = ((i * 19) % 15) - 7, oy = ((i * 13) % 9) - 4;
    R(g, i % 3 === 0 ? GINKGO[0] : GINKGO[2], cl[0] + ox, cl[1] + oy, 2, 1);
  }
  return c;
}

function seoulLamp() {
  const [c, g] = mk(14, 44);
  R(g, '#2e3642', 6, 6, 2, 36); R(g, '#4a5464', 5, 38, 4, 5);
  R(g, '#2e3642', 3, 6, 10, 2);
  R(g, '#fff6d6', 8, 8, 5, 6); R(g, '#2e3642', 7, 7, 7, 1); R(g, '#2e3642', 7, 14, 7, 1);
  return c;
}

// cửa hàng phố Seoul góc nhìn 3/4 từ trên xuống: mái ngói tối dốc rộng, mặt tiền thấp gọn
function krShop({ w = 94, signC = '#d84a64', label = 'SEOUL', kind = 'fashion' }) {
  const h = 68, [c, g] = mk(w, h);
  R(g, 'rgba(25,30,38,.28)', 3, h - 5, w - 6, 5);
  // mặt tiền thấp gọn
  R(g, '#f2ede2', 6, 30, w - 12, h - 33);
  R(g, '#cfc8bc', 6, 30, w - 12, 3);
  R(g, 'rgba(24,22,26,.24)', 6, 30, w - 12, 4);
  // mái ngói xám xanh hình thang nhìn từ cao xuống
  const rTop = 4, rBot = 30, rH = rBot - rTop;
  for (let y = rTop; y < rBot; y++) {
    const t = (y - rTop) / rH;
    const inset = Math.round(10 * (1 - t));
    const rowW = w - inset * 2;
    R(g, y >= rBot - 3 ? '#2b3646' : '#3d4c62', inset, y, rowW, 1);
    if ((y - rTop) % 5 === 0) R(g, '#2d3748', inset, y, rowW, 1);
    else if ((y - rTop) % 5 === 1) {
      const off = (((y - rTop) / 5) | 0) % 2 ? 3 : 0;
      for (let x = inset + 2 + off; x < inset + rowW - 3; x += 6) R(g, '#5b6d88', x, y, 4, 2);
    }
    R(g, INK, inset, y, 1, 1);
    R(g, INK, inset + rowW - 1, y, 1, 1);
  }
  R(g, '#dce6f2', 12, rTop - 2, w - 24, 2);
  R(g, '#283240', 0, rBot - 1, w, 4);
  R(g, INK, 0, rBot + 2, w, 1);
  // cửa kính trưng bày thu gọn theo phối cảnh
  R(g, '#394659', 10, 44, 26, 15); R(g, '#fff0c4', 12, 46, 22, 11);
  if (kind === 'fashion') {
    R(g, '#96c8e8', 15, 48, 6, 7); R(g, '#f29ab5', 25, 48, 6, 7);
  } else if (kind === 'food') {
    R(g, '#d83842', 15, 51, 8, 5); R(g, '#ffe69a', 25, 50, 5, 6);
  } else {
    R(g, '#7cc48c', 16, 50, 6, 5); R(g, '#fff', 24, 51, 5, 4);
  }
  const dx = w - 38;
  R(g, '#394659', dx - 1, 42, 26, h - 45); R(g, '#ffe8b8', dx + 1, 44, 22, h - 49);
  R(g, '#394659', dx + 11, 44, 2, h - 49);
  // biển hiệu gắn ngay dưới mép mái
  const txt = pixText(label, '#ffffff', 7, true);
  const sw = Math.min(w - 14, txt.width + 10), sx = Math.round((w - sw) / 2);
  R(g, INK, sx - 1, 26, sw + 2, 11);
  R(g, signC, sx, 27, sw, 9);
  g.drawImage(txt, Math.round((w - txt.width) / 2), 28);
  return c;
}

function bench() { const [c, g] = mk(28, 14); R(g, WOOD, 0, 2, 28, 4); R(g, WOOD_D, 1, 6, 3, 8); R(g, WOOD_D, 24, 6, 3, 8); R(g, '#c58a52', 0, 2, 28, 1); return c; }

export function buildKorea() {
  const [bg, g] = mk(KW, KH);
  if (koreaBgImg) {
    g.drawImage(koreaBgImg, 0, 0, KW, KH);
  } else {
    sky(g); ground(g);
    drawRail(g, KW, KRAIL);
  }
  drawPlatform(g, KSTATION.x, KRAIL);

  const props = [], solids = [];
  const add = (img, fx, fy, tex, label, labelDy) => props.push({ img, tex, label, labelDy, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy });
  const solid = (x, y, w, h) => solids.push({ x, y, w, h });

  const tree = ginkgoTree();
  for (const [x, y] of [[196, 216], [268, 232], [434, 232], [292, 356], [412, 356], [520, 362], [634, 362], [48, 378]]) {
    add(tree, x, y, 'tree_ginkgo'); solid(x - 5, y - 7, 10, 7);
  }
  add(hanok(), 76, 238, 'kr_hanok'); solid(26, 216, 100, 22);
  add(krShop({ w: 94, signC: '#d85c8c', label: 'HANBOK', kind: 'fashion' }), 508, 260, 'kr_fashion'); solid(467, 234, 82, 26);
  add(krShop({ w: 94, signC: '#d84a32', label: 'TTEOKBOKKI', kind: 'food' }), 618, 260, 'kr_food'); solid(577, 234, 82, 26);
  add(krShop({ w: 86, signC: '#3f7a68', label: 'BINGSU', kind: 'tea' }), 148, 362, 'kr_tea'); solid(111, 338, 74, 24);

  const sl = seoulLamp();
  for (const [x, y] of [[248, 280], [436, 280], [312, 354], [392, 354], [556, 322]]) { add(sl, x, y, 'kr_lamp'); solid(x - 3, y - 5, 6, 5); }
  const bn = bench();
  add(bn, 248, 368, 'kr_bench'); solid(234, 362, 28, 6);
  add(bn, 474, 368, 'kr_bench'); solid(460, 362, 28, 6);
  const dummy = { width: 1, height: 1 };
  for (const [x, y] of [[568, 268], [196, 368]]) { add(dummy, x, y, 'kr_menu_board'); solid(x - 8, y - 6, 16, 6); }
  for (const [x, y] of [[452, 268], [282, 364]]) { add(dummy, x, y, 'prop_trash_bin'); solid(x - 5, y - 6, 10, 6); }

  const { img, lanterns } = stationImg('GA SEOUL'); add(img, KSTATION.x, KRAIL - 30, 'kr_station', 'GA SEOUL', 41);
  solid(KSTATION.x - img.width / 2 + 8, KRAIL - 36, 8, 6); solid(KSTATION.x + img.width / 2 - 16, KRAIL - 36, 8, 6);
  props.sort((a, b) => a.sy - b.sy);

  const seats = [
    { x: 102, y: 382, model: 0, hat: false, n: 1 },
    { x: 462, y: 294, model: 1, hat: true, n: 2 },
    { x: 576, y: 294, model: 2, hat: false, n: 3 },
  ];
  const npcs = [
    { x: 486, y: 270, outfit: 'sakura', action: 'wave', line: 'Annyeong! Vào tiệm Hanbok bấm E để đổi đồ nhé.' },
    { x: 596, y: 270, sprite: 'barista', action: 'brew', line: 'Tteokbokki cay ngọt nóng hổi ăn trời lạnh Seoul là số một!' },
    { x: 196, y: 372, outfit: 'matcha', action: 'sip', line: 'Bingsu mát lạnh kèm trà mật ong ấm, thử đi bạn ơi.' },
    { x: 96, y: 262, sprite: 'blondGuy', action: 'wave', line: 'Mình từ châu Âu bay sang thăm nhà Hanok với tháp Namsan nè!' },
    { x: 320, y: 296, sprite: 'blonde', action: 'walk', path: [[98, 296], [420, 296]], speed: 15, line: 'Hàng cây ngân hạnh mùa thu Seoul vàng rực thích ghê!' },
    { x: 560, y: 342, sprite: 'glasses', action: 'walk', path: [[432, 342], [634, 342]], speed: 13, line: 'Tuyết đầu mùa rơi ở Myeongdong đẹp như phim luôn.' },
    { name: 'Minji', sprite: 'student', x: 356, y: 332, action: 'wave', lines: ['Annyeong! Dạo phố Seoul mùa lá ngân hạnh thích quá!', 'Tớ vừa mua bingsu xoài mát lạnh luôn nè.'] },
  ];

  const glows = [];
  for (const [x, y] of [[248, 280], [436, 280], [312, 354], [392, 354], [556, 322]]) glows.push({ x: x + 3, y: y - 34, r: 36, c: 1 });
  glows.push({ x: 76, y: 214, r: 38, c: 0 }, { x: 508, y: 240, r: 34, c: 0 }, { x: 618, y: 240, r: 34, c: 0 }, { x: 148, y: 342, r: 30, c: 0 });
  glows.push({ x: 558, y: 48, r: 32, c: 2 }, { x: 558, y: 12, r: 18, c: 2 });
  for (const lx of lanterns) glows.push({ x: KSTATION.x + lx, y: KRAIL - 30 - img.height + 30, r: 24, c: 2 });

  const lighting = { mode: 'outdoor', glowMax: 0.78, glowOffset: 0.1, dayTint: [248, 246, 255] };
  const weather = { type: 'four_seasons', initial: 'winter_light', autoCycle: true };
  return { bg, props, solids, glows, lighting, weather, seats, npcs };
}
