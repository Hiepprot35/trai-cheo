// hệ thống thời tiết động theo từng map (OOP constructor rõ ràng)
// Nâng cấp: mưa rơi chạm đất bật tia nước / gợn sóng, lá/cánh hoa bay lật & đọng lại trên cỏ, tuyết tan dần trên đất.
import { SFX } from './sfx.js';

const PALETTES = {
  petals: [0xf9b8cc, 0xf7a8c0, 0xffd6e4, 0xffe6ef],
  leaves_autumn: [0xf2b84b, 0xe6953a, 0xd46a3a, 0xf6d06f],
  leaves_summer: [0x8cd973, 0x6ec25a, 0xa8e284, 0x5ab04d],
  snow: [0xffffff, 0xf2f8ff, 0xe4f1ff],
  rain: [0xcbe2f5, 0xbde0ff, 0xd8efff],
  sun: [0xffe885, 0xfff5bf, 0xffd966],
  fog: [0xe6f0f7, 0xd9e6f0, 0xf2f7fb],
  cloudy: [0xffffff, 0xe8f1fa, 0xd6e4f2],
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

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
    durationMin = 90,
    durationMax = 140,
    companion = null,
    lightning = false,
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
    this.companion = companion;
    this.lightning = lightning;
  }
}

export class WeatherPresets {
  static SNOW = {
    light: new WeatherPreset({
      id: 'light',
      label: 'Tuyết rơi nhẹ',
      kind: 'snow',
      count: 110,
      wind: -6,
      speedMin: 12,
      speedMax: 24,
      swayAmp: 12,
      swayFreq: 0.78,
      sizeW: 1.5,
      sizeH: 1.5,
      color: 0xffffff,
      alpha: 0.88,
      overlayColor: 0xeaf3ff,
      overlayAlpha: 0.05,
      durationMin: 24,
      durationMax: 36,
      companion: { count: 22, color: 0xf5faff, sizeW: 2.5, sizeH: 2.5, speedScale: 0.75, alpha: 0.78, kind: 'snow' },
    }),
    snow: new WeatherPreset({
      id: 'snow',
      label: 'Tuyết rơi đều',
      kind: 'snow',
      count: 190,
      wind: -14,
      speedMin: 16,
      speedMax: 36,
      swayAmp: 16,
      swayFreq: 0.94,
      sizeW: 2,
      sizeH: 2,
      color: 0xffffff,
      alpha: 0.94,
      overlayColor: 0xeaf3ff,
      overlayAlpha: 0.10,
      durationMin: 24,
      durationMax: 38,
      companion: { count: 40, color: 0xffffff, sizeW: 3, sizeH: 3, speedScale: 0.7, alpha: 0.84, kind: 'snow' },
    }),
    fog: new WeatherPreset({
      id: 'fog',
      label: 'Sương mù lạnh giá',
      kind: 'fog',
      count: 42,
      wind: 14,
      speedMin: 3,
      speedMax: 7,
      swayAmp: 6,
      swayFreq: 0.45,
      sizeW: 4,
      sizeH: 2,
      color: 0xe6f0f7,
      alpha: 0.34,
      overlayColor: 0xcfe0f0,
      overlayAlpha: 0.28,
      durationMin: 26,
      durationMax: 40,
    }),
    blizzard: new WeatherPreset({
      id: 'blizzard',
      label: 'Gió tuyết lạnh',
      kind: 'snow',
      count: 260,
      wind: -50,
      speedMin: 38,
      speedMax: 68,
      swayAmp: 20,
      swayFreq: 1.45,
      sizeW: 2.5,
      sizeH: 1.5,
      color: 0xf4f9ff,
      alpha: 0.96,
      tilt: -0.35,
      overlayColor: 0xbfd0e8,
      overlayAlpha: 0.22,
      durationMin: 18,
      durationMax: 28,
      companion: { count: 50, color: 0xffffff, sizeW: 3, sizeH: 2, speedScale: 0.8, alpha: 0.88, kind: 'snow' },
      lightning: true,
    }),
  };

