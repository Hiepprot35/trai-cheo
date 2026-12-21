import { W, H, N, IW, IH, clamp, hit, AWAKE, TINT, SKYK, G, saveOutfit, input, tickClock, moodW, pickW, texKey, buildWorld, buildRoom } from './data.js';
import { CW, CH, buildCafe } from './cafe.js';
import { RAIL_Y, trainImg } from './station.js';
import { JW, JH, JSTATION, JRAIL, JSHOPS, buildJapan } from './japan.js';
import { FW, FH, FSTATION, FRAIL, FSHOPS, buildFrance } from './france.js';
import { KW, KH, KSTATION, KRAIL, KSHOPS, buildKorea } from './korea.js';
import { OW, OH, OSTATION, ORAIL, OSHOPS, buildOffice, WorkLog, WORK_TASKS } from './office.js';
import { PLOTS, SEEDS, Garden, plantCanvas } from './garden.js';
import { Economy, SHOP_CATALOGS } from './economy.js';
import { Quests } from './quest.js';
import { buildNavGrid, findPath, lineClear } from './path.js';
import { UI, say, flash, setUse, fade, hud, openNotes, openView, openMenu, openShop, openFashionShop, openDogShop, rideTransition, setWeatherLabel, showComic, updateComic, hideComic, openDialogue } from './ui.js';
import { WeatherSystem } from './weather.js';

let world, room, cafe, japan, france, korea, office, worldNav, roomNav, cafeNav;
export function ensureAssets() {
  if (!world) {
    world = buildWorld(); room = buildRoom(); cafe = buildCafe();
    japan = buildJapan(); france = buildFrance(); korea = buildKorea(); office = buildOffice();
    worldNav = buildNavGrid(W, H, world.solids, OB, 16, 4);
    roomNav = buildNavGrid(IW, IH, room.solids, { x0: 14, x1: IW - 14, y0: 76, y1: IH - 12 }, 12, 4);
    cafeNav = buildNavGrid(CW, CH, cafe.solids, CB, 16, 4);
  }
}

const SPEAKER = {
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
};
const speakerOf = n => n.name || SPEAKER[n.sprite] || (n.outfit ? 'Người dạo phố' : 'Khách');

/* ---------- đồ dùng chung ---------- */
const glowCanvas = ([r, g, b]) => { const [c, x] = mk(64, 64), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r},${g},${b},.9)`); gr.addColorStop(.35, `rgba(${r},${g},${b},.4)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; };
const shadowCanvas = () => { const [c, x] = mk(24, 8); x.fillStyle = 'rgba(30,40,80,.26)'; x.fillRect(4, 0, 16, 8); x.fillRect(1, 2, 22, 4); x.fillRect(0, 3, 24, 2); return c; };
const labelCache = {};
const labelCanvas = n => labelCache[n] || (labelCache[n] = (() => { const t = pixText('Chẻo ' + n, '#fff6dc', 8, false), [c, x] = mk(t.width + 4, 11); R(x, '#3a2318', 1, 0, c.width - 2, 11); R(x, '#3a2318', 0, 1, c.width, 9); x.drawImage(t, 2, 1); return c; })());
const zoomFor = () => (innerWidth < 700 ? 1.5 : Math.max(2, Math.min(5, Math.floor(innerWidth / 420)))) * G.zoomAdj;
const rgbHex = c => (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]);

// một nhân vật = hình + bóng đổ; vẽ lại texture khi đổi khung
class Actor {
  constructor(scene) { this.sh = scene.add.image(0, 0, 'shadow').setOrigin(.5, .5); this.im = scene.add.image(0, 0, 'shadow'); this.key = ''; this.scene = scene; }
  set(canvas, x, y, fx, fy, flip, sw, scale = 1) {
    const k = texKey(this.scene, canvas);
    if (k !== this.key) { this.key = k; this.im.setTexture(k); this.im.setOrigin(fx / canvas.width, fy / canvas.height); }
    this.im.setFlipX(flip).setScale(scale).setPosition(Math.round(x), Math.round(y)).setDepth(y);
    this.sh.setPosition(Math.round(x), Math.round(y) - 1).setDisplaySize(sw * scale, sw * .3 * scale).setDepth(y - .5);
  }
  show(v) { this.im.setVisible(v); this.sh.setVisible(v); }
}
const DOG_SCALE = 0.78;

