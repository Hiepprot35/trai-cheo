// Bãi biển: hình và toạ độ lấy từ BEACH (assets/codixel_beach/export, do export.cjs sinh).
// Người trong map là dân làng của game nên ba nhân vật vẽ sẵn trong bản tách không dùng ở đây.
// Câu cá nằm ở ../fx/maps/beach.js (ra biển mới tải); cảnh này chỉ cho nó biết đâu là nước và cất cá vào túi.
import { G, input } from '../core/data.js';
import { Economy } from '../systems/economy.js';
import { rollFish } from '../systems/fishData.js';
import { fishIcon } from '../systems/fishIcons.js';
import { attachMapFx } from '../systems/mapFx.js';
import { playFx } from '../systems/pixelfx.js';
import { SFX } from '../systems/sfx.js';
import { say, setUse, fade } from '../ui/ui.js';
import { renderBag } from '../ui/bag.js';
import { StationScene } from './base/StationScene.js';

const { width: W, height: H, fps: FPS, loopFrames: LOOP } = BEACH.map.map;
const [OX, OY] = BEACH.map.map.origin;
// đầu lối đất phía bắc: lối đi bộ từ trại sang, không còn ga tàu
const TRAIL = { x: 612, x0: 576, x1: 650, y: 40, exit: 14 };
const PIER = { x0: 298 + OX, x1: 326 + OX, y1: 262 + OY, hx0: 286 + OX, hx1: 340 + OX, hy1: 284 + OY };
const wave = (x, n) => (Math.PI * 2 * n * (x - OX)) / 384;
const shoreY = x => OY + 196 + 3 * Math.sin(wave(x, 2) + 2) + 1.6 * Math.sin(wave(x, 4) + 0.4);
const HUMANS = /^beach_(fisher|sitter|walker)/;

// độ sâu cố định cho những thứ nằm sát đất; còn lại xếp theo chân vật
const GROUND_DEPTH = { water: -9995, structFoam: -9650, propsFoam: -9650, charsFoam: -9400 };
const FLAT = /^beach_(shell|pebble|starfish|towel|rope_coil|islet|rock_islet|fence_short_shadow|fence_long_shadow)/;
const DEPTH = { beach_pier_under_shadow: -9750, beach_pier: -9700, beach_boat_rope: -9300, beach_boat: -9290, beach_sailboat: -9300, beach_chair: 152 + OY, beach_umbrella_canopy: 158 + OY };
const base = name => name.replace(/_sheet$/, '');

function depthOf(layer, item, i) {
  const name = base(item.asset);
  if (item.shadow && !DEPTH[name] && !FLAT.test(name)) return -9800;
  if (layer in GROUND_DEPTH) return GROUND_DEPTH[layer];
  if (DEPTH[name] != null) return DEPTH[name];
  if (name === 'beach_gull_fly') return 8e5;
  if (FLAT.test(name)) return -9400 + i * 0.001;
  const a = BEACH.map.assets[item.asset];
  return item.footY ?? (item.y ?? item.track[0][1]) + (a.height || a.frameHeight);
}

// ô va chạm: mặt nước (trừ cầu tàu) và chân các vật đặc
function beachSolids(items) {
  const out = [];
  for (let x = 0; x < W; x += 8) {
    const top = Math.round(shoreY(x + 4)) - 1, x1 = x + 8;
    const cut = (a, b, y0, y1) => { if (b > a) out.push({ x: a, y: y0, w: b - a, h: y1 - y0 }); };
    // chừa lối [lo, hi] trên cầu tàu, hai bên là nước
    const around = (lo, hi, y0, y1) => { cut(x, Math.min(x1, lo), y0, y1); cut(Math.max(x, hi), x1, y0, y1); };
    around(PIER.x0 - 1, PIER.x1 + 1, top, PIER.y1);
    around(PIER.hx0 + 2, PIER.hx1 - 2, PIER.y1, PIER.hy1);
    cut(x, x1, PIER.hy1, H);
  }
  for (const it of items) {
    const a = BEACH.map.assets[it.asset];
    if (/^beach_(rock_\d|bush)/.test(it.asset) && !it.shadow) out.push({ x: it.x + 2, y: it.y + a.height * 0.5, w: a.width - 4, h: a.height * 0.45 });
  }
  for (const [x, y] of [[62, 126], [456, 110], [490, 168], [176, 54], [-262, 40], [-190, 96], [-96, -40], [-40, 118], [-286, 150], [-150, -120], [30, -96], [128, -60], [372, -118], [446, -36], [560, 74], [636, -52], [700, 108], [786, 30], [590, 160], [748, -130], [-250, -70], [218, -140], [520, -130], [-200, -200], [90, -210], [400, -205], [680, -190], [-300, -160]]) out.push({ x: x + OX - 4, y: y + OY - 6, w: 8, h: 7 });
  out.push(
    { x: 191 + OX, y: 31 + OY, w: 45, h: 8 }, { x: 269 + OX, y: 31 + OY, w: 75, h: 8 },   // hàng rào hai bên lối đất
    { x: 132 + OX, y: 141 + OY, w: 5, h: 5 }, { x: 138 + OX, y: 148 + OY, w: 25, h: 6 },  // cán ô, ghế
    { x: 206 + OX, y: 114 + OY, w: 40, h: 7 },                                   // gỗ trôi
    { x: PIER.hx0 + 3, y: 268 + OY, w: 18, h: 8 },                          // thùng cá
  );
  return out;
}