  static JAPAN = {
    calm: new WeatherPreset({
      id: 'calm',
      label: 'Trời xuân êm dịu',
      kind: 'petals',
      count: 58,
      wind: 10,
      speedMin: 10,
      speedMax: 19,
      swayAmp: 19,
      swayFreq: 0.88,
      sizeW: 2.5,
      sizeH: 1.5,
      color: 0xf9b8cc,
      alpha: 0.94,
      durationMin: 34,
      durationMax: 50,
    }),
    breeze: new WeatherPreset({
      id: 'breeze',
      label: 'Gió hoa anh đào',
      kind: 'petals',
      count: 100,
      wind: 30,
      speedMin: 14,
      speedMax: 28,
      swayAmp: 25,
      swayFreq: 1.25,
      sizeW: 2.5,
      sizeH: 1.5,
      color: 0xf7a8c0,
      alpha: 0.96,
      tilt: 0.25,
      durationMin: 32,
      durationMax: 48,
    }),
    cloudy: new WeatherPreset({
      id: 'cloudy',
      label: 'Trời nhiều mây',
      kind: 'cloudy',
      count: 26,
      wind: 16,
      speedMin: 1,
      speedMax: 3,
      swayAmp: 4,
      swayFreq: 0.35,
      sizeW: 3,
      sizeH: 2,
      color: 0xffffff,
      alpha: 0.30,
      overlayColor: 0xbfd4e8,
      overlayAlpha: 0.13,
      durationMin: 30,
      durationMax: 46,
    }),
    drizzle: new WeatherPreset({
      id: 'drizzle',
      label: 'Mưa phùn mùa xuân',
      kind: 'rain',
      count: 120,
      wind: 18,
      speedMin: 120,
      speedMax: 170,
      swayAmp: 0,
      swayFreq: 0,
      sizeW: 1,
      sizeH: 6,
      color: 0xcbe2f5,
      alpha: 0.62,
      tilt: 0.14,
      overlayColor: 0x7a96b8,
      overlayAlpha: 0.14,
      durationMin: 28,
      durationMax: 42,
      companion: { count: 22, color: 0xf7b8cc, sizeW: 2.5, sizeH: 1.5, speedScale: 0.16, alpha: 0.86, kind: 'petals' },
    }),
  };

  static AUTUMN = {
    breeze: new WeatherPreset({
      id: 'breeze',
      label: 'Lá vàng bay nhẹ',
      kind: 'leaves',
      count: 64,
      wind: 18,
      speedMin: 12,
      speedMax: 24,
      swayAmp: 22,
      swayFreq: 0.95,
      sizeW: 3,
      sizeH: 1.5,
      color: 0xf2b84b,
      alpha: 0.95,
      tilt: 0.2,
      durationMin: 34,
      durationMax: 50,
    }),
    gust: new WeatherPreset({
      id: 'gust',
      label: 'Gió thu Paris',
      kind: 'leaves',
      count: 110,
      wind: 36,
      speedMin: 18,
      speedMax: 34,
      swayAmp: 28,
      swayFreq: 1.35,
      sizeW: 3,
      sizeH: 1.5,
      color: 0xe6953a,
      alpha: 0.96,
      tilt: 0.35,
      overlayColor: 0xffebd2,
      overlayAlpha: 0.06,
      durationMin: 30,
      durationMax: 45,
    }),
    fog: new WeatherPreset({
      id: 'fog',
      label: 'Sương mù sáng sớm',
      kind: 'fog',
      count: 46,
      wind: 12,
      speedMin: 2,
      speedMax: 6,
      swayAmp: 5,
      swayFreq: 0.4,
      sizeW: 4,
      sizeH: 2,
      color: 0xf2f7fb,
      alpha: 0.36,
      overlayColor: 0xdce6ed,
      overlayAlpha: 0.26,
      durationMin: 28,
      durationMax: 44,
    }),
    drizzle: new WeatherPreset({
      id: 'drizzle',
      label: 'Mưa phùn Paris',
      kind: 'rain',
      count: 110,
      wind: 16,
      speedMin: 115,
      speedMax: 160,
      swayAmp: 0,
      swayFreq: 0,
      sizeW: 1,
      sizeH: 6,
      color: 0xcbe2f5,
      alpha: 0.60,
      tilt: 0.14,
      overlayColor: 0x6f84a8,
      overlayAlpha: 0.14,
      durationMin: 28,
      durationMax: 42,
      companion: { count: 20, color: 0xf2b84b, sizeW: 2.5, sizeH: 1.5, speedScale: 0.18, alpha: 0.88, kind: 'leaves' },
    }),
  };

