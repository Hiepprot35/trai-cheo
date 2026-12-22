import { W, H, IW, IH, clamp, hit, AWAKE, TINT, SKYK, G, saveOutfit, input, tickClock, dateLabel, moodW, pickW, texKey, buildWorld, buildRoom, buildRoomFloor2 } from '../core/data.js';
import { CW, CH, buildCafe } from '../maps/cafe.js';
import { RAIL_Y, trainImg } from '../maps/station.js';
import { OW, OH, OSTATION, ORAIL, OSHOPS, buildOffice, WorkLog, WORK_TASKS, SALE_PROMPTS } from '../maps/office.js';
import { YW, YH, YSTATION, YRAIL, YSHOPS, buildYep, YepLog, YEP_FORTUNES, buildPageantContest, queenCrownSprite } from '../maps/yep.js';
import { SHOPS, SW, SH, SHOP_SPOT, SHOP_EXIT, buildShop } from '../maps/shops.js';
import { SEEDS, Garden, plantCanvas, soilTile, dropIcon } from '../systems/garden.js';
import { Economy, ITEMS, SHOP_CATALOGS, LIVESTOCK_TYPES } from '../systems/economy.js';
import { Furniture, FURN_MAP, drawFurnitureSprite } from '../systems/furniture.js';
import { OutdoorDecor, OUTDOOR_MAP } from '../systems/outdoorDecor.js';
import { Quests } from '../systems/quest.js';
import { Story, buildSpiritedIntroScript } from '../systems/story.js';
import { buildNavGrid, findPath, lineClear } from '../systems/path.js';
import { UI, say, flash, setUse, setCapyStackBtn, fade, hud, openNotes, openView, openDeskView, openMenu, openSeedMenu, openShop, openFashionShop, openDogShop, openLivestockShop as openLivestockShopUI, openFurnitureShop, setDecorBar, rideTransition, setWeatherLabel, showComic, updateComic, hideComic, openDialogue } from '../ui/ui.js';
import { WeatherSystem } from '../systems/weather.js';
import { SFX } from '../systems/sfx.js';
import { playFx } from '../systems/pixelfx.js';
import {
  Assets, BOUNDS, OB, PB, IB, CB, CHAR_SCALE, DOG_SCALE,
  Actor, Base, ClearedProps, CLEAR_META, moveDog,
  ambientFromWeather, RAIL_DESTS, findNearest, SPEAKER, speakerOf,
  glowCanvas, shadowCanvas, labelCanvas, zoomFor, rgbHex,
} from './sceneBase.js';
import { Tool } from '../systems/tools.js';

// công cụ cần cho từng việc trên ô đất
const FARM_TOOL = { hoe: 'hoe', seed: 'seed', water: 'can', harvest: 'hand', grow: 'hand' };

const DOOR_ACTIONS = {
  door: { label: 'Vào nhà tầng (E)', run: s => s.goHome() },
  cafe: { label: 'Vào quán cà phê (E)', run: s => s.goCafe() },
  furn: { label: 'Vào Showroom Nội thất (E)', run: s => s.openFurniture() },
  board: { label: 'Xem bảng note (E)', run: () => openNotes() },
  kennel: { label: 'Nhận nuôi Chẻo (E)', run: s => s.openAdopt() },
};

