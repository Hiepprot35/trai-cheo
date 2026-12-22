// hằng số, trạng thái dùng chung, bản đồ ngoài trời và trong nhà
import { makeTerrain } from '../maps/terrain.js';
import { SHOPS } from '../maps/shops.js';
import { RAIL_Y, STATIONS, TORII, torii, drawRail, drawPlatform, stationImg } from '../maps/station.js';
export const MW = 148, MH = 60, W = MW * 16, H = MH * 16, N = 79, IW = 26 * 16, IH = 16 * 16;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const hit = (list, x, y, hw, hh) => { for (const s of list) if (x + hw > s.x && x - hw < s.x + s.w && y > s.y && y - hh < s.y + s.h) return true; return false; };
export const AWAKE = [[0, .04], [5, .08], [7, .6], [9, 1], [18, 1], [21, .45], [23, .12], [24, .04]];
export const TINT = [[0, [62, 72, 128]], [5, [70, 80, 135]], [6.5, [150, 130, 160]], [8, [255, 215, 190]], [10, [255, 255, 255]], [15.5, [255, 252, 245]], [17.5, [255, 226, 196]], [19, [150, 124, 156]], [20.5, [80, 86, 140]], [24, [62, 72, 128]]];
export const SKYK = [[0, [26, 33, 80]], [6, [58, 74, 128]], [8, [156, 199, 230]], [17, [156, 199, 230]], [19, [224, 135, 90]], [21, [35, 44, 102]], [24, [26, 33, 80]]];

