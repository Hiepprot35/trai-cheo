// Sóng gió chạy trên ruộng lúa đã vẽ sẵn trong lớp nền: bông lúa nghiêng theo sóng, đỉnh sóng hửng nắng.
// Vẽ sẵn một vòng FRAMES khung cho từng thửa rồi phát lại.
import { buildAtlas } from './atlas.js';

const FRAMES = 12, FPS = 9;
// màu của khóm lúa (dải DRY trong assets/codixel_jp_street/palette.cjs) và màu đất dưới ruộng
const RICE = new Set([0x3f2c28, 0x5e4429, 0x7e6232, 0x9e8040, 0xbca055, 0xd8c47c]);
const SOIL = [0x3b, 0x2c, 0x38];
const rgb = (d, i) => (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];

const read = (img, x, y, w, h) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, x, y, w, h, 0, 0, w, h);
  return g.getImageData(0, 0, w, h).data;
};

// art: lớp nền gốc (màu chuẩn, để nhận ra lúa); shown: nền đã đổ bóng (màu đang hiện)
// rects: [[x, y, w, h]]; hàng lúa trong mỗi thửa có gốc ở y = first + k * gap
export function createPaddies(scene, { art, shown, rects, first = 8, gap = 9, depth, atlasKey }) {
  const parts = [];
  rects.forEach(([px, py, w, h], n) => {
    const base = read(art, px, py, w, h), lit = read(shown, px, py, w, h);
    const rice = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) rice[i] = RICE.has(rgb(base, i * 4)) ? 1 : 0;
    for (let f = 0; f < FRAMES; f++) parts.push({
      name: `${n}@${f}`, w, h,
      paint(ctx, ox, oy) {
        const out = new ImageData(new Uint8ClampedArray(lit), w, h), d = out.data;
        for (let y = 0; y < h; y++) {
          // bông vươn cao hơn gốc 8 px: hàng y thuộc khóm có gốc gần nhất phía dưới
          const foot = first + Math.max(0, Math.ceil((y - first - 1) / gap)) * gap;
          const lift = Math.min(1, Math.max(0, (foot - y - 1) / 5));
          if (!lift || foot >= h) continue;
          for (let x = 0; x < w; x++) {
            // pha theo toạ độ bản đồ nên sóng chạy liền qua các thửa
            const s = Math.sin(f / FRAMES * Math.PI * 2 - (px + x) * 0.085 - (py + foot) * 0.04);
            const from = x - Math.round(s * 2 * lift), i = y * w + x, j = i * 4;
            if (from >= 0 && from < w && rice[y * w + from]) {
              const k = y * w + from, glow = s > 0.72 && lift > 0.5 ? 1.16 : s < -0.8 ? 0.9 : 1;
              d[j] = lit[k * 4] * glow; d[j + 1] = lit[k * 4 + 1] * glow; d[j + 2] = lit[k * 4 + 2] * glow;
            } else if (rice[i]) { d[j] = SOIL[0]; d[j + 1] = SOIL[1]; d[j + 2] = SOIL[2]; }
          }
        }
        ctx.putImageData(out, ox, oy);
      },
    });
  });
  buildAtlas(scene, atlasKey, parts);
  const fields = rects.map(([x, y], n) => scene.add.image(x, y, atlasKey, `${n}@0`).setOrigin(0).setDepth(depth));

  let t = 0, frame = 0;
  return {
    update(dt) {
      t += dt;
      const f = Math.floor(t * FPS) % FRAMES;
      if (f === frame) return;
      frame = f;
      fields.forEach((im, n) => im.setFrame(`${n}@${f}`, false, false));
    },
    destroy() {
      for (const im of fields) im.destroy();
      if (scene.textures.exists(atlasKey)) scene.textures.remove(atlasKey);
    },
  };
}
