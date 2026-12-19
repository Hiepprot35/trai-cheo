// hằng số, trạng thái dùng chung, bản đồ ngoài trời và trong nhà
import { RAIL_Y, STATIONS, TORII, torii, drawRail, drawPlatform, stationImg } from './station.js';
export const MW = 96, MH = 60, W = MW * 16, H = MH * 16, N = 79, IW = 17 * 16, IH = 12 * 16;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const hit = (list, x, y, hw, hh) => { for (const s of list) if (x + hw > s.x && x - hw < s.x + s.w && y > s.y && y - hh < s.y + s.h) return true; return false; };
export const AWAKE = [[0, .04], [5, .08], [7, .6], [9, 1], [18, 1], [21, .45], [23, .12], [24, .04]];
export const TINT = [[0, [62, 72, 128]], [5, [70, 80, 135]], [6.5, [150, 130, 160]], [8, [255, 215, 190]], [10, [255, 255, 255]], [15.5, [255, 252, 245]], [17.5, [255, 226, 196]], [19, [150, 124, 156]], [20.5, [80, 86, 140]], [24, [62, 72, 128]]];
export const SKYK = [[0, [26, 33, 80]], [6, [58, 74, 128]], [8, [156, 199, 230]], [17, [156, 199, 230]], [19, [224, 135, 90]], [21, [35, 44, 102]], [24, [26, 33, 80]]];

// trạng thái dùng chung giữa các cảnh (ngoài sân / trong nhà / quán cà phê / Nhật Bản)
const OUTFIT_KEY = 'trai-cheo-outfit-v1';
const loadOutfit = () => { try { return localStorage.getItem(OUTFIT_KEY) || 'noel'; } catch { return 'noel'; } };
export const saveOutfit = id => { G.outfit = id; try { localStorage.setItem(OUTFIT_KEY, id); } catch { /* bỏ qua */ } };
export const G = { h: 11.5, day: 0, real: false, pets: 0, t: 0, callUntil: 0, joy: { x: 0, y: 0 }, modal: false, from: null, zoomAdj: 1, free: false, panBy: { x: 0, y: 0 }, outfit: loadOutfit() };
export const keys = new Set();
export function input() {
  if (G.modal) return [0, 0];
  let x = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0) + G.joy.x;
  let y = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0) + G.joy.y;
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } return [x, y];
}
export function tickClock(dt) {
  if (G.real) { const d = new Date(); G.h = d.getHours() + d.getMinutes() / 60; } else G.h = (G.h + dt / 30) % 24;
}
export const dateLabel = () => { const d = new Date(2026, 11, 24 + G.day); return `${d.getDate()}/${d.getMonth() + 1}`; };

// mỗi lúc một khác: trọng số mẫu đổi dần theo thời gian
export const moodW = n => Array.from({ length: n }, () => Math.random() ** 3 + .03);
export const pickW = w => { let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; } return w.length - 1; };

// đăng ký canvas thành texture Phaser (mỗi canvas một khoá)
let texN = 0;
export function texKey(scene, canvas) {
  if (!canvas.__k) { canvas.__k = 'c' + (texN++); scene.textures.addCanvas(canvas.__k, canvas); }
  return canvas.__k;
}

/* ---------- ghi chú (lưu trong trình duyệt) ---------- */
const NKEY = 'trai-cheo-notes-v1';
// ghi chú cũ không có lịch: thêm các trường mặc định khi đọc
const normNote = n => ({ date: '', time: '', remind: false, done: false, alerted: false, ...n });
export const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// ghi chú không có ngày đứng sau cùng
export const dueAt = n => n.date ? new Date(`${n.date}T${n.time || '00:00'}`).getTime() : Infinity;
export const Notes = {
  list() { try { const a = JSON.parse(localStorage.getItem(NKEY)); return Array.isArray(a) ? a.map(normNote) : null; } catch { return null; } },
  load() { return this.list() || [normNote({ id: 1, color: '#fff6dc', text: 'Chào mừng đến trại Chẻo! Viết ghi chú ở đây nhé.', at: Date.now() })]; },
  save(arr) { try { localStorage.setItem(NKEY, JSON.stringify(arr)); } catch { /* bộ nhớ đầy hoặc bị chặn: bỏ qua */ } },
};

