#!/usr/bin/env node
// Kiểm thử luật chuồng trại (src/systems/farm/ranchStore.js): npm run test:ranch
import assert from 'node:assert/strict';
import test from 'node:test';

const store = new Map();
globalThis.localStorage = {
  getItem: k => store.get(k) ?? null,
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: k => { store.delete(k); },
};

const { Economy } = await import('../src/systems/progress/economy.js');
const { BuildingStore } = await import('../src/systems/placement/buildings.js');
const { Garden } = await import('../src/systems/farm/garden.js');
const { Ranch, MAX_ANIMALS_PER_BUILDING } = await import('../src/systems/farm/ranchStore.js');

// ván mới: nhiều xu, nhiều thóc; coops/barns là số chuồng tự xây thêm
function fresh({ coops = 0, barns = 0, bought = [] } = {}) {
  store.clear();
  Economy.data = Economy.defaultData();
  Economy.data.coins = 1e6;
  Economy.data.boughtAnimals = bought;
  BuildingStore.data = { placed: [], seq: 1 };
  for (let i = 0; i < coops; i++) BuildingStore.add('coop', i * 8, 0);
  for (let i = 0; i < barns; i++) BuildingStore.add('barn', i * 8, 8);
  Garden.data.grain = 100;
  Ranch._data = null;
  return { coop: Ranch.buildings('coop'), barn: Ranch.buildings('barn') };
}
const fill = (kind, n) => Array.from({ length: n }, () => Ranch.buy(kind));

test('mỗi chuồng tối đa 5 con; ván mới có sẵn 2 gà, 1 bò, 1 cừu', () => {
  const { coop, barn } = fresh();
  assert.equal(MAX_ANIMALS_PER_BUILDING, 5);
  assert.equal(Ranch.tag(coop[0]), '2/5');
  assert.deepEqual(Ranch.animalsIn(barn[0].buildingId).map(a => a.kind), ['cow', 'sheep']);
  for (const b of Ranch.buildings()) {
    assert.deepEqual(Object.keys(b).sort(), ['animalIds', 'buildingId', 'maxCapacity', 'troughFoodCount', 'type']);
  }
});

test('1. chuồng 1 đủ 5 thì con thứ 6 sang chuồng 2 cùng loại', () => {
  const { coop: [one, two] } = fresh({ coops: 1 });
  assert.ok(fill('chicken', 3).every(r => r.ok && r.buildingId === one.buildingId));
  assert.equal(Ranch.tag(one), '5/5 - Đầy');
  const sixth = Ranch.buy('chicken');
  assert.equal(sixth.ok, true);
  assert.equal(sixth.buildingId, two.buildingId);
  assert.equal(two.animalIds.length, 1);
  assert.equal(one.animalIds.length, 5);
});

test('ưu tiên chuồng đang chọn khi còn chỗ, đầy thì tự chuyển', () => {
  const { coop: [one, two] } = fresh({ coops: 1 });
  Ranch.select(two.buildingId);
  assert.ok(fill('chicken', 5).every(r => r.buildingId === two.buildingId));
  assert.equal(Ranch.buy('chicken').buildingId, one.buildingId);
});

test('bò và cừu dùng chung chuồng bò', () => {
  const { barn: [one, two] } = fresh({ barns: 1 });
  fill('cow', 2); fill('sheep', 1);
  assert.equal(Ranch.tag(one), '5/5 - Đầy');
  assert.equal(Ranch.buy('sheep').buildingId, two.buildingId);
});

test('2. cả 2 chuồng đủ 5/5 thì chặn mua, không trừ xu, có thông báo', () => {
  const { coop } = fresh({ coops: 1 });
  assert.ok(fill('chicken', 8).every(r => r.ok));
  assert.deepEqual(coop.map(b => Ranch.tag(b)), ['5/5 - Đầy', '5/5 - Đầy']);
  const coins = Economy.coins, total = Ranch.countKind('chicken');
  const res = Ranch.buy('chicken');
  assert.equal(res.ok, false);
  assert.equal(res.msg, 'Tất cả chuồng gà đã đầy (5/5). Hãy xây thêm chuồng mới!');
  assert.equal(Economy.coins, coins);
  assert.equal(Ranch.countKind('chicken'), total);
});

test('thiếu xu thì không thêm vật nuôi; lợn và capi không theo luật chuồng', () => {
  fresh();
  Economy.data.coins = 0;
  assert.equal(Ranch.buy('cow').ok, false);
  assert.equal(Ranch.countKind('cow'), 1);
  Economy.data.coins = 1e4;
  for (let i = 0; i < 7; i++) assert.equal(Ranch.buy('pig').ok, true);
  assert.equal(Economy.animalCount('pig'), 7);
});

