import { W, H, IW, IH, clamp, hit, AWAKE, TINT, SKYK, G, saveOutfit, keys, input, tickClock, dateLabel, moodW, pickW, texKey, buildWorld, buildRoom, buildRoomFloor2 } from '../core/data.js';
import { CW, CH, buildCafe } from '../maps/cafe.js';
import { RAIL_Y, trainImg } from '../maps/station.js';
import { buildJapan, JSTATION, JSHOPS } from '../maps/japan.js';
import { OW, OH, OSTATION, ORAIL, OSHOPS, buildOffice, WorkLog, WORK_TASKS, SALE_PROMPTS } from '../maps/office.js';
import { YW, YH, YSTATION, YRAIL, YSHOPS, buildYep, YepLog, YEP_FORTUNES, buildPageantContest, queenCrownSprite } from '../maps/yep.js';
import { SHOPS, SW, SH, SHOP_SPOT, SHOP_EXIT, buildShop } from '../maps/shops.js';
import { SEEDS, Garden, plantCanvas, soilTile, dropIcon } from '../systems/garden.js';
import { Economy, SHOP_CATALOGS, LIVESTOCK_TYPES } from '../systems/economy.js';
import { Furniture, FURN_MAP, drawFurnitureSprite } from '../systems/furniture.js';
import { OutdoorDecor, OUTDOOR_MAP } from '../systems/outdoorDecor.js';
import { Quests } from '../systems/quest.js';
import { Story, buildSpiritedIntroScript } from '../systems/story.js';
import { buildNavGrid, findPath, lineClear } from '../systems/path.js';
import { UI, say, flash, setUse, setCapyStackBtn, fade, hud, openNotes, openView, openDeskView, openMenu, openSeedMenu, openShop, openFashionShop, openDogShop, openLivestockShop as openLivestockShopUI, openFurnitureShop, setDecorBar, rideTransition, setWeatherLabel, showComic, updateComic, hideComic, openDialogue, updateQuestTrackerHUD } from '../ui/ui.js';
import { WeatherSystem } from '../systems/weather.js';
import { SFX } from '../systems/sfx.js';

// Reusable bounds shared across world, interiors, and navigation grids
export const BOUNDS = {
  world: { x0: 16, x1: W - 16, y0: 50, y1: H - 10 },
  playerWorld: { x0: 14, x1: W - 14, y0: 52, y1: H - 8 },
  house: { x0: 12, x1: IW - 12, y0: 72, y1: IH - 1 },
  cafe: { x0: 12, x1: CW - 12, y0: 72, y1: CH - 1 },
};
export const OB = BOUNDS.world;
export const PB = BOUNDS.playerWorld;
export const IB = BOUNDS.house;
export const CB = BOUNDS.cafe;

// Persistent helper for cleared trees/rocks/props
export const ClearedProps = {
  KEY: 'trai-cheo-cleared-props-v1',
  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(this.KEY) || '[]');
      return new Set(Array.isArray(raw) ? raw : []);
    } catch { return new Set(); }
  },
  save(set) {
    try { localStorage.setItem(this.KEY, JSON.stringify([...set])); } catch {}
  },
};
export const CLEAR_META = {
  tree:      { label: 'Chặt cây (E)',       done: 'Đã chặt cây!',       reward: 5, dist: 34, cols: [0x8a5a35, 0x6b4226, 0x4ea84f, 0x86c968], sfx: 'hoe' },
  rock:      { label: 'Cuốc đá (E)',        done: 'Đã cuốc vỡ đá!',     reward: 5, dist: 28, cols: [0x9aa5b1, 0xb8c2cc, 0x6c757d],           sfx: 'hoe' },
  bush:      { label: 'Dọn bụi (E)',        done: 'Đã dọn bụi cây!',    reward: 3, dist: 28, cols: [0x4ea84f, 0x7bc96f, 0x2d6a4f],           sfx: 'hoe' },
  stump:     { label: 'Dọn gốc cây (E)',    done: 'Đã dọn gốc cây!',    reward: 5, dist: 30, cols: [0x8a5a35, 0x6b4226, 0xb88352],           sfx: 'hoe' },
  log:       { label: 'Chặt khúc gỗ (E)',   done: 'Đã dọn khúc gỗ!',    reward: 5, dist: 30, cols: [0x8a5a35, 0x6b4226, 0xb88352],           sfx: 'hoe' },
  hay:       { label: 'Dọn rơm (E)',        done: 'Đã dọn đống rơm!',   reward: 4, dist: 28, cols: [0xe9c46a, 0xd9a441, 0xf4e4a1],           sfx: 'hoe' },
  snowman:   { label: 'Phá người tuyết (E)',done: 'Đã phá người tuyết!',reward: 3, dist: 28, cols: [0xffffff, 0xd8ebff, 0xa8d0f0],           sfx: 'hoe' },
  birdhouse: { label: 'Tháo chuồng chim (E)',done:'Đã tháo chuồng chim!',reward:4, dist: 28, cols: [0x8a5a35, 0xb88352, 0xe0a96d],           sfx: 'hoe' },
  flower:    { label: 'Dọn cụm hoa (E)',    done: 'Đã dọn cụm hoa!',    reward: 2, dist: 24, cols: [0xf7c2d2, 0xffe88c, 0x7bc96f],           sfx: 'hoe' },
  reeds:     { label: 'Cắt lau sậy (E)',    done: 'Đã cắt lau sậy!',    reward: 2, dist: 24, cols: [0x86c968, 0x5c9642, 0xd9b56c],           sfx: 'hoe' },
  mushroom:  { label: 'Dọn nấm (E)',        done: 'Đã dọn cụm nấm!',    reward: 2, dist: 24, cols: [0xd8324a, 0xf6e3bf, 0xc99763],           sfx: 'hoe' },
  fence:     { label: 'Dỡ hàng rào (E)',    done: 'Đã dỡ hàng rào!',    reward: 2, dist: 28, cols: [0x8a5a35, 0xb88352, 0x6b4226],           sfx: 'hoe' },
  lamp:      { label: 'Gỡ đèn (E)',         done: 'Đã gỡ đèn!',         reward: 3, dist: 28, cols: [0xffe27a, 0x8d9aa6, 0x4a5568],           sfx: 'hoe' },
  bench:     { label: 'Gỡ ghế (E)',         done: 'Đã gỡ ghế!',         reward: 3, dist: 30, cols: [0x8a5a35, 0xb88352, 0x6b4226],           sfx: 'hoe' },
  prop:      { label: 'Gỡ vật này (E)',     done: 'Đã gỡ đồ!',          reward: 2, dist: 30, cols: [0xc9a882, 0x8a5a35, 0xd8c9a8],           sfx: 'hoe' },
};

