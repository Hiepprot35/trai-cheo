// WorldScene: ghế đá, người xin tiền, bác làm vườn. Gộp vào prototype ở ../world.js.
import { W, clamp, hit, G } from '../../core/data.js';
import { SEEDS, Garden } from '../../systems/farm/garden.js';
import { Economy, ITEMS } from '../../systems/progress/economy.js';
import { Quests } from '../../systems/progress/quest.js';
import { say, openMenu, openDialogue } from '../../ui/ui.js';
import { SFX } from '../../systems/audio/sfx.js';
import { MapData } from '../../maps/cache.js';
import { Actor } from '../../engine/Actor.js';

export const peopleMethods = {
  nearBench() {
    const list = MapData.world.benches || [];
    let best = null, bd = 26;
    for (const b of list) {
      const d = Math.hypot(this.me.x - b.x, this.me.y - b.y);
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  },
  sitBench(b) {
    this.dismount(true);
    this._benchPrevPos = { x: this.me.x, y: this.me.y };
    this.sittingBench = b;
    this.me.sitting = true;
    this.me.x = b.x;
    this.me.y = b.y + 1;
    this.me.dir = 'down';
    this.me.f = 0;
    this.me.ft = 0;
    this.me.moving = false;
    say('Đang ngồi nghỉ trên ghế… (Bấm E hoặc di chuyển để đứng dậy)', 2600);
    if (!Economy.hasGift('beggar_chairman') && !this.beggarSeq) {
      this.startBeggarQuest(b);
    }
  },
  standUpBench() {
    const b = this.sittingBench;
    if (!b) return;
    this.sittingBench = null;
    this.me.sitting = false;
    if (!hit(MapData.world.solids, b.x, b.y + 10, 4, 5)) {
      this.me.x = b.x;
      this.me.y = b.y + 10;
    } else if (this._benchPrevPos) {
      this.me.x = this._benchPrevPos.x;
      this.me.y = this._benchPrevPos.y;
    }
    this.me.dir = 'down';
    if (this.beggarSeq && (this.beggarSeq.state === 'wait' || this.beggarSeq.state === 'in')) {
      this.beggarSeq.state = 'out';
      this.beggarSeq.t = 0;
    }
  },
  startBeggarQuest(b) {
    const side = b.x > W - 120 ? -1 : 1;
    const sx = clamp(b.x + side * 64, 30, W - 30);
    const sy = b.y + 8;
    const tx = b.x + side * 22;
    const ty = b.y + 4;
    const a = new Actor(this);
    a.show(false);
    this.beggarSeq = {
      bench: b, a, x: sx, y: sy, sx, sy, tx, ty, side,
      sprite: 'elder', state: 'wait', t: 0.9, hop: 0, phase: 0, talking: false,
    };
  },
  updateBeggarQuest(dt) {
    const sq = this.beggarSeq;
    if (!sq) return;
    sq.hop = Math.max(0, sq.hop - dt);
    if (sq.state === 'wait') {
      sq.t -= dt;
      if (sq.t <= 0) {
        sq.state = 'in';
        sq.a.show(true);
      }
      return;
    }
    let dy = 0;
    let flip = sq.side > 0;
    if (sq.state === 'in') {
      const dx = sq.tx - sq.x;
      const ddy = sq.ty - sq.y;
      const d = Math.hypot(dx, ddy);
      if (d > 2) {
        const sp = Math.min(d, 42 * dt);
        sq.x += (dx / d) * sp;
        sq.y += (ddy / d) * sp;
        flip = dx < 0;
        dy = -Math.abs(Math.sin(G.t * 9)) * 1.4;
      } else {
        sq.state = 'talk';
        sq.talking = true;
        sq.hop = 0.3;
        this._pendingChairmanReward = false;
        this._beggarWalkOut = false;
        this.fx.love(sq.x, sq.y - 6, 2);
        const script = [
          { speaker: 'Người ăn xin', sprite: 'elder', text: 'Này cháu ơi… cho lão hỏi khí không phải: con gà có trước hay quả trứng có trước? Mà wifi ở đây có bắt được sang tận sao Hoả không?' },
          {
            speaker: 'Người ăn xin', sprite: 'elder',
            text: 'Lão đói bụng quá, nghĩ mãi không ra… Cháu có thể cho lão xin ít tiền lẻ mua ổ bánh mì không?',
            choices: [
              {
                label: 'Cho 10 Xu mua bánh mì',
                onPick: () => { this._pendingChairmanReward = true; },
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Bác cầm tạm 10 Xu mua bánh mì ăn cho ấm bụng nhé!' },
                  { speaker: 'Người ăn xin', sprite: 'elder', text: 'Ôi… lâu lắm rồi ta mới gặp một người tốt bụng như cháu!' },
                  { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Thật ra ta chính là Chủ tịch tập đoàn giả làm người ăn xin để thử lòng người! Tấm lòng của cháu xứng đáng được đền đáp!' },
                  { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Ta tặng lại cháu 1 tỉ Xu! Cứ thoải mái xây dựng Trại Chẻo thật hạnh phúc nhé!' },
                ],
              },
              {
                label: 'Thôi đi chỗ khác đi',
                onPick: () => { this._beggarWalkOut = true; },
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Thôi bác đi chỗ khác đi, cháu đang ngồi nghỉ.' },
                  { speaker: 'Người ăn xin', sprite: 'elder', text: 'Ừa… thôi lão đi vậy. Mong lần sau cháu sẽ vui vẻ hơn nhé.' },
                ],
              },
            ],
          },
        ];
        openDialogue(script, () => {
          sq.talking = false;
          if (this._pendingChairmanReward) {
            this._pendingChairmanReward = false;
            const give = Math.min(10, Economy.coins);
            if (give > 0) {
              Economy.data.coins -= give;
              Economy.data.spent = (Economy.data.spent || 0) + give;
              Economy.save();
            }
            Economy.claimGift('beggar_chairman');
            Economy.earn(1_000_000_000, 'Chủ tịch giả nghèo');
            SFX.play('confetti');
            this.fx.love(this.me.x, this.me.y - 8, 8);
            this.fx.love(sq.x, sq.y - 8, 6);
            sq.sprite = 'chairman';
            say('Chủ tịch giả nghèo tặng bạn +1.000.000.000 Xu (1 tỉ Xu)!', 5200);
          }
          sq.state = 'out';
          sq.t = this._beggarWalkOut ? 0.2 : 0.7;
          this._beggarWalkOut = false;
        });
      }
    } else if (sq.state === 'out') {
      if (sq.t > 0) {
        sq.t -= dt;
      } else {
        const dx = sq.sx - sq.x;
        const ddy = sq.sy - sq.y;
        const d = Math.hypot(dx, ddy);
        if (d > 4) {
          const sp = Math.min(d, 48 * dt);
          sq.x += (dx / d) * sp;
          sq.y += (ddy / d) * sp;
          flip = dx < 0;
          dy = -Math.abs(Math.sin(G.t * 9)) * 1.4;
        } else {
          sq.a.im.destroy();
          sq.a.sh.destroy();
          this.beggarSeq = null;
          return;
        }
      }
    }
    const sqMoving = !sq.talking && (sq.state === 'in' || (sq.state === 'out' && sq.t <= 0));
    if (sq.hop > 0) dy -= Math.sin((sq.hop / 0.3) * Math.PI) * 3;
    const sqFrame = sqMoving ? (Math.floor(G.t * 8) % 4) : (Math.floor(G.t * 1.6) % 2);
    const spr = guestSprite(sq.sprite, sqFrame, sqMoving);
    sq.a.show(true);
    sq.a.set(spr, sq.x, sq.y + dy, spr.width / 2, spr.height - 2, flip, 12);
  },
  nearVisitor() {
    let best = null, bd = 26;
    for (const v of this.visitors || []) {
      // Chỉ cho bấm E nói chuyện với NPC có chức năng thật (Bác Sáu, Bác Tư làm vườn)
      const hasRole = v.isLivestockSeller || (v.name === 'Bác Tư' && v.sprite === 'farmer');
      if (!hasRole) continue;
      const d = Math.hypot(v.x - this.me.x, v.y - this.me.y);
      if (d < bd) { bd = d; best = v; }
    }
    return best;
  },
  near() {
    const p = this.me, d = MapData.world.door, c = MapData.world.cafeDoor, b = MapData.world.board;
    if (!d.gone && Math.abs(p.x - d.x) < 14 && p.y > d.base && p.y < d.base + 14) return 'door';
    if (!c.gone && Math.abs(p.x - c.x) < 14 && p.y > c.base && p.y < c.base + 14) return 'cafe';
    const atDoor = o => !o.gone && Math.abs(p.x - o.x) < 14 && p.y > o.base && p.y < o.base + 14;
    if (atDoor(MapData.world.buildDoor)) return 'build';
    const own = MapData.world.buildingDoors.find(atDoor);
    if (own) return 'own:' + own.use;
    for (const sd of MapData.world.shopDoors) if (Math.abs(p.x - sd.x) < 14 && p.y > sd.base && p.y < sd.base + 14) return 'shop:' + sd.id;
    if (!b.gone && Math.hypot(p.x - b.x, p.y - b.y) < 30) return 'board';
    const cv = MapData.world.cave;
    if (!cv.gone && Math.abs(p.x - cv.x) < 16 && p.y > cv.y - 4 && p.y < cv.y + 18) return 'mine';
    if (this.nearKennel()) return 'kennel';
    return null;
  },
  openGardenerMenu() {
    const info = Garden.gardenerInfo();
    const active = Garden.gardenerActive(G.day);
    const daysLeft = info.mode === 'day' ? Math.max(0, info.untilDay - G.day + 1) : 0;
    const status = info.mode === 'perm' ? 'Đang thuê: Vĩnh viễn' : active ? `Đang thuê: Còn ${daysLeft} ngày` : 'Chưa thuê';
    openMenu([
      { name: 'Thuê Bác Tư 1 ngày (100 Xu)', desc: 'Tự cuốc đất, tưới nước, thu hoạch & gieo lại cây trong cả ngày', act: 'day' },
      { name: 'Thuê vĩnh viễn (800 Xu)', desc: 'Bác Tư tự cuốc & trông vườn mãi mãi, không lo hết hạn!', act: 'perm' },
      { name: `Tự gieo lại hạt: ${info.autoReplant ? 'ĐANG BẬT' : 'ĐANG TẮT'}`, desc: 'Khi hái xong tự lấy hạt trong túi gieo lại vào ô đó', act: 'replant' },
    ], it => {
      if (it.act === 'day') {
        if (info.mode === 'perm') return say('Bạn đã thuê Bác Tư vĩnh viễn rồi!', 2600);
        if (!Economy.spend(100)) return say('Chưa đủ 100 Xu để thuê Bác Tư!', 2600);
        const g = Garden.hireGardener('day', G.day, 1);
        SFX.play('coin');
        if (this.gardenerNpc) this.fx.love(this.gardenerNpc.x, this.gardenerNpc.y - 8, 4);
        say(`Đã thuê Bác Tư trông vườn! (Còn ${g.untilDay - G.day + 1} ngày)`, 3200);
      } else if (it.act === 'perm') {
        if (info.mode === 'perm') return say('Bạn đã thuê Bác Tư vĩnh viễn rồi!', 2600);
        if (!Economy.spend(800)) return say('Chưa đủ 800 Xu để thuê vĩnh viễn!', 2600);
        Garden.hireGardener('perm', G.day);
        SFX.play('confetti');
        if (this.gardenerNpc) this.fx.love(this.gardenerNpc.x, this.gardenerNpc.y - 8, 6);
        say('Bác Tư đã nhận làm vườn vĩnh viễn! Cứ yên tâm đi chơi nhé!', 3800);
      } else if (it.act === 'replant') {
        const on = Garden.toggleAutoReplant();
        say(`Đã ${on ? 'BẬT' : 'TẮT'} tự động gieo lại hạt cho Bác Tư!`, 2400);
      }
    }, `Thợ làm vườn — Bác Tư (${status})`, 'Chọn');
  },
  updateGardener(dt) {
    const npc = this.gardenerNpc;
    if (!npc) return;
    if (!Garden.gardenerActive(G.day)) {
      npc.action = 'chat';
      this.gardenerTask = null;
      return;
    }
    const autoReplant = Garden.gardenerInfo().autoReplant;
    const bagSeed = () => SEEDS.find(sd => Economy.count('seed_' + sd.kind) > 0);
    const takeSeed = preferred => {
      if (!autoReplant) return null;
      if (preferred && Economy.count('seed_' + preferred) > 0 && Economy.useItem('seed_' + preferred)) {
        return { kind: preferred, bought: false };
      }
      const owned = bagSeed();
      if (owned && Economy.useItem('seed_' + owned.kind)) {
        return { kind: owned.kind, bought: false };
      }
      if (Economy.spend(6)) {
        return { kind: 'wheat', bought: true };
      }
      return null;
    };
    const canPlant = autoReplant && (!!bagSeed() || Economy.coins >= 6);
    const pickTask = () => {
      let best = null, bestScore = Infinity;
      for (const { tx, ty, t } of Garden.entries()) {
        const st = Garden.stageAt(tx, ty);
        let type = null, prio = 99;
        if (st === 2) { type = 'harvest'; prio = 0; }
        else if (st >= 0 && !t.watered) { type = 'water'; prio = 1; }
        else if (st < 0 && canPlant) { type = 'plant'; prio = 2; }
        if (!type) continue;
        const cx = tx * 16 + 8, cy = ty * 16 + 12;
        const score = prio * 10000 + Math.hypot(cx - npc.x, cy - npc.y);
        if (score < bestScore) { bestScore = score; best = { type, tx, ty, x: cx, y: cy, kind: t.kind }; }
      }
      if (!best && canPlant) {
        const hx = this.gardenerHome.x / 16 | 0, hy = this.gardenerHome.y / 16 | 0;
        for (let tx = hx - 6; tx <= hx + 1; tx++) {
          for (let ty = hy - 6; ty <= hy - 1; ty++) {
            if (Garden.isTilled(tx, ty) || !MapData.world.canTill(tx, ty)) continue;
            const cx = tx * 16 + 8, cy = ty * 16 + 12;
            const score = 30000 + Math.hypot(cx - npc.x, cy - npc.y);
            if (score < bestScore) { bestScore = score; best = { type: 'till', tx, ty, x: cx, y: cy }; }
          }
        }
      }
      return best;
    };
    if (!this.gardenerTask) {
      this.gardenerTask = pickTask();
      this.gardenerWait = 0;
    }
    const task = this.gardenerTask;
    const goalX = task ? task.x : this.gardenerHome.x;
    const goalY = task ? task.y : this.gardenerHome.y;
    const dx = goalX - npc.x, dy = goalY - npc.y, d = Math.hypot(dx, dy);
    if (d > 8) {
      const sp = 36;
      npc.x += (dx / d) * Math.min(d, sp * dt);
      npc.y += (dy / d) * Math.min(d, sp * dt);
      npc.flip = dx < 0;
      npc.action = 'walk';
      npc.actOn = false;
      return;
    }
    if (!task) {
      npc.action = 'wave';
      npc.actOn = false;
      return;
    }
    npc.action = 'chat';
    npc.actOn = true;
    this.gardenerWait += dt;
    if (this.gardenerWait < 0.45) return;
    this.gardenerWait = 0;
    const { tx, ty, type, kind } = task;
    const toast = (msg) => {
      if (G.t - this.gardenerToastAt > 3.5) {
        this.gardenerToastAt = G.t;
        say(msg, 2200);
      }
    };
    if (type === 'harvest' && Garden.stageAt(tx, ty) === 2) {
      const got = Garden.harvestAt(tx, ty);
      const def = SEEDS.find(sd => sd.kind === got);
      Quests.progress('harvest', 1);
      if (def && def.grain) {
        Garden.addGrain(def.grain);
        toast(`Bác Tư thu hoạch ${def.name} (+${def.grain} Thóc)!`);
      } else if (ITEMS['crop_' + got]) {
        const cropId = 'crop_' + got;
        Economy.addItem(cropId, 1);
        toast(`Bác Tư thu hoạch ${ITEMS[cropId].name} (+1 vào Túi đồ, bán ${ITEMS[cropId].sell} Xu)!`);
      } else if (got) {
        Economy.addItem('flower', 1);
        Economy.earn(15);
        toast('Bác Tư hái hoa giúp bạn (+15 Xu)!');
      }
      this.fx.love(task.x, task.y - 6, 2);
      const planted = takeSeed(got);
      if (planted) {
        Garden.plant(tx, ty, planted.kind);
        if (planted.bought) toast('Bác Tư tự mua hạt Lúa mì vàng (-6 Xu) để gieo lại giúp bạn!');
      }
      this.refreshFarm();
    } else if (type === 'water' && Garden.autoWaterAt(tx, ty)) {
      this.fx.splash(task.x, task.y);
      this.refreshFarm();
      toast('Bác Tư đã tưới nước giúp bạn!');
    } else if (type === 'plant' && Garden.stageAt(tx, ty) < 0) {
      const planted = takeSeed(kind);
      if (planted) {
        Garden.plant(tx, ty, planted.kind);
        this.refreshFarm();
        toast(planted.bought ? 'Bác Tư tự mua hạt Lúa mì vàng (-6 Xu) để gieo giúp bạn!' : 'Bác Tư đã gieo hạt giúp bạn!');
      }
    } else if (type === 'till' && !Garden.isTilled(tx, ty) && MapData.world.canTill(tx, ty)) {
      Garden.till(tx, ty);
      this.fx.splash(task.x, task.y);
      const planted = takeSeed();
      if (planted) {
        Garden.plant(tx, ty, planted.kind);
        toast(planted.bought ? 'Bác Tư cuốc đất & mua hạt Lúa mì vàng (-6 Xu) gieo luôn!' : 'Bác Tư đã cuốc đất & gieo hạt giúp bạn!');
      } else {
        toast('Bác Tư đã cuốc đất sẵn giúp bạn!');
      }
      SFX.play('plant');
      this.refreshFarm();
    }
    this.gardenerTask = null;
  },
};
