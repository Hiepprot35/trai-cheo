// Map phố dựng từ bố cục (chợ, phố Nhật, phố Golden Palace). Cảnh con chỉ cần:
//   cfg.build(imageOf)   trả bản đồ (bg, solids, glows, npcs...)
//   cfg.pins()           ghim cho bản đồ nhỏ
//   decorate()           đặt vật lên phố, ghi vào minimapProps / tall
// và tuỳ chọn onSeason(mùa), animate(dt).
import { G } from '../../core/data.js';
import { UI } from '../../ui/ui.js';
import { StationScene } from './StationScene.js';
import { fadeCover } from './fadeCover.js';

export class StreetScene extends StationScene {
  get map() { return this.built; }
  imageOf(key) { return this.textures.get(key).getSourceImage(); }

  create() {
    this.built = this.cfg.build(key => this.imageOf(key));
    super.create();
    this.tall = [];            // vật cao: mờ đi khi che nhân vật (fadeCover)
    this.minimapProps = [];
    this.season = G.season;
    this.decorate();
  }
  decorate() { }
  onSeason() { }
  animate() { }

  // vật đứng theo điểm chân (giữa đáy): ghi vào bản đồ nhỏ
  addMinimap(key, x, y) {
    const img = this.imageOf(key);
    this.minimapProps.push({ img, x: x - img.width / 2, y: y - img.height });
  }
  addCover(im, key, x, y, w, h, depth) {
    const cover = { im, key, x, y, w, h, depth };
    this.tall.push(cover);
    return cover;
  }

  // đến từ lối đi riêng (không phải trạm tàu): trả true và xoá dấu nếu đúng lối đó
  cameFrom(from) {
    if (G.from !== from) return false;
    G.from = null;
    return true;
  }
  placeMe(x, y, dir) {
    this.me.x = x; this.me.y = y; this.me.dir = dir;
    this.cam(true);
  }

  getMapInfo() {
    return { key: this.scene.key, title: UI.sceneName, w: this.mw, h: this.mh, player: { x: this.me.x, y: this.me.y }, bg: this.built.bg, props: this.minimapProps, pins: this.cfg.pins() };
  }

  update(time, ms) {
    super.update(time, ms);
    const dt = Math.min(0.05, ms / 1000);
    if (this.season !== G.season) { this.season = G.season; this.onSeason(G.season); }
    this.animate(dt);
    fadeCover(this, dt);
  }
}
