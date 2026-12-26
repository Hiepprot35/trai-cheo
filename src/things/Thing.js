// Vật đứng trên bản đồ. Lớp gốc lo phần chung (mờ khi che người, đổi mùa, bị dọn, bị phá);
// loại nào khác thì kế thừa và chỉ viết phần khác: Tree đổ, Bush rung, House mọc lên và sụm, Gate tự mở.
import { SFX } from '../systems/audio/sfx.js';
import { PETALS, makeBush, stepBush, dropBush } from '../systems/effects/bushes.js';
import { RISE } from '../vendor/pixelfx/fx/spawn/house-build.js';
import { CRACK, FALL } from '../vendor/pixelfx/fx/spawn/house-demolish.js';

const LEAF_COLS = [0x8a5a35, 0x4ea84f];

export class Thing {
  // data: { sprite, x, y, p?, kind?, id?, solid?, choppable?, outdoor?, occlude?: {hw, h, depth?}, season?: {prefix, idx}, extras?, dispose? }
  constructor(scene, data) {
    this.scene = scene;
    this.p = {};
    this.extras = [];
    Object.assign(this, data);
  }
  get fx() { return this.scene.fx; }
  get alive() { return this.sprite.active; }

  step() {}

  setSeason(season) {
    if (!this.season || !this.alive) return;
    const key = `${this.season.prefix}_${season}_${this.season.idx}`;
    if (this.scene.textures.exists(key)) this.sprite.setTexture(key);
  }

  // chỉ mờ đi khi che kín nhân vật (cả đầu và gần hết thân nằm sau pixel đặc)
  updateCover(me, ease) {
    const o = this.occlude, im = this.sprite;
    if (!o || !im.active || !im.visible) return;
    const px = me.x, py = me.y;
    let hidden = false;
    if ((o.depth ?? this.y) > py + 1 && py - 22 < this.y && py > this.y - o.h && Math.abs(px - this.x) < o.hw + 5) {
      let covered = 0;
      const head = this.opaqueAt(px, py - 22);
      for (const [dx, dy] of [[0, -14], [-4, -15], [4, -15], [0, -8]]) if (this.opaqueAt(px + dx, py + dy)) covered++;
      hidden = head && covered >= 3;
    }
    const target = hidden ? 0.4 : 1;
    if (im.alpha === target) return;
    const alpha = Math.abs(target - im.alpha) > 0.015 ? im.alpha + (target - im.alpha) * ease : target;
    for (const part of [im, ...(this.hung || [])]) part.setAlpha(alpha);
  }
  opaqueAt(wx, wy) {
    const im = this.sprite, w = im.displayWidth, h = im.displayHeight;
    if (!w || !h || !im.frame) return false;
    let u = (wx - (im.x - w * im.originX)) / w;
    const v = (wy - (im.y - h * im.originY)) / h;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
    if (im.flipX) u = 1 - u;
    return this.scene.textures.getPixelAlpha(Math.floor(u * im.frame.width), Math.floor(v * im.frame.height), im.texture.key, im.frame.name) > 128;
  }

  // bị rìu/cuốc dọn: vung trúng thì rung, rồi vỡ thành hạt. done() gọi lúc vật coi như đã mất
  clear(fromX, cols, done) {
    this.shake(fromX);
    this.scene.time.delayedCall(220, () => this.fall(fromX, cols || LEAF_COLS, done));
  }
  shake(fromX) {
    const im = this.sprite, x = im.x, dir = fromX <= this.x ? 1 : -1;
    this.scene.tweens.add({ targets: im, x: x + 3 * dir, duration: 45, yoyo: true, repeat: 3, onComplete: () => { if (im.active) im.x = x; } });
  }
  fall(fromX, cols, done) {
    const im = this.sprite;
    this.fx.bits(this.x, this.y, cols);
    if (im.active) this.scene.tweens.add({ targets: im, alpha: 0, scaleX: im.scaleX * 0.65, scaleY: im.scaleY * 0.65, duration: 240, onComplete: () => this.destroy() });
    done();
  }

  // bị búa phá
  smash() {
    this.fx.fenceBreak(this.x, this.y, { depth: this.y + 20 });
    SFX.play('hoe');
    this.destroy();
  }
  fadeOut(delay, duration) {
    this.scene.tweens.add({ targets: this.sprite, alpha: 0, delay, duration, onComplete: () => this.destroy() });
  }
  destroy() {
    for (const o of this.extras) o.destroy();
    this.extras = [];
    this.sprite.destroy();
  }
}

