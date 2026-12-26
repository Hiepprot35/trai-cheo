// nông trại kiểu Stardew Valley: cuốc đất ở bất cứ đâu cho phép, gieo hạt, tưới nước rồi thu hoạch.
// Dữ liệu lưu theo từng ô đất 16×16 (khóa "tx,ty"), không còn giới hạn số ô như bản cũ.
// Bộ cây trồng, rau củ quả & hoa hướng dương mới từ Plants.png (giai đoạn trồng) + Supplies.png (icon củ/quả rời không dính đất)
import { readJSON, writeJSON } from '../../core/storage.js';
import { gameNow } from '../../core/data.js';
import { growFor, cropAge } from './garden/seeds.js';
export { SEEDS, GROW, growFor, leftText } from './garden/seeds.js';
export { setSoilSheet, setTreeSoilSheet, treeSoil, setWheatSheets, soilTile, dropIcon, setFlowerSheet, setCropSheet, setPlantsSheet, setSuppliesSheet, harvestIconCanvas, plantCanvas } from './garden/art.js';

// đất đã cuốc nhưng bỏ trống sẽ tự hồi về nền thường sau khoảng thời gian này (ngày game)
export const SOIL_DECAY = 1;

export const MAX_WATER = 10;

const KEY = 'trai-cheo-garden-v2', OLD_KEY = 'trai-cheo-garden-v1';

// 20 ô cũ của bản đầu (toạ độ pixel) chuyển thành các ô đất 16×16 tương ứng
const OLD_PLOTS = [104, 130, 156, 182, 208].flatMap(x => [232, 258, 284, 310].map(y => ({ x, y })));

const fresh = () => ({ tiles: {}, harvested: 0, water: MAX_WATER, maxWater: MAX_WATER, grain: 10, starter: 0, gardener: { mode: 'none', untilDay: -1, autoReplant: true } });

const load = () => {
  try {
    const d = readJSON(KEY);
    if (d && d.tiles && typeof d.tiles === 'object') return { ...fresh(), ...d, maxWater: MAX_WATER, gardener: { mode: 'none', untilDay: -1, autoReplant: true, ...(d.gardener || {}) } };
    const old = readJSON(OLD_KEY);
    if (old && Array.isArray(old.slots)) {
      const out = fresh();
      old.slots.slice(0, OLD_PLOTS.length).forEach((sl, i) => {
        if (!sl || !sl.kind) return;
        const k = `${OLD_PLOTS[i].x >> 4},${OLD_PLOTS[i].y >> 4}`;
        out.tiles[k] = { kind: sl.kind, at: sl.at || 0, watered: !!sl.watered };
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
  save() { writeJSON(KEY, this.data); },
  get(tx, ty) { return this.data.tiles[kx(tx, ty)] || null; },
  isTilled(tx, ty) { return !!this.get(tx, ty); },
  till(tx, ty) { if (!this.get(tx, ty)) { this.data.tiles[kx(tx, ty)] = { tilledAt: gameNow() }; this.save(); } },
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
    t.watered = true; t.at = gameNow(); this.save();
    return true;
  },
  plant(tx, ty, kind) { const t = this.get(tx, ty); if (!t) return false; delete t.tilledAt; Object.assign(t, { kind, at: gameNow(), watered: false }); this.save(); return true; },
  waterAt(tx, ty) {
    const t = this.get(tx, ty);
    if (!t || !t.kind || t.watered) return { ok: false, reason: 'already' };
    if ((this.data.water ?? 0) <= 0) return { ok: false, reason: 'empty' };
    this.data.water--; t.watered = true; t.at = gameNow(); this.save();
    return { ok: true, water: this.data.water };
  },
  // -1: chưa gieo, 0: mầm, 1: cây non, 2: chín
  stageAt(tx, ty) {
    const t = this.get(tx, ty);
    if (!t || !t.kind) return -1;
    if (!t.watered) return 0;
    const g = growFor(t.kind), e = cropAge(t.at);
    return e < g[0] ? 0 : e < g[1] ? 1 : 2;
  },
  // số ngày game còn lại tới lúc chín
  leftAt(tx, ty) {
    const t = this.get(tx, ty);
    if (!t || !t.kind) return 0;
    const g = growFor(t.kind);
    return t.watered ? Math.max(0, g[1] - cropAge(t.at)) : g[1];
  },
  harvestAt(tx, ty) {
    const t = this.get(tx, ty); if (!t || !t.kind) return null;
    const kind = t.kind;
    this.data.tiles[kx(tx, ty)] = { tilledAt: gameNow() }; this.data.harvested++; this.save();
    return kind;
  },
  // tự hồi các ô đất cuốc bỏ trống quá lâu về đất thường
  decayEmpty(now = gameNow()) {
    let dirty = false, removed = 0;
    for (const [k, t] of Object.entries(this.data.tiles)) {
      if (t && t.kind) continue;
      if (!t || typeof t.tilledAt !== 'number') {
        this.data.tiles[k] = { tilledAt: now };
        dirty = true;
        continue;
      }
      if (cropAge(t.tilledAt) >= SOIL_DECAY) {
        delete this.data.tiles[k];
        dirty = true;
        removed++;
      }
    }
    if (dirty) this.save();
    return removed;
  },
};
