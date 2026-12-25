// một nhân vật = hình + bóng đổ; vẽ lại texture khi đổi khung

import { texKey } from '../core/data.js';

export class Actor {
  constructor(scene) { this.sh = scene.add.image(0, 0, 'shadow').setOrigin(.5, .5); this.im = scene.add.image(0, 0, 'shadow'); this.key = ''; this.scene = scene; }
  set(canvas, x, y, fx, fy, flip, sw, scale = CHAR_SCALE) {
    scale *= canvas._s || 1;
    const k = texKey(this.scene, canvas);
    if (k !== this.key) { this.key = k; this.im.setTexture(k); this.im.setOrigin(fx / canvas.width, fy / canvas.height); }
    // bóng tạo trước khi texture 'shadow' được nạp thì thành ô đen __MISSING: gắn lại
    if (this.sh.texture.key === '__MISSING' && this.scene.textures.exists('shadow')) this.sh.setTexture('shadow');
    this.im.setFlipX(flip).setScale(scale).setPosition(Math.round(x), Math.round(y)).setDepth(y);
    this.sh.setPosition(Math.round(x), Math.round(y) - 1).setDisplaySize(sw * scale, sw * .3 * scale).setDepth(y - .5);
  }
  show(v) { this.im.setVisible(v); this.sh.setVisible(v); }
}
export const CHAR_SCALE = 0.78;
export const DOG_SCALE = 0.62;
