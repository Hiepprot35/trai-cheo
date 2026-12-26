// bản vẽ quán cà phê trong sân: tường, logo, quầy, ghế cao, sofa, bàn ghế, khách ngồi
export const CW = 30 * 16, CH = 14 * 16;
const WALL = 80;
export const MENU = [
  { name: 'Cà phê sữa đá', desc: 'Đậm, ngọt sữa, uống với đá lạnh', reply: 'Cà phê sữa đá đây! Chẻo thì chịu, đắng quá…' },
  { name: 'Trà đào cam sả', desc: 'Thơm, mát, nhiều đá', reply: 'Trà đào mát lịm, Chẻo vẫy đuôi tít mắt!' },
  { name: 'Sô-cô-la nóng', desc: 'Béo ấm, hợp đêm Giáng Sinh', reply: 'Sô-cô-la nóng, ấm bụng cả bầy luôn!' },
  { name: 'Bánh mì trứng', desc: 'Nóng giòn, ăn kèm cà phê', reply: 'Bánh mì nóng hổi, Chẻo xin một miếng!' },
  { name: 'Bánh flan', desc: 'Mềm mịn, caramel hơi đắng', reply: 'Flan mềm quá, cả bé cùng ăn nhé!' },
];

// logo treo tường: ảnh do main.js nạp từ logo.png (thay file đó để đổi logo)
export const MENU_SPOT = { x: 260, y: 148 }; // trước quầy pha chế
let logoImg = null;
export const setLogo = img => { logoImg = img; };
let cafeBgImg = null;
export const setCafeBg = img => { cafeBgImg = img; };

const INK = '#3b2416', WOOD = '#8a5a35', WOOD_D = '#5a3a22', WOOD_L = '#c58a52';
const GREEN = ['#2e5436', '#3f7249', '#4e8a5a'], GLASS = '#9fd0e8';

