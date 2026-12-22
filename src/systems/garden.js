// nông trại kiểu Stardew Valley: cuốc đất ở bất cứ đâu cho phép, gieo hạt, tưới nước rồi thu hoạch.
// Dữ liệu lưu theo từng ô đất 16×16 (khóa "tx,ty"), không còn giới hạn số ô như bản cũ.
export const SEEDS = [
  { kind: 'rice', idx: 12, name: 'Lúa nước (Thóc)', desc: 'Thu hoạch cho +3 Thóc vào kho • Chín sau 45s', grain: 3, price: 6, grow: [18e3, 45e3] },
  { kind: 'corn', idx: 13, cropSheet: [0, 30], name: 'Ngô ngọt', desc: 'Thu hoạch cho +2 Thóc & 10 Xu • Chín sau 65s', grain: 2, price: 8, grow: [25e3, 65e3] },
  { kind: 'wheat', idx: 28, wheatSheet: true, name: 'Lúa mì vàng', desc: 'Thu hoạch cho +3 Thóc vào kho • Chín sau 48s', grain: 3, price: 7, grow: [20e3, 48e3] },
  { kind: 'radish', idx: 14, cropSheet: [0, 8], name: 'Củ cải đỏ', desc: 'Nhỏ giòn chín nhanh • Chín sau 36s', price: 8, grow: [14e3, 36e3] },
  { kind: 'carrot', idx: 15, cropSheet: [0, 6], name: 'Cà rốt', desc: 'Cam tươi ngọt giòn • Chín sau 42s', price: 8, grow: [16e3, 42e3] },
  { kind: 'potato', idx: 16, cropSheet: [0, 0], name: 'Khoai tây', desc: 'Dễ trồng, chắc củ • Chín sau 50s', price: 9, grow: [20e3, 50e3] },
  { kind: 'onion', idx: 17, cropSheet: [0, 13], name: 'Hành tây', desc: 'Củ vàng thơm nức • Chín sau 52s', price: 10, grow: [20e3, 52e3] },
  { kind: 'beet', idx: 18, cropSheet: [0, 9], name: 'Củ dền', desc: 'Đỏ tím bổ dưỡng • Chín sau 56s', price: 11, grow: [22e3, 56e3] },
  { kind: 'cabbage', idx: 19, cropSheet: [1, 6], name: 'Bắp cải xanh', desc: 'Bắp cuộn dày mát mắt • Chín sau 64s', price: 12, grow: [26e3, 64e3] },
  { kind: 'pepper', idx: 20, cropSheet: [0, 19], name: 'Ớt chuông đỏ', desc: 'Sai quả bóng đẹp • Chín sau 68s', price: 13, grow: [28e3, 68e3] },
  { kind: 'eggplant', idx: 21, cropSheet: [1, 16], name: 'Cà tím', desc: 'Tím bóng mọng nước • Chín sau 74s', price: 14, grow: [30e3, 74e3] },
  { kind: 'tomato', idx: 22, cropSheet: [1, 27], name: 'Cà chua', desc: 'Đỏ mọng cả bụi • Chín sau 76s', price: 14, grow: [30e3, 76e3] },
  { kind: 'strawberry', idx: 23, cropSheet: [1, 20], name: 'Dâu tây', desc: 'Ngọt lịm bán được giá • Chín sau 80s', price: 15, grow: [32e3, 80e3] },
  { kind: 'watermelon', idx: 24, cropSheet: [0, 23], name: 'Dưa hấu', desc: 'Trái to giải nhiệt mùa hè • Chín sau 95s', price: 18, grow: [38e3, 95e3] },
  { kind: 'pumpkin', idx: 25, cropSheet: [0, 27], name: 'Bí ngô', desc: 'Bí mùa thu vàng rực • Chín sau 110s', price: 20, grow: [44e3, 110e3] },
  { kind: 'pineapple', idx: 26, cropSheet: [2, 30], name: 'Dứa (Thơm)', desc: 'Cây nhiệt đới quý • Chín sau 125s', price: 22, grow: [50e3, 125e3] },
  { kind: 'coffee', idx: 27, cropSheet: [2, 29], name: 'Cà phê', desc: 'Cây hạt rang thơm lừng • Chín sau 130s', price: 24, grow: [52e3, 130e3] },
  { kind: 'daisy', idx: 2, name: 'Cúc trắng', desc: 'Cúc hoạ mi trong trẻo • Chín sau 38s', price: 9, grow: [15e3, 38e3] },
  { kind: 'cosmos', idx: 0, name: 'Cúc hồng', desc: 'Cánh hồng tươi dịu mắt • Chín sau 50s', price: 10, grow: [20e3, 50e3] },
  { kind: 'daffodil', idx: 1, name: 'Thuỷ tiên vàng', desc: 'Rực nắng, mang lại may mắn • Chín sau 55s', price: 10, grow: [22e3, 55e3] },
  { kind: 'pansy', idx: 7, name: 'Păng-xê tím', desc: 'Cánh bướm tím nhuỵ vàng • Chín sau 58s', price: 10, grow: [24e3, 58e3] },
  { kind: 'poppy', idx: 8, name: 'Anh túc đỏ', desc: 'Đỏ rực nổi bật trên nền đất • Chín sau 62s', price: 11, grow: [26e3, 62e3] },
  { kind: 'tulip', idx: 11, name: 'Tulip hồng', desc: 'Dáng búp thanh lịch mùa xuân • Chín sau 68s', price: 12, grow: [28e3, 68e3] },
  { kind: 'lavender', idx: 3, name: 'Oải hương', desc: 'Tím biếc, thơm dịu nhẹ • Chín sau 78s', price: 12, grow: [32e3, 78e3] },
  { kind: 'lotv', idx: 5, name: 'Linh lan', desc: 'Chuông trắng nhỏ xinh rũ nhẹ • Chín sau 84s', price: 13, grow: [34e3, 84e3] },
  { kind: 'lily', idx: 4, name: 'Bách hợp trắng', desc: 'Thanh tao, cánh xoè rộng • Chín sau 92s', price: 14, grow: [38e3, 92e3] },
  { kind: 'sunflower', idx: 10, name: 'Hướng dương', desc: 'Cao lớn, vàng rực như mặt trời • Chín sau 105s', price: 14, grow: [42e3, 105e3] },
  { kind: 'rose', idx: 9, name: 'Hoa hồng đỏ', desc: 'Cổ điển, lãng mạn • Chín sau 120s', price: 16, grow: [48e3, 120e3] },
  { kind: 'orchid', idx: 6, name: 'Phong lan tím', desc: 'Đài hoa tím hồng rực rỡ • Chín sau 140s', price: 18, grow: [56e3, 140e3] },
];