// mỗi cảnh dùng chung phần camera, màu theo giờ, ánh sáng, thoại truyện tranh và người chơi
class Base extends Phaser.Scene {
  initBase(w, h) {
    this.mw = w; this.mh = h; this.cc = null;
    this.cameras.main.setZoom(zoomFor());
    this.scale.on('resize', () => { this.cameras.main.setZoom(zoomFor()); this.fitTint(); });
    this.tint = this.add.rectangle(0, 0, 30000, 30000, 0xffffff).setBlendMode(Phaser.BlendModes.MULTIPLY).setScrollFactor(0).setDepth(9e5);
    this.fitTint();
    this.me = { x: 0, y: 0, dir: 'down', f: 0, ft: 0, moving: false };
    this.meA = new Actor(this);
    this.hearts = [];
    this.lbl = this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(8e5).setVisible(false);
    this.hudT = 0; this.doorLock = 0;
  }
  fitTint() { const c = this.cameras.main; this.tint.setPosition(c.width / 2, c.height / 2); if (this.weather) this.weather.fitOverlay(); }
  initWeather(map) {
    this.weather = new WeatherSystem(this, {
      ...map.weather,
      onChange: preset => {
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
    setWeatherLabel(this.weather && this.weather.stateLabel ? this.weather.stateLabel : 'Trong nhà');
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
      openDialogue(n.script, () => {
        Economy.earn(5);
        say(`Đã hoàn tất trao đổi với ${speakerOf(n)} (+5 Xu)!`, 2400);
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
  updateWeather(dt) {
    if (this.weather) this.weather.update(dt, G.t);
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
  updateLighting() {
    const cfg = this.lightCfg;
    if (cfg.mode === 'indoor') {
      this.tint.setFillStyle(cfg.tint);
      if (cfg.flicker && this.glows[0]) {
        const fl = 1 + Math.sin(G.t * 9) * .06 + Math.sin(G.t * 17) * .04;
        this.glows[0].setDisplaySize(144 * fl, 144 * fl);
      }
      return;
    }
    const base = track(TINT, G.h);
    const col = cfg.dayTint ? base.map((v, i) => v * (cfg.dayTint[i] / 255)) : base;
    const night = clamp((1 - (base[0] + base[1] + base[2]) / 765 - .12) * 2.2, 0, 1);
    this.tint.setFillStyle(rgbHex(col));
    const alpha = cfg.glowOffset + night * (cfg.glowMax - cfg.glowOffset);
    for (const g of this.glows) g.setAlpha(alpha);
  }
  cam(snap) {
    const cam = this.cameras.main; cam.setZoom(zoomFor());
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
    const p = this.me, s = girl(p.dir === 'left' || p.dir === 'right' ? 'side' : p.dir, p.f, G.outfit);
    this.meA.set(s, p.x, p.y, 11, 34, p.dir === 'left', 12);
  }
  movePlayer(dt, solids, b) {
    const p = this.me, [ix, iy] = input(); p.moving = !!(ix || iy);
    if (p.moving) {
      const sp = 64, nx = p.x + ix * sp * dt, ny = p.y + iy * sp * dt;
      if (!hit(solids, nx, p.y, 4, 5) && nx > b.x0 && nx < b.x1) p.x = nx;
      if (!hit(solids, p.x, ny, 4, 5) && ny > b.y0 && ny < b.y1) p.y = ny;
      p.dir = Math.abs(ix) > Math.abs(iy) ? (ix < 0 ? 'left' : 'right') : iy < 0 ? 'up' : 'down';
      p.ft += dt * 8; p.f = Math.floor(p.ft) % 4;
    } else { p.f = 0; p.ft = 0; }
    this.doorLock = Math.max(0, this.doorLock - dt);
    return [ix, iy];
  }
  burst(x, y, n = 3) { for (let i = 0; i < n; i++) { const im = this.add.image(x + (Math.random() - .5) * 14, y - 14 - Math.random() * 6, texKey(this, heart())).setDepth(8e5); this.hearts.push({ im, vy: 14 + Math.random() * 10, life: 1.1 + Math.random() * .5 }); } }
  updateHearts(dt) { for (const h of this.hearts) { h.im.y -= h.vy * dt; h.life -= dt; h.im.setAlpha(clamp(h.life / .5, 0, 1)); } this.hearts = this.hearts.filter(h => { if (h.life <= 0) { h.im.destroy(); return false; } return true; }); }
  nameTag(list, maxd, nameOf) {
    let best = null, bd = maxd; for (const d of list) { const dd = Math.hypot(d.x - this.me.x, d.y - this.me.y); if (dd < bd) { bd = dd; best = d; } }
    if (best) { this.lbl.setTexture(texKey(this, labelCanvas(nameOf(best)))); this.lbl.setPosition(Math.round(best.x), Math.round(best.y - 30)).setVisible(true); } else this.lbl.setVisible(false);
    return best;
  }
}

/* ======================= NGOÀI SÂN ======================= */
const OB = { x0: 16, x1: W - 16, y0: 50, y1: H - 10 };
const PB = { x0: 14, x1: W - 14, y0: 52, y1: H - 8 };

function moveDog(d, dt, sp, solids, b, nav) {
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
  } else if (nav) {
    const goalMoved = d._pgx === undefined || Math.hypot(d.gx - d._pgx, d.gy - d._pgy) > 18;
    if ((!d._path || !d._path.length || goalMoved) && d._repathT <= 0) {
      d._path = findPath(nav, d.x, d.y, d.gx, d.gy, 900);
      d._pgx = d.gx; d._pgy = d.gy;
      d._repathT = 0.45 + Math.random() * 0.25;
      if (!d._path || !d._path.length) return true;
    }
    if (d._path && d._path.length) {
      while (d._path.length && Math.hypot(d._path[0].x - d.x, d._path[0].y - d.y) < 5) {
        d._path.shift();
      }
      if (!d._path.length) { d._stuckT = 0; return true; }
      tx = d._path[0].x;
      ty = d._path[0].y;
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

export class WorldScene extends Base {
  constructor() { super('World'); }
  create() {
    this.initBase(W, H);
    this.textures.addCanvas('shadow', shadowCanvas());
    this.add.image(0, 0, texKey(this, world.ground)).setOrigin(0).setDepth(-1e4);
    for (const p of world.props) this.add.image(p.x, p.y, texKey(this, p.img)).setOrigin(0).setDepth(p.sy);
    this.initLighting(world);
    this.initWeather(world);
    const tc = trainImg(); this.train = { w: tc.width, x: -tc.width, wait: 3, next: 0, im: this.add.image(0, RAIL_Y + 4, texKey(this, tc)).setOrigin(1, 1).setDepth(RAIL_Y + 6) };
    this.dogs = []; this.dogA = [];
    this.syncDogs();
    // 7 bé Chẻo trưng bày đi qua lại trong sân chuồng rộng (không tính vào số bé sở hữu)
    const dispCfg = [
      { x: 136, y: 632, model: 0, hat: true, sm: 0, sp: 16 },
      { x: 186, y: 654, model: 1, hat: false, sm: 1, sp: 19 },
      { x: 238, y: 626, model: 2, hat: true, sm: 5, sp: 14 },
      { x: 282, y: 660, model: 0, hat: false, sm: 2, sp: 18 },
      { x: 326, y: 634, model: 1, hat: true, sm: 3, sp: 17 },
      { x: 368, y: 652, model: 2, hat: false, sm: 4, sp: 13 },
      { x: 214, y: 668, model: 0, hat: true, sm: 0, sp: 15 },
    ];
    this.displayDogs = dispCfg.map((c, idx) => ({
      i: idx, label: 'Mẫu ' + (idx + 1),
      x: c.x, y: c.y, gx: c.x + (idx % 2 ? -40 : 40), gy: c.y,
      dir: idx % 2 ? 'left' : 'right', pose: 'walk', f: 0, ft: 0,
      timer: 1 + idx * .4, model: c.model, sm: c.sm, hat: c.hat,
      happy: 0, speed: c.sp,
    }));
    this.displayDogA = this.displayDogs.map(() => new Actor(this));
    // 5 NPC khách đứng quanh hàng rào xem Chẻo và bình luận kiểu truyện tranh
    const visitorCfg = [
      {
        name: 'Anh Minh', sprite: 'guy', x: 138, y: 514, action: 'wave',
        lines: [
          'Ủa mấy con Chẻo này béo dữ vậy, cho ăn cái gì thế?',
          'Bụng tròn xoe như cái bánh chưng luôn á!',
          'Con đội nón Noel kia chắc ăn hết phần cả chuồng rồi!',
          'Trông nó lạch bạch đi qua đi lại mắc cười xỉu!',
          'Cho xin công thức nuôi béo như vầy với chủ trại ơi!',
        ],
      },
      {
        name: 'Chị Lan', sprite: 'glasses', x: 196, y: 514, action: 'chat',
        lines: [
          'Con nằm kia nhìn như cục bông gòn biết thở vậy trời!',
          'Mắt long lanh thế kia ai mà cầm lòng được…',
          '400 Xu một bé hả? Để đi hái thêm hoa gom tiền mới được.',
          'Nuôi một con thôi thì cô đơn lắm, phải sắm đủ bộ 3 mới đã!',
          'Trông mặt ngơ ngác đáng yêu không chịu nổi luôn á.',
        ],
      },
      {
        name: 'Sophie', sprite: 'blonde', x: 314, y: 514, action: 'wave',
        lines: [
          'Trời ơi, mấy bé Chẻo này mập ú mập ụ cưng quá đi!',
          'Chụp tấm ảnh check-in với mấy cục mỡ di động này thôi!',
          'Bé béo béo bên phải mới quay sang nhìn mình kìa!',
          'Ở Paris không có trại Chẻo nào béo tròn thế này đâu.',
          'Ui cái đuôi ngắn ngủn vẫy tít mù kìa!',
        ],
      },
      {
        name: 'Lucas', sprite: 'blondGuy', x: 376, y: 514, action: 'music',
        lines: [
          'Ôi bé này lăn chứ không phải đi nữa rồi!',
          'Đứa nào đặt tên là Chẻo nghe vừa cưng vừa béo vậy?',
          'Hôm nay lạnh thế mà mấy bé vẫn lông xù ấm áp ghê.',
          'Nghe nói vuốt ve mấy bé là được thưởng Xu đấy!',
          'Sao càng béo nhìn lại càng muốn bế về nhà vậy trời!',
        ],
      },
      {
        name: 'Cô Camille', sprite: 'frenchLady', x: 444, y: 616, action: 'chat',
        lines: [
          'Ngủ say tới mức không biết trời trăng gì luôn kìa.',
          'Mình đứng ngắm từ nãy giờ mà quên mất giờ lên tàu rồi…',
          'Chuồng rộng hẳn ra nên mấy bé chạy nhảy vui ghê ha.',
          'Cẩn thận nhé, lỡ bước vào đây là không muốn về nữa đâu!',
          'Chẻo lớn mặt to kia trông như ông cụ non dễ thương thật.',
        ],
      },
    ];
    this.visitors = visitorCfg.map((v, i) => ({
      ...v,
      a: new Actor(this),
      ic: this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(7e5).setVisible(false),
      flip: false, timer: 1 + i * .7, actOn: true, hop: 0, phase: i * 1.4,
      saidAt: -15 + i * 2.5, ambientCd: 7, ambientDist: 68, _lastLine: -1,
    }));
    this.sitW = moodW(3); this.sleepW = moodW(6); this.nextMood = 0; this.ball = null;
    this.plotA = PLOTS.map(() => this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setVisible(false)); this.plotKey = PLOTS.map(() => '');
    this.ballA = new Actor(this); this.ballA.show(false);
    this.me.x = 768; this.me.y = 342;
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
  }
  pickDogSpot(i) {
    if (i === 0 && !hit(world.solids, 746, 356, 5, 5)) return [746, 356];
    let x = 256, y = 636, k = 0;
    do {
      const inYard = k < 30;
      x = inYard ? 112 + Math.random() * 286 : 200 + Math.random() * 1130;
      y = inYard ? 618 + Math.random() * 52 : 300 + Math.random() * 480;
      k++;
    } while (hit(world.solids, x, y, 5, 5) && k < 60);
    return [x, y];
  }
  spawnDog(info, i, px, py) {
    const [x, y] = px !== undefined && py !== undefined ? [px, py] : this.pickDogSpot(i);
    const d = {
      i, x, y, sx: x, sy: y,
      dir: 'down', pose: 'sit', f: 0, ft: 0,
      timer: 1 + Math.random() * 4,
      gx: x, gy: y,
      model: [0, 1, 2].includes(info?.model) ? info.model : 0,
      sm: Number.isInteger(info?.sm) ? info.sm : (i * 5) % 6,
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
      if (hit(world.solids, sx, sy, 5, 5)) [sx, sy] = this.pickDogSpot(idx);
      const d = this.spawnDog(dog, idx, sx, sy);
      d.happy = 4;
      this.burst(d.x, d.y, 5);
      hud(this.dogs.filter(x => x.pose !== 'sleep').length, this.dogs.length);
    });
  }
  arrive(first) {
    UI.act = k => this.act(k);
    this.syncSceneUI('Trại Chẻo');
    UI.openDogShop = () => this.openAdopt();
    this.syncDogs();
    const c = this.cameras.main; c.setZoom(zoomFor()); this.fitTint();
    if (!first && G.from === 'rail') { const t = G.railTo; G.from = null; this.me.x = t.x; this.me.y = t.y; this.me.dir = 'down'; this.doorLock = .8; say(`Tàu đã đến ${t.name}. Hẹn gặp lại!`, 3200); }
    else if (!first) { const d = G.from === 'cafe' ? world.cafeDoor : world.door; G.from = null; this.me.x = d.x; this.me.y = d.base + 16; this.me.dir = 'down'; this.doorLock = .8; }
    this.cam(true);
    if (first) say('Chào mừng đến trại Chẻo! Bạn có 1 bé Chẻo, kiếm 400 Xu để nhận nuôi thêm nhé', 4600);
  }
  nearKennel() {
    const p = this.me;
    return Math.abs(p.x - 256) < 32 && p.y > 504 && p.y < 548;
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
    const p = this.me, d = world.door, c = world.cafeDoor, b = world.board;
    if (Math.abs(p.x - d.x) < 14 && p.y > d.base && p.y < d.base + 14) return 'door';
    if (Math.abs(p.x - c.x) < 14 && p.y > c.base && p.y < c.base + 14) return 'cafe';
    if (Math.hypot(p.x - b.x, p.y - b.y) < 30) return 'board';
    if (this.nearKennel()) return 'kennel';
    return null;
  }
  nearStation() { for (const st of world.stations) if (Math.abs(this.me.x - st.x) < 62 && this.me.y > RAIL_Y - 28 && this.me.y < RAIL_Y - 6) return st; return null; }
  ride(st) {
    const dests = [
      { name: 'Nhật Bản: núi Phú Sĩ', desc: 'Hoa anh đào, chùa ba tầng và phố Shōtengai', scene: 'Japan', label: 'Nhật Bản' },
      { name: 'Pháp: Paris', desc: 'Tháp Eiffel, đài phun nước, sông Seine và tiệm bánh', scene: 'France', label: 'Paris, Pháp' },
      { name: 'Hàn Quốc: Seoul', desc: 'Tháp Namsan, nhà Hanok, cây ngân hạnh vàng và Myeongdong', scene: 'Korea', label: 'Seoul, Hàn Quốc' },
      { name: 'Văn phòng (Office)', desc: 'Chủ tịch, Trưởng phòng, HRM & Team Lead', scene: 'Office', label: 'Văn phòng' },
    ];
    openMenu([...world.stations.filter(o => o !== st).map(o => ({ ...o, reply: '' })), ...dests], it => {
      this.doorLock = 2;
      if (it.scene) return rideTransition(st.name, it.label, () => this.scene.switch(it.scene));
      rideTransition(st.name, it.name, () => {
        this.me.x = it.x; this.me.y = it.y; this.me.dir = 'down'; this.cam(true);
        say(`Tàu đã đến ${it.name}. Hẹn gặp lại!`, 3200);
      });
    }, 'Đi tàu từ ' + st.name, 'Lên tàu');
  }
  updateTrain(dt) {
    const t = this.train, stops = world.stations.map(s => s.x + t.w / 2 - 20);
    if (t.wait > 0) t.wait -= dt;
    else {
      const goal = t.next < stops.length ? stops[t.next] : W + t.w + 40;
      const d = goal - t.x, v = Math.min(130, d * 1.4 + 10);
      t.x += Math.min(d, v * dt);
      if (d < 1) { if (t.next < stops.length) { t.wait = 6; t.next++; } else { t.x = -t.w; t.next = 0; t.wait = 14; } }
    }
    t.im.setX(Math.round(t.x));
  }
  nearest(maxd) { let best = null, bd = maxd; for (const d of this.dogs) { const dd = Math.hypot(d.x - this.me.x, d.y - this.me.y); if (dd < bd) { bd = dd; best = d; } } return best; }
  nearPlot() { let best = -1, bd = 18; PLOTS.forEach((p, i) => { const d = Math.hypot(p.x - this.me.x, p.y - this.me.y); if (d < bd) { bd = d; best = i; } }); return best; }
  plotLabel(i) { const st = Garden.stage(i); return st < 0 ? 'Trồng cây (E)' : st === 2 ? 'Hái hoa (E)' : `Cây đang lớn, còn ${Garden.left(i)} giây`; }
  plotAct(i) {
    const st = Garden.stage(i);
    if (st < 0) return openMenu(SEEDS, s => { Garden.plant(i, s.kind); say(`Đã trồng ${s.name.toLowerCase()}. Chờ vài phút nhé!`); }, 'Chọn hạt giống', 'Trồng');
    if (st === 2) {
      Garden.harvest(i);
      Economy.addItem('flower', 1);
      Economy.earn(15);
      Quests.progress('harvest', 1);
      return say(`Hái được hoa tươi (+15 Xu & cất vào Túi đồ)!`, 2800);
    }
    say(`Cây đang lớn, còn ${Garden.left(i)} giây nữa là nở`);
  }
  refreshPlots() {
    PLOTS.forEach((p, i) => {
      const im = this.plotA[i], st = Garden.stage(i);
      if (st < 0) return im.setVisible(false);
      const kind = Garden.data.slots[i].kind, key = kind + st;
      if (this.plotKey[i] !== key) { this.plotKey[i] = key; im.setTexture(texKey(this, plantCanvas(kind, st))); }
      im.setPosition(p.x, p.y).setVisible(true).setDepth(p.y + 1);
    });
  }
  updateDisplayDogs(dt) {
    const YB = { x0: 108, x1: 404, y0: 616, y1: 672 };
    for (const d of this.displayDogs) {
      d.happy = Math.max(0, d.happy - dt);
      if (d.pose === 'walk') {
        if (moveDog(d, dt, d.speed, world.solids, YB, worldNav)) {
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
      if (v.timer <= 0) { v.actOn = !v.actOn; v.timer = v.actOn ? 2.4 + Math.random() * 2 : 1.5 + Math.random() * 2.5; }
      let dy = 0;
      const showIcon = v.actOn || dist < 48;
      if (v.action === 'wave' && dist < 48) { v.flip = this.me.x < v.x; dy = -Math.abs(Math.sin(G.t * 8 + v.phase)) * 1.2; }
      else if (v.action === 'music' && v.actOn) dy = Math.sin(G.t * 4 + v.phase) < 0 ? -1 : 0;
      else if (v.x > 420) v.flip = true; // Cô Camille quay mặt vào chuồng Chẻo
      if (v.hop > 0) dy -= Math.sin((v.hop / .35) * Math.PI) * 3;
      const spr = guestSprite(v.sprite);
      v.a.set(spr, v.x, v.y + dy, 11, 34, v.flip, 12);
      if (showIcon && ['chat', 'music', 'wave'].includes(v.action)) {
        const ic = cafeActIcon(v.action, frame);
        v.ic.setTexture(texKey(this, ic)).setPosition(Math.round(v.x), Math.round(v.y - 36 + dy - Math.sin(G.t * 3 + v.phase) * 1.2)).setVisible(true);
      } else v.ic.setVisible(false);
    }
  }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      const n = this.near(); if (n === 'door') return this.goHome(); if (n === 'cafe') return this.goCafe(); if (n === 'board') return openNotes(); if (n === 'kennel') return this.openAdopt();
      const vis = this.nearVisitor(); if (vis) return this.talkNpc(vis);
      const st = this.nearStation(); if (st) return this.ride(st);
      const pi = this.nearPlot(); if (pi >= 0) return this.plotAct(pi);
      kind = 'pet';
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
      d.happy = 3; G.pets++; Economy.earn(3); this.burst(d.x, d.y, 4);
      Quests.progress('pet', 1);
      if (d.pose === 'sleep') say('Chẻo #' + (d.i + 1) + ' đang ngủ, mơ thấy được vuốt ve… (+3 Xu)');
      else say(['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)'][G.pets % 4]);
      if (d.pose === 'sleep') d.rank = 0; d.timer = 3; if (d.pose === 'walk') d.pose = 'sit';
    } else if (kind === 'ball') {
      if (this.ball && this.ball.state !== 'rest') return;
      const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[this.me.dir];
      let bx = this.me.x, by = this.me.y;
      for (let s = 0; s < 80; s += 4) { if (hit(world.solids, bx + v[0] * 4, by + v[1] * 4, 2, 2)) break; bx += v[0] * 4; by += v[1] * 4; }
      this.ball = { x: bx, y: by, from: [this.me.x, this.me.y], tt: 0, state: 'fly', dog: null }; this.ballA.show(true);
      say('Bóng bay!');
    } else if (kind === 'call') {
      callAudio.currentTime = 0; callAudio.play().catch(() => { });
      say('Chẻo ơi!', 1800); G.callUntil = G.t + 16;
      let n = 0; for (const d of this.dogs) if (d.pose !== 'sleep' && Math.hypot(d.x - this.me.x, d.y - this.me.y) < 560) { d.follow = true; n++; }
      if (!n) say('Đêm rồi, các bé đang ngủ hết…'); else setTimeout(() => say(n + ' bé đang chạy đến!', 2200), 1600);
    }
  }
  goHome() { this.doorLock = 2; fade(() => { this.scene.switch('House'); }); }
  goCafe() { this.doorLock = 2; fade(() => { this.scene.switch('Cafe'); }); }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const [ix, iy] = this.movePlayer(dt, world.solids, PB);
    const n = this.near();
    if (!this.doorLock && n === 'door' && iy < -.3) this.goHome();
    if (!this.doorLock && n === 'cafe' && iy < -.3) this.goCafe();
    const pi = this.nearPlot(), vis = this.nearVisitor();
    setUse(n === 'door' ? 'Vào nhà (E)' : n === 'cafe' ? 'Vào quán cà phê (E)' : n === 'board' ? 'Xem bảng note (E)' : n === 'kennel' ? 'Nhận nuôi Chẻo - 400 Xu (E)' : vis ? 'Nói chuyện (E)' : this.nearStation() ? 'Đi tàu (E)' : pi >= 0 ? this.plotLabel(pi) : null);
    this.updateTrain(dt);
    this.updateDogs(dt);
    this.updateDisplayDogs(dt);
    this.updateVisitors(dt);
    this.checkAmbientComic(this.visitors);
    this.drawMe();
    for (let i = 0; i < this.dogs.length; i++) this.drawDog(this.dogs[i], this.dogA[i]);
    for (let i = 0; i < this.displayDogs.length; i++) this.drawDog(this.displayDogs[i], this.displayDogA[i]);
    this.drawBall();
    this.refreshPlots();
    this.nameTag(this.dogs, 44, d => d.i + 1);
    this.updateHearts(dt);
    this.cam(false);
    this.updateWeather(dt);
    this.updateLighting();
    this.updateComic();
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; hud(this.dogs.filter(d => d.pose !== 'sleep').length, this.dogs.length); }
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
        if (far > 5) { d.pose = 'walk'; if (moveDog(d, dt, Math.min(46, 16 + far * .5), world.solids, OB, worldNav)) d.pose = 'sit'; } else d.pose = 'sit';
        continue;
      }
      if (!awake && !d.happy) {
        if (Math.hypot(d.sx - d.x, d.sy - d.y) > 4) { d.pose = 'walk'; d.gx = d.sx; d.gy = d.sy; if (moveDog(d, dt, 22, world.solids, OB, worldNav)) { d.sx = d.x; d.sy = d.y; } }
        else { d.pose = 'sleep'; d.ft += dt * .6; d.f = Math.floor(d.ft * 1.3) % 2; }
        continue;
      }
      if (d.pose === 'sleep') { d.pose = 'sit'; d.timer = 1 + Math.random() * 3; }
      if (d.pose === 'walk') { if (moveDog(d, dt, d.speed, world.solids, OB, worldNav)) { d.pose = 'sit'; d.timer = 2 + Math.random() * 7; } }
      else { d.timer -= dt; d.f = 0; if (d.timer <= 0) { if (Math.random() < .55) { let ok = false; for (let t = 0; t < 10; t++) { const a = Math.random() * 6.28, r = 20 + Math.random() * 90, tx = clamp(d.sx + Math.cos(a) * r, 30, W - 30), ty = clamp(d.sy + Math.sin(a) * r * .7, 60, H - 20); if (!hit(world.solids, tx, ty, 5, 5)) { d.gx = tx; d.gy = ty; ok = true; break; } } if (ok) d.pose = 'walk'; else d.timer = 1 + Math.random() * 2; } else d.timer = 2 + Math.random() * 6; } }
    }
    for (const d of this.dogs) if (d._p !== d.pose) { d._p = d.pose; if (d.pose === 'sleep') d.sm = pickW(this.sleepW); }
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
    if (d.fetch === 1) { d.gx = ball.x; d.gy = ball.y; d.pose = 'walk'; moveDog(d, dt, 64, world.solids, OB, worldNav); d.ft += dt * 6; d.f = Math.floor(d.ft) % 4; if (Math.hypot(d.x - ball.x, d.y - ball.y) < 5) { d.fetch = 2; ball.state = 'carry'; } }
    else if (d.fetch === 2) {
      d.gx = me.x; d.gy = me.y + 6; d.pose = 'walk'; moveDog(d, dt, 58, world.solids, OB, worldNav); d.ft += dt * 6; d.f = Math.floor(d.ft) % 4;
      ball.x = d.x + (d.dir === 'left' ? -5 : d.dir === 'right' ? 5 : 0); ball.y = d.y - 3;
      if (Math.hypot(d.x - me.x, d.y - me.y - 6) < 16) {
        d.fetch = 0; d.pose = 'sit'; d.timer = 3; d.happy = 3; this.burst(d.x, d.y, 3);
        Economy.earn(10);
        Quests.progress('fetch', 1);
        say('Giỏi quá! Chẻo #' + (d.i + 1) + ' nhặt bóng về rồi (+10 Xu)');
        this.ball = null; this.ballA.show(false);
      }
    }
    if (this.ball && this.ball.state !== 'fly' && t - (this.ball.t0 || t) > 18) { if (this.ball.dog) { this.ball.dog.fetch = 0; this.ball.dog.pose = 'sit'; } this.ball = null; this.ballA.show(false); }
  }
}

/* ======================= TRONG NHÀ ======================= */
const IB = { x0: 12, x1: IW - 12, y0: 72, y1: IH - 1 };
const VIEW = [
  { x: 66, y: 76, label: 'Xem ảnh (E)', title: 'Ảnh treo tường', caption: 'Ảnh chụp hồi mới về trại, Chẻo vẫn ngồi đúng chỗ này.', photo: 0 },
  { x: 208, y: 76, label: 'Xem ảnh (E)', title: 'Ảnh treo tường', caption: 'Chú lớn mặt to, lúc nào cũng thích nằm gần lò sưởi.', photo: 2 },
  { x: 56, y: 76, label: 'Nhìn ra cửa sổ (E)', title: 'Cửa sổ', window: true },
  { x: 236, y: 76, label: 'Nhìn ra cửa sổ (E)', title: 'Cửa sổ', window: true },
];
const drawPhoto = (ctx, model) => {
  const w = ctx.canvas.width, h = ctx.canvas.height, s = dogSprite('sit', 'down', 0, 1, false, false, model);
  ctx.fillStyle = '#f4ead3'; ctx.fillRect(0, 0, w, h);
  const k = Math.max(1, Math.floor(Math.min(w / s.c.width, h / s.c.height) * .8));
  ctx.drawImage(s.c, Math.round((w - s.c.width * k) / 2), Math.round((h - s.c.height * k) / 2), s.c.width * k, s.c.height * k);
};
const drawWindow = (ctx, t) => {
  const w = ctx.canvas.width, h = ctx.canvas.height, sky = track(SKYK, G.h).map(Math.round), gy = 92;
  ctx.fillStyle = `rgb(${sky})`; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#2e4f63';
  for (let i = 0; i < 14; i++) { const x = i * 19 - 4 + (i * 7) % 5, ph = 26 + (i * 17) % 20; ctx.beginPath(); ctx.moveTo(x - 9, gy); ctx.lineTo(x, gy - ph); ctx.lineTo(x + 9, gy); ctx.fill(); }
  ctx.drawImage(world.ground, 560, 440, 120, 45, 0, gy, w, h - gy);
  const dim = (1 - (sky[0] + sky[1] + sky[2]) / 765) * .5;
  ctx.fillStyle = `rgba(20,30,60,${dim.toFixed(3)})`; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 70; i++) { const fx = (i * 131 + t * (12 + (i % 5) * 4)) % w, fy = (i * 71 + t * (16 + (i % 4) * 5)) % h; ctx.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
  ctx.fillStyle = '#5f3b22'; ctx.strokeStyle = '#5f3b22'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6);
  ctx.fillRect(w / 2 - 2, 0, 4, h); ctx.fillRect(0, h / 2 - 2, w, 4);
};
export class HouseScene extends Base {
  constructor() { super('House'); }
  create() {
    this.initBase(IW, IH);
    this.cameras.main.setBackgroundColor('#2a1a12');
    this.add.image(0, 0, texKey(this, room.bg)).setOrigin(0).setDepth(-1e4);
    for (const p of room.props) this.add.image(p.x, p.y, texKey(this, p.img)).setOrigin(0).setDepth(p.sy);
    this.initLighting(room);
    this.gfx = this.add.graphics().setDepth(-9e3);
    this.indoor = [
      { x: 36, y: 168, pose: 'sleep', hat: true, n: 3 }, { x: 70, y: 176, pose: 'sleep', hat: false, n: 17 }, { x: 102, y: 168, pose: 'sleep', hat: true, n: 41 },
      { x: 112, y: 100, pose: 'sit', hat: true, n: 8 }, { x: 160, y: 104, pose: 'sit', hat: false, n: 25 },
      { x: 150, y: 140, pose: 'walk', hat: true, n: 52, wander: true }, { x: 70, y: 150, pose: 'walk', hat: false, n: 66, wander: true },
    ].map(d => ({ dir: 'down', f: 0, ft: 0, happy: 0, timer: 1, gx: d.x, gy: d.y, speed: 12, model: 0, sm: 1, ...d }));
    this.dogA = this.indoor.map(() => new Actor(this));
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
  }
  arrive() {
    UI.act = k => this.act(k);
    this.syncSceneUI('Nhà Chẻo');
    for (const d of this.indoor) { d.sm = [1, 2, 3, 4, 5][Math.floor(Math.random() * 5)]; d.model = Math.floor(Math.random() * 3); }
    this.me.x = IW / 2; this.me.y = IH - 14; this.me.dir = 'up'; this.doorLock = .8;
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    say('Ấm quá! Lò sưởi đang cháy, mấy bé đang ngủ trên đệm');
  }
  nearBed() { return Math.hypot(this.me.x - room.bed.x, this.me.y - room.bed.y) < 22; }
  nearView() { return VIEW.find(v => Math.hypot(this.me.x - v.x, this.me.y - v.y) < 10) || null; }
  look(v) {
    if (v.window) {
      const night = G.h < 6 || G.h > 19;
      openView(v.title, night ? 'Đêm yên tĩnh, đèn ngoài sân còn sáng, tuyết vẫn rơi.' : 'Sân trại trắng xoá, các bé đang chạy quanh đống tuyết.', (ctx, t) => drawWindow(ctx, t));
    } else openView(v.title, v.caption, ctx => drawPhoto(ctx, v.photo));
  }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') { if (this.nearBed()) return this.sleep(); const v = this.nearView(); if (v) return this.look(v); kind = 'pet'; }
    flash(kind);
    if (kind === 'pet') {
      const d = this.nearTo(30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      d.happy = 3; G.pets++; Economy.earn(3); this.burst(d.x, d.y, 4);
      Quests.progress('pet', 1);
      say(['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)'][G.pets % 4]);
    } else if (kind === 'ball') say('Ra sân chơi bóng nhé, trong nhà chật lắm');
    else if (kind === 'call') { callAudio.currentTime = 0; callAudio.play().catch(() => { }); say('Chẻo ơi!', 1800); for (const d of this.indoor) { d.happy = 2; this.burst(d.x, d.y, 2); } }
  }
  nearTo(maxd) { let best = null, bd = maxd; for (const d of this.indoor) { const dd = Math.hypot(d.x - this.me.x, d.y - this.me.y); if (dd < bd) { bd = dd; best = d; } } return best; }
  sleep() {
    if (G.h > 6 && G.h < 18) return say('Trời còn sáng, chưa buồn ngủ. Kéo thanh giờ hoặc đợi tối nhé', 3200);
    this.doorLock = 4;
    fade(() => { G.day++; G.h = 6.5; G.real = false; say('Ngủ ngon rồi! Sáng ' + dateLabel() + ', các bé đang thức dậy…', 3500); }, 700);
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const [ix, iy] = this.movePlayer(dt, room.solids, IB);
    if (!this.doorLock && this.me.y > IH - 5 && this.me.x > 112 && this.me.x < 160 && iy > .3) { this.doorLock = 2; fade(() => this.scene.switch('World')); }
    const v = this.nearView();
    setUse(this.nearBed() ? 'Đi ngủ (E)' : v ? v.label : null);
    for (const d of this.indoor) {
      d.happy = Math.max(0, d.happy - dt);
      if (d.pose === 'sleep') { d.ft += dt * .6; d.f = Math.floor(d.ft * 1.3) % 2; }
      else if (d.wander) {
        if (d.pose === 'walk') { if (moveDog(d, dt, 12, room.solids, { x0: 14, x1: IW - 14, y0: 76, y1: IH - 12 }, roomNav)) { d.pose = 'sit'; d.timer = 2 + Math.random() * 4; } }
        else { d.timer -= dt; if (d.timer <= 0) { d.gx = 30 + Math.random() * 200; d.gy = 84 + Math.random() * 80; d.pose = 'walk'; } }
      }
    }
    this.drawMe();
    this.indoor.forEach((d, i) => {
      const side = d.pose === 'sleep' || d.dir === 'left' || d.dir === 'right' || (d.pose === 'sit' && d.dir === 'up');
      const face = side ? (d.dir === 'left' ? 'left' : 'right') : d.dir;
      const s = dogSprite(d.pose, face === 'left' ? 'right' : face, d.pose === 'sit' ? 0 : d.f, 1, d.hat, d.happy > 0, d.pose === 'sleep' ? d.sm : d.model);
      this.dogA[i].set(s.c, d.x, d.y, s.fx, s.fy, face === 'left', s.sw, DOG_SCALE);
    });
    this.nameTag(this.indoor, 40, d => d.n);
    this.updateHearts(dt);
    this.drawRoomDynamic();
    this.cam(false);
    this.updateLighting();
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; hud(); }
  }
  drawRoomDynamic() {
    const g = this.gfx; g.clear();
    const sky = track(SKYK, G.h).map(Math.round), skyC = rgbHex(sky);
    const rect = (c, x, y, w, h) => { g.fillStyle(typeof c === 'number' ? c : parseInt(c.slice(1), 16), 1); g.fillRect(x, y, w, h); };
    for (const wx of [24, 220]) {
      rect('#f4ead3', wx, 12, 28, 36); rect(skyC, wx + 2, 14, 24, 32); rect('#e9f1f8', wx + 2, 40, 24, 6);
      for (let i = 0; i < 7; i++) rect('#ffffff', wx + 3 + (i * 13 + Math.floor(G.t * 8 + i * 5)) % 22, 14 + (i * 11 + Math.floor(G.t * 14 + i * 7)) % 26, 1, 1);
      rect('#f4ead3', wx + 13, 14, 2, 32); rect('#f4ead3', wx + 2, 28, 24, 2);
      rect('#b02a3a', wx - 4, 10, 6, 40); rect('#b02a3a', wx + 26, 10, 6, 40); rect('#8a2030', wx - 4, 10, 36, 3); rect('#a8703f', wx - 2, 48, 32, 3);
    }
    for (let i = 0; i < 6; i++) { const h = 8 + Math.sin(G.t * 8 + i * 1.7) * 3 + (i % 3) * 3, fx = 116 + i * 8; rect('#e8541e', fx, 60 - h, 7, h); rect('#ff9a2e', fx + 1, 60 - h * .7, 5, h * .7); rect('#ffe27a', fx + 2, 60 - h * .4, 3, h * .4); }
    rect('#6b4630', 114, 58, 44, 4); rect('#8a5a30', 120, 56, 30, 3);
  }
}
const dateLabel = () => { const d = new Date(2026, 11, 24 + G.day); return `${d.getDate()}/${d.getMonth() + 1}`; };

/* ======================= QUÁN CÀ PHÊ ======================= */
const CB = { x0: 12, x1: CW - 12, y0: 72, y1: CH - 1 };
const MENU_SPOT = { x: 260, y: 148 }, EXIT_X = [224, 256];
export class CafeScene extends Base {
  constructor() { super('Cafe'); }
  create() {
    this.initBase(CW, CH);
    this.cameras.main.setBackgroundColor('#2a1a12');
    this.add.image(0, 0, texKey(this, cafe.bg)).setOrigin(0).setDepth(-1e4);
    this.initLighting(cafe);
    this.seats = cafe.seats.map((s, i) => ({ ...s, dir: 'down', pose: 'sit', f: 0, ft: 0, gx: s.x, gy: s.y, timer: 1 + i * .8, speed: 14 + Math.random() * 8, happy: 0 }));
    this.dogA = this.seats.map(() => new Actor(this));
    this.guests = cafe.guests.map((g, i) => {
      const a = new Actor(this); if (g.tint != null) a.im.setTint(g.tint);
      const ic = this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(7e5).setVisible(false);
      return { ...g, a, ic, homeX: g.x, homeY: g.y, gx: g.x, gy: g.y, flip: false, timer: 1 + i * .7, actOn: g.action === 'brew', hop: 0, phase: i * 1.3, saidAt: -20 };
    });
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
  }
  arrive(first) {
    UI.act = k => this.act(k);
    this.syncSceneUI('Quán cà phê');
    this.me.x = CW / 2; this.me.y = CH - 14; this.me.dir = 'up'; this.doorLock = .8;
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    if (first) say('Quán ấm áp! Đứng trước quầy bấm E để mua/bán đồ uống & bánh');
  }
  nearMenu() { return Math.hypot(this.me.x - MENU_SPOT.x, this.me.y - MENU_SPOT.y) < 14; }
  nearGuest() { let best = null, bd = 26; for (const g of this.guests) { const d = Math.hypot(g.x - this.me.x, g.y - this.me.y); if (d < bd) { bd = d; best = g; } } return best; }
  nearTo(maxd) { let best = null, bd = maxd; for (const d of this.seats) { const dd = Math.hypot(d.x - this.me.x, d.y - this.me.y); if (dd < bd) { bd = dd; best = d; } } return best; }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      if (this.nearMenu()) {
        return openShop('Quán cà phê Trại Chẻo', SHOP_CATALOGS.cafe, () => {
          const d = this.seats[Math.floor(Math.random() * this.seats.length)];
          if (d) { d.happy = 3; this.burst(d.x, d.y, 3); }
        });
      }
      const g = this.nearGuest();
      if (g) return this.talkNpc(g);
      kind = 'pet';
    }
    flash(kind);
    if (kind === 'pet') {
      const d = this.nearTo(30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      d.happy = 3; G.pets++; Economy.earn(3); this.burst(d.x, d.y, 4);
      Quests.progress('pet', 1);
      say(['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)'][G.pets % 4]);
    } else if (kind === 'ball') say('Ra sân chơi bóng nhé, trong quán chật lắm');
    else if (kind === 'call') { callAudio.currentTime = 0; callAudio.play().catch(() => { }); say('Chẻo ơi!', 1800); for (const d of this.seats) { d.happy = 2; this.burst(d.x, d.y, 2); } }
  }
  pickCafeSpot() {
    for (let i = 0; i < 20; i++) {
      const x = 26 + Math.random() * (CW - 52);
      const y = 144 + Math.random() * (CH - 158);
      if (!hit(cafe.solids, x, y, 6, 6)) return [x, y];
    }
    return [256, 186];
  }
  updateGuests(dt) {
    const frame = Math.floor(G.t * 2.2) % 2;
    for (const g of this.guests) {
      g.hop = Math.max(0, g.hop - dt);
      g.timer -= dt;
      const dist = Math.hypot(g.x - this.me.x, g.y - this.me.y);
      let showIcon = false, dy = 0, iconKind = g.action;
      if (g.action === 'brew') {
        if (g.timer <= 0) {
          if (Math.random() < .7) { g.gx = 182 + Math.random() * 156; g.speed = 11 + Math.random() * 12; g.timer = 2.5 + Math.random() * 4; }
          else { g.gx = g.x; g.timer = 1 + Math.random() * 3.5; }
          g.actOn = Math.random() < .6;
        }
        const dx = g.gx - g.x;
        if (Math.abs(dx) > 1.5) { g.x += Math.sign(dx) * Math.min(Math.abs(dx), (g.speed || 14) * dt); g.flip = dx < 0; dy = -Math.abs(Math.sin(G.t * 7 + g.phase)); }
        showIcon = g.actOn || dist < 38;
      } else if (g.action === 'wander') {
        if (g.timer <= 0) {
          if (Math.random() < .7) {
            [g.gx, g.gy] = this.pickCafeSpot();
            g.speed = 10 + Math.random() * 14;
            g.timer = 4 + Math.random() * 5;
            g.actKind = null;
          } else {
            g.gx = g.x; g.gy = g.y;
            const pool = ['sip', 'music', 'chat', 'wave', null];
            g.actKind = pool[Math.floor(Math.random() * pool.length)];
            g.timer = .8 + Math.random() * 5.2;
          }
        }
        const dx = g.gx - g.x, dy0 = g.gy - g.y, l = Math.hypot(dx, dy0);
        if (l > 2) {
          const sp = Math.min(l, (g.speed || 14) * dt);
          const nx = g.x + dx / l * sp, ny = g.y + dy0 / l * sp;
          let moved = false;
          if (!hit(cafe.solids, nx, g.y, 4, 5)) { g.x = nx; moved = true; }
          if (!hit(cafe.solids, g.x, ny, 4, 5)) { g.y = ny; moved = true; }
          g.flip = dx < 0;
          if (moved) dy = -Math.abs(Math.sin(G.t * 7 + g.phase));
          else g.timer = 0;
        } else if (g.actKind) { iconKind = g.actKind; showIcon = true; }
      } else {
        if (g.timer <= 0) { g.actOn = !g.actOn; g.timer = g.actOn ? 2.6 + Math.random() * 2 : 1.8 + Math.random() * 2.6; }
        showIcon = g.actOn || (g.action === 'wave' && dist < 42);
        if (g.action === 'wave' && dist < 42) { g.flip = this.me.x < g.x; dy = -Math.abs(Math.sin(G.t * 8 + g.phase)) * 1.4; }
        else if (g.action === 'music' && g.actOn) dy = Math.sin(G.t * 4 + g.phase) < 0 ? -1 : 0;
        else if (g.action === 'sip' && g.actOn) dy = Math.sin(G.t * 3 + g.phase) > .5 ? -1 : 0;
      }
      if (g.hop > 0) dy -= Math.sin((g.hop / .35) * Math.PI) * 3;
      const spr = guestSprite(g.sprite);
      g.a.set(spr, g.x, g.y + dy, 11, 34, g.flip, 12);
      if (showIcon && ['sip', 'brew', 'chat', 'music', 'wave'].includes(iconKind)) {
        const ic = cafeActIcon(iconKind, frame);
        g.ic.setTexture(texKey(this, ic)).setPosition(Math.round(g.x), Math.round(g.y - 36 + dy - Math.sin(G.t * 3 + g.phase) * 1.2)).setVisible(true);
      } else g.ic.setVisible(false);
    }
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const [ix, iy] = this.movePlayer(dt, cafe.solids, CB);
    if (!this.doorLock && this.me.y > CH - 5 && this.me.x > EXIT_X[0] && this.me.x < EXIT_X[1] && iy > .3) { this.doorLock = 2; G.from = 'cafe'; fade(() => this.scene.switch('World')); }
    setUse(this.nearMenu() ? 'Mua / bán đồ uống (E)' : this.nearGuest() ? 'Nói chuyện (E)' : null);
    for (const d of this.seats) {
      d.happy = Math.max(0, d.happy - dt);
      if (d.pose === 'walk') {
        if (moveDog(d, dt, d.speed, cafe.solids, CB, cafeNav)) { d.pose = 'sit'; d.f = 0; d.timer = 1.5 + Math.random() * 4.5; }
      } else {
        d.timer -= dt; d.f = 0;
        if (d.timer <= 0) {
          if (Math.random() < .7) { [d.gx, d.gy] = this.pickCafeSpot(); d.speed = 12 + Math.random() * 12; d.pose = 'walk'; }
          else d.timer = 1.5 + Math.random() * 4.5;
        }
      }
    }
    this.drawMe();
    this.updateGuests(dt);
    this.checkAmbientComic(this.guests);
    this.seats.forEach((d, i) => {
      const side = d.dir === 'left' || d.dir === 'right' || (d.pose === 'sit' && d.dir === 'up');
      const face = side ? (d.dir === 'left' ? 'left' : 'right') : d.dir;
      const s = dogSprite(d.pose, face === 'left' ? 'right' : face, d.pose === 'sit' ? 0 : d.f, 1, d.hat, d.happy > 0, d.model);
      this.dogA[i].set(s.c, d.x, d.y, s.fx, s.fy, face === 'left', s.sw, DOG_SCALE);
    });
    this.nameTag(this.seats, 40, d => d.n);
    this.updateHearts(dt);
    this.cam(false);
    this.updateLighting();
    this.updateComic();
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; hud(); }
  }
}
const callAudio = new Audio(CALL);

