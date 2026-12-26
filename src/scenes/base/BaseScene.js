// Nền chung của mọi map: nạp gói ảnh, camera, thời tiết, ánh sáng, trò chuyện.
// Phần người chơi, chỉ đường, menu và bản đồ nhỏ nằm ở các file cùng thư mục và được trộn vào ở cuối file.

import { Effects } from '../../things/Effects.js';
import { clamp, TINT, G, texKey, findNearest } from '../../core/data.js';
import { Economy } from '../../systems/progress/economy.js';
import { Quests } from '../../systems/progress/quest.js';
import { WeatherSystem, ambientFromWeather } from '../../systems/weather/weather.js';
import { SFX, callAudio } from '../../systems/audio/sfx.js';
import { say, hud, updateComic, openDialogue, setWeatherLabel, showComic } from '../../ui/ui.js';
import { Actor } from '../../engine/Actor.js';
import { speakerOf } from '../../content/speakers.js';
import { glowCanvas, labelCanvas, rgbHex, shadowCanvas } from './canvas.js';
import { PackScene } from '../../engine/PackScene.js';
import { playerMethods } from './player.js';
import { mountCallMethods } from './mountCall.js';
import { QuestGuide } from './QuestGuide.js';
import { Footprints } from '../../engine/Footprints.js';
import { Hearts } from '../../engine/Hearts.js';
import { menuMethods } from './menus.js';
import { mapInfoMethods } from './mapInfo.js';

export const zoomFor = () => (innerWidth < 700 ? 1.5 : Math.max(2, Math.min(5, Math.floor(innerWidth / 420)))) * G.zoomAdj;
export class BaseScene extends PackScene {
  initBase(w, h) {
    this.mw = w; this.mh = h; this.cc = null;
    if (!this.textures.exists('shadow')) this.textures.addCanvas('shadow', shadowCanvas());
    this.cameras.main.setZoom(zoomFor());
    // cảnh chạy lại vẫn là cùng một đối tượng: bỏ thời tiết cũ (đã huỷ theo cảnh) và gỡ listener khi rời cảnh
    this.weather = null;
    const onResize = () => { this.cameras.main.setZoom(zoomFor()); this.fitTint(); };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => this.scale.off('resize', onResize));
    this.tint = this.add.rectangle(0, 0, 1, 1, 0xffffff).setBlendMode(Phaser.BlendModes.MULTIPLY).setScrollFactor(0).setDepth(9e5);
    this._lastTintHex = -1; this._lastGlowAlpha = -1;
    this.fitTint();
    this.me = { x: 0, y: 0, dir: 'down', f: 0, ft: 0, moving: false, hoeT: 0, hoeDur: 0.42 };
    this.meA = new Actor(this);
    this.hearts = new Hearts(this);
    this.fx = new Effects(this);
    this.lbl = this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(8e5).setVisible(false);
    this.hudT = 0; this.doorLock = 0;
    this.footprints = new Footprints(this);
    this.questGuide = new QuestGuide(this);
    this._footDist = 0;
    this._footSide = 1;
    this._lastFx = null;
    this._lastFy = null;
    this.initMountCall();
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
  updateWeather(dt) {
    if (this.weather) { this.weather.update(dt, G.t); SFX.setAmbient(ambientFromWeather(this.weather)); }
    this.footprints.update(dt);
  }
  initLighting(map) {
    this.lightCfg = { mode: 'outdoor', tint: 0xffecd6, glowMax: 0.6, glowOffset: 0, ...map.lighting };
    this.glowKeys = [[255, 190, 100], [255, 226, 140], [255, 140, 50], [70, 220, 205]].map((c, i) => {
      const k = 'glow' + i;
      if (!this.textures.exists(k)) this.textures.addCanvas(k, glowCanvas(c));
      return k;
    });
    this.glows = (map.glows || []).map(g => this.addGlow(g));
  }
  addGlow(g) {
    const indoor = this.lightCfg.mode === 'indoor';
    const im = this.add.image(g.x, g.y, this.glowKeys[g.c || 0]).setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(this.lightCfg.mode === 'outdoor' ? 9.1e5 : 5e5).setAlpha(indoor ? this.lightCfg.glowMax : this._lastGlowAlpha || 0);
    if (g.r) im.setDisplaySize(g.r * 2, g.r * 2);
    return im;
  }
  updateLighting() {
    const cfg = this.lightCfg;
    this.questGuide.update();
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
    const tinted = cfg.dayTint ? base.map((v, i) => v * (cfg.dayTint[i] / 255)) : base;
    // map vốn đã tối (nghĩa địa, phế tích): minTint chặn đêm không đen kịt
    const col = cfg.minTint ? tinted.map((v, i) => Math.max(v, cfg.minTint[i])) : tinted;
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
      this.fx.love(n.x, n.y - 6, 2);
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
    this.fx.love(n.x, n.y - 6, 2);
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
  updateHearts(dt) { this.hearts.update(dt); }
  nameTag(list, maxd, nameOf) {
    const best = findNearest(list, this.me.x, this.me.y, maxd);
    if (best) { this.lbl.setTexture(texKey(this, labelCanvas(nameOf(best)))); this.lbl.setPosition(Math.round(best.x), Math.round(best.y - 30)).setVisible(true); } else this.lbl.setVisible(false);
    return best;
  }
  // số liệu trên HUD chỉ cần cập nhật 4 lần/giây
  tickHud(dt, awake, total) { this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; hud(awake, total); } }
  nearestTo(list, maxd) { return findNearest(list, this.me.x, this.me.y, maxd); }
  petDog(d, lines) {
    d.happy = 3; G.pets++; Economy.earn(3); SFX.play('pet'); this.fx.love(d.x, d.y, 4);
    Quests.progress('pet', 1);
    say(lines[G.pets % lines.length]);
  }
  callDogs(list) {
    callAudio.currentTime = 0; callAudio.play().catch(() => { });
    say('Chẻo ơi!', 1800);
    for (const d of list) { d.happy = 2; this.fx.love(d.x, d.y, 2); }
  }
}

Object.assign(BaseScene.prototype, playerMethods, menuMethods, mapInfoMethods, mountCallMethods);
