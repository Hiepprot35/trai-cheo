// vườn hoa ngoài sân: 6 ô trồng, cây lớn theo thời gian thực, lưu trong trình duyệt
export const PLOTS = [
  { x: 396, y: 324 }, { x: 428, y: 324 }, { x: 460, y: 324 },
  { x: 396, y: 354 }, { x: 428, y: 354 }, { x: 460, y: 354 },
];
export const SEEDS = [
  { kind: 'tulip', name: 'Tulip đỏ', desc: 'Nở nhanh, cánh đỏ tươi' },
  { kind: 'sun', name: 'Hướng dương', desc: 'Cao, vàng rực như nắng' },
  { kind: 'rose', name: 'Hoa hồng', desc: 'Hồng nhạt, thơm dịu' },
  { kind: 'pine', name: 'Cây thông con', desc: 'Trang trí đêm Giáng Sinh' },
];
// mốc thời gian (ms) từ lúc trồng: thành mầm, rồi nở hoa
export const GROW = [40e3, 100e3];

const KEY = 'trai-cheo-garden-v1';
const load = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.slots) && d.slots.length === PLOTS.length) return d;
  } catch { /* dữ liệu hỏng: bắt đầu vườn mới */ }
  return { slots: PLOTS.map(() => null), harvested: 0 };
};

export const Garden = {
  data: load(),
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* bộ nhớ bị chặn: bỏ qua */ } },
  // -1 trống, 0 mầm, 1 non, 2 nở
  stage(i, now = Date.now()) {
    const s = this.data.slots[i]; if (!s) return -1;
    const t = now - s.at; return t < GROW[0] ? 0 : t < GROW[1] ? 1 : 2;
  },
  // giây còn lại đến khi nở
  left(i, now = Date.now()) { const s = this.data.slots[i]; return s ? Math.max(0, Math.ceil((s.at + GROW[1] - now) / 1000)) : 0; },
  plant(i, kind) { this.data.slots[i] = { kind, at: Date.now() }; this.save(); },
  harvest(i) { this.data.slots[i] = null; this.data.harvested++; this.save(); },
};

// ảnh cây 16×16 cho từng loại và giai đoạn, cache để không tạo lại canvas mỗi khung hình
const cache = new Map();
export function plantCanvas(kind, stage) {
  const key = kind + stage;
  if (cache.has(key)) return cache.get(key);
  const [c, x] = mk(16, 16), stem = '#4e8a5a', leaf = '#5f9070';
  R(x, stem, 7, 9 + (stage === 0 ? 3 : 0), 2, stage === 0 ? 4 : 7);
  if (stage === 0) { R(x, leaf, 5, 10, 2, 2); R(x, leaf, 9, 10, 2, 2); }
  else { R(x, leaf, 4, 11, 3, 2); R(x, leaf, 9, 9, 3, 2); }
  if (stage === 2) {
    if (kind === 'tulip') { R(x, '#d8324a', 5, 2, 6, 6); R(x, '#a8283a', 5, 6, 6, 1); R(x, '#ff8a8a', 6, 3, 1, 2); }
    else if (kind === 'sun') { E_(x, 8, 4, 4, 4, '#ffd25a'); R(x, '#7a4a2a', 7, 3, 2, 2); }
    else if (kind === 'rose') { E_(x, 8, 5, 3.5, 3.5, '#e8a0b0'); E_(x, 8, 5, 1.5, 1.5, '#c0476a'); }
    else { x.fillStyle = '#2e5436'; x.fillRect(4, 3, 8, 3); x.fillRect(5, 1, 6, 2); x.fillRect(6, 0, 4, 1); R(x, '#ffd25a', 7, 0, 2, 1); R(x, '#8a5a35', 6, 12, 4, 2); }
  }
  cache.set(key, c);
  return c;
}