// người ngồi: thân trên hạ xuống, bàn chân thả trước ghế (cùng cách với dáng ngồi của nhân vật chính)
let sitCache = null;
function sitting(sprite) {
  const base = guestSprite(sprite, 0, false, 'down');
  if (base.width < 40) return base; // ảnh chưa nạp xong
  if (sitCache) return sitCache;
  const c = document.createElement('canvas'), w = base.width, h = base.height;
  c.width = w; c.height = h; c._s = base._s;
  const g = c.getContext('2d');
  g.drawImage(base, 0, 0, w, h - 8, 0, 4, w, h - 8);
  g.drawImage(base, 0, h - 4, w, 4, 0, h - 4, w, 4);
  return (sitCache = c);
}

export class BeachScene extends StationScene {
  constructor() {
    super('Beach', {
      key: 'Beach', name: 'Bãi biển', stationName: 'Bãi biển', cover: true, groundY: 0,
      w: W, h: H, bg: '#31478f', rail: -99, station: TRAIL,
      bounds: { x0: 6, x1: W - 6, y0: 8, y1: H - 6 },
      shops: [], shopCatalogs: {},
      welcome: 'Đến bãi biển rồi! Câu cá ở mép nước hay cầu tàu; đi ngược lối đất lên trên là về trại.',
      getMap: () => this.beach,
    });
  }

  nearStation() { return false; }
  openQuickTrain() { say('Bãi biển không có ga: đi ngược lối đất phía bắc là về trại.', 3000); }
  arrive() {
    super.arrive();
    G.from = null;
    this.me.x = TRAIL.x; this.me.y = TRAIL.y; this.me.dir = 'down'; this.cam(true);
    if (G.ride) this.hopOn();
  }

  create() {
    const items = BEACH.map.layers.flatMap(l => l.items.map((it, i) => ({ ...it, layer: l.id, depth: depthOf(l.id, it, i) })))
      .filter(it => it.asset !== 'beach_ground' && !HUMANS.test(it.asset)); // nền đã là bg
    const npcs = [
      { name: 'Chú Câu Cá', sprite: 'lang_fisher', x: 329 + OX, y: 281 + OY, action: 'fish', lines: ['Suỵt, phao đang nhấp nháy đấy.', 'Đầu cầu này nước sâu, cá to hay lảng vảng.'] },
      { name: 'Cô Tắm Nắng', sprite: 'florist', x: 150 + OX, y: 157 + OY, action: 'sit', lines: ['Nằm dưới ô nghe sóng vỗ là hết mệt.', 'Nhớ đội nón nhé, nắng biển gắt lắm.'] },
      { name: 'Bé Nhặt Sò', sprite: 'shopper_girl', x: 372 + OX, y: 172 + OY, action: 'walk', path: [[372 + OX, 172 + OY], [440 + OX, 172 + OY]], speed: 14, lines: ['Em nhặt được con sao biển màu hồng này!', 'Vỏ sò áp vào tai nghe được tiếng sóng đó.'] },
    ];
    this.beach = {
      bg: this.groundCanvas(), props: [], seats: [], npcs, solids: beachSolids(items), glows: [],
      lighting: { mode: 'outdoor', glowMax: 0.5, dayTint: [255, 250, 242] },
      weather: { type: 'four_seasons', initial: 'summer_calm', autoCycle: true },
    };
    this.items = [];
    super.create();
    this.seasonGround.setVisible(false); // lớp phủ mùa sẽ nhuộm cả mặt biển
    this.items = items.map(it => {
      const im = this.add.image(it.x ?? 0, it.y ?? 0, it.asset, BEACH.map.assets[it.asset].frames ? 0 : undefined)
        .setOrigin(0).setDepth(it.depth);
      return { ...it, im };
    });
    this.rod = this.add.graphics().setDepth(281.5 + OY);
    this.addFishing();
    this.animate();
    this.mapImage ??= this.paintMap();
  }

  addFishing() {
    // thuyền neo chiếm mặt nước, không quăng phao vào đó được
    const boats = this.items.filter(it => /^beach_(boat|sailboat)$/.test(it.asset))
      .map(it => ({ x: it.x - 4, y: it.y - 4, w: it.im.width + 8, h: it.im.height + 8 }));
    const onPier = (x, y) => (y < PIER.y1 && x > PIER.x0 - 2 && x < PIER.x1 + 2) || (y >= PIER.y1 && y < PIER.hy1 + 2 && x > PIER.hx0 - 2 && x < PIER.hx1 + 2);
    this.fishing = attachMapFx(this, 'beach', {
      me: () => this.me,
      busy: () => G.modal,
      open: (x, y) => x > 10 && x < W - 10 && y > shoreY(x) + 10 && y < H - 10 && !onPier(x, y)
        && !boats.some(b => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h),
      deep: () => this.me.y > PIER.y1,
      roll: rollFish,
      icon: fishIcon,
      give: fish => { Economy.addItem(fish.id); renderBag(); },
      say,
      sound: name => SFX.play(name),
      playFx: (name, x, y, opts) => playFx(this, name, x, y, opts),
    });
    this.events.on('sleep', () => this.fishing()?.cancel());
  }

