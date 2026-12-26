// Sóng vỗ dọc bờ biển phía tây. Lớp trong suốt vẽ đè lên nền: biển bên trái, cát bên phải.
// coast[y] là cột cát đầu tiên của hàng y; u = x - coast[y] (âm là ngoài biển, dương là trên cát).
import { onSceneUpdate } from '../../engine/sceneHooks.js';
const T = 6;            // giây mỗi đợt sóng
const FPS = 12;         // nhịp vẽ, giữ chuyển động đúng kiểu pixel
const RUN = 21;         // sóng leo lên cát bao nhiêu px
const UP = 0.4;         // phần chu kỳ sóng leo lên, còn lại là rút
const SOFT = 0.14;      // làm tròn đáy chu kỳ để mép nước không gãy nhọn
const OFFSHORE = 40;    // sóng hiện ra cách bờ bao xa
const CHUNK = 128;      // cắt dải bờ thành đoạn, chỉ vẽ đoạn đang thấy

// màu lấy theo nền biển và cát của terrain.js
const WATER = [47, 147, 184], FOAM = [242, 255, 255], FOAM_D = [165, 228, 236], WET = [138, 96, 48];
const TAU = Math.PI * 2;
const frac = v => v - Math.floor(v);
const hash = (x, y) => frac(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi) + (hash(xi + 1, yi) - hash(xi, yi)) * sx;
  const b = hash(xi, yi + 1) + (hash(xi + 1, yi + 1) - hash(xi, yi + 1)) * sx;
  return a + (b - a) * sy;
}
const lag = y => 0.11 * Math.sin(y / 61) + 0.05 * Math.sin(y / 23 + 1.3);
const bend = y => 2 * Math.sin(y / 17 + 0.6) + Math.sin(y / 7 + 2);
const SPAN = Math.hypot(1, SOFT) - SOFT;
const swash = p => {
  const s = p < UP ? Math.sin(Math.PI / 2 * p / UP) : Math.cos(Math.PI / 2 * (p - UP) / (1 - UP));
  return (Math.hypot(s, SOFT) - SOFT) / SPAN;
};
// pha lúc nước rút qua độ cao s (0..1), để biết cát đã ướt bao lâu
const passedAt = s => {
  const v = Math.min(1, Math.max(0, s)) * SPAN + SOFT;
  return UP + (1 - UP) * (2 / Math.PI) * Math.acos(Math.min(1, Math.sqrt(v * v - SOFT * SOFT)));
};

function drawChunk(c, coast, time) {
  const px = c.pixels.data;
  px.fill(0);
  // chồng màu lên lớp đang trong suốt
  const put = (x, y, col, a) => {
    if (x < 0 || x >= c.w || a <= 0) return;
    const i = (y * c.w + x) * 4, under = px[i + 3] / 255, out = a + under * (1 - a);
    for (let k = 0; k < 3; k++) px[i + k] = (col[k] * a + px[i + k] * under * (1 - a)) / out;
    px[i + 3] = out * 255;
  };
  for (let row = 0; row < c.h; row++) {
    const wy = c.y + row;
    if (!coast[wy]) continue;
    const base = coast[wy] - c.x, b = bend(wy), p = frac(time + lag(wy));
    const front = b + RUN * swash(p), reach = b + RUN;

    // cát ướt: sẫm rồi khô dần
    for (let u = Math.max(0, Math.ceil(front)); u <= reach; u++) {
      let age = frac(p - passedAt((u - b) / RUN));
      if (age > 0.97) age = 0;
      put(base + u, row, WET, age < 0.14 ? 0.5 : age < 0.42 ? 0.34 : age < 0.8 ? 0.17 : 0);
    }
    // nước mỏng tràn lên cát
    for (let u = -2; u < front; u++) put(base + u, row, WATER, front - u < 4 ? 0.5 : 0.82);

    // hai gợn sóng từ khơi lăn vào
    for (let k = 0; k < 2; k++) {
      const q = (p + k) / 2;
      if (q < 0.06) continue;
      const u = Math.round(-OFFSHORE * (1 - q * 0.6 - q * q * 0.4) + b * q);
      if (u >= front - 2) continue;
      const fade = q > 0.9 ? (1 - q) / 0.1 : 1, grow = Math.min(1, q * 1.5) * fade;
      if (noise(wy / 8 + k * 31, q * 4) > 0.62 - q * 0.3) {
        put(base + u, row, FOAM, grow);
        put(base + u - 1, row, FOAM_D, 0.7 * grow);
      } else put(base + u, row, FOAM_D, 0.6 * grow);
    }

    // bọt ở mép nước và ren bọt phía sau
    const f = Math.floor(front), power = p < UP ? 1 : 1 - (p - UP) / (1 - UP) * 0.75;
    for (let n = 0; n < 7; n++) {
      const lace = noise(wy / 3, (front - f + n) / 1.6 + Math.sin(TAU * time) * 0.8);
      if (n === 0) put(base + f, row, FOAM, 0.55 + 0.45 * power);
      else if (n === 1) put(base + f - 1, row, lace > 0.3 ? FOAM : FOAM_D, power);
      else if (n === 2 && lace > 0.45) put(base + f - 2, row, FOAM, power);
      else if (Math.abs(lace - 0.55) < 0.09 * power) put(base + f - n, row, FOAM, power * (1 - n / 9));
    }

    // viền bọt đọng ở chỗ sóng leo cao nhất
    const since = frac(p - UP);
    if (since < 0.65 && reach > front + 2 && noise(wy / 2.5, 3) > 0.25 + since * 0.8) put(base + Math.floor(reach), row, FOAM, 1 - since);
  }
}

export function addShoreWave(scene, coast) {
  if (!coast) return;
  const chunks = [];
  for (let y = 0; y < coast.length; y += CHUNK) {
    const h = Math.min(CHUNK, coast.length - y), cols = Array.from(coast.subarray(y, y + h)).filter(Boolean);
    if (!cols.length) continue;
    const x = Math.min(...cols) - OFFSHORE - 6, w = Math.max(...cols) + RUN + 6 - x;
    const key = `shore_wave_${y}`;
    const tex = scene.textures.exists(key) ? scene.textures.get(key) : scene.textures.createCanvas(key, w, h);
    scene.add.image(x, y, key).setOrigin(0).setDepth(-5000);
    chunks.push({ x, y, w, h, tex, pixels: tex.context.createImageData(w, h), frame: -1 });
  }
  const tick = () => {
    const frame = Math.floor(scene.time.now / 1000 * FPS) % (T * FPS), v = scene.cameras.main.worldView;
    for (const c of chunks) {
      if (c.frame === frame || c.x > v.right || c.x + c.w < v.x || c.y > v.bottom || c.y + c.h < v.y) continue;
      c.frame = frame;
      drawChunk(c, coast, frame / (T * FPS));
      c.tex.context.putImageData(c.pixels, 0, 0);
      c.tex.refresh();
    }
  };
  onSceneUpdate(scene, tick);
}
