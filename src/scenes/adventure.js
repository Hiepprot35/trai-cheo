// cảnh 3 tầng phiêu lưu: đặt vật theo bố cục, lửa ma, đánh quái (features/combat), cửa và cầu thang giữa các tầng
import { createCombat } from '../features/combat/combat.js';
import { ADVENTURE, MONSTERS, ADW, ADH, buildFloor } from '../maps/streets/adventure.js';
import { StreetScene } from './base/StreetScene.js';

const [GRAVEYARD, CRYPT, ASH] = ADVENTURE.floors;

class AdventureScene extends StreetScene {
  constructor(floor, station, welcome) {
    super(floor.key, {
      key: floor.key, name: floor.title, stationName: floor.title, cover: true, groundY: 0,
      w: ADW, h: ADH, bg: floor.bg,
      // chỉ tầng có ga mới gọi tàu được tại chỗ
      station: floor.spawn, rail: station ? floor.spawn.y + 24 : -999,
      bounds: { x0: 8, x1: ADW - 8, y0: 40, y1: ADH - 2 },
      shops: [], shopCatalogs: {}, exits: floor.exits, welcome,
      build: imageOf => buildFloor(floor, imageOf),
      pins: () => [
        ...floor.exits.map(e => ({ x: e.rect[0] + e.rect[2] / 2, y: e.rect[1] + e.rect[3] / 2, label: e.label, color: '#0f766e' })),
        ...(station ? [{ x: floor.spawn.x, y: floor.spawn.y, label: 'Lối đi tàu', color: '#1d4ed8' }] : []),
      ],
    });
    this.floor = floor;
  }
  create() {
    super.create();
    if (this.floor.indoor) this.seasonGround.setVisible(false);   // dưới đất không nhuộm màu mùa
    this.combat = createCombat(this, { foes: this.floor.foes, monsters: MONSTERS, spawn: this.floor.spawn });
  }
  decorate() {
    for (const [key, x, y] of this.floor.objects) {
      const im = this.add.image(x, y, key).setOrigin(0.5, 1).setDepth(y);
      const { width: w, height: h } = im;
      if (h < 30) continue;
      this.addMinimap(key, x, y);
      this.addCover(im, key, x, y, w, h, y);
    }
    const { key, cell, frames, fps } = ADVENTURE.flame;
    if (!this.anims.exists(key)) this.anims.create({ key, frames: this.anims.generateFrameNumbers(key, { end: frames - 1 }), frameRate: fps, repeat: -1 });
    this.floor.torches.forEach(([x, y], i) => {
      this.add.sprite(x, y, key).setOrigin(0.5).setDepth(y + 18).play({ key, startFrame: (i * 3) % frames });
    });
  }
  animate(dt) {
    this.combat.update(dt);
    this.checkExit();
  }
}

export class GraveyardScene extends AdventureScene {
  constructor() { super(GRAVEYARD, true, 'Nghĩa địa hoang: J đánh, K L U tung chiêu, Q đổi vũ khí.'); }
}
export class CryptScene extends AdventureScene {
  constructor() { super(CRYPT, false, 'Hầm mộ: cầu thang phía bắc đi sâu xuống nữa.'); }
}
export class AshRuinsScene extends AdventureScene {
  constructor() { super(ASH, false, 'Phế tích đất tro: kiếm khách đang giữ cổng torii.'); }
}
