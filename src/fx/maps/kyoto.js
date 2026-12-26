// Hiệu ứng riêng của Kyoto: thuyền trôi trên sông, vệt sóng sau đuôi. Build thành file riêng, chỉ tải khi vào map.
// Không import gì của game: cảnh đưa người (bộ nhân vật chung) vào qua ctx.person(tên) -> khóa texture.

// x0, y: tâm lượt trôi; dir: chiều đi lúc đầu; riders: [tên sheet, lệch x] (thuyền có người thì che chân bằng mạn trước)
const FLEET = [
  { key: 'prop_boat_roofed', x0: 152, y: 609, dir: 1, off: 0, riders: [] },
  { key: 'prop_boat_small', x0: 408, y: 587, dir: -1, off: 1.7, riders: [['lang_boatman', -18]] },
  { key: 'prop_boat_small', x0: 872, y: 595, dir: 1, off: 3.1, riders: [['lang_boatman', -24], ['lang_maiko', 22]] },
];
const RANGE = 46, PERIOD = 14;   // trôi qua lại, không chạm cầu

export default function kyotoFx(scene, ctx) {
  let t = 0;
  const boats = FLEET.map(b => {
    const hull = scene.add.image(b.x0, b.y, b.key).setOrigin(0.5, 1).setDepth(b.y);
    const riders = b.riders.map(([name, dx]) => ({ dx, im: scene.add.image(0, 0, ctx.person(name)).setOrigin(0.5, 1).setDepth(b.y + 0.1) }));
    const front = riders.length ? scene.add.image(b.x0, b.y, 'prop_boat_front').setOrigin(0.5, 1).setDepth(b.y + 0.2) : null;
    const wake = scene.add.image(0, 0, 'kyo_wake_sheet', 0).setDepth(b.y - 1);
    return { ...b, hull, riders, front, wake, half: hull.width / 2 };
  });
  return {
    update(dt) {
      t += dt;
      const ph = t / PERIOD * Math.PI * 2;
      for (const b of boats) {
        const x = Math.round(b.x0 + Math.sin(ph) * RANGE * b.dir), bob = Math.round(Math.sin(ph * 6 + b.off));
        const vel = Math.cos(ph) * b.dir, right = vel >= 0;
        b.hull.setPosition(x, b.y + bob);
        if (b.front) b.front.setPosition(x, b.y + bob);
        for (const r of b.riders) r.im.setPosition(x + r.dx, b.y - 4 + bob);
        b.wake.setOrigin(right ? 1 : 0, 0.5).setPosition(x + (right ? -b.half + 8 : b.half - 8), b.y - 6)
          .setFlipX(!right).setFrame(Math.floor(t * 6) % 4).setAlpha(Math.min(1, Math.abs(vel) * 1.6));
      }
    },
    destroy() {
      for (const b of boats) [b.hull, b.front, b.wake, ...b.riders.map(r => r.im)].forEach(o => o && o.destroy());
    },
  };
}

(window.MAPFX ||= {}).kyoto = kyotoFx;
