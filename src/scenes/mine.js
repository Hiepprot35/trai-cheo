// Hang đào hầm: đứng quay mặt vào ô đất/đá rồi bấm E để đào; tìm thang để xuống tầng sâu hơn. Lưu lại đường đã đào.
import { G, tickClock } from '../core/data.js';
import { Economy } from '../systems/economy.js';
import { UI, say, setUse, fade, hud } from '../ui/ui.js';
import { SFX } from '../systems/sfx.js';
import { BaseScene } from './base/BaseScene.js';

const T = 16, COLS = 20, ROWS = 13, W = COLS * T, H = ROWS * T, KEY = 'trai-cheo-mine-v1';
const EXIT = { x: COLS >> 1, y: ROWS - 1 };
// loại ô: 0 trống, 1 đất, 2 đá (2 nhát), 3 đồng, 4 vàng, 5 ngọc, 6 đá giấu thang, 7 thang, 9 tường
const HITS = { 1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 2 };
const LOOT = { 3: ['quặng đồng', 8], 4: ['quặng vàng', 20], 5: ['ngọc tím', 45] };

function makeFloor(depth) {
  let s = 97 + depth * 131;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const g = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const wall = x === 0 || y < 2 || x === COLS - 1 || y === ROWS - 1;
    const open = Math.abs(x - EXIT.x) <= 2 && y >= ROWS - 4;
    const v = r();
    g.push(wall && !(x === EXIT.x && y === EXIT.y) ? 9 : open || wall ? 0 : v < .55 ? 1 : v < .86 ? 2 : v < .93 ? 3 : v < .93 + Math.min(.05, .02 + depth * .006) ? 4 : v > .985 - Math.min(.02, depth * .003) ? 5 : 1);
  }
  g[(3 + Math.floor(r() * 5)) * COLS + 2 + Math.floor(r() * (COLS - 4))] = 6;
  return g;
}