export const ambientFromWeather = w => {
  if (!w || w.type === 'none') return 'none';
  const k = w.current?.kind;
  if (k === 'rain') return 'rain';
  if (k === 'snow') return 'snow';
  if (k === 'petals' || k === 'leaves') return 'breeze';
  return 'none';
};

export const RAIL_DESTS = [
  { name: 'Nhật Bản (Ga Phú Sĩ)', desc: 'Anh đào, chùa ba tầng, hồ cá koi, ramen & trà đạo', scene: 'Japan', label: 'Nhật Bản' },
  { name: 'Văn phòng (Office)', desc: 'Chủ tịch, Trưởng phòng, HRM & bàn làm việc', scene: 'Office', label: 'Văn phòng' },
  { name: 'Vùng Đất Linh Hồn (Spirited Away)', desc: 'Nhà Tắm Dầu, cầu đỏ, Chihiro, Haku, Vô Diện & Yubaba', scene: 'SpiritedTown', label: 'Spirited Away' },
];

export const findNearest = (list, x, y, maxd) => {
  let best = null, bd = maxd;
  for (let i = 0; i < list.length; i++) {
    const o = list[i];
    const dd = Math.hypot(o.x - x, o.y - y);
    if (dd < bd) { bd = dd; best = o; }
  }
  return best;
};

const _lazy = {};
export const Assets = {
  world: null,
  worldNav: null,
  get room() { return _lazy.room || (_lazy.room = buildRoom()); },
  get room2() { return _lazy.room2 || (_lazy.room2 = buildRoomFloor2()); },
  get cafe() { return _lazy.cafe || (_lazy.cafe = buildCafe()); },
  get office() { return _lazy.office || (_lazy.office = buildOffice()); },
  get japan() { return _lazy.japan || (_lazy.japan = buildJapan()); },
  get yep() { return _lazy.yep || (_lazy.yep = buildYep()); },
  get roomNav() { return _lazy.roomNav || (_lazy.roomNav = buildNavGrid(IW, IH, this.room.solids, { x0: 14, x1: IW - 14, y0: 76, y1: IH - 12 }, 12, 4)); },
  get room2Nav() { return _lazy.room2Nav || (_lazy.room2Nav = buildNavGrid(IW, IH, this.room2.solids, { x0: 14, x1: IW - 14, y0: 76, y1: IH - 12 }, 12, 4)); },
  get cafeNav() { return _lazy.cafeNav || (_lazy.cafeNav = buildNavGrid(CW, CH, this.cafe.solids, CB, 16, 4)); },
  ensure() {
    if (this.world) return this;
    this.world = buildWorld();
    this.worldNav = buildNavGrid(W, H, this.world.solids, OB, 16, 4);
    return this;
  },
};
export function ensureAssets() { return Assets.ensure(); }

export const SPEAKER = {
  barista: 'Chủ quán',
  guy: 'Anh khách',
  glasses: 'Chị kính tròn',
  blonde: 'Cô bạn tóc vàng',
  blondGuy: 'Chàng trai tóc vàng',
  frenchLady: 'Quý cô Paris',
  artist: 'Họa sĩ',
  deptHead: 'Trưởng phòng',
  chairman: 'Chủ tịch',
  hrm: 'HRM',
  lead: 'Team Lead',
  farmer: 'Bác nông dân',
  florist: 'Cô bán hoa',
  shopper_aunt: 'Cô khách hàng',
  shopper_uncle: 'Chú khách hàng',
  shopper_girl: 'Bạn gái đi mua sắm',
  shopper_boy: 'Bạn nam đi mua sắm',
  shopper_grandma: 'Bà cụ',
  shopper_office: 'Nhân viên văn phòng',
  shopper_baker: 'Thợ làm bánh',
  shopper_hoodie: 'Khách trẻ',
  shopper_tourist: 'Khách du lịch',
  shopper_school: 'Học sinh',
  chef: 'Đầu bếp',
  student: 'Học sinh',
  elder: 'Ông cụ',
  postman: 'Bưu tá',
  musician: 'Nhạc sĩ',
  miko: 'Miko',
  haku: 'Haku',
};
export const speakerOf = n => n.name || SPEAKER[n.sprite] || (n.outfit ? 'Người dạo phố' : 'Khách');

/* ---------- đồ dùng chung ---------- */
export const glowCanvas = ([r, g, b]) => { const [c, x] = mk(64, 64), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r},${g},${b},.9)`); gr.addColorStop(.35, `rgba(${r},${g},${b},.4)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; };
export const shadowCanvas = () => { const [c, x] = mk(24, 8); x.fillStyle = 'rgba(30,40,80,.26)'; x.fillRect(4, 0, 16, 8); x.fillRect(1, 2, 22, 4); x.fillRect(0, 3, 24, 2); return c; };
const labelCache = {};
export const labelCanvas = n => labelCache[n] || (labelCache[n] = (() => { const t = pixText('Chẻo ' + n, '#fff6dc', 8, false), [c, x] = mk(t.width + 4, 11); R(x, '#3a2318', 1, 0, c.width - 2, 11); R(x, '#3a2318', 0, 1, c.width, 9); x.drawImage(t, 2, 1); return c; })());
export const zoomFor = () => (innerWidth < 700 ? 1.5 : Math.max(2, Math.min(5, Math.floor(innerWidth / 420)))) * G.zoomAdj;
export const rgbHex = c => (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]);

// một nhân vật = hình + bóng đổ; vẽ lại texture khi đổi khung
export class Actor {
  constructor(scene) { this.sh = scene.add.image(0, 0, 'shadow').setOrigin(.5, .5); this.im = scene.add.image(0, 0, 'shadow'); this.key = ''; this.scene = scene; }
  set(canvas, x, y, fx, fy, flip, sw, scale = CHAR_SCALE) {
    const k = texKey(this.scene, canvas);
    if (k !== this.key) { this.key = k; this.im.setTexture(k); this.im.setOrigin(fx / canvas.width, fy / canvas.height); }
    this.im.setFlipX(flip).setScale(scale).setPosition(Math.round(x), Math.round(y)).setDepth(y);
    this.sh.setPosition(Math.round(x), Math.round(y) - 1).setDisplaySize(sw * scale, sw * .3 * scale).setDepth(y - .5);
  }
  show(v) { this.im.setVisible(v); this.sh.setVisible(v); }
}
export const CHAR_SCALE = 0.78;
export const DOG_SCALE = 0.62;

