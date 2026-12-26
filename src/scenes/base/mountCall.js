// Gọi Chẻo Nơ ở bất cứ đâu (nút trên màn hình hoặc phím F): bé chạy tới rồi cho cưỡi,
// bấm lần nữa là xuống và bé chạy đi. Trộn vào BaseScene và phố linh hồn; trang trại
// ghi đè chỗ bé xuất phát và cách xuống vì ở đó bé sống thật.
import { G } from '../../core/data.js';
import { Actor, CHAR_SCALE } from '../../engine/Actor.js';
import { say, setUse, setMountBtn, UI } from '../../ui/ui.js';
import { SFX } from '../../systems/audio/sfx.js';

export const MOUNT_NAME = 'Chẻo Nơ';
const RUN = 260, FROM = 150, LEAVE = 0.8;

export const mountCallMethods = {
  initMountCall() {
    this.caller = null;
    this.me.mounted = false;
    this.me.rideDist = 0;
    this.callA = new Actor(this);
    this.callA.show(false);
    const tick = (_, ms) => this.updateMountCall(Math.min(.05, ms / 1000));
    const leave = () => {
      this.stopMountCall();
      this.dismount(true);
      setMountBtn(null);
      UI.toggleMount = UI.beforeUse = null;
    };
    this.events.on('update', tick);
    this.events.on('sleep', leave);
    this.events.once('shutdown', () => { this.events.off('update', tick); this.events.off('sleep', leave); });
  },
  // ảnh chụp, diễn hoạt cảnh thì chưa gọi được
  canRide() { return !this.photoMode && !this.cutscene; },
  toggleMount() {
    if (G.modal || !this.canRide()) return;
    if (this.me.mounted) return this.dismount();
    if (this.caller?.mode === 'come') return this.stopMountCall();
    if (this.sittingBench) this.standUpBench();
    this.fishing?.()?.cancel();
    const [x, y] = this.mountFrom();
    this.caller = { mode: 'come', x, y, dist: 0 };
    say(`${MOUNT_NAME} ơi, tới đây!`, 1400);
  },
  // bé chạy vào từ mép màn hình gần nhất còn đủ chỗ
  mountFrom() {
    const p = this.me, left = this.cameras.main.worldView.x;
    return [p.x + (p.x - FROM > left ? -FROM : FROM), p.y];
  },
  hopOn() {
    const p = this.me;
    p.mounted = true; p.rideDist = 0; p.hoeT = 0; p.tool = null;
    this.burst?.(p.x, p.y - 20, 3);
    SFX.play('pet');
    say(`Lên lưng ${MOUNT_NAME} rồi! Giữ Shift để phi.`, 2400);
  },
  dismount(quiet = false) {
    const p = this.me;
    if (!p?.mounted) return;
    p.mounted = false;
    if (quiet) return;
    const side = p.dir === 'left' ? 1 : -1;
    this.caller = { mode: 'leave', x: p.x + side * 18, y: p.y, side, t: 0, dist: 0 };
    say(`${MOUNT_NAME} chạy đi chơi đây, cần thì gọi nhé.`, 1800);
  },
  stopMountCall() {
    this.caller = null;
    this.callA?.show(false);
  },
  // đang cưỡi mà bấm E: có việc để làm thì xuống rồi làm luôn, không thì chỉ xuống
  useWhileMounted() {
    if (!this.me.mounted || G.modal) return false;
    const prompt = document.getElementById('enter')?.style.display === 'block';
    this.dismount();
    if (!prompt) setUse(null);
    return !prompt;
  },
  updateMountCall(dt) {
    UI.toggleMount = () => this.toggleMount();
    UI.beforeUse = () => this.useWhileMounted();
    const c = this.caller, p = this.me;
    setMountBtn(!this.canRide() ? null : p.mounted ? 'on' : c?.mode === 'come' ? 'coming' : 'off');
    if (!c) return;
    let dx, dy = 0;
    if (c.mode === 'come') {
      dx = p.x - c.x; dy = p.y - c.y;
      const d = Math.hypot(dx, dy), step = RUN * dt;
      if (d <= step + 6) { this.stopMountCall(); this.hopOn(); return; }
      c.x += dx / d * step; c.y += dy / d * step; c.dist += step;
    } else {
      dx = c.side;
      c.x += c.side * RUN * dt; c.dist += RUN * dt; c.t += dt;
      if (c.t > LEAVE) { this.stopMountCall(); return; }
    }
    const view = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'up' : 'down') : 'side';
    const s = mountSprite(view, 'run', c.dist, false);
    if (!s) return;
    this.callA.show(true);
    this.callA.set(s.c, c.x, c.y, s.fx, s.fy, view === 'side' && dx < 0, s.sw, CHAR_SCALE);
  },
};
