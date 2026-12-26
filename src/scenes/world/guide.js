// WorldScene: đường chỉ dẫn và mũi tên tới mục tiêu nhiệm vụ. Gộp vào prototype ở ../world.js.
import { G } from '../../core/data.js';
import { Story } from '../../systems/progress/story.js';
import { findPath } from '../../systems/nav/path.js';
import { MapData } from '../../maps/cache.js';

export const guideMethods = {
  initGuide() {
    // Hiệu ứng chỉ đường: đường kẻ nét đứt phát sáng dưới đất + mũi tên vàng trên mục tiêu + mũi tên trên đầu nv9
    this.guideFx = null;
    this.guideTarget = null;
    this.guidePath = [];
    this._guidePathT = 0;
    this._guideLastFrom = null;
    this.guidePathG = this.add.graphics().setDepth(-400);
    this.guideDirG = this.add.graphics().setDepth(8.9e4);
    this.playerArrowFx = this.fx.guide(1256, 1000, { depth: 8.95e4 });
  },
  setGuideTarget(x, y) {
    if (x == null || y == null) {
      this.guideTarget = null;
      this.guidePath = [];
      this._guideLastFrom = null;
      this._guidePathT = 0;
      if (this.guideFx) { this.guideFx.stop(); this.guideFx = null; }
      if (this.guidePathG) this.guidePathG.clear();
      if (this.guideDirG) this.guideDirG.clear();
      return;
    }
    this.guideTarget = { x, y };
    if (!this.guideFx) this.guideFx = this.fx.guide(x, y - 16, { depth: 8.5e4 });
    else if (this.guideFx.image?.active) this.guideFx.image.setPosition(Math.round(x), Math.round(y - 16));
  },
  updateGuide(dt = 0) {
    let tx = null, ty = null;
    if (this._trollCallDone && !Story.hasSeen('beer_friends_done')) {
      const bar = MapData.world.shopDoors.find(d => d.id === 'beer');
      if (bar) { tx = bar.x; ty = bar.base + 10; } // cửa Quán Bia
    }
    if (tx == null || ty == null) {
      if (this.guideTarget) this.setGuideTarget(null, null);
      return;
    }
    const targetChanged = !this.guideTarget || Math.hypot(this.guideTarget.x - tx, this.guideTarget.y - ty) > 6;
    this.setGuideTarget(tx, ty);
    const pg = this.guidePathG;
    const g = this.guideDirG;
    if (!this.me || G.modal) {
      if (pg) pg.clear();
      if (g) g.clear();
      return;
    }
    // Tính đường đi trên lưới MapData.worldNav mỗi 0.35s hoặc khi nv9 đi xa > 18px
    this._guidePathT -= dt;
    const moved = !this._guideLastFrom || Math.hypot(this.me.x - this._guideLastFrom.x, this.me.y - this._guideLastFrom.y) > 18;
    if (targetChanged || moved || this._guidePathT <= 0) {
      this._guidePathT = 0.35;
      this._guideLastFrom = { x: this.me.x, y: this.me.y };
      const pts = MapData.worldNav ? findPath(MapData.worldNav, this.me.x, this.me.y, tx, ty, 1200) : null;
      this.guidePath = pts && pts.length ? pts : [{ x: tx, y: ty }];
    }
    // Vẽ đường kẻ chấm vàng chạy dọc mặt đường từ nv9 tới mục tiêu
    if (pg) {
      pg.clear();
      const dToTarget = Math.hypot(tx - this.me.x, ty - this.me.y);
      if (dToTarget >= 28 && this.guidePath && this.guidePath.length) {
        const nodes = [{ x: this.me.x, y: this.me.y - 2 }, ...this.guidePath];
        const step = 12;
        let carry = step - ((G.t * 28) % step);
        for (let i = 0; i < nodes.length - 1; i++) {
          const a = nodes[i], b = nodes[i + 1];
          const sx = b.x - a.x, sy = b.y - a.y;
          const len = Math.hypot(sx, sy);
          if (len < 0.001) continue;
          let dist = carry;
          while (dist <= len) {
            const u = dist / len;
            const px = Math.round(a.x + sx * u);
            const py = Math.round(a.y + sy * u);
            if (Math.hypot(px - this.me.x, py - this.me.y) > 14 && Math.hypot(px - tx, py - ty) > 14) {
              pg.fillStyle(0x7a4308, 0.85);
              pg.fillRect(px - 2, py - 2, 4, 4);
              pg.fillStyle(0xffd23c, 0.95);
              pg.fillRect(px - 1, py - 1, 2, 2);
            }
            dist += step;
          }
          carry = dist - len;
        }
      }
    }
    if (!g) return;
    g.clear();
    const dx = tx - this.me.x, dy = ty - this.me.y;
    const d = Math.hypot(dx, dy);
    if (d < 48) return;
    const ang = Math.atan2(dy, dx);
    const r = 24 + Math.sin(G.t * 5.5) * 2.5;
    const px = this.me.x + Math.cos(ang) * r;
    const py = this.me.y - 10 + Math.sin(ang) * r;
    const tipX = px + Math.cos(ang) * 7;
    const tipY = py + Math.sin(ang) * 7;
    const lx = px + Math.cos(ang + 2.4) * 5;
    const ly = py + Math.sin(ang + 2.4) * 5;
    const rx = px + Math.cos(ang - 2.4) * 5;
    const ry = py + Math.sin(ang - 2.4) * 5;
    g.fillStyle(0x7a4308, 0.9);
    g.fillTriangle(tipX + Math.cos(ang), tipY + Math.sin(ang), lx, ly, rx, ry);
    g.fillStyle(0xffd23c, 1);
    g.fillTriangle(tipX, tipY, lx + Math.cos(ang) * 1.2, ly + Math.sin(ang) * 1.2, rx + Math.cos(ang) * 1.2, ry + Math.sin(ang) * 1.2);
  },
  updatePlayerArrow() {
    if (this.playerArrowFx && this.playerArrowFx.image && this.playerArrowFx.image.active && this.me) {
      this.playerArrowFx.image
        .setPosition(Math.round(this.me.x), Math.round(this.me.y - (this.me.mounted ? 54 : 26)))
        .setVisible(!G.modal);
    }
  },
};