const SEED_IDX = Object.fromEntries(SEEDS.map(s => [s.kind, s.idx]));
SEED_IDX.sun = 10;

// mốc thời gian (ms) mặc định kể từ lúc được tưới nước: thành cây non rồi chín
export const GROW = [22e3, 55e3];
const SEED_MAP = Object.fromEntries(SEEDS.map(s => [s.kind, s]));
export const growFor = kind => (SEED_MAP[kind] && SEED_MAP[kind].grow) ? SEED_MAP[kind].grow : GROW;
// đất đã cuốc nhưng bỏ trống sẽ tự hồi về nền thường sau khoảng thời gian này (ms)
export const SOIL_DECAY = 120e3;
export const MAX_WATER = 10;

const KEY = 'trai-cheo-garden-v2', OLD_KEY = 'trai-cheo-garden-v1';
// 20 ô cũ của bản đầu (toạ độ pixel) chuyển thành các ô đất 16×16 tương ứng
const OLD_PLOTS = [104, 130, 156, 182, 208].flatMap(x => [232, 258, 284, 310].map(y => ({ x, y })));
const fresh = () => ({ tiles: {}, harvested: 0, water: MAX_WATER, maxWater: MAX_WATER, grain: 10, starter: 0, gardener: { mode: 'none', untilDay: -1, autoReplant: true } });
const load = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && d.tiles && typeof d.tiles === 'object') return { ...fresh(), ...d, maxWater: MAX_WATER, gardener: { mode: 'none', untilDay: -1, autoReplant: true, ...(d.gardener || {}) } };
    const old = JSON.parse(localStorage.getItem(OLD_KEY));
    if (old && Array.isArray(old.slots)) {
      const out = fresh();
      old.slots.slice(0, OLD_PLOTS.length).forEach((sl, i) => {
        if (!sl || !sl.kind) return;
        const k = `${OLD_PLOTS[i].x >> 4},${OLD_PLOTS[i].y >> 4}`;
        out.tiles[k] = { kind: sl.kind, at: sl.at || Date.now(), watered: !!sl.watered };
      });
      out.harvested = old.harvested || 0; out.grain = typeof old.grain === 'number' ? old.grain : 10;
      return out;
    }
  } catch { /* dữ liệu hỏng: bắt đầu nông trại mới */ }
  return fresh();
};