export class WorldScene extends Base {
  constructor() { super('World'); }
  preload() {
    if (typeof HOUSES !== 'undefined') {
      for (const [k, url] of Object.entries(HOUSES)) {
        if (!this.textures.exists(k)) this.load.image(k, url);
      }
    }
    if (typeof CP_TREES !== 'undefined' && CP_TREES && !this.textures.exists('cp_trees')) {
      this.load.spritesheet('cp_trees', CP_TREES, { frameWidth: 80, frameHeight: 80 });
    }
    if (typeof CP_BIRD_JUMP !== 'undefined' && CP_BIRD_JUMP && !this.textures.exists('cp_bird_jump')) {
      this.load.spritesheet('cp_bird_jump', CP_BIRD_JUMP, { frameWidth: 32, frameHeight: 32 });
    }
    if (typeof CP_CROW_FLY !== 'undefined' && CP_CROW_FLY && !this.textures.exists('cp_crow_fly')) {
      this.load.spritesheet('cp_crow_fly', CP_CROW_FLY, { frameWidth: 36, frameHeight: 36 });
    }
    if (typeof CP_SMOKE !== 'undefined' && CP_SMOKE && !this.textures.exists('cp_smoke')) {
      this.load.spritesheet('cp_smoke', CP_SMOKE, { frameWidth: 48, frameHeight: 38 });
    }
    if (typeof CP_DOOR !== 'undefined' && CP_DOOR && !this.textures.exists('cp_door')) {
      this.load.spritesheet('cp_door', CP_DOOR, { frameWidth: 32, frameHeight: 32 });
    }
    if (typeof CP_WIN_STONE !== 'undefined' && CP_WIN_STONE && !this.textures.exists('cp_win_stone')) {
      this.load.spritesheet('cp_win_stone', CP_WIN_STONE, { frameWidth: 17, frameHeight: 20 });
    }
    if (typeof CP_WIN_WOOD !== 'undefined' && CP_WIN_WOOD && !this.textures.exists('cp_win_wood')) {
      this.load.spritesheet('cp_win_wood', CP_WIN_WOOD, { frameWidth: 15, frameHeight: 18 });
    }
  }
  create() {
    this.initBase(W, H);
    this.textures.addCanvas('shadow', shadowCanvas());
    this.groundImg = this.add.image(0, 0, texKey(this, (Assets.world.grounds && Assets.world.grounds[G.season]) || Assets.world.ground)).setOrigin(0).setDepth(-1e4);
    this.seasonTrees = [];
    this.applySeasonGround = sk => {
      if (Assets.world.grounds && Assets.world.grounds[sk] && this.groundImg) {
        this.groundImg.setTexture(texKey(this, Assets.world.grounds[sk]));
      }
      if (this.seasonTrees) {
        for (const t of this.seasonTrees) {
          const key = `s38_${sk}_${t.idx}`;
          if (t.sprite && t.sprite.active && this.textures.exists(key)) t.sprite.setTexture(key);
        }
      }
    };
    const signCache = {};
    const plaqueCanvas = text => signCache[text] || (signCache[text] = (() => {
      const t = pixText(text, '#fff6dc', 6, true);
      const w = t.width + 8, h = 11, [c, g] = mk(w, h);
      R(g, '#2b1d14', 0, 0, w, h);
      R(g, '#7c4c29', 1, 1, w - 2, h - 2);
      R(g, '#a8703f', 1, 1, w - 2, 1);
      g.drawImage(t, 4, 2);
      return c;
    })());
    this._clearedPropIds = ClearedProps.load();
    this._clearedSolids = new Set();
    this.clearableProps = [];
    this._chopping = false;
    this.occluders = [];
    const isBuildingProp = p => !!(p.isBuildingSign || (p.tex && (p.tex.startsWith('house_') || p.tex === 'station_roof')));
    const inferClearKind = p => {
      if (p.clearable) return p.clearable;
      if (isBuildingProp(p) || p.isGround) return null;
      const t = p.tex || '';
      if (t.startsWith('ff_at_fence') || t === 'ff_fence_gate') return 'fence';
      if (t === 'lamp_post' || t === 'prop_stone_lantern') return 'lamp';
      if (t === 'fr_bench') return 'bench';
      return 'prop';
    };
    for (const p of Assets.world.props) {
      const hasTex = p.tex && this.textures.exists(p.tex);
      const cx = hasTex ? (p.cx ?? Math.round(p.x + p.img.width / 2)) : Math.round(p.x + (p.img ? p.img.width / 2 : 0));
      const clearKind = inferClearKind(p);
      const pid = clearKind ? `wp_${p.tex || clearKind}_${Math.round(cx)}_${Math.round(p.sy)}` : null;
      if (pid && this._clearedPropIds.has(pid)) {
        if (p.solid) this._clearedSolids.add(p.solid);
        continue;
      }
      let im;
      if (p.animTree !== undefined && this.textures.exists('cp_trees')) {
        const ak = `cp_tree_${p.animTree}`;
        if (!this.anims.exists(ak)) {
          const frames = [];
          for (let fr = 0; fr < 13; fr++) frames.push({ key: 'cp_trees', frame: fr * 9 + p.animTree });
          this.anims.create({ key: ak, frames, frameRate: 5.5, repeat: -1 });
        }
        im = this.add.sprite(cx, p.sy, 'cp_trees', p.animTree).setOrigin(0.5, 1).setScale(p.scale || 1.08).setDepth(p.sy);
        im.play({ key: ak, startFrame: Math.floor(Math.random() * 13) });
      } else if (hasTex) {
        const initTex = (p.seasonTreeIdx !== undefined && this.textures.exists(`s38_${G.season}_${p.seasonTreeIdx}`))
          ? `s38_${G.season}_${p.seasonTreeIdx}`
          : p.tex;
        im = this.add.image(cx, p.sy, initTex).setOrigin(0.5, 1).setScale(p.scale || 1).setDepth(p.depth !== undefined ? p.depth : p.sy);
        if (p.seasonTreeIdx !== undefined) this.seasonTrees.push({ sprite: im, idx: p.seasonTreeIdx });
        if (p.label) {
          if (p.isBuildingSign) {
            this.add.image(cx, p.sy + 4, texKey(this, plaqueCanvas(p.label))).setOrigin(0.5, 0.5).setDepth(p.sy + 2);
          } else {
            this.add.text(cx, p.sy - (p.labelDy || 52), p.label, {
              fontFamily: 'ui-monospace, Menlo, monospace',
              fontSize: '7px',
              fontStyle: 'bold',
              color: '#fff6dc',
              stroke: '#3a2318',
              strokeThickness: 2,
            }).setOrigin(0.5, 0.5).setDepth(p.sy + 1);
          }
        }
      } else {
        im = this.add.image(p.x, p.y, texKey(this, p.img)).setOrigin(0).setDepth(p.sy);
      }
      if (im && im.displayHeight >= 30 && (!p.tex || (!p.tex.startsWith('ff_at_fence') && p.tex !== 'ff_fence_gate'))) {
        const isTree = p.seasonTreeIdx !== undefined || p.animTree !== undefined;
        this.occluders.push({
          im,
          cx: (p.animTree !== undefined || hasTex) ? cx : (p.x + im.displayWidth * 0.5),
          sy: p.sy,
          hw: im.displayWidth * (isTree ? 0.36 : 0.46),
          h: im.displayHeight,
          isHome: p.tex === 'house_home',
        });
      }
      if (clearKind && pid) {
        this.clearableProps.push({ id: pid, kind: clearKind, sprite: im, x: cx, y: p.sy, solid: p.solid || null });
      }
    }
    this.initLighting(Assets.world);
    this.initWeather(Assets.world);
    // Khói ống khói động trên mái Nhà Chẻo & Quán Cà Phê (Craftpix Smoke_animation.png)
    if (this.textures.exists('cp_smoke')) {
      if (!this.anims.exists('cp_smoke_rise')) {
        this.anims.create({ key: 'cp_smoke_rise', frames: this.anims.generateFrameNumbers('cp_smoke', { start: 0, end: 5 }), frameRate: 6, repeat: -1 });
      }
      for (const [sx, sy] of [[Assets.world.door.x + (-41), Assets.world.door.base + (-104)], [Assets.world.cafeDoor.x + 24, Assets.world.cafeDoor.base - 115]]) {
        this.add.sprite(sx, sy, 'cp_smoke').setOrigin(0.5, 1).setScale(0.95).setAlpha(0.78).setDepth(sy + 40).play('cp_smoke_rise');
      }
    }
    // Cửa gỗ vòm đóng/mở động trên Nhà Chẻo (Craftpix Doors_windows_animation.png)
    this.homeDoorSpr = null;
    this.homeDoorOpen = false;
    if (this.textures.exists('cp_door')) {
      if (!this.anims.exists('cp_door_open')) {
        this.anims.create({ key: 'cp_door_open', frames: [{ key: 'cp_door', frame: 0 }, { key: 'cp_door', frame: 1 }, { key: 'cp_door', frame: 2 }, { key: 'cp_door', frame: 3 }], frameRate: 10, repeat: 0 });
      }
      if (!this.anims.exists('cp_door_close')) {
        this.anims.create({ key: 'cp_door_close', frames: [{ key: 'cp_door', frame: 3 }, { key: 'cp_door', frame: 4 }, { key: 'cp_door', frame: 5 }, { key: 'cp_door', frame: 0 }], frameRate: 10, repeat: 0 });
      }
      this.homeDoorSpr = this.add.sprite(Assets.world.door.x + 34, Assets.world.door.base - 1, 'cp_door', 0).setOrigin(0.5, 1).setDepth(Assets.world.door.base + 0.4);
    }
    // 5 cửa sổ đóng/mở động trên Nhà Chẻo (2 cửa gỗ tầng trên + 3 cửa đá tầng dưới)
    this.homeWins = [];
    this.homeWinsOpen = false;
    const mkWinAnim = (key) => {
      if (!this.anims.exists(`${key}_open`)) {
        this.anims.create({ key: `${key}_open`, frames: [0, 1, 2, 3].map(fr => ({ key, frame: fr })), frameRate: 9, repeat: 0 });
      }
      if (!this.anims.exists(`${key}_close`)) {
        this.anims.create({ key: `${key}_close`, frames: [3, 4, 5, 0].map(fr => ({ key, frame: fr })), frameRate: 9, repeat: 0 });
      }
    };
    if (this.textures.exists('cp_win_wood')) {
      mkWinAnim('cp_win_wood');
      for (const [dx, dy] of [[-24, -49], [-3, -49]]) {
        this.homeWins.push({ key: 'cp_win_wood', spr: this.add.sprite(Assets.world.door.x + dx, Assets.world.door.base + dy, 'cp_win_wood', 0).setOrigin(0.5, 0.5).setDepth(Assets.world.door.base + 0.35) });
      }
    }
    if (this.textures.exists('cp_win_stone')) {
      mkWinAnim('cp_win_stone');
      for (const [dx, dy] of [[-46, -18], [-19, -18], [7, -18]]) {
        this.homeWins.push({ key: 'cp_win_stone', spr: this.add.sprite(Assets.world.door.x + dx, Assets.world.door.base + dy, 'cp_win_stone', 0).setOrigin(0.5, 0.5).setDepth(Assets.world.door.base + 0.35) });
      }
    }
    // Đàn chim pixel nhảy trên bãi cỏ & quảng trường (Craftpix bird_jump_animation.png)
    if (this.textures.exists('cp_bird_jump')) {
      if (!this.anims.exists('cp_bird_hop')) {
        this.anims.create({ key: 'cp_bird_hop', frames: this.anims.generateFrameNumbers('cp_bird_jump', { start: 0, end: 19 }), frameRate: 7, repeat: -1 });
      }
      const birdSpots = [[1106, 362], [1196, 370], [1132, 632], [1180, 622], [696, 314], [574, 286], [1446, 690], [1030, 488]];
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
    const tc = trainImg(); this.train = { w: tc.width, x: -tc.width, wait: 3, next: 0, stops: Assets.world.stations.map(s => s.x + tc.width / 2 - 20), im: this.add.image(0, RAIL_Y + 4, texKey(this, tc)).setOrigin(1, 1).setDepth(RAIL_Y + 6) };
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
    this.displayDogs = dispCfg.map((c, idx) => ({
      i: idx, label: 'Mẫu ' + (idx + 1),
      x: c.x, y: c.y, gx: c.x + (idx % 2 ? -40 : 40), gy: c.y,
      dir: idx % 2 ? 'left' : 'right', pose: 'walk', f: 0, ft: 0,
      timer: 1 + idx * .4, model: c.model, sm: c.sm, hat: c.hat,
      happy: 0, speed: c.sp,
    }));
    this.displayDogA = this.displayDogs.map(() => new Actor(this));
    // 4 chuồng gia súc/gia cầm riêng theo giống với 4 frame bước chân pixel thật
    const PEN_BOUNDS = Object.fromEntries(Assets.world.pens.map(p => [p.kind, p]));
    const herd = [
      ['cow', 'cow', 'Bò đực', 15, 28, 8, 6.6], ['cow', 'cow', 'Bò nâu', 14, 28, 8, 6.2],
      ['calf', 'cow', 'Bê con 1', 16, 22, 7, 7.2], ['calf', 'cow', 'Bê con 2', 17, 22, 7, 7.5],
      ['pig', 'pig', 'Lợn hồng', 18, 22, 7, 8.0], ['pig', 'pig', 'Lợn con', 19, 20, 6, 8.4],
      ['sheep', 'pig', 'Cừu bông', 15, 24, 7, 6.8], ['sheep', 'pig', 'Cừu trắng', 14, 24, 7, 6.5], ['lamb', 'pig', 'Cừu non', 17, 20, 6, 7.6],
      ['chicken', 'chicken', 'Gà trống', 21, 14, 5, 10.2], ['chicken', 'chicken', 'Gà nâu', 22, 14, 5, 10.5],
      ['turkey', 'chicken', 'Gà tây 1', 18, 18, 6, 8.2], ['turkey', 'chicken', 'Gà tây 2', 17, 18, 6, 8.0],
      ['chick', 'chicken', 'Gà con 1', 23, 10, 4, 11.4], ['chick', 'chicken', 'Gà con 2', 24, 10, 4, 11.8],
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
    for (const ba of Economy.boughtAnimals) this.spawnLivestock(ba.kind, ba.name, false);
    this.syncCapyParade(false);
    // 5 NPC khách đứng quanh hàng rào xem Chẻo + 10 NPC cư dân đi dạo random khắp khu đô thị Trại Chẻo
    const visitorCfg = [
      {
        name: 'Anh Minh', sprite: 'guy', x: 468, y: 852, patrol: 22, action: 'wave',
        lines: [
          'Ủa mấy con Chẻo này béo dữ vậy, cho ăn cái gì thế?',
          'Đủ cả Chẻo, Mía, Khoai, Đậu, Chậu luôn kìa!',
          'Con đội nón Noel kia chắc ăn hết phần cả chuồng rồi!',
          'Trông nó lạch bạch đi qua đi lại mắc cười xỉu!',
          'Cho xin công thức nuôi béo như vầy với chủ trại ơi!',
        ],
      },
      {
        name: 'Chị Lan', sprite: 'glasses', x: 544, y: 854, patrol: 22, action: 'chat',
        lines: [
          'Con nằm kia nhìn như cục bông gòn biết thở vậy trời!',
          'Mắt long lanh thế kia ai mà cầm lòng được…',
          '400 Xu một bé hả? Để đi hái thêm hoa gom tiền mới được.',
          'Nuôi một con thôi thì cô đơn lắm, phải sắm đủ bộ luôn mới đã!',
          'Trông mặt ngơ ngác đáng yêu không chịu nổi luôn á.',
        ],
      },
      {
        name: 'Sophie', sprite: 'blonde', x: 642, y: 852, patrol: 24, action: 'wave',
        lines: [
          'Trời ơi, mấy bé Chẻo này mập ú mập ụ cưng quá đi!',
          'Chụp tấm ảnh check-in với mấy cục mỡ di động này thôi!',
          'Bé béo béo bên phải mới quay sang nhìn mình kìa!',
          'Ở Paris không có trại Chẻo nào béo tròn thế này đâu.',
          'Ui cái đuôi ngắn ngủn vẫy tít mù kìa!',
        ],
      },
      {
        name: 'Lucas', sprite: 'blondGuy', x: 874, y: 852, patrol: 24, action: 'music',
        lines: [
          'Ôi bé này lăn chứ không phải đi nữa rồi!',
          'Đứa nào đặt tên là Chẻo nghe vừa cưng vừa béo vậy?',
          'Hôm nay lạnh thế mà mấy bé vẫn lông xù ấm áp ghê.',
          'Nghe nói vuốt ve mấy bé là được thưởng Xu đấy!',
          'Sao càng béo nhìn lại càng muốn bế về nhà vậy trời!',
        ],
      },
      {
        name: 'Cô Camille', sprite: 'frenchLady', x: 1004, y: 852, patrol: 22, action: 'chat',
        lines: [
          'Ngủ say tới mức không biết trời trăng gì luôn kìa.',
          'Mình đứng ngắm từ nãy giờ mà quên mất giờ lên tàu rồi…',
          '5 chuồng thú xếp tách riêng gọn gàng dễ ngắm ghê ha!',
          'Cẩn thận nhé, lỡ bước vào đây là không muốn về nữa đâu!',
          'Chẻo lớn mặt to kia trông như ông cụ non dễ thương thật.',
        ],
      },
      // 6 NPC bán hàng mùa đông (dùng bộ cast mùa đông sprite): 5 người đứng lọt giữa sạp ngay sau quầy gỗ (depth 746 giữa back=730 và counter=752), Anh Bếp ở quầy bánh phía nam
      {
        name: 'Bà Năm (Sạp Hoa Quả)', sprite: 'baker', x: 1406, y: 746, action: 'wave',
        lines: [
          'Táo đỏ, cam ngọt, cà rốt giòn mới hái hồi sáng nè cháu ơi!',
          'Lấy một giỏ trái cây về ăn lấy sức chăm đàn Chẻo nhé!',
          'Hàng sạch vườn nhà, tươi rói từ đầu chợ tới cuối chợ!',
        ],
      },
      {
        name: 'Cô Lan (Sạp Hoa Tươi)', sprite: 'hrm', x: 1498, y: 746, action: 'wave',
        lines: [
          'Hoa oải hương, cúc trắng, tulip hồng hôm nay nở đẹp lắm!',
          'Cắm một lọ hoa ở phòng khách là ấm cúng cả căn nhà luôn á.',
          'Ghé sạp cô ngắm hoa chụp ảnh tự nhiên nha cháu!',
        ],
      },
      {
        name: 'Thầy Mộc (Sạp Thảo Dược)', sprite: 'miko', x: 1590, y: 746, action: 'chat',
        lines: [
          'Trà thảo mộc ấm, lọ hương hoa dịu nhẹ giúp ngủ ngon lắm đấy.',
          'Trời trở gió hay sương mù thì làm một tách trà nóng là hết ý!',
          'Mấy lọ pha chế màu hồng kia thơm mùi dâu rừng dễ chịu lắm.',
        ],
      },
      {
        name: 'Bác Thành (Sạp Đá Quý)', sprite: 'blondGuy', x: 1682, y: 746, action: 'wave',
        lines: [
          'Đá quý lấp lánh với gốm Bát Tràng men xanh mới về sạp nè!',
          'Cầm viên đá hộ mệnh này đi dạo bờ biển hên lắm đó.',
          'Bác tuyển từng món kỹ càng, sáng bóng cả góc chợ luôn!',
        ],
      },
      {
        name: 'Cụ Minh (Sạp Sách Cũ)', sprite: 'elder', x: 1774, y: 746, action: 'chat',
        lines: [
          'Sách cổ tích, sổ tay trồng trọt hay truyện phiêu lưu đều có đủ.',
          'Chiều mưa ngồi đọc sách cũ bên đèn lồng thì bình yên vô cùng.',
          'Rảnh ghé đây cụ kể cho nghe chuyện xưa của Trại Chẻo nhé!',
        ],
      },
      {
        name: 'Anh Bếp (Quầy Bánh Nóng)', sprite: 'chef', x: 1775, y: 820, action: 'wave',
        lines: [
          'Bánh mì bơ tỏi với bánh táo nóng hổi mới ra lò ngay đầu chợ nè!',
          'Mùi thơm bay tận sang dãy sạp xanh lá kia luôn đó!',
          'Đi dạo mỏi chân thì ghé bàn anh làm miếng bánh nghỉ tay nhé!',
        ],
      },
      // 6 NPC khách dạo chơi nhộn nhịp trên lối đi giữa Khu Chợ Trại Chẻo
      {
        name: 'Bà Tư', sprite: 'frenchLady', x: 1412, y: 796, patrol: 20, action: 'wave',
        lines: [
          'Cam táo tươi rói vừa hái sáng nay nè cháu ơi!',
          'Rỏ rau củ hôm nay nhỏ gọn xinh lắm, mua một giỏ nhé!',
          'Chợ Trại Chẻo hôm nay đông vui hơn cả cuối tuần!',
        ],
      },
      {
        name: 'Chú Bảy', sprite: 'guy', x: 1468, y: 798, patrol: 22, action: 'chat',
        lines: [
          'Thóc gạo mới xay thơm lừng, bán chạy quá trời!',
          'Đi ngang qua chợ nhớ ghé chào chú một tiếng nha.',
          'Đường đá cuội mới lát đi êm chân thật đấy!',
        ],
      },
      {
        name: 'Chị Hoa', sprite: 'blonde', x: 1546, y: 796, patrol: 24, action: 'wave',
        lines: [
          'Xe hoa tươi mới về thêm oải hương với cúc trắng nè!',
          'Mua một bó về cắm bàn Tầng 2 siêu hợp luôn á.',
          'Góc chợ này chụp ảnh lên màu xinh lắm đó!',
        ],
      },
      {
        name: 'Anh Hải', sprite: 'artist', x: 1626, y: 798, patrol: 22, action: 'chat',
        lines: [
          'Mình ra chợ gom bột mì với rau tươi về làm bánh!',
          'Chợ rộng rãi thế này tha hồ đi lại chọn đồ.',
          'Tí nữa ghé tiệm bánh phía Bắc thử bánh mới nha.',
        ],
      },
      {
        name: 'Bé Bin', sprite: 'blondGuy', x: 1700, y: 796, patrol: 24, action: 'music',
        lines: [
          'Đi chợ thích nhất là được ngắm mấy quầy bạt đủ màu!',
          'Tớ đang chờ mua bánh nóng ở góc phải chợ nè.',
          'Mấy sạp ở đây có đủ cô chú bán hàng vui ghê!',
        ],
      },
      {
        name: 'Cô Trang', sprite: 'glasses', x: 1762, y: 798, patrol: 20, action: 'wave',
        lines: [
          'Ngồi ghế gỗ nghỉ chân ngắm người qua lại ở chợ vui thật.',
          'Đèn lồng bật lên buổi tối lung linh hết sảy luôn!',
          'Cần mua thêm gia súc thì qua ngay sạp kế bên nhé.',
        ],
      },
      // 16 NPC cư dân mới trải khắp khu Tây, ga Bắc, đại lộ, quảng trường, chợ & khu Đông (dùng bộ cast)
      { name: 'Cô Ngọc', sprite: 'baker', x: 568, y: 312, action: 'wave', roam: true, speed: 15, roamZone: { x0: 472, x1: 804, y0: 250, y1: 490 }, lines: ['Mùi bánh nóng bay tận sang vườn hoa luôn!', 'Sáng nay không khí mát mẻ đi dạo thích ghê.'] },
      { name: 'Anh Long', sprite: 'hoodie', x: 740, y: 368, action: 'music', roam: true, speed: 19, roamZone: { x0: 504, x1: 904, y0: 260, y1: 520 }, lines: ['Nghe nhạc lo-fi đi dạo quanh trại là số một!', 'Cây cối dạo này lên màu đẹp phết đấy.'] },
      { name: 'Chú Sơn', sprite: 'chairman', x: 904, y: 310, action: 'chat', roam: true, speed: 14, roamZone: { x0: 804, x1: 1244, y0: 240, y1: 420 }, lines: ['Khu này quy hoạch ngày càng khang trang rồi đấy.', 'Chủ trại chăm lo đàn Chẻo mát tay thật.'] },
      { name: 'Chị Uyên', sprite: 'hrm', x: 1024, y: 320, action: 'wave', roam: true, speed: 17, roamZone: { x0: 824, x1: 1364, y0: 245, y1: 460 }, lines: ['Cuối tuần cả văn phòng rủ nhau sang Trại Chẻo chơi!', 'Đường ra ga tàu gần xịt, đi bộ chút là tới.'] },
      { name: 'Kiệt', sprite: 'lead', x: 1174, y: 300, action: 'chat', roam: true, speed: 20, roamZone: { x0: 924, x1: 1464, y0: 240, y1: 480 }, lines: ['Đang tranh thủ đi dạo cho thoáng đầu óc xíu.', 'Đông vui thế này nhìn cũng thấy có năng lượng!'] },
      { name: 'Bé Mây', sprite: 'girlBlue', x: 1314, y: 310, action: 'wave', roam: true, speed: 22, roamZone: { x0: 1044, x1: 1624, y0: 250, y1: 510 }, lines: ['Em đi tìm mấy bé Capi để chụp ảnh nè!', 'Chị thấy bé nào đội mũ Noel thì chỉ em với nha.'] },
      { name: 'Anh Hoàng', sprite: 'deptHead', x: 1504, y: 340, action: 'chat', roam: true, speed: 16, roamZone: { x0: 1264, x1: 1764, y0: 260, y1: 530 }, lines: ['Trời này dạo bộ ở đại lộ phía Đông dễ chịu thật.', 'Lát nữa mình ghé quán cà phê nghỉ chân chút.'] },
      { name: 'Chị Vy', sprite: 'tourist', x: 1644, y: 360, action: 'wave', roam: true, speed: 18, roamZone: { x0: 1324, x1: 1794, y0: 280, y1: 560 }, lines: ['Mình từ xa tới chơi, ở đây dễ thương quá trời!', 'Chắc phải mua thêm ít hoa mang về làm quà.'] },
      { name: 'Minh Anh', outfit: 'sakura', x: 844, y: 580, action: 'chat', roam: true, speed: 17, roamZone: { x0: 744, x1: 1204, y0: 470, y1: 710 }, lines: ['Đi dạo từ công viên Chẻo sang chợ có mấy bước thôi.', 'Hôm nay đông người ghé chơi quá ha!'] },
      { name: 'Tuấn Kiệt', sprite: 'tourist', x: 1024, y: 640, action: 'wave', roam: true, speed: 21, roamZone: { x0: 804, x1: 1344, y0: 490, y1: 740 }, lines: ['Vừa xuống ga là thấy ngay không khí nhộn nhịp.', 'Mấy con Chẻo nhìn béo ú cưng xỉu luôn!'] },
      { name: 'Cô Hằng', sprite: 'frenchLady', x: 1264, y: 560, action: 'chat', roam: true, speed: 14, roamZone: { x0: 1044, x1: 1544, y0: 460, y1: 720 }, lines: ['Chiều nay gió mát, ra quảng trường hóng chút nhé.', 'Đi chậm ngắm phố xá thế này mới thấy bình yên.'] },
      { name: 'Anh Phúc', sprite: 'barista', x: 1464, y: 600, action: 'wave', roam: true, speed: 19, roamZone: { x0: 1224, x1: 1744, y0: 480, y1: 740 }, lines: ['Cà phê nóng mới pha, đi ngang nhớ ghé ủng hộ nha!', 'Hôm nay quán đông khách nên mình chạy giao suốt.'] },
      { name: 'Bé Sóc', sprite: 'student', x: 1604, y: 740, action: 'music', roam: true, speed: 22, roamZone: { x0: 1344, x1: 1784, y0: 640, y1: 860 }, lines: ['Tan học ra chợ ngắm xe hoa vui lắm luôn!', 'Ước gì nhà em cũng có một bé Chẻo béo như thế.'] },
      { name: 'Chú Hùng', sprite: 'farmer', x: 1694, y: 770, action: 'chat', roam: true, speed: 15, roamZone: { x0: 1364, x1: 1794, y0: 650, y1: 860 }, lines: ['Rau củ tươi mới chở ra sạp hồi sáng sớm đấy.', 'Chợ hôm nay người qua lại đông vui ghê.'] },
      { name: 'Chị Đào', sprite: 'florist', x: 1424, y: 810, action: 'wave', roam: true, speed: 16, roamZone: { x0: 1204, x1: 1664, y0: 700, y1: 870 }, lines: ['Hoa hồng với cúc trắng mới nở thơm nức luôn.', 'Lượn một vòng chợ rồi ghé tiệm bánh nhé!'] },
      { name: 'Nam Phong', sprite: 'hoodie', x: 964, y: 720, action: 'music', roam: true, speed: 19, roamZone: { x0: 744, x1: 1304, y0: 560, y1: 790 }, lines: ['Đường đá mát lạnh, đi bộ buổi chiều đúng bài!', 'Bạn có hay đi dạo quanh bờ hồ không?'] },
      // 10 NPC cư dân đi dạo ngẫu nhiên khắp Trại Chẻo
      {
        name: 'Bé Na', outfit: 'sakura', x: 872, y: 496, action: 'wave', roam: true, speed: 20,
        lines: [
          'Dạo này Trại Chẻo đông vui như phố lớn luôn á!',
          'Nhà tầng mới nhìn xịn xò quá trời!',
          'Tí nữa mình ghé Showroom mua cái đèn bàn.',
        ],
      },
      {
        name: 'Anh Tuấn', sprite: 'guy', x: 1088, y: 496, action: 'chat', roam: true, speed: 18,
        lines: [
          'Đường phố rộng rãi đi bộ thích ghê.',
          'Nghe nói khu này sắp sầm uất hơn cả trung tâm rồi!',
          'Chào buổi sáng nhé chủ trại!',
        ],
      },
      {
        name: 'Chị Mai', outfit: 'matcha', x: 1200, y: 496, action: 'music', roam: true, speed: 17,
        lines: [
          'Quán cà phê góc kia thơm lừng luôn.',
          'Hôm nay tuyết rơi nhẹ chụp ảnh đẹp hết sảy!',
          'Mình đang đi bộ hóng gió quanh khu biệt thự.',
        ],
      },
      {
        name: 'Bác Hùng', sprite: 'artist', x: 1368, y: 496, action: 'chat', roam: true, speed: 15,
        lines: [
          'Dãy nhà ngang nhìn mặt bên này cân đối phết!',
          'Khu này quy hoạch gọn gàng, sạch sẽ thật đấy.',
          'Lát nữa bác ra vườn hoa ngắm xem nở chưa.',
        ],
      },
      {
        name: 'Linh', outfit: 'redcoat', x: 1536, y: 496, action: 'wave', roam: true, speed: 22,
        lines: [
          'Ê bạn ơi, tiệm nội thất mở cửa chưa?',
          'Mới tậu bộ sofa mới, đặt ở Tầng 2 siêu xinh!',
          'Trại Chẻo giờ nhìn như thị trấn thu nhỏ luôn.',
        ],
      },
      {
        name: 'Minh Khoa', sprite: 'blondGuy', x: 928, y: 676, action: 'music', roam: true, speed: 21,
        lines: [
          'Vừa xuống tàu là thấy không khí nhộn nhịp ghê.',
          'Mấy bé Chẻo cứ chạy lon ton quanh sân vui mắt quá.',
          'Đi dạo một vòng rồi lát ghé quán cà phê nghỉ chân.',
        ],
      },
      {
        name: 'Thảo', outfit: 'sunny', x: 1152, y: 676, action: 'chat', roam: true, speed: 19,
        lines: [
          'Nhà bạn rộng lắm luôn, chia cả phòng với bếp riêng!',
          'Hôm nào rảnh cho mình qua chơi với mấy bé Chẻo nhé.',
          'Trời lành lạnh mà dạo phố thế này dễ chịu thật.',
        ],
      },
      {
        name: 'Anh Dũng', sprite: 'glasses', x: 1376, y: 676, action: 'chat', roam: true, speed: 16,
        lines: [
          'Khu phố thương mại này có đủ cà phê với nội thất.',
          'Đi làm về dạo quanh công viên Chẻo là hết mệt.',
          'Nay bạn có hái hoa ở vườn chưa?',
        ],
      },
      {
        name: 'Hana', outfit: 'indigo', x: 1552, y: 676, action: 'wave', roam: true, speed: 20,
        lines: [
          'Trại Chẻo nhìn ấm áp giống thị trấn mùa đông quá!',
          'Mình thích mấy dãy nhà 2 tầng nằm ngang ghê.',
          'Đi tàu sang Nhật hay Pháp chơi nhớ rủ mình nha!',
        ],
      },
      {
        name: 'Bảo', sprite: 'barista', x: 1704, y: 500, action: 'wave', roam: true, speed: 18,
        lines: [
          'Phía đông dạo này cũng đông vui rồi nè.',
          'Mình đi giao cà phê mang đi quanh khu phố.',
          'Cần mua đồ uống thì ghé quán mình nhé!',
        ],
      },
      {
        name: 'Bác Tư', sprite: 'farmer', x: 2082, y: 678, action: 'chat',
        lines: [
          'Nông trại mới có thêm bù nhìn rơm với giếng nước đá đấy!',
          '20 ô đất rộng thênh thang, tha hồ trồng hoa bốn mùa nhé.',
          'Nhớ tưới nước... à mà đất này lúc nào cũng ẩm rồi!',
        ],
      },
      {
        name: 'Cô Hoa', sprite: 'florist', x: 710, y: 474, action: 'wave',
        lines: [
          'Xe hoa tươi hôm nay có hướng dương với tulip hồng mới về nè!',
          'Hoa trồng ở nông trại hái bán được khối Xu luôn đó.',
        ],
      },
      {
        name: 'Bưu tá Nam', sprite: 'postman', x: 1084, y: 280, action: 'wave', roam: true, speed: 22,
        lines: [
          'Có thư mới từ bạn bè ở Paris với Kyoto gửi về nè!',
          'Đi giao thư khắp 4 mùa ở Trại Chẻo vui lắm.',
        ],
      },
      {
        name: 'Ông Ba', sprite: 'elder', x: 1100, y: 690, action: 'chat',
        lines: [
          'Ngày xưa ở đây chỉ có tuyết, giờ đủ cả Xuân Hạ Thu Đông rồi.',
          'Ngồi ghế gỗ ngắm mấy đứa nhỏ dạo phố thật thanh bình.',
        ],
      },
      {
        name: 'An Nhạc sĩ', sprite: 'musician', x: 1170, y: 678, action: 'music',
        lines: [
          'Gió thổi qua quảng trường nghe như một bản acoustic nhẹ nhàng.',
          'Ngồi đây gảy đàn lúc lá thu rơi thì hết bài luôn!',
        ],
      },
      {
        name: 'Bác Sáu (Chủ tiệm gia súc)', tex: 'npc_livestock_seller', x: 1280, y: 798, action: 'wave', isLivestockSeller: true,
        lines: [
          'Bò sữa, lợn hồng, gà mái, Capi béo đều có đủ! Ghé quầy xem nhé!',
          'Đủ 5 bé Capi là tụi nó tự xếp hàng đi theo bạn vui lắm!',
          'Cần mua gia súc thì bấm E gặp bác nha!',
        ],
      },
      {
        name: 'Chị Hạnh', sprite: 'florist', x: 1234, y: 816, action: 'chat',
        lines: [
          'Quầy gia súc của Bác Sáu nay dựng đẹp và nhộn nhịp ghê!',
          'Mình đang tính mua thêm con bò sữa về lấy sữa tươi mỗi sáng.',
        ],
      },
      {
        name: 'Anh Quang', sprite: 'farmer', x: 1326, y: 814, action: 'wave',
        lines: [
          'Trứng gà với sữa ở tiệm này tươi rói luôn nha!',
          'Mua thêm 1 bé Capi là đủ 5 con xếp hàng đi dạo cả trại đấy!',
        ],
      },
      {
        name: 'Bé Tí', sprite: 'student', x: 1256, y: 832, action: 'music',
        lines: [
          'Waa ở đây có cả quầy cam yuzu cho mấy bé Capi kìa!',
          'Mình thích xem 5 bé Capi xếp chồng lên nhau cực luôn!',
        ],
      },
      {
        name: 'Đầu bếp Hải', sprite: 'chef', x: 1656, y: 656, action: 'chat',
        lines: [
          'Mẻ bánh mì mới ra lò thơm nức mũi luôn nè!',
          'Nếu trời đổ mưa rào mùa hạ thì vào tiệm làm miếng bánh nóng nhé.',
        ],
      },
      {
        name: 'Minh Thư', sprite: 'student', x: 894, y: 490, action: 'wave', roam: true, speed: 23,
        lines: [
          'Mình đang đi chụp ảnh thời tiết 4 mùa của Trại Chẻo để làm bài tập!',
          'Thích nhất là mùa xuân hoa anh đào rơi và mùa hè có đom đóm nắng vàng.',
        ],
      },
      {
        name: 'Haku', sprite: 'haku', x: 1258, y: 332, action: 'wave',
        script: [
          { speaker: 'Haku', sprite: 'haku', text: 'Chào bạn. Làn gió ở Trại Chẻo hôm nay mát lành như dòng sông Kohaku vậy.' },
          {
            speaker: 'Haku', sprite: 'haku',
            text: 'Bạn có thấy con rồng trắng đang lượn trên bầu trời kia không?',
            choices: [
              {
                label: 'Hóa rồng bay lên đi Haku!',
                onPick: () => { this._pendingHakuTransform = true; },
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Haku ơi, cậu hóa rồng bay lên cho mình xem đi!' },
                  { speaker: 'Haku', sprite: 'haku', text: 'Được thôi. Đứng lùi một chút nhé… Gió của sông Kohaku sắp nổi lên rồi!' },
                ],
              },
              {
                label: 'Có! Đẹp quá, đó là cậu à?',
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Có chứ! Nhìn đẹp mê luôn, đó là cậu phải không Haku?' },
                  { speaker: 'Haku', sprite: 'haku', text: 'Ừ. Khi cần bảo vệ nơi này hay bay qua các vùng đất, mình sẽ hóa thành rồng trắng.' },
                  { speaker: 'Haku', sprite: 'haku', text: 'Cứ giữ lấy tên thật của mình và chăm sóc các bé Chẻo thật tốt nhé.' },
                ],
              },
              {
                label: 'Có 1 bé Chẻo lạc vào Spirited Away rồi!',
                onPick: () => { this._pendingHakuFlight = true; },
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Haku ơi! Một bé Chẻo ham ăn vừa chạy lạc vào thế giới Spirited Away rồi, cậu đưa mình đi cứu bé với!' },
                  { speaker: 'Haku', sprite: 'haku', text: 'Lại là mùi bánh ở đường hầm đó… Mau leo lên lưng mình đi Cheehiroo! Mình sẽ bay qua bầu trời đêm đưa cậu tới đó!' },
                ],
              },
              {
                label: 'Cậu ghé Trại Chẻo chơi lâu không?',
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Cậu sẽ ở lại Trại Chẻo chơi lâu chứ?' },
                  { speaker: 'Haku', sprite: 'haku', text: 'Mình sẽ đứng đây canh gió một lúc, rồi bay sang Nhật Bản thăm núi Phú Sĩ.' },
                  { speaker: 'Haku', sprite: 'haku', text: 'Bất cứ khi nào muốn trò chuyện, bạn cứ lại tìm mình nhé.' },
                ],
              },
            ],
          },
        ],
      },
    ];
    const findRoamStart = (x, y) => {
      if (!hit(Assets.world.solids, x, y, 5, 5)) return [x, y];
      for (let k = 0; k < 30; k++) {
        const tx = 480 + Math.random() * 1320;
        const ty = 320 + Math.random() * 380;
        if (!hit(Assets.world.solids, tx, ty, 5, 5)) return [tx, ty];
      }
      return [1152, 480];
    };
    this.visitors = visitorCfg.map((v, i) => {
      const [sx, sy] = v.roam ? findRoamStart(v.x, v.y) : [v.x, v.y];
      return {
        ...v,
        x: sx, y: sy, homeX: sx, homeY: sy, gx: sx, gy: sy, dir: 'down', f: 0, ft: 0, moving: false, pTimer: 0.6 + Math.random() * 2.4, pMoving: false, rot: 0, greeted: false,
        a: new Actor(this),
        ic: this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(7e5).setVisible(false),
        flip: false, timer: v.roam ? (0.3 + Math.random() * 2.4) : (1 + i * .7), actOn: !v.roam, hop: 0, phase: i * 1.4, curSpeed: (v.speed || 18) * (0.88 + Math.random() * 0.24), stuckT: 0, lastX: sx, lastY: sy, lookDir: 'down', lookT: 1 + Math.random() * 2.5,
        saidAt: -15 + i * 2.5, ambientCd: v.roam ? 14 : 7, ambientDist: v.roam ? 42 : 68, _lastLine: -1,
      };
    });
    this.sitW = moodW(3); this.sleepW = moodW(6); this.nextMood = 0; this.ball = null;
    this.farmA = new Map();
    this.farmCursor = this.add.rectangle(0, 0, 16, 16, 0xffffff, .16).setStrokeStyle(1, 0xfff6dc, .95).setOrigin(0).setDepth(9e4).setVisible(false);
    this.hakuFlyFrames = [];
    for (let i = 0; i < 6; i++) {
      const fk = `animal_haku_fly_f${i}`;
      if (this.textures.exists(fk)) this.hakuFlyFrames.push(fk);
    }
    this.hakuNpc = this.visitors.find(v => v.sprite === 'haku') || null;
    if (this.textures.exists('animal_haku_stand')) {
      const hbx = (this.hakuNpc ? this.hakuNpc.x : 1120) + 14;
      const hby = (this.hakuNpc ? this.hakuNpc.y : 330) + 14;
      // Không hiện rồng đứng sân mặc định; chỉ dùng làm đối tượng diễn hoạt khi ông Haku hóa rồng
      const hSh = this.add.image(hbx, hby - 2, 'shadow').setOrigin(0.5, 0.5).setDisplaySize(86, 16).setAlpha(0).setDepth(hby - 1);
      const hIm = this.add.image(hbx, hby, 'animal_haku_stand').setOrigin(0.5, 1).setScale(1).setAlpha(0).setDepth(344);
      this.hakuStand = { baseX: hbx, baseY: hby, x: hbx, y: hby, im: hIm, sh: hSh };
    } else {
      this.hakuStand = null;
    }
    this.gardenerNpc = this.visitors.find(v => v.sprite === 'farmer') || null;
    this.gardenerHome = { x: 2082, y: 678 };
    this.gardenerTask = null;
    this.gardenerWait = 0;
    this.gardenerToastAt = 0;
    this.outdoorSprites = [];
    this.outdoorGlows = [];
    this.outdoorSolids = [];
    this._worldSolids = Assets.world.solids;
    this.placingOutId = null;
    this.placingOutFlip = false;
    this.removingOut = false;
    this.ghostOut = null;
    this._decorUseMouse = false;
    this._decorMouseTile = null;
    this.decorCursor = this.add.rectangle(0, 0, 16, 16, 0x4ade80, 0.25)
      .setOrigin(0, 0)
      .setStrokeStyle(1, 0x4ade80, 0.95)
      .setDepth(9.5e4)
      .setVisible(false);
    this.input.on('pointermove', p => {
      if ((!this.placingOutId && !this.removingOut) || G.modal) return;
      const tx = clamp(Math.floor(p.worldX / 16), Math.ceil(PB.x0 / 16), Math.floor((PB.x1 - 8) / 16));
      const ty = clamp(Math.floor(p.worldY / 16), Math.ceil(PB.y0 / 16), Math.floor((PB.y1 - 8) / 16));
      this._decorUseMouse = true;
      this._decorMouseTile = { tx, ty };
    });
    this.input.on('pointerdown', p => {
      if (G.modal || G.free) return;
      if (p.rightButtonDown()) {
        if (this.findOutdoorAt(p.worldX, p.worldY, 34)) {
          return this.removeOutdoorNear(p.worldX, p.worldY, 34);
        }
        const tx = Math.floor(p.worldX / 16), ty = Math.floor(p.worldY / 16);
        if (Garden.stageAt(tx, ty) < 0 && Garden.untill(tx, ty)) {
          SFX.play('plant');
          this.playHoeAnim(tx * 16 + 8, ty * 16 + 12);
          this.refreshFarm();
          return say('Đã vun đất lại về nền cỏ!', 1800);
        }
        return;
      }
      if (this.placingOutId) {
        const tx = clamp(Math.floor(p.worldX / 16), Math.ceil(PB.x0 / 16), Math.floor((PB.x1 - 8) / 16));
        const ty = clamp(Math.floor(p.worldY / 16), Math.ceil(PB.y0 / 16), Math.floor((PB.y1 - 8) / 16));
        return this.placeOutdoorAt(tx, ty);
      }
      if (this.removingOut) {
        return this.removeOutdoorNear(p.worldX, p.worldY, 34);
      }
    });
    this.hakuFx = this.add.graphics().setDepth(8.6e4);
    this.hakuParticles = [];
    this.hakuSeq = null;
    this._pendingHakuTransform = false;
    this._pendingHakuFlight = false;
    this.storySeq = null;
    this.sittingBench = null;
    this.beggarSeq = null;
    this._pendingChairmanReward = false;
    this._beggarWalkOut = false;
    this.grantStarterSeeds();
    this.ballA = new Actor(this); this.ballA.show(false);
    this.me.x = 1152; this.me.y = 342;
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
    if (!Story.hasSeen('intro_spirited_away')) {
      const messenger = this.visitors.find(v => v.sprite === 'postman');
      if (messenger) {
        messenger.x = 1152; messenger.y = 432;
        messenger.gx = 1152; messenger.gy = 362;
        messenger.moving = false;
        this.storySeq = { npc: messenger, state: 'wait', t: 0.9 };
      }
    }
    if (typeof window.__onWorldReady === 'function') window.__onWorldReady();
  }
  pickDogSpot(i) {
    if (i === 0 && !hit(Assets.world.solids, 1130, 356, 5, 5)) return [1130, 356];
    let x = 640, y = 636, k = 0;
    do {
      const inYard = k < 30;
      x = inYard ? 496 + Math.random() * 286 : 584 + Math.random() * 1130;
      y = inYard ? 618 + Math.random() * 52 : 300 + Math.random() * 480;
      k++;
    } while (hit(Assets.world.solids, x, y, 5, 5) && k < 60);
    return [x, y];
  }
  spawnDog(info, i, px, py) {
    const [x, y] = px !== undefined && py !== undefined ? [px, py] : this.pickDogSpot(i);
    const d = {
      i, x, y, sx: x, sy: y,
      dir: 'down', pose: 'sit', f: 0, ft: 0,
      timer: 1 + Math.random() * 4,
      gx: x, gy: y,
      model: Number.isInteger(info?.model) && info.model >= 0 && info.model <= 12 ? info.model : 0,
      sm: Number.isInteger(info?.sm) ? info.sm : (info?.model === 12 ? 12 : info?.model === 7 || info?.model === 8 ? 7 : (info?.model === 5 || info?.model === 6 || info?.model === 10 ? 9 : (info?.model === 9 || info?.model === 11 ? 11 : (i * 5) % 6))),
      hat: typeof info?.hat === 'boolean' ? info.hat : true,
      happy: 0,
      rank: (i * .6180339 + .1) % 1,
      follow: false, fetch: 0,
      speed: 14 + Math.random() * 8,
      _p: 'sit',
    };
    this.dogs.push(d);
    this.dogA.push(new Actor(this));
    return d;
  }
  syncDogs() {
    while (this.dogs.length < Economy.dogs.length) {
      const i = this.dogs.length;
      this.spawnDog(Economy.dogs[i], i);
    }
  }
  openAdopt() {
    openDogShop((dog, idx) => {
      const ang = (idx * 2.1) % (Math.PI * 2);
      let sx = this.me.x + Math.cos(ang) * 20;
      let sy = this.me.y + 10 + Math.sin(ang) * 12;
      if (hit(Assets.world.solids, sx, sy, 5, 5)) [sx, sy] = this.pickDogSpot(idx);
      const d = this.spawnDog(dog, idx, sx, sy);
      d.happy = 4;
      this.burst(d.x, d.y, 5);
      playFx(this, 'poof', d.x, d.y - 8);
      hud(this.dogs.filter(x => x.pose !== 'sleep').length, this.dogs.length);
    });
  }
  getWorldSolids() {
    return this._worldSolids && this._worldSolids.length ? this._worldSolids : Assets.world.solids;
  }
  rebuildWorldSolids() {
    const cleared = this._clearedSolids;
    const base = cleared && cleared.size ? Assets.world.solids.filter(s => !cleared.has(s)) : Assets.world.solids;
    this._worldSolids = this.outdoorSolids && this.outdoorSolids.length ? [...base, ...this.outdoorSolids] : base;
  }
  decorTargetTile() {
    const minTx = Math.ceil(PB.x0 / 16), maxTx = Math.floor((PB.x1 - 8) / 16);
    const minTy = Math.ceil(PB.y0 / 16), maxTy = Math.floor((PB.y1 - 8) / 16);
    if (this._decorUseMouse && this._decorMouseTile) {
      return { tx: clamp(this._decorMouseTile.tx, minTx, maxTx), ty: clamp(this._decorMouseTile.ty, minTy, maxTy) };
    }
    const d = this.me.dir;
    const dx = d === 'left' ? -16 : d === 'right' ? 16 : 0;
    const dy = d === 'up' ? -14 : d === 'down' ? 14 : 0;
    return {
      tx: clamp(Math.floor((this.me.x + dx) / 16), minTx, maxTx),
      ty: clamp(Math.floor((this.me.y + dy) / 16), minTy, maxTy),
    };
  }
  outdoorFootprint(def, gx, gy) {
    const rw = def?.w || 16, rh = def?.h || 10;
    return { x: gx - rw / 2, y: gy - rh, w: rw, h: rh };
  }
  canPlaceOutdoorAt(def, tx, ty) {
    if (!def) return false;
    const gx = tx * 16 + 8, gy = ty * 16 + 16;
    const fp = this.outdoorFootprint(def, gx, gy);
    if (fp.x < PB.x0 - 8 || fp.x + fp.w > PB.x1 + 8 || fp.y < PB.y0 - 8 || fp.y + fp.h > PB.y1 + 8) return false;
    for (const it of OutdoorDecor.placed()) {
      const odef = OUTDOOR_MAP[it.id];
      if (!odef) continue;
      // Cùng ô luôn chặn nếu cùng tầng (tránh xếp chồng đúng 1 chỗ)
      if (!!odef.walkable === !!def.walkable) {
        if (Math.floor(it.x / 16) === tx && Math.floor((it.y - 4) / 16) === ty) return false;
        const ofp = this.outdoorFootprint(odef, it.x, it.y);
        if (fp.x < ofp.x + ofp.w && fp.x + fp.w > ofp.x && fp.y < ofp.y + ofp.h && fp.y + fp.h > ofp.y) return false;
      }
    }
    if (!def.walkable) {
      for (const s of this.getWorldSolids()) {
        if (fp.x < s.x + s.w && fp.x + fp.w > s.x && fp.y < s.y + s.h && fp.y + fp.h > s.y) return false;
      }
    }
    return true;
  }
  placeOutdoorAt(tx, ty) {
    const def = OUTDOOR_MAP[this.placingOutId];
    if (!def) return this.cancelOutdoorDecor();
    if (!this.canPlaceOutdoorAt(def, tx, ty)) {
      SFX.play('bad');
      return say('Ô này bị chặn hoặc đã có đồ rồi! Chọn ô khác nhé.', 1800);
    }
    const gx = tx * 16 + 8, gy = ty * 16 + 16;
    const placed = OutdoorDecor.place(this.placingOutId, gx, gy, this.placingOutFlip);
    if (!placed) {
      say('Hết món này trong kho ngoài trời rồi!');
      return this.cancelOutdoorDecor();
    }
    this.renderOutdoorDecor();
    SFX.play('plant');
    this.burst(gx, gy - 8, 3);
    const rem = OutdoorDecor.availableCount(this.placingOutId);
    if (rem <= 0) {
      say(`Đã đặt ${def.name} ra bản đồ!`, 2400);
      this.cancelOutdoorDecor();
    } else {
      say(`Đã đặt ${def.name}! Còn ${rem} món`, 2000);
      setDecorBar(`Đang đặt: ${def.name} (còn ${rem}) • Hướng: ${this.placingOutFlip ? 'Trái' : 'Phải'} • R xoay • Chuột phải thu hồi`, () => this.cancelOutdoorDecor(), [{ label: 'Xoay (R)', onClick: () => this.rotateOutdoorDecor() }, { label: 'Thu hồi', onClick: () => this.startRemoveOutdoor() }]);
    }
  }
  findOutdoorAt(wx, wy, maxd = 26) {
    const list = OutdoorDecor.placed();
    for (let i = list.length - 1; i >= 0; i--) {
      const it = list[i], def = OUTDOOR_MAP[it.id];
      if (!def) continue;
      const hw = def.cat === 'tree' ? 34 : Math.max(18, (def.w || 16) / 2 + 10);
      const hh = def.cat === 'tree' ? 84 : def.cat === 'lamp' ? 48 : Math.max(28, (def.h || 16) + 16);
      if (Math.abs(wx - it.x) <= Math.max(hw, maxd * 0.65) && wy <= it.y + 8 && wy >= it.y - hh) return it;
    }
    let best = null, bd = maxd;
    for (const it of list) {
      const d = Math.hypot(wx - it.x, wy - (it.y - 6));
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  }
  removeOutdoorNear(wx, wy, maxd = 26) {
    const hitItem = this.findOutdoorAt(wx, wy, maxd);
    if (!hitItem) return say('Không có đồ bạn đặt ở ô này!', 1500);
    if (!this._removingOutUids) this._removingOutUids = new Set();
    if (this._removingOutUids.has(hitItem.uid)) return;
    this._removingOutUids.add(hitItem.uid);
    const dx = hitItem.x - this.me.x, dy = hitItem.y - this.me.y;
    if (Math.abs(dx) > Math.abs(dy)) this.me.dir = dx < 0 ? 'left' : 'right';
    else this.me.dir = dy < 0 ? 'up' : 'down';
    this.me.hoeT = this.me.hoeDur;
    SFX.play('hoe');
    const def = OUTDOOR_MAP[hitItem.id];
    const finishRemove = () => {
      this._removingOutUids.delete(hitItem.uid);
      OutdoorDecor.removePlaced(hitItem.uid);
      this.renderOutdoorDecor();
      this.burst(hitItem.x, hitItem.y - 6, 2);
      if (!OutdoorDecor.placed().length) {
        say(`Đã thu hồi ${def ? def.name : 'vật trang trí'}! Không còn món nào đặt ngoài map.`, 2600);
        this.cancelOutdoorDecor();
      } else {
        say(`Đã thu hồi ${def ? def.name : 'vật trang trí'} về kho!`, 2000);
      }
    };
    this.time.delayedCall(220, finishRemove);
  }
  buildFenceMap() {
    const map = new Map();
    for (const it of OutdoorDecor.placed()) {
      const def = OUTDOOR_MAP[it.id];
      if (!def || (!def.autoFence && !def.fenceGroup)) continue;
      const tx = Math.floor(it.x / 16);
      const ty = Math.floor((it.y - 4) / 16);
      map.set(`${tx},${ty}`, def.autoFence || def.fenceGroup);
    }
    return map;
  }
  fenceMaskAt(map, tx, ty) {
    let m = 0;
    if (map.has(`${tx},${ty - 1}`)) m |= 1; // N
    if (map.has(`${tx + 1},${ty}`)) m |= 2; // E
    if (map.has(`${tx},${ty + 1}`)) m |= 4; // S
    if (map.has(`${tx - 1},${ty}`)) m |= 8; // W
    return m;
  }
  renderOutdoorDecor() {
    for (const s of this.outdoorSprites || []) s.destroy();
    for (const g of this.outdoorGlows || []) g.destroy();
    this.outdoorSprites = [];
    this.outdoorGlows = [];
    this.outdoorSolids = [];
    const curAlpha = this._lastGlowAlpha >= 0 ? this._lastGlowAlpha : 0;
    const fenceMap = this.buildFenceMap();
    for (const it of OutdoorDecor.placed()) {
      const def = OUTDOOR_MAP[it.id];
      if (!def) continue;
      let texKeyName = def.tex;
      let drawX = Math.round(it.x);
      let drawY = Math.round(it.y);
      let drawScale = def.scale || 1;
      let flipX = !!it.flip;
      if (def.autoFence) {
        const tx = Math.floor(it.x / 16);
        const ty = Math.floor((it.y - 4) / 16);
        const mask = this.fenceMaskAt(fenceMap, tx, ty);
        const autoTex = `ff_at_${def.autoFence}_${mask}`;
        if (this.textures.exists(autoTex)) texKeyName = autoTex;
        drawX = tx * 16 + 8;
        drawY = ty * 16 + 16;
        drawScale = 1;
        flipX = false;
      }
      if (!this.textures.exists(texKeyName)) continue;
      const im = this.add.image(drawX, drawY, texKeyName)
        .setOrigin(0.5, 1)
        .setScale(drawScale)
        .setFlipX(flipX)
        .setDepth(def.walkable ? drawY - 1200 : drawY);
      this.outdoorSprites.push(im);
      if (!def.walkable) {
        this.outdoorSolids.push({ x: Math.round(drawX - def.w / 2), y: Math.round(drawY - def.h), w: def.w, h: def.h });
      }
      if (def.glow && this.glowKeys) {
        const gm = this.add.image(drawX, Math.round(drawY + def.glow.dy), this.glowKeys[def.glow.c || 0])
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(9.1e5)
          .setAlpha(curAlpha)
          .setDisplaySize(def.glow.r * 2, def.glow.r * 2);
        this.outdoorGlows.push(gm);
      }
    }
    this.rebuildWorldSolids();
  }
  startPlacingOutdoor(id) {
    this.cancelOutdoorDecor();
    const def = OUTDOOR_MAP[id];
    const rem = OutdoorDecor.availableCount(id);
    if (!def || rem <= 0) return say('Bạn chưa có món này trong kho ngoài trời!');
    if (!this.textures.exists(def.tex)) return say('Không tìm thấy hình ảnh cho món này!');
    this.placingOutId = id;
    this.placingOutFlip = false;
    this.removingOut = false;
    this._decorUseMouse = false;
    const { tx, ty } = this.decorTargetTile();
    this.ghostOut = this.add.image(tx * 16 + 8, ty * 16 + 16, def.tex)
      .setOrigin(0.5, 1)
      .setScale(def.scale || 1)
      .setFlipX(this.placingOutFlip)
      .setAlpha(0.78)
      .setDepth(1e5);
    if (this.decorCursor) this.decorCursor.setVisible(true);
    try { document.body.classList.add('mode-place'); document.body.classList.remove('mode-remove'); } catch {}
    setDecorBar(`Đang đặt: ${def.name} (còn ${rem}) • Hướng: Phải • R xoay • Chuột phải thu hồi`, () => this.cancelOutdoorDecor(), [{ label: 'Xoay (R)', onClick: () => this.rotateOutdoorDecor() }, { label: 'Thu hồi', onClick: () => this.startRemoveOutdoor() }]);
  }
  rotateOutdoorDecor() {
    if (!this.placingOutId) return false;
    this.placingOutFlip = !this.placingOutFlip;
    if (this.ghostOut) this.ghostOut.setFlipX(this.placingOutFlip);
    const def = OUTDOOR_MAP[this.placingOutId];
    const rem = OutdoorDecor.availableCount(this.placingOutId);
    if (def) {
      setDecorBar(
        `Đang đặt: ${def.name} (còn ${rem}) • Hướng: ${this.placingOutFlip ? 'Trái' : 'Phải'} • R xoay • Chuột phải thu hồi`,
        () => this.cancelOutdoorDecor(),
        [{ label: 'Xoay (R)', onClick: () => this.rotateOutdoorDecor() }, { label: 'Thu hồi', onClick: () => this.startRemoveOutdoor() }]
      );
    }
    SFX.play('click');
    return true;
  }
  startRemoveOutdoor() {
    this.cancelOutdoorDecor();
    if (!OutdoorDecor.placed().length) return say('Ngoài map chưa có cây/đèn nào do bạn đặt để thu hồi!');
    this.removingOut = true;
    this.placingOutId = null;
    this._decorUseMouse = false;
    if (this.decorCursor) this.decorCursor.setVisible(true);
    try { document.body.classList.add('mode-remove'); document.body.classList.remove('mode-place'); } catch {}
    setDecorBar('Lại gần & bấm E (hoặc click) để thu hồi • Esc xong', () => this.cancelOutdoorDecor());
  }
  cancelOutdoorDecor() {
    const active = !!(this.placingOutId || this.removingOut);
    if (this.ghostOut) { this.ghostOut.destroy(); this.ghostOut = null; }
    if (this.decorCursor) this.decorCursor.setVisible(false);
    this.placingOutId = null;
    this.placingOutFlip = false;
    this.removingOut = false;
    this._decorUseMouse = false;
    this._decorMouseTile = null;
    try { document.body.classList.remove('mode-place', 'mode-remove'); } catch {}
    setDecorBar('');
    return active;
  }
  nearClearableProp() {
    if (!this.clearableProps || !this.clearableProps.length || this._chopping) return null;
    let best = null, bd = 1e9;
    const fx = this.me.dir === 'left' ? -8 : this.me.dir === 'right' ? 8 : 0;
    const fy = this.me.dir === 'up' ? -8 : this.me.dir === 'down' ? 8 : 0;
    for (const cp of this.clearableProps) {
      const meta = CLEAR_META[cp.kind];
      if (!meta) continue;
      const d = Math.hypot(cp.x - (this.me.x + fx), (cp.y - 6) - (this.me.y + fy));
      if (d <= meta.dist && d < bd) { bd = d; best = { ...cp, label: meta.label }; }
    }
    return best;
  }
  chopProp(cp) {
    if (this._chopping || !cp || !cp.sprite || !cp.sprite.active) return;
    const meta = CLEAR_META[cp.kind];
    if (!meta) return;
    this._chopping = true;
    const dx = cp.x - this.me.x, dy = cp.y - this.me.y;
    if (Math.abs(dx) > Math.abs(dy)) this.me.dir = dx < 0 ? 'left' : 'right';
    else this.me.dir = dy < 0 ? 'up' : 'down';
    this.me.hoeT = this.me.hoeDur;
    this.me.tool = ['tree', 'stump', 'log'].includes(cp.kind) ? 'chop' : 'hoe';
    SFX.play(meta.sfx || 'hoe');
    const ox = cp.sprite.x;
    const isTree = cp.kind === 'tree';
    const fallDir = this.me.x <= cp.x ? 1 : -1;
    // Rung thân cây lúc vung rìu
    this.tweens.add({
      targets: cp.sprite,
      x: ox + 3 * fallDir,
      duration: 45,
      yoyo: true,
      repeat: 3,
      onComplete: () => { if (cp.sprite && cp.sprite.active) cp.sprite.x = ox; },
    });
    const finishClear = () => {
      this._clearedPropIds.add(cp.id);
      ClearedProps.save(this._clearedPropIds);
      if (cp.solid) this._clearedSolids.add(cp.solid);
      this.clearableProps = this.clearableProps.filter(item => item.id !== cp.id);
      this.rebuildWorldSolids();
      if (meta.reward > 0) Economy.earn(meta.reward);
      this._chopping = false;
      say(`${meta.done}${meta.reward > 0 ? ` (+${meta.reward} Xu)` : ''}`, 2200);
    };
    const burstBits = (bx, by, count, cols, spreadX = 28, rise = 16) => {
      for (let i = 0; i < count; i++) {
        const px = bx + (Math.random() - 0.5) * 18;
        const py = by - 6 - Math.random() * 14;
        const col = cols[i % cols.length];
        const sz = Math.random() < 0.5 ? 2 : 3;
        const bit = this.add.rectangle(px, py, sz, sz, col, 1).setDepth(cp.y + 40);
        this.tweens.add({
          targets: bit,
          x: px + (Math.random() - 0.5) * spreadX,
          y: py - Math.random() * rise + 20,
          alpha: 0,
          rotation: (Math.random() - 0.5) * 3,
          duration: 420 + Math.random() * 240,
          ease: 'Quad.out',
          onComplete: () => bit.destroy(),
        });
      }
    };
    this.time.delayedCall(220, () => {
      const cols = meta.cols || [0x8a5a35, 0x4ea84f];
      if (!isTree) {
        burstBits(cp.x, cp.y, 12, cols);
        if (cp.sprite && cp.sprite.active) {
          this.tweens.add({
            targets: cp.sprite,
            alpha: 0,
            scaleX: cp.sprite.scaleX * 0.65,
            scaleY: cp.sprite.scaleY * 0.65,
            duration: 240,
            onComplete: () => cp.sprite.destroy(),
          });
        }
        finishClear();
        return;
      }
      // Vài dăm gỗ bắn ra ở gốc khi mới đốn
      burstBits(cp.x, cp.y - 4, 6, [0x9c6b3f, 0xc79a63, 0x6b4226], 22, 14);
      const sp = cp.sprite;
      if (!sp || !sp.active) { finishClear(); return; }
      const targetAngle = fallDir * 1.52; // ~87° nằm sát mặt đất
      const impactX = cp.x + fallDir * 36;
      const impactY = cp.y - 6;
      // Cây bắt đầu đổ chậm rồi tăng tốc theo trọng lực
      this.tweens.add({
        targets: sp,
        rotation: targetAngle,
        duration: 560,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          // Chạm đất: rung camera nhẹ + tung lá + bụi đất
          this.cameras.main.shake(140, 0.004);
          playFx(this, 'thud', impactX, impactY);
          burstBits(impactX, impactY, 16, cols, 48, 22);
          burstBits(impactX, impactY + 4, 8, [0xd8c9a8, 0xb8a37e, 0x998463], 36, 10);
          // Nảy nhẹ 1 nhịp rồi mờ dần biến mất
          this.tweens.add({
            targets: sp,
            rotation: fallDir * 1.43,
            duration: 65,
            yoyo: true,
            ease: 'Quad.out',
            onComplete: () => {
              this.tweens.add({
                targets: sp,
                alpha: 0,
                duration: 260,
                ease: 'Linear',
                onComplete: () => sp.destroy(),
              });
            },
          });
          finishClear();
        },
      });
    });
  }
  arrive(first) {
    UI.act = k => this.act(k);
    this.syncSceneUI('Trại Chẻo');
    UI.openDogShop = () => this.openAdopt();
    UI.toggleCapyStack = () => this.toggleCapyStack();
    UI.cancelDecor = () => this.cancelOutdoorDecor();
    UI.rotateDecor = () => this.rotateOutdoorDecor();
    setCapyStackBtn(this.hasFiveCapys(), !!this.capyStackOn);
    this.syncDogs();
    this.renderOutdoorDecor();
    const c = this.cameras.main; c.setZoom(zoomFor()); this.fitTint();
    if (!first && G.from === 'flight') {
      G.from = null;
      this.me.x = 1142; this.me.y = 350; this.me.dir = 'down'; this.doorLock = .8;
      if (this.hakuNpc) { this.hakuNpc.a.im.setAlpha(1); this.hakuNpc.a.sh.setAlpha(1); }
      if (this.hakuStand) {
        this.hakuStand.x = this.hakuStand.baseX; this.hakuStand.y = this.hakuStand.baseY;
        this.hakuStand.im.setTexture('animal_haku_stand').setPosition(this.hakuStand.baseX, this.hakuStand.baseY).setScale(1).setRotation(0).setAlpha(0).setDepth(344);
        this.hakuStand.sh.setPosition(this.hakuStand.baseX, this.hakuStand.baseY - 2).setAlpha(0).setDisplaySize(86, 16);
      }
      if (this.hakuFx) this.hakuFx.clear();
      this.hakuSeq = null;
      say('Haku đã đưa bạn quay về Trại Chẻo! Lúc nào muốn bay tiếp cứ gặp Haku nhé.', 3600);
    }
    else if (!first && G.from === 'rail' && G.railTo) { const t = G.railTo; G.from = null; this.me.x = t.x; this.me.y = t.y; this.me.dir = 'down'; this.doorLock = .8; say(`Tàu đã đến ${t.name}. Hẹn gặp lại!`, 3200); }
    else if (!first) { const d = G.from === 'cafe' ? Assets.world.cafeDoor : G.from === 'shop' ? (Assets.world.shopDoors.find(x => x.id === G.shop) || Assets.world.door) : Assets.world.door; G.from = null; this.me.x = d.x; this.me.y = d.base + 16; this.me.dir = 'down'; this.doorLock = .8; }
    this.cam(true);
    if (G.placeOutdoorId) {
      const pid = G.placeOutdoorId; G.placeOutdoorId = null;
      this.startPlacingOutdoor(pid);
    } else if (G.removeOutdoorMode) {
      G.removeOutdoorMode = false;
      this.startRemoveOutdoor();
    } else if (first) {
      say('Chào mừng đến trại Chẻo! Bạn có 1 bé Chẻo, kiếm 400 Xu để nhận nuôi thêm nhé', 4600);
    }
  }
  nearWell() { return Assets.world.well && Math.hypot(this.me.x - Assets.world.well.x, this.me.y - Assets.world.well.y) < 30; }
  nearSilo() { return Assets.world.silo && Math.hypot(this.me.x - Assets.world.silo.x, this.me.y - Assets.world.silo.y) < 36; }
  nearLivestockShop() { return Assets.world.livestockShop && Math.hypot(this.me.x - Assets.world.livestockShop.x, this.me.y - Assets.world.livestockShop.y) < 48; }
  spawnLivestock(kind, name, isNew = false) {
    const t = LIVESTOCK_TYPES.find(x => x.kind === kind);
    const pb = this.penBounds && this.penBounds[kind];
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
  }
  nearCapyPen() {
    const pb = this.penBounds && this.penBounds.capy;
    if (!pb) return false;
    return this.me.x >= pb.x0 - 20 && this.me.x <= pb.x1 + 20 && this.me.y >= pb.y0 - 44 && this.me.y <= pb.y1 + 30;
  }
  hasFiveCapys() {
    return (this.livestock || []).filter(a => a.kind === 'capy').length >= 5;
  }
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
  }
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
      playFx(this, 'confetti', this.capyStackX, this.capyStackY);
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
  }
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
  }
  openLivestockShop() {
    const totalOf = k => (this.livestock || []).filter(a => a.kind === k).length;
    openLivestockShopUI(totalOf, res => {
      SFX.play('coin');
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
  }
  nearTrough() {
    const list = Assets.world.troughs || (Assets.world.trough ? [Assets.world.trough] : []);
    let best = null, bd = 30;
    for (const tr of list) {
      if (tr.kind === 'capy' && !(this.livestock || []).some(a => a.kind === 'capy' && a.paradeIdx === undefined)) continue;
      const dd = Math.hypot(this.me.x - tr.x, this.me.y - tr.y);
      if (dd < bd) { bd = dd; best = tr; }
    }
    return best;
  }
  nearAnimal() {
    let best = null, bd = 28;
    for (const a of this.livestock || []) {
      if (a.paradeIdx !== undefined) continue;
      const d = Math.hypot(a.x - this.me.x, a.y - this.me.y);
      if (d < bd) { bd = d; best = a; }
    }
    return best;
  }
  playWaterSplash(x, y) {
    for (let k = 0; k < 7; k++) {
      const dx = (Math.random() - 0.5) * 14, dy = -Math.random() * 5;
      const d = this.add.rectangle(x + dx, y - 2, 2, 2, k % 2 ? 0x5fb8f5 : 0xcceeff).setDepth(y + 10);
      this.tweens.add({ targets: d, x: x + dx * 1.6, y: y - 9 + dy, alpha: 0, duration: 300, onComplete: () => d.destroy() });
    }
  }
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
  }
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
      const reward = trough ? (trough.kind === 'cow' ? 28 : trough.kind === 'capy' ? 26 : trough.kind === 'pig' ? 24 : 20) : 25;
      Economy.earn(reward);
      const lbl = trough ? trough.name : 'cả chuồng';
      say(`Đã đổ thóc vào máng ${lbl}! (-1 Thóc, còn ${rem}) (+${reward} Xu)`, 3200);
    }
  }
  updateLivestock(dt) {
    const parade = (this.livestock || [])
      .filter(a => a.paradeIdx !== undefined)
      .sort((x, y) => x.paradeIdx - y.paradeIdx);
    if (this.capyStackOn && parade.length >= 5) {
      if (this.capyStackX === undefined) { this.capyStackX = this.me.x - 20; this.capyStackY = this.me.y + 2; }
      const sdx = this.me.x - this.capyStackX, sdy = this.me.y - this.capyStackY;
      const sd = Math.hypot(sdx, sdy);
      let sMoving = false;
      if (sd > 22) {
        const sSpd = Math.min(84, 30 + (sd - 22) * 2.4);
        const sStep = Math.min(sd - 22, sSpd * dt);
        this.capyStackX = clamp(this.capyStackX + (sdx / sd) * sStep, PB.x0, PB.x1);
        this.capyStackY = clamp(this.capyStackY + (sdy / sd) * sStep, PB.y0, PB.y1);
        if (Math.abs(sdx) > 0.3) this.capyStackDir = sdx < 0 ? 'left' : 'right';
        sMoving = true;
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
        const leader = a.paradeIdx === 0 ? this.me : parade[a.paradeIdx - 1];
        const spacing = a.paradeIdx === 0 ? 22 : 19;
        const dx = leader.x - a.x, dy = leader.y - a.y;
        const d = Math.hypot(dx, dy);
        let bounce = 0, frame = 0;
        if (d > spacing) {
          const spd = Math.min(82, 28 + (d - spacing) * 2.2);
          const step = Math.min(d - spacing, spd * dt);
          a.x = clamp(a.x + (dx / d) * step, PB.x0, PB.x1);
          a.y = clamp(a.y + (dy / d) * step, PB.y0, PB.y1);
          if (Math.abs(dx) > 0.3) a.dir = dx < 0 ? 'left' : 'right';
          a.ft += dt * 8.2;
          frame = Math.floor(a.ft) % 4;
          bounce = (frame === 1 || frame === 3) ? -2 : 0;
        } else {
          frame = 0;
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
  }
  nearKennel() {
    const p = this.me;
    return Math.abs(p.x - 488) < 34 && p.y > 808 && p.y < 856;
  }
  nearBench() {
    const list = Assets.world.benches || [];
    let best = null, bd = 26;
    for (const b of list) {
      const d = Math.hypot(this.me.x - b.x, this.me.y - b.y);
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }
  sitBench(b) {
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
  }
  standUpBench() {
    const b = this.sittingBench;
    if (!b) return;
    this.sittingBench = null;
    this.me.sitting = false;
    if (!hit(Assets.world.solids, b.x, b.y + 10, 4, 5)) {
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
  }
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
  }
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
        this.burst(sq.x, sq.y - 6, 2);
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
            this.burst(this.me.x, this.me.y - 8, 8);
            this.burst(sq.x, sq.y - 8, 6);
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
  }
  nearVisitor() {
    let best = null, bd = 26;
    for (const v of this.visitors || []) {
      const d = Math.hypot(v.x - this.me.x, v.y - this.me.y);
      if (d < bd) { bd = d; best = v; }
    }
    return best;
  }
  near() {
    const p = this.me, d = Assets.world.door, c = Assets.world.cafeDoor, f = Assets.world.furnDoor, b = Assets.world.board;
    if (Math.abs(p.x - d.x) < 14 && p.y > d.base && p.y < d.base + 14) return 'door';
    if (Math.abs(p.x - c.x) < 14 && p.y > c.base && p.y < c.base + 14) return 'cafe';
    if (f && Math.abs(p.x - f.x) < 14 && p.y > f.base && p.y < f.base + 14) return 'furn';
    for (const sd of Assets.world.shopDoors) if (Math.abs(p.x - sd.x) < 14 && p.y > sd.base && p.y < sd.base + 14) return 'shop:' + sd.id;
    if (Math.hypot(p.x - b.x, p.y - b.y) < 30) return 'board';
    if (this.nearKennel()) return 'kennel';
    return null;
  }
  nearStation() { for (const st of Assets.world.stations) if (Math.abs(this.me.x - st.x) < 62 && this.me.y > RAIL_Y - 28 && this.me.y < RAIL_Y - 6) return st; return null; }
  ride(st) {
    openMenu([...Assets.world.stations.filter(o => o !== st).map(o => ({ ...o, reply: '' })), ...RAIL_DESTS], it => {
      this.doorLock = 2;
      if (it.scene) return rideTransition(st.name, it.label, () => this.scene.switch(it.scene));
      rideTransition(st.name, it.name, () => {
        this.me.x = it.x; this.me.y = it.y; this.me.dir = 'down'; this.cam(true);
        say(`Tàu đã đến ${it.name}. Hẹn gặp lại!`, 3200);
      });
    }, 'Đi tàu từ ' + st.name, 'Lên tàu');
  }
  updateTrain(dt) {
    const t = this.train, stops = t.stops;
    if (t.wait > 0) t.wait -= dt;
    else {
      const goal = t.next < stops.length ? stops[t.next] : W + t.w + 40;
      const d = goal - t.x, v = Math.min(130, d * 1.4 + 10);
      t.x += Math.min(d, v * dt);
      if (d < 1) { if (t.next < stops.length) { t.wait = 6; t.next++; } else { t.x = -t.w; t.next = 0; t.wait = 14; } }
    }
    t.im.setX(Math.round(t.x));
  }
  nearest(maxd) { return findNearest(this.dogs, this.me.x, this.me.y, maxd); }
  // bé hạt giống đầu tiên để người chơi gieo thử, chỉ tặng một lần
  grantStarterSeeds() {
    if (Garden.data.starter) return;
    for (const [k, n] of [['rice', 6], ['corn', 4], ['tulip', 3], ['sunflower', 3], ['daisy', 3]]) Economy.addItem('seed_' + k, n);
    Garden.data.starter = 1; Garden.save();
  }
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
  }
  farmTarget() {
    const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[this.me.dir];
    const tx = Math.floor((this.me.x + v[0] * 12) / 16), ty = Math.floor((this.me.y - 2 + v[1] * 12) / 16);
    const stage = Garden.stageAt(tx, ty), tilled = Garden.isTilled(tx, ty);
    if (!tilled) {
      if (!Assets.world.canTill(tx, ty) || this.nearest(30) || this.hasOutdoorAtTile(tx, ty)) return null;
      return { tx, ty, state: 'hoe', label: 'Cuốc đất (E)' };
    }
    if (stage < 0) return { tx, ty, state: 'seed', label: 'Gieo hạt (E) • Chuột phải vun lại' };
    if (!Garden.get(tx, ty).watered) return { tx, ty, state: 'water', label: `Tưới nước (E) [${Garden.waterLeft()}/${Garden.data.maxWater}]` };
    if (stage === 2) return { tx, ty, state: 'harvest', label: 'Thu hoạch (E)' };
    return { tx, ty, state: 'grow', label: `Đang lớn (${Garden.leftAt(tx, ty)}s)` };
  }
  playHoeAnim(x, y) { this.playWaterSplash(x, y); }
  nearPond() { return Assets.world.waterNear(this.me.x, this.me.y, 22); }
  farmAct(ft) {
    const { tx, ty } = ft, cx = tx * 16 + 8, cy = ty * 16 + 12;
    if (ft.state === 'hoe') {
      this.me.hoeT = this.me.hoeDur; this._pendingTill = { t: this.me.hoeDur * .6, tx, ty };
      return;
    }
    if (ft.state === 'seed') {
      const owned = SEEDS.filter(sd => Economy.count('seed_' + sd.kind) > 0).map(sd => ({ ...sd, name: `${sd.name} (còn ${Economy.count('seed_' + sd.kind)})` }));
      owned.push({ kind: '__untill__', name: 'Vun đất lại (trả về cỏ)', desc: 'Lấp ô đất trống này về nền cỏ bình thường', idx: 12 });
      return openSeedMenu(owned, sd => {
        if (sd.kind === '__untill__') {
          if (Garden.untill(tx, ty)) {
            SFX.play('plant');
            this.playHoeAnim(cx, cy);
            this.refreshFarm();
            say('Đã vun đất lại về nền cỏ!', 2000);
          }
          return;
        }
        if (!Economy.useItem('seed_' + sd.kind)) return;
        Garden.plant(tx, ty, sd.kind); SFX.play('plant'); this.refreshFarm();
        say(`Đã gieo hạt. Đổi sang ${Tool.name('can')} rồi bấm E để tưới nhé!`, 2600);
      }, owned.length === 1 ? 'Hết hạt giống — chọn để vun lại' : 'Chọn hạt giống hoặc vun đất');
    }
    if (ft.state === 'water') {
      const res = Garden.waterAt(tx, ty);
      if (!res.ok && res.reason === 'empty') return say('Bình tưới hết nước! Ra giếng hoặc đứng cạnh ao, giữ Bình tưới rồi bấm E để múc nước.', 3000);
      if (res.ok) { SFX.play('plant'); this.playWaterSplash(cx, cy); this.refreshFarm(); return say(`Đã tưới nước! Bình còn ${res.water}/${Garden.data.maxWater}.`, 2200); }
    }
    if (ft.state === 'harvest') {
      const kind = Garden.harvestAt(tx, ty); SFX.play('harvest');
      playFx(this, 'harvest', cx, cy - 8);
      const def = SEEDS.find(sd => sd.kind === kind);
      Quests.progress('harvest', 1); this.refreshFarm();
      if (def && def.grain) {
        const total = Garden.addGrain(def.grain);
        if (kind === 'corn') Economy.earn(10);
        return say(`Thu hoạch ${def.name}: +${def.grain} Thóc vào kho (Tổng: ${total} Thóc)!`, 3200);
      }
      const cropId = 'crop_' + kind;
      if (def && def.cropSheet && ITEMS[cropId]) {
        const sell = ITEMS[cropId].sell;
        Economy.addItem(cropId, 1);
        return say(`Thu hoạch ${def.name}: +1 ${def.name} vào Túi đồ (bán được ${sell} Xu)!`, 3200);
      }
      Economy.addItem('flower', 1); Economy.earn(15);
      return say('Hái được hoa tươi (+15 Xu & cất vào Túi đồ)!', 2800);
    }
    say(`Cây đã tưới nước, còn ${Garden.leftAt(tx, ty)} giây nữa là thu hoạch!`);
  }
  // vẽ đất và cây theo từng ô đã cuốc; hình tạo khi cần và tái dùng
  refreshFarm() {
    const seen = new Set();
    for (const { tx, ty, t } of Garden.entries()) {
      const key = tx + ',' + ty; seen.add(key);
      let a = this.farmA.get(key);
      if (!a) {
        a = { soil: this.add.image(tx * 16, ty * 16, 'shadow').setOrigin(0), plant: this.add.image(tx * 16 + 8, ty * 16 + 15, 'shadow').setOrigin(.5, 1).setVisible(false), drop: this.add.image(tx * 16 + 8, ty * 16 - 2, texKey(this, dropIcon())).setOrigin(.5, 1).setVisible(false), sk: '', pk: '' };
        this.farmA.set(key, a);
      }
      const mask = (Garden.isTilled(tx, ty - 1) ? 1 : 0) | (Garden.isTilled(tx + 1, ty) ? 2 : 0) | (Garden.isTilled(tx, ty + 1) ? 4 : 0) | (Garden.isTilled(tx - 1, ty) ? 8 : 0);
      const sk = mask + (t.watered ? 'w' : 'd');
      if (a.sk !== sk) { a.sk = sk; a.soil.setTexture(texKey(this, soilTile(mask, !!t.watered))); }
      a.soil.setDepth(ty * 16 - 2e3 + tx * .001);
      const st = Garden.stageAt(tx, ty);
      if (st < 0) { a.plant.setVisible(false); a.drop.setVisible(false); continue; }
      const pk = t.kind + st;
      if (a.pk !== pk) { a.pk = pk; a.plant.setTexture(texKey(this, plantCanvas(t.kind, st))); }
      a.plant.setVisible(true).setDepth(ty * 16 + 15);
      if (!t.watered) a.drop.setVisible(true).setY(ty * 16 - 1 + Math.sin(G.t * 5 + tx) * 1.5).setDepth(9e4); else a.drop.setVisible(false);
    }
    for (const [key, a] of this.farmA) {
      if (seen.has(key)) continue;
      a.soil.destroy(); a.plant.destroy(); a.drop.destroy();
      this.farmA.delete(key);
    }
  }
  updateDisplayDogs(dt) {
    const YB = { x0: 452, x1: 528, y0: 770, y1: 818 };
    for (const d of this.displayDogs) {
      d.happy = Math.max(0, d.happy - dt);
      if (d.pose === 'walk') {
        if (moveDog(d, dt, d.speed, Assets.world.solids, YB, Assets.worldNav)) {
          d.pose = 'sit';
          d.timer = 1.2 + Math.random() * 2.8;
        }
      } else {
        d.timer -= dt; d.f = 0;
        if (d.timer <= 0) {
          d.gx = YB.x0 + Math.random() * (YB.x1 - YB.x0);
          d.gy = YB.y0 + Math.random() * (YB.y1 - YB.y0);
          d.pose = 'walk';
        }
      }
    }
  }
  updateVisitors(dt) {
    const frame = Math.floor(G.t * 2.2) % 2;
    for (const v of this.visitors) {
      v.hop = Math.max(0, v.hop - dt);
      v.timer -= dt;
      const dist = Math.hypot(v.x - this.me.x, v.y - this.me.y);
      let dy = 0, showIcon = false, iconKind = v.action;
      if (v.roam) {
        if (v.moving) {
          // Chậm lại / quay mặt chào nhẹ khi người chơi đến gần
          const greetPause = dist < 38;
          if (greetPause) {
            v.flip = this.me.x < v.x;
            v.lookDir = Math.abs(this.me.x - v.x) > Math.abs(this.me.y - v.y) ? 'side' : (this.me.y < v.y ? 'up' : 'down');
            if (v.action === 'wave') dy = -Math.abs(Math.sin(G.t * 7.5 + v.phase)) * 1.1;
          } else {
            const arrived = moveDog(v, dt, v.curSpeed || v.speed || 18, Assets.world.solids, OB, Assets.worldNav);
            // Tách nhẹ khỏi NPC khác để không đi chồng lên nhau
            for (const o of this.visitors) {
              if (o === v || !o.roam) continue;
              const dxo = v.x - o.x, dyo = v.y - o.y;
              const d2 = dxo * dxo + dyo * dyo;
              if (d2 > 0.5 && d2 < 289) {
                const d = Math.sqrt(d2);
                const push = ((17 - d) / 17) * 14 * dt;
                const nx = v.x + (dxo / d) * push, ny = v.y + (dyo / d) * push;
                if (!hit(Assets.world.solids, nx, ny, 4, 4)) { v.x = nx; v.y = ny; }
              }
            }
            const moved = Math.hypot(v.x - v.lastX, v.y - v.lastY);
            v.stuckT = moved < 6 * dt ? (v.stuckT || 0) + dt : 0;
            v.lastX = v.x; v.lastY = v.y;
            if (arrived || v.stuckT > 1.1) {
              v.moving = false;
              v.stuckT = 0;
              v.f = 0;
              v.actOn = Math.random() < 0.65;
              v.timer = 1.4 + Math.random() * 4.2;
              v.lookT = 1.0 + Math.random() * 2.2;
              v.lookDir = Math.random() < 0.65 ? 'down' : (Math.random() < 0.5 ? 'side' : 'up');
            } else {
              v.flip = v.dir === 'left';
              v.lookDir = (v.dir === 'left' || v.dir === 'right') ? 'side' : v.dir;
              dy = -Math.abs(Math.sin(G.t * 7.8 + v.phase)) * 1.25;
            }
          }
          showIcon = dist < 44;
        } else {
          // Thỉnh thoảng quay đầu nhìn quanh tự nhiên khi đứng nghỉ
          v.lookT = (v.lookT || 1.5) - dt;
          if (v.lookT <= 0 && dist >= 44) {
            v.lookT = 1.4 + Math.random() * 2.6;
            const r = Math.random();
            if (r < 0.45) v.lookDir = 'down';
            else if (r < 0.85) { v.lookDir = 'side'; v.flip = Math.random() < 0.5; }
            else v.lookDir = 'up';
          }
          if (v.timer <= 0) {
            let ok = false;
            const z = v.roamZone || { x0: 480, x1: 1800, y0: 280, y1: 760 };
            for (let k = 0; k < 20; k++) {
              const wide = Math.random() < 0.28;
              const a = Math.random() * Math.PI * 2;
              const r = 65 + Math.random() * 190;
              const tx = wide ? (z.x0 + Math.random() * (z.x1 - z.x0)) : clamp(v.x + Math.cos(a) * r, z.x0, z.x1);
              const ty = wide ? (z.y0 + Math.random() * (z.y1 - z.y0)) : clamp(v.y + Math.sin(a) * r * 0.72, z.y0, z.y1);
              if (!hit(Assets.world.solids, tx, ty, 5, 5)) {
                v.gx = tx; v.gy = ty;
                v.curSpeed = (v.speed || 18) * (0.85 + Math.random() * 0.30);
                v.moving = true; v.actOn = false; v.stuckT = 0;
                ok = true; break;
              }
            }
            if (!ok) v.timer = 0.8 + Math.random() * 1.4;
          }
          showIcon = v.actOn || dist < 44;
          if (dist < 44) {
            v.flip = this.me.x < v.x;
            v.lookDir = Math.abs(this.me.x - v.x) > Math.abs(this.me.y - v.y) ? 'side' : (this.me.y < v.y ? 'up' : 'down');
            if (v.action === 'wave') dy = -Math.abs(Math.sin(G.t * 7.5 + v.phase)) * 1.1;
          } else if (v.action === 'music' && v.actOn) dy = Math.sin(G.t * 4 + v.phase) < 0 ? -1 : 0;
        }
        if (v.hop > 0) dy -= Math.sin((v.hop / .35) * Math.PI) * 3;
        const movingNow = v.moving && dist >= 38;
        const dKey = movingNow ? v.lookDir : (v.lookDir === 'up' ? 'up' : v.lookDir === 'side' ? 'side' : 'idle');
        const vFrame = movingNow ? v.f : (Math.floor(G.t * 1.5 + v.phase) % 2);
        const spr = v.outfit ? girl(dKey === 'idle' ? 'down' : dKey, movingNow ? v.f : 0, v.outfit) : guestSprite(v.sprite, vFrame, movingNow, dKey);
        v.a.set(spr, v.x, v.y + dy, spr.width / 2, spr.height - 2, v.flip, 12);
      } else {
        if (v.timer <= 0) { v.actOn = !v.actOn; v.timer = v.actOn ? 2.6 + Math.random() * 2.2 : 1.4 + Math.random() * 2.0; }
        // Tuần tra đi dạo nhẹ quanh khu vực (đặc biệt khu chuồng Chẻo & Khu Chợ)
        let walking = false;
        if (v.patrol || v.patrolY) {
          v.pTimer -= dt;
          if (!v.pMoving && v.pTimer <= 0) {
            const tx = v.homeX + (v.patrol ? (Math.random() * 2 - 1) * v.patrol : 0);
            const ty = v.homeY + (v.patrolY ? (Math.random() * 2 - 1) * v.patrolY : (v.patrol ? (Math.random() * 2 - 1) * 8 : 0));
            if (!hit(Assets.world.solids, tx, ty, 5, 5)) { v.gx = tx; v.gy = ty; v.pMoving = true; }
            v.pTimer = 2.0 + Math.random() * 2.8;
          }
          if (v.pMoving) {
            const pdx = v.gx - v.x, pdy = v.gy - v.y, pd = Math.hypot(pdx, pdy);
            if (pd < 1.5) {
              v.pMoving = false;
              v.pTimer = 1.6 + Math.random() * 2.6;
            } else {
              const spd = 16;
              const step = Math.min(pd, spd * dt);
              const nx = v.x + (pdx / pd) * step, ny = v.y + (pdy / pd) * step;
              if (!hit(Assets.world.solids, nx, ny, 4, 4)) { v.x = nx; v.y = ny; walking = true; }
              else { v.pMoving = false; v.pTimer = 1.0; }
              if (Math.abs(pdx) > 0.3) v.flip = pdx < 0;
            }
          }
        }
        // Chào mừng vui vẻ khi người chơi đến gần
        if (dist < 48) {
          if (!v.greeted) { v.greeted = true; v.hop = 0.32; }
          v.flip = this.me.x < v.x;
        } else {
          if (dist > 64) v.greeted = false;
          if (!walking && v.name === 'Cô Camille') v.flip = true;
          else if (!walking && Math.sin(G.t * 0.55 + v.phase) > 0.92) v.flip = !v.flip;
        }
        showIcon = v.actOn || dist < 52;
        // Nhịp thở, lắc lư nhẹ và nhún chân sinh động
        let sx = CHAR_SCALE, sy = CHAR_SCALE, rot = 0;
        if (walking) {
          const w = Math.sin(G.t * 10 + v.phase);
          dy = -Math.abs(w) * 1.9;
          rot = w * 0.07;
          sx = CHAR_SCALE * (1 - Math.abs(w) * 0.04);
          sy = CHAR_SCALE * (1 + Math.abs(w) * 0.05);
        } else {
          const br = Math.sin(G.t * 3.1 + v.phase);
          sx = CHAR_SCALE * (1 - br * 0.028);
          sy = CHAR_SCALE * (1 + br * 0.036);
          rot = Math.sin(G.t * 2.0 + v.phase) * 0.035;
          if (v.action === 'wave' && (dist < 52 || v.actOn)) {
            dy = -Math.abs(Math.sin(G.t * 7.5 + v.phase)) * 1.6;
            rot = Math.sin(G.t * 7.5 + v.phase) * 0.065;
          } else if (v.action === 'music' && v.actOn) {
            dy = -Math.abs(Math.sin(G.t * 5.2 + v.phase)) * 1.8;
            rot = Math.sin(G.t * 5.2 + v.phase) * 0.06;
          } else if (v.action === 'chat' && v.actOn) {
            dy = -Math.abs(Math.sin(G.t * 4.2 + v.phase)) * 0.9;
          }
        }
        if (v.hop > 0) dy -= Math.sin((v.hop / .35) * Math.PI) * 3.8;
        if (v.tex && this.textures.exists(v.tex)) {
          if (v.a.key !== v.tex) {
            v.a.key = v.tex;
            v.a.im.setTexture(v.tex).setOrigin(0.5, 1);
          }
          v.a.im.setFlipX(v.flip).setScale(sx, sy).setRotation(rot).setPosition(Math.round(v.x), Math.round(v.y + dy)).setDepth(v.y + (v.isLivestockSeller ? 4 : 0));
          const shS = Math.max(0.7, 1 - Math.abs(dy) * 0.055);
          v.a.sh.setPosition(Math.round(v.x), Math.round(v.y) - 1).setDisplaySize(14 * CHAR_SCALE * shS, 5 * CHAR_SCALE * shS).setDepth(v.y - .5);
        } else {
          const spr = guestSprite(v.sprite, Math.floor(G.t * 1.6 + v.phase) % 2, false);
          v.a.set(spr, v.x, v.y + dy, spr.width / 2, spr.height - 2, v.flip, 12);
        }
      }
      if (showIcon && ['chat', 'music', 'wave'].includes(iconKind)) {
        const ic = cafeActIcon(iconKind, frame);
        v.ic.setTexture(texKey(this, ic)).setPosition(Math.round(v.x), Math.round(v.y - 36 + dy - Math.sin(G.t * 3 + v.phase) * 1.2)).setVisible(true);
      } else v.ic.setVisible(false);
    }
  }
  resolveDoor(n) {
    if (!n) return null;
    if (n.startsWith('shop:')) {
      const id = n.slice(5);
      const name = SHOPS[id]?.name || 'cửa hàng';
      return { kind: 'use', label: `Vào ${name} (E)`, run: () => this.goShop(id) };
    }
    const d = DOOR_ACTIONS[n];
    return d ? { kind: 'use', label: d.label, run: () => d.run(this) } : null;
  }
  resolveInteract(n = this.near(), ft = this.farmTarget(), tool = Tool.current) {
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
          this.playWaterSplash(Assets.world.well.x, Assets.world.well.y);
          SFX.play('plant');
          say(`Đã múc đầy bình tưới (${Garden.data.maxWater}/${Garden.data.maxWater} nước)!`, 2600);
        },
      },
      () => this.nearSilo() && {
        kind: 'farm', tool: 'hand',
        label: `Kho thóc (E) [${Garden.grainCount()} Thóc]`,
        run: () => this.openSilo(),
      },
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
        return an && { kind: 'farm', tool: 'hand', label: `Cho ${an.name} ăn (E) [1 Thóc]`, run: () => this.feedLivestock(an) };
      },
      () => this.resolveDoor(n),
      () => {
        const vis = this.nearVisitor();
        if (!vis) return null;
        const lbl = vis.name === 'Bác Tư' && vis.sprite === 'farmer' ? 'Thuê Bác Tư làm vườn (E)' : `Nói chuyện ${vis.name} (E)`;
        return { kind: 'use', label: lbl, run: () => this.talkNpc(vis) };
      },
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
            this.playWaterSplash(pond.x, pond.y);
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
  }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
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
    if (kind === 'pet') {
      const d = this.nearest(30);
      if (!d) {
        let disp = null, bd = 30;
        for (const x of this.displayDogs) { const dd = Math.hypot(x.x - this.me.x, x.y - this.me.y); if (dd < bd) { bd = dd; disp = x; } }
        if (disp) { disp.happy = 3; this.burst(disp.x, disp.y, 3); return say('Bé Chẻo mẫu béo tròn dễ thương quá! Muốn nuôi riêng thì mua ở cổng chuồng (400 Xu) nhé', 3200); }
        return say('Lại gần một bé rồi vuốt ve nhé');
      }
      d.happy = 3; G.pets++; Economy.earn(3); SFX.play('pet'); this.burst(d.x, d.y, 4);
      Quests.progress('pet', 1);
      if (d.pose === 'sleep') say('Chẻo #' + (d.i + 1) + ' đang ngủ, mơ thấy được vuốt ve… (+3 Xu)');
      else say(['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)'][G.pets % 4]);
      if (d.pose === 'sleep') d.rank = 0; d.timer = 3; if (d.pose === 'walk') d.pose = 'sit';
    } else if (kind === 'ball') {
      if (this.ball && this.ball.state !== 'rest') return;
      const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[this.me.dir];
      let bx = this.me.x, by = this.me.y;
      for (let s = 0; s < 80; s += 4) { if (hit(Assets.world.solids, bx + v[0] * 4, by + v[1] * 4, 2, 2)) break; bx += v[0] * 4; by += v[1] * 4; }
      this.ball = { x: bx, y: by, from: [this.me.x, this.me.y], tt: 0, state: 'fly', dog: null }; this.ballA.show(true);
      say('Bóng bay!');
    } else if (kind === 'call') {
      callAudio.currentTime = 0; callAudio.play().catch(() => { });
      say('Chẻo ơi!', 1800); G.callUntil = G.t + 16;
      let n = 0; for (const d of this.dogs) if (d.pose !== 'sleep' && Math.hypot(d.x - this.me.x, d.y - this.me.y) < 560) { d.follow = true; n++; }
      if (!n) say('Đêm rồi, các bé đang ngủ hết…'); else setTimeout(() => say(n + ' bé đang chạy đến!', 2200), 1600);
    }
  }
  goHome() { this.doorLock = 2; SFX.play('door'); fade(() => { this.scene.switch('House'); }); }
  goShop(id) { G.shop = id; this.doorLock = 2; SFX.play('door'); fade(() => { this.scene.switch('Shop'); }); }
  goCafe() { this.doorLock = 2; SFX.play('door'); fade(() => { this.scene.switch('Cafe'); }); }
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
        if (this.gardenerNpc) this.burst(this.gardenerNpc.x, this.gardenerNpc.y - 8, 4);
        say(`Đã thuê Bác Tư trông vườn! (Còn ${g.untilDay - G.day + 1} ngày)`, 3200);
      } else if (it.act === 'perm') {
        if (info.mode === 'perm') return say('Bạn đã thuê Bác Tư vĩnh viễn rồi!', 2600);
        if (!Economy.spend(800)) return say('Chưa đủ 800 Xu để thuê vĩnh viễn!', 2600);
        Garden.hireGardener('perm', G.day);
        SFX.play('confetti');
        if (this.gardenerNpc) this.burst(this.gardenerNpc.x, this.gardenerNpc.y - 8, 6);
        say('Bác Tư đã nhận làm vườn vĩnh viễn! Cứ yên tâm đi chơi nhé!', 3800);
      } else if (it.act === 'replant') {
        const on = Garden.toggleAutoReplant();
        say(`Đã ${on ? 'BẬT' : 'TẮT'} tự động gieo lại hạt cho Bác Tư!`, 2400);
      }
    }, `Thợ làm vườn — Bác Tư (${status})`, 'Chọn');
  }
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
        return { kind: 'rice', bought: true };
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
        for (let tx = 121; tx <= 128; tx++) {
          for (let ty = 37; ty <= 42; ty++) {
            if (Garden.isTilled(tx, ty) || !Assets.world.canTill(tx, ty)) continue;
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
        if (got === 'corn') Economy.earn(10);
        toast(`Bác Tư thu hoạch ${def.name} (+${def.grain} Thóc)!`);
      } else if (def && def.cropSheet && ITEMS['crop_' + got]) {
        const cropId = 'crop_' + got;
        Economy.addItem(cropId, 1);
        toast(`Bác Tư thu hoạch ${def.name} (+1 vào Túi đồ, bán ${ITEMS[cropId].sell} Xu)!`);
      } else if (got) {
        Economy.addItem('flower', 1);
        Economy.earn(15);
        toast('Bác Tư hái hoa giúp bạn (+15 Xu)!');
      }
      this.burst(task.x, task.y - 6, 2);
      const planted = takeSeed(got);
      if (planted) {
        Garden.plant(tx, ty, planted.kind);
        if (planted.bought) toast('Bác Tư tự mua hạt Lúa nước (-6 Xu) để gieo lại giúp bạn!');
      }
      this.refreshFarm();
    } else if (type === 'water' && Garden.autoWaterAt(tx, ty)) {
      this.playWaterSplash(task.x, task.y);
      this.refreshFarm();
      toast('Bác Tư đã tưới nước giúp bạn!');
    } else if (type === 'plant' && Garden.stageAt(tx, ty) < 0) {
      const planted = takeSeed(kind);
      if (planted) {
        Garden.plant(tx, ty, planted.kind);
        this.refreshFarm();
        toast(planted.bought ? 'Bác Tư tự mua hạt Lúa nước (-6 Xu) để gieo giúp bạn!' : 'Bác Tư đã gieo hạt giúp bạn!');
      }
    } else if (type === 'till' && !Garden.isTilled(tx, ty) && Assets.world.canTill(tx, ty)) {
      Garden.till(tx, ty);
      this.playHoeAnim(task.x, task.y);
      const planted = takeSeed();
      if (planted) {
        Garden.plant(tx, ty, planted.kind);
        toast(planted.bought ? 'Bác Tư cuốc đất & mua hạt Lúa nước (-6 Xu) gieo luôn!' : 'Bác Tư đã cuốc đất & gieo hạt giúp bạn!');
      } else {
        toast('Bác Tư đã cuốc đất sẵn giúp bạn!');
      }
      SFX.play('plant');
      this.refreshFarm();
    }
    this.gardenerTask = null;
  }
  talkNpc(n) {
    if (n && n.isLivestockSeller) {
      n.hop = 0.35;
      n.flip = this.me.x < n.x;
      this.burst(n.x, n.y - 8, 2);
      return this.openLivestockShop();
    }
    if (n && n.sprite === 'farmer' && !n.isLivestockSeller && n.name === 'Bác Tư') {
      n.hop = 0.35;
      n.flip = this.me.x < n.x;
      this.burst(n.x, n.y - 8, 2);
      return this.openGardenerMenu();
    }
    if (n && n.sprite === 'haku' && Array.isArray(n.script)) {
      if (this.hakuSeq) return;
      n.hop = .35;
      n.flip = this.me.x < n.x;
      n.saidAt = G.t;
      this.burst(n.x, n.y - 6, 2);
      Quests.progress('talk', 1);
      this._pendingHakuTransform = false;
      this._pendingHakuFlight = false;
      openDialogue(n.script, gaveReward => {
        if (!gaveReward) Economy.earn(5);
        if (this._pendingHakuFlight) {
          this._pendingHakuFlight = false;
          this.startHakuTransform(true);
        } else if (this._pendingHakuTransform) {
          this._pendingHakuTransform = false;
          this.startHakuTransform(false);
        }
      });
      return;
    }
    super.talkNpc(n);
  }
  spawnHakuSparkles(cx, cy, n = 10) {
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 6 + Math.random() * 18;
      this.hakuParticles.push({
        x: cx + Math.cos(ang) * rad,
        y: cy + Math.sin(ang) * rad * 0.5,
        ang,
        rad,
        vr: 16 + Math.random() * 20,
        vy: -22 - Math.random() * 26,
        va: 3.5 + Math.random() * 3,
        size: Math.random() < 0.45 ? 3 : 2,
        col: Math.random() < 0.5 ? 0xffffff : (Math.random() < 0.7 ? 0x9cebe2 : 0xd6f7f4),
        life: 0.7 + Math.random() * 0.7,
        maxLife: 1.4,
      });
    }
  }
  startHakuTransform(goFlight = false) {
    if (this.hakuSeq || !this.hakuStand) return;
    const npc = this.hakuNpc;
    const sx = npc ? npc.x : 1120;
    const sy = npc ? npc.y : 330;
    this.hakuParticles = [];
    this.hakuSeq = { t: 0, sx, sy, goFlight, switched: false, burstDone: false, flyStarted: false, returned: false, cd: 0, flyFt: 0, lastFlyFrame: -1 };
    if (npc) { npc.ic.setVisible(false); npc.hop = 0.25; }
    this.spawnHakuSparkles(sx, sy - 14, 18);
    say(goFlight ? 'Haku đang hóa rồng… Mau bám lên lưng nhé Cheehiroo!' : 'Gió sông Kohaku nổi lên… Haku đang biến hình!', 2800);
  }
  updateHakuTransform(dt) {
    const seq = this.hakuSeq;
    const npc = this.hakuNpc;
    const hs = this.hakuStand;
    const fx = this.hakuFx;
    seq.t += dt;
    seq.cd -= dt;

    // Cập nhật hạt gió/ánh sáng xoáy quanh Haku
    fx.clear();
    for (let i = this.hakuParticles.length - 1; i >= 0; i--) {
      const p = this.hakuParticles[i];
      p.life -= dt;
      if (p.life <= 0) { this.hakuParticles.splice(i, 1); continue; }
      p.ang += p.va * dt;
      p.rad += p.vr * dt * 0.35;
      p.x += Math.cos(p.ang) * p.vr * dt * 0.45;
      p.y += p.vy * dt;
      const a = Math.min(1, p.life / 0.45);
      fx.fillStyle(p.col, a);
      fx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    const t = seq.t;
    if (t < 1.0) {
      // Phase 1: Haku tụ gió và tan dần thành ánh sáng
      const k = t / 1.0;
      if (npc) {
        npc.a.im.setAlpha(Math.max(0, 1 - k));
        npc.a.sh.setAlpha(Math.max(0, 1 - k));
        npc.ic.setVisible(false);
      }
      hs.im.setAlpha(Math.max(0, 1 - k * 1.4)).setRotation(0);
      hs.sh.setAlpha(Math.max(0, 0.28 * (1 - k * 1.4)));
      if (seq.cd <= 0) { seq.cd = 0.08; this.spawnHakuSparkles(seq.sx, seq.sy - 14 - k * 12, 4); }
      fx.lineStyle(2, 0xc8f7f2, 0.7 * (1 - k * 0.3));
      fx.strokeEllipse(seq.sx, seq.sy - 10, 18 + k * 54, 8 + k * 20);
    } else if (t < 1.9) {
      // Phase 2: Rồng trắng Haku hiện hình tại vị trí đứng
      const k = (t - 1.0) / 0.9;
      if (npc) { npc.a.im.setAlpha(0); npc.a.sh.setAlpha(0); npc.ic.setVisible(false); }
      if (!seq.burstDone) {
        seq.burstDone = true;
        this.spawnHakuSparkles(seq.sx + 10, seq.sy - 16, 26);
        this.burst(seq.sx + 10, seq.sy - 20, 4);
      }
      const ease = 1 - Math.pow(1 - k, 3);
      hs.x = seq.sx + 14;
      hs.y = seq.sy + 14;
      hs.im.setPosition(hs.x, hs.y).setAlpha(ease).setScale(0.92 + 0.08 * ease).setRotation(0).setDepth(344);
      hs.sh.setPosition(hs.x, hs.y - 2).setAlpha(0.28 * ease).setDisplaySize(86 * ease, 16 * ease);
      if (seq.cd <= 0) { seq.cd = 0.12; this.spawnHakuSparkles(hs.x, hs.y - 22, 3); }
      fx.lineStyle(2, 0xffffff, (1 - k) * 0.65);
      fx.strokeEllipse(hs.x, hs.y - 14, 34 + k * 76, 12 + k * 28);
    } else if (t < 5.2) {
      // Phase 3: Rồng Haku bay lên trời bằng 6 frame pixel (animal_haku_fly_f0..f5)
      const k = (t - 1.9) / 3.3;
      if (seq.goFlight && t >= 2.85 && !seq.switched) {
        seq.switched = true;
        Story.mark('met_haku_flight', 'night_flight');
        fade(() => this.scene.switch('NightFlight'), 420);
      }
      const ease = k * k * (3 - 2 * k);
      const liftY = seq.sy + 14 - ease * 190 + Math.sin(t * 2.8) * 6;
      const glideX = seq.sx + 14 - ease * 170;
      const fadeOut = k > 0.72 ? Math.max(0, 1 - (k - 0.72) / 0.28) : 1;
      const frames = this.hakuFlyFrames;
      if (frames && frames.length) {
        seq.flyFt += dt * 9;
        const fi = Math.floor(seq.flyFt) % frames.length;
        if (fi !== seq.lastFlyFrame) {
          seq.lastFlyFrame = fi;
          hs.im.setTexture(frames[fi]);
        }
        hs.im.setPosition(Math.round(glideX), Math.round(liftY)).setScale(1, 1).setRotation(0).setAlpha(fadeOut).setDepth(8.5e4);
      } else {
        const tilt = 0.09 * Math.sin(k * Math.PI);
        hs.im.setPosition(glideX, liftY).setScale(1, 1 + Math.sin(t * 3.0) * 0.025).setRotation(tilt).setAlpha(fadeOut).setDepth(8.5e4);
      }
      hs.sh.setPosition(Math.round(glideX), seq.sy + 12).setAlpha(Math.max(0, 0.26 * (1 - k * 1.3))).setDisplaySize(86 * (1 - k * 0.5), 16 * (1 - k * 0.5));
      if (seq.cd <= 0 && fadeOut > 0.2) { seq.cd = 0.09; this.spawnHakuSparkles(glideX + 20, liftY - 22, 3); }
    } else if (t < 11.5) {
      // Phase 4: Đã bay khuất lên trời
      hs.im.setAlpha(0);
      hs.sh.setAlpha(0);
      if (npc) { npc.a.im.setAlpha(0); npc.a.sh.setAlpha(0); npc.ic.setVisible(false); }
      if (!seq.returned) {
        seq.returned = true;
        say('Haku đã hóa rồng bay lên trời! Chút nữa cậu ấy sẽ quay lại.', 3200);
      }
    } else if (t < 12.5) {
      // Phase 5: Ông Haku nhẹ nhàng trở lại vị trí cũ (không hiện rồng đứng sân)
      const k = (t - 11.5) / 1.0;
      if (npc) { npc.a.im.setAlpha(k); npc.a.sh.setAlpha(k); }
      if (seq.lastFlyFrame !== -1) { seq.lastFlyFrame = -1; hs.im.setTexture('animal_haku_stand'); }
      hs.x = hs.baseX;
      hs.y = hs.baseY;
      hs.im.setPosition(hs.baseX, hs.baseY).setScale(1).setRotation(0).setAlpha(0).setDepth(344);
      hs.sh.setPosition(hs.baseX, hs.baseY - 2).setAlpha(0).setDisplaySize(86, 16);
      if (seq.cd <= 0) { seq.cd = 0.14; this.spawnHakuSparkles(seq.sx, seq.sy - 14, 3); }
    } else {
      if (npc) { npc.a.im.setAlpha(1); npc.a.sh.setAlpha(1); }
      if (seq.lastFlyFrame !== -1) { seq.lastFlyFrame = -1; hs.im.setTexture('animal_haku_stand'); }
      hs.x = hs.baseX; hs.y = hs.baseY;
      hs.im.setPosition(hs.baseX, hs.baseY).setScale(1).setRotation(0).setAlpha(0).setDepth(344);
      hs.sh.setPosition(hs.baseX, hs.baseY - 2).setAlpha(0).setDisplaySize(86, 16);
      fx.clear();
      this.hakuSeq = null;
    }
  }
  updateStoryIntro(dt) {
    const sq = this.storySeq;
    if (!sq || !sq.npc) { this.storySeq = null; return; }
    const v = sq.npc;
    if (sq.state === 'wait') {
      sq.t -= dt;
      if (sq.t <= 0) {
        sq.state = 'run';
        v.speed = 76;
        v.moving = true;
        v.actOn = false;
        v.timer = 99;
      }
      return;
    }
    if (sq.state === 'run') {
      // Bám sát vị trí hiện tại của người chơi (dừng cách ~20px phía dưới)
      const tx = this.me.x;
      const ty = this.me.y + 20;
      const dx = tx - v.x;
      const dy = ty - v.y;
      const d = Math.hypot(dx, dy);
      if (d > 8) {
        const sp = Math.min(d, 76 * dt);
        v.x += (dx / d) * sp;
        v.y += (dy / d) * sp;
        v.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        v.flip = v.dir === 'left';
        v.ft += dt * 10;
        v.f = Math.floor(v.ft) % 4;
        v.moving = true;
        v.gx = tx; v.gy = ty;
        v.timer = 99;
        const spr = guestSprite(v.sprite, v.f, true);
        const bob = -Math.abs(Math.sin(G.t * 10 + v.phase)) * 0.8;
        v.a.set(spr, v.x, v.y + bob, spr.width / 2, spr.height - 2, v.flip, 12);
        return;
      }
      v.moving = false;
      v.f = 0;
      v.hop = 0.35;
      v.speed = 22;
      sq.state = 'talk';
      this.burst(v.x, v.y - 6, 3);
      openDialogue(buildSpiritedIntroScript(() => {
        Story.mark('intro_spirited_away', 'rescue_spirited_away');
      }), () => {
        Story.mark('intro_spirited_away', 'rescue_spirited_away');
        this.storySeq = null;
        say('Mục tiêu mới: Tìm Haku gần đường lên nhà để hỏi đường vào Spirited Away cứu Chẻo!', 4500);
      });
    }
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    let ix = 0, iy = 0;
    if (this.sittingBench) {
      const [mx, my] = input();
      if (!G.modal && !this.beggarSeq?.talking && (Math.abs(mx) > 0.3 || Math.abs(my) > 0.3)) {
        this.standUpBench();
      }
    } else {
      [ix, iy] = this.movePlayer(dt, this.getWorldSolids(), PB);
    }
    const n = this.near();
    if (!this.doorLock && n === 'door' && iy < -.3) this.goHome();
    if (!this.doorLock && n === 'cafe' && iy < -.3) this.goCafe();
    if (!this.doorLock && n && n.startsWith('shop:') && iy < -.3) this.goShop(n.slice(5));
    if (!this.doorLock && n === 'furn' && iy < -.3) { this.doorLock = 1; SFX.play('door'); this.openFurniture(); }
    const ft = this.farmTarget();
    if (this.placingOutId && !G.modal) {
      const def = OUTDOOR_MAP[this.placingOutId];
      const { tx, ty } = this.decorTargetTile();
      const gx = tx * 16 + 8, gy = ty * 16 + 16;
      const ok = this.canPlaceOutdoorAt(def, tx, ty);
      if (this.decorCursor) {
        const fp = this.outdoorFootprint(def, gx, gy);
        this.decorCursor.setPosition(fp.x, fp.y)
          .setSize(fp.w, fp.h)
          .setFillStyle(ok ? 0x4ade80 : 0xf87171, 0.28)
          .setStrokeStyle(1, ok ? 0x4ade80 : 0xf87171, 0.95)
          .setVisible(true);
      }
      if (this.ghostOut) {
        if (def && def.autoFence) {
          const fm = this.buildFenceMap();
          const mask = this.fenceMaskAt(fm, tx, ty);
          const autoTex = `ff_at_${def.autoFence}_${mask}`;
          if (this.textures.exists(autoTex) && this.ghostOut.texture.key !== autoTex) {
            this.ghostOut.setTexture(autoTex);
          }
          this.ghostOut.setScale(1).setFlipX(false);
        }
        this.ghostOut.setPosition(gx, gy).setTint(ok ? 0xffffff : 0xff8888);
      }
      setUse(ok ? `Đặt ${def ? def.name : 'đồ'} (E)` : 'Ô bị chặn (không đặt được)');
      this.farmCursor.setVisible(false);
    } else if (this.removingOut && !G.modal) {
      const { tx, ty } = this.decorTargetTile();
      const hitItem = this.findOutdoorAt(tx * 16 + 8, ty * 16 + 12, 26);
      if (this.decorCursor) {
        if (hitItem && OUTDOOR_MAP[hitItem.id]) {
          const hfp = this.outdoorFootprint(OUTDOOR_MAP[hitItem.id], hitItem.x, hitItem.y);
          this.decorCursor.setPosition(hfp.x, hfp.y).setSize(hfp.w, hfp.h);
        } else {
          this.decorCursor.setPosition(tx * 16, ty * 16).setSize(16, 16);
        }
        this.decorCursor
          .setFillStyle(hitItem ? 0xf87171 : 0xfacc15, 0.25)
          .setStrokeStyle(1, hitItem ? 0xf87171 : 0xfacc15, 0.9)
          .setVisible(true);
      }
      setUse(hitItem ? `Thu hồi ${OUTDOOR_MAP[hitItem.id]?.name || 'vật trang trí'} (E)` : 'Lại gần đồ đã đặt (E)');
      this.farmCursor.setVisible(false);
    } else {
      if (this.decorCursor) this.decorCursor.setVisible(false);
      const it = this.resolveInteract(n, ft);
      setUse(it ? it.label : null);
      if (ft && !G.modal && !['axe', 'ball', 'call'].includes(Tool.current)) this.farmCursor.setPosition(ft.tx * 16, ft.ty * 16).setVisible(true); else this.farmCursor.setVisible(false);
    }
    if (this._pendingTill) {
      this._pendingTill.t -= dt;
      if (this._pendingTill.t <= 0) {
        const pt = this._pendingTill;
        this._pendingTill = null;
        Garden.till(pt.tx, pt.ty);
        SFX.play('plant');
        this.playHoeAnim(pt.tx * 16 + 8, pt.ty * 16 + 12);
        this.refreshFarm();
        say(`Đã cuốc đất xong! Đổi sang ${Tool.name('seed')} rồi bấm E để gieo nhé.`, 2600);
      }
    }
    this.updateTrain(dt);
    this.updateDogs(dt);
    this.updateDisplayDogs(dt);
    // Chỉ làm mờ nhà, cây, đạo cụ cao khi nhân vật chính bị che khuất hoàn toàn (không nhìn thấy nv9)
    if (this.occluders && this.me) {
      const px = this.me.x, py = this.me.y;
      const lerp = Math.min(1, dt * 11);
      // 5 điểm kiểm tra trên thân & đầu nv9 (mũ/đầu, ngực, vai trái, vai phải, thân dưới)
      const pts = [
        [px, py - 22],
        [px, py - 14],
        [px - 4, py - 15],
        [px + 4, py - 15],
        [px, py - 8],
      ];
      const texMgr = this.textures;
      const isOpaqueAt = (im, wx, wy) => {
        const dw = im.displayWidth, dh = im.displayHeight;
        if (!dw || !dh || !im.frame) return false;
        const left = im.x - dw * im.originX;
        const top = im.y - dh * im.originY;
        let u = (wx - left) / dw;
        const v = (wy - top) / dh;
        if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
        if (im.flipX) u = 1 - u;
        const fx = Math.floor(u * im.frame.width);
        const fy = Math.floor(v * im.frame.height);
        const a = texMgr.getPixelAlpha(fx, fy, im.texture.key, im.frame.name);
        return typeof a === 'number' && a > 128;
      };
      for (const o of this.occluders) {
        const im = o.im;
        if (!im.active || !im.visible) continue;
        let behind = false;
        if (o.sy > py + 1 && py - 22 < o.sy && py > o.sy - o.h && Math.abs(px - o.cx) < o.hw + 5) {
          let covered = 0;
          let headCovered = false;
          for (let i = 0; i < pts.length; i++) {
            if (isOpaqueAt(im, pts[i][0], pts[i][1])) {
              covered++;
              if (i === 0) headCovered = true;
            }
          }
          // Chỉ tàng hình khi bị che kín (cả đầu + gần như toàn bộ thân nằm sau pixel đặc)
          behind = headCovered && covered >= 4;
        }
        const target = behind ? 0.4 : 1;
        const cur = im.alpha;
        const next = Math.abs(cur - target) > 0.015 ? cur + (target - cur) * lerp : target;
        if (next !== cur) {
          im.setAlpha(next);
          if (o.isHome) {
            if (this.homeDoorSpr) this.homeDoorSpr.setAlpha(next);
            if (this.homeWins) for (const w of this.homeWins) w.spr.setAlpha(next);
          }
        }
      }
    }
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
    if (this.homeDoorSpr && this.me) {
      const distDoor = Math.hypot(this.me.x - this.homeDoorSpr.x, this.me.y - Assets.world.door.base);
      const wantOpen = distDoor < 58;
      if (wantOpen && !this.homeDoorOpen) { this.homeDoorOpen = true; this.homeDoorSpr.play('cp_door_open'); }
      else if (!wantOpen && this.homeDoorOpen) { this.homeDoorOpen = false; this.homeDoorSpr.play('cp_door_close'); }
    }
    if (this.homeWins && this.homeWins.length && this.me) {
      const distHome = Math.hypot(this.me.x - Assets.world.door.x, this.me.y - Assets.world.door.base);
      const wantWinOpen = distHome < 74;
      if (wantWinOpen !== this.homeWinsOpen) {
        this.homeWinsOpen = wantWinOpen;
        for (const w of this.homeWins) w.spr.play(`${w.key}_${wantWinOpen ? 'open' : 'close'}`);
      }
    }
    if (this.storySeq) this.updateStoryIntro(dt);
    if (this.beggarSeq) this.updateBeggarQuest(dt);
    const _nearKennelZone = Math.hypot(this.me.x - 488, this.me.y - 780) < 140 || (this.me.x >= 432 && this.me.x <= 560 && this.me.y >= 700 && this.me.y <= 858);
    if (!this._trollCallDone && !Story.hasSeen('beer_friends_done') && !G.modal && !this.beggarSeq && !this.hakuSeq && _nearKennelZone) {
      this._trollCallDone = true;
      G.modal = true;
      this.me.moving = false;
      this.me.f = 0;
      SFX.play('ring');
      say('📱 Reng reng… Troll đang gọi điện cho bạn!', 2800);
      this.time.delayedCall(600, () => {
        G.modal = false;
        openDialogue([
          { speaker: '📞 Troll (đang gọi)', sprite: 'npc_troll', text: 'Alo alo!! Bạn đang ở gần chuồng Chẻo hả? Qua QUÁN BIA gấp đi!!' },
          { speaker: '📞 Troll (đang gọi)', sprite: 'npc_troll', text: 'Tao với ông Người dân làng gốm Bát Tràng đang ngồi bàn nhậu giữa quán rồi, làm mấy cốc rồi mà thiếu bạn buồn quá!' },
          {
            speaker: '📞 Troll (đang gọi)', sprite: 'npc_troll',
            text: 'Quán nằm đối diện dãy nhà mái xanh có biển “QUÁN BIA” ấy! Qua uống giải sầu ngay nhé?',
            choices: [
              {
                label: 'Chốt! Mình qua Quán Bia ngay!',
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Ok luôn! Đợi mình 1 phút, mình phi qua Quán Bia ngay!' },
                  { speaker: '📞 Troll (đang gọi)', sprite: 'npc_troll', text: 'Ngon lành! Tụi tao giữ chỗ sẵn ở bàn nhậu giữa quán rồi nha! *Tút… tút…*' },
                ],
              },
              {
                label: 'Đang ngắm Chẻo xíu rồi qua',
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Đợi mình ngắm mấy bé Chẻo một tí rồi qua liền!' },
                  { speaker: '📞 Troll (đang gọi)', sprite: 'npc_troll', text: 'Nhanh nha, đến muộn là phạt uống bù đấy! Nhìn biển “QUÁN BIA” đối diện khu mái xanh nha! *Tút… tút…*' },
                ],
              },
            ],
          },
        ], () => {
          say('🍺 Nhiệm vụ: Ghé Quán Bia (đối diện dãy nhà mái xanh) gặp Troll & Bát Tràng!', 5200);
        });
      });
    }
    this.updateGardener(dt);
    if (!this.storySeq || this.storySeq.state !== 'run') this.updateVisitors(dt);
    this.updateLivestock(dt);
    if (this.hakuStand && !this.hakuSeq) {
      const hs = this.hakuStand;
      const b = Math.sin(G.t * 2.0);
      hs.im.setScale(1 - b * 0.008, 1 + b * 0.022).setRotation(0);
      hs.sh.setDisplaySize(86 - b * 2, 16);
    }
    if (this.hakuSeq) this.updateHakuTransform(dt);
    this.checkAmbientComic(this.visitors);
    this.drawMe();
    for (let i = 0; i < this.dogs.length; i++) this.drawDog(this.dogs[i], this.dogA[i]);
    for (let i = 0; i < this.displayDogs.length; i++) this.drawDog(this.displayDogs[i], this.displayDogA[i]);
    this.drawBall();
    this._decayT = (this._decayT || 0) + dt;
    if (this._decayT >= 1) { this._decayT = 0; Garden.decayEmpty(); }
    this.refreshFarm();
    this.nameTag(this.dogs, 44, d => d.i + 1);
    this.updateHearts(dt);
    this.cam(false);
    this.updateWeather(dt);
    this.updateLighting();
    this.updateComic();
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; let awake = 0; for (let i = 0; i < this.dogs.length; i++) if (this.dogs[i].pose !== 'sleep') awake++; hud(awake, this.dogs.length); }
  }
  drawDog(d, a) {
    const side = d.pose === 'sleep' || d.dir === 'left' || d.dir === 'right' || (d.pose === 'sit' && d.dir === 'up');
    const face = side ? (d.dir === 'left' ? 'left' : 'right') : d.dir;
    const s = dogSprite(d.pose, face === 'left' ? 'right' : face, d.pose === 'sit' ? 0 : d.f, 1, d.hat, d.happy > 0, d.pose === 'sleep' ? d.sm : d.model);
    a.set(s.c, d.x, d.y, s.fx, s.fy, face === 'left', s.sw, DOG_SCALE);
  }
  drawBall() {
    const b = this.ball; if (!b) return;
    let bx = b.x, by = b.y, z = 0;
    if (b.state === 'fly') { bx = lerp(b.from[0], b.x, b.tt); by = lerp(b.from[1], b.y, b.tt); z = Math.sin(b.tt * Math.PI) * 22; } else if (b.state === 'carry') z = 8;
    const c = this.ballCanvas || (this.ballCanvas = ball16('#e63946'));
    const k = texKey(this, c); this.ballA.im.setTexture(k).setOrigin(.5, 1).setPosition(Math.round(bx), Math.round(by - z)).setDepth(by + 1);
    this.ballA.sh.setPosition(Math.round(bx), Math.round(by) - 1).setDisplaySize(5, 2).setDepth(by);
  }
  updateDogs(dt) {
    if (G.t > this.nextMood) { this.sitW = moodW(3); this.sleepW = moodW(6); this.nextMood = G.t + 30 + Math.random() * 40; }
    const frac = track(AWAKE, G.h), calling = G.t < G.callUntil, me = this.me;
    for (const d of this.dogs) {
      d.happy = Math.max(0, d.happy - dt);
      if (!calling) d.follow = false;
      const awake = d.rank < frac;
      if (d.fetch) continue;
      if (d.follow && d.pose !== 'sleep') {
        const a = d.i * 2.399, rr = 18 + Math.sqrt(d.rank) * 62;
        d.gx = me.x + Math.cos(a) * rr; d.gy = me.y + Math.sin(a) * rr * .7;
        const far = Math.hypot(d.gx - d.x, d.gy - d.y);
        if (far > 5) { d.pose = 'walk'; if (moveDog(d, dt, Math.min(46, 16 + far * .5), Assets.world.solids, OB, Assets.worldNav)) d.pose = 'sit'; } else d.pose = 'sit';
        continue;
      }
      if (!awake && !d.happy) {
        if (Math.hypot(d.sx - d.x, d.sy - d.y) > 4) { d.pose = 'walk'; d.gx = d.sx; d.gy = d.sy; if (moveDog(d, dt, 22, Assets.world.solids, OB, Assets.worldNav)) { d.sx = d.x; d.sy = d.y; } }
        else { d.pose = 'sleep'; d.ft += dt * .6; d.f = Math.floor(d.ft * 1.3) % 2; }
        continue;
      }
      if (d.pose === 'sleep') { d.pose = 'sit'; d.timer = 1 + Math.random() * 3; }
      if (d.pose === 'walk') {
        if (this.weather?.current?.kind === 'snow') {
          d._pawCd = (d._pawCd || 0) - dt;
          if (d._pawCd <= 0) { d._pawCd = 0.28; this.addFootprint(d.x, d.y - 1, d.dir, true); }
        }
        if (moveDog(d, dt, d.speed, Assets.world.solids, OB, Assets.worldNav)) { d.pose = 'sit'; d.timer = 2 + Math.random() * 7; }
      }
      else { d.timer -= dt; d.f = 0; if (d.timer <= 0) { if (Math.random() < .55) { let ok = false; for (let t = 0; t < 10; t++) { const a = Math.random() * 6.28, r = 20 + Math.random() * 90, tx = clamp(d.sx + Math.cos(a) * r, 414, W - 30), ty = clamp(d.sy + Math.sin(a) * r * .7, 60, H - 20); if (!hit(Assets.world.solids, tx, ty, 5, 5)) { d.gx = tx; d.gy = ty; ok = true; break; } } if (ok) d.pose = 'walk'; else d.timer = 1 + Math.random() * 2; } else d.timer = 2 + Math.random() * 6; } }
    }
    for (const d of this.dogs) if (d._p !== d.pose) { d._p = d.pose; if (d.pose === 'sleep') d.sm = d.model === 12 ? 12 : (d.model === 7 || d.model === 8) ? 7 : (d.model === 5 || d.model === 6 || d.model === 10) ? 9 : (d.model === 9 || d.model === 11) ? 11 : pickW(this.sleepW); }
    this.updateBall(dt);
  }
  updateBall(dt) {
    const ball = this.ball; if (!ball) return;
    const me = this.me, t = G.t;
    if (ball.state === 'fly') {
      ball.tt += dt * 2.2;
      if (ball.tt >= 1) { ball.tt = 1; ball.state = 'rest'; ball.t0 = t; let best = null, bd = 260; for (const d of this.dogs) if (d.pose !== 'sleep' && !d.fetch) { const dd = Math.hypot(d.x - ball.x, d.y - ball.y); if (dd < bd) { bd = dd; best = d; } } if (best) { best.fetch = 1; ball.dog = best; } }
      return;
    }
    const d = ball.dog;
    if (!d) { if (t - ball.t0 > 5) { this.ball = null; this.ballA.show(false); } return; }
    d.happy = .2;
    if (d.fetch === 1) { d.gx = ball.x; d.gy = ball.y; d.pose = 'walk'; moveDog(d, dt, 64, Assets.world.solids, OB, Assets.worldNav); d.ft += dt * 6; d.f = Math.floor(d.ft) % 4; if (Math.hypot(d.x - ball.x, d.y - ball.y) < 5) { d.fetch = 2; ball.state = 'carry'; } }
    else if (d.fetch === 2) {
      d.gx = me.x; d.gy = me.y + 6; d.pose = 'walk'; moveDog(d, dt, 58, Assets.world.solids, OB, Assets.worldNav); d.ft += dt * 6; d.f = Math.floor(d.ft) % 4;
      ball.x = d.x + (d.dir === 'left' ? -5 : d.dir === 'right' ? 5 : 0); ball.y = d.y - 3;
      if (Math.hypot(d.x - me.x, d.y - me.y - 6) < 16) {
        d.fetch = 0; d.pose = 'sit'; d.timer = 3; d.happy = 3; this.burst(d.x, d.y, 3);
        Economy.earn(10); SFX.play('coin');
        Quests.progress('fetch', 1);
        say('Giỏi quá! Chẻo #' + (d.i + 1) + ' nhặt bóng về rồi (+10 Xu)');
        this.ball = null; this.ballA.show(false);
      }
    }
    if (this.ball && this.ball.state !== 'fly' && t - (this.ball.t0 || t) > 18) { if (this.ball.dog) { this.ball.dog.fetch = 0; this.ball.dog.pose = 'sit'; } this.ball = null; this.ballA.show(false); }
  }
}
