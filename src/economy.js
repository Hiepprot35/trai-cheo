// Hệ thống tiền tệ, kho đồ và mua bán lưu bằng localStorage (1 key JSON duy nhất)
const SAVE_KEY = 'trai-cheo-economy-v1';

export const ITEMS = {
  // Vườn
  flower: { id: 'flower', name: 'Hoa tươi', desc: 'Hoa hái từ vườn trại Chẻo', buy: 0, sell: 15 },
  // Quán cà phê trại
  cf_sua: { id: 'cf_sua', name: 'Cà phê sữa đá', desc: 'Đậm, ngọt sữa, uống với đá lạnh', buy: 20, sell: 10 },
  tra_dao: { id: 'tra_dao', name: 'Trà đào cam sả', desc: 'Thơm, mát, nhiều đá', buy: 22, sell: 11 },
  choco: { id: 'choco', name: 'Sô-cô-la nóng', desc: 'Béo ấm, hợp đêm Giáng Sinh', buy: 24, sell: 12 },
  banh_mi: { id: 'banh_mi', name: 'Bánh mì trứng', desc: 'Nóng giòn, ăn kèm cà phê', buy: 18, sell: 9 },
  flan: { id: 'flan', name: 'Bánh flan', desc: 'Mềm mịn, caramel hơi đắng', buy: 16, sell: 8 },
  // Nhật Bản
  ramen: { id: 'ramen', name: 'Ramen miso', desc: 'Tô ramen nóng hổi thơm mùi miso', buy: 30, sell: 15 },
  gyoza: { id: 'gyoza', name: 'Gyoza áp chảo', desc: 'Há cảo Nhật giòn cạnh thơm lừng', buy: 22, sell: 11 },
  matcha: { id: 'matcha', name: 'Trà matcha', desc: 'Matcha đánh bọt mịn ngắm cá koi', buy: 24, sell: 12 },
  mochi: { id: 'mochi', name: 'Mochi anh đào', desc: 'Bánh dẻo hồng phấn nhân đậu đỏ', buy: 18, sell: 9 },
  // Pháp (Paris)
  croissant: { id: 'croissant', name: 'Croissant bơ', desc: 'Bánh sừng bò giòn rụm mới ra lò', buy: 25, sell: 12 },
  macaron: { id: 'macaron', name: 'Macaron Paris', desc: 'Hộp bánh ngọt đủ màu rực rỡ', buy: 28, sell: 14 },
  espresso: { id: 'espresso', name: 'Espresso sữa', desc: 'Tách cà phê nóng bên bờ sông Seine', buy: 20, sell: 10 },
  // Hàn Quốc (Seoul)
  tteokbokki: { id: 'tteokbokki', name: 'Tteokbokki', desc: 'Bánh gạo cay ngọt nóng hổi Seoul', buy: 26, sell: 13 },
  bingsu: { id: 'bingsu', name: 'Bingsu dâu', desc: 'Đá bào sữa mịn kèm dâu tây tươi', buy: 30, sell: 15 },
  honey_tea: { id: 'honey_tea', name: 'Trà mật ong', desc: 'Trà thanh yên mật ong ấm bụng', buy: 18, sell: 9 },
};

export const OUTFIT_PRICES = {
  noel: 0,
  sakura: 80,
  matcha: 90,
  indigo: 100,
  redcoat: 110,
  sunny: 85,
};

export const SHOP_CATALOGS = {
  cafe: ['cf_sua', 'tra_dao', 'choco', 'banh_mi', 'flan'],
  ramen: ['ramen', 'gyoza'],
  jp_tea: ['matcha', 'mochi'],
  bakery: ['croissant', 'macaron'],
  fr_cafe: ['espresso', 'croissant'],
  kr_food: ['tteokbokki', 'ramen'],
  kr_tea: ['bingsu', 'honey_tea'],
};

export const DOG_PRICE = 400;

export const DOG_TYPES = [
  { model: 0, name: 'Chẻo Nhỏ (ngồi trái)', desc: 'Bé Chẻo con ngồi ngoan quay trái, mắt tròn dễ thương', hat: true, sm: 0 },
  { model: 1, name: 'Chẻo Nhỏ (ngồi phải)', desc: 'Bé Chẻo con ngồi quay phải, tinh nghịch hay vẫy đuôi', hat: false, sm: 1 },
  { model: 2, name: 'Chẻo Lớn (mặt to)', desc: 'Chú Chẻo lớn nằm chill, lông xù ấm áp', hat: true, sm: 5 },
];

const defaultDogs = () => [{ model: 0, hat: true, sm: 0 }];