function floor(g) {
  for (let ty = WALL / 16; ty < CH / 16; ty++) for (let tx = 0; tx < CW / 16; tx++) R(g, (tx + ty) % 2 ? WOOD : '#9c6a40', tx * 16, ty * 16, 16, 16);
}
function rug(g, x, y, rx, ry) {
  E_(g, x, y, rx, ry, '#7f2733'); E_(g, x, y, rx - 5, ry - 3, '#b23a48'); E_(g, x, y, rx - 12, ry - 6, '#d8c39a');
}
function wall(g) {
  R(g, '#2f4a46', 0, 0, CW, WALL);
  for (let y = 0; y < WALL - 8; y += 8) for (let x = ((y >> 3) % 2) * 8; x < CW; x += 16) R(g, '#3a5a55', x, y, 15, 7);
  R(g, '#6b4630', 0, WALL - 6, CW, 6); R(g, WOOD, 0, WALL - 6, CW, 2);
  R(g, INK, 0, 0, CW, 4); R(g, INK, 0, 0, 6, CH); R(g, INK, CW - 6, 0, 6, CH);
  R(g, INK, 0, CH - 6, 224, 6); R(g, INK, 256, CH - 6, CW - 256, 6);
}
function garland(g) {
  const cols = ['#d8324a', '#2f9a5a', '#ffd25a'];
  for (let x = 6; x < CW - 6; x += 5) R(g, cols[(x / 5) % 3], x, 6 + (Math.round(Math.sin(x * .3) * 1.2) + 1), 2, 2);
}
function window_(g, x) {
  R(g, WOOD_D, x - 3, 13, 46, 44); R(g, GLASS, x, 16, 40, 38);
  for (let i = 0; i < 9; i++) R(g, '#ffffff', x + 3 + (i * 7) % 34, 18 + (i * 11) % 30, 1, 1);
  R(g, WOOD_D, x + 19, 16, 2, 38); R(g, WOOD_D, x, 33, 40, 2);
  R(g, WOOD_L, x - 4, 54, 48, 3);
}
function lamp(g, x) {
  R(g, INK, x, 0, 1, 18); E_(g, x, 22, 11, 6, '#c9955a'); E_(g, x, 23, 7, 3, '#ffe27a');
}
function menuBoard(g, x) {
  R(g, WOOD, x, 14, 52, 44); R(g, '#17201d', x + 3, 17, 46, 38);
  g.drawImage(pixText('MENU', '#fff6dc', 8, true), x + 12, 20);
  for (let i = 0; i < 4; i++) { R(g, '#fff6dc', x + 7, 33 + i * 6, 26 - (i % 2) * 6, 2); R(g, '#ffd25a', x + 37, 33 + i * 6, 11, 2); }
}
// biển chữ phát sáng treo tường, như quán thật
function sign(g, x, y, text) {
  const t = pixText(text, '#ffffff', 8, true);
  R(g, '#6ec1ff', x - 1, y - 1, t.width + 8, 17); R(g, '#10213f', x, y, t.width + 6, 15);
  g.drawImage(t, x + 3, y + 2);
}
function logo(g, cx, y, w) {
  if (!logoImg) return;
  const h = Math.round(w * logoImg.height / logoImg.width);
  g.save(); g.beginPath(); g.ellipse(cx, y + h / 2, w / 2 - 1, h / 2 - 1, 0, 0, Math.PI * 2); g.clip();
  g.imageSmoothingEnabled = true; g.drawImage(logoImg, cx - w / 2, y, w, h); g.restore();
  g.imageSmoothingEnabled = false;
}
function counter(g) {
  R(g, WOOD_D, 170, 114, 180, 24); for (let x = 176; x < 346; x += 12) R(g, INK, x, 116, 2, 20);
  R(g, WOOD, 168, 108, 184, 7); R(g, WOOD_L, 168, 108, 184, 1);
  // máy pha và cốc
  R(g, '#9aa3ad', 184, 84, 26, 24); R(g, '#c7ced6', 186, 86, 22, 5); R(g, '#fff6dc', 190, 96, 4, 3); R(g, '#fff6dc', 198, 96, 4, 3);
  R(g, '#fff', 188, 78, 6, 6); R(g, '#fff', 198, 78, 6, 6); R(g, '#7a4a2a', 190, 81, 4, 2);
  // tủ bánh
  R(g, '#cfe6ee', 236, 88, 54, 20); R(g, WOOD_L, 236, 106, 54, 2); R(g, '#f6e3bf', 238, 98, 50, 4);
  R(g, '#e8a0a0', 242, 92, 6, 5); R(g, '#f2d084', 256, 92, 6, 5); R(g, '#b8d8a0', 270, 92, 6, 5);
  // máy tính tiền
  R(g, '#5a5a66', 316, 92, 16, 14); R(g, '#8fe0a8', 318, 94, 12, 5);
}
function stool(g, x, y) {
  R(g, '#a8523a', x - 5, y, 10, 4); R(g, INK, x - 4, y + 4, 2, 8); R(g, INK, x + 2, y + 4, 2, 8); R(g, INK, x - 5, y + 10, 10, 1);
}
function sofa(g, x, y, c, w) {
  R(g, c, x, y, w, 8); R(g, c, x, y + 8, w, 12);
  R(g, INK, x - 3, y + 2, 5, 18); R(g, INK, x + w - 2, y + 2, 5, 18);
  R(g, c, x + 2, y + 9, w - 4, 3);
  R(g, INK, x + 2, y + 20, 3, 3); R(g, INK, x + w - 5, y + 20, 3, 3);
}
function table(g, x, y) {
  R(g, WOOD_L, x - 14, y, 28, 4); R(g, WOOD, x - 14, y + 3, 28, 1);
  R(g, INK, x - 1, y + 4, 2, 10); R(g, INK, x - 5, y + 13, 10, 2);
  R(g, '#fff', x - 4, y - 3, 5, 3); R(g, '#fff6dc', x + 3, y - 2, 5, 2);
}
function chair(g, x, y) {
  R(g, WOOD_D, x - 4, y - 8, 8, 3); R(g, WOOD, x - 5, y, 10, 3);
  R(g, INK, x - 4, y + 3, 2, 6); R(g, INK, x + 2, y + 3, 2, 6);
}
function plant(g, x, y) {
  R(g, '#b8643a', x - 4, y - 8, 8, 8); R(g, '#8a4a2a', x - 4, y - 8, 8, 1);
  E_(g, x, y - 14, 6, 6, GREEN[1]); E_(g, x - 4, y - 12, 4, 4, GREEN[2]); E_(g, x + 4, y - 12, 4, 4, GREEN[0]);
}
function tree(g, x, y) {
  R(g, '#8a3a2a', x - 3, y - 2, 6, 4);
  for (let i = 0; i < 3; i++) R(g, GREEN[i], x - (7 - i * 3), y - 20 + i * 6, 14 - i * 6, 6);
  R(g, '#ffd25a', x - 1, y - 24, 3, 3);
  for (let i = 0; i < 6; i++) R(g, ['#d8324a', '#ffd25a', '#9fd0e8'][i % 3], x - 6 + (i * 3) % 11, y - 16 + (i * 5) % 14, 1, 1);
}
function door(g) {
  R(g, WOOD_D, 224, 208, 32, 16); R(g, GLASS, 228, 211, 24, 9); R(g, WOOD, 239, 211, 2, 9);
  R(g, '#7f2733', 228, 221, 24, 3);
}

