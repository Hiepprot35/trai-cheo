// Hệ thống tiền tệ, kho đồ và mua bán lưu bằng localStorage (1 key JSON duy nhất)
import { Store } from '../../core/Store.js';
import { SEEDS } from '../farm/garden.js';
import { FISH } from '../fishing/fishData.js';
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
  soba: { id: 'soba', name: 'Soba lạnh', desc: 'Mì kiều mạch trên khay tre, chấm nước tương', buy: 26, sell: 13 },
  // Pháp (Paris)
  croissant: { id: 'croissant', name: 'Croissant bơ', desc: 'Bánh sừng bò giòn rụm mới ra lò', buy: 25, sell: 12 },
  macaron: { id: 'macaron', name: 'Macaron Paris', desc: 'Hộp bánh ngọt đủ màu rực rỡ', buy: 28, sell: 14 },
  espresso: { id: 'espresso', name: 'Espresso sữa', desc: 'Tách cà phê nóng bên bờ sông Seine', buy: 20, sell: 10 },
  // Hàn Quốc (Seoul)
  tteokbokki: { id: 'tteokbokki', name: 'Tteokbokki', desc: 'Bánh gạo cay ngọt nóng hổi Seoul', buy: 26, sell: 13 },
  bingsu: { id: 'bingsu', name: 'Bingsu dâu', desc: 'Đá bào sữa mịn kèm dâu tây tươi', buy: 30, sell: 15 },
  honey_tea: { id: 'honey_tea', name: 'Trà mật ong', desc: 'Trà thanh yên mật ong ấm bụng', buy: 18, sell: 9 },
  // Sản phẩm chuồng trại: chỉ có khi thu hoạch, không bán ở tiệm
  egg: { id: 'egg', name: 'Trứng gà', desc: 'Trứng nhặt trong ổ, gà được ăn hôm trước mới đẻ', buy: 0, sell: 12 },
  farm_milk: { id: 'farm_milk', name: 'Sữa bò trại', desc: 'Sữa vắt từ bò của trại', buy: 0, sell: 18 },
  wool: { id: 'wool', name: 'Len cừu', desc: 'Cuộn len mềm từ cừu của trại', buy: 0, sell: 20 },
  // Quà tặng Văn phòng
  hand_wash: { id: 'hand_wash', name: 'Sữa rửa tay Dang Dang', desc: 'Tuýp The Orchid Skin màu xanh sữa dịu nhẹ, quà từ HRM', buy: 0, sell: 50 },
  lip_3ce_kuromi: { id: 'lip_3ce_kuromi', name: 'Son 3CE Kuromi Olive Hàn Quốc', desc: 'Son 3CE x Kuromi phiên bản giới hạn Hàn Quốc, quà từ Chủ tịch', buy: 0, sell: 120 },
};