const kx = (tx, ty) => `${tx},${ty}`;
export const Garden = {
  data: load(),
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* bỏ qua */ } },
  get(tx, ty) { return this.data.tiles[kx(tx, ty)] || null; },
  isTilled(tx, ty) { return !!this.get(tx, ty); },
  till(tx, ty) { if (!this.get(tx, ty)) { this.data.tiles[kx(tx, ty)] = { tilledAt: Date.now() }; this.save(); } },
  untill(tx, ty) { const t = this.get(tx, ty); if (t && !t.kind) { delete this.data.tiles[kx(tx, ty)]; this.save(); return true; } return false; },
  entries() { return Object.entries(this.data.tiles).map(([k, t]) => { const [tx, ty] = k.split(',').map(Number); return { tx, ty, t }; }); },
  waterLeft() { return this.data.water ?? MAX_WATER; },
  refillWater() { this.data.water = this.data.maxWater || MAX_WATER; this.save(); },
  grainCount() { return this.data.grain ?? 0; },
  addGrain(n) { this.data.grain = Math.max(0, (this.data.grain ?? 0) + n); this.save(); return this.data.grain; },
  useGrain(n = 1) {
    if ((this.data.grain ?? 0) < n) return false;
    this.data.grain -= n; this.save(); return true;
  },
  gardenerInfo() { return this.data.gardener || (this.data.gardener = { mode: 'none', untilDay: -1, autoReplant: true }); },
  gardenerActive(day = 0) {
    const g = this.gardenerInfo();
    return g.mode === 'perm' || (g.mode === 'day' && day <= g.untilDay);
  },
  hireGardener(mode, day = 0, days = 1) {
    const g = this.gardenerInfo();
    if (mode === 'perm') { g.mode = 'perm'; }
    else {
      const base = (g.mode === 'day' && g.untilDay >= day) ? g.untilDay : day - 1;
      g.mode = 'day';
      g.untilDay = base + days;
    }
    this.save();
    return g;
  },
  toggleAutoReplant() {
    const g = this.gardenerInfo();
    g.autoReplant = !g.autoReplant;
    this.save();
    return g.autoReplant;
  },
  autoWaterAt(tx, ty) {
    const t = this.get(tx, ty);
    if (!t || !t.kind || t.watered) return false;
    t.watered = true; t.at = Date.now(); this.save();
    return true;
  },
  plant(tx, ty, kind) { const t = this.get(tx, ty); if (!t) return false; delete t.tilledAt; Object.assign(t, { kind, at: Date.now(), watered: false }); this.save(); return true; },
  waterAt(tx, ty) {
    const t = this.get(tx, ty);
    if (!t || !t.kind || t.watered) return { ok: false, reason: 'already' };
    if ((this.data.water ?? 0) <= 0) return { ok: false, reason: 'empty' };
    this.data.water--; t.watered = true; t.at = Date.now(); this.save();
    return { ok: true, water: this.data.water };
  },
  // -1: chưa gieo, 0: mầm, 1: cây non, 2: chín
  stageAt(tx, ty, now = Date.now()) {
    const t = this.get(tx, ty);
    if (!t || !t.kind) return -1;
    if (!t.watered) return 0;
    const g = growFor(t.kind);
    const e = now - t.at;
    return e < g[0] ? 0 : e < g[1] ? 1 : 2;
  },
  leftAt(tx, ty, now = Date.now()) {
    const t = this.get(tx, ty);
    if (!t || !t.kind) return 0;
    const g = growFor(t.kind);
    if (!t.watered) return Math.ceil(g[1] / 1000);
    return Math.max(0, Math.ceil((t.at + g[1] - now) / 1000));
  },
  harvestAt(tx, ty) {
    const t = this.get(tx, ty); if (!t || !t.kind) return null;
    const kind = t.kind;
    this.data.tiles[kx(tx, ty)] = { tilledAt: Date.now() }; this.data.harvested++; this.save();
    return kind;
  },
  // tự hồi các ô đất cuốc bỏ trống quá lâu về đất thường
  decayEmpty(now = Date.now()) {
    let dirty = false, removed = 0;
    for (const [k, t] of Object.entries(this.data.tiles)) {
      if (t && t.kind) continue;
      if (!t || typeof t.tilledAt !== 'number') {
        this.data.tiles[k] = { tilledAt: now };
        dirty = true;
        continue;
      }
      if (now - t.tilledAt >= SOIL_DECAY) {
        delete this.data.tiles[k];
        dirty = true;
        removed++;
      }
    }
    if (dirty) this.save();
    return removed;
  },
};

