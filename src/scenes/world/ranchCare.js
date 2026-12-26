// WorldScene: máng ăn, ổ trứng, sản phẩm và biển sĩ số của chuồng gà, chuồng bò cừu.
// Luật nằm ở systems/ranchStore.js. Gộp vào prototype ở ../world.js.
import { G } from '../../core/data.js';
import { MapData } from '../../maps/cache.js';
import { RANCH } from '../../maps/farm/ranch.js';
import { BuildingStore, buildingRect, houseData } from '../../systems/placement/buildings.js';
import { Ranch, BUILDING_TYPES, PRODUCTS } from '../../systems/farm/ranchStore.js';
import { Garden } from '../../systems/farm/garden.js';
import { SFX } from '../../systems/audio/sfx.js';
import { say, openMenu } from '../../ui/ui.js';

const TROUGH_TEX = { coop: 'ranch_feeder', barn: 'ranch_hayrack' };
// chỗ năm quả trứng trong ổ, tính từ giữa đáy ổ
const EGG_SPOTS = [[-4, -3], [0, -2], [4, -3], [-2, -5], [2, -5]];
const TROUGH_REACH = 22, NEST_REACH = 22, ANIMAL_REACH = 30;

export const ranchMethods = {
  createRanch() {
    this.ranchSites = new Map();
    for (const b of Ranch.buildings()) this.addRanchSite(b);
    this.syncRanchAnimals();
    this.updateRanch();
    for (const q of RANCH.yards) if (this._clearedPropIds.has(`yard_${q.kind}`)) this.removeYard(q);
  },
  // chuồng gốc đã phá: cất máng, ổ, biển; sổ vật nuôi giữ nguyên, cho ăn và thu sản phẩm ngay trên con vật
  stripRanchSite(id) {
    const s = this.ranchSites?.get(id);
    if (!s || s.bare) return;
    for (const o of [s.troughIm, s.hint, s.sign, s.nestIm, ...s.eggs]) o?.destroy();
    Object.assign(s, { bare: true, trough: null, nest: null, eggs: [] });
  },
  // chuồng tự xây: vật nuôi, máng và ổ nằm ở hàng đất trước cửa (hàng này lúc đặt đã bắt buộc đi được)
  ranchLayout(b) {
    const base = RANCH.sites[b.buildingId];
    if (base) return { ...base, pen: this.penBounds[base.pen] || MapData.world.pens.find(p => p.kind === base.pen) };
    const item = BuildingStore.list().find(p => p.uid === Number(b.buildingId.slice(1)));
    const tex = `house_${b.type}`, r = buildingRect(tex, item.tx, item.ty), halfW = Math.floor(houseData(tex).bodyW / 2);
    return {
      cx: r.cx, base: r.base, halfW,
      pen: { x0: r.cx - halfW + 8, x1: r.cx + halfW - 8, y0: r.base + 6, y1: r.base + 18 },
      trough: { x: r.cx + halfW - 14, y: r.base + 12 },
      nest: b.type === 'coop' ? { x: r.cx - halfW + 12, y: r.base + 12 } : null,
    };
  },
  addRanchSite(b) {
    if (this.ranchSites.has(b.buildingId)) return;
    const at = this.ranchLayout(b), t = at.trough;
    const site = {
      id: b.buildingId, type: b.type, ...at, eggs: [], tag: '',
      troughIm: this.add.image(t.x, t.y, TROUGH_TEX[b.type]).setOrigin(0.5, 1).setDepth(t.y),
      hint: this.add.image(t.x, t.y - 16, 'ranch_icon_feed').setOrigin(0.5, 1).setDepth(t.y + 40).setVisible(false),
      sign: this.add.text(at.cx, at.base + 5, '', {
        fontFamily: 'ui-monospace, Menlo, monospace', fontSize: '7px', fontStyle: 'bold', color: '#fff6dc', stroke: '#3a2318', strokeThickness: 2,
      }).setOrigin(0.5).setResolution(4).setDepth(at.base + 3),
    };
    if (at.nest) {
      site.nestIm = this.add.image(at.nest.x, at.nest.y, 'ranch_nest').setOrigin(0.5, 1).setDepth(at.nest.y - 1);
      site.eggs = EGG_SPOTS.map(([dx, dy]) => this.add.image(at.nest.x + dx, at.nest.y + dy, 'ranch_egg').setOrigin(0.5, 1).setDepth(at.nest.y).setVisible(false));
    }
    this.ranchSites.set(b.buildingId, site);
  },
  // dựng xong một chuồng mới: thêm máng, ổ và đưa con đang chờ vào
  addRanchBuilding(item) {
    if (!this.ranchSites || !BUILDING_TYPES[item.id]) return;
    for (const b of Ranch.buildings()) this.addRanchSite(b);
    this.syncRanchAnimals();
  },
  removeRanchSite(id) {
    const s = this.ranchSites?.get(id);
    if (!s) return;
    for (const o of [s.troughIm, s.hint, s.sign, s.nestIm, ...s.eggs]) o?.destroy();
    this.ranchSites.delete(id);
    this.syncRanchAnimals();
  },
  // mỗi vật nuôi trong sổ có một hình ngoài sân, đi lại trước chuồng của nó
  syncRanchAnimals(newId = null) {
    for (const data of Ranch.animals()) {
      // con chưa có chỗ thì tạm thả ở sân chuồng có sẵn cùng loại
      const site = this.ranchSites.get(data.buildingId) || this.ranchSites.get(data.kind === 'chicken' ? 'ranch_coop' : 'ranch_barn');
      let a = this.livestock.find(x => x.rid === data.id);
      if (!a) {
        a = this.spawnLivestock(data.kind, data.name, data.id === newId, site.pen);
        if (a) a.rid = data.id;
      } else if (a.pen !== site.pen) {
        a.pen = site.pen;
        a.x = a.gx = (site.pen.x0 + site.pen.x1) / 2; a.y = a.gy = (site.pen.y0 + site.pen.y1) / 2;
      }
    }
  },
  // vẽ lại theo sổ: máng đầy/rỗng, biểu tượng nhắc, trứng trong ổ, sĩ số, sản phẩm trên đầu con vật
  updateRanch() {
    if (!this.ranchSites) return;
    const bob = Math.round(Math.sin(G.t * 3) * 1.5);
    for (const b of Ranch.buildings()) {
      const s = this.ranchSites.get(b.buildingId);
      if (!s || s.bare) continue;
      const key = TROUGH_TEX[b.type] + (b.troughFoodCount > 0 ? '_full' : '');
      if (s.troughIm.texture.key !== key) s.troughIm.setTexture(key);
      s.hint.setVisible(Ranch.hungry(b.buildingId).length > 0).setY(s.trough.y - 14 + bob);
      const eggs = s.eggs.length ? Ranch.eggsIn(b.buildingId).length : 0;
      s.eggs.forEach((im, i) => im.setVisible(i < eggs));
      const tag = Ranch.tag(b);
      if (s.tag !== tag) s.sign.setText(s.tag = tag);
    }
    for (const a of this.livestock) {
      if (!a.rid || a.kind === 'chicken') continue;
      const ready = !!Ranch.animal(a.rid)?.hasProduct;
      if (ready && !a.badge) a.badge = this.add.image(0, 0, a.kind === 'cow' ? 'ranch_icon_milk' : 'ranch_icon_wool').setOrigin(0.5, 1);
      if (a.badge) a.badge.setVisible(ready).setPosition(a.im.x, a.im.y - a.im.height + 2 + bob).setDepth(a.y + 40);
    }
  },

  /* ---------- tương tác ---------- */
  ranchNear(spot, reach) {
    let best = null, bd = reach;
    for (const s of this.ranchSites?.values() || []) {
      const p = s[spot];
      if (!p) continue;
      const d = Math.hypot(this.me.x - p.x, this.me.y - p.y);
      if (d < bd) { bd = d; best = s; }
    }
    return best;
  },
  // vật nuôi gần nhất thoả điều kiện trên bản ghi của nó
  nearRanchAnimal(match) {
    let best = null, bd = ANIMAL_REACH;
    for (const a of this.livestock || []) {
      const data = a.rid && Ranch.animal(a.rid);
      if (!data || !match(data)) continue;
      const d = Math.hypot(a.x - this.me.x, a.y - this.me.y);
      if (d < bd) { bd = d; best = a; }
    }
    return best;
  },
  nearProduct() { return this.nearRanchAnimal(d => d.hasProduct && (d.kind !== 'chicken' || this.ranchSites.get(d.buildingId)?.bare)); },
  nearHungry() { return this.nearRanchAnimal(d => d.buildingId && !d.isFedToday); },
  // các việc ở chuồng, xếp theo thứ tự ưu tiên trong resolveInteract
  ranchInteractions() {
    const sigOf = b => `${Ranch.label(b.buildingId)} [${Ranch.tag(b)}]`;
    return [
      () => {
        const a = this.nearProduct();
        return a && { kind: 'use', label: `Thu hoạch ${PRODUCTS[a.kind].label.toLowerCase()} của ${a.name} (E)`, run: () => this.harvestAnimal(a) };
      },
      () => {
        const s = this.ranchNear('nest', NEST_REACH), n = s ? Ranch.eggsIn(s.id).length : 0;
        return n ? { kind: 'use', label: `Nhặt trứng ở ${Ranch.label(s.id)} (E) [${n} quả]`, run: () => this.harvestNest(s) } : null;
      },
      () => {
        const s = this.ranchNear('trough', TROUGH_REACH);
        if (!s) return null;
        const b = Ranch.building(s.id), hungry = Ranch.hungry(s.id).length;
        return hungry
          ? { kind: 'farm', tool: 'hand', label: `Đổ thóc vào máng ${sigOf(b)} (E) · ${hungry} con đói · ${Garden.grainCount()} Thóc`, run: () => this.feedBuilding(s.id) }
          : { kind: 'farm', tool: 'hand', label: `Xem ${sigOf(b)} (E)`, run: () => this.openRanchMenu(s.id) };
      },
      () => {
        // con đói gần nhất, không để con đã ăn đứng chen làm mất nút
        const a = this.nearHungry(), data = a && Ranch.animal(a.rid);
        return data ? { kind: 'farm', tool: 'hand', label: `Cho ${a.name} ăn (E) [1 Thóc]`, run: () => this.feedBuilding(data.buildingId, data.id) } : null;
      },
      () => {
        for (const s of this.ranchSites?.values() || []) {
          if (!s.bare && Math.abs(this.me.x - s.cx) < s.halfW - 8 && this.me.y > s.base - 2 && this.me.y < s.base + 18) {
            return { kind: 'farm', tool: 'hand', label: `Xem ${sigOf(Ranch.building(s.id))} (E)`, run: () => this.openRanchMenu(s.id) };
          }
        }
        return null;
      },
    ];
  },
  feedBuilding(id, animalId = null) {
    const res = Ranch.feed(id, animalId);
    if (!res.ok) {
      return say(res.reason === 'nofood' ? 'Kho hết thóc rồi! Ra Kho thóc mua thêm hoặc trồng Lúa nhé.'
        : res.reason === 'empty' ? `${Ranch.label(id)} chưa có con nào.` : 'Hôm nay ăn no cả rồi!', 2800);
    }
    for (const a of this.livestock) {
      const data = a.rid && Ranch.animal(a.rid);
      if (data?.buildingId !== id || (animalId && a.rid !== animalId) || !data.isFedToday) continue;
      a.hop = 0.45;
      this.fx.love(a.x, a.y - 6, 3);
    }
    SFX.play('plant');
    const rest = res.stillHungry && !animalId ? ` · còn ${res.stillHungry} con đói` : '';
    say(`${Ranch.label(id)}: đã cho ăn (−${res.used} Thóc, còn ${res.left})${rest}. Mai quay lại thu hoạch nhé!`, 3200);
  },
  harvestAnimal(a) {
    const p = Ranch.harvest(a.rid);
    if (!p) return;
    a.hop = 0.45;
    this.floatText(a.x, a.y - 26, `+${p.qty} ${p.label}`);
  },
  harvestNest(site) {
    const p = Ranch.harvestEggs(site.id);
    if (p) this.floatText(site.nest.x, site.nest.y - 14, `+${p.qty} ${p.label}`);
  },
  floatText(x, y, text) {
    SFX.play('pet');
    this.fx.love(x, y + 8, 3);
    const t = this.add.text(x, y, text, {
      fontFamily: 'ui-monospace, Menlo, monospace', fontSize: '9px', fontStyle: 'bold', color: '#fff3b0', stroke: '#3a2318', strokeThickness: 3,
    }).setOrigin(0.5, 1).setResolution(4).setDepth(9.2e4);
    this.tweens.add({ targets: t, y: y - 16, alpha: { from: 1, to: 0 }, ease: 'Cubic.easeIn', duration: 1100, onComplete: () => t.destroy() });
  },
  // bấm chuột/chạm thẳng vào con vật, ổ trứng hay máng khi đứng gần
  ranchClick(x, y) {
    if (!this.ranchSites) return;
    const close = (px, py) => Math.hypot(this.me.x - px, this.me.y - py) < 48;
    const on = (px, py, r) => Math.hypot(x - px, y - py) < r;
    for (const a of this.livestock) {
      if (a.rid && on(a.x, a.y - 14, 18) && close(a.x, a.y) && Ranch.animal(a.rid)?.hasProduct && a.kind !== 'chicken') return this.harvestAnimal(a);
    }
    for (const s of this.ranchSites.values()) {
      if (s.nest && on(s.nest.x, s.nest.y - 5, 14) && close(s.nest.x, s.nest.y) && Ranch.eggsIn(s.id).length) return this.harvestNest(s);
      if (on(s.trough.x, s.trough.y - 8, 18) && close(s.trough.x, s.trough.y)) return Ranch.hungry(s.id).length ? this.feedBuilding(s.id) : this.openRanchMenu(s.id);
    }
  },
  // bảng quản lý một chuồng; mở ra cũng là chọn chuồng này để nhận con mới
  openRanchMenu(id) {
    Ranch.select(id);
    const b = Ranch.building(id), list = Ranch.animalsIn(id), hungry = Ranch.hungry(id).length;
    const status = a => [
      a.isFedToday ? 'Đã ăn hôm nay' : 'Chưa ăn',
      a.hasProduct ? `có ${PRODUCTS[a.kind].label.toLowerCase()} chờ thu` : '',
    ].filter(Boolean).join(' · ');
    openMenu([
      {
        name: `Sĩ số ${Ranch.tag(b)} · máng còn ${b.troughFoodCount} phần`,
        desc: Ranch.isFull(b) ? 'Chuồng đã đầy, con mới mua sẽ sang chuồng cùng loại còn chỗ.' : 'Con mới mua cùng loại sẽ vào chuồng này.',
      },
      ...(hungry ? [{ name: 'Cho cả chuồng ăn', desc: `Cần ${hungry} Thóc, đang có ${Garden.grainCount()}`, feed: true }] : []),
      ...list.map(a => ({ name: a.name, desc: status(a) })),
    ], it => { if (it.feed) this.feedBuilding(id); }, `${Ranch.label(id)} (${Ranch.tag(b)})`, 'Chọn');
  },
};