  static SUMMER = {
    sunny: new WeatherPreset({
      id: 'sunny',
      label: 'Nắng vàng rực rỡ',
      kind: 'sun',
      count: 34,
      wind: 6,
      speedMin: 4,
      speedMax: 10,
      swayAmp: 12,
      swayFreq: 0.65,
      sizeW: 2,
      sizeH: 2,
      color: 0xffe885,
      alpha: 0.64,
      overlayColor: 0xfff0b8,
      overlayAlpha: 0.06,
      durationMin: 36,
      durationMax: 52,
      companion: { count: 16, color: 0x8cd973, sizeW: 2.5, sizeH: 1.5, speedScale: 1.4, alpha: 0.82, kind: 'leaves' },
    }),
    breeze: new WeatherPreset({
      id: 'breeze',
      label: 'Gió hè mát dịu',
      kind: 'leaves',
      count: 48,
      wind: 22,
      speedMin: 10,
      speedMax: 20,
      swayAmp: 20,
      swayFreq: 1.05,
      sizeW: 2.5,
      sizeH: 1.5,
      color: 0x8cd973,
      alpha: 0.90,
      tilt: 0.2,
      overlayColor: 0xf5ffe0,
      overlayAlpha: 0.04,
      durationMin: 32,
      durationMax: 48,
    }),
    cloudy: new WeatherPreset({
      id: 'cloudy',
      label: 'Mây trôi dịu mát',
      kind: 'cloudy',
      count: 28,
      wind: 18,
      speedMin: 1,
      speedMax: 3,
      swayAmp: 4,
      swayFreq: 0.35,
      sizeW: 3,
      sizeH: 2,
      color: 0xe8f1fa,
      alpha: 0.32,
      overlayColor: 0xb0c9e0,
      overlayAlpha: 0.14,
      durationMin: 30,
      durationMax: 46,
    }),
    shower: new WeatherPreset({
      id: 'shower',
      label: 'Mưa rào mùa hạ',
      kind: 'rain',
      count: 190,
      wind: 24,
      speedMin: 165,
      speedMax: 225,
      swayAmp: 0,
      swayFreq: 0,
      sizeW: 1,
      sizeH: 8,
      color: 0xbde0ff,
      alpha: 0.68,
      tilt: 0.16,
      overlayColor: 0x5c7ea3,
      overlayAlpha: 0.18,
      durationMin: 26,
      durationMax: 40,
      companion: { count: 14, color: 0x8cd973, sizeW: 2.5, sizeH: 1.5, speedScale: 0.14, alpha: 0.84, kind: 'leaves' },
    }),
    storm: new WeatherPreset({
      id: 'storm',
      label: 'Dông sét mùa hạ',
      kind: 'rain',
      count: 250,
      wind: 42,
      speedMin: 215,
      speedMax: 280,
      swayAmp: 0,
      swayFreq: 0,
      sizeW: 1.5,
      sizeH: 10,
      color: 0xd4ecff,
      alpha: 0.80,
      tilt: 0.24,
      overlayColor: 0x263852,
      overlayAlpha: 0.34,
      durationMin: 22,
      durationMax: 34,
      lightning: true,
    }),
  };

  static FOUR_SEASONS = (() => {
    const out = {};
    const addGroup = (season, prefix, src) => {
      for (const [k, p] of Object.entries(src)) {
        const id = `${season}_${k}`;
        out[id] = new WeatherPreset({ ...p, id, label: `${prefix}: ${p.label}` });
        out[id].season = season;
      }
    };
    addGroup('spring', 'Xuân', WeatherPresets.JAPAN);
    addGroup('summer', 'Hạ', WeatherPresets.SUMMER);
    addGroup('autumn', 'Thu', WeatherPresets.AUTUMN);
    addGroup('winter', 'Đông', WeatherPresets.SNOW);
    return out;
  })();
}

// Hiệu ứng chạm đất gom vào 2 lớp Graphics batch (cực nhẹ & rõ nét ngay cả khi zoom xa):
// - groundG (dưới nhân vật/cây): gợn sóng nước mưa, mảng tuyết đọng tan dần, lá/cánh hoa rơi đọng trên đất
// - popG (ngay dưới lớp hạt rơi): tia nước bắn nảy lên và cụm tuyết vỡ bông đúng khoảnh khắc chạm đất
class WeatherImpactPool {
  constructor(scene, max = 380) {
    this.max = max;
    this.groundG = scene.add.graphics().setDepth(2);
    this.popG = scene.add.graphics().setDepth(7e5 - 1);
    this.items = Array.from({ length: max }, () => ({
      active: false, kind: 'none', x: 0, y: 0, t: 0, life: 0.3,
      color: 0xffffff, w: 2, h: 1.5, seed: 0,
    }));
    this.idx = 0;
  }

  clear() {
    for (let i = 0; i < this.max; i++) this.items[i].active = false;
    this.groundG.clear();
    this.popG.clear();
  }

