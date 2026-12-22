import { clamp, G, input, tickClock } from '../core/data.js';
import { Story, buildNightFlightScript } from '../systems/story.js';
import { UI, say, setUse, fade, hideComic, openDialogue, setWeatherLabel } from '../ui/ui.js';
import { SFX } from '../systems/sfx.js';

// Cảnh bay đêm: Cheehiroo cưỡi rồng Haku (6 frame mới tích hợp sẵn Cheehiroo trên lưng)
export class NightFlightScene extends Phaser.Scene {
  constructor() {
    super('NightFlight');
  }

  preload() {
    if (typeof BGS !== 'undefined' && BGS.night_flight && !this.textures.exists('bg_night_flight')) {
      this.load.image('bg_night_flight', BGS.night_flight);
    }
    if (typeof HOUSES !== 'undefined') {
      for (let i = 0; i < 6; i++) {
        const k = `animal_haku_ride_f${i}`;
        if (HOUSES[k] && !this.textures.exists(k)) this.load.image(k, HOUSES[k]);
      }
    }
  }

  create() {
    this.cameras.main.setBackgroundColor('#071021');
    this.t = 0;
    this.dialogueShown = false;
    this.dialogueDone = false;
    this.leaving = false;
    this.pendingAction = null;
    this.flyPhase = 0;
    this.curFrame = 0;
    this.prevFrame = 0;
    this.playerYOffset = 0;
    this.playerXOffset = 0;
    this.targetYOffset = 0;
    this.targetXOffset = 0;
    this.shootingStar = null;
    this.shootTimer = 2.4;
    this.sparkles = [];
    this.windLines = [];

    this.hakuFrames = [];
    for (let i = 0; i < 6; i++) {
      const k = `animal_haku_ride_f${i}`;
      if (this.textures.exists(k)) this.hakuFrames.push(k);
    }
    if (!this.hakuFrames.length) {
      for (let i = 0; i < 6; i++) {
        const fk = `animal_haku_fly_f${i}`;
        if (this.textures.exists(fk)) this.hakuFrames.push(fk);
      }
    }

    this.bgImg = null;
    if (this.textures.exists('bg_night_flight')) {
      this.bgImg = this.add.image(0, 0, 'bg_night_flight').setOrigin(0.5, 0.5).setDepth(0);
    } else {
      this.fallbackSkyG = this.add.graphics().setDepth(0);
    }

    this.starG = this.add.graphics().setDepth(8);
    this.waterFxG = this.add.graphics().setDepth(12);
    this.trailG = this.add.graphics().setDepth(30);

    const initKey = this.hakuFrames[0] || 'animal_haku_stand';
    this.hakuPrevImg = this.add.image(0, 0, initKey)
      .setOrigin(0.5, 0.5)
      .setFlipX(true)
      .setAlpha(0)
      .setDepth(49);

    this.hakuImg = this.add.image(0, 0, initKey)
      .setOrigin(0.5, 0.5)
      .setFlipX(true)
      .setDepth(50);

    this.fxG = this.add.graphics().setDepth(60);

    this.initSceneData();
    this.layout();

    this.scale.on('resize', () => {
      if (!this.scene.isActive('NightFlight')) return;
      this.layout();
    });

    this.events.on('wake', () => this.onEnter());
    this.onEnter();
  }

  initSceneData() {
    this.stars = Array.from({ length: 42 }, (_, i) => ({
      rx: Math.random(),
      ry: 0.03 + Math.random() * 0.48,
      size: i % 9 === 0 ? 3 : 2,
      phase: Math.random() * Math.PI * 2,
      speed: 1.5 + Math.random() * 2.5,
      col: i % 5 === 0 ? 0xc4f0ff : 0xffffff,
    }));

    this.windLines = Array.from({ length: 10 }, (_, i) => ({
      x: Math.random() * 1000,
      y: 60 + Math.random() * 380,
      len: 32 + Math.random() * 58,
      sp: 120 + Math.random() * 90,
      alpha: 0.10 + Math.random() * 0.14,
      col: i % 3 === 0 ? 0xa7f0e6 : 0xffffff,
    }));
  }

