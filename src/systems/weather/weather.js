// Hệ thời tiết của một cảnh: đổi kiểu theo thời gian, chạy hạt, mây, gió, sét và lớp phủ màu.
import { SFX } from '../audio/sfx.js';
import { WX_SHEETS } from './weatherSheets.js';
import { WeatherPresets } from './weatherPresets.js';
import { rnd, pick, cutSheets, sprite, show, WeatherImpactPool, WeatherParticle } from './weatherParticles.js';

export { WeatherPresets };

export class WeatherSystem {
  constructor(scene, config = {}) {
    this.scene = scene;
    this.type = config.type || 'none';
    this.autoCycle = config.autoCycle !== false;
    this.onChange = typeof config.onChange === 'function' ? config.onChange : null;

    this.presets = this.resolvePresets(config);
    this.order = Object.keys(this.presets);
    this.current = null;
    this.timer = 0;
    this.curOverlayAlpha = 0;
    this._lastOverlayColor = -1;
    this.activeCount = 0;

    // Trạng thái tia sét & chớp sáng
    this.boltTimer = 6;
    this.flashAlpha = 0;
    this.boltAge = -1;
    this.thunderDelay = -1;
    this.gustTimer = 1;

    this.overlay = null;
    this.flashRect = null;
    this.bolt = null;
    this.layers = [];
    this.rays = [];
    this.gusts = [];
    this.pool = [];
    this.impacts = null;

    if (this.type !== 'none' && this.order.length > 0) {
      cutSheets(scene);
      const maxCount = this.order.reduce((m, id) => {
        const p = this.presets[id];
        return Math.max(m, p.count + (p.companion ? p.companion.count : 0));
      }, 0);
      this.overlay = scene.add.rectangle(0, 0, 1, 1, 0xffffff, 0).setScrollFactor(0).setDepth(8.9e5);
      this.flashRect = scene.add.rectangle(0, 0, 1, 1, 0xdff2ff, 0).setScrollFactor(0).setDepth(8.95e5);
      this.bolt = sprite(scene, 'wx_bolt', 8.96e5);
      // lớp tile trôi: bóng mây, hai lớp sương, tuyết bụi của gió tuyết. speed: px/giây, when: lúc nào hiện
      this.layers = [
        { key: 'wx_cloud_shadow', v: 0, speed: 9, depth: 8.87e5, when: p => (p.kind === 'cloudy' ? 1 : 0) },
        { key: 'wx_fog_tile', v: 0, speed: 11, depth: 8.88e5, when: p => (p.kind === 'fog' ? 0.85 : 0) },
        { key: 'wx_fog_tile', v: 1, speed: -5, depth: 8.881e5, when: p => (p.kind === 'fog' ? 0.6 : 0) },
        { key: 'wx_fog_tile', v: 1, speed: -95, depth: 8.882e5, when: p => (p.kind === 'snow' && p.lightning ? 0.55 : 0) },
      ].map(l => ({ ...l, x: 0, alpha: 0, im: scene.add.tileSprite(0, 0, 8, 8, l.key, `${l.v}_0`).setScrollFactor(0).setDepth(l.depth).setVisible(false) }));
      this.rays = [0, 1, 0].map((v, i) => ({ i, alpha: 0, im: scene.add.image(0, 0, 'wx_sun_ray', `${v}_0`).setOrigin(0, 0).setScrollFactor(0).setDepth(8.93e5).setBlendMode('ADD').setVisible(false) }));
      this.gusts = Array.from({ length: 7 }, () => ({ im: sprite(scene, 'wx_gust', 7e5 - 2), age: -1 }));
      this.pool = Array.from({ length: maxCount }, () => new WeatherParticle(scene, 7e5));
      this.impacts = new WeatherImpactPool(scene);
      this.fitOverlay();
      this.setState(config.initial || this.order[0], false);
    }
  }

  resolvePresets(config) {
    if (this.type === 'none') return {};
    if (config.presets) return config.presets;
    if (this.type === 'snow') return WeatherPresets.SNOW;
    if (this.type === 'petals') return WeatherPresets.JAPAN;
    if (this.type === 'leaves') return WeatherPresets.AUTUMN;
    if (this.type === 'summer') return WeatherPresets.SUMMER;
    if (this.type === 'four_seasons') return WeatherPresets.FOUR_SEASONS;
    return {};
  }

  fitOverlay() {
    if (!this.overlay) return;
    const cam = this.scene.cameras.main;
    const z = cam.zoom || 1;
    const ow = cam.width / z + 8;
    const oh = cam.height / z + 8;
    this.overlay.setPosition(cam.width / 2, cam.height / 2).setSize(ow, oh);
    if (this.flashRect) this.flashRect.setPosition(cam.width / 2, cam.height / 2).setSize(ow, oh);
  }

