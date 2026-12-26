// WorldScene: cuốc đất, gieo, tưới, thu hoạch. Gộp vào prototype ở ../world.js.
import { leftText } from '../../systems/farm/garden.js';
import { G, keys, texKey } from '../../core/data.js';
import { SEEDS, Garden, plantCanvas, harvestIconCanvas, soilTile, treeSoil, dropIcon } from '../../systems/farm/garden.js';
import { Economy, ITEMS } from '../../systems/progress/economy.js';
import { OutdoorDecor, OUTDOOR_MAP } from '../../systems/placement/outdoorDecor.js';
import { Quests } from '../../systems/progress/quest.js';
import { say } from '../../ui/ui.js';
import { SFX } from '../../systems/audio/sfx.js';
import { MapData } from '../../maps/cache.js';
import { Tool } from '../../systems/tools.js';

// công cụ cần cho từng việc trên ô đất
export const FARM_TOOL = { hoe: 'hoe', seed: 'seed', water: 'can', harvest: 'hand', grow: 'hand' };

// phần thưởng khi thu hoạch, dùng chung cho ruộng ngoài trại và luống trong nhà kính
export function harvestReward(kind) {
  const def = SEEDS.find(sd => sd.kind === kind);
  Quests.progress('harvest', 1);
  if (def && def.grain) {
    const total = Garden.addGrain(def.grain);
    return say(`Thu hoạch ${def.name}: +${def.grain} Thóc vào kho (Tổng: ${total} Thóc)!`, 3200);
  }
  const cropId = 'crop_' + kind;
  if (ITEMS[cropId]) {
    Economy.addItem(cropId, 1);
    return say(`Thu hoạch ${ITEMS[cropId].name}: +1 vào Túi đồ (bán được ${ITEMS[cropId].sell} Xu)!`, 3200);
  }
  Economy.addItem('flower', 1); Economy.earn(15);
  return say('Hái được hoa tươi (+15 Xu & cất vào Túi đồ)!', 2800);
}