test('3. không cho ăn thì qua ngày không có sản phẩm', () => {
  const { coop: [coop] } = fresh();
  assert.equal(Ranch.newDay(), 0);
  assert.ok(Ranch.animals().every(a => !a.hasProduct));
  assert.equal(Ranch.harvestEggs(coop.buildingId), null);
  assert.equal(Ranch.harvest(Ranch.animals().find(a => a.kind === 'cow').id), null);
  assert.equal(Economy.count('egg') + Economy.count('farm_milk') + Economy.count('wool'), 0);
});

test('4. cho ăn đủ thì hôm sau có trứng, sữa, len; thu hoạch cộng đúng vào túi', () => {
  const { coop: [coop], barn: [barn] } = fresh();
  assert.deepEqual(Ranch.trough(coop.buildingId), { foodAmount: 0, isFedToday: false });
  assert.equal(Ranch.feed(coop.buildingId).used, 2);
  assert.equal(Ranch.feed(barn.buildingId).used, 2);
  assert.equal(Garden.grainCount(), 96);
  assert.deepEqual(Ranch.trough(coop.buildingId), { foodAmount: 2, isFedToday: true });
  assert.equal(Ranch.feed(coop.buildingId).reason, 'fed');
  assert.equal(Garden.grainCount(), 96);
  assert.ok(Ranch.animals().every(a => !a.hasProduct), 'chưa qua ngày thì chưa có');

  assert.equal(Ranch.newDay(), 4);
  assert.deepEqual(Ranch.trough(coop.buildingId), { foodAmount: 0, isFedToday: false });
  assert.ok(Ranch.animals().every(a => a.hasProduct && !a.isFedToday));

  assert.equal(Ranch.harvestEggs(coop.buildingId).qty, 2);
  const [cow, sheep] = Ranch.animalsIn(barn.buildingId);
  assert.equal(Ranch.harvest(cow.id).id, 'farm_milk');
  assert.equal(Ranch.harvest(sheep.id).id, 'wool');
  assert.equal(Economy.count('egg'), 2);
  assert.equal(Economy.count('farm_milk'), 1);
  assert.equal(Economy.count('wool'), 1);
  assert.equal(Ranch.harvest(cow.id), null, 'không thu hai lần');
  assert.equal(Ranch.harvestEggs(coop.buildingId), null);
});

test('thiếu thóc chỉ con được ăn mới có sản phẩm', () => {
  const { coop: [coop] } = fresh();
  Garden.data.grain = 1;
  const res = Ranch.feed(coop.buildingId);
  assert.equal(res.used, 1);
  assert.equal(res.stillHungry, 1);
  assert.equal(Ranch.feed(coop.buildingId).reason, 'nofood');
  Ranch.newDay();
  assert.equal(Ranch.eggsIn(coop.buildingId).length, 1);
});

test('sản phẩm chưa thu vẫn còn sang ngày sau, không cộng dồn', () => {
  const { coop: [coop] } = fresh();
  Ranch.feed(coop.buildingId);
  Ranch.newDay();
  assert.equal(Ranch.newDay(), 0);
  assert.equal(Ranch.harvestEggs(coop.buildingId).qty, 2);
});

test('lưu rồi nạp lại giữ nguyên trạng thái', () => {
  const { coop: [coop] } = fresh();
  Ranch.feed(coop.buildingId);
  const before = structuredClone(Ranch.data);
  Ranch._data = null;
  assert.deepEqual(Ranch.data, before);
});

test('bản lưu cũ: giữ đủ gà bò đã mua, con dư chờ tới khi có chuồng mới', () => {
  const bought = [...Array(7).fill({ kind: 'chicken' }), { kind: 'pig', name: 'Lợn hồng #1' }];
  const { coop: [one] } = fresh({ bought });
  assert.equal(Ranch.countKind('chicken'), 7);
  assert.equal(one.animalIds.length, 5);
  assert.equal(Ranch.animals().filter(a => !a.buildingId).length, 2);
  assert.deepEqual(Economy.boughtAnimals.map(a => a.kind), ['pig']);
  assert.equal(Ranch.buy('chicken').full, true);
  BuildingStore.add('coop', 0, 0);
  const [, two] = Ranch.buildings('coop');
  assert.equal(two.animalIds.length, 2);
  assert.ok(Ranch.animals().every(a => a.buildingId));
});

test('phá chuồng: vật nuôi dọn sang chuồng còn chỗ, thóc đã ăn đi theo; thiếu chỗ thì không cho phá', () => {
  const { coop: [base, built] } = fresh({ coops: 1 });
  fill('chicken', 4);
  assert.equal(built.animalIds.length, 1);
  Ranch.feed(built.buildingId);
  const res = Ranch.removeBuilding(built.buildingId);
  assert.equal(res.ok, false);
  assert.equal(Ranch.building(built.buildingId).animalIds.length, 1);
  const gone = base.animalIds.pop();
  delete Ranch.data.animals[gone];
  assert.equal(Ranch.removeBuilding(built.buildingId).ok, true);
  assert.equal(base.animalIds.length, 5);
  assert.equal(base.troughFoodCount, 1);
  assert.equal(Ranch.data.buildings[built.buildingId], undefined);
});
