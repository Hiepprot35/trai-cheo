// Thanh đồ: công cụ và đồ trong túi đều là "item"; chọn một ô (phím 1-9, lăn chuột, chạm), phím E dùng thứ đang cầm
import { Economy, FOOD } from './progress/economy.js';

export const TOOLS = [
  { id: 'hand', label: 'Tay', icon: 'hand' },
  { id: 'hoe', label: 'Cuốc', emoji: '⛏️' },
  { id: 'can', label: 'Bình tưới', emoji: '🚿' },
  { id: 'axe', label: 'Rìu', emoji: '🪓' },
  { id: 'ball', label: 'Bóng', icon: 'ball' },
  { id: 'call', label: 'Chuông', icon: 'bell' },
  { id: 'demolish', label: 'Tháo dỡ', emoji: '🔨' },
];

// công cụ dùng được ở mọi khu, không cần đứng trước thứ gì
const ANYWHERE = { hand: 'pet', ball: 'ball', call: 'call' };
// số ô đồ trong túi bày sẵn trên thanh; món khác bấm "Cầm trên tay" trong túi
const BAR_ITEMS = 10;
const isSeed = id => id.startsWith('seed_');

export const Tool = {
  current: 'hand',
  onChange: () => {},
  onEat: () => {},
  /** Các ô trên thanh: công cụ, rồi hạt giống, rồi đồ khác (món đang cầm luôn có mặt). */
  slots() {
    const bag = Economy.bagItems().sort((a, b) => isSeed(b.id) - isSeed(a.id) || (isSeed(a.id) ? a.buy - b.buy : 0));
    const shown = bag.slice(0, BAR_ITEMS);
    const held = bag.find(i => i.id === this.current);
    if (held && !shown.includes(held)) shown.push(held);
    return [...TOOLS, ...shown.map(i => ({ id: i.id, label: i.name, qty: i.qty, item: true }))];
  },
  /** Loại để làm việc: mọi gói hạt đều là 'seed'. */
  get kind() { return isSeed(this.current) ? 'seed' : this.current; },
  select(id) {
    if (id === this.current || !(TOOLS.some(t => t.id === id) || Economy.count(id) > 0)) return;
    this.current = id;
    this.onChange();
  },
  step(dir) {
    const list = this.slots(), i = list.findIndex(t => t.id === this.current);
    this.select(list[(i + dir + list.length) % list.length].id);
  },
  // dùng hết món đang cầm thì về tay không
  validate() { if (!TOOLS.some(t => t.id === this.current) && !Economy.count(this.current)) this.current = 'hand'; },
  anywhereAct() {
    if (FOOD[this.current]) { this.onEat(this.current); return 'eat'; }
    return ANYWHERE[this.current] || null;
  },
  /** "Rìu (4)" — để nhắc người chơi đổi ô. */
  name(id = this.current) {
    if (id === 'seed') return 'một gói hạt giống';
    const list = this.slots(), i = list.findIndex(t => t.id === id);
    return i < 9 ? `${list[i]?.label} (${i + 1})` : list[i].label;
  },
};