/* ======================= NHẬT BẢN ======================= */
const JB = { x0: 10, x1: JW - 10, y0: 166, y1: JRAIL - 4 };
export class JapanScene extends Base {
  constructor() { super('Japan'); }
  create() {
    this.initBase(JW, JH);
    this.cameras.main.setBackgroundColor('#bfe3f5');
    this.add.image(0, 0, texKey(this, japan.bg)).setOrigin(0).setDepth(-1e4);
    for (const p of japan.props) this.add.image(p.x, p.y, texKey(this, p.img)).setOrigin(0).setDepth(p.sy);
    this.initLighting(japan);
    this.initWeather(japan);
    this.seats = japan.seats.map(s => ({ ...s, happy: 0 }));
    this.dogA = this.seats.map(() => new Actor(this));
    this.npcs = (japan.npcs || []).map((n, i) => {
      const a = new Actor(this); if (n.tint != null) a.im.setTint(n.tint);
      const ic = this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(7e5).setVisible(false);
      return { ...n, a, ic, flip: false, wp: 1, f: 0, ft: 0, timer: 1 + i * .6, actOn: n.action === 'brew', pauseT: 0, hop: 0, phase: i * 1.1, saidAt: -20 };
    });
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
  }
  arrive() {
    UI.act = k => this.act(k);
    this.syncSceneUI('Nhật Bản');
    Quests.progress('visit', 1);
    this.me.x = JSTATION.x; this.me.y = JSTATION.y; this.me.dir = 'up'; this.doorLock = .8;
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    this.updateLighting();
    say('Nhật Bản đầu xuân: ghé tiệm thời trang, quán Ramen & Trà để mua sắm bằng Xu!', 4200);
  }
  nearStation() { return Math.abs(this.me.x - JSTATION.x) < 62 && this.me.y > JRAIL - 28 && this.me.y < JRAIL - 4; }
  nearShop() { return JSHOPS.find(s => Math.abs(this.me.x - s.x) < 28 && Math.abs(this.me.y - s.y) < 18) || null; }
  nearNpc() { let best = null, bd = 26; for (const n of this.npcs) { const d = Math.hypot(n.x - this.me.x, n.y - this.me.y); if (d < bd) { bd = d; best = n; } } return best; }
  nearTo(maxd) { let best = null, bd = maxd; for (const d of this.seats) { const dd = Math.hypot(d.x - this.me.x, d.y - this.me.y); if (dd < bd) { bd = dd; best = d; } } return best; }
  openFashion() {
    openFashionShop('Tiệm thời trang Kyoto', o => {
      saveOutfit(o.id);
      this.burst(this.me.x, this.me.y - 10, 4);
    });
  }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      const sh = this.nearShop();
      if (sh) {
        if (sh.id === 'fashion') return this.openFashion();
        if (sh.id === 'ramen') return openShop('Quán Ramen Ichiban', SHOP_CATALOGS.ramen);
        if (sh.id === 'tea') return openShop('Trà thất Kyoto', SHOP_CATALOGS.jp_tea);
      }
      const npc = this.nearNpc();
      if (npc) return this.talkNpc(npc);
      if (this.nearStation()) {
        const dests = [
          ...world.stations.map(o => ({ ...o, reply: '' })),
          { name: 'Pháp: Paris', desc: 'Tháp Eiffel, đài phun nước, sông Seine', scene: 'France', label: 'Paris, Pháp' },
          { name: 'Hàn Quốc: Seoul', desc: 'Tháp Namsan, nhà Hanok, cây ngân hạnh', scene: 'Korea', label: 'Seoul, Hàn Quốc' },
          { name: 'Văn phòng (Office)', desc: 'Chủ tịch, Trưởng phòng, HRM & Team Lead', scene: 'Office', label: 'Văn phòng' },
        ];
        return openMenu(dests, it => {
          if (it.scene) return rideTransition('Ga Phú Sĩ', it.label, () => this.scene.switch(it.scene));
          rideTransition('Ga Phú Sĩ', it.name, () => { G.from = 'rail'; G.railTo = it; this.scene.switch('World'); });
        }, 'Đi tàu từ Ga Phú Sĩ', 'Lên tàu');
      }
      kind = 'pet';
    }
    flash(kind);
    if (kind === 'pet') {
      const d = this.nearTo(30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      d.happy = 3; G.pets++; Economy.earn(3); this.burst(d.x, d.y, 4);
      Quests.progress('pet', 1);
      say(['Ngoan quá! (+3 Xu)', 'Bé ngắm hoa anh đào nè! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)'][G.pets % 4]);
    } else if (kind === 'ball') say('Ra sân chơi bóng ở trại nhé');
    else if (kind === 'call') { callAudio.currentTime = 0; callAudio.play().catch(() => { }); say('Chẻo ơi!', 1800); for (const d of this.seats) { d.happy = 2; this.burst(d.x, d.y, 2); } }
  }
  updateNpcs(dt) {
    const frame = Math.floor(G.t * 2.2) % 2;
    for (const n of this.npcs) {
      n.hop = Math.max(0, n.hop - dt);
      n.timer -= dt;
      const dist = Math.hypot(n.x - this.me.x, n.y - this.me.y);
      let dy = 0, showIcon = false, iconKind = n.action;
      if (n.action === 'walk' && n.path) {
        if (n.pauseT > 0) {
          n.pauseT -= dt; n.f = 0;
          if (n.timer <= 0) { iconKind = ['chat', 'music', 'wave'][Math.floor(n.phase) % 3]; showIcon = true; }
        } else {
          const [gx, gy] = n.path[n.wp];
          const dx = gx - n.x, dy0 = gy - n.y, l = Math.hypot(dx, dy0);
          if (l < 2) { n.wp = (n.wp + 1) % n.path.length; n.pauseT = 1.5 + Math.random() * 2.5; n.timer = .4; }
          else { const sp = Math.min(l, (n.speed || 14) * dt); n.x += dx / l * sp; n.y += dy0 / l * sp; n.flip = dx < 0; n.ft += dt * 6; n.f = Math.floor(n.ft) % 4; dy = -Math.abs(Math.sin(G.t * 7 + n.phase)); }
        }
      } else {
        if (n.timer <= 0) { n.actOn = !n.actOn; n.timer = n.actOn ? 2.5 + Math.random() * 2 : 1.6 + Math.random() * 2.5; }
        showIcon = n.actOn || (n.action === 'wave' && dist < 44);
        if (n.action === 'wave' && dist < 44) { n.flip = this.me.x < n.x; dy = -Math.abs(Math.sin(G.t * 8 + n.phase)) * 1.3; }
        else if (n.action === 'music' && n.actOn) dy = Math.sin(G.t * 4 + n.phase) < 0 ? -1 : 0;
        else if (n.action === 'sip' && n.actOn) dy = Math.sin(G.t * 3 + n.phase) > .5 ? -1 : 0;
      }
      if (n.hop > 0) dy -= Math.sin((n.hop / .35) * Math.PI) * 3;
      const spr = n.outfit ? girl(n.action === 'walk' && n.pauseT <= 0 ? 'side' : 'down', n.f, n.outfit) : guestSprite(n.sprite);
      n.a.set(spr, n.x, n.y + dy, 11, 34, n.flip, 12);
      if (showIcon && ['sip', 'brew', 'chat', 'music', 'wave'].includes(iconKind)) {
        const ic = cafeActIcon(iconKind, frame);
        n.ic.setTexture(texKey(this, ic)).setPosition(Math.round(n.x), Math.round(n.y - 36 + dy - Math.sin(G.t * 3 + n.phase) * 1.2)).setVisible(true);
      } else n.ic.setVisible(false);
    }
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    this.movePlayer(dt, japan.solids, JB);
    const sh = this.nearShop(), npc = this.nearNpc();
    setUse(sh ? sh.label : npc ? 'Nói chuyện (E)' : this.nearStation() ? 'Đi tàu (E)' : null);
    for (const d of this.seats) d.happy = Math.max(0, d.happy - dt);
    this.drawMe();
    this.updateNpcs(dt);
    this.checkAmbientComic(this.npcs);
    this.seats.forEach((d, i) => { const s = dogSprite('sit', 'down', 0, 1, d.hat, d.happy > 0, d.model); this.dogA[i].set(s.c, d.x, d.y, s.fx, s.fy, false, s.sw, DOG_SCALE); });
    this.nameTag(this.seats, 40, d => d.n);
    this.updateHearts(dt);
    this.cam(false);
    this.updateWeather(dt);
    this.updateLighting();
    this.updateComic();
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; hud(); }
  }
}

