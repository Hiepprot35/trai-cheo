// hệ thống thời tiết động theo từng map (OOP constructor rõ ràng)

export class WeatherPreset {
  constructor({
    id,
    label = '',
    kind = 'none',
    count = 0,
    wind = 0,
    speedMin = 12,
    speedMax = 28,
    swayAmp = 0.15,
    swayFreq = 0.9,
    sizeW = 1,
    sizeH = 1,
    color = 0xffffff,
    alpha = 0.85,
    tilt = 0,
    overlayColor = 0xffffff,
    overlayAlpha = 0,
    durationMin = 24,
    durationMax = 45,
    companion = null,
  } = {}) {
    this.id = id;
    this.label = label;
    this.kind = kind;
    this.count = count;
    this.wind = wind;
    this.speedMin = speedMin;
    this.speedMax = speedMax;
    this.swayAmp = swayAmp;
    this.swayFreq = swayFreq;
    this.sizeW = sizeW;
    this.sizeH = sizeH;
    this.color = color;
    this.alpha = alpha;
    this.tilt = tilt;
    this.overlayColor = overlayColor;
    this.overlayAlpha = overlayAlpha;
    this.durationMin = durationMin;
    this.durationMax = durationMax;
    this.companion = companion; // cho phép pha thêm cánh hoa khi mưa phùn
  }
}

export class WeatherPresets {
  static SNOW = {
    light: new WeatherPreset({
      id: 'light',
      label: 'Tuyết rơi nhẹ',
      kind: 'snow',
      count: 65,
      wind: -4,
      speedMin: 10,
      speedMax: 22,
      swayAmp: 10,
      swayFreq: 0.7,
      sizeW: 1,
      sizeH: 1,
      color: 0xffffff,
      alpha: 0.78,
      durationMin: 26,
      durationMax: 44,
    }),
    snow: new WeatherPreset({
      id: 'snow',
      label: 'Tuyết rơi đều',
      kind: 'snow',
      count: 115,
      wind: -10,
      speedMin: 16,
      speedMax: 34,
      swayAmp: 14,
      swayFreq: 0.9,
      sizeW: 1.5,
      sizeH: 1.5,
      color: 0xffffff,
      alpha: 0.9,
      overlayColor: 0xeaf3ff,
      overlayAlpha: 0.04,
      durationMin: 28,
      durationMax: 48,
    }),
    blizzard: new WeatherPreset({
      id: 'blizzard',
      label: 'Gió tuyết lạnh',
      kind: 'snow',
      count: 170,
      wind: -46,
      speedMin: 34,
      speedMax: 62,
      swayAmp: 18,
      swayFreq: 1.4,
      sizeW: 2,
      sizeH: 1,
      color: 0xf4f9ff,
      alpha: 0.92,
      tilt: -0.35,
      overlayColor: 0xdce8f8,
      overlayAlpha: 0.11,
      durationMin: 18,
      durationMax: 30,
    }),
  };

  static JAPAN = {
    calm: new WeatherPreset({
      id: 'calm',
      label: 'Trời xuân êm dịu',
      kind: 'petals',
      count: 52,
      wind: 8,
      speedMin: 9,
      speedMax: 18,
      swayAmp: 18,
      swayFreq: 0.85,
      sizeW: 2,
      sizeH: 1,
      color: 0xf9b8cc,
      alpha: 0.92,
      durationMin: 26,
      durationMax: 44,
    }),
    breeze: new WeatherPreset({
      id: 'breeze',
      label: 'Gió hoa anh đào',
      kind: 'petals',
      count: 96,
      wind: 30,
      speedMin: 14,
      speedMax: 28,
      swayAmp: 24,
      swayFreq: 1.25,
      sizeW: 2,
      sizeH: 1,
      color: 0xf7a8c0,
      alpha: 0.96,
      tilt: 0.25,
      durationMin: 22,
      durationMax: 36,
    }),
    drizzle: new WeatherPreset({
      id: 'drizzle',
      label: 'Mưa phùn mùa xuân',
      kind: 'rain',
      count: 120,
      wind: 18,
      speedMin: 115,
      speedMax: 165,
      swayAmp: 0,
      swayFreq: 0,
      sizeW: 1,
      sizeH: 6,
      color: 0xcbe2f5,
      alpha: 0.58,
      tilt: 0.14,
      overlayColor: 0x7a96b8,
      overlayAlpha: 0.14,
      durationMin: 20,
      durationMax: 34,
      companion: { count: 18, color: 0xf7b8cc, sizeW: 2, sizeH: 1, speedScale: 0.2, alpha: 0.78 },
    }),
  };

  static AUTUMN = {
    breeze: new WeatherPreset({
      id: 'breeze',
      label: 'Lá vàng bay nhẹ',
      kind: 'leaves',
      count: 58,
      wind: 18,
      speedMin: 12,
      speedMax: 24,
      swayAmp: 20,
      swayFreq: 0.9,
      sizeW: 2,
      sizeH: 1.5,
      color: 0xf2b84b,
      alpha: 0.94,
      tilt: 0.2,
      durationMin: 24,
      durationMax: 42,
    }),
    gust: new WeatherPreset({
      id: 'gust',
      label: 'Gió thu Paris',
      kind: 'leaves',
      count: 105,
      wind: 36,
      speedMin: 18,
      speedMax: 34,
      swayAmp: 26,
      swayFreq: 1.3,
      sizeW: 2.5,
      sizeH: 1.5,
      color: 0xe6953a,
      alpha: 0.96,
      tilt: 0.35,
      overlayColor: 0xffebd2,
      overlayAlpha: 0.06,
      durationMin: 20,
      durationMax: 34,
    }),
    drizzle: new WeatherPreset({
      id: 'drizzle',
      label: 'Mưa phùn Paris',
      kind: 'rain',
      count: 110,
      wind: 16,
      speedMin: 110,
      speedMax: 155,
      swayAmp: 0,
      swayFreq: 0,
      sizeW: 1,
      sizeH: 6,
      color: 0xcbe2f5,
      alpha: 0.56,
      tilt: 0.14,
      overlayColor: 0x6f84a8,
      overlayAlpha: 0.14,
      durationMin: 20,
      durationMax: 34,
      companion: { count: 16, color: 0xf2b84b, sizeW: 2, sizeH: 1.5, speedScale: 0.22, alpha: 0.85 },
    }),
  };
}