// hạt giống: id seed_<kind>, mua ở tiệm rồi gieo xuống đất đã cuốc
for (const sd of SEEDS) ITEMS['seed_' + sd.kind] = { id: 'seed_' + sd.kind, name: 'Hạt ' + sd.name.toLowerCase(), desc: sd.desc, buy: sd.price, sell: Math.floor(sd.price / 2) };
// nông sản rau/củ/quả/hoa thu hoạch từ vườn (dùng icon rời từ Supplies.png)
const CROP_SELL = {
  radish: 16, onion: 18, mushroom: 20, white_mushroom: 22, cauliflower: 25,
  broccoli: 27, pea: 28, chili: 30, cucumber_vine: 32, zucchini: 34,
  grape: 40, melon: 46, pineapple: 56, sunflower: 28,
  plum_tree: 70, lemon_tree: 76, apple_tree: 84, banana_tree: 90, coconut_tree: 105,
};
for (const sd of SEEDS) {
  if (!sd.grain) {
    ITEMS['crop_' + sd.kind] = {
      id: 'crop_' + sd.kind,
      name: sd.name,
      desc: 'Nông sản tươi thu hoạch từ vườn trại Chẻo',
      buy: 0,
      sell: CROP_SELL[sd.kind] ?? Math.max(15, sd.price * 2),
    };
  }
}
// đồ dùng nông trại bán ở tiệm
Object.assign(ITEMS, {
  can_water: { id: 'can_water', name: 'Nước tưới đầy bình', desc: 'Đổ đầy bình tưới ngay (không cần ra giếng)', buy: 8, sell: 0 },
  grain_bag: { id: 'grain_bag', name: 'Bao thóc 5kg', desc: 'Cộng +5 Thóc vào kho nuôi gia súc', buy: 18, sell: 0 },
  wood: { id: 'wood', name: 'Gỗ', desc: 'Gỗ tươi chặt từ cây trong trại Chẻo', buy: 0, sell: 6 },
  honey: { id: 'honey', name: 'Mật ong rừng', desc: 'Lọ mật ong ngọt thơm', buy: 26, sell: 13 },
  jam: { id: 'jam', name: 'Mứt dâu', desc: 'Mứt dâu nấu thủ công', buy: 20, sell: 10 },
  milk: { id: 'milk', name: 'Sữa tươi', desc: 'Chai sữa bò tươi trong ngày', buy: 14, sell: 7 },
  bouquet: { id: 'bouquet', name: 'Bó hoa tươi', desc: 'Bó hoa cắm sẵn, tặng ai cũng thích', buy: 45, sell: 22 },
  boba: { id: 'boba', name: 'Trà sữa trân châu', desc: 'Trà sữa nóng lạnh tuỳ thích, nhiều trân châu', buy: 24, sell: 12 },
  taro_tea: { id: 'taro_tea', name: 'Trà sữa khoai môn', desc: 'Tím mịn, béo thơm', buy: 26, sell: 13 },
  band_aid: { id: 'band_aid', name: 'Hộp băng cá nhân', desc: 'Dùng khi vấp ngã', buy: 10, sell: 5 },
  vitamin: { id: 'vitamin', name: 'Vitamin C', desc: 'Giữ sức khoẻ mùa lạnh', buy: 22, sell: 11 },
  noodle: { id: 'noodle', name: 'Mì ăn liền', desc: 'Gói mì nóng đêm đông', buy: 8, sell: 4 },
  rice_bag: { id: 'rice_bag', name: 'Gạo thơm', desc: 'Túi gạo thơm dẻo', buy: 30, sell: 15 },
  // Quán bia
  bia_hoi: { id: 'bia_hoi', name: 'Bia hơi mát lạnh', desc: 'Cốc bia hơi bọt trắng mát rượi', buy: 18, sell: 9 },
  bia_tuoi: { id: 'bia_tuoi', name: 'Bia tươi tháp', desc: 'Bia tươi ủ thủ công đậm vị', buy: 28, sell: 14 },
  lac_rang: { id: 'lac_rang', name: 'Lạc rang muối', desc: 'Đồ nhắm kinh điển uống bia cực cuốn', buy: 10, sell: 5 },
  nem_chua: { id: 'nem_chua', name: 'Nem chua rán', desc: 'Giòn rụm nóng hổi chấm tương ớt', buy: 22, sell: 11 },
  kho_muc: { id: 'kho_muc', name: 'Khô mực nướng', desc: 'Mực nướng thơm lừng xé sợi', buy: 32, sell: 16 },
});

// cá câu ở bãi biển: không bán ở tiệm, chỉ bán ra từ túi đồ
for (const f of FISH) ITEMS[f.id] = { id: f.id, name: f.name, desc: f.desc, buy: 0, sell: f.sell };