/* ---------- base dùng chung cho các map quốc gia mới (Pháp, Hàn Quốc) ---------- */
class CountryScene extends Base {
  constructor(key, cfg) {
    super(key);
    this.cfg = cfg;
  }
  get map() { return this.cfg.getMap(); }
  create() {
    const c = this.cfg, m = this.map;
    this.initBase(c.w, c.h);
    this.cameras.main.setBackgroundColor(c.bg);
    this.add.image(0, 0, texKey(this, m.bg)).setOrigin(0).setDepth(-1e4);
    for (const p of m.props) this.add.image(p.x, p.y, texKey(this, p.img)).setOrigin(0).setDepth(p.sy);
    this.initLighting(m);
    this.initWeather(m);
    this.seats = m.seats.map(s => ({ ...s, happy: 0 }));
    this.dogA = this.seats.map(() => new Actor(this));
    this.npcs = (m.npcs || []).map((n, i) => {
      const a = new Actor(this); if (n.tint != null) a.im.setTint(n.tint);
      const ic = this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(7e5).setVisible(false);
      return { ...n, a, ic, flip: false, wp: 1, f: 0, ft: 0, timer: 1 + i * .6, actOn: n.action === 'brew', pauseT: 0, hop: 0, phase: i * 1.1, saidAt: -20 };
    });
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
  }
  arrive() {
    const c = this.cfg;
    UI.act = k => this.act(k);
    this.syncSceneUI(c.name);
    Quests.progress('visit', 1);
    this.me.x = c.station.x; this.me.y = c.station.y; this.me.dir = 'up'; this.doorLock = .8;
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    this.updateLighting();
    say(c.welcome, 4200);
  }
  nearStation() { const c = this.cfg; return Math.abs(this.me.x - c.station.x) < 62 && this.me.y > c.rail - 28 && this.me.y < c.rail - 4; }
  nearShop() { return this.cfg.shops.find(s => Math.abs(this.me.x - s.x) < 28 && Math.abs(this.me.y - s.y) < 18) || null; }
  nearNpc() { let best = null, bd = 26; for (const n of this.npcs) { const d = Math.hypot(n.x - this.me.x, n.y - this.me.y); if (d < bd) { bd = d; best = n; } } return best; }
  nearTo(maxd) { let best = null, bd = maxd; for (const d of this.seats) { const dd = Math.hypot(d.x - this.me.x, d.y - this.me.y); if (dd < bd) { bd = dd; best = d; } } return best; }
  openFashion() {
    openFashionShop(this.cfg.fashionTitle, o => {
      saveOutfit(o.id);
      this.burst(this.me.x, this.me.y - 10, 4);
    });
  }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      const sh = this.nearShop();
      if (sh) {
        if (this.cfg.onShop && this.cfg.onShop(sh, this)) return;
        if (sh.id === 'fashion') return this.openFashion();
        const cat = this.cfg.shopCatalogs[sh.id];
        if (cat) return openShop(cat.title, cat.items);
      }
      const npc = this.nearNpc();
      if (npc) return this.talkNpc(npc);
      if (this.nearStation()) {
        const dests = [
          ...world.stations.map(o => ({ ...o, reply: '' })),
          { name: 'Nhật Bản: núi Phú Sĩ', desc: 'Hoa anh đào, chùa ba tầng và phố Shōtengai', scene: 'Japan', label: 'Nhật Bản' },
          { name: 'Pháp: Paris', desc: 'Tháp Eiffel, đài phun nước, sông Seine', scene: 'France', label: 'Paris, Pháp' },
          { name: 'Hàn Quốc: Seoul', desc: 'Tháp Namsan, nhà Hanok, cây ngân hạnh', scene: 'Korea', label: 'Seoul, Hàn Quốc' },
          { name: 'Văn phòng (Office)', desc: 'Chủ tịch, Trưởng phòng, HRM & Team Lead', scene: 'Office', label: 'Văn phòng' },
        ].filter(d => d.scene !== this.cfg.key);
        return openMenu(dests, it => {
          if (it.scene) return rideTransition(this.cfg.stationName, it.label, () => this.scene.switch(it.scene));
          rideTransition(this.cfg.stationName, it.name, () => { G.from = 'rail'; G.railTo = it; this.scene.switch('World'); });
        }, `Đi tàu từ ${this.cfg.stationName}`, 'Lên tàu');
      }
      kind = 'pet';
    }
    flash(kind);
    if (kind === 'pet') {
      const d = this.nearTo(30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      d.happy = 3; G.pets++; Economy.earn(3); this.burst(d.x, d.y, 4);
      Quests.progress('pet', 1);
      say(['Ngoan quá! (+3 Xu)', 'Bé thích đi du lịch lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)'][G.pets % 4]);
    } else if (kind === 'ball') say('Ra sân chơi bóng ở trại nhé');
    else if (kind === 'call') { callAudio.currentTime = 0; callAudio.play().catch(() => { }); say('Chẻo ơi!', 1800); for (const d of this.seats) { d.happy = 2; this.burst(d.x, d.y, 2); } }
  }
  updateNpcs(dt) {
    const frame = Math.floor(G.t * 2.2) % 2;
    for (const n of this.npcs) {
      n.hop = Math.max(0, n.hop - dt);
      n.timer -= dt;
      const dist = Math.hypot(n.x - this.me.x, n.y - this.me.y);
      let dy = 0, showIcon = false, iconKind = n.action;
      if (n.action === 'walk' && n.path) {
        if (n.pauseT > 0) {
          n.pauseT -= dt; n.f = 0;
          if (n.timer <= 0) { iconKind = ['chat', 'music', 'wave'][Math.floor(n.phase) % 3]; showIcon = true; }
        } else {
          const [gx, gy] = n.path[n.wp];
          const dx = gx - n.x, dy0 = gy - n.y, l = Math.hypot(dx, dy0);
          if (l < 2) { n.wp = (n.wp + 1) % n.path.length; n.pauseT = 1.5 + Math.random() * 2.5; n.timer = .4; }
          else { const sp = Math.min(l, (n.speed || 14) * dt); n.x += dx / l * sp; n.y += dy0 / l * sp; n.flip = dx < 0; n.ft += dt * 6; n.f = Math.floor(n.ft) % 4; dy = -Math.abs(Math.sin(G.t * 7 + n.phase)); }
        }
      } else {
        if (n.timer <= 0) { n.actOn = !n.actOn; n.timer = n.actOn ? 2.5 + Math.random() * 2 : 1.6 + Math.random() * 2.5; }
        showIcon = n.actOn || (n.action === 'wave' && dist < 44);
        if (n.action === 'wave' && dist < 44) { n.flip = this.me.x < n.x; dy = -Math.abs(Math.sin(G.t * 8 + n.phase)) * 1.3; }
        else if (n.action === 'music' && n.actOn) dy = Math.sin(G.t * 4 + n.phase) < 0 ? -1 : 0;
        else if (n.action === 'sip' && n.actOn) dy = Math.sin(G.t * 3 + n.phase) > .5 ? -1 : 0;
      }
      if (n.hop > 0) dy -= Math.sin((n.hop / .35) * Math.PI) * 3;
      const spr = n.outfit ? girl(n.action === 'walk' && n.pauseT <= 0 ? 'side' : 'down', n.f, n.outfit) : guestSprite(n.sprite);
      n.a.set(spr, n.x, n.y + dy, 11, 34, n.flip, 12);
      if (showIcon && ['sip', 'brew', 'chat', 'music', 'wave'].includes(iconKind)) {
        const ic = cafeActIcon(iconKind, frame);
        n.ic.setTexture(texKey(this, ic)).setPosition(Math.round(n.x), Math.round(n.y - 36 + dy - Math.sin(G.t * 3 + n.phase) * 1.2)).setVisible(true);
      } else n.ic.setVisible(false);
    }
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    this.movePlayer(dt, this.map.solids, this.cfg.bounds);
    const sh = this.nearShop(), npc = this.nearNpc();
    setUse(sh ? (sh.getLabel ? sh.getLabel() : sh.label) : npc ? 'Nói chuyện (E)' : this.nearStation() ? 'Đi tàu (E)' : null);
    for (const d of this.seats) d.happy = Math.max(0, d.happy - dt);
    this.drawMe();
    this.updateNpcs(dt);
    this.checkAmbientComic(this.npcs);
    this.seats.forEach((d, i) => { const s = dogSprite('sit', 'down', 0, 1, d.hat, d.happy > 0, d.model); this.dogA[i].set(s.c, d.x, d.y, s.fx, s.fy, false, s.sw, DOG_SCALE); });
    this.nameTag(this.seats, 40, d => d.n);
    this.updateHearts(dt);
    this.cam(false);
    this.updateWeather(dt);
    this.updateLighting();
    this.updateComic();
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; hud(); }
  }
}