// trạng thái dùng chung giữa các cảnh (ngoài sân / trong nhà / quán cà phê / Nhật Bản)
const OUTFIT_KEY = 'trai-cheo-outfit-v1';
const loadOutfit = () => { try { return localStorage.getItem(OUTFIT_KEY) || 'noel'; } catch { return 'noel'; } };
export const saveOutfit = id => { G.outfit = id; try { localStorage.setItem(OUTFIT_KEY, id); } catch { /* bỏ qua */ } };
export const G = { h: 11.5, day: 0, real: false, pets: 0, t: 0, callUntil: 0, joy: { x: 0, y: 0 }, modal: false, from: null, zoomAdj: 0.45, free: false, panBy: { x: 0, y: 0 }, outfit: loadOutfit(), season: 'spring' };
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
  const path = Array.from({ length: MH }, () => new Uint8Array(MW));
  const fill = (a, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (y >= 0 && y < MH && x >= 0 && x < MW) a[y][x] = 1; };
  fill(path, 29, 31, 114, 32); // trục chính Đông–Tây (dưới hẳn rào hàng 2)
  fill(path, 71, 18, 72, 53);  // đại lộ trung tâm Bắc–Nam (dưới rào Nhà Chẻo -> Quảng trường -> Ga tàu)
  fill(path, 43, 26, 43, 31);  // khe thoáng giữa Quán Bia và Hoa Tươi
  fill(path, 104, 18, 105, 25); // đường phía Đông Bắc (dưới rào Nhà Phố)
  fill(path, 112, 31, 113, 44); // đường phía Đông Nam (ngoài rào Chung Cư)
  fill(path, 42, 18, 104, 19); // đường phố phía Bắc (dưới hẳn rào hàng 1)
  fill(path, 52, 43, 113, 44); // đường phố phía Nam (dưới hẳn rào hàng 3 -> Khu Chợ)
  fill(path, 67, 38, 75, 43);  // quảng trường cây thông trung tâm (không đè Siêu Thị)
  fill(path, 39, 31, 41, 32);  // lối vào thẳng cổng Bắc Công viên Chẻo
  fill(path, 124, 42, 126, 53); // lối lát đá từ cổng Nam Nông trại xuống Ga Trại Chẻo
  // Đường mòn đá cuội tự nhiên xuyên qua rừng phía Bắc & khu rừng mở rộng phía Đông (giá trị 2)
  const fillVal = (a, x0, y0, x1, y1, val) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (y >= 0 && y < MH && x >= 0 && x < MW && a[y][x] !== 1) a[y][x] = val; };
  const carveTrail = (pts, r = 0) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
      for (let s = 0; s <= steps; s++) {
        const t = steps ? s / steps : 0;
        const tx = Math.round(x0 + (x1 - x0) * t), ty = Math.round(y0 + (y1 - y0) * t);
        fillVal(path, tx - r, ty - r, tx + r, ty + r, 2);
      }
    }
  };
  // Đường mòn rừng Bắc: đi dọc thẳng từ cạnh Nhà Chẻo lên rồi tản sang 2 bên Đông–Tây
  carveTrail([[65, 18], [65, 12], [65, 6]], 0);
  // Nhánh tản sang trái (Tây)
  carveTrail([[65, 6], [54, 6], [42, 7], [30, 8]], 0);
  // Nhánh tản sang phải (Đông) nối thẳng sang rừng sâu phía Đông
  carveTrail([[65, 6], [80, 5], [94, 6], [108, 7], [120, 9], [130, 12], [140, 14]], 0);
  // Đường mòn xuyên rừng Đông (nối từ trục Đông–Tây ra rừng sâu & vòng xuống bãi nghỉ)
  carveTrail([[114, 31], [119, 30], [123, 27], [126, 22], [128, 17], [130, 12]], 0);
  carveTrail([[123, 27], [130, 28], [136, 31], [140, 36], [139, 42], [133, 46], [126, 48], [118, 46], [113, 43]], 0);
  carveTrail([[130, 28], [132, 22], [138, 19], [143, 17]], 0);
  // hồ vẽ bằng điểm ảnh (viền cong mượt) và tránh hẳn chuồng, ga tàu, khu nhà
  const PONDS = [
    { cx: 1816, cy: 214, rx: 92, ry: 46 },
    { cx: 552, cy: 58, rx: 92, ry: 28 },
    { cx: 532, cy: 236, rx: 90, ry: 42 },
    { cx: 2236, cy: 388, rx: 76, ry: 36 },
    { cx: 2290, cy: 766, rx: 58, ry: 38 },
  ];
  // Biển chạy dọc hết mạn trái kèm bờ cát vàng rộng
  const SEA = { side: 'left', x1: 356 };
  // Quảng trường lát đá hình chữ nhật gọn gàng cho Khu Chợ
  const PLAZAS = [{ rect: true, x0: 1182, y0: 700, x1: 1852, y1: 836 }];
  const terrain = makeTerrain({ W, H, MW, MH, path, ponds: PONDS, plazas: PLAZAS, sea: SEA });
  const pond = terrain.pondTile;
  // 5 chuồng thú tách riêng, đều nhau (CHẺO | BÒ | LỢN | GÀ | CAPI), mỗi ô 112×112 (7×7 tile), cách nhau 16px
  const PEN = { x0: 432, x1: 1056, y0: 720, y1: 832 };
  const PEN_W = 112, PEN_GAP = 16;
  const PENS = [
    { kind: 'dog', name: 'chuồng Chẻo', label: 'CHẺO' },
    { kind: 'cow', name: 'chuồng Bò', label: 'BÒ' },
    { kind: 'pig', name: 'chuồng Lợn', label: 'LỢN' },
    { kind: 'chicken', name: 'chuồng Gà', label: 'GÀ' },
    { kind: 'capy', name: 'chuồng Capi', label: 'CAPI' },
  ].map((q, i) => { const x0 = PEN.x0 + i * (PEN_W + PEN_GAP), x1 = x0 + PEN_W; return { ...q, x0, x1, cx: Math.round((x0 + x1) / 2) }; });
  const at = (a, x, y) => x >= 0 && y >= 0 && x < MW && y < MH && a[y][x] ? 1 : 0;
  const SEASON_PAL = {
    spring: { base: '#84bd68', d: '#75ad5a', hi: '#9cd47f', speck: ['#f7c2d2', '#ffe88c', '#f5fff0'], pond: '#5ba8cc', pondR: '#79c2e0', pondE: '#3a7591', pondH: '#b8ecff', path: '#d4b282', pathD: '#b99464', pathH: '#e6c89c', pathE: '#7a593a', farmTrim: '#6ea352' },
    summer: { base: '#6eb352', d: '#5ea042', hi: '#86c968', speck: ['#f5ffe8', '#bfe88b', '#ffe97a'], pond: '#4595c4', pondR: '#68b4de', pondE: '#2b668a', pondH: '#aee2ff', path: '#d9b784', pathD: '#bf9966', pathH: '#edd0a2', pathE: '#7d5a3b', farmTrim: '#5c9642' },
    autumn: { base: '#c9a661', d: '#b89350', hi: '#dbbc79', speck: ['#db7939', '#f2bf52', '#ad572b'], pond: '#5e8ea6', pondR: '#82b0c7', pondE: '#3e6275', pondH: '#b8dae8', path: '#b88e5f', pathD: '#9c7348', pathH: '#cca678', pathE: '#63442a', farmTrim: '#ab8748' },
    winter: { base: '#dce8f2', d: '#cfdeeb', hi: '#eff6fc', speck: ['#c1d4e6', '#ffffff', '#e6f0f8'], pond: '#7ab8d9', pondR: '#9ad0eb', pondE: '#4b7e99', pondH: '#e3f6ff', path: '#c9a882', pathD: '#b08c66', pathH: '#dec19e', pathE: '#6e523a', farmTrim: '#c5d7e6' },
  };
  const renderSeasonGround = (sk) => {
    const [cv, cx] = mk(W, H);
    const pal = SEASON_PAL[sk] || SEASON_PAL.winter;
    let ls = 17; const lrnd = () => (ls = (ls * 16807) % 2147483647) / 2147483647;

    // nền cỏ/tuyết, đường cuội và hồ vẽ từng điểm ảnh (xem terrain.js)
    cx.drawImage(terrain.paint(pal, sk), 0, 0);

    // không còn khu trồng riêng đóng rào sẵn: người chơi tự cuốc đất ở bất cứ đâu và mua hàng rào riêng

    // === 5 CHUỒNG THÚ TÁCH RIÊNG ĐỀU NHAU (cỏ sạch thoáng, bỏ nền đen & bỏ ô nâu ở cổng) ===
    for (const q of PENS) {
      if (q.kind !== 'dog') {
        for (let i = 0; i < 14; i++) R(cx, '#e3c782', q.x0 + 16 + ((i * 41) % (q.x1 - q.x0 - 32)), PEN.y0 + 38 + ((i * 23) % (PEN.y1 - PEN.y0 - 54)), 3 + (i % 2), 1);
      }
    }
    for (const q of PENS) {
      const t = pixText(q.label, '#fff6dc', 6, true);
      const sw = t.width + 6, sh = 9, sx0 = Math.round(q.cx - sw / 2), sy0 = PEN.y0 - 12;
      R(cx, '#2b1d14', sx0, sy0, sw, sh); R(cx, '#7c4c29', sx0 + 1, sy0 + 1, sw - 2, sh - 2); cx.drawImage(t, sx0 + 3, sy0 + 1);
    }

    drawRail(cx, W); for (const st of STATIONS) drawPlatform(cx, st.x);
    return cv;
  };
  // mỗi mùa chỉ vẽ lần đầu khi cần tới (vẽ điểm ảnh cả bản đồ khá tốn)
  const grounds = {};
  for (const sk of ['spring', 'summer', 'autumn', 'winter']) { let cv = null; Object.defineProperty(grounds, sk, { enumerable: true, get: () => cv || (cv = renderSeasonGround(sk)) }); }
  const ground = grounds.winter;
  const props = [], solids = [], glows = [], benches = [];
  const add = (img, fx, fy, tex, label, labelDy, scale = 1) => { const o = { img, tex, label, labelDy, scale, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy }; props.push(o); return o; };
  const solid = (x, y, w, h) => { const s = { x, y, w, h }; solids.push(s); return s; };
  const RED = ['#c0473a', '#a53a30', '#7f2b25'], BLUE = ['#4f77a8', '#3f6290', '#2f4a70'], GREEN = ['#4e8a5a', '#3f7249', '#2e5436'];
  const buildings = [
    // Hàng 1 — Khu Nhà Ở & Biệt Thự (Bắc, baseY = 256, mỗi nhà 1 lô rào vuông riêng cách thoáng 32–48px)
    { img: villaModern(7, '#efe8dc', '#4a5d73', 'BIỆT THỰ A'), tex: 'house_villa_a', w: 127, left: 688, top: 134, base: 122, tall: true, label: 'BIỆT THỰ A' },
    { img: townhouse(8, BLUE, 'BIỆT THỰ B'), tex: 'house_villa_b', w: 109, left: 880, top: 120, base: 136, tall: true, label: 'BIỆT THỰ B' },
    { img: townhouse(9, RED, 'NHÀ CHẺO'), tex: 'house_home', w: 131, left: 1086, top: 120, base: 136, home: true, tall: true, label: 'NHÀ CHẺO' },
    { img: apartment(7, '#e8dac4', '#4f6d8a', 'CĂN HỘ A'), tex: 'house_apartment', w: 133, left: 1296, top: 86, base: 170, tall: true, label: 'CĂN HỘ A' },
    { img: villaModern(7, '#e3e8ee', '#3d5466', 'NHÀ PHỐ'), tex: 'house_villa_a', w: 127, left: 1504, top: 134, base: 122, tall: true, label: 'NHÀ PHỐ' },
    // Hàng 2 — Dãy Phố Giữa (baseY = 468, mỗi quán 1 lô rào vuông riêng thoáng rộng)
    { img: rowHouseH(10, GREEN, 'QUÁN BIA'), tex: 'house_row', w: 224, left: 432, top: 340, base: 128, tall: true, label: 'QUÁN BIA' },
    { img: shopHouse(6, '#d85678', '#fff4f7', '#fae8ec', 'HOA TƯƠI'), tex: 'house_flower', w: 104, left: 720, top: 336, base: 132, tall: true, label: 'HOA TƯƠI' },
    { img: shopHouse(6, '#48a68a', '#f2fcf8', '#f5e8d0', 'TRÀ SỮA'), tex: 'house_boba', w: 111, left: 888, top: 336, base: 132, tall: true, label: 'TRÀ SỮA' },
    { img: shopHouse(7, '#5c3c24', '#f2e0c4', '#e8cfae', 'CÀ PHÊ'), tex: 'house_cafe', w: 106, left: 1216, top: 336, base: 132, cafe: true, tall: true, label: 'CÀ PHÊ' },
    { img: shopHouse(7, '#c46247', '#fff2df', '#f4e4c8', 'NỘI THẤT'), tex: 'house_furniture', w: 105, left: 1384, top: 336, base: 132, furn: true, tall: true, label: 'NỘI THẤT' },
    { img: cabin(7, BLUE, 'TIỆM BÁNH'), tex: 'house_bakery', w: 90, left: 1560, top: 381, base: 87, label: 'TIỆM BÁNH' },
    { img: cabin(7, GREEN, 'KHO'), tex: 'house_storage', w: 100, left: 1720, top: 381, base: 87, label: 'KHO' },
    // Hàng 3 — Phố Thương Mại Nam (baseY = 648, mỗi tiệm 1 lô rào vuông tách bạch)
    { img: shopHouse(6, '#e08b3b', '#fff6e6', '#f2e2c4', 'TẠP HOÁ'), tex: 'house_grocery', w: 113, left: 880, top: 516, base: 132, tall: true, label: 'TẠP HOÁ' },
    { img: shopHouse(8, '#3b74b8', '#f4f8ff', '#e8eef5', 'SIÊU THỊ'), tex: 'house_market', w: 140, left: 1232, top: 516, base: 132, tall: true, label: 'SIÊU THỊ' },
    { img: shopHouse(6, '#3f9c6b', '#f2fff6', '#eaf5ee', 'NHÀ THUỐC'), tex: 'house_pharmacy', w: 106, left: 1440, top: 516, base: 132, tall: true, label: 'NHÀ THUỐC' },
    { img: apartment(7, '#e6d8c3', '#5c7894', 'CHUNG CƯ'), tex: 'house_apartment', w: 133, left: 1616, top: 478, base: 170, tall: true, label: 'CHUNG CƯ' },
  ];
  const zones = [];
  let door = null, cafeDoor = null, furnDoor = null;
  const shopDoors = [], SHOP_BY_TEX = Object.fromEntries(Object.entries(SHOPS).map(([id, sh]) => [sh.tex, id]));
  for (const b of buildings) {
    const wb = b.base || 87;
  const REAL_TEX_W = {'house_home': 131, 'house_cafe': 112, 'house_furniture': 112, 'house_villa_a': 109, 'house_villa_b': 99, 'house_apartment': 98, 'house_row': 222, 'house_storage': 79, 'house_flower': 111, 'house_boba': 102, 'house_grocery': 114, 'house_market': 142, 'house_pharmacy': 110, 'house_bakery': 96};
    const bw = b.w || b.img.width;
    const realW = (b.tex && REAL_TEX_W[b.tex]) ? REAL_TEX_W[b.tex] : bw;
    const footW = Math.max(24, realW - 10);
    const footH = Math.min(28, Math.max(18, Math.round(wb * 0.28)));
    const cx = b.left + bw / 2;
    const by = b.top + wb;
    props.push({ img: b.img, tex: b.tex, x: b.left, y: b.top, sy: by, cx: Math.round(cx), label: b.label, isBuildingSign: true });
    solid(Math.round(cx - footW / 2), by - footH, footW, footH);
    zones.push({ x: b.left - 18, y: b.top - 12, w: bw + 36, h: wb + 40 });
    const wx = b.left + bw / 2;
    if (b.home) door = { x: wx, base: b.top + wb };
    if (b.cafe) cafeDoor = { x: wx, base: b.top + wb };
    if (b.furn) furnDoor = { x: wx, base: b.top + wb };
    if (SHOP_BY_TEX[b.tex]) shopDoors.push({ id: SHOP_BY_TEX[b.tex], x: wx, base: b.top + wb });
    const w = bw - 2, wy = b.top + wb - 23;
    glows.push({ x: b.left + 24, y: wy, r: 22, c: 0 }, { x: b.left + w - 21, y: wy, r: 22, c: 0 }, { x: wx - 10, y: wy + 6, r: 14, c: 0 });
    if (b.tall) glows.push({ x: b.left + 28, y: b.top + wb - 66, r: 20, c: 0 }, { x: b.left + w - 28, y: b.top + wb - 66, r: 20, c: 0 });
  }
  zones.push({ x: 1182, y: 700, w: 672, h: 142 }, { x: 448, y: 506, w: 380, h: 204 }, { x: 1064, y: 570, w: 200, h: 150 }, { x: 1024, y: 250, w: 260, h: 206 });
  zones.push({ x: 384, y: RAIL_Y - 60, w: W, h: 80 });
  for (const t of TORII) zones.push({ x: t.x - 60, y: t.y - 40, w: 120, h: 60 });
  // Chừa trước vùng rào vuông của từng nhà, công viên & nông trại để cây ngẫu nhiên không mọc đè hàng rào
  for (const b of buildings) {
    const bw = b.w || 108, wb = b.base || 120;
    const x0 = Math.floor((b.left - 16) / 16) * 16;
    const x1 = Math.ceil((b.left + bw + 16) / 16) * 16;
    const y0 = Math.floor((b.top + wb - 48) / 16) * 16;
    const y1 = Math.ceil((b.top + wb + 12) / 16) * 16;
    zones.push({ x: x0 - 12, y: y0 - 12, w: (x1 - x0) + 40, h: (y1 - y0) + 40 });
  }
  zones.push({ x: 436, y: 516, w: 404, h: 196 }); // PARK
  zones.push({ x: PEN.x0 - 12, y: PEN.y0 - 20, w: PEN.x1 - PEN.x0 + 24, h: PEN.y1 - PEN.y0 + 36 }); // PEN
  zones.push({ x: 1876, y: 532, w: 264, h: 184 }); // FARM (Đông Nam)
  // Chừa trước vùng cho toàn bộ tiểu cảnh cố định (giếng, đá, biển báo, bảng note, ghế, xe hoa, thùng gỗ, hòm thư) để cây/deco ngẫu nhiên không mọc đè
  zones.push(
    { x: 944, y: 312, w: 164, h: 52 },  // đá r1, giếng w2, biển KHU BIỆT THỰ, quà
    { x: 1206, y: 238, w: 48, h: 48 },   // đá r2
    { x: 1178, y: 316, w: 52, h: 48 },   // bảng note
    { x: 836, y: 314, w: 42, h: 42 },   // hòm thư 2
    { x: 1066, y: 240, w: 38, h: 40 },   // hòm thư 1
    { x: 824, y: 520, w: 42, h: 160 },  // biển CÔNG VIÊN CHẺO, xe hoa, thùng rác
    { x: 1150, y: 444, w: 48, h: 48 },   // xe hoa 2
    { x: 1026, y: 576, w: 50, h: 112 },  // thùng c3 & ghế b1/b2
    { x: 1178, y: 520, w: 48, h: 44 },   // biển PHỐ THƯƠNG MẠI
    { x: 1352, y: 524, w: 42, h: 40 },   // thùng rác 1
    { x: 1660, y: 520, w: 62, h: 44 },  // thùng c1, c2
    { x: 1174, y: 694, w: 688, h: 152 }, // KHU CHỢ MỞ RỘNG (SRW)
  );
  const zoneHit = (x, y) => {
    const tx = x / 16 | 0, ty = y / 16 | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (at(path, tx + dx, ty + dy) || at(pond, tx + dx, ty + dy)) return true;
    for (const z of zones) if (x > z.x && x < z.x + z.w && y > z.y && y < z.y + z.h) return true;
    return false;
  };
  const dummyProp = { width: 1, height: 1 };
  const addTex = (tex, fx, fy, scale = 1) => add(dummyProp, fx, fy, tex, null, null, scale);
  const placed = [];
  const tree = (x, y, kind) => {
    const isBig = kind.startsWith('b');
    const stIdx = isBig ? (rnd() < 0.5 ? 0 : 1) : (rnd() < 0.5 ? 2 : 3);
    const p = addTex(`s38_winter_${stIdx}`, x, y, isBig ? 1.0 : 0.96);
    p.seasonTreeIdx = stIdx;
    p.clearable = 'tree';
    p.solid = solid(x - 8, y - 8, 16, 8);
    placed.push([x, y]);
  };
  // Rừng cây dày phía sau bản đồ (Bắc) + khu rừng mở rộng phía Đông (tự đổi màu theo 4 mùa)
  const inSeaArea = (x, y, pad = 42) => x <= SEA.x1 + pad;
  const inAnyPond = (x, y) => inSeaArea(x, y, 28) || PONDS.some(p => {
    const dx = (x - p.cx) / (p.rx + 18), dy = (y - p.cy) / (p.ry + 14);
    return dx * dx + dy * dy < 1;
  });
  const onForestTrail = (x, y, pad = 0) => {
    const tx = x / 16 | 0, ty = y / 16 | 0;
    for (let dy = -pad; dy <= pad; dy++) for (let dx = -pad; dx <= pad; dx++) {
      if (at(path, tx + dx, ty + dy)) return true;
    }
    return false;
  };
  const backHouseHit = (x, y) => buildings.some(b => {
    if (b.top > 180) return false;
    const bw = b.w || 108, wb = b.base || 120;
    return x > b.left - 8 && x < b.left + bw + 8 && y > b.top + 52 && y < b.top + wb + 8;
  });
  // Chỉ dùng cây 4 mùa (s38_*), ưu tiên loại không ra quả (idx 2) và giảm bớt cây ăn quả (0, 1, 3)
  const pickForestTreeIdx = () => {
    const r = rnd();
    if (r < 0.65) return 2;
    if (r < 0.79) return 1;
    if (r < 0.91) return 0;
    return 3;
  };
  const putForestTree = (fx, fy, sc, stIdx) => {
    const fp = addTex(`s38_winter_${stIdx}`, fx, fy, sc);
    fp.seasonTreeIdx = stIdx;
    fp.clearable = 'tree';
    if (fy >= 54) fp.solid = solid(fx - 4, fy - 6, 8, 6);
    placed.push([fx, fy]);
  };
  // 0. Xếp lại đá đường mòn rừng theo nhịp đều, né hồ nước và căn chuẩn ở ngã ba / khúc cua
  const ringJunctions = new Set(['65,6', '123,27']);
  const pairKeys = ['road_stone_pair_1', 'road_stone_pair_2', 'road_stone_pair_3'];
  const isTrail = (tx, ty) => ty >= 0 && ty < MH && tx >= 0 && tx < MW && path[ty][tx] === 2;
  for (let ty = 2; ty < MH - 2; ty++) {
    for (let tx = 2; tx < MW - 2; tx++) {
      if (path[ty][tx] !== 2) continue;
      const fx = tx * 16 + 8, fy = ty * 16 + 16;
      // Không xếp đá đè xuống mặt hồ
      if (pond[ty][tx] || inAnyPond(fx, fy)) continue;
      if (ringJunctions.has(`${tx},${ty}`)) {
        const rp = addTex('road_stone_ring', fx, ty * 16 + 24, 1);
        rp.isGround = true;
        rp.depth = -1500;
        continue;
      }
      // Bỏ qua các ô ngay sát tâm vòng đá để vòng đá tròn gọn, không bị chồng mép
      if (
        (Math.abs(tx - 65) <= 1 && Math.abs(ty - 6) <= 1 && !(tx === 65 && ty === 6)) ||
        (Math.abs(tx - 123) <= 1 && Math.abs(ty - 27) <= 1 && !(tx === 123 && ty === 27))
      ) continue;
      const nH = (isTrail(tx - 1, ty) ? 1 : 0) + (isTrail(tx + 1, ty) ? 1 : 0);
      const nV = (isTrail(tx, ty - 1) ? 1 : 0) + (isTrail(tx, ty + 1) ? 1 : 0);
      const total = nH + nV;
      let key;
      if (total <= 1) {
        // Đầu/cuối đường mòn: đá nhỏ làm điểm kết
        key = 'road_stone_small';
      } else if (nH > 0 && nV > 0) {
        // Khúc cua hoặc giao nhau: đặt viên đá lớn chắc chắn
        key = ((tx + ty) & 1) ? 'road_stone_1' : 'road_stone_2';
      } else if (((tx + ty) & 1) === 0) {
        // Nhịp chẵn trên đoạn thẳng: xen kẽ đá lớn 1 & 2
        key = (((tx >> 1) + (ty >> 1)) & 1) ? 'road_stone_1' : 'road_stone_2';
      } else {
        // Nhịp lẻ trên đoạn thẳng: đá đôi cân đối theo hướng đi
        key = pairKeys[(tx * 3 + ty * 5) % pairKeys.length];
      }
      const sp = addTex(key, fx, fy, 1);
      sp.isGround = true;
      sp.depth = -1500;
    }
  }
  // Chặn cây mọc quá sát hoặc đứng phía Nam đường mòn làm tán cây che khuất lối đi đá cuội
  const coversTrail = (x, y) => {
    const ty0 = Math.max(0, Math.floor((y - 46) / 16));
    const ty1 = Math.min(MH - 1, Math.floor((y + 4) / 16));
    const tx0 = Math.max(0, Math.floor((x - 14) / 16));
    const tx1 = Math.min(MW - 1, Math.floor((x + 14) / 16));
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        if (path[ty][tx] === 2) return true;
      }
    }
    return false;
  };
  const tooCloseTree = (x, y, dx = 28, dy = 22) => placed.some(([a, b]) => Math.abs(a - x) < dx && Math.abs(b - y) < dy);
  // 1. Dải rừng dày phía sau toàn bộ dãy nhà Hàng 1 (Bắc), vẫn giữ coversTrail để lộ rõ đường mòn đá cuội
  const forestRows = [
    { yBase: 24, step: 22, x0: 34, jitterY: 6, sc0: 1.05 },
    { yBase: 44, step: 22, x0: 44, jitterY: 6, sc0: 1.02 },
    { yBase: 64, step: 22, x0: 36, jitterY: 6, sc0: 1.00 },
    { yBase: 86, step: 22, x0: 48, jitterY: 6, sc0: 0.98 },
    { yBase: 108, step: 24, x0: 38, jitterY: 6, sc0: 0.97 },
    { yBase: 130, step: 24, x0: 48, jitterY: 6, sc0: 0.96 },
    { yBase: 152, step: 24, x0: 40, jitterY: 6, sc0: 0.95 },
    { yBase: 174, step: 24, x0: 48, jitterY: 6, sc0: 0.95 },
    { yBase: 196, step: 26, x0: 38, jitterY: 6, sc0: 0.94 },
    { yBase: 220, step: 26, x0: 48, jitterY: 6, sc0: 0.94 },
    { yBase: 244, step: 28, x0: 40, jitterY: 6, sc0: 0.94 },
  ];
  for (let ri = 0; ri < forestRows.length; ri++) {
    const row = forestRows[ri];
    for (let bx = row.x0; bx < W - 12; bx += row.step) {
      if (ri >= 7 && rnd() < 0.04) continue;
      const fx = Math.round(bx + (rnd() - 0.5) * 9);
      const fy = Math.round(row.yBase + (rnd() - 0.5) * row.jitterY);
      if (inAnyPond(fx, fy) || onForestTrail(fx, fy, 0) || coversTrail(fx, fy)) continue;
      if (ri >= 7 && backHouseHit(fx, fy)) continue;
      if (ri >= 8 && zones.some(z => fx > z.x && fx < z.x + z.w && fy > z.y + 44 && fy < z.y + z.h)) continue;
      if (tooCloseTree(fx, fy, 18, 14)) continue;
      putForestTree(fx, fy, row.sc0 + rnd() * 0.14, pickForestTreeIdx());
    }
  }
  // 1b. Lấp đều rừng cây ở góc Tây Bắc cũ (sau khi dời Nông trại sang Đông Nam)
  for (let by = 184; by <= 296; by += 26) {
    const xOff = ((by / 26) | 0) % 2 ? 14 : 0;
    for (let bx = 408 + xOff; bx <= 664; bx += 28) {
      if (rnd() < 0.04) continue;
      const fx = Math.round(bx + (rnd() - 0.5) * 10);
      const fy = Math.round(by + (rnd() - 0.5) * 8);
      if (inAnyPond(fx, fy) || onForestTrail(fx, fy, 0) || coversTrail(fx, fy) || backHouseHit(fx, fy)) continue;
      if (zones.some(z => fx > z.x && fx < z.x + z.w && fy > z.y + 20 && fy < z.y + z.h)) continue;
      if (tooCloseTree(fx, fy, 18, 14)) continue;
      putForestTree(fx, fy, 0.94 + rnd() * 0.16, pickForestTreeIdx());
    }
  }
  // 1c. Lấp cây sát phía sau dãy nhà Hàng 1 (đằng sau giáp rừng), giữ khu đô thị Hàng 2 & 3 thoáng như bình thường
  for (const b of buildings) {
    const bw = b.w || 108, wb = b.base || 120;
    const by = b.top + wb;
    if (by !== 256) continue;
    const backY0 = Math.max(24, b.top - 10);
    const backY1 = b.top + 66;
    for (let fyBase = backY0; fyBase <= backY1; fyBase += 22) {
      const xOff = ((fyBase / 22) | 0) % 2 ? 11 : 0;
      for (let fxBase = b.left - 18 + xOff; fxBase <= b.left + bw + 18; fxBase += 22) {
        const fx = Math.round(fxBase + (rnd() - 0.5) * 8);
        const fy = Math.round(fyBase + (rnd() - 0.5) * 6);
        if (fx < 16 || fx > W - 16 || fy < 22 || fy > RAIL_Y - 50) continue;
        if (inAnyPond(fx, fy) || onForestTrail(fx, fy, 0) || coversTrail(fx, fy)) continue;
        if (tooCloseTree(fx, fy, 18, 14)) continue;
        // cây nằm sát trong mái nhà không gắn va chạm để không kẹt đường phía sau
        const stIdx = pickForestTreeIdx();
        const p = addTex(`s38_winter_${stIdx}`, fx, fy, 0.94 + rnd() * 0.14);
        p.seasonTreeIdx = stIdx;
        p.clearable = 'tree';
        placed.push([fx, fy]);
      }
    }
  }
  // 2. Khu rừng mở rộng bên phía Đông (phủ đều, thưa vừa, chừa thoáng đường mòn & Nông trại mới)
  const clearing = { x: 2180, y: 516, r: 54 };
  for (let by = 136; by < RAIL_Y - 46; by += 32) {
    const xOff = ((by / 32) | 0) % 2 ? 18 : 0;
    for (let bx = 1864 + xOff; bx < W - 16; bx += 36) {
      if (rnd() < 0.08) continue;
      const fx = Math.round(bx + (rnd() - 0.5) * 12);
      const fy = Math.round(by + (rnd() - 0.5) * 10);
      if (inAnyPond(fx, fy) || onForestTrail(fx, fy, 0) || coversTrail(fx, fy)) continue;
      if (fx > 1876 && fx < 2140 && fy > 532 && fy < 716) continue;
      if (Math.hypot(fx - clearing.x, fy - clearing.y) < clearing.r) continue;
      if (zoneHit(fx, fy) && fx < 1894) continue;
      if (tooCloseTree(fx, fy)) continue;
      putForestTree(fx, fy, 0.92 + rnd() * 0.2, pickForestTreeIdx());
    }
  }
  // 2a. Đặt đèn đường soi sáng dọc lối mòn rừng (thay cho cây sát mép để lối đi thoáng & sáng ấm)
  const trailLampImg = lamp();
  const trailLamps = [
    [64, 17], [66, 13], [64, 9],
    [64, 5], [66, 7],
    [58, 5], [51, 6], [44, 6], [37, 7], [31, 7],
    [73, 5], [80, 4], [88, 5], [96, 5], [104, 6], [113, 7], [120, 8], [128, 11], [136, 13],
    [118, 29], [124, 26], [127, 21],
    [131, 27], [137, 31], [139, 38], [133, 45], [122, 46],
    [137, 18],
  ];
  const trailLampCoords = [];
  for (const [ltx, lty] of trailLamps) {
    const lx = ltx * 16 + 8, ly = lty * 16 + 14;
    if (inAnyPond(lx, ly) || backHouseHit(lx, ly)) continue;
    const lp = add(trailLampImg, lx, ly, 'lamp_post');
    lp.solid = solid(lx - 2, ly - 3, 4, 3);
    glows.push({ x: lx, y: ly - 31, r: 52, c: 0 });
    placed.push([lx, ly]);
    trailLampCoords.push([lx, ly]);
  }
  // 2b. Trồng cây dọc hai bên đường mòn đá cuội (chừa khoảng nhìn thấy đường rõ & chừa đèn sáng)
  for (let ty = 3; ty < MH - 6; ty++) {
    for (let tx = 3; tx < MW - 2; tx++) {
      if (path[ty][tx] !== 2) continue;
      for (const side of [-1, 1]) {
        if (rnd() > 0.35) continue;
        const ox = tx * 16 + 8 + (rnd() - 0.5) * 10;
        const oy = ty * 16 + 8 + side * (side < 0 ? 18 + rnd() * 10 : 50 + rnd() * 10);
        if (oy < 18 || oy > RAIL_Y - 50 || ox < 16 || ox > W - 16) continue;
        if (inAnyPond(ox, oy) || backHouseHit(ox, oy) || onForestTrail(ox, oy, 0) || coversTrail(ox, oy)) continue;
        if (ox > 1876 && ox < 2140 && oy > 532 && oy < 716) continue;
        if (Math.hypot(ox - clearing.x, oy - clearing.y) < clearing.r) continue;
        if (trailLampCoords.some(([lx, ly]) => Math.hypot(lx - ox, ly - oy) < 28)) continue;
        if (tooCloseTree(ox, oy, 34, 26)) continue;
        putForestTree(Math.round(ox), Math.round(oy), 0.94 + rnd() * 0.16, pickForestTreeIdx());
      }
    }
  }
  // 3. Đã dọn hết đá, bụi rậm, gốc cây, nấm & hoa dọc đường mòn rừng để lối đi thông thoáng tuyệt đối
  // Góc nghỉ nhỏ giữa rừng Đông (ghế gỗ + đèn đá ấm)
  { const fc = add(dummyProp, clearing.x, clearing.y, 'fr_bench'); fc.solid = solid(clearing.x - 16, clearing.y - 12, 32, 12); benches.push({ x: clearing.x, y: clearing.y }); }
  { const fl = addTex('prop_stone_lantern', clearing.x + 28, clearing.y - 2, 0.95); fl.solid = solid(clearing.x + 21, clearing.y - 10, 14, 10); glows.push({ x: clearing.x + 28, y: clearing.y - 18, r: 28, c: 0 }); }
  { const fl2 = addTex('prop_stone_lantern', clearing.x - 28, clearing.y - 2, 0.95); fl2.solid = solid(clearing.x - 35, clearing.y - 10, 14, 10); glows.push({ x: clearing.x - 28, y: clearing.y - 18, r: 28, c: 0 }); }
  // Rải 42 cây từ 12 mẫu PNG khắp khuôn viên, chừa lối đi & khu nhà thoáng đãng
  let cnt = 0;
  for (let k = 0; k < 1400 && cnt < 42; k++) {
    const x = 428 + rnd() * (W - 472), y = 76 + rnd() * (H - 160);
    if (zoneHit(x, y) || hit(solids, x, y, 22, 16) || placed.some(([a, b]) => Math.abs(a - x) < 56 && Math.abs(b - y) < 38)) continue;
    tree(x, y, rnd() < .52 ? 'b' : 's'); cnt++;
  }
  // Bổ sung lau sậy, liễu rủ & đèn đá rêu (PNG) quanh 3 hồ nước
  for (const p of PONDS) {
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.35;
      const rx = Math.round(p.cx + Math.cos(ang) * (p.rx + 4));
      const ry = Math.round(p.cy + Math.sin(ang) * (p.ry + 4));
      if (rx > 408 && rx < W - 24 && ry > 40 && ry < RAIL_Y - 58) { const rp = addTex('prop_reeds', rx, ry, 0.95); rp.clearable = 'reeds'; }
    }
    const wx = Math.round(p.cx - p.rx - 14), wy = Math.round(p.cy - 12);
    if (wx > 420 && wy > 64 && !zoneHit(wx, wy)) { const wp = addTex('s38_winter_1', wx, wy, 0.98); wp.seasonTreeIdx = 1; wp.clearable = 'tree'; wp.solid = solid(wx - 4, wy - 6, 8, 6); placed.push([wx, wy]); }
    const lx = Math.round(p.cx + p.rx + 14), ly = Math.round(p.cy - 6);
    if (lx < W - 28 && ly > 64 && !zoneHit(lx, ly)) { const lp = addTex('prop_stone_lantern', lx, ly, 0.95); lp.solid = solid(lx - 4, ly - 4, 8, 5); glows.push({ x: lx, y: ly - 16, r: 24, c: 0 }); }
  }
  // Cầu gỗ bến cá & thuyền neo dọc bãi biển cát vàng mạn trái
  { const pier = addTex('ff_pier', 376, 496, 0.92); pier.isGround = true; pier.depth = -1200; }
  { const b1 = addTex('ff_boat_water', 316, 466, 0.68); b1.solid = solid(294, 454, 44, 18); }
  { const b2 = addTex('ff_boat_water', 298, 650, 0.66); b2.solid = solid(276, 638, 44, 18); }
  { const b3 = addTex('ff_boat_water', 310, 262, 0.62); b3.solid = solid(290, 250, 40, 18); }
  // một cây thông Noel khổng lồ duy nhất ở giữa quảng trường
  { const gp = add(giantPine(), 1152, 646, 'prop_giant_pine'); gp.solid = solid(1134, 632, 36, 16); }
  glows.push({ x: 1152, y: 582, r: 80, c: 1 });
  { const g1 = add(gifts(), 1124, 650, 'prop_gifts'); g1.solid = solid(1112, 640, 24, 10); }
  { const g2 = add(gifts(), 1180, 652, 'prop_gifts'); g2.solid = solid(1168, 642, 24, 10); }
  add(gifts(), 1138, 660, 'prop_gifts'); add(gifts(), 1168, 660, 'prop_gifts');
  // Chuồng Chẻo đặt gọn 2 nhà chó sát vách sau, chừa sân rộng phía trước cho các bé đi dạo
  const kn = [['#e7c28a', '#cf9f5e', '#a8763a'], ['#e0e6ee', '#b9c4d4', '#8b97ad']];
  for (let i = 0; i < 2; i++) {
    const kx = 468 + i * 40, ky = 758;
    const kp = add(kennel(kn[i]), kx, ky, 'prop_doghouse');
    kp.solid = solid(kx - 14, ky - 16, 28, 16);
  }
  const lampImg = lamp(); const lampAt = (x, y) => { const lp = add(lampImg, x, y, 'lamp_post'); lp.solid = solid(x - 2, y - 3, 4, 3); glows.push({ x, y: y - 31, r: 36, c: 0 }); };
  for (const x of [474, 648, 814, 938, 1500, 1812]) lampAt(x, 476);
  for (const x of [1360, 1728]) lampAt(x, 544);
  for (const y of [340, 396, 540, 760]) { lampAt(1122, y); lampAt(1182, y); }
  // === HỆ THỐNG HÀNG RÀO VUÔNG VẮN CRAFTPIX (dùng đúng VL bên trái & VR bên phải từ PNG/exterior.png) ===
  const addSquareYard = (x0, y0, x1, y1, gateCheck = () => false, addDividers = []) => {
    const tx0 = Math.round(x0 / 16), ty0 = Math.round(y0 / 16);
    const tx1 = Math.round(x1 / 16), ty1 = Math.round(y1 / 16);
    const putF = (tx, ty, tex, isSolid = true) => {
      if (tx < 1 || ty < 1 || tx >= MW - 1 || ty >= MH - 1) return;
      const fp = add(dummyProp, tx * 16 + 8, ty * 16 + 16, tex, null, null, 1);
      if (!isSolid) return;
      // Hitbox sát đúng phần gỗ thật của từng mảnh rào để đi lọt khe giữa các nhà
      if (tex === 'ff_at_fence_5' || tex === 'ff_at_fence_6' || tex === 'ff_at_fence_3') {
        fp.solid = solid(tx * 16 + 9, ty * 16 + 2, 6, 14);
      } else if (tex === 'ff_at_fence_5_r' || tex === 'ff_at_fence_12' || tex === 'ff_at_fence_9') {
        fp.solid = solid(tx * 16 + 1, ty * 16 + 2, 6, 14);
      } else {
        fp.solid = solid(tx * 16, ty * 16 + 6, 16, 8);
      }
    };
    // 4 góc chuẩn Craftpix
    putF(tx0, ty0, 'ff_at_fence_6', true);  // NW
    putF(tx1, ty0, 'ff_at_fence_12', true); // NE
    putF(tx0, ty1, 'ff_at_fence_3', true);  // SW
    putF(tx1, ty1, 'ff_at_fence_9', true);  // SE
    // Cạnh trên & dưới
    for (let tx = tx0 + 1; tx < tx1; tx++) {
      if (gateCheck(tx, ty0)) putF(tx, ty0, 'ff_fence_gate', false);
      else putF(tx, ty0, 'ff_at_fence_10', true);
      if (gateCheck(tx, ty1)) putF(tx, ty1, 'ff_fence_gate', false);
      else putF(tx, ty1, 'ff_at_fence_11', true);
    }
    // Cạnh trái dùng VL (ff_at_fence_5) & cạnh phải dùng VR (ff_at_fence_5_r) thẳng tắp
    for (let ty = ty0 + 1; ty < ty1; ty++) {
      if (gateCheck(tx0, ty)) putF(tx0, ty, 'ff_fence_gate', false);
      else putF(tx0, ty, 'ff_at_fence_5', true);
      if (gateCheck(tx1, ty)) putF(tx1, ty, 'ff_fence_gate', false);
      else putF(tx1, ty, 'ff_at_fence_5_r', true);
    }
    // Vách ngăn dọc bên trong (dùng cho 4 chuồng gia súc)
    for (const divX of addDividers) {
      const dtx = Math.round(divX / 16);
      for (let ty = ty0 + 1; ty < ty1; ty++) putF(dtx, ty, 'ff_at_fence_5', true);
    }
    zones.push({ x: tx0 * 16 - 8, y: ty0 * 16 - 8, w: (tx1 - tx0) * 16 + 32, h: (ty1 - ty0) * 16 + 32 });
  };

  // 1. MỖI NGÔI NHÀ 1 LÔ RÀO VUÔNG RIÊNG BIỆT (4 cạnh kín, cổng mặt tiền rộng 3 ô thẳng cửa)
  for (const b of buildings) {
    const bw = b.w || 108;
    const wb = b.base || 120;
    const x0 = Math.floor((b.left - 16) / 16) * 16;
    const x1 = Math.ceil((b.left + bw + 16) / 16) * 16;
    const y0 = Math.floor((b.top + wb - 48) / 16) * 16;
    const y1 = Math.ceil((b.top + wb + 12) / 16) * 16;
    const gateCx = b.home ? Math.round((b.left + bw / 2 + 34) / 16) : Math.round((b.left + bw / 2) / 16);
    const ty1 = Math.round(y1 / 16);
    addSquareYard(x0, y0, x1, y1, (tx, ty) => ty === ty1 && Math.abs(tx - gateCx) <= 1);
  }

  // 2. (Đã gộp ô Chẻo về dãy 5 chuồng đều nhau phía dưới để không quá rộng so với các loài khác)

  // 3. 5 Chuồng thú tách riêng đều nhau (CHẺO | BÒ | LỢN | GÀ | CAPI, mỗi chuồng 1 hàng rào vuông riêng + cổng Nam rộng 3 ô)
  for (const q of PENS) {
    const gtx = Math.round(q.cx / 16), ty1 = Math.round(PEN.y1 / 16);
    addSquareYard(q.x0, PEN.y0, q.x1, PEN.y1, (tx, ty) => ty === ty1 && Math.abs(tx - gtx) <= 1);
  }

  // 4. Khu Nông trại mới ở góc Đông Nam (rào vuông kín 1504..1744 x 544..704)
  addSquareYard(1888, 544, 2128, 704, (tx, ty) =>
    (ty === Math.round(544 / 16) && tx >= 124 && tx <= 126) ||
    (ty === Math.round(704 / 16) && tx >= 124 && tx <= 126) ||
    (tx === Math.round(1888 / 16) && ty >= 38 && ty <= 39)
  );

  // biển phân khu đô thị rõ ràng
  const signPosts = [
    ['KHU BIỆT THỰ', 1076, 336],
    ['PHỐ THƯƠNG MẠI', 1200, 542],
    ['KHU CHUỒNG THÚ', 416, 740],
    ['KHU NÔNG TRẠI', 1876, 636],
  ];
  for (const [label, sx, sy] of signPosts) {
    const sp = add(zoneSign(label), sx, sy, 'prop_signpost');
    sp.solid = solid(sx - 4, sy - 6, 8, 6);
  }
  const deco = [
    [null, 5, 14, 14, 'cp_barrel', null],
    [null, 4, 22, 18, 'cp_crates', null],
    [null, 4, 32, 12, 'fr_bench', null],
    [null, 8, 32, 22, 'cp_bush_1', 'bush'],
    [null, 7, 26, 18, 'cp_bush_2', 'bush'],
    [null, 5, 30, 22, 'cp_rock_1', 'rock'],
    [null, 4, 28, 18, 'cp_rock_2', 'rock'],
    [null, 4, 26, 20, 'cp_rock_blue', 'rock'],
    [null, 5, 26, 14, 'cp_stump_1', 'stump'],
    [null, 4, 32, 18, 'cp_stump_2', 'stump'],
    [null, 6, 32, 14, 'cp_log', 'log'],
    [null, 4, 18, 10, 's38_winter_3', 'tree'],
    [null, 5, 14, 8, 'prop_birdhouse', 'birdhouse'],
    [null, 6, 14, 10, 'prop_stone_lantern', null],
  ];
  for (const [fn, n, w, h, tex, clearKind] of deco) {
    const img = fn ? fn() : dummyProp; let c = 0;
    for (let k = 0; k < 600 && c < n; k++) {
      const x = 444 + rnd() * (W - 504), y = 90 + rnd() * (H - 140);
      if (zoneHit(x, y) || hit(solids, x, y, Math.max(12, w / 2 + 6), Math.max(10, h + 6)) || placed.some(([a, b]) => Math.abs(a - x) < 34 && Math.abs(b - y) < 22)) continue;
      const dp = add(img, x, y, tex);
      const ds = solid(x - w / 2, y - h, w, h);
      dp.solid = ds;
      if (clearKind) { dp.clearable = clearKind; }
      placed.push([x, y]); c++;
      if (tex === 'fr_bench') benches.push({ x: Math.round(x), y: Math.round(y) });
      if (tex === 'prop_stone_lantern') glows.push({ x, y: y - 16, r: 24, c: 0 });
    }
  }
  // Cụm hoa cúc, oải hương & nấm PNG đi xuyên qua được (không chặn đường)
  const walkableTex = [['prop_flowers_daisy', 'flower'], ['prop_flowers_lavender', 'flower'], ['cp_mushroom_lg', 'mushroom'], ['cp_mushroom_sm', 'mushroom']];
  for (let k = 0; k < 30; k++) {
    const x = 432 + rnd() * (W - 480), y = 76 + rnd() * (H - 160);
    if (zoneHit(x, y)) continue;
    const [wt, wk] = walkableTex[k % walkableTex.length];
    const wp = addTex(wt, x, y, 0.9);
    wp.clearable = wk;
  }
  { const b1 = add(dummyProp, 1050, 670, 'fr_bench'); b1.solid = solid(1034, 658, 32, 12); benches.push({ x: 1050, y: 670 }); }
  { const b2 = add(dummyProp, 1050, 634, 'fr_bench'); b2.solid = solid(1034, 622, 32, 12); benches.push({ x: 1050, y: 634 }); }
  add(gifts(), 1108, 336, 'prop_gifts');
  for (const [mx, my] of [[1084, 260], [856, 336]]) { const mp = add(dummyProp, mx, my, 'prop_mailbox'); mp.solid = solid(mx - 6, my - 8, 12, 8); }
  for (const [fx, fy] of [[842, 566], [1174, 468]]) { const fp = add(dummyProp, fx, fy, 'prop_flower_cart', null, null, 0.82); fp.solid = solid(fx - 12, fy - 14, 24, 14); }
  { const c1 = add(dummyProp, 1680, 544, 'ff_crate_1', null, null, 0.56); c1.solid = solid(1672, 530, 16, 14); }
  { const c2 = add(dummyProp, 1700, 544, 'ff_crate_2', null, null, 0.56); c2.solid = solid(1692, 530, 16, 14); }
  { const c3 = add(dummyProp, 1052, 598, 'ff_crate_3', null, null, 0.56); c3.solid = solid(1044, 584, 16, 14); }
  for (const [tx, ty] of [[1372, 544], [842, 592], [842, 652]]) { const tp = add(dummyProp, tx, ty, 'prop_trash_bin'); tp.solid = solid(tx - 6, ty - 10, 12, 10); }
  // đồ trang trí nông trại kiểu Stardew Valley (căn gọn tránh đè hàng rào)
  { const s1 = add(dummyProp, 1920, 628, 'cp_scarecrow', null, null, 0.88); s1.solid = solid(1910, 616, 20, 12); }
  { const s2 = add(dummyProp, 2014, 652, 'cp_scarecrow', null, null, 0.82); s2.solid = solid(2004, 640, 20, 12); }
  { const w1 = add(dummyProp, 2074, 618, 'cp_well', null, null, 0.92); w1.solid = solid(2058, 594, 32, 24); }
  { const c4 = add(dummyProp, 1920, 696, 'cp_crates', null, null, 0.88); c4.solid = solid(1910, 680, 20, 16); }
  // đá & giếng cảnh quan Craftpix gần Công viên và Nhà Chẻo (tách thoáng khỏi nhau & biển báo, hitbox phủ kín thân đá/giếng để không chui vào trong)
  { const w2 = add(dummyProp, 1024, 344, 'cp_well', null, null, 0.82); w2.solid = solid(1009, 322, 30, 22); }
  { const r1 = add(dummyProp, 972, 344, 'cp_rock_1', null, null, 0.95); r1.solid = solid(957, 322, 30, 22); }
  { const r2 = add(dummyProp, 1230, 262, 'cp_rock_blue', null, null, 0.95); r2.solid = solid(1217, 242, 26, 20); }
  // bỏ va chạm hàng rào cứng quanh dãy chuồng để người chơi tự do mua & đặt rào mới
  // kho thóc ngay góc trên nông trại & 4 máng ăn riêng theo giống
  const silo = { x: 1940, y: 576 };
  const well = { x: 2074, y: 618 };
  const LIVESTOCK_PENS = PENS.filter(q => q.kind !== 'dog');
  const troughs = LIVESTOCK_PENS.map(q => ({ kind: q.kind, name: q.name, x: q.cx, y: PEN.y0 + 36 }));
  const pens = LIVESTOCK_PENS.map(q => ({ kind: q.kind, x0: q.x0 + 16, x1: q.x1 - 16, y0: PEN.y0 + 48, y1: PEN.y1 - 10 }));
  const trough = troughs[0];
  { const sl = add(dummyProp, silo.x, silo.y, 'prop_grain_silo'); sl.solid = solid(silo.x - 27, silo.y - 24, 54, 24); }
  for (const tr of troughs) { const tp = add(dummyProp, tr.x, tr.y, 'prop_trough'); tp.solid = solid(tr.x - 18, tr.y - 10, 36, 10); }
  // bảng note đặt ngay lối vào nhà
  const board = { x: 1202, y: 340 };
  { const bd = add(noticeBoard(), board.x, board.y, 'prop_notice_board'); bd.solid = solid(board.x - 16, board.y - 10, 32, 10); }
  // cửa hàng gia súc chi tiết, nhộn nhịp ngay cạnh dãy chuồng (sát chuồng Capi)
  const livestockShop = { x: 1280, y: 798, stallX: 1280, stallY: 794 };
  { const ls = add(dummyProp, livestockShop.stallX, livestockShop.stallY, 'prop_livestock_stall', 'TIỆM GIA SÚC', 82, 1); ls.solid = solid(livestockShop.stallX - 64, livestockShop.stallY - 32, 128, 30); }
  // === KHU CHỢ TRẠI CHẺO MỞ RỘNG (DÙNG TRỌN BỘ SRW MARKETPLACE, x: 1182..1852, y: 700..836) ===
  { const sg = add(zoneSign('KHU CHỢ'), 1200, 732, 'prop_signpost'); sg.solid = solid(1196, 726, 8, 6); }
  const mkProp = (tex, x, y, sc = 1, w = 22, h = 16) => {
    const mp = add(dummyProp, x, y, tex, null, null, sc);
    if (w > 0 && h > 0) mp.solid = solid(Math.round(x - w / 2), Math.round(y - h), w, h);
    return mp;
  };
  // Dãy quầy bạt SRW nhiều màu phía Bắc (tách 3 lớp back/counter/roof để NPC mùa đông đứng giữa quầy đúng chuẩn!)
  const srwStalls = [
    ['orange', 1406, 750],
    ['red',    1498, 750],
    ['pink',   1590, 750],
    ['blue',   1682, 750],
    ['green',  1774, 750],
  ];
  for (const [color, sx, sy] of srwStalls) {
    const b = mkProp(`srw_mkt_back_${color}`, sx, sy, 0.88, 62, 34);
    b.depth = 730;
    const c = mkProp(`srw_mkt_counter_${color}`, sx, sy, 0.88, 0, 0);
    c.depth = 752;
    const r = mkProp(`srw_mkt_roof_${color}`, sx, sy, 0.88, 0, 0);
    r.depth = 754;
  }
  // Rổ quả & đạo cụ nhỏ gọn đặt lệch hai bên quầy, không che NPC bán hàng đứng giữa gian
  mkProp('srw_mkt_crate_apple',   1374, 766, 0.78, 14, 10);
  mkProp('srw_mkt_crate_carrot',  1438, 766, 0.78, 14, 10);
  mkProp('srw_mkt_bucket_water',  1468, 766, 0.82, 12, 10);
  mkProp('srw_mkt_pot_1',         1650, 766, 0.78, 12, 10);
  // Dãy sạp, cây táo chậu, ghế gỗ & sọt hàng phía Nam (giữ không gian thoáng dọc giữa chợ)
  mkProp('srw_mkt_board_note',    1392, 822, 0.88, 36, 14);
  mkProp('srw_mkt_crate_blue',    1442, 822, 0.92, 18, 12);
  mkProp('srw_mkt_crate_green',   1466, 822, 0.92, 18, 12);
  mkProp('srw_mkt_crate_plum',    1490, 822, 0.92, 18, 12);
  { const bn1 = mkProp('srw_mkt_bench', 1550, 820, 0.95, 36, 12); benches.push({ x: 1550, y: 820 }); }
  mkProp('srw_mkt_crate_leek',    1606, 822, 0.88, 18, 14);
  mkProp('srw_mkt_crate_cabbage', 1632, 822, 0.88, 18, 14);
  mkProp('srw_mkt_barrel',        1660, 822, 0.92, 16, 14);
  mkProp('srw_mkt_pot_1',         1684, 822, 0.92, 16, 14);
  { const bn2 = mkProp('srw_mkt_bench', 1738, 820, 0.95, 36, 12); benches.push({ x: 1738, y: 820 }); }
  mkProp('srw_mkt_table_wood',    1804, 822, 0.86, 36, 14);
  // Cây táo chậu & tượng pha lê trang trí 2 đầu chợ Đông–Tây
  mkProp('srw_mkt_tree_apple',    1360, 742, 0.92, 14, 10);
  mkProp('srw_mkt_tree_apple',    1830, 742, 0.92, 14, 10);
  mkProp('srw_mkt_plant_tall',    1832, 820, 0.92, 14, 10);
  mkProp('srw_mkt_crystal_gold',  1836, 774, 0.52, 12, 10);
  mkProp('srw_mkt_crystal_blue',  1836, 798, 0.52, 12, 10);
  // Đèn lồng SRW chiếu sáng dọc 2 hàng chợ
  for (const lx of [1358, 1452, 1544, 1636, 1728, 1818]) {
    mkProp('srw_mkt_lamp_l', lx, 750, 0.82, 8, 8);
    glows.push({ x: lx - 4, y: 726, r: 30, c: 1 });
  }
  for (const lx of [1358, 1518, 1698, 1818]) {
    mkProp('srw_mkt_lamp_r', lx, 824, 0.82, 8, 8);
    glows.push({ x: lx + 4, y: 800, r: 28, c: 1 });
  }
  // Biển treo & thùng rác nhỏ gọn
  { const tb = add(dummyProp, 1200, 804, 'prop_trash_bin'); tb.solid = solid(1194, 794, 12, 10); }
  // Giữ vùng trống quanh toàn bộ khu chợ mở rộng khỏi mọc cây đè sạp
  zones.push({ x: 1174, y: 694, w: 688, h: 152 });
  // Đèn lồng ấm quanh Tiệm Gia Súc đầu chợ
  for (const lx of [1228, 1258, 1302, 1332]) glows.push({ x: lx, y: 744, r: 26, c: 1 });
  // cổng torii hai đầu đường chính: chỉ hai chân trụ cản đường
  const gate = torii();
  for (const t of TORII) { add(gate, t.x, t.y, 'jp_torii', null, null, 0.82); solid(t.x - 30, t.y - 10, 10, 10); solid(t.x + 20, t.y - 10, 10, 10); }
  // ga tàu: mái, biển tên, đèn lồng đỏ phát sáng
  const stations = STATIONS.map(st => {
    const { img, lanterns } = stationImg(st.name);
    add(img, st.x, RAIL_Y - 30, 'station_roof', st.name, 40, 0.72);
    // Va chạm cứng đúng kích thước cửa ga thu nhỏ (~104px ngang): hai trụ + tường mái sau, chừa lối đi giữa
    solid(st.x - 48, RAIL_Y - 46, 20, 16);
    solid(st.x + 28, RAIL_Y - 46, 20, 16);
    solid(st.x - 48, RAIL_Y - 52, 96, 10);
    for (const lx of lanterns) glows.push({ x: st.x + Math.round(lx * 0.72), y: RAIL_Y - 50, r: 18, c: 2 });
    return { ...st, y: RAIL_Y - 14 };
  });
  // nước chặn đường đi: gộp các ô có nước (>=25% điểm ảnh) theo từng hàng
  for (let ty = 0; ty < MH; ty++) {
    let x0 = -1;
    for (let tx = 0; tx <= MW; tx++) {
      const wet = tx < MW && terrain.pondCover[ty][tx] >= .25;
      if (wet && x0 < 0) x0 = tx;
      if (!wet && x0 >= 0) { solid(x0 * 16, ty * 16 + 8, (tx - x0) * 16, 16); x0 = -1; }
    }
  }
  // chỗ được cuốc: không phải đường, nước, vật cản, sân chuồng, hàng rào, ray tàu hay mép bản đồ
  const NO_TILL = [
    { x: PEN.x0, y: PEN.y0, w: PEN.x1 - PEN.x0, h: PEN.y1 - PEN.y0 }, { x: 468, y: 504, w: 350, h: 200 }, { x: 1182, y: 700, w: 672, h: 142 },
    { x: 0, y: RAIL_Y - 46, w: W, h: H }, { x: 0, y: 0, w: W, h: 48 }, { x: 0, y: 0, w: 24, h: H }, { x: W - 24, y: 0, w: 24, h: H },
  ];
  const canTill = (tx, ty) => {
    if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return false;
    const x = tx * 16, y = ty * 16;
    for (const [ox, oy] of [[8, 8], [2, 2], [13, 2], [2, 13], [13, 13]]) {
      const i = (y + oy) * W + x + ox;
      if (terrain.roadMask[i] || terrain.pondMask[i]) return false;
    }
    if (pond[ty][tx]) return false;
    for (const r of NO_TILL) if (x + 16 > r.x && x < r.x + r.w && y + 16 > r.y && y < r.y + r.h) return false;
    return !hit(solids, x + 8, y + 14, 6, 10);
  };
  const waterNear = (px, py, r) => {
    let best = null, bd = r;
    for (let dy = -r; dy <= r; dy += 3) for (let dx = -r; dx <= r; dx += 3) {
      const x = px + dx | 0, y = py + dy | 0;
      if (x < 0 || y < 0 || x >= W || y >= H || !terrain.pondMask[y * W + x]) continue;
      const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = { x, y }; }
    }
    return best;
  };
  props.sort((a, b) => a.sy - b.sy);
  const lighting = { mode: 'outdoor', glowMax: 0.6, glowOffset: 0 };
  const weather = { type: 'four_seasons', initial: 'spring_calm', autoCycle: true };
  return { ground, grounds, props, solids, glows, lighting, weather, door, cafeDoor, furnDoor, board, livestockShop, stations, silo, well, trough, troughs, pens, canTill, waterNear, shopDoors, benches };
}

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
