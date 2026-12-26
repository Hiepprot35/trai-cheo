// WorldScene: những gì đứng gần thì làm được, và nút hành động. Gộp vào prototype ở ../world.js.
import { hit, G, findNearest } from '../../core/data.js';
import { RAIL_Y } from '../../maps/farm/station.js';
import { SHOPS } from '../../maps/interiors/shops.js';
import { Garden } from '../../systems/farm/garden.js';
import { Economy } from '../../systems/progress/economy.js';
import { OUTDOOR_MAP } from '../../systems/placement/outdoorDecor.js';
import { Quests } from '../../systems/progress/quest.js';
import { say, flash } from '../../ui/ui.js';
import { SFX, callAudio } from '../../systems/audio/sfx.js';
import { MapData } from '../../maps/cache.js';
import { Tool } from '../../systems/tools.js';
import { FARM_TOOL } from './farm.js';
import { MOUNT_NAME } from './mount.js';
import { DOOR_ACTIONS } from './doors.js';

export const interactMethods = {
  nearWell() { return MapData.world.well && Math.hypot(this.me.x - MapData.world.well.x, this.me.y - MapData.world.well.y) < 30; },
  nearSilo() { return MapData.world.silo && Math.hypot(this.me.x - MapData.world.silo.x, this.me.y - MapData.world.silo.y) < 36; },
  nearLivestockShop() { return MapData.world.livestockShop && Math.hypot(this.me.x - MapData.world.livestockShop.x, this.me.y - MapData.world.livestockShop.y) < 48; },
  nearStation() { for (const st of MapData.world.stations) if (Math.abs(this.me.x - st.x) < 62 && this.me.y > RAIL_Y - 28 && this.me.y < RAIL_Y - 6) return st; return null; },
  nearest(maxd) { return findNearest(this.dogs, this.me.x, this.me.y, maxd); },
  resolveDoor(n) {
    if (!n) return null;
    if (n.startsWith('shop:')) {
      const id = n.slice(5);
      const name = SHOPS[id]?.name || 'cửa hàng';
      return { kind: 'use', label: `Vào ${name} (E)`, run: () => this.goShop(id) };
    }
    const d = DOOR_ACTIONS[n];
    return d ? { kind: 'use', label: d.label, run: () => d.run(this) } : null;
  },
  resolveInteract(n = this.near(), ft = this.farmTarget(), tool = Tool.kind) {
    const list = [
      () => this.sittingBench && { kind: 'use', label: 'Đứng dậy (E)', run: () => this.standUpBench() },
      () => this.nearLivestockShop() && {
        kind: 'use',
        label: `Bác Sáu: Tiệm Gia Súc & Capi (E) [${(this.livestock || []).filter(a => a.kind === 'capy').length}/5]`,
        run: () => this.openLivestockShop(),
      },
      () => this.nearWell() && {
        kind: 'farm', tool: 'can',
        label: `Múc nước tưới cây (E) [${Garden.waterLeft()}/${Garden.data.maxWater}]`,
        run: () => {
          Garden.refillWater();
          this.fx.splash(MapData.world.well.x, MapData.world.well.y);
          SFX.play('plant');
          say(`Đã múc đầy bình tưới (${Garden.data.maxWater}/${Garden.data.maxWater} nước)!`, 2600);
        },
      },
      () => this.nearSilo() && {
        kind: 'farm', tool: 'hand',
        label: `Kho thóc (E) [${Garden.grainCount()} Thóc]`,
        run: () => this.openSilo(),
      },
      ...this.ranchInteractions(),
      () => {
        const tr = this.nearTrough();
        return tr && { kind: 'farm', tool: 'hand', label: `Đổ thóc ${tr.name} (E) [${Garden.grainCount()} Thóc]`, run: () => this.feedLivestock(null, tr) };
      },
      () => this.nearCapyPen() && this.hasFiveCapys() && {
        kind: 'farm', tool: 'call',
        label: this.capyParadeOn !== false ? 'Cho 5 bé Capi về chuồng (E)' : 'Gọi 5 bé Capi đi theo (E)',
        run: () => this.toggleCapyParade(),
      },
      () => {
        const an = this.nearAnimal();
        return an && !an.rid && { kind: 'farm', tool: 'hand', label: `Cho ${an.name} ăn (E) [1 Thóc]`, run: () => this.feedLivestock(an) };
      },
      () => this.resolveDoor(n),
      () => this.cafeInteract(),
      () => {
        const vis = this.nearVisitor();
        if (!vis) return null;
        const lbl = vis.name === 'Bác Tư' && vis.sprite === 'farmer' ? 'Thuê Bác Tư làm vườn (E)' : `Nói chuyện ${vis.name} (E)`;
        return { kind: 'use', label: lbl, run: () => this.talkNpc(vis) };
      },
      () => this.nearMount() && { kind: 'use', label: `Cưỡi ${MOUNT_NAME} (E)`, run: () => this.mount() },
      () => {
        const bn = this.nearBench();
        return bn && { kind: 'use', label: 'Ngồi ghế (E)', run: () => this.sitBench(bn) };
      },
      () => {
        const st = this.nearStation();
        return st && { kind: 'use', label: `Đi tàu tại ${st.name} (E)`, run: () => this.ride(st) };
      },
      () => {
        const pond = this.nearPond();
        return pond && {
          kind: 'farm', tool: 'can',
          label: `Múc nước từ ao (E) [${Garden.waterLeft()}/${Garden.data.maxWater}]`,
          run: () => {
            Garden.refillWater();
            this.fx.splash(pond.x, pond.y);
            SFX.play('plant');
            say(`Đã múc đầy bình tưới từ ao (${Garden.data.maxWater}/${Garden.data.maxWater} nước)!`, 2600);
          },
        };
      },
      () => ft && { kind: 'farm', tool: FARM_TOOL[ft.state], label: ft.label, run: () => this.farmAct(ft) },
      () => {
        if (this.placingOutId || this.removingOut) return null;
        const cp = this.nearClearableProp();
        return cp && { kind: 'farm', tool: ['tree', 'stump', 'log'].includes(cp.kind) ? 'axe' : 'hoe', label: cp.label, run: () => this.chopProp(cp) };
      },
      () => {
        if (this.placingOutId || this.removingOut) return null;
        const od = this.findOutdoorAt(this.me.x, this.me.y, 28);
        return od && {
          kind: 'farm', tool: 'hand',
          label: `Thu hồi ${OUTDOOR_MAP[od.id]?.name || 'vật trang trí'} (E)`,
          run: () => this.removeOutdoorNear(this.me.x, this.me.y, 28),
        };
      },
    ];
    // đang cưỡi: chỉ nói chuyện, vào cửa, đi tàu; không có gì gần thì E là xuống
    if (this.me.mounted) {
      for (const get of list) { const res = get(); if (res?.kind === 'use') return res; }
      return { kind: 'use', label: `Xuống ${MOUNT_NAME} (E)`, run: () => this.dismount() };
    }
    // người, cửa, ga, quầy luôn được trước; không có gì thì mới dùng công cụ đang cầm
    let other = null;
    for (const get of list) {
      const res = get();
      if (res?.kind === 'use') return res;
      if (res && !other && res.tool !== tool) other = res;
    }
    for (const get of list) {
      const res = get();
      if (res?.tool === tool) return res;
    }
    // không khớp: trả việc đang cần công cụ khác để nhắc đổi ô (tool === null)
    return tool === null ? other : null;
  },
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      if (this.builder.active) return this.builder.confirm();
      if (this.demolishing) return this.demolishAct();
      if (this.placingOutId) {
        const { tx, ty } = this.decorTargetTile();
        return this.placeOutdoorAt(tx, ty);
      }
      if (this.removingOut) {
        const { tx, ty } = this.decorTargetTile();
        return this.removeOutdoorNear(tx * 16 + 8, ty * 16 + 12, 28);
      }
      flash();
      const it = this.resolveInteract();
      if (it) return it.run();
      const free = Tool.anywhereAct();
      if (free) return this.act(free);
      const need = this.resolveInteract(this.near(), this.farmTarget(), null);
      if (need) return say(`Chỗ này cần ${Tool.name(need.tool)}`, 2000);
      return say(`Không có gì để dùng ${Tool.name()} ở đây`, 2000);
    }
    flash(kind);
    if (kind === 'pet') return this.actPet();
    if (kind === 'ball') return this.actBall();
    if (kind === 'call') return this.actCall();
  },
  actPet() {
    const d = this.nearest(30);
    if (!d) {
      let disp = null, bd = 30;
      for (const x of this.displayDogs) { const dd = Math.hypot(x.x - this.me.x, x.y - this.me.y); if (dd < bd) { bd = dd; disp = x; } }
      if (disp) { disp.happy = 3; this.fx.love(disp.x, disp.y, 3); this.fx.hearts(disp.x, disp.y - 12); return say('Bé Chẻo mẫu béo tròn dễ thương quá! Muốn nuôi riêng thì mua ở cổng chuồng (400 Xu) nhé', 3200); }
      return say('Lại gần một bé rồi vuốt ve nhé');
    }
    d.happy = 3; G.pets++; Economy.earn(3); SFX.play('pet'); this.fx.love(d.x, d.y, 4); this.fx.hearts(d.x, d.y - 12);
    Quests.progress('pet', 1);
    if (d.pose === 'sleep') say('Chẻo #' + (d.i + 1) + ' đang ngủ, mơ thấy được vuốt ve… (+3 Xu)');
    else say(['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)'][G.pets % 4]);
    if (d.pose === 'sleep') d.rank = 0; d.timer = 3; if (d.pose === 'walk') d.pose = 'sit';
  },
  actBall() {
    if (this.ball && this.ball.state !== 'rest') return;
    const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[this.me.dir];
    let bx = this.me.x, by = this.me.y;
    for (let s = 0; s < 80; s += 4) { if (hit(MapData.world.solids, bx + v[0] * 4, by + v[1] * 4, 2, 2)) break; bx += v[0] * 4; by += v[1] * 4; }
    this.ball = { x: bx, y: by, from: [this.me.x, this.me.y], tt: 0, state: 'fly', dog: null }; this.ballA.show(true);
    say('Bóng bay!');
  },
  actCall() {
    callAudio.currentTime = 0; callAudio.play().catch(() => { });
    say('Chẻo ơi!', 1800); G.callUntil = G.t + 16;
    let n = 0; for (const d of this.dogs) if (d.pose !== 'sleep' && Math.hypot(d.x - this.me.x, d.y - this.me.y) < 560) { d.follow = true; n++; }
    if (!n) say('Đêm rồi, các bé đang ngủ hết…'); else setTimeout(() => say(n + ' bé đang chạy đến!', 2200), 1600);
  },
};