export class FranceScene extends CountryScene {
  constructor() {
    super('France', {
      key: 'France', name: 'Paris, Pháp', stationName: 'Ga Paris',
      w: FW, h: FH, bg: '#e8c4b0', rail: FRAIL, station: FSTATION,
      bounds: { x0: 10, x1: FW - 10, y0: 166, y1: FRAIL - 4 },
      shops: FSHOPS, fashionTitle: 'Tiệm thời trang Mode Paris',
      shopCatalogs: {
        bakery: { title: 'Boulangerie Paris', items: SHOP_CATALOGS.bakery },
        cafe: { title: 'Café de Paris', items: SHOP_CATALOGS.fr_cafe },
      },
      welcome: 'Paris mùa thu: ghé Mode Paris, Boulangerie & Café để mua bán bằng Xu!',
      getMap: () => france,
    });
  }
}

export class KoreaScene extends CountryScene {
  constructor() {
    super('Korea', {
      key: 'Korea', name: 'Seoul, Hàn Quốc', stationName: 'Ga Seoul',
      w: KW, h: KH, bg: '#c8d6f0', rail: KRAIL, station: KSTATION,
      bounds: { x0: 10, x1: KW - 10, y0: 166, y1: KRAIL - 4 },
      shops: KSHOPS, fashionTitle: 'Tiệm thời trang Hanbok',
      shopCatalogs: {
        food: { title: 'Quán Tteokbokki Seoul', items: SHOP_CATALOGS.kr_food },
        tea: { title: 'Quán Bingsu & Trà', items: SHOP_CATALOGS.kr_tea },
      },
      welcome: 'Seoul: ghé Hanbok, Tteokbokki & Bingsu để mua sắm bằng Xu!',
      getMap: () => korea,
    });
  }
}

