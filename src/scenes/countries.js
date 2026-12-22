import { W, H, IW, IH, clamp, hit, AWAKE, TINT, SKYK, G, saveOutfit, input, tickClock, dateLabel, moodW, pickW, texKey, buildWorld, buildRoom, buildRoomFloor2 } from '../core/data.js';
import { CW, CH, buildCafe } from '../maps/cafe.js';
import { RAIL_Y, trainImg } from '../maps/station.js';
import { OW, OH, OSTATION, ORAIL, OSHOPS, buildOffice, WorkLog, WORK_TASKS, SALE_PROMPTS } from '../maps/office.js';
import { YW, YH, YSTATION, YRAIL, YSHOPS, buildYep, YepLog, YEP_FORTUNES, buildPageantContest, queenCrownSprite } from '../maps/yep.js';
import { JW, JH, JSTATION, JRAIL, JSHOPS } from '../maps/japan.js';
import { SHOPS, SW, SH, SHOP_SPOT, SHOP_EXIT, buildShop } from '../maps/shops.js';
import { SEEDS, Garden, plantCanvas, soilTile, dropIcon } from '../systems/garden.js';
import { Economy, SHOP_CATALOGS, LIVESTOCK_TYPES } from '../systems/economy.js';
import { Furniture, FURN_MAP, drawFurnitureSprite } from '../systems/furniture.js';
import { OutdoorDecor, OUTDOOR_MAP } from '../systems/outdoorDecor.js';
import { Quests } from '../systems/quest.js';
import { Story, buildSpiritedIntroScript } from '../systems/story.js';
import { buildNavGrid, findPath, lineClear } from '../systems/path.js';
import { UI, say, flash, setUse, setCapyStackBtn, fade, hud, openNotes, openView, openDeskView, openMenu, openSeedMenu, openShop, openFashionShop, openDogShop, openLivestockShop as openLivestockShopUI, openFurnitureShop, setDecorBar, rideTransition, setWeatherLabel, showComic, updateComic, hideComic, openDialogue } from '../ui/ui.js';
import { WeatherSystem } from '../systems/weather.js';
import { SFX } from '../systems/sfx.js';
import {
  Assets, BOUNDS, OB, PB, IB, CB, CHAR_SCALE, DOG_SCALE,
  Actor, Base, ClearedProps, CLEAR_META, moveDog,
  ambientFromWeather, RAIL_DESTS, findNearest, SPEAKER, speakerOf,
  glowCanvas, shadowCanvas, labelCanvas, zoomFor, rgbHex,
} from './sceneBase.js';
import { Tool } from '../systems/tools.js';