  spawn(kind, x, y, color, w = 2, h = 1.5) {
    const it = this.items[this.idx];
    this.idx = (this.idx + 1) % this.max;
    it.active = true;
    it.kind = kind;
    it.x = x;
    it.y = y;
    it.t = 0;
    it.color = color;
    it.w = w;
    it.h = h;
    it.seed = Math.random();
    if (kind === 'splash') it.life = 0.38 + Math.random() * 0.14;
    else if (kind === 'leaf' || kind === 'petal') it.life = 2.6 + Math.random() * 2.2;
    else if (kind === 'snow') it.life = 3.0 + Math.random() * 2.2;
    else it.life = 0.35;
  }

  update(dt) {
    const gg = this.groundG;
    const pg = this.popG;
    gg.clear();
    pg.clear();

    for (let i = 0; i < this.max; i++) {
      const it = this.items[i];
      if (!it.active) continue;
      it.t += dt;
      if (it.t >= it.life) {
        it.active = false;
        continue;
      }
      const u = it.t / it.life;
      const x = Math.round(it.x);
      const y = Math.round(it.y);

      if (it.kind === 'splash') {
        // 1. Vòng gợn sóng đôi mở rộng rõ trên mặt đất/mặt nước
        const a = (1 - u) * 0.85;
        const rx = 2 + u * 7.5;
        const ry = 1 + u * 2.8;
        gg.lineStyle(1.4, it.color, a);
        gg.strokeEllipse(x, y, rx * 2, ry * 2);
        if (u > 0.16 && u < 0.82) {
          const iu = (u - 0.16) / 0.66;
          gg.lineStyle(1, 0xf2faff, (1 - iu) * 0.72);
          gg.strokeEllipse(x, y, (1.5 + iu * 4.5) * 2, (0.8 + iu * 1.8) * 2);
        }
        // 2. Tia nước trắng nảy ngược lên đúng lúc giọt mưa chạm đất
        if (u < 0.45) {
          const p = u / 0.45;
          const pa = (1 - p * 0.5) * 0.95;
          const arc = Math.sin(p * Math.PI);
          const dy = Math.round(arc * 5.2);
          const dx = Math.round(1.5 + p * 6.5);
          pg.fillStyle(0xf0f9ff, pa);
          pg.fillRect(x - dx, y - dy, 2, 2);
          pg.fillRect(x + dx - 1, y - dy, 2, 2);
          if (it.seed > 0.35) {
            pg.fillStyle(0xffffff, pa);
            pg.fillRect(x, y - Math.round(arc * 6.4), 1.5, 2);
          }
          // Chớp trắng nhỏ ngay tâm điểm va chạm
          if (p < 0.35) {
            pg.fillStyle(0xffffff, (1 - p / 0.35) * 0.95);
            pg.fillRect(x - 2, y - 1, 4, 2);
          }
        }
      } else if (it.kind === 'leaf' || it.kind === 'petal') {
        const a = u < 0.74 ? 0.92 : ((1 - u) / 0.26) * 0.92;
        const lw = Math.max(2, Math.round(it.w));
        const lh = Math.max(1, Math.round(it.h));
        gg.fillStyle(it.color, a);
        gg.fillRect(x - 1, y, lw, lh);
        if (it.kind === 'leaf') {
          gg.fillStyle(0x3a2318, a * 0.35);
          gg.fillRect(x - 1, y + 1, Math.max(2, lw - 1), 1);
        }
      } else if (it.kind === 'snow') {
        const baseW = Math.max(3, Math.round(it.w + 1.5 + it.seed * 1.5));
        if (u < 0.14) {
          // Bông tuyết vừa chạm đất: vỡ nhẹ thành 4 hạt nhỏ tỏa ra
          const p = u / 0.14;
          const a = (1 - p * 0.25) * 0.95;
          const dx = Math.round(1.5 + p * 4.5);
          const dy = Math.round(Math.sin(p * Math.PI) * 3.5);
          pg.fillStyle(0xffffff, a);
          pg.fillRect(x - dx, y - dy, 2, 2);
          pg.fillRect(x + dx - 1, y - dy, 2, 2);
          pg.fillRect(x - 1, y - Math.round(dy * 0.6), 3, 2);
          gg.fillStyle(0xd8ebff, a * 0.7);
          gg.fillRect(x - 2, y, baseW + 1, 2);
        } else if (u < 0.72) {
          // Mảng tuyết nhỏ đọng lại trên cỏ/đường/cát
          gg.fillStyle(0xb0cde8, 0.56);
          gg.fillRect(x - 2, y + 1, baseW + 2, 1.5);
          gg.fillStyle(0xf6fbff, 0.94);
          gg.fillRect(x - 1, y, baseW, 1.8);
          gg.fillStyle(0xffffff, 0.96);
          gg.fillRect(x - 1, y - 1, Math.max(2, baseW - 2), 1.4);
        } else {
          // Tuyết tan dần thu nhỏ & mờ đi
          const m = 1 - (u - 0.72) / 0.28;
          const mw = Math.max(1, Math.round(baseW * m));
          gg.fillStyle(0xeaf4ff, m * 0.78);
          gg.fillRect(x - Math.floor(mw / 2), y, mw, 1.5);
        }
      }
    }
  }

