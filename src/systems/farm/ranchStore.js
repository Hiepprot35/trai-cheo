// Sổ chuồng trại: chuồng gà / chuồng bò cừu, sức chứa, máng ăn, sản phẩm theo ngày (localStorage).
// Chỉ có luật, không đụng Phaser: phần vẽ và tương tác ở scenes/world/ranchCare.js. Kiểm thử: npm run test:ranch.
// Lợn và Capi không theo luật chuồng, vẫn nằm trong Economy.boughtAnimals.
import { readJSON, writeJSON } from '../../core/storage.js';
import { Economy, LIVESTOCK_TYPES } from '../progress/economy.js';
import { BuildingStore } from '../placement/buildings.js';
import { Garden } from './garden.js';

export const MAX_ANIMALS_PER_BUILDING = 5;
const KEY = 'trai-cheo-ranch-v1';

export const BUILDING_TYPES = {
  coop: { name: 'Chuồng gà', kinds: ['chicken'] },
  barn: { name: 'Chuồng bò', kinds: ['cow', 'sheep'] },
};
export const PRODUCTS = {
  chicken: { id: 'egg', label: 'Trứng' },
  cow: { id: 'farm_milk', label: 'Sữa' },
  sheep: { id: 'wool', label: 'Len' },
};
export const typeOfKind = kind => Object.keys(BUILDING_TYPES).find(t => BUILDING_TYPES[t].kinds.includes(kind)) || null;

// hai chuồng có sẵn trong sân trại
const BASE = [{ buildingId: 'ranch_coop', type: 'coop' }, { buildingId: 'ranch_barn', type: 'barn' }];
// vật nuôi tặng sẵn khi loại chuồng đó chưa có con nào, để sân không trống
const STARTERS = { coop: ['chicken', 'chicken'], barn: ['cow', 'sheep'] };

const read = () => {
  try {
    const raw = readJSON(KEY);
    if (raw && typeof raw.buildings === 'object' && typeof raw.animals === 'object') return { selected: {}, seq: 1, ...raw };
  } catch { /* hỏng thì dựng lại */ }
  return null;
};

function createAnimal(data, kind, buildingId) {
  const t = LIVESTOCK_TYPES.find(x => x.kind === kind);
  const no = Object.values(data.animals).filter(a => a.kind === kind).length + 1;
  const animal = { id: `a${data.seq++}`, kind, name: `${t.name} #${no}`, buildingId: null, isFedToday: false, hasProduct: false };
  data.animals[animal.id] = animal;
  if (buildingId) house(data, animal, buildingId);
  return animal;
}
function house(data, animal, buildingId) {
  animal.buildingId = buildingId;
  data.buildings[buildingId].animalIds.push(animal.id);
}