// ăn được: id -> [độ no, máu hồi]. Nông sản (crop_*) và cá thêm ở vòng lặp bên dưới
export const FOOD = {
  cf_sua: [8, 0], tra_dao: [8, 0], choco: [12, 0], banh_mi: [28, 0], flan: [16, 0],
  ramen: [50, 10], gyoza: [35, 0], matcha: [8, 0], mochi: [18, 0], soba: [40, 5],
  croissant: [22, 0], macaron: [14, 0], espresso: [6, 0], tteokbokki: [38, 0], bingsu: [18, 0], honey_tea: [10, 8],
  egg: [14, 0], farm_milk: [16, 5], milk: [14, 5], honey: [14, 15], jam: [14, 0],
  boba: [18, 0], taro_tea: [18, 0], noodle: [30, 0], rice_bag: [45, 0],
  lac_rang: [16, 0], nem_chua: [26, 0], kho_muc: [28, 0], bia_hoi: [6, 0], bia_tuoi: [8, 0],
  band_aid: [0, 25], vitamin: [0, 40],
};
for (const sd of SEEDS) if (!sd.grain) FOOD['crop_' + sd.kind] = sd.kind === 'sunflower' ? undefined : [sd.isTree ? 20 : 12, 3];
for (const f of FISH) FOOD[f.id] = [18, 5];

export const OUTFIT_PRICES = {
  noel: 0,
  sakura: 80,
  matcha: 90,
  indigo: 100,
  redcoat: 110,
  sunny: 85,
};

export const SHOP_CATALOGS = {
  // cửa hàng mới trong khu phố, vào trong để mua đồ
  grocery: ['seed_wheat', 'seed_radish', 'seed_onion', 'seed_mushroom', 'seed_white_mushroom', 'seed_cauliflower', 'seed_broccoli', 'seed_pea', 'seed_chili', 'seed_cucumber_vine', 'seed_zucchini', 'seed_grape', 'seed_melon', 'seed_pineapple', 'seed_plum_tree', 'seed_lemon_tree', 'seed_apple_tree', 'seed_banana_tree', 'seed_coconut_tree', 'grain_bag', 'can_water', 'noodle', 'rice_bag', 'milk'],
  flower: ['seed_sunflower', 'seed_grape', 'seed_melon', 'seed_pineapple', 'seed_plum_tree', 'seed_apple_tree', 'bouquet'],
  boba: ['boba', 'taro_tea', 'flan', 'choco'],
  market: ['seed_wheat', 'seed_radish', 'seed_onion', 'seed_mushroom', 'seed_white_mushroom', 'seed_cauliflower', 'seed_broccoli', 'seed_pea', 'seed_chili', 'seed_cucumber_vine', 'seed_zucchini', 'seed_grape', 'seed_melon', 'seed_pineapple', 'seed_sunflower', 'seed_plum_tree', 'seed_lemon_tree', 'seed_apple_tree', 'seed_banana_tree', 'seed_coconut_tree', 'grain_bag', 'can_water', 'milk', 'honey', 'jam', 'rice_bag', 'noodle', 'banh_mi'],
  pharmacy: ['band_aid', 'vitamin', 'honey'],
  bakery_shop: ['banh_mi', 'flan', 'croissant', 'macaron', 'jam'],
  cafe: ['cf_sua', 'tra_dao', 'choco', 'banh_mi', 'flan'],
  beer: ['bia_hoi', 'bia_tuoi', 'lac_rang', 'nem_chua', 'kho_muc'],
  jp_tea: ['matcha', 'mochi'],
  // phố cổ Nhật
  jp_soba: ['soba', 'gyoza'],
  jp_goods: ['noodle', 'milk', 'rice_bag', 'honey', 'jam'],
};

export const DOG_PRICE = 400;

export const LIVESTOCK_TYPES = [
  { kind: 'cow', name: 'Bò sữa', price: 250, sp: 15, shW: 26, shH: 8, fps: 6.8, desc: 'Cho ăn hôm nay, mai có sữa (Chuồng bò)' },
  { kind: 'sheep', name: 'Cừu bông', price: 220, sp: 15, shW: 24, shH: 7, fps: 6.8, desc: 'Cho ăn hôm nay, mai có len (Chuồng bò)' },
  { kind: 'pig', name: 'Lợn hồng', price: 200, sp: 18, shW: 22, shH: 7, fps: 8.2, desc: 'Đào nấm quý (+15 Xu mỗi lần cho ăn)' },
  { kind: 'chicken', name: 'Gà mái', price: 120, sp: 21, shW: 13, shH: 5, fps: 10.5, desc: 'Cho ăn hôm nay, mai đẻ trứng (Chuồng gà)' },
  { kind: 'capy', name: 'Capybara (Capi)', price: 300, sp: 14, shW: 22, shH: 7, fps: 6.6, desc: 'Mua đủ 5 bé Capi là cả 5 sẽ xếp hàng đi theo bạn!' },
];