  get stateLabel() {
    return this.current ? this.current.label : '';
  }

  spawnImpact(p, x, y) {
    if (!this.impacts) return;
    if (p.kind === 'rain') {
      if (p.variant % 3 === 0 || Math.random() > 0.9) return;       // giọt ở xa không bắn tia
      this.impacts.spawn('wx_splash', p.variant % 3 === 2 ? 1 : 0, x, y);
    } else if (p.kind === 'leaves') {
      if (Math.random() < 0.36) this.impacts.spawn('wx_leaf', p.variant, x, y);
    } else if (p.kind === 'petals') {
      if (Math.random() < 0.38) this.impacts.spawn('wx_petal', p.variant, x, y);
    } else if (p.kind === 'snow') {
      if (Math.random() < 0.55) this.impacts.spawn('wx_snow_land', p.variant >= 2 ? 1 : 0, x, y);
    }
  }

  setState(id, notify = true) {
    const preset = this.presets[id];
    if (!preset) return;
    const changed = this.current !== preset;
    this.current = preset;
    this.timer = rnd(preset.durationMin, preset.durationMax);

    // Xoá hiệu ứng đọng đất cũ khi đổi mùa/thời tiết
    if (this.impacts) this.impacts.clear();
    for (const g of this.gusts) { g.age = -1; g.im.setVisible(false); }

    if (preset.lightning) {
      this.boltTimer = rnd(2.2, 5.2);
    } else {
      this.flashAlpha = 0;
      this.boltAge = -1;
      this.thunderDelay = -1;
      if (this.bolt) this.bolt.setVisible(false);
      if (this.flashRect) this.flashRect.setFillStyle(0xdff2ff, 0);
    }

    const wv = this.scene.cameras.main.worldView;
    const w = wv.width > 0 ? wv.width : 800;
    const h = wv.height > 0 ? wv.height : 500;
    this.activeCount = preset.count + (preset.companion ? preset.companion.count : 0);

    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (i < this.activeCount) p.configure(preset, i >= preset.count, wv.x, wv.y, w, h, true);
      else if (p.active) p.hide();
    }

