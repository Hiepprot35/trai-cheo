// hằng số và trạng thái dùng chung giữa các cảnh (bản vẽ map nằm ở ../maps/)
export const MW = 148, MH = 76, W = MW * 16, H = MH * 16, N = 79, IW = 26 * 16, IH = 16 * 16;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const findNearest = (list, x, y, maxd) => {
  let best = null, bd = maxd;
  for (let i = 0; i < list.length; i++) {
    const o = list[i];
    const dd = Math.hypot(o.x - x, o.y - y);
    if (dd < bd) { bd = dd; best = o; }
  }
  return best;
};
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
