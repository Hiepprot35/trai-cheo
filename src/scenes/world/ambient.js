// WorldScene: cảnh động trên bản đồ: nước, khói, cửa, chim. Gộp vào prototype ở ../world.js.
import { addRiverGlints } from '../../maps/farm/river.js';
import { W, G, texKey } from '../../core/data.js';
import { addWaterfall } from '../../maps/farm/waterfall.js';
import { RAIL_Y, trainImg } from '../../maps/farm/station.js';
import { Economy } from '../../systems/progress/economy.js';
import { addShoreWave } from '../../systems/effects/shoreWave.js';
import { addUnderwater } from '../../systems/effects/underwater.js';
import { MapData } from '../../maps/cache.js';
import { Actor } from '../../engine/Actor.js';

export const ambientMethods = {
  createAmbient() {
    addShoreWave(this, MapData.world.coast);
    addWaterfall(this);
    addRiverGlints(this);
    this.underwater = addUnderwater(this, MapData.world.grounds[G.season] || MapData.world.ground);
    // Hiệu ứng gợn nước + nắng lấp lánh chạy liên tục trên mặt 5 cái ao
    if (MapData.world.ponds) {
      MapData.world.ponds.forEach((p, idx) => {
        this.fx.pond(p.cx, p.cy, { depth: -5000, seed: 30 + idx * 7 });
      });
    }
    // Đom đóm bay lượn phát sáng ban đêm quanh ao, quảng trường và rừng
    this.fireflyFx = [
      [736, 128], [1160, 700], [2016, 176], [2016, 522], [2020, 1000],
    ].map(([fx, fy], idx) => this.fx.fireflies(fx, fy, { depth: 9e4, seed: 70 + idx * 11 })).filter(Boolean);
    // Đàn chim pixel nhảy trên bãi cỏ & quảng trường (Craftpix bird_jump_animation.png)
    if (this.textures.exists('cp_bird_jump')) {
      if (!this.anims.exists('cp_bird_hop')) {
        this.anims.create({ key: 'cp_bird_hop', frames: this.anims.generateFrameNumbers('cp_bird_jump', { start: 0, end: 19 }), frameRate: 7, repeat: -1 });
      }
      const birdSpots = [[1010, 930], [1238, 938], [1232, 1090], [1270, 1100], [696, 930], [574, 940], [1446, 946], [1056, 940]];
      birdSpots.forEach(([bx, by], i) => {
        const b = this.add.sprite(bx, by, 'cp_bird_jump').setOrigin(0.5, 1).setFlipX(i % 2 === 1).setScale(0.66).setDepth(by);
        b.play({ key: 'cp_bird_hop', startFrame: (i * 3) % 20 });
      });
    }
    // Đàn quạ đen bay lượn trên bầu trời Trại Chẻo (Craftpix bird_fly_animation.png)
    this.flyingCrows = [];
    if (this.textures.exists('cp_crow_fly')) {
      if (!this.anims.exists('cp_crow_flap')) {
        this.anims.create({ key: 'cp_crow_flap', frames: this.anims.generateFrameNumbers('cp_crow_fly', { start: 0, end: 5 }), frameRate: 9, repeat: -1 });
      }
      const crowCfg = [
        { x: 544, y: 120, vx: 38, dir: 1, alt: 46, scale: 0.78, phase: 0.0 },
        { x: 804, y: 185, vx: 44, dir: 1, alt: 52, scale: 0.72, phase: 1.4 },
        { x: 1244, y: 145, vx: 36, dir: -1, alt: 48, scale: 0.80, phase: 2.3 },
        { x: 1564, y: 260, vx: 42, dir: -1, alt: 44, scale: 0.74, phase: 3.1 },
        { x: 704, y: 420, vx: 34, dir: 1, alt: 42, scale: 0.70, phase: 4.2 },
        { x: 1124, y: 510, vx: 46, dir: 1, alt: 50, scale: 0.76, phase: 5.0 },
        { x: 1474, y: 610, vx: 40, dir: -1, alt: 46, scale: 0.74, phase: 0.9 },
      ];
      crowCfg.forEach((c, i) => {
        const sh = this.add.ellipse(c.x, c.y + c.alt, 12 * c.scale, 5 * c.scale, 0x000000, 0.22).setDepth(2);
        const sp = this.add.sprite(c.x, c.y, 'cp_crow_fly').setOrigin(0.5, 0.5).setScale(c.scale).setFlipX(c.dir < 0).setDepth(1800 + i);
        sp.play({ key: 'cp_crow_flap', startFrame: i % 6 });
        this.flyingCrows.push({ ...c, baseY: c.y, sp, sh });
      });
    }
    const tc = trainImg(); this.train = { w: tc.width, x: -tc.width, wait: 3, next: 0, stops: MapData.world.stations.map(s => s.x + tc.width / 2 - 20), im: this.add.image(0, RAIL_Y + 4, texKey(this, tc)).setOrigin(1, 1).setDepth(RAIL_Y + 6) };

    this.dogs = []; this.dogA = [];

    this.syncDogs();
    // 7 giống Chẻo trưng bày, mỗi loại 1 con, đi lại gọn trong chuồng Chẻo (không tính vào số bé sở hữu)
    const dispCfg = [
      { x: 458, y: 780, model: 0, hat: true, sm: 0, sp: 14 },  // Chẻo Nhỏ
      { x: 488, y: 778, model: 2, hat: true, sm: 5, sp: 12 },  // Chẻo Lớn
      { x: 518, y: 782, model: 3, hat: false, sm: 6, sp: 15 }, // Chó Mía
      { x: 460, y: 806, model: 5, hat: false, sm: 9, sp: 14 }, // Khoai
      { x: 484, y: 810, model: 7, hat: false, sm: 7, sp: 13 }, // Chó Đậu
      { x: 508, y: 808, model: 9, hat: false, sm: 11, sp: 14 },// Chó Chậu
      { x: 524, y: 796, model: 12, hat: false, sm: 12, sp: 13 },// Chẻo Tóc Mái
    ];
    for (const c of dispCfg) c.y += 256;
    this.displayDogs = dispCfg.map((c, idx) => ({
      i: idx, label: 'Mẫu ' + (idx + 1),
      x: c.x, y: c.y, gx: c.x + (idx % 2 ? -40 : 40), gy: c.y,
      dir: idx % 2 ? 'left' : 'right', pose: 'walk', f: 0, ft: 0,
      timer: 1 + idx * .4, model: c.model, sm: c.sm, hat: c.hat,
      happy: 0, speed: c.sp,
    }));
    this.displayDogA = this.displayDogs.map(() => new Actor(this));
    // 4 chuồng gia súc/gia cầm riêng theo giống với 4 frame bước chân pixel thật
    const PEN_BOUNDS = Object.fromEntries(MapData.world.pens.map(p => [p.kind, p]));
    // lợn và Capi là đàn làm cảnh; gà, bò, cừu là vật nuôi của người chơi (world/ranchCare.js)
    const herd = [
      ['pig', 'pig', 'Lợn hồng', 18, 22, 7, 8.0], ['pig', 'pig', 'Lợn con', 19, 20, 6, 8.4],
      ['capy', 'capy', 'Capi nâu', 14, 22, 7, 6.6], ['capy', 'capy', 'Capi béo', 13, 22, 7, 6.0], ['capy', 'capy', 'Capi con', 15, 20, 6, 7.2], ['capy', 'capy', 'Capi lười', 12, 22, 7, 5.8],
    ];
    const total = {}, seen = {};
    for (const h of herd) total[h[1]] = (total[h[1]] || 0) + 1;
    this.livestock = [
      ...herd.filter(([, penKind]) => !!PEN_BOUNDS[penKind]).map(([kind, penKind, name, sp, shW, shH, fps]) => {
        const i = seen[penKind] = (seen[penKind] ?? -1) + 1, bd = PEN_BOUNDS[penKind];
        return { kind, penKind, name, sp, shW, shH, fps, waddle: 0, bounceH: 2, x: bd.x0 + (bd.x1 - bd.x0) * ((i + .5) / total[penKind]), y: bd.y0 + (bd.y1 - bd.y0) * (i % 2 ? .75 : .3) };
      }),
    ].map((a, i) => ({
      ...a, pen: PEN_BOUNDS[a.penKind], gx: a.x, gy: a.y, dir: i % 2 ? 'right' : 'left',
      state: i % 3 === 0 ? 'graze' : 'idle', timer: 0.5 + i * 0.4, phase: i * 1.37,
      ft: i * 0.7, lastFrame: -1, hop: 0, fedUntil: 0,
      sh: this.add.image(a.x, a.y - 1, 'shadow').setOrigin(0.5, 0.5).setDisplaySize(a.shW, a.shH).setDepth(a.y - 0.5),
      im: this.add.image(a.x, a.y, 'animal_' + a.kind + '_f0').setOrigin(0.5, 1).setDepth(a.y),
    }));
    this.penBounds = PEN_BOUNDS;
    this.createRanch();
    for (const ba of Economy.boughtAnimals) this.spawnLivestock(ba.kind, ba.name, false);
    this.syncCapyParade(false);
  },
  updateCrows(dt) {
    if (this.flyingCrows && this.flyingCrows.length) {
      const tNow = this.time.now * 0.0022;
      for (const c of this.flyingCrows) {
        c.x += c.vx * c.dir * dt;
        if (c.dir > 0 && c.x > W + 40) { c.x = -40; c.baseY = 90 + Math.random() * 620; }
        if (c.dir < 0 && c.x < -40) { c.x = W + 40; c.baseY = 90 + Math.random() * 620; }
        const cy = c.baseY + Math.sin(tNow + c.phase) * 9;
        c.sp.setPosition(c.x, cy);
        c.sh.setPosition(c.x, cy + c.alt);
      }
    }
  },
  updateFireflies() {
    if (this.fireflyFx && this.fireflyFx.length) {
      const h = G.h;
      const fa = h >= 19 || h < 5.5 ? 0.92 : h >= 17 ? (h - 17) / 2 * 0.92 : h < 7.5 ? (7.5 - h) / 2 * 0.92 : 0;
      for (const fx of this.fireflyFx) {
        if (fx && fx.image && fx.image.active) fx.image.setAlpha(fa).setVisible(fa > 0.02);
      }
    }
  },
};