export const DOG_TYPES = [
  { model: 0, name: 'Chẻo Nhỏ (ngồi trái)', desc: 'Bé Chẻo con ngồi ngoan quay trái, mắt tròn dễ thương', hat: true, sm: 0 },
  { model: 1, name: 'Chẻo Nhỏ (ngồi phải)', desc: 'Bé Chẻo con ngồi quay phải, tinh nghịch hay vẫy đuôi', hat: false, sm: 1 },
  { model: 2, name: 'Chẻo Lớn (mặt to)', desc: 'Chú Chẻo lớn nằm chill, lông xù ấm áp', hat: true, sm: 5 },
  { model: 3, name: 'Chó Mía', desc: 'Bé Phốc sóc trắng xù lông như cục bông gòn, mắt đen láy', price: 3500, hat: false, sm: 6 },
  { model: 4, name: 'Chó Mía (đồ chơi xanh)', desc: 'Mía nằm ôm sâu xanh và bóng sọc, lúc ngủ duỗi chân siêu ngoan', price: 3500, hat: false, sm: 6 },
  { model: 5, name: 'Khoai (dáng đứng)', desc: '1 ngày lướt mạng b sẽ nhận ra khuôn mặt này', price: 2000, hat: false, sm: 9 },
  { model: 6, name: 'Khoai (dáng ngồi)', desc: '1 ngày lướt mạng b sẽ nhận ra khuôn mặt này', price: 2000, hat: false, sm: 9 },
  { model: 7, name: 'Chó Đậu', desc: 'nhâu nhâu nhâu nhâu', hat: false, sm: 7 },
  { model: 8, name: 'Chó Đậu (ngồi hết pin)', desc: 'nhâu nhâu nhâu nhâu', hat: false, sm: 7 },
  { model: 9, name: 'Chó Chậu', desc: 'Bé cún kem đeo vòng cổ xanh, đứng hai chân vẫy đệm chân đen siêu cưng', price: 4000, hat: false, sm: 11 },
  { model: 10, name: 'Khoai (ngồi đợi)', desc: 'Khoai ngồi ngước mặt đầy kiêu hãnh, duỗi dài chân sau đợi quà', price: 2000, hat: false, sm: 9 },
  { model: 11, name: 'Chó Chậu (ngồi đợi)', desc: 'Chậu ngồi thẳng ngoan ngoãn, đuôi dài vẫy nhẹ đợi sen', price: 4000, hat: false, sm: 11 },
  { model: 12, name: 'Chẻo Tóc Mái (áo ngủ hồng)', desc: 'Ngủ mặc áo hồng tóc mái ngố, lúc đi đeo sừng tuần lộc, ngồi duỗi chân siêu ngoan', hat: false, sm: 12 },
];

const defaultDogs = () => [{ model: 0, hat: true, sm: 0 }];