// mỗi cảnh dùng chung phần camera, màu theo giờ, ánh sáng, thoại truyện tranh và người chơi
export class Base extends Phaser.Scene {
  initBase(w, h) {
    this.mw = w; this.mh = h; this.cc = null;
    this.cameras.main.setZoom(zoomFor());
    this.scale.on('resize', () => { this.cameras.main.setZoom(zoomFor()); this.fitTint(); });
    this.tint = this.add.rectangle(0, 0, 1, 1, 0xffffff).setBlendMode(Phaser.BlendModes.MULTIPLY).setScrollFactor(0).setDepth(9e5);
    this._lastTintHex = -1; this._lastGlowAlpha = -1; this._footDirty = false;
    this.fitTint();
    this.me = { x: 0, y: 0, dir: 'down', f: 0, ft: 0, moving: false, hoeT: 0, hoeDur: 0.42 };
    this.meA = new Actor(this);
    this.hearts = [];
    this.lbl = this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(8e5).setVisible(false);
    this.hudT = 0; this.doorLock = 0;
    this.footG = this.add.graphics().setDepth(-9900);
    this._qGuideG = this.add.graphics().setDepth(8.9e5);
    this._footprints = [];
    this._footDist = 0;
    this._footSide = 1;
    this._lastFx = null;
    this._lastFy = null;
  }
  fitTint() { const c = this.cameras.main, z = c.zoom || 1; this.tint.setPosition(c.width / 2, c.height / 2).setSize(c.width / z + 8, c.height / z + 8); if (this.weather) this.weather.fitOverlay(); }
  initWeather(map) {
    this.weather = new WeatherSystem(this, {
      ...map.weather,
      onChange: preset => {
        if (preset.season) G.season = preset.season;
        if (this.applySeasonGround) this.applySeasonGround(G.season);
        SFX.setAmbient(ambientFromWeather(this.weather));
        if (preset.label) {
          setWeatherLabel(preset.label);
          say(`Thời tiết đổi sang: ${preset.label}`, 2600);
        }
      },
    });
  }
  syncSceneUI(name) {
    hideComic();
    UI.sceneName = name;
    UI.nextWeather = () => {
      if (!this.weather || this.weather.type === 'none') return say('Ở trong nhà không đổi thời tiết được đâu!');
      this.weather.next(true);
    };
    UI.openDogShop = () => openDogShop(() => {
      say('Đã nhận nuôi thêm Chẻo! Về Trại Chẻo gặp bé nhé', 3000);
    });
    UI.openTrain = () => this.openQuickTrain();
    UI.openFurnitureShop = () => this.openFurniture();
    UI.getMapInfo = () => this.getMapInfo();
    UI.goScene = key => {
      if (!key || key === this.scene.key) return;
      this.doorLock = 2;
      fade(() => this.scene.switch(key));
    };
    UI.cancelDecor = () => false;
    UI.rotateDecor = () => false;
    UI.toggleCapyStack = () => {};
    setCapyStackBtn(false, false);
    setDecorBar('');
    setWeatherLabel(this.weather && this.weather.stateLabel ? this.weather.stateLabel : 'Trong nhà');
    SFX.setAmbient(ambientFromWeather(this.weather));
  }
  getMapInfo() {
    const key = this.scene.key;
    const base = { key, title: UI.sceneName || key, w: this.mw, h: this.mh, player: { x: this.me.x, y: this.me.y }, bg: null, props: [], pins: [] };
    if (key === 'World' && Assets.world) {
      base.bg = Assets.world.ground; base.props = Assets.world.props;
      base.pins = [
        { x: Assets.world.door.x, y: Assets.world.door.base, label: 'Nhà Chẻo (2 tầng)', color: '#d97706' },
        { x: Assets.world.cafeDoor.x, y: Assets.world.cafeDoor.base, label: 'Quán cà phê', color: '#92400e' },
        ...(Assets.world.furnDoor ? [{ x: Assets.world.furnDoor.x, y: Assets.world.furnDoor.base, label: 'Showroom Nội thất', color: '#b45309' }] : []),
        { x: 488, y: 832, label: 'Chuồng Chẻo (Nhận nuôi)', color: '#16a34a' },
        ...(Assets.world.livestockShop ? [{ x: Assets.world.livestockShop.x, y: Assets.world.livestockShop.y, label: 'Khu Mua Gia Súc & Capi', color: '#ea580c' }] : []),
        { x: Assets.world.board.x, y: Assets.world.board.y, label: 'Bảng note', color: '#ca8a04' },
        ...Assets.world.stations.map(s => ({ x: s.x, y: s.y, label: s.name, color: '#2563eb' })),
      ];
    } else if (key === 'House') {
      base.bg = this.curRoom.bg; base.props = this.curRoom.props;
      base.pins = [
        { x: this.curRoom.bed.x, y: this.curRoom.bed.y, label: 'Giường ngủ', color: '#7c3aed' },
        ...(this.curRoom.stairs ? [{ x: this.curRoom.stairs.x, y: this.curRoom.stairs.y, label: this.floor === 1 ? 'Lên Tầng 2' : 'Xuống Tầng 1', color: '#2563eb' }] : []),
        ...(this.floor === 1 ? [{ x: IW / 2, y: IH - 10, label: 'Cửa ra Trại Chẻo', color: '#16a34a' }] : []),
      ];
    } else if (key === 'Cafe' && Assets.cafe) {
      base.bg = Assets.cafe.bg;
      base.pins = [
        { x: MENU_SPOT.x, y: MENU_SPOT.y, label: 'Quầy cà phê & bánh', color: '#b45309' },
        { x: CW / 2, y: CH - 12, label: 'Cửa ra Trại Chẻo', color: '#16a34a' },
      ];
    } else if (key === 'Office' && Assets.office) {
      base.bg = Assets.office.bg; base.props = Assets.office.props;
      base.pins = [
        { x: 154, y: 204, label: 'Phòng Chủ tịch', color: '#991b1b' },
        { x: 148, y: 328, label: 'Trưởng phòng', color: '#7c3aed' },
        { x: 118, y: 456, label: 'Góc HRM', color: '#db2777' },
        { x: 724, y: 210, label: 'Phòng họp lớn', color: '#2563eb' },
        { x: 382, y: 516, label: 'Máy chấm công', color: '#059669' },
        { x: 586, y: 356, label: 'Bàn của bạn', color: '#0284c7' },
        { x: 744, y: 454, label: 'Pantry & Café', color: '#b45309' },
        { x: 428, y: 204, label: 'Góc Tiệc Tết YEP', color: '#dc2626' },
        { x: OSTATION.x, y: OSTATION.y, label: 'Ga Văn phòng', color: '#1d4ed8' },
      ];
    } else if (key === 'Japan' && Assets.japan) {
      base.bg = Assets.japan.bg; base.props = Assets.japan.props;
      base.pins = [
        { x: 352, y: 238, label: 'Chùa ba tầng', color: '#991b1b' },
        { x: 140, y: 300, label: 'Hồ cá koi', color: '#0284c7' },
        ...JSHOPS.map(s => ({ x: s.x, y: s.y, label: s.label.replace(' (E)', ''), color: '#b45309' })),
        { x: JSTATION.x, y: JSTATION.y, label: 'Ga Phú Sĩ', color: '#1d4ed8' },
      ];
    } else if (key === 'Yep' && Assets.yep) {
      base.bg = Assets.yep.bg; base.props = Assets.yep.props;
      base.pins = [
        { x: 294, y: 204, label: 'Thi King & Queen', color: '#d97706' },
        { x: 352, y: 204, label: 'Sân khấu nâng ly', color: '#dc2626' },
        { x: 132, y: 374, label: 'Quầy Lì Xì Tết', color: '#e11d48' },
        { x: 572, y: 374, label: 'Bốc thăm may mắn', color: '#7c3aed' },
        { x: 352, y: 406, label: 'Buffet Tết', color: '#b45309' },
        { x: 352, y: 500, label: 'Về Văn phòng', color: '#2563eb' },
      ];
    } else if (key === 'Shop' && this.shop) {
      const sw = this.shop.w || SW, sh = this.shop.h || SH;
      const sp = this.shop.spot || SHOP_SPOT;
      base.w = sw; base.h = sh;
      base.bg = this.shop.bg;
      base.pins = [
        { x: sp.x, y: sp.y, label: 'Quầy mua / bán', color: '#b45309' },
        { x: sw / 2, y: sh - 12, label: 'Cửa ra Trại Chẻo', color: '#16a34a' },
      ];
    }
    return base;
  }
  openFurniture() {
    if (G.modal) return;
    openFurnitureShop({
      onPlace: id => {
        if (this.scene.key === 'House') return this.startPlacing(id);
        G.placeFurnId = id;
        this.doorLock = 2;
        fade(() => this.scene.switch('House'));
      },
      onRemoveMode: () => {
        if (this.scene.key === 'House') return this.startRemoveDecor();
        G.removeFurnMode = true;
        this.doorLock = 2;
        fade(() => this.scene.switch('House'));
      },
      onClearAll: () => {
        const n = Furniture.clearAllPlaced();
        if (this.scene.key === 'House' && this.renderFurniture) this.renderFurniture();
        return n;
      },
      onPlaceOutdoor: id => {
        if (this.scene.key === 'World') return this.startPlacingOutdoor(id);
        G.placeOutdoorId = id;
        this.doorLock = 2;
        fade(() => this.scene.switch('World'));
      },
      onRemoveOutdoor: () => {
        if (this.scene.key === 'World') return this.startRemoveOutdoor();
        G.removeOutdoorMode = true;
        this.doorLock = 2;
        fade(() => this.scene.switch('World'));
      },
      onClearOutdoor: () => {
        const n = OutdoorDecor.clearAllPlaced();
        if (this.scene.key === 'World' && this.renderOutdoorDecor) this.renderOutdoorDecor();
        return n;
      },
    });
  }
  openQuickTrain() {
    if (G.modal) return;
    const key = this.scene.key;
    const fromName = this.cfg?.stationName || {
      World: 'Trại Chẻo',
      House: 'Nhà Chẻo',
      Cafe: 'Quán cà phê',
      Office: 'Ga Văn phòng',
    }[key] || UI.sceneName || 'Ga tàu';
    const dests = [
      ...Assets.world.stations.map(o => ({ ...o, reply: '' })),
      ...RAIL_DESTS.filter(d => d.scene !== key),
    ];
    openMenu(dests, it => {
      this.doorLock = 2;
      if (it.scene) return rideTransition(fromName, it.label, () => this.scene.switch(it.scene));
      if (key === 'World') {
        return rideTransition(fromName, it.name, () => {
          this.me.x = it.x; this.me.y = it.y; this.me.dir = 'down'; this.cam(true);
          say(`Tàu đã đến ${it.name}. Hẹn gặp lại!`, 3200);
        });
      }
      rideTransition(fromName, it.name, () => {
        G.from = 'rail'; G.railTo = it; this.scene.switch('World');
      });
    }, `Lên tàu nhanh từ ${fromName}`, 'Lên tàu');
  }
  pickNpcLine(n) {
    if (Array.isArray(n.lines) && n.lines.length) {
      let idx = Math.floor(Math.random() * n.lines.length);
      if (n.lines.length > 1 && idx === n._lastLine) idx = (idx + 1) % n.lines.length;
      n._lastLine = idx;
      return n.lines[idx];
    }
    return n.line || '';
  }
  talkNpc(n) {
    n.hop = .35;
    n.flip = this.me.x < n.x;
    n.saidAt = G.t;
    if (Array.isArray(n.script) && n.script.length) {
      this.burst(n.x, n.y - 6, 2);
      Quests.progress('talk', 1);
      openDialogue(n.script, gaveReward => {
        if (!gaveReward) {
          Economy.earn(5);
          say(`Đã hoàn tất trao đổi với ${speakerOf(n)} (+5 Xu)!`, 2400);
        }
      });
      return;
    }
    const line = this.pickNpcLine(n);
    if (!line) return;
    this.burst(n.x, n.y - 6, 2);
    Quests.progress('talk', 1);
    showComic(line, speakerOf(n), this, n, 4000);
  }
  checkAmbientComic(list) {
    if (G.modal || !list) return;
    for (const n of list) {
      const hasLines = (Array.isArray(n.lines) && n.lines.length) || n.line;
      if (!hasLines) continue;
      if (G.t - (n.saidAt || -20) < (n.ambientCd || 16)) continue;
      if (Math.hypot(n.x - this.me.x, n.y - this.me.y) < (n.ambientDist || 30)) {
        n.saidAt = G.t;
        showComic(this.pickNpcLine(n), speakerOf(n), this, n, 3500);
        break;
      }
    }
  }
  updateComic() { updateComic(this); }
  addFootprint(x, y, dir, isPaw = false) {
    if (!this._footprints) return;
    this._footprints.push({ x, y, dir, isPaw, life: isPaw ? 9 : 14, maxLife: isPaw ? 9 : 14 });
    if (this._footprints.length > 180) this._footprints.shift();
    this._footDirty = true;
  }
  updateFootprints(dt) {
    if (!this.footG || !this._footprints) return;
    const g = this.footG;
    if (!this._footprints.length) {
      if (this._footDirty) { g.clear(); this._footDirty = false; }
      return;
    }
    g.clear();
    for (let i = this._footprints.length - 1; i >= 0; i--) {
      const fp = this._footprints[i];
      fp.life -= dt;
      if (fp.life <= 0) { this._footprints.splice(i, 1); continue; }
      const a = Math.min(1, fp.life / 4) * (fp.isPaw ? 0.55 : 0.72);
      const px = Math.round(fp.x), py = Math.round(fp.y);
      if (fp.isPaw) {
        g.fillStyle(0x7c97b8, a);
        g.fillRect(px, py, 2, 2);
        g.fillStyle(0xffffff, a * 0.45);
        g.fillRect(px, py + 2, 2, 1);
      } else if (fp.dir === 'left' || fp.dir === 'right') {
        g.fillStyle(0x7c97b8, a);
        g.fillRect(px - 2, py - 1, 4, 2);
        g.fillStyle(0xd8e8f8, a * 0.5);
        g.fillRect(px - 2, py + 1, 4, 1);
      } else {
        g.fillStyle(0x7c97b8, a);
        g.fillRect(px - 1, py - 1, 2, 3);
        g.fillStyle(0xd8e8f8, a * 0.5);
        g.fillRect(px - 1, py + 2, 2, 1);
      }
    }
  }
  updateWeather(dt) {
    if (this.weather) { this.weather.update(dt, G.t); SFX.setAmbient(ambientFromWeather(this.weather)); }
    this.updateFootprints(dt);
  }
  initLighting(map) {
    this.lightCfg = { mode: 'outdoor', tint: 0xffecd6, glowMax: 0.6, glowOffset: 0, ...map.lighting };
    this.glowKeys = [[255, 190, 100], [255, 226, 140], [255, 140, 50]].map((c, i) => {
      const k = 'glow' + i;
      if (!this.textures.exists(k)) this.textures.addCanvas(k, glowCanvas(c));
      return k;
    });
    const depth = this.lightCfg.mode === 'outdoor' ? 9.1e5 : 5e5;
    const initAlpha = this.lightCfg.mode === 'indoor' ? this.lightCfg.glowMax : 0;
    this.glows = (map.glows || []).map(g => {
      const im = this.add.image(g.x, g.y, this.glowKeys[g.c || 0]).setBlendMode(Phaser.BlendModes.ADD).setDepth(depth).setAlpha(initAlpha);
      if (g.r) im.setDisplaySize(g.r * 2, g.r * 2);
      return im;
    });
  }
  getQuestTarget(q) {
    if (!q || q.done) return null;
    const key = this.scene.key;
    const px = this.me.x, py = this.me.y;
    const world = Assets.world;
    const nearestStation = () => (world && world.stations && world.stations.length)
      ? findNearest(world.stations, px, py, 9999)
      : null;
    const nearestDog = () => (this.dogs && this.dogs.length) ? findNearest(this.dogs, px, py, 9999) : null;
    const nearestNpc = () => (this.npcs && this.npcs.length) ? findNearest(this.npcs, px, py, 9999) : null;
    switch (q.event) {
      case 'pet':
      case 'fetch': {
        const d = nearestDog();
        if (d) return { x: d.x, y: d.y, label: q.event === 'fetch' ? 'Chẻo (ô Bóng, bấm E)' : 'Bé Chẻo (ô Tay, bấm E)' };
        if (key !== 'World') return { x: this.mw / 2, y: this.mh - 14, label: 'Về Trại Chẻo gặp bé', goScene: 'World', goLabel: 'Về Trại →' };
        return { x: 488, y: 784, label: 'Khu chuồng Chẻo' };
      }
      case 'harvest':
        if (key === 'World') return { x: 2008, y: 624, label: 'Khu Nông trại (E)' };
        return { x: this.mw / 2, y: this.mh - 14, label: 'Về Trại Chẻo → Nông trại', goScene: 'World', goLabel: 'Về Trại →' };
      case 'talk': {
        const n = nearestNpc();
        if (n) return { x: n.x, y: n.y, label: `Nói chuyện: ${speakerOf(n)} (E)` };
        if (key !== 'World') return { x: this.mw / 2, y: this.mh - 14, label: 'Về Trại Chẻo tìm NPC', goScene: 'World', goLabel: 'Về Trại →' };
        return null;
      }
      case 'buy_item':
        if (key === 'Cafe') return { x: 184, y: 120, label: 'Quầy cà phê (E)' };
        if (key === 'Shop' && this.shop?.spot) return { x: this.shop.spot.x, y: this.shop.spot.y, label: 'Quầy mua đồ (E)' };
        if (key === 'World' && world?.cafeDoor) return { x: world.cafeDoor.x, y: world.cafeDoor.base, label: 'Quán cà phê (E)' };
        return { x: this.mw / 2, y: this.mh - 14, label: 'Tới Quán cà phê', goScene: 'Cafe', goLabel: 'Vào Cafe →' };
      case 'visit':
        if (key === 'Office' || key === 'SpiritedTown') return null;
        if (key === 'World') {
          const st = nearestStation();
          if (st) return { x: st.x, y: st.y, label: 'Ga tàu → Văn phòng', goScene: 'Office', goLabel: 'Tới VP →' };
        }
        return { x: OSTATION ? OSTATION.x : this.mw / 2, y: this.mh - 14, label: 'Đi tàu sang Văn phòng', goScene: 'Office', goLabel: 'Tới VP →' };
      case 'office_visit':
        if (key === 'Office') return null;
        if (key === 'World') {
          const st = nearestStation();
          if (st) return { x: st.x, y: st.y, label: 'Ga tàu → Văn phòng', goScene: 'Office', goLabel: 'Tới VP →' };
        }
        return { x: this.mw / 2, y: this.mh - 14, label: 'Đi tới Văn phòng', goScene: 'Office', goLabel: 'Tới VP →' };
      case 'office_checkin':
      case 'office_checkout':
        if (key === 'Office') return { x: 382, y: 516, label: q.event === 'office_checkin' ? 'Máy chấm công (vào ca)' : 'Máy chấm công (tan ca)' };
        if (key === 'World') {
          const st = nearestStation();
          if (st) return { x: st.x, y: st.y, label: 'Ga tàu → Văn phòng', goScene: 'Office', goLabel: 'Tới VP →' };
        }
        return { x: this.mw / 2, y: this.mh - 14, label: 'Tới Văn phòng', goScene: 'Office', goLabel: 'Tới VP →' };
      case 'office_work':
      case 'office_sale':
        if (key === 'Office') return { x: 586, y: 356, label: q.event === 'office_sale' ? 'Bàn của bạn (Ticket SEO)' : 'Bàn làm việc của bạn' };
        if (key === 'World') {
          const st = nearestStation();
          if (st) return { x: st.x, y: st.y, label: 'Ga tàu → Văn phòng', goScene: 'Office', goLabel: 'Tới VP →' };
        }
        return { x: this.mw / 2, y: this.mh - 14, label: 'Tới Văn phòng', goScene: 'Office', goLabel: 'Tới VP →' };
      case 'office_talk': {
        if (key === 'Office') {
          const n = nearestNpc();
          if (n) return { x: n.x, y: n.y, label: `Đồng nghiệp: ${speakerOf(n)}` };
          return { x: 520, y: 320, label: 'Trò chuyện đồng nghiệp' };
        }
        if (key === 'World') {
          const st = nearestStation();
          if (st) return { x: st.x, y: st.y, label: 'Ga tàu → Văn phòng', goScene: 'Office', goLabel: 'Tới VP →' };
        }
        return { x: this.mw / 2, y: this.mh - 14, label: 'Tới Văn phòng', goScene: 'Office', goLabel: 'Tới VP →' };
      }
      case 'buy_dog':
        if (key === 'World') return { x: 488, y: 832, label: 'Chuồng Chẻo (400 Xu)' };
        return { x: this.mw / 2, y: this.mh - 14, label: 'Về Trại Chẻo → Chuồng Chẻo', goScene: 'World', goLabel: 'Về Trại →' };
      case 'spirited_rescue':
        if (key === 'SpiritedTown') return { x: this.mw / 2, y: this.mh / 2, label: 'Tìm bé Chẻo ham ăn!' };
        if (key === 'World') {
          const st = nearestStation();
          if (st) return { x: st.x, y: st.y, label: 'Ga tàu → Spirited Away', goScene: 'SpiritedTown', goLabel: 'Đi tới →' };
        }
        return { x: this.mw / 2, y: this.mh - 14, label: 'Tới Vùng Đất Linh Hồn', goScene: 'SpiritedTown', goLabel: 'Đi tới →' };
      case 'beer_friends':
        if (key === 'World') return { x: 544, y: 468, label: 'Quán Bia (Bát Tràng & Troll)' };
        return { x: this.mw / 2, y: this.mh - 14, label: 'Về Trại Chẻo → Quán Bia', goScene: 'World', goLabel: 'Về Trại →' };
      default:
        return null;
    }
  }
  updateQuestGuide() {
    const g = this._qGuideG;
    if (!g) return;
    g.clear();
    const q = Quests.getTrackedQuest();
    if (!q || G.modal) {
      updateQuestTrackerHUD(null);
      return;
    }
    const tgt = this.getQuestTarget(q);
    if (!tgt) {
      updateQuestTrackerHUD({ label: q.desc });
      return;
    }
    const px = this.me.x, py = this.me.y;
    const dx = tgt.x - px, dy = tgt.y - py;
    const dist = Math.hypot(dx, dy);
    const meters = Math.max(0, Math.round(dist / 16));
    const hudLabel = meters > 1 ? `${tgt.label} · ${meters}m` : tgt.label;
    updateQuestTrackerHUD({ label: hudLabel, goScene: tgt.goScene, goLabel: tgt.goLabel });

    if (q.done) return;
    const t = G.t || 0;
    const pulse = 0.5 + 0.5 * Math.sin(t * 5);

    // 1. Đường dẫn A* thật vòng tránh nhà cửa, hàng rào và ao hồ (cache 0.35s cho mượt 60 FPS)
    let pathPts = null;
    const nav = this.scene.key === 'World' ? Assets.worldNav
      : this.scene.key === 'House' ? (this.floor === 2 ? Assets.room2Nav : Assets.roomNav)
      : this.scene.key === 'Cafe' ? Assets.cafeNav : null;
    if (nav && dist > 28) {
      const now = t;
      const needRepath = !this._qPath
        || (now - (this._qPathAt || -9)) > 0.35
        || Math.hypot(tgt.x - (this._qPathTx || 0), tgt.y - (this._qPathTy || 0)) > 16
        || Math.hypot(px - (this._qPathPx || 0), py - (this._qPathPy || 0)) > 20;
      if (needRepath) {
        this._qPathAt = now; this._qPathTx = tgt.x; this._qPathTy = tgt.y; this._qPathPx = px; this._qPathPy = py;
        this._qPath = findPath(nav, px, py, tgt.x, tgt.y, 1400) || null;
      }
      if (this._qPath && this._qPath.length) pathPts = [{ x: px, y: py }, ...this._qPath];
    }
    if (!pathPts && dist > 24) pathPts = [{ x: px, y: py }, { x: tgt.x, y: tgt.y }];

    if (dist > 24 && pathPts && pathPts.length >= 2) {
      // Vẽ nét chấm vàng chạy dọc theo từng đoạn đường A*
      const step = 18;
      const phase = (t * 38) % step;
      let walked = 0;
      const maxLen = Math.min(dist + 220, 460);
      let nextPt = pathPts[1];
      let acc = phase;
      for (let i = 0; i < pathPts.length - 1 && walked < maxLen; i++) {
        const a = pathPts[i], b = pathPts[i + 1];
        const segLen = Math.hypot(b.x - a.x, b.y - a.y);
        if (segLen < 1) continue;
        const sux = (b.x - a.x) / segLen, suy = (b.y - a.y) / segLen;
        while (acc <= segLen && walked + acc <= maxLen) {
          const bx = a.x + sux * acc, by = a.y - 2 + suy * acc;
          const totalD = walked + acc;
          if (totalD >= 16) {
            const fade = Math.max(0.28, 1 - totalD / (maxLen + 60));
            g.fillStyle(0x4a2a12, 0.5 * fade);
            g.fillCircle(bx, by, 3.4);
            g.fillStyle(0xffe066, 0.96 * fade);
            g.fillCircle(bx, by, 2.2);
          }
          acc += step;
        }
        acc -= segLen;
        walked += segLen;
      }

      // 2. Mũi tên chỉ hướng theo bước kế tiếp của đường A* (không chỉ xuyên tường!)
      let fdx = nextPt.x - px, fdy = nextPt.y - py;
      let fl = Math.hypot(fdx, fdy);
      if (fl < 12 && pathPts.length > 2) { fdx = pathPts[2].x - px; fdy = pathPts[2].y - py; fl = Math.hypot(fdx, fdy); }
      const ux = fl > 0.5 ? fdx / fl : dx / dist;
      const uy = fl > 0.5 ? fdy / fl : dy / dist;
      const ar = 22 + pulse * 3;
      const ax = px + ux * ar, ay = py - 10 + uy * ar;
      const nx = -uy, ny = ux;
      const tipX = ax + ux * 9, tipY = ay + uy * 9;
      const lX = ax - ux * 4 + nx * 6, lY = ay - uy * 4 + ny * 6;
      const rX = ax - ux * 4 - nx * 6, rY = ay - uy * 4 - ny * 6;
      g.fillStyle(0x4a2a12, 0.85);
      g.fillTriangle(tipX + ux, tipY + uy, lX - ux + nx, lY - uy + ny, rX - ux - nx, rY - uy - ny);
      g.fillStyle(0xffe066, 0.98);
      g.fillTriangle(tipX, tipY, lX, lY, rX, rY);
    }

    // 3. Vòng sáng & mũi tên kim cương nhấp nháy ngay trên mục tiêu
    const bob = Math.sin(t * 4.5) * 4;
    const rx = 11 + pulse * 5, ry = 5 + pulse * 2.5;
    g.lineStyle(2, 0xffe066, 0.55 + 0.35 * pulse);
    g.strokeEllipse(tgt.x, tgt.y - 2, rx * 2, ry * 2);

    const mx = tgt.x, my = tgt.y - 34 + bob;
    g.fillStyle(0x4a2a12, 0.9);
    g.fillTriangle(mx, my + 12, mx - 8, my + 1, mx + 8, my + 1);
    g.fillTriangle(mx, my - 9, mx - 8, my + 1, mx + 8, my + 1);
    g.fillStyle(0xffe066, 1);
    g.fillTriangle(mx, my + 10, mx - 6, my + 1, mx + 6, my + 1);
    g.fillStyle(0xfff7cc, 1);
    g.fillTriangle(mx, my - 7, mx - 6, my + 1, mx + 6, my + 1);
  }
  updateLighting() {
    const cfg = this.lightCfg;
    this.updateQuestGuide();
    if (cfg.mode === 'indoor') {
      if (this._lastTintHex !== cfg.tint) {
        this._lastTintHex = cfg.tint;
        this.tint.setFillStyle(cfg.tint);
      }
      if (cfg.flicker && this.glows[0]) {
        const fl = 1 + Math.sin(G.t * 9) * .06 + Math.sin(G.t * 17) * .04;
        this.glows[0].setDisplaySize(144 * fl, 144 * fl);
      }
      return;
    }
    const base = track(TINT, G.h);
    const col = cfg.dayTint ? base.map((v, i) => v * (cfg.dayTint[i] / 255)) : base;
    const night = clamp((1 - (base[0] + base[1] + base[2]) / 765 - .12) * 2.2, 0, 1);
    const hex = rgbHex(col);
    if (hex !== this._lastTintHex) {
      this._lastTintHex = hex;
      this.tint.setFillStyle(hex);
    }
    const alpha = cfg.glowOffset + night * (cfg.glowMax - cfg.glowOffset);
    if (Math.abs(alpha - this._lastGlowAlpha) > 0.002) {
      this._lastGlowAlpha = alpha;
      for (let i = 0; i < this.glows.length; i++) this.glows[i].setAlpha(alpha);
      if (this.outdoorGlows) {
        for (let i = 0; i < this.outdoorGlows.length; i++) this.outdoorGlows[i].setAlpha(alpha);
      }
    }
  }
  cam(snap) {
    const cam = this.cameras.main;
    // map nhỏ (cfg.cover) phóng tối thiểu cho kín màn hình, không để viền nền
    const z = this.cfg?.cover ? Math.max(zoomFor(), cam.width / this.mw, cam.height / this.mh) : zoomFor();
    if (cam.zoom !== z) { cam.setZoom(z); this.fitTint(); }
    const vw = cam.width / cam.zoom, vh = cam.height / cam.zoom, p = this.me;
    if (G.free) {
      if (!this.cc) this.cc = { x: this.mw / 2, y: this.mh / 2 };
      this.cc.x = clamp(this.cc.x + G.panBy.x, 0, this.mw); this.cc.y = clamp(this.cc.y + G.panBy.y, 0, this.mh);
      G.panBy.x = 0; G.panBy.y = 0; cam.centerOn(Math.round(this.cc.x), Math.round(this.cc.y)); return;
    }
    const tx = this.mw <= vw ? this.mw / 2 : clamp(p.x, vw / 2, this.mw - vw / 2), ty = this.mh <= vh ? this.mh / 2 : clamp(p.y - 8, vh / 2, this.mh - vh / 2);
    if (snap || !this.cc) this.cc = { x: tx, y: ty }; else { this.cc.x += (tx - this.cc.x) * .15; this.cc.y += (ty - this.cc.y) * .15; }
    cam.centerOn(Math.round(this.cc.x), Math.round(this.cc.y));
  }
  drawMe() {
    const p = this.me, d = p.dir || 'down';
    if (p.sitting && typeof heroSit === 'function') {
      const s = heroSit(G.outfit);
      this.meA.set(s, p.x, p.y, s.width / 2, s.height - 2, false, 10);
      return;
    }
    if (p.hoeT > 0 && typeof girlHoe === 'function') {
      const prog = 1 - p.hoeT / (p.hoeDur || 0.42);
      const tool = p.tool || 'hoe';
      const frames = HERO_ANIM.rows[tool].count;
      const hs = girlHoe(d, Math.min(frames - 1, Math.floor(prog * frames)), G.outfit, tool);
      this.meA.set(hs, p.x, p.y, hs.width / 2, hs.height - 2, false, 12);
      return;
    }
    const act = p.moving ? (p.running ? 'run' : 'walk') : 'idle';
    const fi = p.moving ? p.f : Math.floor(G.t * HERO_ANIM.rows.idle.fps);
    const s = hero(d, fi, G.outfit, act);
    this.meA.set(s, p.x, p.y, s.width / 2, s.height - 2, false, 12);
  }
  movePlayer(dt, solids, b) {
    const p = this.me;
    if (p.hoeT > 0) {
      p.hoeT = Math.max(0, p.hoeT - dt);
      if (!p.hoeT) p.tool = null;
      p.moving = false;
      p.running = false;
      this.doorLock = Math.max(0, this.doorLock - dt);
      return [0, 0];
    }
    const [ix, iy] = input(); p.moving = !!(ix || iy);
    p.running = p.moving && keys.has('shift');
    if (p.moving) {
      if (this._decorUseMouse) this._decorUseMouse = false;
      const sp = p.running ? 90 : 64, nx = p.x + ix * sp * dt, ny = p.y + iy * sp * dt;
      if (!hit(solids, nx, p.y, 4, 5) && nx > b.x0 && nx < b.x1) p.x = nx;
      if (!hit(solids, p.x, ny, 4, 5) && ny > b.y0 && ny < b.y1) p.y = ny;
      p.dir = Math.abs(ix) > Math.abs(iy) ? (ix < 0 ? 'left' : 'right') : iy < 0 ? 'up' : 'down';
      p.ft += dt * (p.running ? 10 : 8.5); p.f = Math.floor(p.ft) % HERO_ANIM.rows.walk.count;
      if (this.weather && this.weather.current?.kind === 'snow') {
        if (this._lastFx === null) { this._lastFx = p.x; this._lastFy = p.y; }
        const stepD = Math.hypot(p.x - this._lastFx, p.y - this._lastFy);
        if (stepD > 40) { this._lastFx = p.x; this._lastFy = p.y; }
        else {
          this._footDist += stepD;
          this._lastFx = p.x; this._lastFy = p.y;
          if (this._footDist >= 6.5) {
            this._footDist = 0;
            this._footSide *= -1;
            const perp = Math.abs(ix) > Math.abs(iy) ? [0, 1] : [1, 0];
            this.addFootprint(p.x + perp[0] * this._footSide * 2.2, p.y - 1 + perp[1] * this._footSide * 1.4, p.dir, false);
          }
        }
      }
    } else { p.f = 0; p.ft = 0; this._lastFx = null; this._lastFy = null; }
    this.doorLock = Math.max(0, this.doorLock - dt);
    return [ix, iy];
  }
  burst(x, y, n = 3) { for (let i = 0; i < n; i++) { const im = this.add.image(x + (Math.random() - .5) * 14, y - 14 - Math.random() * 6, texKey(this, heart())).setDepth(8e5); this.hearts.push({ im, vy: 14 + Math.random() * 10, life: 1.1 + Math.random() * .5 }); } }
  updateHearts(dt) {
    const hs = this.hearts;
    for (let i = hs.length - 1; i >= 0; i--) {
      const h = hs[i];
      h.im.y -= h.vy * dt;
      h.life -= dt;
      if (h.life <= 0) { h.im.destroy(); hs.splice(i, 1); }
      else h.im.setAlpha(clamp(h.life / .5, 0, 1));
    }
  }
  nameTag(list, maxd, nameOf) {
    const best = findNearest(list, this.me.x, this.me.y, maxd);
    if (best) { this.lbl.setTexture(texKey(this, labelCanvas(nameOf(best)))); this.lbl.setPosition(Math.round(best.x), Math.round(best.y - 30)).setVisible(true); } else this.lbl.setVisible(false);
    return best;
  }
}