export const Ranch = {
  _data: null,
  get data() {
    if (!this._data) {
      this._data = read();
      if (!this._data) this.firstSetup();
    }
    return this._data;
  },
  save() { writeJSON(KEY, this._data); },

  // lần đầu: chuyển gà, bò đã mua từ bản cũ vào chuồng rồi mới tặng thêm cho loại còn trống
  firstSetup() {
    this._data = { buildings: {}, animals: {}, selected: {}, seq: 1 };
    const old = Economy.boughtAnimals.filter(a => typeOfKind(a.kind));
    for (const a of old) createAnimal(this._data, a.kind, null);
    this.buildings();
    for (const [type, kinds] of Object.entries(STARTERS)) {
      if (old.some(a => typeOfKind(a.kind) === type)) continue;
      for (const kind of kinds) createAnimal(this._data, kind, this.pick(type).buildingId);
    }
    this.save();
    if (old.length) {
      Economy.data.boughtAnimals = Economy.boughtAnimals.filter(a => !typeOfKind(a.kind));
      Economy.save();
    }
  },

  // danh sách chuồng: hai chuồng sân trại trước, rồi chuồng tự xây theo thứ tự dựng.
  // Con nào chưa có chỗ (chuyển từ bản cũ mà dư) thì vào ngay khi có chuồng trống.
  buildings(type = null) {
    const data = this.data;
    const all = [...BASE, ...BuildingStore.list().filter(p => BUILDING_TYPES[p.id]).map(p => ({ buildingId: `b${p.uid}`, type: p.id, uid: p.uid }))];
    let changed = false;
    const list = all.map(def => {
      let b = data.buildings[def.buildingId];
      if (!b) {
        b = data.buildings[def.buildingId] = { buildingId: def.buildingId, type: def.type, maxCapacity: MAX_ANIMALS_PER_BUILDING, animalIds: [], troughFoodCount: 0 };
        changed = true;
      }
      return b;
    });
    for (const a of Object.values(data.animals)) {
      if (a.buildingId) continue;
      const room = list.find(b => b.type === typeOfKind(a.kind) && b.animalIds.length < b.maxCapacity);
      if (room) { house(data, a, room.buildingId); changed = true; }
    }
    if (changed) this.save();
    return type ? list.filter(b => b.type === type) : list;
  },
  building(id) { return this.buildings().find(b => b.buildingId === id) || null; },
  label(id) {
    const b = this.building(id);
    return b ? `${BUILDING_TYPES[b.type].name} ${this.buildings(b.type).indexOf(b) + 1}` : 'Chuồng';
  },
  // phá chuồng tự xây: vật nuôi dọn sang chuồng cùng loại còn chỗ, thóc dư về kho; không đủ chỗ thì không cho phá
  removeBuilding(id) {
    const b = this.building(id);
    if (!b) return { ok: true };
    const others = this.buildings(b.type).filter(o => o !== b);
    const room = others.reduce((n, o) => n + o.maxCapacity - o.animalIds.length, 0);
    if (room < b.animalIds.length) {
      return { ok: false, msg: `Chuồng đang có ${b.animalIds.length} con, các chuồng khác chỉ còn ${room} chỗ. Xây thêm chuồng rồi mới phá được.` };
    }
    for (const a of this.animalsIn(id)) {
      const to = others.find(o => !this.isFull(o));
      house(this.data, a, to.buildingId);
      if (a.isFedToday && b.troughFoodCount > 0) { to.troughFoodCount++; b.troughFoodCount--; }
    }
    if (b.troughFoodCount > 0) Garden.addGrain(b.troughFoodCount);
    delete this.data.buildings[id];
    if (this.data.selected[b.type] === id) delete this.data.selected[b.type];
    this.save();
    return { ok: true };
  },
  isFull(b) { return b.animalIds.length >= b.maxCapacity; },
  tag(b) { return `${b.animalIds.length}/${b.maxCapacity}${this.isFull(b) ? ' - Đầy' : ''}`; },
  animals() { return Object.values(this.data.animals); },
  animal(id) { return this.data.animals[id] || null; },
  animalsIn(id) { return (this.data.buildings[id]?.animalIds || []).map(a => this.data.animals[a]).filter(Boolean); },
  countKind(kind) { return this.animals().filter(a => a.kind === kind).length; },
  hungry(id) { return this.animalsIn(id).filter(a => !a.isFedToday); },
  // trạng thái máng trong ngày
  trough(id) {
    const b = this.building(id), count = b.animalIds.length;
    return { foodAmount: b.troughFoodCount, isFedToday: count > 0 && this.hungry(id).length === 0 };
  },

  select(id) {
    const b = this.building(id);
    if (!b || this.data.selected[b.type] === id) return;
    this.data.selected[b.type] = id;
    this.save();
  },
  // chuồng nhận con mới: chuồng đang chọn nếu còn chỗ, không thì chuồng cùng loại đầu tiên còn chỗ
  pick(type) {
    const list = this.buildings(type), chosen = list.find(b => b.buildingId === this.data.selected[type]);
    return (chosen && !this.isFull(chosen) ? chosen : list.find(b => !this.isFull(b))) || null;
  },
  fullMessage(type) {
    const n = MAX_ANIMALS_PER_BUILDING;
    return `Tất cả ${BUILDING_TYPES[type].name.toLowerCase()} đã đầy (${n}/${n}). Hãy xây thêm chuồng mới!`;
  },
  // mua ở tiệm gia súc; loài không theo luật chuồng thì mua như cũ
  buy(kind) {
    const type = typeOfKind(kind);
    if (!type) return Economy.buyAnimal(kind);
    const t = LIVESTOCK_TYPES.find(x => x.kind === kind);
    const b = this.pick(type);
    if (!b) return { ok: false, full: true, msg: this.fullMessage(type) };
    if (!Economy.spend(t.price)) return { ok: false, msg: `Chưa đủ Xu! Cần ${t.price} Xu để mua ${t.name}.` };
    const animal = createAnimal(this.data, kind, b.buildingId);
    this.save();
    return { ok: true, animal, buildingId: b.buildingId, msg: `Đã mua ${animal.name}, vào ${this.label(b.buildingId)} (${this.tag(b)}). (−${t.price} Xu)` };
  },

  // đổ thóc vào máng: mỗi con đói tốn 1 Thóc; truyền animalId để chỉ cho con đó ăn
  feed(buildingId, animalId = null) {
    const b = this.building(buildingId);
    if (!b || !b.animalIds.length) return { ok: false, reason: 'empty' };
    const want = this.hungry(buildingId).filter(a => !animalId || a.id === animalId);
    if (!want.length) return { ok: false, reason: 'fed' };
    const used = Math.min(want.length, Garden.grainCount());
    if (!used) return { ok: false, reason: 'nofood' };
    Garden.useGrain(used);
    b.troughFoodCount += used;
    for (const a of want.slice(0, used)) a.isFedToday = true;
    this.data.selected[b.type] = buildingId;
    this.save();
    return { ok: true, used, left: Garden.grainCount(), stillHungry: this.hungry(buildingId).length };
  },
  // sang ngày: con đã ăn thì có sản phẩm, ăn hết phần của mình trong máng; thóc còn dư dùng cho ngày mới
  newDay() {
    let produced = 0;
    for (const b of this.buildings()) {
      for (const a of this.animalsIn(b.buildingId)) {
        if (!a.isFedToday) continue;
        if (!a.hasProduct) produced++;
        a.hasProduct = true;
        a.isFedToday = false;
        b.troughFoodCount = Math.max(0, b.troughFoodCount - 1);
      }
      for (const a of this.animalsIn(b.buildingId).slice(0, b.troughFoodCount)) a.isFedToday = true;
    }
    this.save();
    return produced;
  },
  // thu sản phẩm của một con, cộng vào túi đồ
  harvest(animalId) {
    const a = this.animal(animalId);
    if (!a?.hasProduct) return null;
    const p = PRODUCTS[a.kind];
    a.hasProduct = false;
    this.save();
    Economy.addItem(p.id, 1);
    return { ...p, qty: 1 };
  },
  eggsIn(buildingId) { return this.animalsIn(buildingId).filter(a => a.kind === 'chicken' && a.hasProduct); },
  // nhặt hết trứng trong ổ của một chuồng gà
  harvestEggs(buildingId) {
    const hens = this.eggsIn(buildingId);
    for (const a of hens) this.harvest(a.id);
    return hens.length ? { ...PRODUCTS.chicken, qty: hens.length } : null;
  },
};