export const farmMethods = {
  // bé hạt giống đầu tiên để người chơi gieo thử, chỉ tặng một lần
  grantStarterSeeds() {
    if (Garden.data.starter) return;
    for (const [k, n] of [['wheat', 6], ['radish', 4], ['onion', 4], ['chili', 3], ['grape', 3], ['sunflower', 3]]) Economy.addItem('seed_' + k, n);
    Garden.data.starter = 1; Garden.save();
  },
  // ô đất ngay phía trước nhân vật, giống con trỏ công cụ của Stardew
  hasOutdoorAtTile(tx, ty) {
    const x0 = tx * 16, y0 = ty * 16, x1 = x0 + 16, y1 = y0 + 16;
    for (const it of OutdoorDecor.placed()) {
      const def = OUTDOOR_MAP[it.id];
      if (!def) continue;
      if (def.walkable) {
        if (it.x >= x0 - 4 && it.x <= x1 + 4 && it.y >= y0 - 4 && it.y <= y1 + 4) return true;
      } else {
        const hw = Math.max(8, (def.w || 16) / 2);
        const h = Math.max(10, def.h || 12);
        if (x1 > it.x - hw && x0 < it.x + hw && y1 > it.y - h && y0 < it.y + 4) return true;
      }
    }
    return false;
  },
  farmTarget() {
    const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[this.me.dir];
    const tx = Math.floor((this.me.x + v[0] * 12) / 16), ty = Math.floor((this.me.y - 2 + v[1] * 12) / 16);
    const stage = Garden.stageAt(tx, ty), tilled = Garden.isTilled(tx, ty);
    if (!tilled) {
      if (!MapData.world.canTill(tx, ty) || this.nearest(30) || this.hasOutdoorAtTile(tx, ty)) return null;
      return { tx, ty, state: 'hoe', label: 'Cuốc đất (E)' };
    }
    if (stage < 0) return { tx, ty, state: 'seed', label: Tool.kind === 'seed' ? `Gieo ${ITEMS[Tool.current].name.toLowerCase()} (E, giữ để gieo liền)` : 'Chọn hạt trên thanh đồ để gieo • Chuột phải vun lại' };
    if (!Garden.get(tx, ty).watered) return { tx, ty, state: 'water', label: `Tưới nước (E) [${Garden.waterLeft()}/${Garden.data.maxWater}]` };
    if (stage === 2) return { tx, ty, state: 'harvest', label: 'Thu hoạch (E)' };
    return { tx, ty, state: 'grow', label: `Đang lớn (còn ${leftText(Garden.leftAt(tx, ty))})` };
  },
  nearPond() { return MapData.world.waterNear(this.me.x, this.me.y, 22); },
  farmAct(ft) {
    const { tx, ty } = ft, cx = tx * 16 + 8, cy = ty * 16 + 12;
    if (ft.state === 'hoe') {
      this.me.hoeT = this.me.hoeDur; this._pendingTill = { t: this.me.hoeDur * .6, tx, ty };
      return;
    }
    if (ft.state === 'seed') {
      const id = Tool.current, name = ITEMS[id]?.name;
      if (Tool.kind !== 'seed' || !Economy.useItem(id)) return;
      Garden.plant(tx, ty, id.slice(5)); SFX.play('plant'); this.refreshFarm();
      return say(Economy.count(id) ? `Đã gieo. Còn ${Economy.count(id)} ${name.toLowerCase()}.` : `Hết ${name.toLowerCase()} rồi!`, 1600);
    }
    if (ft.state === 'water') {
      const res = Garden.waterAt(tx, ty);
      if (!res.ok && res.reason === 'empty') return say('Bình tưới hết nước! Ra giếng hoặc đứng cạnh ao, giữ Bình tưới rồi bấm E để múc nước.', 3000);
      if (res.ok) { SFX.play('plant'); this.fx.splash(cx, cy); this.refreshFarm(); return say(`Đã tưới nước! Bình còn ${res.water}/${Garden.data.maxWater}.`, 2200); }
    }
    if (ft.state === 'harvest') {
      const plot = Garden.get(tx, ty);
      const cropKey = plot ? texKey(this, harvestIconCanvas(plot.kind)) : null;
      const kind = Garden.harvestAt(tx, ty); SFX.play('harvest');
      this.fx.harvest(cx, cy - 8);
      if (cropKey && this.textures.exists(cropKey)) {
        this.playHarvestPickup(cx, cy - 4, cropKey);
      }
      this.refreshFarm();
      return harvestReward(kind);
    }
    say(`Cây đã tưới nước, còn ${leftText(Garden.leftAt(tx, ty))} nữa là thu hoạch!`);
  },
  // Hiệu ứng quả/cây nảy rơi ra đất, bay về người chơi rồi giơ lên đầu cầm 1 nhịp
  playHarvestPickup(x, y, key) {
    const im = this.add.image(x, y, key).setOrigin(0.5, 1).setScale(1.05).setDepth(9.2e4);
    const side = (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 6);
    const landX = x + side, landY = y + 4;
    this.tweens.add({
      targets: im,
      x: landX,
      y: y - 16,
      scaleX: 1.18,
      scaleY: 1.18,
      duration: 210,
      ease: 'Quad.out',
      onComplete: () => {
        if (!im.active) return;
        this.tweens.add({
          targets: im,
          y: landY,
          scaleX: 0.95,
          scaleY: 0.95,
          duration: 220,
          ease: 'Bounce.out',
          onComplete: () => {
            if (!im.active || !this.me) { im.destroy(); return; }
            const sx = im.x, sy = im.y;
            // Bay về tay nhân vật rồi giơ lên trên đầu cầm
            this.tweens.add({
              targets: { u: 0 },
              u: 1,
              duration: 220,
              ease: 'Quad.inOut',
              onUpdate: tw => {
                if (!im.active || !this.me) return;
                const u = tw.getValue();
                const tx = this.me.x, ty = this.me.y - 24;
                im.setPosition(Math.round(sx + (tx - sx) * u), Math.round(sy + (ty - sy) * u - Math.sin(u * Math.PI) * 10));
              },
              onComplete: () => {
                if (!im.active) return;
                // Giữ trên đầu nhân vật một nhịp rồi cất vào túi
                this.tweens.add({
                  targets: { t: 0 },
                  t: 1,
                  duration: 620,
                  onUpdate: tw => {
                    if (!im.active || !this.me) return;
                    const p = tw.getValue();
                    const bob = Math.sin(p * Math.PI * 2) * 1.5;
                    im.setPosition(Math.round(this.me.x), Math.round(this.me.y - 24 + bob));
                    if (p > 0.72) im.setAlpha(Math.max(0, 1 - (p - 0.72) / 0.28));
                  },
                  onComplete: () => im.destroy(),
                });
              },
            });
          },
        });
      },
    });
  },
  // vẽ đất và cây theo từng ô đã cuốc; hình tạo khi cần và tái dùng
  refreshFarm() {
    const seen = new Set(), entries = Garden.entries();
    // cây ăn quả đã lớn có vạt đất riêng ở gốc: không vẽ ô cuốc vuông, ô bên cạnh cũng không nối vào nó
    const trees = new Set(entries.filter(({ tx, ty, t }) => Garden.stageAt(tx, ty) >= 1 && SEEDS.find(s => s.kind === t.kind)?.isTree).map(e => e.tx + ',' + e.ty));
    let soilDirty = false;
    const bed = (x, y) => Garden.isTilled(x, y) && !trees.has(x + ',' + y);
    for (const { tx, ty, t } of entries) {
      const key = tx + ',' + ty; seen.add(key);
      let a = this.farmA.get(key);
      if (!a) {
        a = { soil: this.add.image(tx * 16, ty * 16, 'shadow').setOrigin(0), plant: this.add.image(tx * 16 + 8, ty * 16 + 15, 'shadow').setOrigin(.5, 1).setVisible(false), drop: this.add.image(tx * 16 + 8, ty * 16 - 2, texKey(this, dropIcon())).setOrigin(.5, 1).setVisible(false), sk: '', pk: '' };
        this.farmA.set(key, a);
      }
      const st = Garden.stageAt(tx, ty), tree = trees.has(key);
      const mask = (bed(tx, ty - 1) ? 1 : 0) | (bed(tx + 1, ty) ? 2 : 0) | (bed(tx, ty + 1) ? 4 : 0) | (bed(tx - 1, ty) ? 8 : 0);
      const sk = tree ? t.kind + st : mask + (t.watered ? 'w' : 'd');
      if (a.sk !== sk) {
        a.sk = sk; soilDirty = true;
        // vạt đất của cây là ảnh riêng; ô cuốc vuông thì gộp chung ở cuối
        a.bed = tree ? null : { img: soilTile(mask, !!t.watered), x: tx * 16, y: ty * 16 };
        a.soil.setVisible(tree);
        // vạt đất của cây tràn sang hàng dưới vài px nên nằm trên ô cuốc
        if (tree) a.soil.setTexture(texKey(this, treeSoil(t.kind, st))).setOrigin(.5, 1).setPosition(tx * 16 + 8, ty * 16 + 23).setDepth(ty * 16 - 2e3 + 16.5);
      }
      if (st < 0) {
        a.plant.setVisible(false); a.drop.setVisible(false);
        if (a.sparkle) { a.sparkle.stop(); a.sparkle = null; }
        continue;
      }
      const pk = t.kind + st + (t.watered ? 'w' : '');
      if (a.pk !== pk) { a.pk = pk; a.plant.setTexture(texKey(this, plantCanvas(t.kind, st, t.watered ? 'wet' : 'farm'))); }
      a.plant.setVisible(true).setDepth(ty * 16 + 15);
      if (st === 2 && !a.sparkle) {
        a.sparkle = this.fx.sparkle(tx * 16 + 8, ty * 16 + 8, { depth: ty * 16 + 22, seed: (tx * 31 + ty * 17) | 0 });
      } else if (st !== 2 && a.sparkle) {
        a.sparkle.stop(); a.sparkle = null;
      }
      if (!t.watered) a.drop.setVisible(true).setY(ty * 16 - 1 + Math.sin(G.t * 5 + tx) * 1.5).setDepth(9e4); else a.drop.setVisible(false);
    }
    for (const [key, a] of this.farmA) {
      if (seen.has(key)) continue;
      if (a.sparkle) { a.sparkle.stop(); a.sparkle = null; }
      a.soil.destroy(); a.plant.destroy(); a.drop.destroy();
      this.farmA.delete(key);
      soilDirty = true;
    }
    if (!soilDirty) return;
    this.soilImg?.destroy();
    this.soilImg = this.bakeTiles('farm_soil', [...this.farmA.values()].flatMap(a => a.bed || []), -2e3);
  },
  // giữ E rồi đi: cuốc, gieo, tưới liền từng ô trước mặt
  repeatFarm(ft) {
    if (G.modal || !keys.has('e') || this.me.mounted || this.me.hoeT > 0 || this._pendingTill) return;
    if (!ft || !['hoe', 'seed', 'water'].includes(ft.state) || FARM_TOOL[ft.state] !== Tool.kind) return;
    if (ft.state === 'water' && !Garden.waterLeft()) return;
    if (this.resolveInteract(this.near(), ft)?.kind === 'farm') this.farmAct(ft);
  },
  initFarm() {
    this.farmA = new Map();
    this.soilImg = null;
    this.farmCursor = this.add.rectangle(0, 0, 16, 16, 0xffffff, .16).setStrokeStyle(1, 0xfff6dc, .95).setOrigin(0).setDepth(9e4).setVisible(false);
    this.gardenerNpc = this.visitors.find(v => v.sprite === 'farmer') || null;
    this.gardenerHome = { x: 2072, y: 1084 };
    this.refreshFarm();
    this.gardenerTask = null;
    this.gardenerWait = 0;
    this.gardenerToastAt = 0;
  },
  updatePendingTill(dt) {
    if (this._pendingTill) {
      this._pendingTill.t -= dt;
      if (this._pendingTill.t <= 0) {
        const pt = this._pendingTill;
        this._pendingTill = null;
        Garden.till(pt.tx, pt.ty);
        SFX.play('plant');
        this.fx.splash(pt.tx * 16 + 8, pt.ty * 16 + 12);
        this.refreshFarm();
        say('Đã cuốc đất xong! Chọn một gói hạt trên thanh đồ rồi bấm E để gieo nhé.', 2600);
      }
    }
  },
};
