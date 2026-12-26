// Dưới mặt nước ở ao, sông và biển: đáy sỏi rong, vân nắng, cá nhiều tầng sâu, lá súng
// (hiệu ứng pixelfx water/pond-depth). Vẽ đè lên nền, chỉ vào đúng các điểm ảnh màu nước.
import { createFrame, clearFrame, createFx } from '../../vendor/pixelfx/core/index.js';
import * as pondDepth from '../../vendor/pixelfx/fx/water/pond-depth.js';
import { TERRAIN } from '../../maps/farm/terrainData.js';
import { G, W, H } from '../../core/data.js';
import { onSceneUpdate } from '../../engine/sceneHooks.js';

const STEP = 1 / 12;       // nước chỉ cần 12 khung/giây
const DEPTH = -6000;       // trên nền đất, dưới gợn nước và sóng bờ

const isWater = (r, g, b) => b - r > 45 && b >= g - 4 && g - r > 20;
// vệt nắng trắng vẽ sẵn trên mặt nước: không vẽ đè, nhưng cũng không phải bờ
const isGlint = (r, g, b) => r < 230 && b - r > 20 && g > 228 && b > 244;

// các khung chữ nhật chứa nước, theo thứ tự giành điểm ảnh: ao trước, rồi sông, rồi biển
function regions() {
  const out = [];
  for (const p of TERRAIN.pools) {
    const big = p.rx >= 90, small = p.rx < 60;
    out.push({ x0: p.cx - p.rx * 1.25, y0: p.cy - p.ry * 1.25, x1: p.cx + p.rx * 1.25, y1: p.cy + p.ry * 1.25,
      opts: { fish: big ? 7 : small ? 4 : 5, school: small ? 0 : big ? 8 : 6, lily: big ? 7 : small ? 3 : 4, weed: big ? 14 : 8, stones: big ? 18 : 10, jumps: true } });
  }
  for (let y = 40; y < H; y += 200) {
    const rows = TERRAIN.river.slice(y >> 3, (y + 200) >> 3).filter(Boolean);
    if (!rows.length) continue;
    out.push({ x0: Math.min(...rows.map(r => r[0])) - 10, y0: y, x1: Math.max(...rows.map(r => r[1])) + 10, y1: y + 200,
      opts: { fish: 2, school: 4, lily: 0, weed: 6, stones: 12, jumps: false } });
  }
  for (let y = 40; y < H; y += 228) {
    out.push({ x0: 130, y0: y, x1: 350, y1: y + 228, opts: { fish: 4, school: 7, lily: 0, weed: 10, stones: 10, jumps: true } });
  }
  return out;
}

export function addUnderwater(scene, ground, cfg = {}) {
  const mw = cfg.w ?? W, mh = cfg.h ?? H;
  const list = cfg.regions ?? regions();
  const match = cfg.isWater ?? isWater;
  const prefix = cfg.keyPrefix ?? 'underwater';
  const depth = cfg.depth ?? DEPTH;
  const src = ground.getContext('2d'), claimed = new Uint8Array(mw * mh), areas = [];
  list.forEach((area, n) => {
    const x0 = Math.max(0, Math.floor(area.x0)), y0 = Math.max(0, Math.floor(area.y0));
    const w = Math.min(mw, Math.ceil(area.x1)) - x0, h = Math.min(mh, Math.ceil(area.y1)) - y0;
    const data = src.getImageData(x0, y0, w, h).data;
    const mask = new Uint8Array(w * h), body = new Uint8Array(w * h);
    let count = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, j = i * 4, r = data[j], g = data[j + 1], b = data[j + 2], wet = match(r, g, b);
      body[i] = wet || (!cfg.isWater && isGlint(r, g, b)) ? 1 : 0;
      const at = (y0 + y) * mw + x0 + x;
      if (wet && !claimed[at]) { mask[i] = 1; claimed[at] = 1; count++; }
    }
    if (count < 400) return;
    const threats = [];
    const fx = createFx(pondDepth, { ...area.opts, mask, dist: pondDepth.shoreDistance(body, w, h), w, h, threats, seed: 41 + n * 13 });
    const key = `${prefix}_${n}`;
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const tex = scene.textures.createCanvas(key, w, h), ctx = tex.getContext(), pixels = ctx.createImageData(w, h);
    areas.push({ x0, y0, w, h, fx, threats, tex, ctx, pixels, out: new Uint32Array(pixels.data.buffer), frame: createFrame(w, h),
      im: scene.add.image(x0, y0, key).setOrigin(0).setDepth(depth), acc: STEP * ((n % 4) / 4), drawn: false });
  });

  const paint = a => {
    clearFrame(a.frame);
    a.fx.draw(a.frame);
    a.out.set(a.frame.color);          // không có ánh cộng nên chép thẳng, khỏi qua composite
    a.ctx.putImageData(a.pixels, 0, 0);
    a.tex.refresh();
    a.drawn = true;
  };
  const tick = (_, ms) => {
    const v = scene.cameras.main.worldView, me = scene.me;
    for (const a of areas) {
      // ngoài màn hình thì nước đứng yên, đỡ tốn máy
      if (a.x0 > v.right || a.x0 + a.w < v.x || a.y0 > v.bottom || a.y0 + a.h < v.y) continue;
      a.acc += Math.min(.1, ms / 1000);
      if (a.drawn && a.acc < STEP) continue;
      a.threats.length = 0;
      if (me && me.x > a.x0 - 52 && me.x < a.x0 + a.w + 52 && me.y > a.y0 - 52 && me.y < a.y0 + a.h + 52) a.threats.push({ x: me.x - a.x0, y: me.y - a.y0 });
      a.fx.options.flowers = cfg.flowers ?? (G.season !== 'winter');
      a.fx.update(Math.min(.15, a.acc));
      a.acc = 0;
      paint(a);
    }
  };
  onSceneUpdate(scene, tick);
  return areas;
}