export class OfficeScene extends CountryScene {
  constructor() {
    super('Office', {
      key: 'Office', name: 'Văn phòng', stationName: 'Ga Văn phòng',
      w: OW, h: OH, bg: '#dcebfa', rail: ORAIL, station: OSTATION,
      bounds: { x0: 22, x1: OW - 22, y0: 128, y1: ORAIL - 4 },
      shops: OSHOPS.map(s => {
        if (s.id === 'checkin') return {
          ...s,
          getLabel: () => {
            const w = WorkLog.load();
            if (!w.checkedIn) return 'Chấm công vào ca (E)';
            if (!w.checkedOut) return 'Chấm công ra / Tan ca (E)';
            return 'Xem bảng công hôm nay (E)';
          },
        };
        if (s.id === 'workdesk') return {
          ...s,
          getLabel: () => {
            const w = WorkLog.load();
            if (!w.checkedIn) return 'Bàn làm việc — chưa chấm công (E)';
            if (!w.worked) return 'Làm việc tại bàn (E)';
            return 'Đã xong việc hôm nay (E)';
          },
        };
        return s;
      }),
      fashionTitle: 'Văn phòng',
      shopCatalogs: {
        pantry: { title: 'Pantry cà phê Văn phòng', items: SHOP_CATALOGS.cafe },
      },
      onShop: (sh, scene) => {
        if (sh.id === 'checkin') {
          const w = WorkLog.load();
          if (!w.checkedIn) {
            const res = WorkLog.checkIn();
            Economy.earn(15);
            Quests.progress('office_checkin', 1);
            scene.burst(sh.x, sh.y - 10, 4);
            say(`Chấm công vào lúc ${res.state.inTime}! (+15 Xu) Giờ vào bàn làm việc nhé.`, 3400);
          } else if (!w.checkedOut) {
            const res = WorkLog.checkOut();
            const bonus = res.state.worked ? 25 : 10;
            Economy.earn(bonus);
            Quests.progress('office_checkout', 1);
            scene.burst(sh.x, sh.y - 10, 4);
            say(res.state.worked
              ? `Tan ca lúc ${res.state.outTime}! Hoàn thành ngày công thứ ${res.state.totalDays} (+${bonus} Xu).`
              : `Đã chấm công ra lúc ${res.state.outTime} (+${bonus} Xu). Nhớ lần sau làm việc ở bàn trước nhé!`, 3600);
          } else {
            say(`Hôm nay đã chấm công đủ! Vào: ${w.inTime} • Ra: ${w.outTime} (Tổng ${w.totalDays} ngày đi làm)`, 3600);
          }
          return true;
        }
        if (sh.id === 'workdesk') {
          const res = WorkLog.doWork();
          if (!res.ok) {
            if (res.reason === 'not_in') say('Bạn chưa chấm công! Ra máy chấm công cạnh cửa trước nhé.', 3000);
            else say('Hôm nay đã hoàn thành việc tại bàn rồi! Ra máy chấm công để tan ca nhé.', 3000);
            return true;
          }
          const msg = WORK_TASKS[Math.floor(Math.random() * WORK_TASKS.length)];
          Economy.earn(30);
          Quests.progress('office_work', 1);
          scene.burst(scene.me.x, scene.me.y - 10, 5);
          say(`${msg} (+30 Xu)`, 3600);
          return true;
        }
        return false;
      },
      welcome: 'Chào mừng đến Văn phòng! Quẹt thẻ chấm công cạnh cửa rồi vào bàn làm việc nhé.',
      getMap: () => office,
    });
  }
  arrive() {
    super.arrive();
    Quests.progress('office_visit', 1);
  }
  talkNpc(n) {
    Quests.progress('office_talk', 1);
    super.talkNpc(n);
  }
}