class EconomyStore {
  constructor() {
    this.data = this.load();
    this.listeners = new Set();
  }
  defaultData() {
    return { coins: 250, inv: { flower: 1 }, ownedOutfits: ['noel'], dogs: defaultDogs(), spent: 0, earned: 250 };
  }
  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return this.defaultData();
      const dogs = Array.isArray(raw.dogs) && raw.dogs.length > 0
        ? raw.dogs.map(d => ({
          model: [0, 1, 2].includes(d?.model) ? d.model : 0,
          hat: typeof d?.hat === 'boolean' ? d.hat : true,
          sm: Number.isInteger(d?.sm) ? Math.max(0, Math.min(5, d.sm)) : 0,
        }))
        : defaultDogs();
      return {
        coins: Number.isFinite(raw.coins) ? Math.max(0, Math.floor(raw.coins)) : 250,
        inv: raw.inv && typeof raw.inv === 'object' ? { ...raw.inv } : {},
        ownedOutfits: Array.isArray(raw.ownedOutfits) ? [...new Set(['noel', ...raw.ownedOutfits])] : ['noel'],
        dogs,
        spent: Number.isFinite(raw.spent) ? raw.spent : 0,
        earned: Number.isFinite(raw.earned) ? raw.earned : 250,
      };
    } catch {
      return this.defaultData();
    }
  }
  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch { /* bỏ qua nếu trình duyệt chặn */ }
    for (const fn of this.listeners) fn(this.data);
  }
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  get coins() { return this.data.coins; }
  get dogs() { return this.data.dogs; }
  dogCount(model) { return this.data.dogs.filter(d => d.model === model).length; }
  count(id) { return this.data.inv[id] || 0; }
  hasOutfit(id) { return id === 'noel' || this.data.ownedOutfits.includes(id); }
  totalItems() { return Object.values(this.data.inv).reduce((a, b) => a + (b || 0), 0); }

  buyDog(model) {
    const t = DOG_TYPES.find(x => x.model === model);
    if (!t) return { ok: false, msg: 'Không tìm thấy loại Chẻo này.' };
    if (this.data.coins < DOG_PRICE) return { ok: false, msg: `Chưa đủ Xu! Cần ${DOG_PRICE} Xu để nhận nuôi ${t.name}.` };
    this.data.coins -= DOG_PRICE;
    this.data.spent += DOG_PRICE;
    const dog = { model: t.model, hat: t.hat, sm: t.sm };
    this.data.dogs.push(dog);
    this.save();
    return { ok: true, msg: `Chào mừng ${t.name} về trại! (−${DOG_PRICE} Xu)`, dog, index: this.data.dogs.length - 1 };
  }

  earn(amount, reason = '') {
    const n = Math.max(0, Math.floor(amount));
    if (!n) return false;
    this.data.coins += n;
    this.data.earned += n;
    this.save();
    return reason ? `+${n} Xu (${reason})` : `+${n} Xu`;
  }
  addItem(id, qty = 1) {
    if (!ITEMS[id]) return;
    this.data.inv[id] = (this.data.inv[id] || 0) + qty;
    this.save();
  }
  buy(id) {
    const it = ITEMS[id];
    if (!it) return { ok: false, msg: 'Không tìm thấy món này.' };
    if (this.data.coins < it.buy) return { ok: false, msg: `Không đủ Xu! Cần ${it.buy} Xu.` };
    this.data.coins -= it.buy;
    this.data.spent += it.buy;
    this.data.inv[id] = (this.data.inv[id] || 0) + 1;
    this.save();
    return { ok: true, msg: `Đã mua ${it.name} (−${it.buy} Xu)!` };
  }
  sell(id) {
    const it = ITEMS[id];
    if (!it || this.count(id) <= 0) return { ok: false, msg: 'Trong túi không có món này.' };
    this.data.inv[id] -= 1;
    if (this.data.inv[id] <= 0) delete this.data.inv[id];
    this.data.coins += it.sell;
    this.data.earned += it.sell;
    this.save();
    return { ok: true, msg: `Đã bán ${it.name} (+${it.sell} Xu)!` };
  }
  buyOutfit(id) {
    if (this.hasOutfit(id)) return { ok: true, already: true };
    const price = OUTFIT_PRICES[id] ?? 80;
    if (this.data.coins < price) return { ok: false, msg: `Chưa đủ Xu! Cần ${price} Xu để mua bộ này.` };
    this.data.coins -= price;
    this.data.spent += price;
    this.data.ownedOutfits.push(id);
    this.save();
    return { ok: true, price };
  }
  bagItems() {
    return Object.entries(this.data.inv)
      .filter(([id, q]) => q > 0 && ITEMS[id])
      .map(([id, q]) => ({ ...ITEMS[id], qty: q }));
  }
}

export const Economy = new EconomyStore();
