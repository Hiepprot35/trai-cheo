// GreenhouseScene: gieo, tưới, thu hoạch trên các ô trồng của luống và chậu. Gộp vào prototype ở ../greenhouse.js.
import { FURN_MAP } from '../../systems/furniture.js';
import { ghPlaced, ghSpot, cropStage, cropLeft, setCrop } from '../../systems/greenhouse.js';
import { SEEDS, Garden } from '../../systems/garden.js';
import { Economy } from '../../systems/economy.js';
import { SFX } from '../../systems/sfx.js';
import { playFx } from '../../systems/pixelfx.js';
import { Tool } from '../../systems/tools.js';
import { FARM_TOOL, harvestReward } from '../world/farm.js';
import { say, openSeedMenu } from '../../ui/ui.js';

const VERB = { seed: 'Gieo hạt', water: 'Tưới nước', harvest: 'Thu hoạch' };

export const plantingMethods = {
  cellsNow() {
    const list = ghPlaced(), out = [];
    for (const item of list) {
      if (item.uid === this.hidden || (this.hidden && item.on === this.hidden)) continue;
      const spot = ghSpot(item, list);
      FURN_MAP[item.id].cells?.forEach(([cx, cy], i) => out.push({ item, i, x: spot.x + cx, y: spot.y + cy }));
    }
    return out;
  },
  cellNear(x, y, reach) {
    const d = c => Math.hypot(c.x - x, c.y - 5 - y);
    return this.cellsNow().filter(c => d(c) <= reach).sort((a, b) => d(a) - d(b))[0] || null;
  },
  // ô đang quay mặt vào
  cellTarget() {
    const p = this.me, v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[p.dir];
    return this.cellNear(p.x + v[0] * 14, p.y - 4 + v[1] * 14, 26);
  },
  cellState(t) {
    const crop = t.item.crops?.[t.i];
    if (!crop) return 'seed';
    if (!crop.watered) return 'water';
    return cropStage(crop) === 2 ? 'harvest' : 'grow';
  },
  cellPrompt(t) {
    const st = this.cellState(t), crop = t.item.crops?.[t.i];
    if (crop && Tool.current === 'hoe') return 'Nhổ bỏ cây (E)';
    if (st === 'grow') return `Đang lớn (${cropLeft(crop)}s)`;
    if (Tool.current !== FARM_TOOL[st]) return `${VERB[st]}: cầm ${Tool.name(FARM_TOOL[st])}`;
    return st === 'water' ? `Tưới nước (E) [${Garden.waterLeft()}/${Garden.data.maxWater}]` : `${VERB[st]} (E)`;
  },
  // cầm đúng công cụ cho ô này chưa
  canWork(t) { return (!!t.item.crops?.[t.i] && Tool.current === 'hoe') || Tool.current === FARM_TOOL[this.cellState(t)]; },
  workCell(t) {
    const crop = t.item.crops?.[t.i], st = this.cellState(t);
    const redraw = () => this.renderFurniture();
    if (crop && Tool.current === 'hoe') { setCrop(t.item, t.i, null); SFX.play('hoe'); redraw(); return say('Đã nhổ cây, ô trống lại.', 2000); }
    if (!this.canWork(t)) return say(st === 'grow' ? `Cây đã tưới, còn ${cropLeft(crop)} giây nữa là thu hoạch!` : `Chỗ này cần ${Tool.name(FARM_TOOL[st])}`, 2400);
    if (st === 'seed') {
      // cây ăn quả thân gỗ quá to, không trồng trong luống
      const owned = SEEDS.filter(sd => !sd.isTree && Economy.count('seed_' + sd.kind) > 0).map(sd => ({ ...sd, name: `${sd.name} (còn ${Economy.count('seed_' + sd.kind)})` }));
      if (!owned.length) return say('Hết hạt giống rồi, ghé tiệm mua thêm nhé!', 2600);
      return openSeedMenu(owned, sd => {
        if (!Economy.useItem('seed_' + sd.kind)) return;
        setCrop(t.item, t.i, { kind: sd.kind, at: Date.now(), watered: false }); SFX.play('plant'); redraw();
        say(`Đã gieo hạt. Đổi sang ${Tool.name('can')} rồi bấm E để tưới nhé!`, 2600);
      }, 'Chọn hạt giống');
    }
    if (st === 'water') {
      if (Garden.waterLeft() <= 0) return say('Bình tưới hết nước! Lại bể nước, giữ Bình tưới rồi bấm E.', 3000);
      Garden.data.water--; Garden.save();
      setCrop(t.item, t.i, { ...crop, watered: true, at: Date.now() });
      SFX.play('plant'); this.burst(t.x, t.y - 8, 2); redraw();
      return say(`Đã tưới nước! Bình còn ${Garden.waterLeft()}/${Garden.data.maxWater}.`, 2200);
    }
    if (st === 'harvest') {
      setCrop(t.item, t.i, null);
      Garden.data.harvested++; Garden.save();
      SFX.play('harvest'); playFx(this, 'harvest', t.x, t.y - 10);
      redraw();
      return harvestReward(crop.kind);
    }
    say(`Cây đã tưới, còn ${cropLeft(crop)} giây nữa là thu hoạch!`);
  },
  nearTank() {
    const list = ghPlaced();
    return list.some(it => { if (!FURN_MAP[it.id].water) return false; const s = ghSpot(it, list); return Math.abs(this.me.x - s.x) < 30 && Math.abs(this.me.y - s.y) < 22; });
  },
  refill() {
    Garden.refillWater(); SFX.play('plant'); this.burst(this.me.x, this.me.y - 14, 3);
    say(`Đã múc đầy bình (${Garden.waterLeft()}/${Garden.data.maxWater}).`, 2000);
  },
};
