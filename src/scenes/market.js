// cảnh Chợ làng: đặt quầy, hàng hoá, cây, nhà; chạy hoạt ảnh mái bạt, dây cờ, khói, nước đài phun
import { G, input } from '../core/data.js';
import { MARKET_ROAD } from '../maps/bounds.js';
import { MARKET_LAYOUT, MKW, MKH, MKSTATION, MKRAIL, MKBOUNDS, buildMarket, paintMarket, gameKey, mkPins } from '../maps/market.js';
import { addLogHouse } from '../maps/logHouses.js';
import { addUnderwater } from '../systems/underwater.js';
import { say, fade } from '../ui/ui.js';
import { StreetScene } from './base/StreetScene.js';

const { images, objects, props, fps } = MARKET_LAYOUT;
// suối phía tây (chia hai đoạn) và hai ao phía đông
const WATER_REGIONS = [
  { x0: 88, y0: 0, x1: 172, y1: 360, opts: { fish: 3, school: 5, lily: 0, weed: 8, stones: 10, jumps: false } },
  { x0: 88, y0: 360, x1: 172, y1: 720, opts: { fish: 3, school: 5, lily: 2, weed: 8, stones: 10, jumps: false } },
  { x0: 906, y0: 526, x1: 1116, y1: 668, opts: { fish: 6, school: 7, lily: 6, weed: 8, stones: 10, jumps: true } },
  { x0: 990, y0: 204, x1: 1112, y1: 296, opts: { fish: 3, school: 3, lily: 3, weed: 8, stones: 10, jumps: true } },
];

export class MarketScene extends StreetScene {
  constructor() {
    super('Market', {
      key: 'Market', name: 'Chợ làng', stationName: 'Chợ Làng', cover: true, groundY: MKH,
      w: MKW, h: MKH, bg: '#2f5a34', rail: MKRAIL, station: MKSTATION, bounds: MKBOUNDS,
      shops: [], shopCatalogs: {}, build: buildMarket, pins: mkPins,
      welcome: 'Đến chợ làng rồi! Đi một vòng ngắm các sạp, hay bắt tàu ở đường phía nam.',
    });
  }
  // đi bộ từ trại sang thì đứng ở đầu đường phía tây thay vì ở ga
  arrive() {
    super.arrive();
    if (!this.cameFrom('road')) return;
    this.placeMe(24, MARKET_ROAD.y, 'right');
    if (G.ride) this.hopOn();
    say('Đến chợ làng rồi! Đi ngược về mép trái là về trại Chẻo.', 4200);
  }
  create() {
    super.create();
    addUnderwater(this, this.built.bg, { w: MKW, h: MKH, regions: WATER_REGIONS, keyPrefix: 'mk_underwater' });
  }
  decorate() {
    this.plants = [];
    this.loops = [];
    for (const o of objects) {
      const info = images[o.key];
      const im = this.add.image(o.x, o.y, o.key, info.frames ? 0 : undefined).setOrigin(0.5, 1).setDepth(o.depth);
      if (o.seq) this.loops.push({ im, seq: o.seq });
      else this.minimapProps.push({ img: this.imageOf(o.key), x: o.x - info.w / 2, y: o.y - info.h });
    }
    for (const p of props) {
      if (p.name.startsWith('house_')) {
        if (addLogHouse(this, p.x, p.y, p.name)) {
          this.minimapProps.push({ img: this.imageOf(p.name), x: p.x - p.w / 2, y: p.y - p.h });
          continue;
        }
      }
      const key = gameKey(p.name, G.season);
      const im = this.add.image(p.x, p.y, key).setOrigin(0.5, 1).setDepth(p.depth);
      const src = this.imageOf(key);
      this.addMinimap(key, p.x, p.y);
      const cover = src.height >= 40 ? this.addCover(im, key, p.x, p.y, src.width, src.height, p.depth) : null;
      if (key !== p.name) this.plants.push({ im, name: p.name, cover });
    }
    this.animate();
  }
  // đổi mùa: vẽ lại cỏ đường và thay cây, bụi, hoa
  onSeason(season) {
    paintMarket(this.built.bg, season, key => this.imageOf(key));
    this.textures.get(this.built.bg.__k).refresh();
    for (const p of this.plants) {
      p.im.setTexture(gameKey(p.name, season));
      if (p.cover) p.cover.key = p.im.texture.key;
    }
  }
  animate() {
    const i = Math.floor(G.t * fps);
    for (const a of this.loops) a.im.setFrame(a.seq[i % a.seq.length]);
  }
  update(time, ms) {
    super.update(time, ms);
    const p = this.me;
    if (!this.doorLock && !G.modal && input()[0] < -.3 && p.x < 16 && p.y > MARKET_ROAD.y0 && p.y < MARKET_ROAD.y1) {
      this.doorLock = 2;
      G.ride = p.mounted;
      fade(() => { G.from = 'market'; this.scene.switch('World'); });
    }
  }
}
