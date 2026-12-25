// Hạt thời tiết (mưa, tuyết, lá, cánh hoa) và vệt chạm đất, vẽ từ sheet wx_*.
import { WX_SHEETS } from './weatherSheets.js';

// Hình ảnh là sheet PNG pixel art (assets/pixelfx_weather/export.mjs): giọt mưa và tia nước, bông tuyết và tuyết đọng,
// lá và cánh hoa lật mặt, đốm nắng, tia nắng, sương, bóng mây, tia sét, vệt gió.

export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = n => Math.floor(Math.random() * n);
const SLANT = [0.12, 0.2, 0.32];                              // khớp độ nghiêng trong wx_rain_drop

// cắt sheet PNG thành khung 'biến thể_khung' (một lần cho cả game)
export function cutSheets(scene) {
  for (const [key, m] of Object.entries(WX_SHEETS)) {
    if (!scene.textures.exists(key)) continue;
    const tex = scene.textures.get(key);
    if (tex.has('0_0')) continue;
    for (let v = 0; v < m.variants; v++) for (let i = 0; i < m.frames; i++) tex.add(`${v}_${i}`, 0, i * m.fw, v * m.fh, m.fw, m.fh);
  }
}
export const sprite = (scene, key, depth) => {
  const m = WX_SHEETS[key];
  return scene.add.image(0, 0, key, '0_0').setOrigin((m.ox + 0.5) / m.fw, (m.oy + 0.5) / m.fh).setDepth(depth).setVisible(false);
};
export const show = (im, key, v, i) => {
  const m = WX_SHEETS[key];
  if (im.texture.key !== key) im.setTexture(key, `${v}_${i}`).setOrigin((m.ox + 0.5) / m.fw, (m.oy + 0.5) / m.fh);
  else im.setFrame(`${v}_${i}`);
};

// Dấu chạm đất: tia nước, tuyết đọng tan dần, lá/cánh hoa nằm lại trên cỏ (nằm dưới nhân vật và cây)
export class WeatherImpactPool {
  constructor(scene, max = 260) {
    this.items = Array.from({ length: max }, () => ({ im: sprite(scene, 'wx_splash', 2), active: false }));
    this.idx = 0;
  }

  clear() {
    for (const it of this.items) { it.active = false; it.im.setVisible(false); }
  }

  spawn(key, v, x, y) {
    const it = this.items[this.idx];
    this.idx = (this.idx + 1) % this.items.length;
    const m = WX_SHEETS[key], flat = key === 'wx_leaf' || key === 'wx_petal';
    Object.assign(it, { active: true, key, v, flat, t: 0, hold: key === 'wx_snow_land' ? rnd(0.4, 2.6) : 0 });
    it.life = flat ? rnd(2.4, 4.6) : m.frames / m.fps + it.hold;
    show(it.im, key, v, flat ? 8 : 0);
    it.im.setPosition(Math.round(x), Math.round(y)).setAlpha(1).setFlipX(flat && Math.random() < 0.5).setVisible(true);
  }

  update(dt) {
    for (const it of this.items) {
      if (!it.active) continue;
      it.t += dt;
      if (it.t >= it.life) { it.active = false; it.im.setVisible(false); continue; }
      if (it.flat) { it.im.setAlpha(Math.min(1, (it.life - it.t) / 0.8)); continue; }
      const m = WX_SHEETS[it.key];
      let i = Math.floor(it.t * m.fps);
      // tuyết đọng nằm yên ở khung 6 một lúc rồi mới tan
      if (it.hold && i > 6) i = Math.max(6, Math.floor((it.t - it.hold) * m.fps));
      show(it.im, it.key, it.v, Math.min(m.frames - 1, i));
    }
  }

  destroy() {
    for (const it of this.items) it.im.destroy();
    this.items = [];
  }
}

export class WeatherParticle {
  constructor(scene, depth = 7e5) {
    this.im = sprite(scene, 'wx_rain_drop', depth);
    this.x = 0;
    this.y = 0;
    this.landY = 200;
    this.speed = 20;
    this.phase = 0;
    this.key = null;
    this.variant = 0;
    this.spin = 1;
    this.vx = 0;
    this.kind = 'none';
    this.isCompanion = false;
    this.active = false;
  }