  destroy() {
    this.groundG.destroy();
    this.popG.destroy();
    this.items = [];
  }
}

export class WeatherParticle {
  constructor(scene, depth = 7e5) {
    this.im = scene.add.rectangle(0, 0, 1, 1, 0xffffff).setDepth(depth).setVisible(false);
    this.x = 0;
    this.y = 0;
    this.landY = 200;
    this.speed = 20;
    this.phase = Math.random() * Math.PI * 2;
    this.spinSpeed = 0;
    this.baseTilt = 0;
    this.color = 0xffffff;
    this.sizeW = 1;
    this.sizeH = 1;
    this.isCompanion = false;
    this.kind = 'none';
    this.active = false;
  }

  pickColor(kind, fallback, season) {
    if (kind === 'petals') return pick(PALETTES.petals);
    if (kind === 'leaves') return pick(season === 'summer' ? PALETTES.leaves_summer : PALETTES.leaves_autumn);
    if (kind === 'snow') return pick(PALETTES.snow);
    if (kind === 'rain') return pick(PALETTES.rain);
    if (kind === 'sun') return pick(PALETTES.sun);
    if (kind === 'fog') return pick(PALETTES.fog);
    if (kind === 'cloudy') return pick(PALETTES.cloudy);
    return fallback;
  }

  configure(preset, isCompanion, wx, wy, w, h, randomY = true) {
    this.isCompanion = isCompanion;
    this.active = true;
    const c = isCompanion && preset.companion ? preset.companion : null;
    this.kind = (c && c.kind) ? c.kind : preset.kind;
    this.sizeW = c ? c.sizeW : preset.sizeW;
    this.sizeH = c ? c.sizeH : preset.sizeH;
    const baseColor = c ? c.color : preset.color;
    this.color = this.pickColor(this.kind, baseColor, preset.season);
    const alpha = c ? c.alpha : preset.alpha;
    this.baseTilt = c ? 0.15 : preset.tilt;
    const spScale = c ? c.speedScale : 1;

    this.im.setSize(this.sizeW, this.sizeH).setFillStyle(this.color, alpha).setRotation(this.baseTilt).setVisible(true);
    this.speed = (preset.speedMin + Math.random() * (preset.speedMax - preset.speedMin)) * spScale;
    this.phase = Math.random() * Math.PI * 2;
    this.spinSpeed = (this.kind === 'leaves' || this.kind === 'petals') ? (1.8 + Math.random() * 2.2) : 0;

    // Toạ độ theo world để hạt rơi khớp vị trí mặt đất
    this.x = wx + Math.random() * Math.max(1, w);
    this.y = wy + (randomY ? Math.random() * Math.max(1, h) : -8 - Math.random() * 18);
    // Mặt đất mục tiêu trải đều khắp màn hình đang nhìn thấy
    this.landY = wy + h * (0.06 + Math.random() * 0.90);
  }

  hide() {
    this.active = false;
    this.im.setVisible(false);
  }