export class WeatherParticle {
  constructor(scene, depth = 7e5) {
    this.im = scene.add.rectangle(0, 0, 1, 1, 0xffffff).setDepth(depth).setVisible(false);
    this.x = 0;
    this.y = 0;
    this.speed = 20;
    this.phase = Math.random() * Math.PI * 2;
    this.isCompanion = false;
    this.active = false;
  }

  configure(preset, isCompanion, w, h, randomY = true) {
    this.isCompanion = isCompanion;
    this.active = true;
    const c = isCompanion && preset.companion ? preset.companion : null;
    const sw = c ? c.sizeW : preset.sizeW;
    const sh = c ? c.sizeH : preset.sizeH;
    const color = c ? c.color : preset.color;
    const alpha = c ? c.alpha : preset.alpha;
    const tilt = c ? 0.15 : preset.tilt;
    const spScale = c ? c.speedScale : 1;

    this.im.setSize(sw, sh).setFillStyle(color, alpha).setRotation(tilt).setVisible(true);
    this.speed = (preset.speedMin + Math.random() * (preset.speedMax - preset.speedMin)) * spScale;
    this.phase = Math.random() * Math.PI * 2;
    this.x = Math.random() * Math.max(1, w);
    this.y = randomY ? Math.random() * Math.max(1, h) : -4 - Math.random() * 14;
  }

  hide() {
    this.active = false;
    this.im.setVisible(false);
  }

  step(dt, t, wv, preset) {
    if (!this.active) return;
    const sway = this.isCompanion
      ? Math.sin(t * 1.1 + this.phase) * 16
      : Math.sin(t * preset.swayFreq + this.phase) * preset.swayAmp;
    const wind = this.isCompanion ? preset.wind * 0.65 : preset.wind;

    this.y += this.speed * dt;
    this.x += (wind + sway) * dt;

    const w = Math.max(1, wv.width);
    const h = Math.max(1, wv.height);
    if (this.y > h + 6) { this.y = -4; this.x = Math.random() * w; }
    if (this.x > w + 6) this.x = -4;
    if (this.x < -6) this.x = w + 4;

    this.im.setPosition(Math.round(wv.x + this.x), Math.round(wv.y + this.y));
  }
}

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

    this.overlay = null;
    this.pool = [];

    if (this.type !== 'none' && this.order.length > 0) {
      const maxCount = this.order.reduce((m, id) => {
        const p = this.presets[id];
        return Math.max(m, p.count + (p.companion ? p.companion.count : 0));
      }, 0);
      this.overlay = scene.add.rectangle(0, 0, 30000, 30000, 0xffffff, 0)
        .setScrollFactor(0)
        .setDepth(8.9e5);
      this.pool = Array.from({ length: maxCount }, () => new WeatherParticle(scene, 7e5));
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
    return {};
  }

  fitOverlay() {
    if (!this.overlay) return;
    const cam = this.scene.cameras.main;
    this.overlay.setPosition(cam.width / 2, cam.height / 2);
  }

  get stateLabel() {
    return this.current ? this.current.label : '';
  }

  setState(id, notify = true) {
    const preset = this.presets[id];
    if (!preset) return;
    const changed = this.current !== preset;
    this.current = preset;
    this.timer = preset.durationMin + Math.random() * (preset.durationMax - preset.durationMin);

    const wv = this.scene.cameras.main.worldView;
    const w = wv.width > 0 ? wv.width : 800;
    const h = wv.height > 0 ? wv.height : 500;
    const compCount = preset.companion ? preset.companion.count : 0;

    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (i < preset.count) p.configure(preset, false, w, h, true);
      else if (i < preset.count + compCount) p.configure(preset, true, w, h, true);
      else p.hide();
    }

    if (this.overlay) this.overlay.setFillStyle(preset.overlayColor, this.curOverlayAlpha);
    if (changed && notify && this.onChange) this.onChange(preset);
  }

  next(notify = true) {
    if (this.order.length < 2) return;
    const idx = this.order.indexOf(this.current ? this.current.id : this.order[0]);
    this.setState(this.order[(idx + 1) % this.order.length], notify);
  }

  update(dt, t) {
    if (!this.current || this.type === 'none') return;
    if (this.autoCycle) {
      this.timer -= dt;
      if (this.timer <= 0) {
        const candidates = this.order.filter(id => id !== this.current.id);
        const pick = candidates[Math.floor(Math.random() * candidates.length)] || this.current.id;
        this.setState(pick, true);
      }
    }

    const wv = this.scene.cameras.main.worldView;
    for (const p of this.pool) p.step(dt, t, wv, this.current);

    if (this.overlay) {
      const target = this.current.overlayAlpha;
      this.curOverlayAlpha += (target - this.curOverlayAlpha) * Math.min(1, dt * 1.6);
      this.overlay.setFillStyle(this.current.overlayColor, this.curOverlayAlpha);
    }
  }

  destroy() {
    for (const p of this.pool) p.im.destroy();
    this.pool = [];
    if (this.overlay) { this.overlay.destroy(); this.overlay = null; }
  }
}