  onEnter() {
    this.t = 0;
    this.dialogueShown = false;
    this.dialogueDone = false;
    this.leaving = false;
    this.pendingAction = null;
    this.flyPhase = 0;
    this.curFrame = 0;
    this.prevFrame = 0;
    this.playerYOffset = 0;
    this.playerXOffset = 0;
    this.targetYOffset = 0;
    this.targetXOffset = 0;
    this.sparkles = [];
    this.shootTimer = 2.0;
    this.shootingStar = null;

    hideComic();
    UI.sceneName = 'Bầu trời đêm • Sông Kohaku';
    setWeatherLabel('Đêm trăng sao');
    SFX.setAmbient('breeze');

    UI.act = k => {
      if (k === 'use') this.goSpiritWorld();
    };
    UI.nextWeather = () => say('Đêm nay trăng sáng và gió Kohaku đang dẫn đường…', 2400);
    UI.openTrain = () => say('Đang bay trên lưng Haku rồi! Bấm E để tới Vùng Đất Linh Hồn.', 2600);
    UI.openDogShop = () => say('Về Trại Chẻo rồi mới nhận nuôi thêm Chẻo nhé!', 2600);
    UI.openFurnitureShop = () => say('Về Trại Chẻo rồi mới mở Showroom nội thất nhé!', 2600);
    UI.cancelDecor = () => false;
    UI.goScene = key => {
      if (!key || key === 'NightFlight' || this.leaving) return;
      this.leaving = true;
      fade(() => this.scene.switch(key));
    };

    setUse('Tới Vùng Đất Linh Hồn (E)');
    this.layout();
    say('Đêm trăng sáng… Cheehiroo đang cưỡi Haku hướng tới Vùng Đất Linh Hồn!', 4200);
  }

  layout() {
    const w = this.scale.width;
    const h = this.scale.height;
    this.vw = w;
    this.vh = h;
    this.waterTopY = Math.round(h * 0.725);

    if (this.bgImg) {
      const src = this.bgImg.texture.getSourceImage();
      const coverScale = Math.max(w / src.width, h / src.height);
      this.bgImg.setPosition(w / 2, h / 2).setScale(coverScale);
    } else if (this.fallbackSkyG) {
      this.fallbackSkyG.clear();
      this.fallbackSkyG.fillStyle(0x0b1733, 1);
      this.fallbackSkyG.fillRect(0, 0, w, h);
    }

    const isPortrait = h > w || w < 680;
    const targetW = Math.min(w * (isPortrait ? 0.88 : 0.62), 620);
    this.dragonScale = clamp(targetW / 416, 0.58, 1.55);
  }

  drawStars() {
    const g = this.starG;
    g.clear();
    const w = this.vw;
    const h = this.vh;
    for (const st of this.stars) {
      const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(this.t * st.speed + st.phase));
      g.fillStyle(st.col, tw * 0.85);
      g.fillRect(Math.round(st.rx * w), Math.round(st.ry * h), st.size, st.size);
    }

