// WorldScene: chuồng gia súc, đàn capybara, cho ăn. Gộp vào prototype ở ../world.js.
import { clamp, hit, G } from '../../core/data.js';
import { Garden } from '../../systems/garden.js';
import { Economy, LIVESTOCK_TYPES } from '../../systems/economy.js';
import { say, setCapyStackBtn, openMenu, openLivestockShop as openLivestockShopUI } from '../../ui/ui.js';
import { typeOfKind } from '../../systems/ranchStore.js';
import { SFX } from '../../systems/sfx.js';
import { playFx } from '../../systems/pixelfx.js';
import { MapData } from '../../maps/cache.js';
import { PB } from '../../maps/bounds.js';

export const livestockMethods = {
  spawnLivestock(kind, name, isNew = false, pen = null) {
    const t = LIVESTOCK_TYPES.find(x => x.kind === kind);
    const pb = pen || (this.penBounds && this.penBounds[kind]);
    if (!t || !pb) return null;
    const x = pb.x0 + Math.random() * (pb.x1 - pb.x0);
    const y = pb.y0 + Math.random() * (pb.y1 - pb.y0);
    const a = {
      kind, name, sp: t.sp, shW: t.shW, shH: t.shH, fps: t.fps, waddle: 0, bounceH: 2,
      x, y, pen: pb, gx: x, gy: y, dir: 'right',
      state: 'idle', timer: 0.6 + Math.random(), phase: Math.random() * 6.28,
      ft: 0, lastFrame: -1, hop: isNew ? 0.55 : 0, fedUntil: 0, isBought: true,
      sh: this.add.image(x, y - 1, 'shadow').setOrigin(0.5, 0.5).setDisplaySize(t.shW, t.shH).setDepth(y - 0.5),
      im: this.add.image(x, y, 'animal_' + kind + '_f0').setOrigin(0.5, 1).setDepth(y),
    };
    this.livestock.push(a);
    if (isNew) { this.burst(x, y - 8, 5); playFx(this, 'poof', x, y - 8); }
    return a;
  },
  nearCapyPen() {
    const pb = this.penBounds && this.penBounds.capy;
    if (!pb) return false;
    return this.me.x >= pb.x0 - 20 && this.me.x <= pb.x1 + 20 && this.me.y >= pb.y0 - 44 && this.me.y <= pb.y1 + 30;
  },
  hasFiveCapys() {
    return (this.livestock || []).filter(a => a.kind === 'capy').length >= 5;
  },
  toggleCapyParade() {
    const allCapys = (this.livestock || []).filter(a => a.kind === 'capy');
    if (allCapys.length < 5) return;
    const pb = this.penBounds && this.penBounds.capy;
    if (this.capyParadeOn !== false) {
      this.capyParadeOn = false;
      this.capyStackOn = false;
      setCapyStackBtn(true, false);
      for (const c of allCapys) {
        c.sh.setVisible(true);
        c.paradeIdx = undefined;
        if (pb) {
          c.gx = pb.x0 + Math.random() * (pb.x1 - pb.x0);
          c.gy = pb.y0 + Math.random() * (pb.y1 - pb.y0);
          c.x = c.gx;
          c.y = c.gy;
        }
        c.state = 'idle';
        c.timer = 1 + Math.random() * 2;
        c.hop = 0.4;
        this.burst(c.x, c.y - 8, 2);
      }
      SFX.play('pet');
      say('Cả 5 bé Capi đã ngoan ngoãn về chuồng nghỉ ngơi! (Ấn E ở chuồng Capi để gọi đi theo lại)', 3600);
    } else {
      this.capyParadeOn = true;
      this.syncCapyParade(true);
    }
  },
  toggleCapyStack() {
    if (!this.hasFiveCapys()) return say('Cần đủ 5 bé Capi mới xếp chồng thành tháp được!', 2600);
    if (this.capyParadeOn === false) {
      this.capyParadeOn = true;
      this.syncCapyParade(false);
    }
    this.capyStackOn = !this.capyStackOn;
    const allCapys = (this.livestock || []).filter(a => a.kind === 'capy').slice(0, 5);
    if (this.capyStackOn) {
      this.capyStackX = this.me.x - 20;
      this.capyStackY = this.me.y + 2;
      allCapys.forEach((c, idx) => {
        c.paradeIdx = idx;
        c.hop = 0.45;
        this.burst(this.capyStackX, this.capyStackY - idx * 14 - 8, 2);
      });
      SFX.play('confetti');
      say('🥞 Tháp 5 bé Capi đã xếp chồng lên nhau! (Ấn C để tách hàng)', 3600);
    } else {
      allCapys.forEach((c, idx) => {
        c.paradeIdx = idx;
        c.x = this.me.x - (idx + 1) * 18;
        c.y = this.me.y + 4;
        c.hop = 0.4;
        c.sh.setVisible(true);
      });
      SFX.play('pet');
      say('5 bé Capi đã tách hàng đi nối đuôi theo bạn!', 2800);
    }
    setCapyStackBtn(true, this.capyStackOn);
  },
  syncCapyParade(announce = false) {
    const allCapys = (this.livestock || []).filter(a => a.kind === 'capy');
    for (const a of this.livestock || []) { a.paradeIdx = undefined; a.sh.setVisible(true); }
    setCapyStackBtn(allCapys.length >= 5, !!this.capyStackOn && allCapys.length >= 5 && this.capyParadeOn !== false);
    if (allCapys.length >= 5 && this.capyParadeOn !== false) {
      allCapys.slice(0, 5).forEach((c, idx) => {
        c.paradeIdx = idx;
        c.hop = 0.5;
        if (announce) {
          c.x = this.me.x - (idx + 1) * 18;
          c.y = this.me.y + 4;
          this.burst(c.x, c.y - 8, 4);
        }
      });
      if (announce) {
        SFX.play('confetti');
        this.burst(this.me.x, this.me.y - 12, 8);
        say('🎉 Đủ 5 bé Capi rồi! Cả 5 đang xếp hàng đi theo bạn! (Ấn nút Chồng 5 Capi / phím C để xếp chồng!)', 5200);
      }
    }
  },
  openLivestockShop() {
    const totalOf = k => (this.livestock || []).filter(a => a.kind === k).length;
    openLivestockShopUI(totalOf, res => {
      SFX.play('coin');
      if (typeOfKind(res.animal.kind)) { this.syncRanchAnimals(res.animal.id); return say(res.msg, 3600); }
      this.spawnLivestock(res.animal.kind, res.animal.name, true);
      if (res.animal.kind === 'capy') {
        const nowCapy = totalOf('capy');
        if (nowCapy === 5) {
          this.capyParadeOn = true;
          this.syncCapyParade(true);
        } else if (nowCapy > 5) {
          this.syncCapyParade(false);
          say(`${res.msg} (5 bé Capi đầu vẫn đang xếp hàng theo bạn!)`, 3600);
        } else {
          say(`${res.msg} (Capi: ${nowCapy}/5 — mua thêm ${5 - nowCapy} bé để xếp hàng theo bạn!)`, 4000);
        }
      } else {
        say(`${res.msg} Bé đã vào chuồng rồi đó!`, 3200);
      }
    });
  },
  nearTrough() {
    const list = MapData.world.troughs || (MapData.world.trough ? [MapData.world.trough] : []);
    let best = null, bd = 30;
    for (const tr of list) {
      if (tr.kind === 'cow' || tr.kind === 'chicken') continue;   // máng của chuồng: xem ranchCare.js
      if (tr.kind === 'capy' && !(this.livestock || []).some(a => a.kind === 'capy' && a.paradeIdx === undefined)) continue;
      const dd = Math.hypot(this.me.x - tr.x, this.me.y - tr.y);
      if (dd < bd) { bd = dd; best = tr; }
    }
    return best;
  },
  nearAnimal() {
    let best = null, bd = 28;
    for (const a of this.livestock || []) {
      if (a.paradeIdx !== undefined) continue;
      const d = Math.hypot(a.x - this.me.x, a.y - this.me.y);
      if (d < bd) { bd = d; best = a; }
    }
    return best;
  },
  playWaterSplash(x, y) {
    for (let k = 0; k < 7; k++) {
      const dx = (Math.random() - 0.5) * 14, dy = -Math.random() * 5;
      const d = this.add.rectangle(x + dx, y - 2, 2, 2, k % 2 ? 0x5fb8f5 : 0xcceeff).setDepth(y + 10);
      this.tweens.add({ targets: d, x: x + dx * 1.6, y: y - 9 + dy, alpha: 0, duration: 300, onComplete: () => d.destroy() });
    }
  },
  openSilo() {
    const g = Garden.grainCount(), w = Garden.waterLeft();
    openMenu([
      { name: `Mua thêm +5 Thóc (20 Xu)`, desc: `Hiện trong kho: ${g} Thóc • Bình tưới: ${w}/${Garden.data.maxWater}`, act: 'buy' },
      { name: `Kiểm tra kho & đóng`, desc: 'Trồng Lúa nước (+3 Thóc) hoặc Ngô ngọt (+2 Thóc) để tự tích trữ!', act: 'close' },
    ], it => {
      if (it.act === 'buy') {
        if (!Economy.spend(20)) return say('Chưa đủ 20 Xu để mua thêm Thóc!', 2400);
        const total = Garden.addGrain(5);
        SFX.play('coin');
        say(`Đã cất thêm +5 Thóc vào kho! Hiện có ${total} Thóc.`, 2800);
      }
    }, `Kho Thóc (${g} Thóc)`, 'Chọn');
  },
  feedLivestock(targetAnimal = null, trough = null) {
    if (targetAnimal && targetAnimal.paradeIdx !== undefined) {
      return say(`${targetAnimal.name} đang đi theo bạn rồi, không cần cho ăn nữa!`, 2400);
    }
    if (!targetAnimal && trough) {
      const inPen = (this.livestock || []).filter(a => a.kind === trough.kind && a.paradeIdx === undefined);
      if (trough.kind === 'capy' && inPen.length === 0) {
        return say('Cả 5 bé Capi đang xếp hàng đi theo bạn rồi, không cần đổ thóc nữa!', 2800);
      }
    }
    if (!Garden.useGrain(1)) return say('Kho hết thóc rồi! Ra Kho thóc mua thêm hoặc trồng Lúa nhé.', 3000);
    const rem = Garden.grainCount();
    SFX.play('coin');
    if (targetAnimal) {
      targetAnimal.hop = 0.45;
      targetAnimal.fedUntil = G.t + 60;
      this.burst(targetAnimal.x, targetAnimal.y - 6, 4);
      playFx(this, 'coin', targetAnimal.x, targetAnimal.y - 10);
      const reward = targetAnimal.kind === 'cow' ? 18 : targetAnimal.kind === 'capy' ? 16 : targetAnimal.kind === 'pig' ? 15 : 12;
      Economy.earn(reward);
      const prod = targetAnimal.kind === 'cow' ? 'sữa tươi' : targetAnimal.kind === 'capy' ? 'trái yuzu' : targetAnimal.kind === 'pig' ? 'nấm quý' : 'trứng gà';
      say(`Đã cho ${targetAnimal.name} ăn (-1 Thóc, còn ${rem}) • Thu được ${prod} (+${reward} Xu)!`, 3200);
    } else {
      const group = trough
        ? (this.livestock || []).filter(a => a.kind === trough.kind && a.paradeIdx === undefined)
        : (this.livestock || []).filter(a => a.paradeIdx === undefined);
      for (const a of group) {
        a.hop = 0.45;
        a.fedUntil = G.t + 60;
        this.burst(a.x, a.y - 6, 3);
      }
      playFx(this, 'coin', trough ? trough.x : this.me.x, (trough ? trough.y : this.me.y) - 10);
      const reward = trough ? (trough.kind === 'cow' ? 28 : trough.kind === 'capy' ? 26 : trough.kind === 'pig' ? 24 : 20) : 25;
      Economy.earn(reward);
      const lbl = trough ? trough.name : 'cả chuồng';
      say(`Đã đổ thóc vào máng ${lbl}! (-1 Thóc, còn ${rem}) (+${reward} Xu)`, 3200);
    }
  },
  // đàn Capi đi đúng vết chân người chơi, nên ra vào sân đều qua cổng chứ không xuyên rào
  updateTrail() {
    const me = this.me, t = this.trail, last = t && t[t.length - 1];
    const d = last ? Math.hypot(me.x - last.x, me.y - last.y) : Infinity;
    if (d > 40) return this.resetTrail();
    if (d >= 2) { t.push({ x: me.x, y: me.y }); if (t.length > 90) t.shift(); }
  },
  // vừa vào cảnh hoặc dịch chuyển xa: trải sẵn một vệt thẳng sang trái, dừng lại khi đụng vật cản
  resetTrail() {
    const me = this.me, t = [{ x: me.x, y: me.y }];
    for (let k = 1; k <= 50; k++) {
      const x = me.x - k * 2.4;
      if (hit(MapData.world.solids, x, me.y, 6, 6)) break;
      t.unshift({ x, y: me.y });
    }
    this.trail = t;
  },
  // điểm trên vết chân, cách người chơi đúng dist pixel tính dọc đường đi
  trailPoint(dist) {
    let px = this.me.x, py = this.me.y, left = dist;
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const p = this.trail[i], seg = Math.hypot(p.x - px, p.y - py);
      if (seg >= left && seg > 0) return { x: px + (p.x - px) * left / seg, y: py + (p.y - py) * left / seg };
      left -= seg; px = p.x; py = p.y;
    }
    return { x: px, y: py };
  },
  updateLivestock(dt) {
    this.updateTrail();
    const parade = (this.livestock || [])
      .filter(a => a.paradeIdx !== undefined)
      .sort((x, y) => x.paradeIdx - y.paradeIdx);
    if (this.capyStackOn && parade.length >= 5) {
      const base = this.trailPoint(22);
      if (this.capyStackX === undefined) { this.capyStackX = base.x; this.capyStackY = base.y; }
      const sdx = base.x - this.capyStackX, sdy = base.y - this.capyStackY;
      const sMoving = Math.hypot(sdx, sdy) > 0.3;
      if (sMoving) {
        this.capyStackX = base.x; this.capyStackY = base.y;
        if (Math.abs(sdx) > 0.3) this.capyStackDir = sdx < 0 ? 'left' : 'right';
      }
      for (const a of parade) {
        a.hop = Math.max(0, a.hop - dt);
        const idx = a.paradeIdx;
        const wobble = Math.sin(G.t * (sMoving ? 8 : 2.8) + idx * 0.9) * (idx * (sMoving ? 0.9 : 0.35));
        const hopY = a.hop > 0 ? -Math.sin((a.hop / 0.45) * Math.PI) * 5 : 0;
        const ax = this.capyStackX + wobble;
        const ay = this.capyStackY - idx * 14 + hopY;
        let frame = 0;
        if (sMoving && idx === 0) { a.ft += dt * 8.2; frame = Math.floor(a.ft) % 4; }
        else if (sMoving) { a.ft += dt * 5; frame = Math.floor(a.ft) % 2; }
        if (frame !== a.lastFrame) { a.lastFrame = frame; a.im.setTexture(`animal_${a.kind}_f${frame}`); }
        a.sh.setVisible(idx === 0).setPosition(Math.round(this.capyStackX), Math.round(this.capyStackY) - 1)
          .setDisplaySize(a.shW + 2, a.shH + 1).setDepth(this.capyStackY - 0.5);
        a.im.setPosition(Math.round(ax), Math.round(ay))
          .setScale(1, 1).setRotation(0)
          .setFlipX((this.capyStackDir || 'right') === 'left')
          .setDepth(this.capyStackY + idx * 0.15);
      }
    }
    for (const a of this.livestock || []) {
      if (a.paradeIdx !== undefined) {
        if (this.capyStackOn && parade.length >= 5) continue;
        a.hop = Math.max(0, a.hop - dt);
        const to = this.trailPoint(22 + a.paradeIdx * 19);
        const dx = to.x - a.x, dy = to.y - a.y;
        let bounce = 0, frame = 0;
        if (Math.hypot(dx, dy) > 0.3) {
          a.x = clamp(to.x, PB.x0, PB.x1);
          a.y = clamp(to.y, PB.y0, PB.y1);
          if (Math.abs(dx) > 0.3) a.dir = dx < 0 ? 'left' : 'right';
          a.ft += dt * 8.2;
          frame = Math.floor(a.ft) % 4;
          bounce = (frame === 1 || frame === 3) ? -2 : 0;
        }
        if (a.hop > 0) {
          const hp = Math.sin((a.hop / 0.5) * Math.PI);
          bounce = -hp * 6;
          frame = hp > 0.4 ? 1 : 3;
        }
        if (frame !== a.lastFrame) {
          a.lastFrame = frame;
          a.im.setTexture(`animal_${a.kind}_f${frame}`);
        }
        a.sh.setPosition(Math.round(a.x), Math.round(a.y) - 1)
          .setDisplaySize(a.shW, a.shH)
          .setDepth(a.y - 0.5);
        a.im.setPosition(Math.round(a.x), Math.round(a.y + Math.round(bounce)))
          .setScale(1, 1)
          .setRotation(0)
          .setFlipX(a.dir === 'left')
          .setDepth(a.y);
        continue;
      }
      const pb = a.pen;
      a.hop = Math.max(0, a.hop - dt);
      a.timer -= dt;
      const dx = a.gx - a.x, dy = a.gy - a.y, d = Math.hypot(dx, dy);
      let sx = 1, sy = 1, rot = 0, bounce = 0, frame = 0;

      if (a.state === 'walk' && d > 1.5) {
        const step = Math.min(d, a.sp * dt);
        a.x = clamp(a.x + (dx / d) * step, pb.x0, pb.x1);
        a.y = clamp(a.y + (dy / d) * step, pb.y0, pb.y1);
        if (Math.abs(dx) > 0.4) a.dir = dx < 0 ? 'left' : 'right';
        a.ft += dt * a.fps;
        frame = Math.floor(a.ft) % 4;
        const w = Math.sin(a.ft * Math.PI * 0.5);
        bounce = (frame === 1 || frame === 3) ? -a.bounceH : 0;
        rot = w * a.waddle;
      } else {
        if (a.state === 'walk') {
          a.state = Math.random() < 0.45 ? 'graze' : 'idle';
          a.timer = 1.4 + Math.random() * 2.6;
        } else if (a.timer <= 0) {
          const r = Math.random();
          if (r < 0.8) {
            a.gx = pb.x0 + Math.random() * (pb.x1 - pb.x0);
            a.gy = pb.y0 + Math.random() * (pb.y1 - pb.y0);
            a.state = 'walk';
            a.timer = 3.2;
          } else if (r < 0.9) {
            a.state = 'graze';
            a.timer = 1.5 + Math.random() * 2.2;
          } else {
            a.state = 'idle';
            a.timer = 1.0 + Math.random() * 1.8;
          }
        }
        const breath = Math.sin(G.t * 2.6 + a.phase);
        if (a.state === 'graze') {
          const dip = Math.sin(G.t * 5.0 + a.phase);
          frame = dip > 0.3 ? 1 : 0;
          rot = (a.dir === 'left' ? -1 : 1) * (0.05 + Math.max(0, dip) * 0.04);
          sy = 0.96 + breath * 0.02;
          sx = 1.04 - breath * 0.02;
        } else {
          frame = 0;
          sy = 1 + breath * 0.025;
          sx = 1 - breath * 0.015;
        }
      }

      if (a.hop > 0) {
        const hp = Math.sin((a.hop / 0.45) * Math.PI);
        bounce = -hp * 6.5;
        frame = hp > 0.4 ? 1 : 3;
        sx = 1 + hp * 0.1;
        sy = 1 + hp * 0.12;
      }

      if (frame !== a.lastFrame) {
        a.lastFrame = frame;
        a.im.setTexture(`animal_${a.kind}_f${frame}`);
      }
      const shScale = Math.max(0.85, 1 + bounce * 0.03);
      a.sh.setPosition(Math.round(a.x), Math.round(a.y) - 1)
        .setDisplaySize(Math.round(a.shW * shScale), Math.round(a.shH * shScale))
        .setDepth(a.y - 0.5);
      // Giữ nguyên scale=1, rotation=0 và toạ độ số nguyên để viền pixel sắc nét 100%, không bị nét đứt
      a.im.setPosition(Math.round(a.x), Math.round(a.y + Math.round(bounce)))
        .setScale(1, 1)
        .setRotation(0)
        .setFlipX(a.dir === 'left')
        .setDepth(a.y);
    }
  },
  nearKennel() {
    const p = this.me;
    return Math.abs(p.x - 488) < 34 && p.y > 1064 && p.y < 1112;
  },
};
