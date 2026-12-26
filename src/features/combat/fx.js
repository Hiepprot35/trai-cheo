// Hiệu ứng đánh của pixelfx, chỉ map phiêu lưu dùng. Hiệu ứng được vẽ cho người cao hơn nhân vật game
// nên thu nhỏ theo SCALE; đòn theo hướng thì xoay quanh ngực người đánh.
import * as slash from '../../vendor/pixelfx/fx/melee/sword-slash.js';
import * as double from '../../vendor/pixelfx/fx/melee/double-slash.js';
import * as spin from '../../vendor/pixelfx/fx/melee/spin-slash.js';
import * as cleave from '../../vendor/pixelfx/fx/melee/heavy-cleave.js';
import * as thrust from '../../vendor/pixelfx/fx/melee/thrust.js';
import * as hammer from '../../vendor/pixelfx/fx/melee/hammer-smash.js';
import * as spark from '../../vendor/pixelfx/fx/impacts/hit-spark.js';
import * as crit from '../../vendor/pixelfx/fx/impacts/crit-hit.js';
import * as quake from '../../vendor/pixelfx/fx/impacts/ground-slam.js';
import * as number from '../../vendor/pixelfx/fx/ui/damage-number.js';
import * as stunned from '../../vendor/pixelfx/fx/status/stunned.js';

const SCALE = .66;
const ANGLE = { right: 0, left: 0, down: Math.PI / 2, up: -Math.PI / 2 };

// pivot: điểm (so với gốc hiệu ứng) đặt vào mục tiêu; r: bán kính khung khi phải xoay.
// turn: xoay được theo 4 hướng. Không xoay được (đòn bổ xuống đất) thì khi đánh lên, xuống dùng `vertical`.
const DEFS = {
  slash: { mod: slash, pivot: [0, -26], r: 100, turn: true },
  double: { mod: double, pivot: [0, -26], r: 100, turn: true },
  thrust: { mod: thrust, pivot: [0, -24], r: 122, turn: true, scale: .55 },
  spin: { mod: spin, pivot: [0, 0] },
  cleave: { mod: cleave, pivot: [0, 0], vertical: 'double', skip: .3 },
  hammer: { mod: hammer, pivot: [0, 0], vertical: 'slash', skip: .12 },
  quake: { mod: quake, pivot: [0, 0], scale: .6 },
  spark: { mod: spark, pivot: [18, -25] },
  crit: { mod: crit, pivot: [0, -28], scale: .55 },
  number: { mod: number, pivot: [0, -8], scale: .7 },
  stunned: { mod: stunned, pivot: [0, -40] },
};

// khung vuông quanh gốc, đủ chỗ cho mọi góc xoay
const turned = new Map();
function square(name, { mod, r }) {
  let m = turned.get(name);
  if (!m) turned.set(name, m = { meta: { ...mod.meta, size: [r * 2, r * 2], origin: [r, r] }, create: mod.create });
  return m;
}

// (x, y) là chỗ pivot của hiệu ứng rơi vào trên map; dir: hướng đánh
export function combatFx(scene, name, x, y, { dir = 'right', depth, ...opts } = {}) {
  let def = DEFS[name];
  const vertical = dir === 'up' || dir === 'down';
  if (vertical && def.vertical) def = DEFS[name = def.vertical];
  const flip = dir === 'left', angle = def.turn ? ANGLE[dir] : 0, scale = def.scale || SCALE;
  const [px, py] = def.pivot, cos = Math.cos(angle), sin = Math.sin(angle);
  const fx = scene.fx.play({ mod: def.turn ? square(name, def) : def.mod, lift: 0 },
    x - ((flip ? -px : px) * cos - py * sin) * scale,
    y - (px * sin + py * cos) * scale,
    { flip, angle, depth, skip: def.skip, ...opts });
  fx?.image.setScale(scale);
  return fx;
}