export class MineScene extends BaseScene {
  constructor() { super('Mine'); }
  create() {
    this.initBase(W, H);
    this.cameras.main.setBackgroundColor('#120a1c');
    this.load_();
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    if (this.textures.exists('mine_bg')) this.textures.remove('mine_bg');
    this.bg = this.textures.addCanvas('mine_bg', cv);
    this.ctx = cv.getContext('2d');
    this.add.image(0, 0, 'mine_bg').setOrigin(0).setDepth(-1e4);
    this.initLighting({ lighting: { mode: 'indoor', tint: 0xd8cce4, glowMax: 0.75 }, glows: [{ x: 40, y: 34, r: 70, c: 2 }, { x: W - 40, y: 34, r: 70, c: 2 }, { x: EXIT.x * T + 8, y: H - 26, r: 64, c: 1 }] });
    this.lamp = this.add.image(0, 0, this.glowKeys[1]).setBlendMode(Phaser.BlendModes.ADD).setDepth(9.1e5).setDisplaySize(120, 120).setAlpha(.25);
    this.cursor = this.add.rectangle(0, 0, T, T).setOrigin(0).setStrokeStyle(1, 0xfff6dc, .9).setDepth(8e5);
    this.events.on('wake', () => this.arrive());
    this.arrive();
  }
  load_() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* hỏng thì làm mới */ }
    this.depth = d?.depth || 1;
    this.grid = d?.grid?.length === COLS * ROWS ? d.grid : makeFloor(this.depth);
    this.hp = {};
  }
  save_() { try { localStorage.setItem(KEY, JSON.stringify({ depth: this.depth, grid: this.grid })); } catch { /* bỏ qua */ } }
  arrive() {
    UI.act = k => this.act(k);
    this.syncSceneUI(`Hang đào hầm · tầng ${this.depth}`);
    this.spawn();
    this.cam();
    this.paint();
    say('Quay mặt vào đất đá rồi bấm E để đào. Tìm thang để xuống sâu hơn!', 3600);
  }
  // cả phòng nằm gọn trên thanh công cụ, phóng theo số nguyên cho pixel đều
  cam() {
    const c = this.cameras.main, z = Math.max(2, Math.floor(Math.min(c.width / W, (c.height - 130) / H)));
    if (c.zoom !== z) { c.setZoom(z); this.fitTint(); }
    c.centerOn(W / 2, H / 2 + 36 / z);
  }
  spawn() { this.me.x = EXIT.x * T + 8; this.me.y = (ROWS - 2) * T + 8; this.me.dir = 'up'; this.doorLock = .8; }
  solids() {
    if (this._solids) return this._solids;
    this._solids = [];
    this.grid.forEach((v, i) => { if (v && v !== 7) this._solids.push({ x: (i % COLS) * T, y: Math.floor(i / COLS) * T, w: T, h: T }); });
    return this._solids;
  }
  target() {
    const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[this.me.dir || 'down'];
    const x = Math.floor((this.me.x + d[0] * 10) / T), y = Math.floor((this.me.y - 3 + d[1] * 10) / T);
    return { x, y, v: x >= 0 && y >= 0 && x < COLS && y < ROWS ? this.grid[y * COLS + x] : 9 };
  }
  onLadder() { return this.grid[Math.floor((this.me.y - 3) / T) * COLS + Math.floor(this.me.x / T)] === 7; }
  act(kind) {
    if (G.modal || kind !== 'use' || this.me.hoeT > 0) return;
    if (this.onLadder() || this.target().v === 7) {
      this.depth++; this.grid = makeFloor(this.depth); this.hp = {}; this._solids = null; this.save_();
      SFX.play('door'); this.spawn(); this.paint(); this.syncSceneUI(`Hang đào hầm · tầng ${this.depth}`);
      return say(`Xuống tầng ${this.depth}. Càng sâu càng nhiều quặng quý!`, 2800);
    }
    const t = this.target(), need = HITS[t.v];
    if (!need) return;
    this.me.hoeT = this.me.hoeDur = .32; this.me.tool = 'hoe'; SFX.play('hoe');
    const i = t.y * COLS + t.x, n = (this.hp[i] || 0) + 1;
    this.cameras.main.shake(70, .002);
    if (n < need) { this.hp[i] = n; this.paint(); return; }
    delete this.hp[i];
    this.grid[i] = t.v === 6 ? 7 : 0;
    this._solids = null;
    this.burst(t.x * T + 8, t.y * T + 8, 3);
    if (t.v === 6) say('Thấy thang rồi! Đứng vào bấm E để xuống.', 2800);
    else if (LOOT[t.v]) { const [name, xu] = LOOT[t.v]; Economy.earn(xu); SFX.play('pet'); say(`Đào được ${name}! (+${xu} Xu)`, 2200); }
    this.save_(); this.paint(); hud();
  }
  paint() {
    const g = this.ctx;
    const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const hash = (a, b) => { const v = Math.imul(a * 374761393 + b * 668265263 + this.depth * 7, 1274126177); return (v ^ (v >>> 15)) >>> 0; };
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const v = this.grid[y * COLS + x], px = x * T, py = y * T, h = hash(x, y);
      R('#4a2c30', px, py, T, T);
      for (let k = 0; k < 3; k++) R(k ? '#5c3a34' : '#3a2030', px + ((h >>> (k * 5)) % 13), py + ((h >>> (k * 5 + 3)) % 13), 3, 1);
      if (v === 0) { if (this.grid[(y - 1) * COLS + x]) R('#2c1628', px, py, T, 3); continue; }
      if (v === 9) { R('#1c1026', px, py, T, T); R('#3a2440', px + 1, py + 1, 14, 6); R('#4e3450', px + 2, py + 2, 8, 2); R('#2c1a34', px + 1, py + 9, 6, 6); R('#3a2440', px + 8, py + 8, 7, 7); continue; }
      if (v === 7) { R('#140a1c', px + 2, py + 1, 12, 14); for (const sx of [4, 11]) R('#b87430', px + sx, py + 1, 2, 14); for (let k = 3; k < 15; k += 4) R('#dc9c44', px + 4, py + k, 9, 1); continue; }
      const soft = v === 1;
      const C = soft ? ['#3a1e26', '#6a4028', '#8a5a2e', '#b07c38'] : ['#241a38', '#4a4264', '#6c6488', '#9a94b4'];
      R(C[0], px, py + 1, 16, 15); R(C[1], px + 1, py, 14, 15); R(C[2], px + 1, py, 13, 11); R(C[3], px + 3, py + 1, 8, 2); R(C[3], px + 2, py + 3, 2, 4);
      if (soft) { R(C[1], px + 4 + h % 6, py + 7, 3, 2); R(C[1], px + 3 + (h >>> 4) % 7, py + 4, 2, 1); }
      const gem = { 3: ['#8a3a1c', '#d8722c', '#ffc06a'], 4: ['#8a5a10', '#f0b424', '#fff2a0'], 5: ['#4a1a7a', '#a44ce0', '#f0c0ff'] }[v];
      if (gem) for (const [gx, gy] of [[4, 4], [9, 7], [5, 10]]) { R(gem[0], px + gx, py + gy, 4, 3); R(gem[1], px + gx, py + gy, 3, 2); R(gem[2], px + gx, py + gy, 1, 1); }
      if (this.hp[y * COLS + x]) { R(C[0], px + 7, py + 3, 1, 5); R(C[0], px + 8, py + 7, 3, 1); R(C[0], px + 5, py + 8, 2, 1); R(C[0], px + 6, py + 9, 1, 4); }
    }
    // khung chống cửa hang và ray
    R('#6a3a26', EXIT.x * T - 3, H - T - 2, 4, T + 2); R('#6a3a26', EXIT.x * T + 15, H - T - 2, 4, T + 2); R('#b8823c', EXIT.x * T - 3, H - T - 2, 22, 3);
    for (const x of [40, W - 40]) { R('#43222a', x - 1, 22, 3, 10); R('#ff9a24', x - 3, 14, 7, 9); R('#ffd84a', x - 1, 16, 3, 6); }
    this.bg.refresh();
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const [, iy] = this.movePlayer(dt, this.solids(), { x0: 4, x1: W - 4, y0: 4, y1: H + 8 });
    if (!this.doorLock && this.me.y > H - 3 && iy > .3) { this.doorLock = 2; G.from = 'mine'; SFX.play('door'); fade(() => this.scene.switch('World')); }
    const t = this.target();
    this.cursor.setPosition(t.x * T, t.y * T).setVisible(!!HITS[t.v] || t.v === 7);
    setUse(this.onLadder() || t.v === 7 ? 'Xuống tầng dưới (E)' : HITS[t.v] ? 'Đào (E)' : null);
    this.lamp.setPosition(this.me.x, this.me.y - 10);
    this.drawMe();
    this.updateHearts(dt);
    this.cam();
    this.updateLighting();
    this.tickHud(dt);
  }
}
