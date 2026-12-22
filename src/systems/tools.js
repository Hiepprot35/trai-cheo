// Thanh công cụ: chọn một ô (phím 1-7, lăn chuột, chạm), phím E dùng công cụ đang cầm
export const TOOLS = [
  { id: 'hand', label: 'Tay', icon: 'hand' },
  { id: 'hoe', label: 'Cuốc', emoji: '⛏️' },
  { id: 'can', label: 'Bình tưới', emoji: '🚿' },
  { id: 'seed', label: 'Hạt giống', emoji: '🌱' },
  { id: 'axe', label: 'Rìu', emoji: '🪓' },
  { id: 'ball', label: 'Bóng', icon: 'ball' },
  { id: 'call', label: 'Chuông', icon: 'bell' },
];

// công cụ dùng được ở mọi khu, không cần đứng trước thứ gì
const ANYWHERE = { hand: 'pet', ball: 'ball', call: 'call' };

export const Tool = {
  current: 'hand',
  onChange: () => {},
  select(id) {
    if (id === this.current || !TOOLS.some(t => t.id === id)) return;
    this.current = id;
    this.onChange();
  },
  step(dir) {
    const i = TOOLS.findIndex(t => t.id === this.current);
    this.select(TOOLS[(i + dir + TOOLS.length) % TOOLS.length].id);
  },
  anywhereAct() { return ANYWHERE[this.current] || null; },
  /** "Rìu (5)" — để nhắc người chơi đổi ô. */
  name(id = this.current) {
    const i = TOOLS.findIndex(t => t.id === id);
    return `${TOOLS[i].label} (${i + 1})`;
  },
};
