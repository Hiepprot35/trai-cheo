// Dữ liệu nhà kính: đồ bày mặc định lần đầu, cây trong các ô trồng và kiểu nền (lưu chung kho nội thất).
import { Furniture, FURN_MAP } from '../placement/furniture.js';
import { gameNow } from '../../core/data.js';
import { growFor } from './garden.js';
import { cropAge } from './garden/seeds.js';
import { GH_DEFAULT, GH_FLOORS } from '../placement/greenhouseItems.js';

export const GH = 'gh';
export const ghPlaced = () => Furniture.placedOn(GH);

export const ghFloor = () => GH_FLOORS.find(f => f.id === Furniture.data.ghFloor) || GH_FLOORS[0];
export const ownsFloor = id => id === GH_FLOORS[0].id || !!Furniture.data.ghFloors?.includes(id);
export function buyFloor(id, economy) {
  const def = GH_FLOORS.find(f => f.id === id);
  if (!def || ownsFloor(id)) return { ok: false, msg: 'Nền này bạn có rồi.' };
  if (!economy.spend(def.price)) return { ok: false, msg: `Cần ${def.price} Xu để mua nền ${def.name.toLowerCase()}.` };
  Furniture.data.ghFloors = [...(Furniture.data.ghFloors || []), id];
  Furniture.save();
  return { ok: true, msg: `Đã mua nền ${def.name.toLowerCase()} (−${def.price} Xu)!` };
}
export function useFloor(id) {
  if (!ownsFloor(id)) return false;
  Furniture.data.ghFloor = id;
  Furniture.save();
  return true;
}

export function seedGreenhouse(now = gameNow()) {
  const data = Furniture.data;
  if (data.ghSeeded) return;
  const add = (id, rest) => {
    data.owned[id] = (data.owned[id] || 0) + 1;
    const item = { uid: data.seq++, id, floor: GH, flip: false, ...rest };
    data.placed.push(item);
    return item;
  };
  for (const [id, x, y, extra = {}] of GH_DEFAULT) {
    const crops = extra.crops?.map(kind => ({ kind, at: extra.ripe ? 0 : now, watered: true }));
    const host = add(id, { x, y, ...(crops && { crops }) });
    extra.pots?.forEach((pot, slot) => add(pot, { x, y, on: host.uid, slot }));
  }
  data.ghSeeded = true;
  Furniture.save();
}

// chỗ vẽ của một món: kê trên kệ/bàn thì tính theo món đỡ, còn lại là toạ độ của chính nó
export function ghSpot(item, list = ghPlaced()) {
  if (item.on) {
    const host = list.find(h => h.uid === item.on), slot = host && FURN_MAP[host.id].slots?.[item.slot];
    if (slot) return { x: host.x + (host.flip ? -slot[0] : slot[0]), y: host.y + slot[1], depth: host.y + .1 + (slot[1] + 60) / 1000 };
  }
  return { x: item.x, y: item.y, depth: item.y };
}
export const hostedOn = uid => ghPlaced().filter(p => p.on === uid);
export const isPlanted = item => !!item.crops?.some(Boolean);

// -1: ô trống, 0: chưa tưới hoặc mầm, 1: cây non, 2: chín (cùng nhịp với ruộng ngoài trại)
export function cropStage(crop) {
  if (!crop) return -1;
  if (!crop.watered) return 0;
  const g = growFor(crop.kind), e = cropAge(crop.at);
  return e < g[0] ? 0 : e < g[1] ? 1 : 2;
}
export const cropLeft = crop => Math.max(0, growFor(crop.kind)[1] - cropAge(crop.at));

export function setCrop(item, i, crop) {
  if (!item.crops) item.crops = FURN_MAP[item.id].cells.map(() => null);
  item.crops[i] = crop;
  Furniture.save();
}