export class Tree extends Thing {
  fall(fromX, cols, done) {
    const s = this.scene, im = this.sprite, dir = fromX <= this.x ? 1 : -1;
    const ix = this.x + dir * 36, iy = this.y - 6, depth = this.y + 40;
    // vài dăm gỗ bắn ra ở gốc khi mới đốn
    this.fx.bits(this.x, this.y - 4, [0x9c6b3f, 0xc79a63, 0x6b4226], { count: 6, spread: 22, rise: 14 });
    if (!im.active) return done();
    // đổ chậm rồi nhanh dần theo trọng lực, chạm đất thì rung máy, tung lá và bụi
    s.tweens.add({
      targets: im, rotation: dir * 1.52, duration: 560, ease: 'Cubic.easeIn',
      onComplete: () => {
        s.cameras.main.shake(140, 0.004);
        this.fx.thud(ix, iy);
        this.fx.bits(ix, iy, cols, { count: 16, spread: 48, rise: 22, depth });
        this.fx.bits(ix, iy + 4, [0xd8c9a8, 0xb8a37e, 0x998463], { count: 8, spread: 36, rise: 10, depth });
        s.tweens.add({
          targets: im, rotation: dir * 1.43, duration: 65, yoyo: true, ease: 'Quad.out',
          onComplete: () => this.fadeOut(0, 260),
        });
        done();
      },
    });
  }
}

// bụi và khóm hoa đi xuyên qua được (cách rung nằm ở systems/bushes.js)
export class Bush extends Thing {
  constructor(scene, data) {
    super(scene, data);
    const petals = this.kind === 'flower' ? PETALS[+this.sprite.texture.key.slice(-1)] : null;
    this.bush = makeBush(this.sprite, this.x, this.y, { petals, palette: this.palette || null });
  }
  step(walkers, dt) { stepBush(this.scene, this.bush, walkers, dt); }
  fall(fromX, cols, done) { dropBush(this.bush); this.bush.front = null; super.fall(fromX, cols, done); }
  destroy() { dropBush(this.bush); this.bush.front = null; super.destroy(); }
}

export class Gate extends Thing {
  // cổng chuồng tự mở khi người chơi (walkers[0]) tới gần
  step([me]) {
    const key = Math.abs(me.x - this.x) < 34 && Math.abs(me.y - this.y + 4) < 34 ? 'ranch_gate_open' : 'ranch_gate_closed';
    if (this.alive && this.sprite.texture.key !== key) this.sprite.setTexture(key);
  }
}

export class House extends Thing {
  // mọc dần từ móng lên theo giàn giáo của hiệu ứng
  build(shadow) {
    const s = this.scene, im = this.sprite;
    const { width, height } = this.p.img, fw = im.frame.width, fh = im.frame.height;
    const reveal = u => { const shown = Math.max(1, Math.round(height * u)); im.setCrop(0, fh - shown, fw, shown); };
    reveal(0);
    if (shadow) { shadow.sprite.setAlpha(0); s.tweens.add({ targets: shadow.sprite, alpha: 1, duration: RISE * 1000 }); }
    this.fx.houseBuild(im.x, this.y, { width, height, depth: this.y + 2 });
    for (let i = 0; i < 6; i++) s.time.delayedCall(i * 240, () => SFX.play('hoe'));
    s.tweens.addCounter({
      from: 0, to: 1, duration: RISE * 1000,
      onUpdate: tw => { if (im.active) reveal(tw.getValue()); },
      onComplete: () => { if (im.active) { im.setCrop(); this.fx.love(im.x, this.y - 24, 8); SFX.play('coin'); } },
    });
  }
  // rung bần bật rồi sụm xuống đất
  smash(shadow) {
    const s = this.scene, im = this.sprite, dark = shadow?.sprite;
    const { width, height } = this.p.img, x = im.x, sy = this.y, fw = im.frame.width, fh = im.frame.height;
    this.dispose?.();
    for (const o of this.extras) o.destroy();
    this.extras = [];
    im.setAlpha(1);
    this.fx.houseDemolish(x, sy, { width, height, depth: sy + 2 });
    for (let i = 0; i < 4; i++) s.time.delayedCall(i * 130, () => SFX.play('hoe'));
    s.time.delayedCall(CRACK * 1000, () => { s.cameras.main.shake(260, 0.006); SFX.play('hoe'); });
    s.tweens.addCounter({
      from: 0, to: CRACK, duration: CRACK * 1000,
      onUpdate: tw => { if (im.active) im.x = x + Math.round(Math.sin(tw.getValue() * 90) * (1 + tw.getValue() * 3)); },
      onComplete: () => s.tweens.addCounter({
        from: 0, to: 1, duration: FALL * 1000, ease: 'Quad.in',
        onUpdate: tw => {
          if (!im.active) return;
          const shown = Math.max(1, Math.round(fh * (1 - tw.getValue())));
          im.setCrop(0, 0, fw, shown).setPosition(x + (Math.random() < 0.5 ? -1 : 1), sy + fh - shown);
          dark?.setAlpha(1 - tw.getValue());
        },
        onComplete: () => { im.destroy(); shadow?.destroy(); },
      }),
    });
  }
}
