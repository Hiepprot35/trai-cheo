// cảnh Phố cổ Nhật: đặt vật theo bố cục, chạy hoạt ảnh (noren, đèn lồng, ống tre, khói, thác).
// Nước, ánh sáng, thời tiết và quầng đèn dùng chung hệ của game.
// Gió trên tre, phong và bụi chui được tự gắn theo tên ảnh (things/behaviors.js); lúa, hồ, đom đóm ở ../fx/maps/japanStreet.js.
import { G } from '../core/data.js';
import { JP_LAYOUT, JPW, JPH, JPSTATION, JPRAIL, JPBOUNDS, JPSHOPS, JP_REUSED_BUSHES, jpPins, buildJapanStreet } from '../maps/streets/jpStreet.js';
import { addRiverGlints } from '../maps/farm/river.js';
import { SHOP_CATALOGS } from '../systems/progress/economy.js';
import { addUnderwater } from '../systems/effects/underwater.js';
import { attachMapFx } from '../systems/effects/mapFx.js';
import { StreetScene } from './base/StreetScene.js';

const TAU = Math.PI * 2;
const { images, objects, fx } = JP_LAYOUT;
const depthOf = key => objects.find(o => o.key === key).depth + 0.5;
const isJpWater = (r, g, b) => b - r >= 22 && b >= g + 4 && g - r >= 10 && b <= 165 && r <= 115;
const JP_WATER_REGIONS = [
  // hồ cá koi phía đông (tái sử dụng pixelfx water/pond-depth của Trại Chẻo)
  { x0: 880, y0: 365, x1: 1095, y1: 495, opts: { fish: 6, school: 4, lily: 5, weed: 8, stones: 10, jumps: true } },
  // suối phía tây dưới thác và trên bậc đá
  { x0: 115, y0: 310, x1: 235, y1: 720, opts: { fish: 3, school: 4, lily: 0, weed: 6, stones: 10, jumps: false } },
  { x0: 115, y0: 0, x1: 235, y1: 278, opts: { fish: 2, school: 0, lily: 0, weed: 4, stones: 8, jumps: false } },
];

export class JapanStreetScene extends StreetScene {
  constructor() {
    super('JapanStreet', {
      key: 'JapanStreet', name: 'Phố cổ Nhật Bản', stationName: 'Phố cổ', cover: true, groundY: 0,
      w: JPW, h: JPH, bg: '#1c2a22', rail: JPRAIL, station: JPSTATION, bounds: JPBOUNDS,
      shops: JPSHOPS, build: buildJapanStreet, pins: jpPins,
      shopCatalogs: {
        soba: { title: 'Quán soba', items: SHOP_CATALOGS.jp_soba },
        tea: { title: 'Quán trà', items: SHOP_CATALOGS.jp_tea },
        goods: { title: 'Tiệm tạp hoá', items: SHOP_CATALOGS.jp_goods },
      },
      welcome: 'Phố cổ lúc chiều muộn: ghé quán soba, quán trà, tiệm tạp hoá hay lên cổng torii.',
    });
  }
  create() {
    super.create();
    this.animateStreet();
    addUnderwater(this, this.built.bg, {
      w: JPW, h: JPH, regions: JP_WATER_REGIONS, isWater: isJpWater, keyPrefix: 'jp_underwater', flowers: true,
      depth: -14,                                   // ngay trên lớp nước theo mùa (-15)
    });
    this.addMapFx();
  }
  decorate() {
    this.loops = [];
    for (const o of [...objects].sort((a, b) => a.depth - b.depth)) {
      const info = images[o.key];
      const isShrub = /^jps_shrub_/.test(o.key);
      const texKey = isShrub ? JP_REUSED_BUSHES[info.w > 20 ? 1 : 0] : o.key;
      if (o.play) {
        const im = this.add.image(o.x, o.y, texKey, o.play[0][0]).setOrigin(0.5, 1).setDepth(o.depth);
        const total = o.play.reduce((sum, [, ms]) => sum + ms, 0);
        // ống tre phải khớp tiếng "cốc", nên chạy đúng chu kỳ của hiệu ứng
        const period = o.key === 'jps_shishi_sheet' ? fx.kon.period * 1000 : total;
        this.loops.push({ im, play: o.play, total, period });
        continue;
      }
      // bụi thấp nên không che người, không lên bản đồ nhỏ
      const scale = isShrub ? Math.min(1, info.w / this.imageOf(texKey).width) : 1;
      this.place(texKey, o.x, o.y, { name: o.key, depth: o.depth, w: info.w, h: info.h, scale, minimap: !isShrub, coverFrom: isShrub ? Infinity : 30 });
    }

    // noren và đèn lồng treo trên nhà thì mờ cùng nhà
    for (const t of this.layer.list) {
      const o = t.occlude;
      if (o) t.hung = this.loops.map(a => a.im).filter(im => im.depth > o.depth && im.depth < o.depth + 0.5 && Math.abs(im.x - t.x) <= o.hw + 4);
    }

    const [smoke, steam] = fx.smoke;
    this.puffs = [[smoke, depthOf('jps_house_soba'), 0], [steam, depthOf('jps_bench'), 1.5]].map(([s, depth, offset]) => {
      const info = images[s.key];
      return { im: this.add.image(s.x, s.y, s.key, 0).setOrigin(info.originX, info.originY).setDepth(depth), n: info.frames, fps: info.fps, offset };
    });
    const kon = images[fx.kon.key];
    this.kon = this.add.image(fx.kon.x, fx.kon.y, fx.kon.key, 0).setOrigin(kon.originX, kon.originY).setDepth(depthOf('jps_shishi_sheet')).setVisible(false);
    // nước và thác đổi theo mùa; vệt nắng trôi dùng chung với sông trại
    this.water = this.add.image(0, 0, `jps_water_${G.season}`).setOrigin(0).setDepth(-15);
    this.fall = this.add.image(fx.fall.x, fx.fall.y, `jps_fall_${G.season}_sheet`, 0).setOrigin(0).setDepth(2);
    addRiverGlints(this, { ...fx.river, depth: -12 });
  }
  addMapFx() {
    attachMapFx(this, 'japanStreet', {
      ground: this.textures.get('jps_ground').getSourceImage(),
      background: this.built.bg,
      walkers: () => [this.me, ...this.npcs],
      season: () => G.season,
      playFx: (name, x, y, opts) => this.fx.play(name, x, y, opts),
    });
  }
  animate() { this.animateStreet(); }
  animateStreet() {
    const t = G.t;
    for (const a of this.loops) {
      let at = ((t * 1000) % a.period) / a.period * a.total;
      const step = a.play.find(([, ms]) => (at -= ms) < 0) || a.play[0];
      a.im.setFrame(step[0]);
    }
    for (const p of this.puffs) p.im.setFrame(Math.floor((t + p.offset) * p.fps) % p.n);
    const strike = Math.floor(((t % fx.kon.period) - fx.kon.at) * images[fx.kon.key].fps);
    const ringing = strike >= 0 && strike < images[fx.kon.key].frames;
    this.kon.setVisible(ringing);
    if (ringing) this.kon.setFrame(strike);

    const water = `jps_water_${G.season}`, fall = `jps_fall_${G.season}_sheet`;
    if (this.water.texture.key !== water) this.water.setTexture(water);
    const frame = Math.floor(t * fx.fall.fps) % images[fall].frames;
    this.fall.setTexture(fall, frame);
  }
}
