import { G, tickClock, texKey } from '../core/data.js';
import { YW, YH, YSTATION, YRAIL, YSHOPS, YepLog, YEP_FORTUNES, buildPageantContest, queenCrownSprite, yepPins } from '../maps/interiors/yep.js';
import { MapData } from '../maps/cache.js';
import { Economy } from '../systems/progress/economy.js';
import { SFX } from '../systems/audio/sfx.js';
import { say, setUse, fade, openDialogue } from '../ui/ui.js';
import { CHAR_SCALE } from '../engine/Actor.js';
import { StationScene } from './base/StationScene.js';

export class YepScene extends StationScene {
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
      welcome: 'Chào mừng đến Tiệc Tết • YEP 2026! Ghé Quầy Lì Xì, Bốc thăm may mắn và lên sân khấu nâng ly nhé!',
      getMap: () => MapData.yep,
    });
  }
  mapDetail() { return { bg: this.map.bg, props: this.map.props, pins: yepPins() }; }
  useShop(sh) {
    if (sh.id === 'exit_office') {
      SFX.play('door');
      fade(() => this.scene.switch('Office'));
      return true;
    }
    if (sh.id === 'checkin_yep') {
      const res = YepLog.mark('lixi');
      if (!res.first) {
        say('Hôm nay bạn đã nhận bao lì xì đỏ rồi, mai quay lại lấy lộc tiếp nhé!', 3000);
      } else {
        Economy.earn(50); SFX.play('coin');
        this.fx.love(sh.x, sh.y - 16, 7);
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
        this.fx.love(sh.x, sh.y - 18, 7);
        say(`${pick.text} (+${pick.coins} Xu)`, 4200);
      }
      return true;
    }
    if (sh.id === 'buffet') {
      const res = YepLog.mark('buffet');
      this.fx.love(sh.x, sh.y - 12, 4);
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
        this.pendingContest = result;
      }), () => {
        const res = this.pendingContest || { winnerId: 'player', winnerName: 'Bạn', myScore: 0, maiScore: 0, linhScore: 0 };
        this.pendingContest = null;
        this.startCrowningCutscene(res);
      });
      return true;
    }
    if (sh.id === 'stage_mic') {
      YepLog.mark('toast');
      this.fx.love(sh.x, sh.y - 26, 9);
      openDialogue([
        { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Tất cả mọi người nâng ly nào! Chúc mừng một năm rực rỡ của đại gia đình!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Một hai ba... DZÔ! Chúc cả nhà năm mới sức khoẻ, phát tài và thật nhiều niềm vui ạ!' },
        { speaker: 'Cả công ty', sprite: 'hrm', text: 'CHÚC MỪNG NĂM MỚI 2026! 🎉' },
      ]);
      return true;
    }
    return false;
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
    if (this.me.mounted) return super.drawMe();
    const m = this.me, flip = m.dir === 'left', d = flip ? 'side' : m.dir;
    const spr = hero(d, m.f, 'yepgown');
    this.meA.set(spr, m.x, m.y, ...heroFoot(), flip, 12, CHAR_SCALE * heroScale());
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
        this.fx.love(352 + (Math.random() - 0.5) * 18, cy - 4, 2);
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
        this.fx.love(352, 152, 12);
        this.fx.love(280, 168, 7);
        this.fx.love(424, 168, 7);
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
        this.fx.love(250 + Math.random() * 204, 146 + Math.random() * 34, 5);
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
    this.tickHud(dt);
  }
}
