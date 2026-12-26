// WorldScene: nhãn nút E và con trỏ ô theo chế độ đang làm (dựng, tháo, đặt đồ, thu hồi). Gộp vào prototype ở ../world.js.
import { G } from '../../core/data.js';
import { OUTDOOR_MAP } from '../../systems/placement/outdoorDecor.js';
import { setUse } from '../../ui/ui.js';
import { Tool } from '../../systems/tools.js';

export const actionHintMethods = {
  updateActionHint(n, ft, ix, iy) {
    if (this.builder.active) {
      if (!G.modal) this.builder.update(Math.abs(ix) > .1 || Math.abs(iy) > .1);
      setUse(this.builder.active && this.builder.valid() ? `Dựng ${this.builder.def.name} (E)` : 'Chỗ này bị vướng (không đặt được)');
      this.farmCursor.setVisible(false);
    } else if (this.demolishing) {
      if (!G.modal) setUse(this.updateDemolish(Math.abs(ix) > .1 || Math.abs(iy) > .1));
      this.farmCursor.setVisible(false);
    } else if (this.placingOutId && !G.modal) {
      this.hintDecorPlace();
    } else if (this.removingOut && !G.modal) {
      this.hintDecorRemove();
    } else {
      this.hintIdle(n, ft);
    }
  },
  hintDecorPlace() {
    const def = OUTDOOR_MAP[this.placingOutId];
    const { tx, ty } = this.decorTargetTile();
    const gx = tx * 16 + 8, gy = ty * 16 + 16;
    const ok = this.canPlaceOutdoorAt(def, tx, ty);
    if (this.decorCursor) {
      const fp = this.outdoorFootprint(def, gx, gy);
      this.decorCursor.setPosition(fp.x, fp.y)
        .setSize(fp.w, fp.h)
        .setFillStyle(ok ? 0x4ade80 : 0xf87171, 0.28)
        .setStrokeStyle(1, ok ? 0x4ade80 : 0xf87171, 0.95)
        .setVisible(true);
    }
    if (this.ghostOut) {
      if (def && def.autoFence) {
        const fm = this.buildFenceMap();
        const mask = this.fenceMaskAt(fm, tx, ty);
        const autoTex = `ff_at_${def.autoFence}_${mask}`;
        if (this.textures.exists(autoTex) && this.ghostOut.texture.key !== autoTex) {
          this.ghostOut.setTexture(autoTex);
        }
        this.ghostOut.setScale(1).setFlipX(false);
      }
      this.ghostOut.setPosition(gx, gy).setTint(ok ? 0xffffff : 0xff8888);
    }
    setUse(ok ? `Đặt ${def ? def.name : 'đồ'} (E)` : 'Ô bị chặn (không đặt được)');
    this.farmCursor.setVisible(false);
  },
  hintDecorRemove() {
    const { tx, ty } = this.decorTargetTile();
    const hitItem = this.findOutdoorAt(tx * 16 + 8, ty * 16 + 12, 26);
    if (this.decorCursor) {
      if (hitItem && OUTDOOR_MAP[hitItem.id]) {
        const hfp = this.outdoorFootprint(OUTDOOR_MAP[hitItem.id], hitItem.x, hitItem.y);
        this.decorCursor.setPosition(hfp.x, hfp.y).setSize(hfp.w, hfp.h);
      } else {
        this.decorCursor.setPosition(tx * 16, ty * 16).setSize(16, 16);
      }
      this.decorCursor
        .setFillStyle(hitItem ? 0xf87171 : 0xfacc15, 0.25)
        .setStrokeStyle(1, hitItem ? 0xf87171 : 0xfacc15, 0.9)
        .setVisible(true);
    }
    setUse(hitItem ? `Thu hồi ${OUTDOOR_MAP[hitItem.id]?.name || 'vật trang trí'} (E)` : 'Lại gần đồ đã đặt (E)');
    this.farmCursor.setVisible(false);
  },
  hintIdle(n, ft) {
    if (this.decorCursor) this.decorCursor.setVisible(false);
    const it = this.resolveInteract(n, ft);
    setUse(it ? it.label : null);
    if (ft && !G.modal && !this.me.mounted && !['axe', 'ball', 'call'].includes(Tool.current)) this.farmCursor.setPosition(ft.tx * 16, ft.ty * 16).setVisible(true); else this.farmCursor.setVisible(false);
  },
};
