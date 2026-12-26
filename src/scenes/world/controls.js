// WorldScene: chuột và chạm trên bản đồ. Gộp vào prototype ở ../world.js.
import { OUTDOOR_MAP } from '../../systems/placement/outdoorDecor.js';
import { clamp, G } from '../../core/data.js';
import { Garden } from '../../systems/farm/garden.js';
import { say } from '../../ui/ui.js';
import { SFX } from '../../systems/audio/sfx.js';
import { PB } from '../../maps/farm/bounds.js';

// ô lưới dưới con trỏ, kẹp trong phần đất đi được
const pointerTile = p => ({
  tx: clamp(Math.floor(p.worldX / 16), Math.ceil(PB.x0 / 16), Math.floor((PB.x1 - 8) / 16)),
  ty: clamp(Math.floor(p.worldY / 16), Math.ceil(PB.y0 / 16), Math.floor((PB.y1 - 8) / 16)),
});

export const controlMethods = {
  // giữ chuột kéo để lát liền: lấp cả những ô chuột lướt qua giữa hai lần báo vị trí
  dragPave(p) {
    const def = p.isDown && !p.rightButtonDown() && OUTDOOR_MAP[this.placingOutId];
    if (!def?.autoTile) return;
    const to = this._decorMouseTile, from = this._paveLast || to;
    const n = Math.max(Math.abs(to.tx - from.tx), Math.abs(to.ty - from.ty));
    for (let i = 1; i <= n && this.placingOutId; i++) {
      const tx = Math.round(from.tx + (to.tx - from.tx) * i / n), ty = Math.round(from.ty + (to.ty - from.ty) * i / n);
      if (this.canPlaceOutdoorAt(def, tx, ty)) this.placeOutdoorAt(tx, ty);
    }
    this._paveLast = to;
  },
  bindPointer() {
    this.input.mouse?.disableContextMenu();
    this.input.on('pointermove', p => {
      if (this.builder.active) return G.modal ? undefined : this.builder.pointerMove(p);
      if (this.demolishing) return G.modal ? undefined : this.demolishPointerMove(p);
      if ((!this.placingOutId && !this.removingOut) || G.modal) return;
      this._decorUseMouse = true;
      this._decorMouseTile = pointerTile(p);
      this.dragPave(p);
    });
    this.input.on('pointerdown', p => {
      if (G.modal || G.free) return;
      if (this.builder.active) return this.builder.pointerDown(p);
      if (this.demolishing) return this.demolishPointerDown(p);
      if (p.rightButtonDown()) {
        if (this.findOutdoorAt(p.worldX, p.worldY, 34)) {
          return this.removeOutdoorNear(p.worldX, p.worldY, 34);
        }
        const tx = Math.floor(p.worldX / 16), ty = Math.floor(p.worldY / 16);
        if (Garden.stageAt(tx, ty) < 0 && Garden.untill(tx, ty)) {
          SFX.play('plant');
          this.fx.splash(tx * 16 + 8, ty * 16 + 12);
          this.refreshFarm();
          return say('Đã vun đất lại về nền cỏ!', 1800);
        }
        return;
      }
      if (this.placingOutId) {
        const { tx, ty } = pointerTile(p);
        this._paveLast = { tx, ty };
        return this.placeOutdoorAt(tx, ty);
      }
      if (this.removingOut) {
        return this.removeOutdoorNear(p.worldX, p.worldY, 34);
      }
      this.ranchClick(p.worldX, p.worldY);
    });
  },
};