  configure(preset, isCompanion, wx, wy, w, h, randomY = true) {
    const c = isCompanion && preset.companion ? preset.companion : null;
    this.isCompanion = isCompanion;
    this.kind = c && c.kind ? c.kind : preset.kind;
    const speed = rnd(preset.speedMin, preset.speedMax) * (c ? c.speedScale : 1);
    let alpha = 1, flip = false;
    this.speed = speed;
    this.phase = Math.random() * Math.PI * 2;
    this.spin = rnd(0.6, 1.5);
    this.vx = (c ? 0.65 : 1) * preset.wind;

    if (this.kind === 'rain') {
      const depth = Math.random() < 0.34 ? 0 : Math.random() < 0.6 ? 1 : 2;
      const slant = preset.tilt <= 0.14 ? 0 : preset.tilt <= 0.18 ? 1 : 2;
      this.key = 'wx_rain_drop';
      this.variant = slant * 3 + depth;
      this.speed = speed * (0.78 + depth * 0.18);
      this.vx = SLANT[slant] * this.speed;                      // bay đúng theo độ nghiêng của vệt mưa
      alpha = Math.min(1, preset.alpha + 0.25);
    } else if (this.kind === 'snow') {
      const r = Math.random();
      this.key = 'wx_snowflake';
      this.variant = c ? (r < 0.55 ? 2 : 3) : (r < 0.45 ? 0 : r < 0.86 ? 1 : 2);
      if (preset.lightning) this.variant = Math.max(0, this.variant - 1);        // gió tuyết: hạt nhỏ hơn
    } else if (this.kind === 'leaves') {
      this.key = 'wx_leaf';
      this.variant = preset.season === 'summer' ? 3 + pick(2) : pick(3);
      flip = Math.random() < 0.5;
    } else if (this.kind === 'petals') {
      this.key = 'wx_petal';
      this.variant = Math.random() < 0.09 ? 2 : pick(2);
      flip = Math.random() < 0.5;
    } else if (this.kind === 'sun') {
      this.key = 'wx_mote';
      this.variant = Math.random() < 0.3 ? 1 : 0;
    } else {                                                    // sương và mây vẽ bằng lớp tile, không cần hạt
      this.key = null;
      this.hide();
      return;
    }

    this.active = true;
    show(this.im, this.key, this.variant, this.kind === 'leaves' || this.kind === 'petals' ? pick(8) : 0);
    this.im.setAlpha(alpha).setFlipX(flip).setVisible(true);
    this.x = wx + Math.random() * Math.max(1, w);
    this.y = wy + (randomY ? Math.random() * Math.max(1, h) : -8 - Math.random() * 18);
    this.landY = wy + h * (0.06 + Math.random() * 0.90);
  }

  hide() {
    this.active = false;
    this.im.setVisible(false);
  }

  step(dt, t, wx, wy, w, h, preset, onImpact) {
    if (!this.active) return;
    const flutter = this.kind === 'leaves' || this.kind === 'petals';
    const sway = this.kind === 'rain' ? 0
      : Math.sin(t * (preset.swayFreq || 1.1) + this.phase) * (flutter ? Math.max(16, preset.swayAmp || 18) : preset.swayAmp);
    // lá & cánh hoa rơi chậm lại lúc nghiêng ngang cho có cảm giác lơ lửng
    const fall = flutter ? 0.65 + 0.35 * Math.abs(Math.cos(t * this.spin * 2 + this.phase)) : 1;
    this.y += this.speed * fall * dt;
    this.x += (this.vx + sway) * dt;

    if (flutter) show(this.im, this.key, this.variant, Math.floor(t * WX_SHEETS[this.key].fps * this.spin + this.phase * 2) % 8);
    else if (this.kind === 'snow' || this.kind === 'sun') {
      const m = WX_SHEETS[this.key];
      show(this.im, this.key, this.variant, Math.floor(t * m.fps * this.spin + this.phase * 3) % m.frames);
    }

    const lands = this.kind !== 'sun' && this.y >= this.landY;
    if (lands || this.y > wy + h + 16 || (this.kind === 'sun' && Math.random() < dt * 0.04)) {
      if (lands && onImpact) onImpact(this, this.x, this.landY);
      this.y = wy + (this.kind === 'sun' ? Math.random() * h : -6 - Math.random() * 14);
      this.x = wx + Math.random() * Math.max(1, w);
      this.landY = wy + h * (0.06 + Math.random() * 0.90);
    }
    // bao ngang dọc màn hình để không hụt mật độ khi gió mạnh hay camera chạy
    if (this.x > wx + w + 12) this.x = wx - 8;
    else if (this.x < wx - 12) this.x = wx + w + 8;
    if (this.y < wy - 48) this.y += h;

    this.im.setPosition(Math.round(this.x), Math.round(this.y));
  }
}