    if (this.overlay && this._lastOverlayColor !== preset.overlayColor) {
      this._lastOverlayColor = preset.overlayColor;
      this.overlay.setFillStyle(preset.overlayColor, this.curOverlayAlpha);
    }
    if (changed && notify && this.onChange) this.onChange(preset);
  }

  next(notify = true) {
    if (this.order.length < 2) return;
    const idx = this.order.indexOf(this.current ? this.current.id : this.order[0]);
    this.setState(this.order[(idx + 1) % this.order.length], notify);
  }

  // sương, bóng mây, tia nắng: hiện/tắt từ từ; lớp tile neo theo toạ độ thế giới và trôi theo gió
  updateLayers(dt, t, wv) {
    const cam = this.scene.cameras.main, z = cam.zoom || 1;
    const ow = Math.ceil(cam.width / z) + 8, oh = Math.ceil(cam.height / z) + 8;
    const left = cam.width / 2 - ow / 2, top = cam.height / 2 - oh / 2;
    for (const l of this.layers) {
      l.alpha += (l.when(this.current) - l.alpha) * Math.min(1, dt * 0.9);
      const on = l.alpha > 0.01;
      l.im.setVisible(on);
      if (!on) continue;
      l.x += l.speed * dt;
      if (l.im.width !== ow || l.im.height !== oh) l.im.setSize(ow, oh);
      l.im.setPosition(cam.width / 2, cam.height / 2).setAlpha(l.alpha);
      l.im.setTilePosition(Math.round(wv.x - 4 - l.x), Math.round(wv.y - 4));
    }
    const sunny = this.current.kind === 'sun' ? 1 : 0;
    for (const r of this.rays) {
      r.alpha += (sunny - r.alpha) * Math.min(1, dt * 0.6);
      const on = r.alpha > 0.01;
      r.im.setVisible(on);
      if (!on) continue;
      r.im.setScale(1, Math.max(1, Math.round(oh * 0.8 / 192))).setPosition(Math.round(left + ow * (r.i * 0.36 - 0.1) + Math.sin(t * 0.21 + r.i * 2.1) * 10), top - 8)
        .setAlpha(r.alpha * (0.62 + 0.25 * Math.sin(t * 0.55 + r.i * 2.4)));
    }
  }

  // vệt gió thỉnh thoảng lướt ngang khi trời nổi gió
  updateGusts(dt, wv) {
    const p = this.current, windy = Math.abs(p.wind) >= 28 && p.kind !== 'rain';
    this.gustTimer -= dt;
    if (windy && this.gustTimer <= 0) {
      const g = this.gusts.find(q => q.age < 0);
      this.gustTimer = p.lightning ? rnd(0.12, 0.4) : rnd(0.5, 1.4);
      if (g) {
        g.age = 0;
        g.dir = p.wind < 0 ? -1 : 1;
        g.v = Math.random() < 0.35 ? 1 : 0;
        g.x = wv.x + Math.random() * wv.width;
        g.y = wv.y + Math.random() * wv.height;
      }
    }
    const m = WX_SHEETS.wx_gust;
    for (const g of this.gusts) {
      if (g.age < 0) continue;
      g.age += dt;
      const i = Math.floor(g.age * m.fps);
      if (i >= m.frames) { g.age = -1; g.im.setVisible(false); continue; }
      g.x += g.dir * 60 * dt;
      show(g.im, 'wx_gust', g.v, i);
      g.im.setFlipX(g.dir < 0).setOrigin(g.dir < 0 ? 1 : 0, 0.5).setPosition(Math.round(g.x), Math.round(g.y)).setVisible(true);
    }
  }

  triggerLightning() {
    const wv = this.scene.cameras.main.worldView;
    this.boltAge = 0;
    this.boltVariant = pick(WX_SHEETS.wx_bolt.variants);
    this.bolt.setPosition(Math.round(wv.x + wv.width * rnd(0.16, 0.84)), Math.round(wv.y + wv.height * rnd(0.45, 0.85)))
      .setFlipX(Math.random() < 0.5);
    this.flashAlpha = rnd(0.42, 0.58);
    this.thunderDelay = rnd(0.08, 0.3);
  }

  update(dt, t) {
    if (!this.current || this.type === 'none') return;
    if (this.autoCycle) {
      this.timer -= dt;
      if (this.timer <= 0) this.next(true);
    }

    const wv = this.scene.cameras.main.worldView;
    const wx = wv.x, wy = wv.y;
    const w = wv.width > 1 ? wv.width : 1;
    const h = wv.height > 1 ? wv.height : 1;
    const onImpact = (p, x, y) => this.spawnImpact(p, x, y);
    for (let i = 0; i < this.activeCount; i++) this.pool[i].step(dt, t, wx, wy, w, h, this.current, onImpact);
    this.impacts.update(dt);
    this.updateLayers(dt, t, wv);
    this.updateGusts(dt, wv);

    const target = this.current.overlayAlpha;
    const diff = target - this.curOverlayAlpha;
    if (Math.abs(diff) > 0.0005) {
      this.curOverlayAlpha += diff * Math.min(1, dt * 0.45);
      this.overlay.setFillStyle(this.current.overlayColor, this.curOverlayAlpha);
    }

    if (this.current.lightning) {
      this.boltTimer -= dt;
      if (this.boltTimer <= 0) {
        this.triggerLightning();
        this.boltTimer = this.current.kind === 'snow' ? rnd(10, 19) : rnd(5, 11);
      }
    }

    if (this.thunderDelay >= 0) {
      this.thunderDelay -= dt;
      if (this.thunderDelay <= 0) {
        this.thunderDelay = -1;
        SFX.play('thunder');
      }
    }

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.45);
      this.flashRect.setFillStyle(this.current.kind === 'snow' ? 0xd8ecff : 0xf4faff, this.flashAlpha);
    }

    if (this.boltAge >= 0) {
      const m = WX_SHEETS.wx_bolt, i = Math.floor(this.boltAge * m.fps);
      this.boltAge += dt;
      if (i >= m.frames) { this.boltAge = -1; this.bolt.setVisible(false); }
      else { show(this.bolt, 'wx_bolt', this.boltVariant, i); this.bolt.setVisible(true); }
    }
  }

  destroy() {
    for (const p of this.pool) p.im.destroy();
    this.pool = [];
    for (const l of this.layers) l.im.destroy();
    for (const r of this.rays) r.im.destroy();
    for (const g of this.gusts) g.im.destroy();
    this.layers = []; this.rays = []; this.gusts = [];
    if (this.impacts) { this.impacts.destroy(); this.impacts = null; }
    if (this.overlay) { this.overlay.destroy(); this.overlay = null; }
    if (this.flashRect) { this.flashRect.destroy(); this.flashRect = null; }
    if (this.bolt) { this.bolt.destroy(); this.bolt = null; }
  }
}

// tiếng nền hợp với thời tiết đang hiện
export const ambientFromWeather = w => {
  if (!w || w.type === 'none') return 'none';
  const k = w.current?.kind;
  if (k === 'rain') return 'rain';
  if (k === 'snow') return 'snow';
  if (k === 'petals' || k === 'leaves') return 'breeze';
  return 'none';
};