  mapDetail() {
    return {
      bg: this.mapImage,
      pins: [
        { x: TRAIL.x, y: 16, label: 'Lối về trại Chẻo', color: '#16a34a' },
        { x: 150, y: 140, label: 'Ô che nắng', color: '#dc2626' },
        { x: 312, y: 272, label: 'Cầu tàu', color: '#92400e' },
      ],
    };
  }

  act(kind) {
    const fishing = this.fishing?.();
    if (kind === 'use' && !G.modal && fishing) {
      if (fishing.active) return fishing.press();
      // đứng cạnh người thì E vẫn là nói chuyện
      if (!this.nearNpc() && fishing.cast()) return;
    }
    super.act(kind);
  }

  // ảnh cho bản đồ nhỏ (phím M): nền cộng mọi thứ đứng yên
  paintMap() {
    const c = this.groundCanvas(), g = c.getContext('2d');
    for (const it of [...this.items].sort((a, b) => a.depth - b.depth)) {
      if (it.track) continue;
      const f = it.im.frame;
      g.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, it.x, it.y, f.cutWidth, f.cutHeight);
    }
    return c;
  }

  // nền tĩnh dạng canvas để StationScene và bản đồ nhỏ (phím M) cùng dùng
  groundCanvas() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    c.getContext('2d').drawImage(this.textures.get('beach_ground').getSourceImage(), 0, 0);
    return c;
  }

  animate() {
    const t = Math.floor(G.t * FPS) % LOOP, p = this.me;
    for (const it of this.items) {
      let frame = it.frame || 0, { x, y, flip } = it;
      if (it.track) [x, y, frame, flip] = it.track[t % it.track.length];
      else if (it.seq) frame = it.seq[t % it.seq.length];
      it.im.setPosition(x, y).setFlipX(!!flip);
      if (BEACH.map.assets[it.asset].frames) it.im.setFrame(frame);
      // tán dừa và ô che mờ đi khi nhân vật đứng khuất sau
      if (!it.shadow && /^beach_(palm|umbrella_canopy)/.test(it.asset)) {
        const { width: w, height: h } = it.im;
        it.im.setAlpha(p.y < it.depth && p.x > x + 4 && p.x < x + w - 4 && p.y > y + 8 && p.y - 30 < y + h - 16 ? 0.55 : 1);
      }
    }
    // cần câu và dây, phao khớp với vòng gợn nước trong bản tách
    const k = t % 48, nibble = k >= 36 && k < 44 ? [1, 2, 0, 2, 1, 1, 0, 0][k - 36] : 0;
    const tip = [366 + OX, 248 + OY + nibble], float = [374 + OX, 284 + OY + (nibble ? 2 : 0)];
    this.rod.clear()
      .lineStyle(1, 0xe6bb70).lineBetween(332 + OX, 268 + OY, tip[0], tip[1])
      .lineStyle(1, 0xfdf6e0, 0.75).lineBetween(tip[0], tip[1], float[0], float[1])
      .fillStyle(0xe0574a).fillRect(float[0] - 1, float[1] - 1, 3, 1)
      .fillStyle(0xfff6e6).fillRect(float[0] - 1, float[1], 3, 1);
  }

  updateNpcs(dt) {
    super.updateNpcs(dt);
    for (const n of this.npcs) {
      if (n.action !== 'fish' && n.action !== 'sit') continue;
      const spr = n.action === 'fish' ? guestSprite(n.sprite, 0, false, 'side') : sitting(n.sprite);
      n.a.set(spr, n.x, n.y, spr.width / 2, spr.height - 2, false, 12);
    }
  }

  update(time, ms) {
    super.update(time, ms);
    this.animate();
    const p = this.me;
    if (!this.doorLock && !G.modal && input()[1] < -.3 && p.y < TRAIL.exit && p.x > TRAIL.x0 && p.x < TRAIL.x1) {
      this.doorLock = 2;
      G.ride = p.mounted;
      fade(() => { G.from = 'beach'; this.scene.switch('World'); });
    }
    const fishing = this.fishing?.();
    if (!fishing || (!fishing.active && this.nearNpc())) return;
    // bấm đi là thu cần ngay, kể cả khi đang vướng vật cản không nhúc nhích được
    const [ix, iy] = input();
    if ((ix || iy) && fishing.active && fishing.state !== 'catch') fishing.cancel();
    const label = fishing.label();
    if (label) setUse(label);
  }
}