/* ---------- bản đồ ngoài trời ---------- */
export function buildWorld() {
  seed = 7;
  const path = Array.from({ length: MH }, () => new Uint8Array(MW)), pond = Array.from({ length: MH }, () => new Uint8Array(MW));
  const fill = (a, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (y >= 0 && y < MH && x >= 0 && x < MW) a[y][x] = 1; };
  fill(path, 5, 30, 90, 31); fill(path, 47, 18, 48, 52); fill(path, 17, 22, 18, 30); fill(path, 78, 22, 79, 30); fill(path, 43, 38, 52, 42);
  for (const [cx, cy, rx, ry] of [[22, 48, 7, 4], [74, 47, 8, 5], [84, 12, 5, 3], [12, 12, 5, 3]]) for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) pond[y][x] = 1;
  const at = (a, x, y) => x >= 0 && y >= 0 && x < MW && y < MH && a[y][x] ? 1 : 0;
  const [ground, gx] = mk(W, H);
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    let img;
    const mask = a => at(a, tx, ty - 1) | at(a, tx + 1, ty) << 1 | at(a, tx, ty + 1) << 2 | at(a, tx - 1, ty) << 3;
    if (pond[ty][tx]) img = ICE[mask(pond)]; else if (path[ty][tx]) img = PATH[mask(path)];
    else { const r = rnd(); img = SNOW[r < .05 ? 4 : r < .08 ? 5 : Math.floor(rnd() * 4)]; }
    gx.drawImage(img, tx * 16, ty * 16);
  }
  // luống đất vườn hoa với viền đá
  R(gx, '#6e4426', 380, 306, 96, 66); for (let y = 312; y < 370; y += 8) R(gx, '#5a3a22', 384, y, 88, 2);
  R(gx, '#b9c4d4', 378, 304, 100, 2); R(gx, '#b9c4d4', 378, 370, 100, 2); R(gx, '#b9c4d4', 378, 304, 2, 68); R(gx, '#b9c4d4', 476, 304, 2, 68);
  // đường ray chạy ngang phía nam, sân ga dưới mỗi ga
  drawRail(gx, W); for (const st of STATIONS) drawPlatform(gx, st.x);
  const props = [], solids = [], glows = [];
  const add = (img, fx, fy) => props.push({ img, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy });
  const solid = (x, y, w, h) => solids.push({ x, y, w, h });
  const wallBase = 87;
  const RED = ['#c0473a', '#a53a30', '#7f2b25'], BLUE = ['#4f77a8', '#3f6290', '#2f4a70'], GREEN = ['#4e8a5a', '#3f7249', '#2e5436'], BROWN = ['#8a5a35', '#6e4426', '#4f2f1a'];
  const buildings = [
    { img: cabin(9, RED, 'NHÀ CHẺO'), left: 696, top: 192, home: true },
    { img: cabin(7, BLUE, 'TIỆM BÁNH'), left: 232, top: 256 },
    { img: cabin(7, GREEN, 'KHO'), left: 1208, top: 256 },
    { img: cabin(7, BROWN, 'CÀ PHÊ'), left: 1000, top: 256, cafe: true },
  ];
  const zones = [];
  let door = null, cafeDoor = null;
  for (const b of buildings) {
    props.push({ img: b.img, x: b.left, y: b.top, sy: b.top + wallBase });
    solid(b.left + 2, b.top + 28, b.img.width - 4, wallBase - 28);
    zones.push({ x: b.left - 24, y: b.top - 16, w: b.img.width + 48, h: 140 });
    const wx = b.left + b.img.width / 2;
    if (b.home) door = { x: wx, base: b.top + wallBase };
    if (b.cafe) cafeDoor = { x: wx, base: b.top + wallBase };
    const w = b.img.width - 2, wy = b.top + 64;
    glows.push({ x: b.left + 24, y: wy, r: 24, c: 0 }, { x: b.left + w - 21, y: wy, r: 24, c: 0 }, { x: wx - 12, y: b.top + 70, r: 14, c: 0 });
  }
  zones.push({ x: 64, y: 506, w: 380, h: 204 }, { x: 680, y: 570, w: 200, h: 150 }, { x: 785, y: 305, w: 60, h: 60 }, { x: 376, y: 300, w: 104, h: 74 });
  zones.push({ x: 0, y: RAIL_Y - 60, w: W, h: 80 });
  for (const t of TORII) zones.push({ x: t.x - 60, y: t.y - 40, w: 120, h: 60 });
  const zoneHit = (x, y) => {
    const tx = x / 16 | 0, ty = y / 16 | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (at(path, tx + dx, ty + dy) || at(pond, tx + dx, ty + dy)) return true;
    for (const z of zones) if (x > z.x && x < z.x + z.w && y > z.y && y < z.y + z.h) return true;
    return false;
  };
  const treeKinds = ['oak', 'birch', 'maple', 'blossom'];
  const otherTrees = {
    s: treeKinds.map(k => otherTree(k, false)),
    b: treeKinds.map(k => otherTree(k, true)),
  };
  const placed = [];
  const tree = (x, y, kind) => {
    const arr = otherTrees[kind.startsWith('b') ? 'b' : 's'];
    const img = arr[Math.floor(rnd() * arr.length)];
    add(img, x, y); solid(x - 4, y - 6, 8, 6); placed.push([x, y]);
  };
  for (let x = 6; x < W; x += 18 + rnd() * 10) { tree(x, 18 + rnd() * 10, rnd() < .6 ? 'b' : 's'); tree(x + 6, 40 + rnd() * 8, 's'); tree(x, H - 6 - rnd() * 6, rnd() < .6 ? 'b' : 's'); }
  for (let y = 60; y < H - 20; y += 18 + rnd() * 10) { tree(8 + rnd() * 8, y, rnd() < .5 ? 'b' : 's'); tree(W - 8 - rnd() * 8, y, rnd() < .5 ? 'b' : 's'); }
  let cnt = 0;
  for (let k = 0; k < 2000 && cnt < 120; k++) {
    const x = 40 + rnd() * (W - 80), y = 70 + rnd() * (H - 110);
    if (zoneHit(x, y) || placed.some(([a, b]) => Math.abs(a - x) < 26 && Math.abs(b - y) < 14)) continue;
    tree(x, y, rnd() < .5 ? 'b' : 's'); cnt++;
  }
  // một cây thông Noel khổng lồ duy nhất ở giữa quảng trường
  add(giantPine(), 768, 646); solid(760, 636, 16, 10);
  glows.push({ x: 768, y: 582, r: 80, c: 1 });
  add(gifts(), 740, 650); add(gifts(), 796, 652); add(gifts(), 754, 660); add(gifts(), 784, 660);
  solid(730, 640, 24, 10); solid(784, 642, 24, 10);
  // khu chuồng Chẻo rộng rãi (x: 88..424, y: 528..688), xếp 6x2 phía sau để chừa sân trước rộng cho Chẻo trưng bày đi lại
  const kn = [['#e7c28a', '#cf9f5e', '#a8763a'], ['#e0e6ee', '#b9c4d4', '#8b97ad'], ['#e3b0a0', '#c98a78', '#9b5f4f'], ['#b9d6b0', '#8fb58a', '#5f8760']];
  for (let i = 0; i < 12; i++) {
    const col = i % 6, row = (i / 6) | 0;
    const kx = 122 + col * 52, ky = 562 + row * 40;
    add(kennel(kn[i % 4]), kx, ky);
    solid(kx - 13, ky - 8, 26, 8);
  }
  const lampImg = lamp(); const lampAt = (x, y) => { add(lampImg, x, y); solid(x - 2, y - 3, 4, 3); glows.push({ x, y: y - 31, r: 36, c: 0 }); };
  for (const x of [120, 232, 360, 540, 640, 900, 1060, 1180, 1360]) lampAt(x, 476);
  for (const y of [300, 380, 540, 760]) { lampAt(738, y); lampAt(798, y); }
  const fence = fenceH();
  const fenceV = (() => {
    const [c, g] = mk(6, 16);
    R(g, '#5a3a22', 1, 0, 4, 16); R(g, '#8a5a35', 2, 0, 2, 16);
    R(g, '#4a2a12', 0, 3, 6, 3); R(g, '#a8703f', 1, 3, 4, 1);
    R(g, '#4a2a12', 0, 11, 6, 3); R(g, '#a8703f', 1, 11, 4, 1);
    return c;
  })();
  // hàng rào quanh khu chuồng (x: 88..424, y: 528..688), chừa cổng 48px ở cạnh bắc (x: 232..280, tâm x=256)
  for (let x = 88; x < 424; x += 16) {
    if (x < 232 || x >= 280) { add(fence, x + 8, 528); solid(x, 520, 16, 8); }
    add(fence, x + 8, 688); solid(x, 680, 16, 8);
  }
  for (let y = 528; y < 688; y += 16) {
    add(fenceV, 90, y + 16); solid(87, y, 6, 16);
    add(fenceV, 422, y + 16); solid(419, y, 6, 16);
  }
  for (let x = 608; x < 736; x += 16) { add(fence, x + 8, 306); solid(x, 298, 16, 8); }
  for (let x = 800; x < 928; x += 16) { add(fence, x + 8, 306); solid(x, 298, 16, 8); }
  const deco = [[snowman, 6, 22, 8], [hay, 4, 20, 8], [barrel, 5, 14, 7], [bench, 4, 28, 7], [bush, 14, 20, 8], [rock, 8, 16, 7]];
  for (const [fn, n, w, h] of deco) {
    const img = fn(); let c = 0;
    for (let k = 0; k < 600 && c < n; k++) {
      const x = 60 + rnd() * (W - 120), y = 90 + rnd() * (H - 140);
      if (zoneHit(x, y) || placed.some(([a, b]) => Math.abs(a - x) < 30 && Math.abs(b - y) < 18)) continue;
      add(img, x, y); solid(x - w / 2, y - h, w, h); placed.push([x, y]); c++;
    }
  }
  add(bench(), 700, 682); solid(686, 674, 28, 7); add(bench(), 836, 682); solid(822, 674, 28, 7);
  add(gifts(), 735, 300);
  // bảng note đặt ngay lối vào nhà
  const board = { x: 818, y: 338 };
  add(noticeBoard(), board.x, board.y); solid(board.x - 15, board.y - 6, 30, 6);
  // cổng torii hai đầu đường chính: chỉ hai chân trụ cản đường
  const gate = torii();
  for (const t of TORII) { add(gate, t.x, t.y); solid(t.x - 34, t.y - 8, 8, 8); solid(t.x + 26, t.y - 8, 8, 8); }
  // ga tàu: mái, biển tên, đèn lồng đỏ phát sáng
  const stations = STATIONS.map(st => {
    const { img, lanterns } = stationImg(st.name); add(img, st.x, RAIL_Y - 30);
    solid(st.x - img.width / 2 + 8, RAIL_Y - 36, 8, 6); solid(st.x + img.width / 2 - 16, RAIL_Y - 36, 8, 6);
    for (const lx of lanterns) glows.push({ x: st.x + lx, y: RAIL_Y - 30 - img.height + 30, r: 22, c: 2 });
    return { ...st, y: RAIL_Y - 14 };
  });
  props.sort((a, b) => a.sy - b.sy);
  const lighting = { mode: 'outdoor', glowMax: 0.6, glowOffset: 0 };
  const weather = { type: 'snow', initial: 'snow', autoCycle: true };
  return { ground, props, solids, glows, lighting, weather, door, cafeDoor, board, stations };
}