    if (this.shootingStar) {
      const s = this.shootingStar;
      const a = Math.min(1, s.life / 0.35);
      g.lineStyle(2, 0xe8faff, a * 0.9);
      g.lineBetween(s.x, s.y, s.x - s.vx * 0.16, s.y - s.vy * 0.16);
      g.fillStyle(0xffffff, a);
      g.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 1, 3, 3);
    }
  }

  drawWaterShimmer() {
    const g = this.waterFxG;
    g.clear();
    const w = this.vw;
    const h = this.vh;
    const top = this.waterTopY;
    const wh = Math.max(20, h - top);

    for (let i = 0; i < 16; i++) {
      const ry = top + 6 + ((i * 13) % (wh - 10));
      const rw = 24 + (i % 4) * 18;
      const drift = Math.sin(this.t * 1.4 + i * 1.1) * 16;
      const rx = w * 0.5 + ((i % 3) - 1) * 72 + drift - rw / 2;
      const a = 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(this.t * 2.4 + i * 0.9));
      g.fillStyle(i % 2 === 0 ? 0xaeeeff : 0x5ea8ff, a);
      g.fillRect(Math.round(rx), Math.round(ry), rw, 2);
    }
  }

  spawnSparkle(x, y) {
    this.sparkles.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 18,
      vx: -42 - Math.random() * 44,
      vy: (Math.random() - 0.5) * 16,
      size: Math.random() < 0.35 ? 3 : 2,
      col: Math.random() < 0.55 ? 0xffffff : 0x9ef5ec,
      life: 0.65 + Math.random() * 0.65,
    });
  }

  goSpiritWorld() {
    if (this.leaving) return;
    this.leaving = true;
    Story.mark('remembered_kohaku_name', 'spirit_world');
    fade(() => this.scene.switch('SpiritWorld'), 420);
  }

  returnToWorld(wrongName = false) {
    if (this.leaving) return;
    this.leaving = true;
    Story.mark('met_haku_flight', 'night_flight');
    G.from = 'flight';
    if (wrongName) {
      say('Đoán sai tên thật của Haku! Quay về Trại Chẻo báo lại cho NV9 ngay nhé!', 5000);
    }
    fade(() => this.scene.switch('World'), 480);
  }

  update(_, ms) {
    const dt = Math.min(0.05, ms / 1000);
    this.t += dt;
    tickClock(dt);

    const w = this.vw || this.scale.width;
    const h = this.vh || this.scale.height;

    const [ix, iy] = G.modal ? [0, 0] : input();
    const maxY = Math.round(h * 0.14);
    const maxX = Math.round(w * 0.10);
    this.targetYOffset = clamp(this.targetYOffset + iy * 150 * dt, -maxY, maxY);
    this.targetXOffset = clamp(this.targetXOffset + ix * 120 * dt, -maxX, maxX);
    const damp = 1 - Math.exp(-5.5 * dt);
    this.playerYOffset += (this.targetYOffset - this.playerYOffset) * damp;
    this.playerXOffset += (this.targetXOffset - this.playerXOffset) * damp;

    if (this.shootingStar) {
      const s = this.shootingStar;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.shootingStar = null;
    } else {
      this.shootTimer -= dt;
      if (this.shootTimer <= 0) {
        this.shootTimer = 4.2 + Math.random() * 4.5;
        this.shootingStar = {
          x: w * (0.25 + Math.random() * 0.65),
          y: h * (0.04 + Math.random() * 0.22),
          vx: -290 - Math.random() * 120,
          vy: 85 + Math.random() * 55,
          life: 0.72 + Math.random() * 0.28,
        };
      }
    }

    const intro = Math.min(1, this.t / 1.8);
    const easeIn = 1 - Math.pow(1 - intro, 3);
    const baseHx = -220 + (w * 0.50 + 220) * easeIn;

    const waveY = Math.sin(this.t * 1.85) * 14 + Math.sin(this.t * 0.92) * 5;
    const waveSlope = Math.cos(this.t * 1.85) * 0.045;
    const pitch = waveSlope + clamp((this.targetYOffset - this.playerYOffset) * 0.0020, -0.08, 0.08);

    const hx = baseHx + this.playerXOffset;
    const hy = h * 0.45 + waveY + this.playerYOffset;

    const fps = 5.5;
    if (this.hakuFrames.length) {
      this.flyPhase += dt * fps;
      const idx = Math.floor(this.flyPhase) % this.hakuFrames.length;
      const frac = this.flyPhase - Math.floor(this.flyPhase);
      if (idx !== this.curFrame) {
        this.prevFrame = this.curFrame;
        this.curFrame = idx;
        this.hakuPrevImg.setTexture(this.hakuFrames[this.prevFrame]);
        this.hakuImg.setTexture(this.hakuFrames[this.curFrame]);
      }
      const blend = Math.min(1, frac / 0.42);
      const easeBlend = blend * blend * (3 - 2 * blend);
      this.hakuPrevImg.setAlpha(1 - easeBlend);
      this.hakuImg.setAlpha(easeBlend);
    }

    const sc = this.dragonScale;
    this.hakuPrevImg.setPosition(hx, hy).setScale(sc).setFlipX(true).setRotation(pitch);
    this.hakuImg.setPosition(hx, hy).setScale(sc).setFlipX(true).setRotation(pitch);

    const tg = this.trailG;
    tg.clear();
    for (const wl of this.windLines) {
      wl.x -= wl.sp * dt;
      if (wl.x + wl.len < -20) {
        wl.x = w + 20 + Math.random() * 140;
        wl.y = 40 + Math.random() * (this.waterTopY - 60);
      }
      tg.fillStyle(wl.col, wl.alpha);
      tg.fillRect(Math.round(wl.x), Math.round(wl.y), wl.len, 2);
    }

    if (Math.random() < 0.50) {
      this.spawnSparkle(hx - Math.round(188 * sc), hy + Math.round(4 * sc));
    }
    const fg = this.fxG;
    fg.clear();
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const p = this.sparkles[i];
      p.life -= dt;
      if (p.life <= 0) { this.sparkles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      fg.fillStyle(p.col, Math.min(1, p.life / 0.45));
      fg.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    this.drawStars();
    this.drawWaterShimmer();

    if (!this.dialogueShown && this.t >= 2.0 && !G.modal && !this.leaving) {
      this.dialogueShown = true;
      Story.mark('met_haku_flight', 'night_flight');
      openDialogue(buildNightFlightScript(choice => {
        this.pendingAction = choice;
      }), () => {
        const act = this.pendingAction;
        this.pendingAction = null;
        if (act === 'correct' || act === 'bathhouse') {
          say('Chính xác! Tên thật của Haku là Nigihayami Kohaku Nushi — Haku đã thoát khỏi sự khống chế của Yubaba!', 4400);
          this.goSpiritWorld();
        } else if (act === 'wrong') {
          this.returnToWorld(true);
        } else if (act === 'return') {
          this.returnToWorld(false);
        } else {
          this.dialogueDone = true;
          say('Dùng phím ↑ ↓ / WASD để lướt gió cùng Haku. Bấm E để hạ cánh xuống Vùng Đất Linh Hồn!', 4600);
        }
      });
    }
  }
}