// bàn tròn (tâm) kèm hai ghế hai bên
const TABLES = [[110, 164], [370, 164], [110, 200], [370, 200]];

export function buildCafe() {
  const [bg, g] = mk(CW, CH);
  if (cafeBgImg) {
    g.drawImage(cafeBgImg, 0, 0, CW, CH);
  } else {
    floor(g); rug(g, 240, 190, 130, 22);
    wall(g); window_(g, 30); window_(g, 410);
    door(g);
  }
  garland(g);
  sign(g, 66, 34, 'CÀ PHÊ'); menuBoard(g, 134); logo(g, 240, 10, 80); sign(g, 300, 34, 'BÁNH MÌ');
  lamp(g, 120); lamp(g, 360);
  counter(g);
  for (const x of [196, 224, 296, 324]) stool(g, x, 150);
  sofa(g, 14, 128, '#7a2e2e', 66); sofa(g, 420, 128, '#3f6290', 34);
  for (const [x, y] of TABLES) { table(g, x, y); chair(g, x - 26, y + 2); chair(g, x + 26, y + 2); }
  plant(g, 96, 118); plant(g, 440, 118); plant(g, 24, 212); tree(g, 456, 214);
  const solids = [
    { x: 168, y: 108, w: 184, h: 30 }, { x: 14, y: 136, w: 66, h: 12 }, { x: 420, y: 136, w: 34, h: 12 },
    { x: 92, y: 110, w: 8, h: 8 }, { x: 436, y: 110, w: 8, h: 8 }, { x: 20, y: 204, w: 8, h: 8 }, { x: 450, y: 206, w: 12, h: 8 },
  ];
  for (const x of [196, 224, 296, 324]) solids.push({ x: x - 5, y: 150, w: 10, h: 6 });
  for (const [x, y] of TABLES) solids.push({ x: x - 14, y, w: 28, h: 6 }, { x: x - 31, y: y + 2, w: 10, h: 6 }, { x: x + 21, y: y + 2, w: 10, h: 6 });
  return {
    bg, solids,
    lighting: { mode: 'indoor', tint: 0xffecd6, glowMax: 0.42 },
    weather: { type: 'none' },
    glows: [{ x: 120, y: 50, r: 40, c: 2 }, { x: 360, y: 50, r: 40, c: 2 }, { x: 260, y: 130, r: 36, c: 2 }],
    seats: [
      { x: 48, y: 162, model: 0, hat: true, n: 1 }, { x: 160, y: 180, model: 1, hat: true, n: 2 },
      { x: 300, y: 190, model: 2, hat: false, n: 3 }, { x: 420, y: 176, model: 1, hat: true, n: 4 },
      { x: 200, y: 206, model: 0, hat: false, n: 5 },
    ],
    // khách ngồi ghế, khách dạo quanh quán và nhân viên sau quầy: bấm E gần để nghe họ nói
    guests: [
      { x: 136, y: 170, sprite: 'guy', action: 'sip', line: 'Cà phê ở đây ngon lắm, nhất là món sữa đá!' },
      { x: 344, y: 184, sprite: 'glasses', action: 'wander', line: 'Trời lạnh, ngồi đây ấm hơn hẳn.' },
      { x: 84, y: 206, tint: 0xffe6a8, action: 'music', line: 'Mấy bé Chẻo hay ghé quán lắm đó.' },
      { x: 396, y: 188, sprite: 'guy', tint: 0xd8f0d8, action: 'wander', line: 'Tớ đang đợi bánh flan, thơm quá!' },
      { x: 46, y: 150, sprite: 'glasses', tint: 0xffd6d6, action: 'wave', line: 'Đêm Giáng Sinh mà ngồi quán thế này thì nhất.' },
      { x: 80, y: 186, sprite: 'guy', action: 'wander', line: 'Quán trang trí Giáng Sinh xinh quá, đang phân vân chọn bánh!' },
      { x: 90, y: 126, sprite: 'guy', action: 'wander', line: 'Quán trang trí Giáng Sinh xinh quá, đang phân vân chọn bánh!' },
      { x: 300, y: 186, sprite: 'guy', action: 'wander', line: 'Quán trang trí Giáng Sinh xinh quá, đang phân vân chọn bánh!' },

      { x: 220, y: 114, sprite: 'barista', action: 'brew', line: 'Chào bạn! Đứng trước quầy bấm E để xem menu nhé.' },
    ],
  };
}