/* ---------- bên trong nhà ---------- */
export function buildRoom() {
  const [bg, g] = mk(IW, IH);
  const rug = (rx, ry, w, h, c) => { for (let y = 0; y < h; y++) { const t = (y + .5) / h * 2 - 1, half = Math.sqrt(Math.max(0, 1 - t * t)) * w / 2; R(g, c, rx - half, ry + y, half * 2, 1); } };
  for (let y = 64; y < IH; y += 16) for (let x = 0; x < IW; x += 1) R(g, ((x >> 4) + (y >> 4)) % 2 ? '#b98852' : '#c4925a', x, y, 1, 16);
  for (let y = 64; y < IH; y += 16) { R(g, '#946537', 0, y, IW, 1); for (let x = ((y >> 4) % 2) * 24; x < IW; x += 48) R(g, '#946537', x, y, 1, 16); }
  for (let i = 0; i < 260; i++) R(g, '#a7753f', rnd() * IW, 64 + rnd() * (IH - 64), 3 + rnd() * 5, 1);
  R(g, '#ecd3a8', 0, 0, IW, 64); for (let x = 0; x < IW; x += 8) R(g, '#e1c498', x, 0, 2, 48);
  R(g, '#8a5a35', 0, 46, IW, 18); R(g, '#a8703f', 0, 46, IW, 2); R(g, '#6b4630', 0, 62, IW, 2);
  for (let x = 0; x < IW; x += 12) R(g, '#774c2c', x, 50, 1, 12);
  R(g, '#5f3b22', 0, 0, IW, 5); R(g, '#7a4c2a', 0, 5, IW, 1);
  for (let x = 6; x < IW; x += 10) R(g, x % 20 === 6 ? '#ffd25a' : '#ff6b6b', x, 6, 2, 2);
  R(g, '#2f6b4a', 0, 4, IW, 2);
  R(g, '#5f3b22', 0, 0, 6, IH); R(g, '#5f3b22', IW - 6, 0, 6, IH); R(g, '#7a4c2a', 5, 0, 1, IH); R(g, '#7a4c2a', IW - 6, 0, 1, IH);
  R(g, '#5f3b22', 0, IH - 6, 112, 6); R(g, '#5f3b22', 160, IH - 6, IW - 160, 6); R(g, '#7a4c2a', 0, IH - 6, 112, 1); R(g, '#7a4c2a', 160, IH - 6, IW - 160, 1);
  rug(136, 112, 132, 66, '#7f2733'); rug(136, 112, 124, 58, '#d8c39a'); rug(136, 112, 116, 52, '#b23a48'); rug(136, 112, 84, 36, '#8f2a38');
  for (let i = 0; i < 9; i++) R(g, '#f0d49a', 98 + i * 9, 111, 4, 2);
  R(g, '#4d2615', 112, IH - 8, 48, 8); R(g, '#8a4a2a', 114, IH - 6, 44, 6); R(g, '#cfc6b8', 108, IH - 5, 56, 2); R(g, '#e9f1f8', 118, IH - 3, 36, 3);
  R(g, '#6e6a77', 92, 8, 88, 58); R(g, '#8d8a95', 94, 10, 84, 54);
  for (let y = 12; y < 64; y += 8) for (let x = 94 + ((y >> 3) % 2) * 6; x < 178; x += 12) { R(g, '#a6a3ae', x, y, 10, 6); R(g, '#76727e', x, y + 6, 10, 1); }
  R(g, '#5f3b22', 84, 14, 104, 8); R(g, '#8a5a35', 84, 14, 104, 3); R(g, '#3d2818', 84, 21, 104, 1);
  R(g, '#17100c', 110, 30, 52, 34); R(g, '#2a1a12', 110, 30, 52, 3); R(g, '#6e6a77', 106, 62, 60, 4);
  for (let x = 86; x < 186; x += 4) { R(g, '#2f7a52', x, 10 + Math.sin(x * .6) * 1.5, 5, 4); if (x % 12 === 2) R(g, '#d8324a', x + 1, 12, 2, 2); }
  for (let x = 90; x < 184; x += 14) R(g, '#ffe27a', x, 9, 2, 2);
  R(g, '#fff', 102, 10, 3, 4); R(g, '#ffe27a', 103, 6, 1, 4); R(g, '#ffc24a', 102, 5, 3, 2); R(g, '#fff', 168, 10, 3, 4); R(g, '#ffe27a', 169, 6, 1, 4); R(g, '#ffc24a', 168, 5, 3, 2);
  [[96, '#d8324a'], [172, '#2f9a5a'], [128, '#f6f6f6']].forEach(([sx, c]) => { R(g, c, sx, 22, 6, 9); R(g, c, sx, 28, 10, 4); R(g, '#fff', sx, 22, 6, 2); R(g, '#00000030', sx + 5, 24, 1, 6); });
  const frame = fx => { R(g, '#5f3b22', fx, 14, 24, 30); R(g, '#e8d7b0', fx + 2, 16, 20, 26); const s = dogSprite('sit', 'down', 0, 1, false, false, 0); g.drawImage(s.c, 0, 12, 20, 20, fx + 2, 18, 20, 20); };
  frame(52); frame(196);
  const bed = (bx, by) => { rug(bx, by, 36, 20, '#a8523a'); rug(bx, by - 1, 30, 15, '#e8a98a'); rug(bx, by - 1, 22, 9, '#f6cdb4'); };
  bed(36, 168); bed(70, 176); bed(102, 168);
  const solids = [
    { x: 92, y: 40, w: 88, h: 26 }, { x: 14, y: 126, w: 40, h: 16 }, { x: 202, y: 146, w: 62, h: 22 },
    { x: 220, y: 108, w: 22, h: 16 }, { x: 206, y: 128, w: 54, h: 8 }, { x: 12, y: 70, w: 38, h: 30 },
  ];
  const props = [];
  const tbl = (() => { const [c, t] = mk(46, 30); R(t, '#a8703f', 3, 14, 40, 14); R(t, '#c58a52', 2, 8, 42, 8); R(t, '#dba573', 2, 8, 42, 2); R(t, '#8a5a30', 5, 20, 3, 8); R(t, '#8a5a30', 38, 20, 3, 8); R(t, '#f6f0e0', 8, 7, 14, 2); R(t, '#d8324a', 12, 3, 6, 5); R(t, '#fff', 13, 3, 4, 1); R(t, '#7a3f2a', 13, 4, 4, 1); R(t, '#3b82c4', 28, 3, 6, 5); R(t, '#fff', 29, 3, 4, 1); return outline(c, '#3a2318'); })();
  const sofa = (() => { const [c, t] = mk(66, 30); R(t, '#587fa6', 2, 4, 62, 24); R(t, '#7aa2c9', 2, 4, 62, 5); R(t, '#587fa6', 0, 8, 8, 20); R(t, '#587fa6', 58, 8, 8, 20); R(t, '#7aa2c9', 0, 8, 8, 4); R(t, '#7aa2c9', 58, 8, 8, 4); R(t, '#8fb4d8', 9, 12, 22, 10); R(t, '#8fb4d8', 33, 12, 22, 10); R(t, '#476a8c', 9, 21, 46, 3); R(t, '#d8324a', 12, 10, 8, 8); R(t, '#ffe27a', 14, 12, 4, 4); return outline(c, '#22344a'); })();
  props.push({ img: tbl, x: 10, y: 120, sy: 144 }, { img: sofa, x: 198, y: 142, sy: 170 }, { img: pine(false, true), x: 222, y: 70, sy: 124 }, { img: gifts(), x: 206, y: 112, sy: 136 }, { img: gifts(), x: 238, y: 118, sy: 138 }, { img: bedSprite(), x: 11, y: 66, sy: 100 });
  const glows = [{ x: 136, y: 52, r: 72, c: 2 }, { x: 240, y: 90, r: 34, c: 1 }];
  const lighting = { mode: 'indoor', tint: 0xffecd6, glowMax: 0.42, flicker: true };
  const weather = { type: 'none' };
  return { bg, solids, props, glows, lighting, weather, bed: { x: 31, y: 108 } };
}
