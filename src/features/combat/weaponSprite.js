// Ghép vũ khí vào thế đánh tay không của nhân vật (HERO_ANIM.grips do codixel_villagers/export.cjs sinh).
// Vũ khí được raster theo đúng góc từ đa giác trong WEAPONS, nên đổi vũ khí không phải vẽ lại sprite nhân vật.
// hero, heroFoot, mk là hàm toàn cục của globals/art.js.
import { WEAPONS } from './weapons.js';

const PAD = 24;                 // lề quanh ô nhân vật cho vũ khí dài
// chất liệu: [viền, tối, giữa, sáng]
const MATS = {
  wood: ['#3a1e1e', '#7e4e2e', '#a46e3e', '#d09c5c'],
  leather: ['#35170f', '#7c4024', '#ad5f30', '#d2854a'],
  iron: ['#2a2442', '#68708e', '#a4b0c6', '#e2ecf4'],
  gold: ['#4f2a12', '#b06d22', '#e8a92f', '#f9d457'],
  red: ['#48121f', '#96283a', '#d2453f', '#ee7658'],
};

const inside = (x, y, pts) => {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = pts[i], [c, d] = pts[j];
    if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
};

function drawWeapon(ctx, art, hx, hy, ang) {
  const ux = Math.cos(ang), uy = Math.sin(ang), px = new Map(), R = 30;
  for (let y = Math.round(hy) - R; y <= hy + R; y++) for (let x = Math.round(hx) - R; x <= hx + R; x++) {
    const dx = x - hx, dy = y - hy, a = dx * ux + dy * uy, b = -dx * uy + dy * ux;
    for (const [mat, pts] of art) if (inside(a, b, pts)) px.set(`${x},${y}`, [x, y, mat]);   // mảnh sau đè mảnh trước
  }
  const has = (x, y) => px.has(`${x},${y}`);
  const dot = (x, y, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); };
  for (const [x, y, mat] of px.values()) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!has(x + a, y + b)) dot(x + a, y + b, MATS[mat][0]);
  for (const [x, y, mat] of px.values()) {
    const lit = !has(x, y - 1) || !has(x - 1, y), dim = !has(x, y + 1) || !has(x + 1, y);
    dot(x, y, MATS[mat][lit ? 3 : dim ? 1 : 2]);
  }
}

const cache = new Map();
// canvas thân + vũ khí cho một khung; hướng trái lật từ hướng phải
export function swingFrame(weaponId, pose, dir, f) {
  const key = `${weaponId}:${pose}:${dir}:${f}`;
  let c = cache.get(key);
  if (c) return c;
  const facing = dir === 'left' ? 'right' : dir;
  const body = hero(facing, f, null, pose);
  const [canvas, ctx] = mk(body.width + PAD * 2, body.height + PAD * 2);
  const [hx, hy, tx, ty, front, gx, gy] = HERO_ANIM.grips[pose][facing][f];
  const weapon = () => drawWeapon(ctx, WEAPONS[weaponId].art, hx + PAD, hy + PAD, Math.atan2(ty - hy, tx - hx));
  if (!front) weapon();
  ctx.drawImage(body, PAD, PAD);
  if (front) {
    weapon();
    // vẽ lại mảnh thân quanh hai bàn tay để ngón tay ôm lấy cán
    for (const [x, y] of [[hx, hy], [gx, gy]]) ctx.drawImage(body, x - 2, y - 2, 4, 4, x - 2 + PAD, y - 2 + PAD, 4, 4);
  }
  if (dir === 'left') {
    const [o, octx] = mk(canvas.width, canvas.height);
    octx.translate(canvas.width, 0); octx.scale(-1, 1); octx.drawImage(canvas, 0, 0);
    c = o;
  } else c = canvas;
  cache.set(key, c);
  return c;
}

export const swingFoot = dir => {
  const [fx, fy] = heroFoot();
  return [(dir === 'left' ? HERO_ANIM.cell[0] - fx : fx) + PAD, fy + PAD];
};