export function moveDog(d, dt, sp, solids, b, nav) {
  const goalDx = d.gx - d.x, goalDy = d.gy - d.y;
  const goalDist = Math.hypot(goalDx, goalDy);
  if (goalDist < 3) { d._path = null; d._stuckT = 0; d._stuckCount = 0; return true; }

  // khởi tạo bộ theo dõi kẹt
  d._repathT = Math.max(0, (d._repathT || 0) - dt);
  d._stuckT = (d._stuckT || 0) + dt;
  if (d._stuckX === undefined) { d._stuckX = d.x; d._stuckY = d.y; }

  // nếu đường thẳng tới đích thoáng thì đi thẳng luôn cho mượt
  let tx = d.gx, ty = d.gy;
  const clear = lineClear(solids, d.x, d.y, d.gx, d.gy, hit, 3, 3, 6);
  if (clear) {
    d._path = null;
    d._pathIdx = 0;
  } else if (nav) {
    const goalMoved = d._pgx === undefined || Math.hypot(d.gx - d._pgx, d.gy - d._pgy) > 18;
    if ((!d._path || d._pathIdx >= d._path.length || goalMoved) && d._repathT <= 0) {
      d._path = findPath(nav, d.x, d.y, d.gx, d.gy, 900);
      d._pathIdx = 0;
      d._pgx = d.gx; d._pgy = d.gy;
      d._repathT = 0.45 + Math.random() * 0.25;
      if (!d._path || !d._path.length) return true;
    }
    if (d._path && d._pathIdx < d._path.length) {
      while (d._pathIdx < d._path.length && Math.hypot(d._path[d._pathIdx].x - d.x, d._path[d._pathIdx].y - d.y) < 5) {
        d._pathIdx++;
      }
      if (d._pathIdx >= d._path.length) { d._stuckT = 0; return true; }
      tx = d._path[d._pathIdx].x;
      ty = d._path[d._pathIdx].y;
    }
  }

  const dx = tx - d.x, dy = ty - d.y, l = Math.hypot(dx, dy);
  if (l < 0.5) return true;
  const step = Math.min(l, sp * dt);
  const nx = clamp(d.x + dx / l * step, b.x0, b.x1);
  const ny = clamp(d.y + dy / l * step, b.y0, b.y1);

  let moved = false;
  if (!hit(solids, nx, ny, 3, 3)) {
    d.x = nx; d.y = ny; moved = true;
  } else {
    // trượt dọc theo vật cản (X hoặc Y) thay vì đứng im
    if (!hit(solids, nx, d.y, 3, 3) && Math.abs(nx - d.x) > 0.05) { d.x = nx; moved = true; }
    if (!hit(solids, d.x, ny, 3, 3) && Math.abs(ny - d.y) > 0.05) { d.y = ny; moved = true; }
  }

  if (moved) {
    d.dir = Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    d.ft += dt * sp * .35; d.f = Math.floor(d.ft) % 4;
  } else {
    // bị kẹt ngay frame này -> xóa đường cũ để A* tìm vòng tránh
    d._path = null;
    d._repathT = Math.min(d._repathT, 0.1);
  }

  // phát hiện kẹt kéo dài (dậm chân tại chỗ)
  if (d._stuckT >= 0.65) {
    const prog = Math.hypot(d.x - d._stuckX, d.y - d._stuckY);
    d._stuckX = d.x; d._stuckY = d.y; d._stuckT = 0;
    if (prog < 2.2) {
      d._stuckCount = (d._stuckCount || 0) + 1;
      d._path = null;
      d._repathT = 0;
      if (d._stuckCount >= 2) { d._stuckCount = 0; return true; }
    } else {
      d._stuckCount = 0;
    }
  }
  return false;
}

