// màn Hàn Quốc (Seoul): bố cục riêng — ga Seoul ở giữa, phố Myeongdong phía trên, Hanok bên tây bắc, tháp Namsan bên đông
import { stationImg, drawRail, drawPlatform } from './station.js';
export const KW = 44 * 16, KH = 28 * 16, KHZ = 150, KRAIL = 428;
export const KSTATION = { x: 352, y: KRAIL - 14 };
export const KSHOPS = [
  { id: 'fashion', x: 508, y: 274, label: 'Tiệm thời trang Hanbok (E)' },
  { id: 'food', x: 618, y: 274, label: 'Quán Tteokbokki (E)' },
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

function hanok() {
  const [c, g] = mk(124, 88);
  R(g, 'rgba(30,35,35,.22)', 6, 82, 112, 5);
  R(g, '#8a929e', 14, 72, 96, 12); R(g, '#b8c0cc', 14, 70, 96, 3);
  R(g, '#ede2cc', 20, 38, 84, 32);
  R(g, '#b83c32', 20, 38, 5, 32); R(g, '#b83c32', 99, 38, 5, 32);
  R(g, '#b83c32', 44, 38, 4, 32); R(g, '#b83c32', 76, 38, 4, 32);
  R(g, '#ffe9b0', 50, 44, 24, 24);
  for (let x = 56; x < 72; x += 6) R(g, WOOD_D, x, 44, 1, 24);
  R(g, WOOD_D, 50, 56, 24, 1);
  R(g, '#394659', 8, 22, 108, 18);
  R(g, '#283240', 4, 34, 116, 6);
  R(g, '#4f6078', 18, 14, 88, 10);
  R(g, '#394659', 2, 20, 8, 5); R(g, '#394659', 114, 20, 8, 5);
  R(g, '#e8eef5', 18, 12, 88, 3);
  for (let x = 16; x < 108; x += 8) R(g, (x / 8) % 2 ? '#2e8a72' : '#d84a4a', x, 38, 6, 3);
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

function krShop({ w = 94, signC = '#d84a64', label = 'SEOUL', kind = 'fashion' }) {
  const h = 68, [c, g] = mk(w, h);
  R(g, 'rgba(25,30,38,.22)', 2, h - 4, w - 4, 4);
  R(g, '#394659', 4, 8, w - 8, 16);
  R(g, '#f2ede2', 4, 22, w - 8, h - 24);
  R(g, '#cfc8bc', 4, 22, w - 8, 2);
  R(g, '#394659', 10, 36, 26, 24); R(g, '#fff0c4', 12, 38, 22, 20);
  if (kind === 'fashion') {
    R(g, '#96c8e8', 15, 42, 6, 11); R(g, '#f29ab5', 25, 42, 6, 11);
  } else if (kind === 'food') {
    R(g, '#d83842', 15, 48, 8, 6); R(g, '#ffe69a', 25, 46, 5, 8);
  } else {
    R(g, '#7cc48c', 16, 46, 6, 7); R(g, '#fff', 24, 48, 5, 5);
  }
  const dx = w - 38;
  R(g, '#394659', dx - 1, 34, 26, h - 35); R(g, '#ffe8b8', dx + 1, 36, 22, h - 39);
  R(g, '#394659', dx + 11, 36, 2, h - 39);
  const txt = pixText(label, '#ffffff', 7, true);
  const sw = Math.min(w - 14, txt.width + 10), sx = Math.round((w - sw) / 2);
  R(g, INK, sx - 1, 16, sw + 2, 12);
  R(g, signC, sx, 17, sw, 10);
  g.drawImage(txt, Math.round((w - txt.width) / 2), 18);
  return c;
}

function bench() { const [c, g] = mk(28, 14); R(g, WOOD, 0, 2, 28, 4); R(g, WOOD_D, 1, 6, 3, 8); R(g, WOOD_D, 24, 6, 3, 8); R(g, '#c58a52', 0, 2, 28, 1); return c; }

export function buildKorea() {
  const [bg, g] = mk(KW, KH);
  sky(g); ground(g);
  drawRail(g, KW, KRAIL); drawPlatform(g, KSTATION.x, KRAIL);

  const props = [], solids = [];
  const add = (img, fx, fy) => props.push({ img, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy });
  const solid = (x, y, w, h) => solids.push({ x, y, w, h });

  const tree = ginkgoTree();
  for (const [x, y] of [[52, 246], [268, 232], [434, 232], [292, 356], [412, 356], [520, 362], [634, 362], [48, 378]]) {
    add(tree, x, y); solid(x - 5, y - 7, 10, 7);
  }
  add(hanok(), 148, 250); solid(96, 222, 104, 28);
  add(krShop({ w: 94, signC: '#d85c8c', label: 'HANBOK', kind: 'fashion' }), 508, 272); solid(463, 234, 90, 38);
  add(krShop({ w: 94, signC: '#d84a32', label: 'TTEOKBOKKI', kind: 'food' }), 618, 272); solid(573, 234, 90, 38);
  add(krShop({ w: 86, signC: '#3f7a68', label: 'BINGSU', kind: 'tea' }), 148, 362); solid(107, 326, 82, 36);

  const sl = seoulLamp();
  for (const [x, y] of [[248, 280], [436, 280], [312, 354], [392, 354], [556, 322]]) { add(sl, x, y); solid(x - 3, y - 5, 6, 5); }
  const bn = bench();
  add(bn, 248, 368); solid(234, 362, 28, 6);
  add(bn, 474, 368); solid(460, 362, 28, 6);

  const { img, lanterns } = stationImg('GA SEOUL'); add(img, KSTATION.x, KRAIL - 30);
  solid(KSTATION.x - img.width / 2 + 8, KRAIL - 36, 8, 6); solid(KSTATION.x + img.width / 2 - 16, KRAIL - 36, 8, 6);
  props.sort((a, b) => a.sy - b.sy);

  const seats = [
    { x: 102, y: 382, model: 0, hat: false, n: 1 },
    { x: 462, y: 294, model: 1, hat: true, n: 2 },
    { x: 576, y: 294, model: 2, hat: false, n: 3 },
  ];
  const npcs = [
    { x: 486, y: 280, outfit: 'sakura', action: 'wave', line: 'Annyeong! Vào tiệm Hanbok bấm E để đổi đồ nhé.' },
    { x: 596, y: 280, sprite: 'barista', action: 'brew', line: 'Tteokbokki cay ngọt nóng hổi ăn trời lạnh Seoul là số một!' },
    { x: 196, y: 372, outfit: 'matcha', action: 'sip', line: 'Bingsu mát lạnh kèm trà mật ong ấm, thử đi bạn ơi.' },
    { x: 148, y: 274, sprite: 'blondGuy', action: 'wave', line: 'Mình từ châu Âu bay sang thăm nhà Hanok với tháp Namsan nè!' },
    { x: 320, y: 296, sprite: 'blonde', action: 'walk', path: [[98, 296], [420, 296]], speed: 15, line: 'Hàng cây ngân hạnh mùa thu Seoul vàng rực thích ghê!' },
    { x: 560, y: 342, sprite: 'glasses', action: 'walk', path: [[432, 342], [634, 342]], speed: 13, line: 'Tuyết đầu mùa rơi ở Myeongdong đẹp như phim luôn.' },
  ];

  const glows = [];
  for (const [x, y] of [[248, 280], [436, 280], [312, 354], [392, 354], [556, 322]]) glows.push({ x: x + 3, y: y - 34, r: 36, c: 1 });
  glows.push({ x: 148, y: 226, r: 38, c: 0 }, { x: 508, y: 252, r: 34, c: 0 }, { x: 618, y: 252, r: 34, c: 0 }, { x: 148, y: 342, r: 30, c: 0 });
  glows.push({ x: 558, y: 48, r: 32, c: 2 }, { x: 558, y: 12, r: 18, c: 2 });
  for (const lx of lanterns) glows.push({ x: KSTATION.x + lx, y: KRAIL - 30 - img.height + 30, r: 24, c: 2 });

  const lighting = { mode: 'outdoor', glowMax: 0.78, glowOffset: 0.1, dayTint: [248, 246, 255] };
  const weather = { type: 'snow', initial: 'light', autoCycle: true };
  return { bg, props, solids, glows, lighting, weather, seats, npcs };
}