  step(dt, t, wx, wy, w, h, preset, onImpact) {
    const isFlutter = this.kind === 'leaves' || this.kind === 'petals';
    const sway = isFlutter
      ? Math.sin(t * (preset.swayFreq || 1.1) + this.phase) * Math.max(16, preset.swayAmp || 18)
      : preset.swayAmp === 0 ? 0 : Math.sin(t * preset.swayFreq + this.phase) * preset.swayAmp;
    const wind = this.isCompanion ? preset.wind * 0.65 : preset.wind;

    // Lá & cánh hoa rơi chậm hơn lúc nghiêng sang ngang cho có cảm giác lơ lửng thật
    const fallScale = isFlutter ? (0.65 + 0.35 * Math.abs(Math.cos(t * this.spinSpeed * 0.6 + this.phase))) : 1;
    this.y += this.speed * fallScale * dt;
    this.x += (wind + sway) * dt;

    if (isFlutter) {
      this.im.setRotation(this.baseTilt + Math.sin(t * this.spinSpeed + this.phase) * 0.85);
      // Giả lập lá lật mặt khi bay ngang
      this.im.setScale(1, 0.55 + 0.45 * Math.abs(Math.cos(t * this.spinSpeed + this.phase)));
    } else if (this.kind === 'sun') {
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.1 + this.phase));
      this.im.setAlpha(preset.alpha * pulse);
    } else if (this.kind === 'fog' || this.kind === 'cloudy') {
      const pulse = 0.45 + 0.55 * Math.sin(t * 0.9 + this.phase);
      this.im.setAlpha(preset.alpha * pulse);
    }

    // Kiểm tra chạm mặt đất
    const hitGround = this.kind !== 'sun' && this.kind !== 'fog' && this.kind !== 'cloudy' && this.y >= this.landY;
    const outBottom = this.y > wy + h + 8;
    if (hitGround || outBottom) {
      if (hitGround && onImpact) {
        onImpact(this.kind, this.x, this.landY, this.color, this.sizeW, this.sizeH);
      }
      // Hồi sinh ở phía trên màn hình
      this.y = wy - 6 - Math.random() * 14;
      this.x = wx + Math.random() * Math.max(1, w);
      this.landY = wy + h * (0.06 + Math.random() * 0.90);
      this.color = this.pickColor(this.kind, this.color, preset.season);
      this.im.setFillStyle(this.color, this.isCompanion && preset.companion ? preset.companion.alpha : preset.alpha);
    }

    // Bao ngang màn hình để không hụt mật độ khi gió thổi mạnh
    if (this.x > wx + w + 10) this.x = wx - 6;
    else if (this.x < wx - 10) this.x = wx + w + 6;

    this.im.setPosition(Math.round(this.x), Math.round(this.y));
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
    this._lastOverlayColor = -1;
    this._lastOverlayAlpha = -1;
    this.activeCount = 0;

    // Trạng thái tia sét & chớp sáng
    this.boltTimer = 6;
    this.flashAlpha = 0;
    this.boltLife = 0;
    this.boltSegs = [];
    this.thunderDelay = -1;

    this.overlay = null;
    this.flashRect = null;
    this.boltG = null;
    this.cloudG = null;
    this.cloudBands = [];
    this.pool = [];
    this.impacts = null;

    if (this.type !== 'none' && this.order.length > 0) {
      const maxCount = this.order.reduce((m, id) => {
        const p = this.presets[id];
        return Math.max(m, p.count + (p.companion ? p.companion.count : 0));
      }, 0);
      this.overlay = scene.add.rectangle(0, 0, 1, 1, 0xffffff, 0)
        .setScrollFactor(0)
        .setDepth(8.9e5);
      this.flashRect = scene.add.rectangle(0, 0, 1, 1, 0xdff2ff, 0)
        .setScrollFactor(0)
        .setDepth(8.95e5);
      this.boltG = scene.add.graphics()
        .setScrollFactor(0)
        .setDepth(8.96e5);
      this.cloudG = scene.add.graphics()
        .setScrollFactor(0)
        .setDepth(8.88e5);
      this.cloudBands = Array.from({ length: 14 }, (_, i) => ({
        x: Math.random() * 1.4 - 0.2,
        y: (i % 7) / 6.5 + (Math.random() - 0.5) * 0.08,
        w: 0.22 + Math.random() * 0.28,
        h: 0.08 + Math.random() * 0.12,
        spd: 0.010 + Math.random() * 0.022,
        alpha: 0.10 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
      }));
      this.pool = Array.from({ length: maxCount }, () => new WeatherParticle(scene, 7e5));
      this.impacts = new WeatherImpactPool(scene, 380);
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
    if (this.flashRect) {
      this.flashRect.setPosition(cam.width / 2, cam.height / 2).setSize(ow, oh);
    }
  }

  get stateLabel() {
    return this.current ? this.current.label : '';
  }

  spawnImpact(kind, x, y, color, w, h) {
    if (!this.impacts) return;
    let fxKind = '';
    if (kind === 'rain') {
      if (Math.random() > 0.85) return; // đa số giọt mưa đều tạo tia nước & gợn sóng rõ ràng
      fxKind = 'splash';
    } else if (kind === 'leaves') {
      if (Math.random() > 0.36) return;
      fxKind = 'leaf';
    } else if (kind === 'petals') {
      if (Math.random() > 0.38) return;
      fxKind = 'petal';
    } else if (kind === 'snow') {
      if (Math.random() > 0.80) return; // đa số bông tuyết chạm đất vỡ nhẹ & đọng lại rồi tan
      fxKind = 'snow';
    } else {
      return;
    }
    this.impacts.spawn(fxKind, x, y, color, w, h);
  }

  setState(id, notify = true) {
    const preset = this.presets[id];
    if (!preset) return;
    const changed = this.current !== preset;
    this.current = preset;
    this.timer = preset.durationMin + Math.random() * (preset.durationMax - preset.durationMin);

    // Xoá hiệu ứng đọng đất cũ khi đổi mùa/thời tiết
    if (this.impacts) this.impacts.clear();

    if (preset.lightning) {
      this.boltTimer = 2.2 + Math.random() * 3.0;
    } else {
      this.flashAlpha = 0;
      this.boltLife = 0;
      this.thunderDelay = -1;
      if (this.boltG) this.boltG.clear();
      if (this.cloudG) this.cloudG.clear();
      if (this.flashRect) this.flashRect.setFillStyle(0xdff2ff, 0);
    }

    const wv = this.scene.cameras.main.worldView;
    const wx = wv.x, wy = wv.y;
    const w = wv.width > 0 ? wv.width : 800;
    const h = wv.height > 0 ? wv.height : 500;
    const compCount = preset.companion ? preset.companion.count : 0;
    this.activeCount = preset.count + compCount;

    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (i < preset.count) p.configure(preset, false, wx, wy, w, h, true);
      else if (i < this.activeCount) p.configure(preset, true, wx, wy, w, h, true);
      else if (p.active) p.hide();
    }

    if (this.overlay && this._lastOverlayColor !== preset.overlayColor) {
      this._lastOverlayColor = preset.overlayColor;
      this._lastOverlayAlpha = this.curOverlayAlpha;
      this.overlay.setFillStyle(preset.overlayColor, this.curOverlayAlpha);
    }
    if (changed && notify && this.onChange) this.onChange(preset);
  }

  next(notify = true) {
    if (this.order.length < 2) return;
    const idx = this.order.indexOf(this.current ? this.current.id : this.order[0]);
    this.setState(this.order[(idx + 1) % this.order.length], notify);
  }

  updateCloudLayer(dt, t) {
    if (!this.cloudG) return;
    const g = this.cloudG;
    g.clear();
    const kind = this.current ? this.current.kind : 'none';
    if (kind !== 'fog' && kind !== 'cloudy') return;

    const cam = this.scene.cameras.main;
    const z = cam.zoom || 1;
    const ow = cam.width / z + 24;
    const oh = cam.height / z + 24;
    const ox = cam.width / 2 - ow / 2;
    const oy = cam.height / 2 - oh / 2;

    if (kind === 'fog') {
      // Các dải sương mù mềm trôi ngang qua toàn màn hình (3 lớp parallax)
      for (const b of this.cloudBands) {
        b.x += b.spd * dt;
        if (b.x > 1.25) b.x = -b.w - 0.12;
        const bx = ox + b.x * ow;
        const by = oy + (b.y + Math.sin(t * 0.28 + b.phase) * 0.02) * oh;
        const bw = b.w * ow;
        const bh = b.h * oh * 1.45;
        const col = 0xeaf2f8;
        g.fillStyle(col, b.alpha * 0.55);
        g.fillEllipse(bx + bw * 0.5, by + bh * 0.5, bw, bh);
        g.fillStyle(0xf5f9fc, b.alpha * 0.42);
        g.fillEllipse(bx + bw * 0.52, by + bh * 0.46, bw * 0.68, bh * 0.65);
      }
      // Sương dày nhẹ sát mép trên và dưới để tạo chiều sâu
      g.fillStyle(0xe1ecf4, 0.14);
      g.fillRect(ox, oy, ow, oh * 0.18);
      g.fillStyle(0xe8f1f8, 0.18);
      g.fillRect(ox, oy + oh * 0.78, ow, oh * 0.22);
    } else if (kind === 'cloudy') {
      // Bóng mây trôi qua bản đồ + cụm mây trắng bồng bềnh ở nửa trên
      for (let i = 0; i < this.cloudBands.length; i++) {
        const b = this.cloudBands[i];
        b.x += b.spd * 1.25 * dt;
        if (b.x > 1.25) b.x = -b.w - 0.12;
        const bx = ox + b.x * ow;
        const by = oy + (b.y + Math.sin(t * 0.22 + b.phase) * 0.015) * oh;
        const bw = b.w * ow * 0.85;
        const bh = b.h * oh * 0.95;
        if (i % 2 === 0) {
          // Bóng mây dịu trên mặt đất
          g.fillStyle(0x4a6482, b.alpha * 0.42);
          g.fillEllipse(bx + bw * 0.5, by + bh * 0.5, bw, bh * 0.72);
        } else {
          // Đám mây trắng xám mềm trôi lơ lửng
          g.fillStyle(0xdce8f4, b.alpha * 0.52);
          g.fillEllipse(bx + bw * 0.5, by + bh * 0.52, bw * 0.72, bh * 0.75);
          g.fillStyle(0xffffff, b.alpha * 0.48);
          g.fillEllipse(bx + bw * 0.34, by + bh * 0.44, bw * 0.48, bh * 0.62);
          g.fillEllipse(bx + bw * 0.68, by + bh * 0.48, bw * 0.46, bh * 0.58);
        }
      }
    }
  }

  triggerLightning() {
    const cam = this.scene.cameras.main;
    const w = cam.width || 800;
    const h = cam.height || 500;
    const sx = w * (0.16 + Math.random() * 0.68);
    const segs = [];
    let x = sx, y = 0;
    const steps = 9 + Math.floor(Math.random() * 5);
    const targetY = h * (0.58 + Math.random() * 0.28);
    const dy = targetY / steps;
    for (let i = 0; i < steps; i++) {
      const nx = x + (Math.random() - 0.5) * 44;
      const ny = y + dy;
      segs.push({ x1: Math.round(x), y1: Math.round(y), x2: Math.round(nx), y2: Math.round(ny), main: true });
      if (i >= 2 && i <= steps - 3 && Math.random() < 0.35) {
        const bx = nx + (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 28);
        const by = ny + dy * (0.8 + Math.random() * 0.9);
        segs.push({ x1: Math.round(nx), y1: Math.round(ny), x2: Math.round(bx), y2: Math.round(by), main: false });
      }
      x = nx;
      y = ny;
    }
    this.boltSegs = segs;
    this.boltLife = 0.28;
    this.flashAlpha = 0.42 + Math.random() * 0.16;
    this.thunderDelay = 0.08 + Math.random() * 0.22;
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
    const n = this.activeCount;
    const onImpact = (kind, x, y, color, sw, sh) => this.spawnImpact(kind, x, y, color, sw, sh);
    for (let i = 0; i < n; i++) {
      this.pool[i].step(dt, t, wx, wy, w, h, this.current, onImpact);
    }
    if (this.impacts) this.impacts.update(dt);
    this.updateCloudLayer(dt, t);

    if (this.overlay) {
      const target = this.current.overlayAlpha;
      const diff = target - this.curOverlayAlpha;
      if (Math.abs(diff) > 0.0005 || this._lastOverlayColor !== this.current.overlayColor) {
        this.curOverlayAlpha = Math.abs(diff) <= 0.0005 ? target : this.curOverlayAlpha + diff * Math.min(1, dt * 0.45);
        this._lastOverlayColor = this.current.overlayColor;
        this._lastOverlayAlpha = this.curOverlayAlpha;
        this.overlay.setFillStyle(this.current.overlayColor, this.curOverlayAlpha);
      }
    }

    if (this.current.lightning) {
      this.boltTimer -= dt;
      if (this.boltTimer <= 0) {
        this.triggerLightning();
        const isBlizzard = this.current.kind === 'snow';
        this.boltTimer = isBlizzard ? (10 + Math.random() * 9) : (5 + Math.random() * 6);
      }
    }

    if (this.thunderDelay >= 0) {
      this.thunderDelay -= dt;
      if (this.thunderDelay <= 0) {
        this.thunderDelay = -1;
        SFX.play('thunder');
      }
    }

    if (this.flashAlpha > 0 && this.flashRect) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.45);
      const col = this.current.kind === 'snow' ? 0xd8ecff : 0xf4faff;
      this.flashRect.setFillStyle(col, this.flashAlpha);
    }

    if (this.boltG) {
      this.boltG.clear();
      if (this.boltLife > 0) {
        this.boltLife = Math.max(0, this.boltLife - dt);
        const a = Math.min(1, this.boltLife / 0.14);
        for (const s of this.boltSegs) {
          this.boltG.lineStyle(s.main ? 6 : 3, 0x7dd3fc, a * 0.45);
          this.boltG.lineBetween(s.x1, s.y1, s.x2, s.y2);
        }
        for (const s of this.boltSegs) {
          this.boltG.lineStyle(s.main ? 2 : 1, 0xffffff, a);
          this.boltG.lineBetween(s.x1, s.y1, s.x2, s.y2);
        }
      }
    }
  }

  destroy() {
    for (const p of this.pool) p.im.destroy();
    this.pool = [];
    if (this.impacts) { this.impacts.destroy(); this.impacts = null; }
    if (this.overlay) { this.overlay.destroy(); this.overlay = null; }
    if (this.flashRect) { this.flashRect.destroy(); this.flashRect = null; }
    if (this.boltG) { this.boltG.destroy(); this.boltG = null; }
    if (this.cloudG) { this.cloudG.destroy(); this.cloudG = null; }
  }
}
