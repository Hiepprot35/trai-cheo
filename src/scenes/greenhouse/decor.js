// GreenhouseScene: vẽ đồ đang bày (kèm cây trong ô trồng), đặt, dời và cất. Gộp vào prototype ở ../greenhouse.js.
import { G, texKey } from '../../core/data.js';
import { GREENHOUSE as GH } from '../../maps/greenhouseData.js';
import { Furniture, FURN_MAP, drawFurnitureSprite } from '../../systems/furniture.js';
import { ghPlaced, ghSpot, cropStage } from '../../systems/greenhouse.js';
import { footOf } from '../../systems/greenhousePlacement.js';
import { plantCanvas, dropIcon } from '../../systems/garden.js';
import { playFx } from '../../systems/pixelfx.js';
import { buildNavGrid } from '../../systems/path.js';
import { say, setDecorBar } from '../../ui/ui.js';

export const BOUNDS = { x0: 20, x1: GH.w - 20, y0: 68, y1: GH.h - 2 };

export const ghDecorMethods = {
  itemTexture(def) { return def.tex || texKey(this, drawFurnitureSprite(def.id)); },
  renderFurniture() {
    for (const o of this.decor || []) o.stop ? o.stop() : o.destroy();
    this.decor = [];
    this.hits = [];                                      // khung ảnh từng món để bấm trúng
    this.drops = [];
    const solids = [], list = ghPlaced(), keep = o => (this.decor.push(o), o);
    for (const it of list) {
      const def = FURN_MAP[it.id];
      if (!def || (this.hidden && (it.uid === this.hidden || it.on === this.hidden))) continue;
      const spot = ghSpot(it, list), x = Math.round(spot.x), y = Math.round(spot.y);
      const im = keep(this.add.image(x, y + (def.dy || 0), this.itemTexture(def)).setOrigin(0.5, 1).setFlipX(!!it.flip).setDepth(def.walkable ? -50 : spot.depth));
      this.hits.push({ item: it, rect: im.getBounds(), depth: im.depth });
      if (!def.walkable && !def.wall && !it.on) {
        keep(this.add.image(x, y - 2, 'shadow').setDisplaySize(def.w * 1.2, Math.max(7, def.h * 0.55)).setDepth(-60));
        solids.push(footOf(def, it.x, it.y));
      }
      def.cells?.forEach(([cx, cy], i) => {
        const crop = it.crops?.[i];
        if (!crop) return;
        const px = x + cx, py = y + cy, st = cropStage(crop);
        // (px, py) là chỗ chân thân chạm đất: ảnh 'bare' chừa 3px dưới chân, rồi đắp ụn đất đè lên gốc
        const depth = spot.depth + 0.2 + i * 0.001, heap = def.small ? 'gh_heap_s' : 'gh_heap_m';
        keep(this.add.image(px, py + 3, texKey(this, plantCanvas(crop.kind, st, 'bare'))).setOrigin(0.5, 1).setDepth(depth));
        keep(this.add.image(px - (def.small ? 3 : 4), py - 1, heap).setOrigin(0).setDepth(depth + 0.0005));
        if (!crop.watered) this.drops.push(keep(this.add.image(px, py - 12, texKey(this, dropIcon())).setOrigin(0.5, 1).setDepth(8e4)).setData('y', py - 12));
        if (st === 2) { const fx = playFx(this, 'sparkle', px, py - 5, { depth: spot.depth + 0.3, seed: it.uid * 31 + i }); if (fx) keep(fx); }
      });
    }
    this.solids = [...GH.solids, ...solids];
    this.nav = buildNavGrid(GH.w, GH.h, this.solids, BOUNDS, 8, 4);
    this.cropSig = this.cropSignature();
  },
  cropSignature() { return ghPlaced().map(it => (it.crops || []).map(c => cropStage(c)).join('')).join('|'); },
  // cây lớn theo giờ thật: đổi giai đoạn thì vẽ lại
  updateCrops(dt) {
    for (const d of this.drops) d.y = d.getData('y') + Math.sin(G.t * 5 + d.x) * 1.5;
    this.cropT = (this.cropT || 0) + dt;
    if (this.cropT < 0.5) return;
    this.cropT = 0;
    if (this.cropSignature() !== this.cropSig) this.renderFurniture();
  },

  startPlacing(id, mode = 'inventory') {
    this.cancelDecor();
    this.placer.start(id, mode);
  },
  rotateDecor() { return this.placer.rotate(); },
  // chế độ sắp xếp: chạm một món để nhấc lên, rồi đặt chỗ khác hoặc cất vào túi
  startRemoveDecor() {
    this.cancelDecor();
    this.arranging = true;
    this.arrangeBar();
  },
  arrangeBar() {
    if (this.arranging) setDecorBar('Chạm một món để dời hoặc cất vào túi (bàn phím: đứng gần rồi bấm E)', () => this.cancelDecor());
  },
  cancelDecor() {
    const active = !!(this.placer.active || this.arranging);
    this.arranging = false;
    this.placer.stop();
    setDecorBar('');
    return active;
  },
  pickUp(item) {
    if (!item) return say('Không có món nào ở đây');
    this.placer.start(item.id, 'move', item);
  },
  itemAt(x, y) {
    return this.hits.filter(h => h.rect.contains(x, y)).sort((a, b) => b.depth - a.depth)[0]?.item;
  },
  itemNear(x, y) {
    const list = ghPlaced(), d = it => { const s = ghSpot(it, list); return Math.hypot(s.x - x, s.y - FURN_MAP[it.id].h / 2 - y); };
    return list.filter(it => d(it) < 28).sort((a, b) => d(a) - d(b))[0];
  },
  clearAllDecor() {
    this.cancelDecor();
    return Furniture.clearAllPlaced(['gh']);
  },
};