const callAudio = new Audio(CALL);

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
    for (const p of m.props) {
      if (p.tex && this.textures.exists(p.tex)) {
        const cx = Math.round(p.x + p.img.width / 2);
        this.add.image(cx, p.sy, p.tex).setOrigin(0.5, 1).setDepth(p.sy);
        if (p.label) {
          this.add.text(cx, p.sy - (p.labelDy || 43), p.label, {
            fontFamily: 'ui-monospace, Menlo, monospace',
            fontSize: '7px',
            fontStyle: 'bold',
            color: '#fff6dc',
            stroke: '#3a2318',
            strokeThickness: 2,
          }).setOrigin(0.5, 0.5).setDepth(p.sy + 1);
        }
      } else {
        this.add.image(p.x, p.y, texKey(this, p.img)).setOrigin(0).setDepth(p.sy);
      }
    }
    this.seasonGround = this.add.rectangle(0, c.groundY ?? 150, c.w, c.h - (c.groundY ?? 150), 0xffffff, 0).setOrigin(0).setDepth(-9990);
    this.applySeasonGround = sk => {
      if (!this.seasonGround) return;
      const cfg = {
        spring: [0xffd8ea, 0.08],
        summer: [0x68c448, 0.10],
        autumn: [0xd68c32, 0.14],
        winter: [0xe6f2ff, 0.24],
      }[sk];
      if (cfg) this.seasonGround.setFillStyle(cfg[0], cfg[1]);
    };
    this.initLighting(m);
    this.initWeather(m);
    this.applySeasonGround(G.season);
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
          ...Assets.world.stations.map(o => ({ ...o, reply: '' })),
          ...RAIL_DESTS,
        ].filter(d => d.scene !== this.cfg.key);
        return openMenu(dests, it => {
          if (it.scene) return rideTransition(this.cfg.stationName, it.label, () => this.scene.switch(it.scene));
          rideTransition(this.cfg.stationName, it.name, () => { G.from = 'rail'; G.railTo = it; this.scene.switch('World'); });
        }, `Đi tàu từ ${this.cfg.stationName}`, 'Lên tàu');
      }
      const free = Tool.anywhereAct();
      if (!free) return say(`Khu này không dùng được ${Tool.name()}`, 2000);
      kind = free;
    }
    flash(kind);
    if (kind === 'pet') {
      const d = this.nearTo(30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      d.happy = 3; G.pets++; Economy.earn(3); SFX.play('pet'); this.burst(d.x, d.y, 4);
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
      const nMoving = n.action === 'walk' && n.pauseT <= 0;
      const nFrame = nMoving ? n.f : (Math.floor(G.t * 1.6 + n.phase) % 2);
      const spr = n.outfit ? girl(nMoving ? 'side' : 'down', n.f, n.outfit) : guestSprite(n.sprite, nFrame, nMoving);
      n.a.set(spr, n.x, n.y + dy, spr.width / 2, spr.height - 2, n.flip, 12);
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

export class JapanScene extends CountryScene {
  constructor() {
    super('Japan', {
      key: 'Japan', name: 'Nhật Bản', stationName: 'Ga Phú Sĩ', cover: true, groundY: 0,
      w: JW, h: JH, bg: '#a9d3ee', rail: JRAIL, station: JSTATION,
      bounds: { x0: 20, x1: JW - 20, y0: 196, y1: JH - 20 },
      shops: JSHOPS,
      fashionTitle: 'Tiệm thời trang Kyoto',
      shopCatalogs: {
        ramen: { title: 'Quán ramen', items: SHOP_CATALOGS.ramen },
        tea: { title: 'Quán trà đạo', items: SHOP_CATALOGS.jp_tea },
      },
      welcome: 'Chào mừng đến Nhật Bản! Ngắm anh đào, ghé quán ramen, trà đạo và lên chùa ba tầng nhé.',
      getMap: () => Assets.japan,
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
            if (!w.checkedIn) return 'Ngồi vào bàn ngắm máy tính (E)';
            if (!w.worked) return 'Ngồi ghế làm việc (E)';
            return 'Ngồi lại bàn máy tính (E)';
          },
        };
        return s;
      }),
      fashionTitle: 'Văn phòng',
      shopCatalogs: {
        pantry: { title: 'Pantry cà phê Văn phòng', items: SHOP_CATALOGS.cafe },
      },
      onShop: (sh, scene) => {
        if (sh.id === 'yep') {
          SFX.play('door');
          fade(() => scene.scene.switch('Yep'));
          return true;
        }
        if (sh.id === 'checkin') {
          const w = WorkLog.load();
          if (!w.checkedIn) {
            const res = WorkLog.checkIn();
            Economy.earn(15); SFX.play('coin');
            Quests.progress('office_checkin', 1);
            scene.burst(sh.x, sh.y - 10, 4);
            say(`Chấm công vào lúc ${res.state.inTime}! (+15 Xu) Giờ vào bàn làm việc nhé.`, 3400);
          } else if (!w.checkedOut) {
            const res = WorkLog.checkOut();
            const bonus = res.state.worked ? 25 : 10;
            Economy.earn(bonus); SFX.play('coin');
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
          scene.me.x = sh.x;
          scene.me.y = sh.y + 4;
          scene.me.dir = 'up';
          scene.me.f = 0;
          scene.drawMe();
          openDeskView({
            getState: () => WorkLog.load(),
            salePrompts: SALE_PROMPTS,
            onFinishWork: () => {
              const res = WorkLog.doWork();
              if (!res.ok) {
                if (res.reason === 'not_in') return { msg: 'Bạn chưa chấm công! Ra máy chấm công cạnh cửa trước nhé.' };
                return { msg: 'Hôm nay đã hoàn thành việc tại bàn rồi!' };
              }
              const taskMsg = WORK_TASKS[Math.floor(Math.random() * WORK_TASKS.length)];
              Economy.earn(30); SFX.play('coin');
              Quests.progress('office_work', 1);
              scene.burst(scene.me.x, scene.me.y - 10, 5);
              say(`${taskMsg} (+30 Xu)`, 3600);
              return { msg: `${taskMsg} (+30 Xu)` };
            },
            onFinishSale: (words) => {
              const res = WorkLog.completeSale(words);
              if (!res.ok) return { msg: 'Ticket SEO cần đủ ít nhất 10 từ nhé!' };
              if (!res.firstToday) return { msg: 'Bạn đã đóng ticket SEO hôm nay rồi!' };
              Quests.progress('office_sale', 1);
              scene.burst(scene.me.x, scene.me.y - 10, 4);
              const msg = `Đã hoàn thành ticket SEO hôm nay do Lead giao (${words} từ)!`;
              say(msg, 3400);
              return { msg };
            },
            onClose: () => {
              scene.me.y = sh.y + 16;
              scene.me.dir = 'down';
              scene.drawMe();
            },
          });
          return true;
        }
        return false;
      },
      welcome: 'Chào mừng đến Văn phòng! Quẹt thẻ chấm công cạnh cửa rồi vào bàn làm việc nhé.',
      getMap: () => Assets.office,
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

export class YepScene extends CountryScene {
  constructor() {
    super('Yep', {
      key: 'Yep', name: 'Tiệc Tết • YEP', stationName: '',
      w: YW, h: YH, bg: '#2a0e14', rail: YRAIL, station: YSTATION,
      bounds: { x0: 26, x1: YW - 26, y0: 132, y1: YH - 26 },
      shops: YSHOPS.map(s => {
        if (s.id === 'checkin_yep') return {
          ...s,
          getLabel: () => YepLog.load().lixi ? 'Đã nhận lì xì hôm nay (E)' : 'Nhận Lì Xì Tết (+50 Xu) (E)',
        };
        if (s.id === 'stage_pageant') return {
          ...s,
          getLabel: () => YepLog.load().queen ? 'Xem lại đăng quang Queen (E)' : 'Thi King & Queen YEP (E)',
        };
        if (s.id === 'lucky_draw') return {
          ...s,
          getLabel: () => YepLog.load().draw ? 'Đã bốc thăm hôm nay (E)' : 'Bốc thăm may mắn (E)',
        };
        return s;
      }),
      fashionTitle: 'Tiệc Tết YEP',
      shopCatalogs: {},
      onShop: (sh, scene) => {
        if (sh.id === 'exit_office') {
          SFX.play('door');
          fade(() => scene.scene.switch('Office'));
          return true;
        }
        if (sh.id === 'checkin_yep') {
          const res = YepLog.mark('lixi');
          if (!res.first) {
            say('Hôm nay bạn đã nhận bao lì xì đỏ rồi, mai quay lại lấy lộc tiếp nhé!', 3000);
          } else {
            Economy.earn(50); SFX.play('coin');
            scene.burst(sh.x, sh.y - 16, 7);
            say('Chúc mừng năm mới! Nhận bao lì xì đỏ lấy lộc từ công ty (+50 Xu)', 3600);
          }
          return true;
        }
        if (sh.id === 'lucky_draw') {
          const res = YepLog.mark('draw');
          if (!res.first) {
            say('Mỗi ngày bốc thăm may mắn 1 lần thôi nha!', 2800);
          } else {
            const pick = YEP_FORTUNES[Math.floor(Math.random() * YEP_FORTUNES.length)];
            Economy.earn(pick.coins); SFX.play('confetti');
            scene.burst(sh.x, sh.y - 18, 7);
            say(`${pick.text} (+${pick.coins} Xu)`, 4200);
          }
          return true;
        }
        if (sh.id === 'buffet') {
          const res = YepLog.mark('buffet');
          scene.burst(sh.x, sh.y - 12, 4);
          if (res.first) {
            Economy.earn(10);
            say('Bánh chưng, nem rán, mứt Tết ngon xỉu! Nạp năng lượng (+10 Xu)', 3200);
          } else {
            say('Ăn thêm miếng nem rán với ly trà đào mát lạnh nha!', 2600);
          }
          return true;
        }
        if (sh.id === 'stage_pageant') {
          openDialogue(buildPageantContest(result => {
            scene.pendingContest = result;
          }), () => {
            const res = scene.pendingContest || { winnerId: 'player', winnerName: 'Bạn', myScore: 0, maiScore: 0, linhScore: 0 };
            scene.pendingContest = null;
            scene.startCrowningCutscene(res);
          });
          return true;
        }
        if (sh.id === 'stage_mic') {
          YepLog.mark('toast');
          scene.burst(sh.x, sh.y - 26, 9);
          openDialogue([
            { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Tất cả mọi người nâng ly nào! Chúc mừng một năm rực rỡ của đại gia đình!' },
            { speaker: 'Bạn', sprite: 'office_player', text: 'Một hai ba... DZÔ! Chúc cả nhà năm mới sức khoẻ, phát tài và thật nhiều niềm vui ạ!' },
            { speaker: 'Cả công ty', sprite: 'hrm', text: 'CHÚC MỪNG NĂM MỚI 2026! 🎉' },
          ]);
          return true;
        }
        return false;
      },
      welcome: 'Chào mừng đến Tiệc Tết • YEP 2026! Ghé Quầy Lì Xì, Bốc thăm may mắn và lên sân khấu nâng ly nhé!',
      getMap: () => Assets.yep,
    });
  }
  create() {
    super.create();
    this.queenCrown = this.add.image(0, 0, texKey(this, queenCrownSprite())).setOrigin(0.5, 1).setDepth(9e5).setVisible(false);
    this.spotBeam = this.add.graphics().setDepth(8.2e5).setVisible(false);
    this.confettiG = this.add.graphics().setDepth(9.2e5);
    this.crownBanner = this.add.text(YW / 2, 108, '👑 TÂN QUEEN • YEP 2026 👑', {
      fontFamily: 'ui-monospace, Menlo, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ffe875',
      stroke: '#3d0b14',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(9.5e5).setVisible(false);
    this.crownOwner = YepLog.load().queenName ? (YepLog.load().queenName.includes('Mai') ? 'mai' : YepLog.load().queenName.includes('Linh') ? 'linh' : 'player') : (YepLog.load().queen ? 'player' : '');
    this.pendingContest = null;
    this.cutscene = null;
    this.confetti = [];
  }
  drawMe() {
    const m = this.me, flip = m.dir === 'left', d = flip ? 'side' : m.dir;
    const spr = hero(d, m.f, 'yepgown');
    this.meA.set(spr, m.x, m.y, spr.width / 2, spr.height - 2, flip, 12);
  }
  nearStation() { return false; }
  arrive() {
    super.arrive();
    const yl = YepLog.load();
    this.crownOwner = yl.queenName ? (yl.queenName.includes('Mai') ? 'mai' : yl.queenName.includes('Linh') ? 'linh' : 'player') : (yl.queen ? 'player' : '');
    this.cutscene = null;
    this.me.x = YSTATION.x;
    this.me.y = YSTATION.y - 26;
    this.me.dir = 'up';
    this.drawMe();
    this.syncCrown();
  }
  getWinnerActor(owner = this.crownOwner) {
    if (owner === 'mai' || owner === 'linh') {
      const n = this.npcs.find(x => x.rivalId === owner);
      if (n) return { x: n.x, y: n.y, f: n.f || 0, isPlayer: false, npc: n };
    }
    return { x: this.me.x, y: this.me.y, f: this.me.f || 0, isPlayer: true, npc: null };
  }
  syncCrown(customY = null, targetOwner = null) {
    if (!this.queenCrown) return;
    const owner = targetOwner || this.crownOwner;
    if (owner || customY !== null) {
      const who = this.getWinnerActor(owner || 'player');
      const bob = who.f % 2 === 1 ? -1 : 0;
      const cy = customY !== null ? customY : (who.y - 29 + bob);
      this.queenCrown.setPosition(Math.round(who.x), Math.round(cy)).setVisible(true);
    } else {
      this.queenCrown.setVisible(false);
    }
  }
  spawnConfetti(n = 36) {
    const cols = [0xffd84d, 0xff4d6d, 0xfff3b0, 0x70d6ff, 0xff85a1, 0xffffff];
    for (let i = 0; i < n; i++) {
      this.confetti.push({
        x: 210 + Math.random() * 284,
        y: 80 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 44,
        vy: 38 + Math.random() * 48,
        w: 2 + Math.floor(Math.random() * 3),
        h: 2 + Math.floor(Math.random() * 2),
        col: cols[i % cols.length],
        life: 2.2 + Math.random() * 1.4,
      });
    }
  }
  updateConfetti(dt) {
    if (!this.confettiG) return;
    this.confettiG.clear();
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const p = this.confetti[i];
      p.life -= dt;
      if (p.life <= 0) { this.confetti.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx += Math.sin(G.t * 5 + i) * 14 * dt;
      this.confettiG.fillStyle(p.col, Math.min(1, p.life));
      this.confettiG.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.h);
    }
  }
  startCrowningCutscene(result = { winnerId: 'player', winnerName: 'Bạn', myScore: 0, maiScore: 0, linhScore: 0 }) {
    G.modal = false;
    setUse(null);
    const boss = this.npcs.find(n => n.sprite === 'chairman');
    const winNpc = result.winnerId !== 'player' ? this.npcs.find(n => n.rivalId === result.winnerId) : null;
    this.cutscene = {
      t: 0,
      crowned: false,
      result,
      boss,
      winNpc,
      startX: winNpc ? winNpc.x : this.me.x,
      startY: winNpc ? winNpc.y : this.me.y,
      bossStartX: boss ? boss.x : 294,
      bossStartY: boss ? boss.y : 184,
      burstCd: 0,
    };
    this.confetti = [];
    this.crownOwner = '';
    this.spotBeam.setVisible(true);
    this.crownBanner.setText(result.winnerId === 'player'
      ? '👑 TÂN QUEEN: BẠN • YEP 2026 👑'
      : `👑 TÂN QUEEN: ${result.winnerName.toUpperCase()} 👑`);
    this.crownBanner.setVisible(false);
    say(`Điểm số: Bạn ${result.myScore}đ • Mai ${result.maiScore}đ • Linh ${result.linhScore}đ`, 4200);
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000);
    if (!this.cutscene) {
      this.updateConfetti(dt);
      super.update(_, ms);
      this.syncCrown();
      return;
    }
    G.t += dt; tickClock(dt);
    const cs = this.cutscene;
    cs.t += dt;

    // Vẽ chùm đèn spotlight chiếu thẳng vào giữa sân khấu
    this.spotBeam.clear();
    const alpha = Math.min(0.24, cs.t * 0.28) + Math.sin(G.t * 4) * 0.03;
    this.spotBeam.fillStyle(0xffe680, alpha);
    this.spotBeam.fillTriangle(352, 24, 294, 204, 410, 204);

    const targetIsNpc = !!cs.winNpc;
    if (cs.t < 1.5) {
      // Phase 1: Người thắng (Bạn hoặc đối thủ Mai/Linh) bước lên giữa sân khấu
      const k = Math.min(1, cs.t / 1.4);
      const tx = 352, ty = 186;
      const nx = cs.startX + (tx - cs.startX) * k;
      const ny = cs.startY + (ty - cs.startY) * k;
      if (targetIsNpc) {
        cs.winNpc.x = nx; cs.winNpc.y = ny; cs.winNpc.f = Math.floor(G.t * 8) % 4;
      } else {
        this.me.x = nx; this.me.y = ny;
        this.me.dir = Math.abs(tx - cs.startX) > Math.abs(ty - cs.startY)
          ? (tx > cs.startX ? 'right' : 'left') : (ty < cs.startY ? 'up' : 'down');
        this.me.f = Math.floor(G.t * 8) % 4;
      }
      if (cs.boss) {
        cs.boss.x = cs.bossStartX + (322 - cs.bossStartX) * k;
        cs.boss.y = cs.bossStartY + (186 - cs.bossStartY) * k;
        cs.boss.f = Math.floor(G.t * 6) % 4;
      }
    } else if (cs.t < 2.2) {
      if (targetIsNpc) { cs.winNpc.x = 352; cs.winNpc.y = 186; cs.winNpc.f = 0; }
      else { this.me.x = 352; this.me.y = 186; this.me.dir = 'down'; this.me.f = 0; }
      if (cs.boss) { cs.boss.x = 322; cs.boss.y = 186; cs.boss.f = 0; cs.boss.flip = false; }
    } else if (cs.t < 3.6) {
      // Vương miện pixel hạ xuống đúng đầu người thắng
      const k = (cs.t - 2.2) / 1.4;
      const ease = 1 - Math.pow(1 - k, 3);
      const wy = targetIsNpc ? cs.winNpc.y : this.me.y;
      const cy = 104 + (wy - 29 - 104) * ease;
      this.syncCrown(cy, cs.result.winnerId);
      cs.burstCd -= dt;
      if (cs.burstCd <= 0) {
        cs.burstCd = 0.24;
        this.burst(352 + (Math.random() - 0.5) * 18, cy - 4, 2);
      }
    } else {
      if (!cs.crowned) {
        cs.crowned = true;
        this.crownOwner = cs.result.winnerId;
        const yl = YepLog.load();
        const isFirstWin = cs.result.winnerId === 'player' && !yl.queen;
        yl.queenName = cs.result.winnerName;
        if (cs.result.winnerId === 'player') yl.queen = true;
        YepLog.save(yl);
        if (isFirstWin) Economy.earn(100);
        else if (cs.result.winnerId !== 'player') Economy.earn(20);
        this.crownBanner.setVisible(true);
        SFX.play('confetti');
        this.spawnConfetti(58);
        this.burst(352, 152, 12);
        this.burst(280, 168, 7);
        this.burst(424, 168, 7);
        for (const n of this.npcs) n.hop = 0.5;
        say(cs.result.winnerId === 'player'
          ? `👑 Bạn thắng (${cs.result.myScore}đ vs Mai ${cs.result.maiScore}đ, Linh ${cs.result.linhScore}đ)! Đăng quang Queen${isFirstWin ? ' (+100 Xu)' : ''}!`
          : `🎉 ${cs.result.winnerName} giành vương miện (${cs.result.maiScore > cs.result.linhScore ? cs.result.maiScore : cs.result.linhScore}đ vs Bạn ${cs.result.myScore}đ)! Bạn nhận +20 Xu cổ vũ.`, 5200);
      }
      const hopPhase = cs.t - 3.6;
      const hopY = hopPhase < 0.45 ? -Math.sin((hopPhase / 0.45) * Math.PI) * 7 : 0;
      if (targetIsNpc) { cs.winNpc.x = 352; cs.winNpc.y = 186; cs.winNpc.hop = hopPhase < 0.45 ? 0.3 : 0; }
      else { this.me.x = 352; this.me.y = 186 + hopY; this.me.dir = 'down'; this.me.f = 0; }
      this.syncCrown();
      this.crownBanner.setY(108 + Math.sin(G.t * 5) * 3);
      cs.burstCd -= dt;
      if (cs.burstCd <= 0 && cs.t < 6.4) {
        cs.burstCd = 0.55;
        this.spawnConfetti(22);
        this.burst(250 + Math.random() * 204, 146 + Math.random() * 34, 5);
        for (const n of this.npcs) if (Math.random() < 0.6) n.hop = 0.35;
      }
      if (cs.t >= 6.8) {
        if (!targetIsNpc) this.me.y = 186;
        this.spotBeam.setVisible(false);
        this.crownBanner.setVisible(false);
        this.cutscene = null;
        this.drawMe();
        this.syncCrown();
        return;
      }
    }

    this.drawMe();
    this.updateNpcs(dt);
    this.updateHearts(dt);
    this.updateConfetti(dt);
    this.cam(false);
    this.updateLighting();
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; hud(); }
  }
}
