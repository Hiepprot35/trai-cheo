// Map phố dựng từ bố cục (chợ, phố Nhật, phố Golden Palace). Cảnh con chỉ cần:
//   cfg.build(imageOf)   trả bản đồ (bg, solids, glows, npcs...)
//   cfg.pins()           ghim cho bản đồ nhỏ
//   decorate()           đặt vật lên phố: place(khoá, x, y), bố cục JSON thì placeObjects
//   cfg.exits            lối sang cảnh khác [{rect, to, at:{x,y,dir}, label}], cảnh gọi checkExit() trong animate
// và tuỳ chọn onSeason(mùa), animate(dt).
// Cử động (bụi rung, cây đung đưa, lá rụng) tự gắn theo tên ảnh, xem things/behaviors.js.
import { G } from '../../core/data.js';
import { UI, fade } from '../../ui/ui.js';
import { SFX } from '../../systems/audio/sfx.js';
import { ThingLayer } from '../../things/ThingLayer.js';
import { behaviorOf } from '../../things/behaviors.js';
import { treeKey } from '../../maps/streets/layoutMap.js';
import { StationScene } from './StationScene.js';

export class StreetScene extends StationScene {
  get map() { return this.built; }
  imageOf(key) { return this.textures.get(key).getSourceImage(); }

  create() {
    this.built = this.cfg.build(key => this.imageOf(key));
    super.create();
    this.layer = new ThingLayer(this);   // vật cao mờ đi khi che người, bụi thì rung
    this.minimapProps = [];
    this.season = G.season;
    this.trees = [];
    this.decorate();
  }
  decorate() { }
  // tới bằng lối đi thì đứng đúng chỗ đó, không phải ở ga của cảnh
  arrive() {
    super.arrive();
    const at = G.warp;
    if (!at || at.key !== this.scene.key) return;
    G.warp = null;
    this.placeMe(at.x, at.y, at.dir);
  }
  checkExit() {
    if (this.doorLock > 0 || G.modal) return;
    const { x, y } = this.me;
    const exit = this.cfg.exits?.find(({ rect: [rx, ry, w, h] }) => x >= rx && x < rx + w && y >= ry && y < ry + h);
    if (!exit) return;
    this.doorLock = 2;
    G.warp = { key: exit.to, ...exit.at };
    SFX.play('door');
    fade(() => this.scene.switch(exit.to));
  }
  onSeason(season) {
    for (const t of this.trees) t.im.setTexture(treeKey(season, t.kind));
  }
  animate() { }

  // Đặt một vật lên phố: ảnh, độ sâu, bản đồ nhỏ, mờ khi che người; cử động do ThingLayer gắn theo tên.
  // Đồ mới chỉ cần gọi hàm này, không nối hoạt ảnh bằng tay.
  //   name: tên tra cử động khi ảnh mang khoá khác; w, h: cỡ nhìn thấy; coverFrom: cao từ đây thì che được người
  place(key, x, y, { name = key, depth = y, flip = false, frame, w, h, scale = 1, minimap = true, coverFrom = 30 } = {}) {
    const im = this.add.image(x, y, key, frame).setOrigin(0.5, 1).setDepth(depth).setFlipX(flip).setScale(scale);   // bụi đo bề ngang theo cỡ đã thu
    w ??= im.width; h ??= im.height;
    if (minimap) this.addMinimap(key, x, y);
    // vào sổ thì che và cử động theo tên (ThingLayer); không che, không cử động thì khỏi ghi
    const cover = h >= coverFrom;
    if (cover || behaviorOf(name)) this.layer.add({ sprite: im, x, y, name, w, h, occlude: cover ? { hw: w / 2, h, depth } : null });
    return im;
  }

  // đặt cả bố cục do export.cjs sinh. flat: khoá chỉ là hình: không che, không cử động, không lên bản đồ nhỏ
  placeObjects(objects, flat = /$^/) {
    for (const o of objects) {
      const key = o.tree ? treeKey(G.season, o.tree) : o.key;
      const im = flat.test(o.key)
        ? this.add.image(o.x, o.y, key).setOrigin(0.5, 1).setDepth(o.depth).setFlipX(!!o.flip)
        : this.place(key, o.x, o.y, { depth: o.depth, flip: !!o.flip });
      if (o.tree) this.trees.push({ im, kind: o.tree });
    }
  }

  // vật đứng theo điểm chân (giữa đáy): ghi vào bản đồ nhỏ
  addMinimap(key, x, y) {
    const img = this.imageOf(key);
    this.minimapProps.push({ img, x: x - img.width / 2, y: y - img.height });
  }
  // vật cao w x h đứng tại (x, y); hung: ảnh treo trên nó, mờ cùng
  addCover(im, key, x, y, w, h, depth) {
    return this.layer.add({ sprite: im, x, y, occlude: { hw: w / 2, h, depth } });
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
    this.layer.update(dt, [this.me, ...this.npcs]);
  }
}