// ô đất đã cuốc: mép tối khi bên cạnh là đất chưa cuốc, luống nổi theo hàng, ướt thì sẫm hơn
let soilSheet = null;
let youngWheatSheet = null;
let ripeWheatSheet = null;
const soilCache = {};
export function setSoilSheet(img) {
  soilSheet = img;
  for (const k of Object.keys(soilCache)) delete soilCache[k];
}
export function setWheatSheets(youngImg, ripeImg) {
  youngWheatSheet = youngImg;
  ripeWheatSheet = ripeImg;
  cache.clear();
}
export function soilTile(mask, wet) {
  const key = mask + (wet ? 'w' : 'd') + (soilSheet ? 's' : 'p');
  if (soilCache[key]) return soilCache[key];
  const [c, x] = mk(16, 16);
  const dark = wet ? '#33210f' : '#5a3a20', light = wet ? '#5e4129' : '#94653d', edge = '#2f1f12';
  if (soilSheet) {
    // lấy ô luống đất cày trung tâm (32,96,32,32) từ plowed_soil.png
    x.imageSmoothingEnabled = false;
    x.drawImage(soilSheet, 32, 96, 32, 32, 0, 0, 16, 16);
    if (wet) {
      x.fillStyle = 'rgba(28,16,8,0.36)';
      x.fillRect(0, 0, 16, 16);
      for (const [px, py] of [[3, 5], [10, 9], [6, 13]]) R(x, '#6b9cc0', px, py, 2, 1);
    }
  } else {
    const base = wet ? '#4a3220' : '#7a5232';
    R(x, base, 0, 0, 16, 16);
    for (let y = 1; y < 16; y += 4) { R(x, dark, 0, y + 2, 16, 1); R(x, light, 0, y, 16, 1); }
    let sd = mask * 7 + (wet ? 3 : 0);
    for (let i = 0; i < 14; i++) { sd = (sd * 16807) % 2147483647; R(x, i % 2 ? dark : light, sd % 14 + 1, (sd >> 4) % 14 + 1, 2, 1); }
    if (wet) for (const [px, py] of [[3, 5], [10, 9], [6, 13]]) R(x, '#6b9cc0', px, py, 2, 1);
  }
  if (!(mask & 1)) { R(x, edge, 0, 0, 16, 1); R(x, light, 0, 1, 16, 1); }
  if (!(mask & 4)) { R(x, edge, 0, 15, 16, 1); R(x, dark, 0, 14, 16, 1); }
  if (!(mask & 8)) { R(x, edge, 0, 0, 1, 16); R(x, light, 1, 0, 1, 16); }
  if (!(mask & 2)) { R(x, edge, 15, 0, 1, 16); R(x, dark, 14, 0, 1, 16); }
  const cl = (cx, cy) => x.clearRect(cx, cy, 1, 1);
  if (!(mask & 1) && !(mask & 8)) cl(0, 0);
  if (!(mask & 1) && !(mask & 2)) cl(15, 0);
  if (!(mask & 4) && !(mask & 8)) cl(0, 15);
  if (!(mask & 4) && !(mask & 2)) cl(15, 15);
  return soilCache[key] = c;
}

let dropCanvas = null;
export function dropIcon() {
  if (dropCanvas) return dropCanvas;
  const [c, x] = mk(7, 9);
  R(x, '#2b5d86', 3, 0, 1, 1); R(x, '#2b5d86', 2, 1, 3, 1); R(x, '#2b5d86', 1, 3, 5, 4); R(x, '#2b5d86', 2, 7, 3, 1);
  R(x, '#6cc0f0', 3, 1, 1, 1); R(x, '#6cc0f0', 2, 3, 3, 4); R(x, '#a8e2ff', 2, 3, 1, 2);
  return dropCanvas = c;
}

let flowerSheet = null;
let cropSheet = null;
const cache = new Map();
export function setFlowerSheet(img) {
  flowerSheet = img;
  cache.clear();
}
export function setCropSheet(img) {
  cropSheet = img;
  cache.clear();
}

