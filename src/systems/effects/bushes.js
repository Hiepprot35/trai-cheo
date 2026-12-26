// Bụi chui qua được: ngọn nghiêng, lá bung, gốc vẽ đè lên che chân. Dùng chung cho sân trại và các map khác.
import { G } from '../../core/data.js';
import { SFX } from '../audio/sfx.js';

export const LEAVES = {
  spring: ['#17382a', '#2f6a32', '#56a03c', '#a4d654', '#eefa9c'],
  summer: ['#102e24', '#22582c', '#3e8a36', '#7cbc46', '#d2ee8c'],
  autumn: ['#4a1a0e', '#8e3a1a', '#c86a24', '#f0a23a', '#ffe08a'],
  winter: ['#4a6484', '#86a6c4', '#bcd4e6', '#e6f0f8', '#ffffff'],
};
// cánh hoa bung ra khi lội qua khóm, theo thứ tự cx_flower_0..3
export const PETALS = [
  ['#6e1420', '#b82834', '#e8483c', '#ff8c6a', '#ffd0b0'],
  ['#8a2c5c', '#d0528c', '#f47cae', '#ffc0d8', '#ffeaf2'],
  ['#8a5a10', '#d89a18', '#f8c828', '#ffee80', '#fffad0'],
  ['#33347a', '#5058b4', '#7884e0', '#b4bcf8', '#e4e8ff'],
];
// độ nghiêng ngọn bụi (px) theo từng nhịp của một lần rung
const SWAY = [3, -3, 2, -2, 1, -1];
const SWAY_STEP = 0.07;

// petals: khóm hoa (bung cánh, lắc ít hơn); palette: màu lá cố định, bỏ trống thì theo mùa
export const makeBush = (im, x, y, { hw = im.displayWidth * .42, petals = null, palette = null, ...rest } = {}) =>
  ({ ...rest, im, front: null, x, y, hw, petals, palette, inside: new Set(), t: 9, cool: 0, dirty: false });

// khung rung: ngọn lệch nhiều, gốc đứng yên, lệch nguyên từng hàng pixel nên không nhoè
function swayTexture(scene, base, amp) {
  const key = `${base}~${amp}`;
  if (!scene.textures.exists(key)) {
    const src = scene.textures.get(base).getSourceImage(), w = src.width, h = src.height;
    const [c, g] = mk(w + 8, h);
    for (let y = 0; y < h; y++) g.drawImage(src, 0, y, w, 1, 4 + Math.round(amp * (1 - y / h)), y, w, 1);
    scene.textures.addCanvas(key, c);
  }
  return key;
}

function rustle(scene, b, who) {
  if (b.cool > 0) return;
  b.cool = .4; b.t = 0;
  const v = scene.cameras.main.worldView;
  if (b.x < v.x - 40 || b.x > v.right + 40 || b.y < v.y - 40 || b.y > v.bottom + 60) return;
  const depth = Math.max(b.y, who.y) + 1;
  scene.fx.rustle(b.x, b.y, b.petals
    ? { depth, palette: b.petals, count: 6, ticks: false }
    : { depth, palette: b.palette || LEAVES[G.season] || LEAVES.spring });
  if (who === scene.me || Math.hypot(scene.me.x - b.x, scene.me.y - b.y) < 110) SFX.play('rustle');
}

// walkers: ai cũng có {x, y}; người và thú đi qua thì bụi rung
export function stepBush(scene, b, walkers, dt) {
  const im = b.im;
  b.cool -= dt; b.t += dt;
  let back = Infinity, front = -Infinity;
  for (const w of walkers) {
    if (Math.abs(w.x - b.x) < b.hw && w.y > b.y - 11 && w.y < b.y + 5) {
      if (!b.inside.has(w)) rustle(scene, b, w);
      // còn ở trong bụi mà vẫn nhúc nhích thì lá tiếp tục xào xạc
      else if (b.cool < -.2 && (w.moving || w.state === 'walk' || w.state === 'flee')) rustle(scene, b, w);
      b.inside.add(w);
      back = Math.min(back, w.y); front = Math.max(front, w.y);
    } else b.inside.delete(w);
  }
  // bụi đang yên (không ai đứng trong, rung xong, đã trả về dáng gốc) thì khỏi đụng tới
  const beat = Math.floor(b.t / SWAY_STEP);
  if (back === Infinity && beat >= SWAY.length && !b.dirty) return;
  b.dirty = back !== Infinity || beat < SWAY.length;
  const base = im.texture.key.split('~')[0];
  // khóm hoa thấp nên lắc ít hơn bụi
  const amp = b.petals ? Math.sign(SWAY[beat]) * Math.ceil(Math.abs(SWAY[beat]) / 2) : SWAY[beat];
  const key = beat < SWAY.length ? swayTexture(scene, base, amp) : base;
  if (im.texture.key !== key) im.setTexture(key);
  if (back === Infinity) {
    im.setDepth(b.y);
    if (b.front) b.front.setVisible(false);
    return;
  }
  // đứng trong bụi: cả khóm lùi ra sau người, phần gốc vẽ đè lên trước che chân
  im.setDepth(back - .6);
  if (!b.front) b.front = scene.add.image(b.x, b.y, key).setOrigin(.5, 1).setScale(im.scaleX, im.scaleY);
  if (b.front.texture.key !== key) b.front.setTexture(key);
  const cut = Math.round(b.front.height * .6);
  b.front.setCrop(0, cut, b.front.width, b.front.height - cut).setDepth(Math.max(front, b.y) + .6).setVisible(true);
}

// bụi bị dọn: trả lại ảnh gốc cho hiệu ứng ngã đổ lo
export function dropBush(b) {
  if (b.front) b.front.destroy();
  if (b.im.active) b.im.setTexture(b.im.texture.key.split('~')[0]);
}
