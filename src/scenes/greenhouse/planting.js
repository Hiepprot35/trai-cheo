// GreenhouseScene: gieo, tưới, thu hoạch trên các ô trồng của luống và chậu. Gộp vào prototype ở ../greenhouse.js.
import { G, keys, gameNow } from '../../core/data.js';
import { leftText } from '../../systems/farm/garden.js';
import { FURN_MAP } from '../../systems/placement/furniture.js';
import { ghPlaced, ghSpot, cropStage, cropLeft, setCrop } from '../../systems/farm/greenhouse.js';
import { SEEDS, Garden } from '../../systems/farm/garden.js';
import { Economy } from '../../systems/progress/economy.js';
import { SFX } from '../../systems/audio/sfx.js';
import { Tool } from '../../systems/tools.js';
import { FARM_TOOL, harvestReward } from '../world/farm.js';
import { say } from '../../ui/ui.js';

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
    if (st === 'grow') return `Đang lớn (còn ${leftText(cropLeft(crop))})`;
    if (Tool.kind !== FARM_TOOL[st]) return `${VERB[st]}: cầm ${Tool.name(FARM_TOOL[st])}`;
    return st === 'water' ? `Tưới nước (E) [${Garden.waterLeft()}/${Garden.data.maxWater}]` : `${VERB[st]} (E)`;
  },
  // cầm đúng công cụ cho ô này chưa
  canWork(t) { return (!!t.item.crops?.[t.i] && Tool.current === 'hoe') || Tool.kind === FARM_TOOL[this.cellState(t)]; },
  workCell(t) {
    const crop = t.item.crops?.[t.i], st = this.cellState(t);
    const redraw = () => this.renderFurniture();
    if (crop && Tool.current === 'hoe') { setCrop(t.item, t.i, null); SFX.play('hoe'); redraw(); return say('Đã nhổ cây, ô trống lại.', 2000); }
    if (!this.canWork(t)) return say(st === 'grow' ? `Cây đã tưới, còn ${leftText(cropLeft(crop))} nữa là thu hoạch!` : `Chỗ này cần ${Tool.name(FARM_TOOL[st])}`, 2400);
    if (st === 'seed') {
      const id = Tool.current, kind = id.slice(5);
      // cây ăn quả thân gỗ quá to, không trồng trong luống
      if (SEEDS.find(sd => sd.kind === kind)?.isTree) return say('Cây thân gỗ to quá, trồng ngoài trại nhé!', 2600);
      if (!Economy.useItem(id)) return;
      setCrop(t.item, t.i, { kind, at: gameNow(), watered: false }); SFX.play('plant'); redraw();
      return say(`Đã gieo hạt. Còn ${Economy.count(id)} gói.`, 1600);
    }
    if (st === 'water') {
      if (Garden.waterLeft() <= 0) return say('Bình tưới hết nước! Lại bể nước, giữ Bình tưới rồi bấm E.', 3000);
      Garden.data.water--; Garden.save();
      setCrop(t.item, t.i, { ...crop, watered: true, at: gameNow() });
      SFX.play('plant'); this.fx.love(t.x, t.y - 8, 2); redraw();
      return say(`Đã tưới nước! Bình còn ${Garden.waterLeft()}/${Garden.data.maxWater}.`, 2200);
    }
    if (st === 'harvest') {
      setCrop(t.item, t.i, null);
      Garden.data.harvested++; Garden.save();
      SFX.play('harvest'); this.fx.harvest(t.x, t.y - 10);
      redraw();
      return harvestReward(crop.kind);
    }
    say(`Cây đã tưới, còn ${leftText(cropLeft(crop))} nữa là thu hoạch!`);
  },
  // giữ E rồi đi: gieo, tưới liền các ô
  repeatPlanting() {
    if (G.modal || !keys.has('e') || this.placer.active || this.arranging) return;
    const t = this.cellTarget();
    if (!t || !['seed', 'water'].includes(this.cellState(t)) || !this.canWork(t)) return;
    if (this.cellState(t) === 'water' && !Garden.waterLeft()) return;
    if (this.cellState(t) === 'seed' && SEEDS.find(sd => 'seed_' + sd.kind === Tool.current)?.isTree) return;
    this.workCell(t);
  },
  nearTank() {
    const list = ghPlaced();
    return list.some(it => { if (!FURN_MAP[it.id].water) return false; const s = ghSpot(it, list); return Math.abs(this.me.x - s.x) < 30 && Math.abs(this.me.y - s.y) < 22; });
  },
  refill() {
    Garden.refillWater(); SFX.play('plant'); this.fx.love(this.me.x, this.me.y - 14, 3);
    say(`Đã múc đầy bình (${Garden.waterLeft()}/${Garden.data.maxWater}).`, 2000);
  },
};