// Cắt gọn vùng ảnh pixel của ô 32×64 trong crops_sheet.png rồi vẽ sắc nét vào canvas 24×28
function drawCropSheetCell(ctx, tier, col, stage) {
  const rowMap = [0, 2, 3]; // 0: mầm, 1: đang lớn, 2: chín thu hoạch
  const row = rowMap[Math.max(0, Math.min(2, stage))];
  const sx = col * 32;
  const sy = tier * 320 + row * 64;
  const [tmp, tx] = mk(32, 64);
  tx.imageSmoothingEnabled = false;
  tx.drawImage(cropSheet, sx, sy, 32, 64, 0, 0, 32, 64);
  const imgData = tx.getImageData(0, 0, 32, 64).data;
  let minX = 32, minY = 64, maxX = -1, maxY = -1;
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 32; x++) {
      if (imgData[(y * 32 + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) return false;
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const scale = Math.min(1, 22 / bw, 26 / bh);
  const dw = Math.max(1, Math.round(bw * scale));
  const dh = Math.max(1, Math.round(bh * scale));
  const dx = Math.round((24 - dw) / 2);
  const dy = 27 - dh;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, minX, minY, bw, bh, dx, dy, dw, dh);
  return true;
}

export function plantCanvas(kind, stage) {
  const key = `${kind}_${stage}_${flowerSheet ? 1 : 0}_${cropSheet ? 1 : 0}_${youngWheatSheet ? 1 : 0}_${ripeWheatSheet ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key);
  const [c, x] = mk(24, 28);
  const def = SEED_MAP[kind];
  if (def && def.cropSheet && cropSheet) {
    if (drawCropSheetCell(x, def.cropSheet[0], def.cropSheet[1], stage)) {
      cache.set(key, c);
      return c;
    }
  }
  if ((kind === 'wheat' || (kind === 'rice' && stage < 2)) && youngWheatSheet && ripeWheatSheet) {
    x.imageSmoothingEnabled = false;
    if (stage === 0) x.drawImage(youngWheatSheet, 0, 160, 32, 32, 0, 4, 24, 24);
    else if (stage === 1) x.drawImage(youngWheatSheet, 64, 160, 32, 32, 0, 3, 24, 24);
    else x.drawImage(ripeWheatSheet, 0, 32, 32, 32, 0, 2, 24, 24);
    cache.set(key, c);
    return c;
  }

  if (stage === 0) {
    R(x, '#3d2210', 8, 24, 8, 3);
    R(x, '#4e8a5a', 11, 19, 2, 6);
    R(x, '#6db86a', 8, 18, 3, 2);
    R(x, '#6db86a', 13, 18, 3, 2);
  } else if (stage === 1) {
    R(x, '#3d2210', 8, 24, 8, 3);
    R(x, '#3d7047', 11, 12, 2, 13);
    R(x, '#5fa85c', 6, 17, 5, 3);
    R(x, '#5fa85c', 13, 15, 5, 3);
    R(x, '#78c973', 10, 9, 4, 4);
    R(x, '#a6e398', 11, 10, 2, 2);
  } else if (kind === 'rice') {
    // lúa nước vàng trĩu bông
    R(x, '#4e7834', 7, 14, 2, 12); R(x, '#4e7834', 11, 12, 2, 14); R(x, '#4e7834', 15, 14, 2, 12);
    R(x, '#d4a632', 5, 9, 4, 6); R(x, '#f5d25b', 6, 8, 3, 5);
    R(x, '#d4a632', 10, 7, 4, 6); R(x, '#f5d25b', 11, 6, 3, 5);
    R(x, '#d4a632', 15, 9, 4, 6); R(x, '#f5d25b', 15, 8, 3, 5);
  } else if (kind === 'corn') {
    // cây ngô vàng xanh
    R(x, '#3d7047', 11, 8, 2, 19);
    R(x, '#5fa85c', 6, 15, 5, 3); R(x, '#5fa85c', 13, 13, 5, 3);
    R(x, '#5fa85c', 7, 20, 4, 3); R(x, '#5fa85c', 13, 19, 4, 3);
    R(x, '#e0a92b', 9, 10, 6, 7); R(x, '#ffe066', 10, 11, 4, 5);
    R(x, '#f0d878', 11, 5, 2, 4);
  } else {
    const fi = SEED_IDX[kind];
    if (flowerSheet && fi !== undefined && fi < 12) {
      x.imageSmoothingEnabled = false;
      x.drawImage(flowerSheet, fi * 24, 0, 24, 28, 0, 0, 24, 28);
    } else {
      R(x, '#4e8a5a', 11, 13, 2, 14);
      E_(x, 12, 9, 5, 5, '#e8a0b0');
      E_(x, 12, 9, 2, 2, '#ffd25a');
    }
  }
  cache.set(key, c);
  return c;
}
