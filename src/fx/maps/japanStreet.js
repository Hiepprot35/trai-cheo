// Hiệu ứng riêng của Phố cổ Nhật. Build thành file riêng (xem systems/mapFx.js), chỉ tải khi vào map.
// Không import gì của game (G, UI, playFx...): sẽ bị chép thành bản thứ hai. Cảnh đưa vào qua ctx.
import { createSway } from '../plants/sway.js';
import { createPaddies } from '../plants/paddy.js';
import { createLeafFall } from '../plants/leaves.js';

// thửa ruộng [x, y, rộng, cao] trong toạ độ thế giới: PADDIES của codixel_jp_street/scene.cjs cộng gốc (320, 168)
const PADDIES = [[16, 318, 108, 70], [16, 400, 108, 74], [16, 486, 108, 78], [16, 576, 108, 72],
  [212, 592, 92, 66], [318, 604, 160, 76], [860, 612, 120, 72], [992, 612, 118, 72]];
// hồ cá, đom đóm: gợn nước và đom đóm của Trại Chẻo
const POND = { x: 988, y: 430 };
const FIREFLIES = [[988, 392], [178, 440], [668, 250], [396, 640]];

const SWAY = [
  { match: /^jps_bamboo_far_/, amp: 2, still: .15, bend: 2 },
  { match: /^jps_bamboo_/, amp: 3, still: .1, bend: 2 },
  { match: /^jps_momiji_/, amp: 2, still: .5, bend: 1.3 },
];

export default function japanStreetFx(scene, ctx) {
  const swayed = [], maples = [], culms = [];
  for (const p of ctx.plants) {
    const rule = SWAY.find(r => r.match.test(p.key));
    if (rule) swayed.push({ ...p, ...rule });
    if (/^jps_momiji_/.test(p.key)) maples.push({ ...p, variants: [1, 1, 0], rate: .45 });
    else if (/^jps_bamboo_(?!far)/.test(p.key)) culms.push({ ...p, variants: [3, 4], rate: .05 });
  }

  // bụi cảnh và luống trà chui qua được, rung và bung lá như bụi ngoài trại
  const bushes = ctx.shrubs.map(s => ctx.bush.make(s.im, s.x, s.y, { palette: ctx.bush.leaves[s.tea ? 'summer' : 'autumn'] }));
  const parts = [
    createSway(scene, swayed, 'mapfx_jp_sway'),
    // dưới lớp phủ màu mùa (-9990) để ruộng ngả màu cùng nền
    createPaddies(scene, { art: ctx.ground, shown: ctx.background, rects: PADDIES, depth: -9995, atlasKey: 'mapfx_jp_paddy' }),
    createLeafFall(scene, [...maples, ...culms], { active: () => ctx.season() !== 'winter' }),
    {
      update(dt) {
        const walkers = ctx.walkers();
        for (const b of bushes) ctx.bush.step(b, walkers, dt);
      },
      destroy() {},
    },
  ];

  const loops = [
    ctx.playFx('pond', POND.x, POND.y, { depth: -13, seed: 30 }),
    ...FIREFLIES.map(([x, y], i) => ctx.playFx('fireflies', x, y, { depth: 9e4, seed: 70 + i * 11 })),
  ];

  return {
    update(dt) { for (const p of parts) p.update(dt); },
    destroy() {
      for (const f of loops) f?.stop();
      for (const p of parts) p.destroy();
    },
  };
}

(window.MAPFX ||= {}).japanStreet = japanStreetFx;