class EconomyStore extends Store {
  constructor() { super(SAVE_KEY); }
  defaultData() {
    return { coins: 250, inv: { flower: 1 }, ownedOutfits: ['noel'], dogs: defaultDogs(), boughtAnimals: [], claimedGifts: [], spent: 0, earned: 250 };
  }
  parse(raw) {
    const dogs = Array.isArray(raw.dogs) && raw.dogs.length > 0
      ? raw.dogs.map(d => ({
        model: DOG_TYPES.some(t => t.model === d?.model) ? d.model : 0,
        hat: typeof d?.hat === 'boolean' ? d.hat : true,
        sm: Number.isInteger(d?.sm) ? Math.max(0, Math.min(12, d.sm)) : 0,
      }))
      : defaultDogs();
    return {
      coins: Number.isFinite(raw.coins) ? Math.max(0, Math.floor(raw.coins)) : 250,
      inv: raw.inv && typeof raw.inv === 'object' ? { ...raw.inv } : {},
      ownedOutfits: Array.isArray(raw.ownedOutfits) ? [...new Set(['noel', ...raw.ownedOutfits])] : ['noel'],
      dogs,
      boughtAnimals: Array.isArray(raw.boughtAnimals) ? raw.boughtAnimals.filter(a => a && LIVESTOCK_TYPES.some(t => t.kind === a.kind)) : [],
      claimedGifts: Array.isArray(raw.claimedGifts) ? [...new Set(raw.claimedGifts)] : [],
      spent: Number.isFinite(raw.spent) ? raw.spent : 0,
      earned: Number.isFinite(raw.earned) ? raw.earned : 250,
    };
  }
  get coins() { return this.data.coins; }
  get dogs() { return this.data.dogs; }
  dogCount(model) { return this.data.dogs.filter(d => d.model === model).length; }
  get boughtAnimals() { return this.data.boughtAnimals || []; }
  animalCount(kind) { return (this.data.boughtAnimals || []).filter(a => a.kind === kind).length; }
  buyAnimal(kind) {
    const t = LIVESTOCK_TYPES.find(x => x.kind === kind);
    if (!t) return { ok: false, msg: 'Không tìm thấy loài gia súc này.' };
    if (this.data.coins < t.price) return { ok: false, msg: `Chưa đủ Xu! Cần ${t.price} Xu để mua ${t.name}.` };
    this.data.coins -= t.price;
    this.data.spent += t.price;
    if (!Array.isArray(this.data.boughtAnimals)) this.data.boughtAnimals = [];
    const idx = this.animalCount(kind) + 1;
    const animal = { kind: t.kind, name: `${t.name} #${idx}` };
    this.data.boughtAnimals.push(animal);
    this.save();
    return { ok: true, msg: `Đã mua ${animal.name}! (−${t.price} Xu)`, animal, capyCount: this.animalCount('capy') };
  }
  count(id) { return this.data.inv[id] || 0; }
  hasOutfit(id) { return id === 'noel' || this.data.ownedOutfits.includes(id); }
  hasGift(key) { return this.data.claimedGifts.includes(key); }
  claimGift(key) {
    if (!key || this.hasGift(key)) return false;
    this.data.claimedGifts.push(key);
    this.save();
    return true;
  }
  buyDog(model) {
    const t = DOG_TYPES.find(x => x.model === model);
    if (!t) return { ok: false, msg: 'Không tìm thấy loại Chẻo này.' };
    const price = t.price ?? DOG_PRICE;
    const pTxt = price.toLocaleString('vi-VN');
    if (this.data.coins < price) return { ok: false, msg: `Chưa đủ Xu! Cần ${pTxt} Xu để nhận nuôi ${t.name}.` };
    this.data.coins -= price;
    this.data.spent += price;
    const dog = { model: t.model, hat: t.hat, sm: t.sm };
    this.data.dogs.push(dog);
    this.save();
    return { ok: true, msg: `Chào mừng ${t.name} về trại! (−${pTxt} Xu)`, dog, index: this.data.dogs.length - 1 };
  }

  earn(amount, reason = '') {
    const n = Math.max(0, Math.floor(amount));
    if (!n) return false;
    this.data.coins += n;
    this.data.earned += n;
    this.save();
    return reason ? `+${n} Xu (${reason})` : `+${n} Xu`;
  }
  // hoàn tiền công trình đã phá: không tính là tiền kiếm được
  refund(amount) {
    this.data.coins += amount;
    this.data.spent = Math.max(0, this.data.spent - amount);
    this.save();
  }
  spend(amount) {
    const n = Math.max(0, Math.floor(amount));
    if (!n) return true;
    if (this.data.coins < n) return false;
    this.data.coins -= n;
    this.data.spent += n;
    this.save();
    return true;
  }
  addItem(id, qty = 1) {
    if (!ITEMS[id]) return;
    this.data.inv[id] = (this.data.inv[id] || 0) + qty;
    this.save();
  }
  useItem(id, n = 1) {
    if (this.count(id) < n) return false;
    this.data.inv[id] -= n;
    if (this.data.inv[id] <= 0) delete this.data.inv[id];
    this.save();
    return true;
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
