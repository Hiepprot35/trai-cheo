// Hiệu ứng riêng của 2 map rừng núi: thác, hơi nước, cầu vồng, vệt nước trôi, chim, bướm, ếch.
// Cá, lá súng, đáy nước là bộ chung (systems/effects/underwater.js), cảnh tự gắn.
// Build thành file riêng, chỉ tải khi vào map. Không import gì của game: cảnh đưa khoá map qua ctx.map.
// Mọi hình được nướng thành texture một lần rồi chỉ di chuyển ảnh, không vẽ lại mỗi khung.
import { createFrame, clearFrame, createFx, composite } from '../../vendor/pixelfx/core/index.js';
import * as waterfall from '../../vendor/pixelfx/fx/water/waterfall.js';

const WATER = ['#1f4a66', '#2f6486', '#3a7591', '#4595c4', '#5ba8cc', '#79c2e0', '#b8ecff', '#ffffff'];
const BACK = -5500;                        // trên nền và đáy nước chung (-6000), dưới mọi vật đứng

// falls: [x giữa, y chân, cao, rộng, seed, độ sâu]
const MAPS = {
  WildForest: {
    falls: [[705, 264, 74, 30, 3], [739, 264, 74, 30, 9], [630, 370, 72, 12, 21], [820, 370, 72, 10, 33],
      [682, 374, 80, 30, 4], [762, 374, 80, 30, 12], [722, 378, 84, 48, 5]],
    mist: [[722, 266, 46, 8], [722, 382, 96, 20]],
    rainbows: [[722, 420, 138]],
    streams: [[[[840, 452], [916, 520], [942, 600], [940, 720], [912, 820], [950, 955]], 16, 34, 9]],
    frogs: [[600, 480]],
    butterflies: [[1100, 440], [1190, 500], [1240, 430], [130, 690], [620, 520], [380, 560]],
    flocks: [{ from: [-90, 92], to: [1600, 40], n: 5, color: 0, period: 26 }, { from: [1620, 150], to: [-90, 120], n: 3, color: 1, period: 34, phase: 0.45 }],
    circling: [],
  },
  CloudPeak: {
    falls: [[1250, 398, 76, 28, 6], [1276, 398, 76, 24, 14], [1250, 603, 76, 28, 6], [1276, 603, 76, 24, 14], [784, 568, 108, 22, 8, 419]],
    mist: [[1262, 400, 34, 6], [1262, 606, 46, 8], [784, 574, 44, 12]],
    rainbows: [[1262, 660, 74]],
    streams: [[[[1262, 396], [1262, 530]], 18, 10, 2.4]],
    frogs: [[1140, 694]],
    butterflies: [[300, 300], [380, 270], [1110, 690], [200, 510], [620, 700]],
    flocks: [{ from: [-90, 130], to: [1600, 84], n: 5, color: 1, period: 28, phase: 0.2 }],
    circling: [{ x: 646, y: 70, r: 190, n: 4 }],
  },
};

/* ---- hình nhỏ: mỗi khung là các dòng ký tự ---- */
const BUTTERFLY = [['ww...ww', 'wlw.wlw', 'wwwkwww', '.wwkww.', '.ww.ww.'], ['.......', '.ww.ww.', '.wlklw.', '..wkw..', '..w.w..'], ['...w...', '..wlw..', '..wkw..', '...k...', '.......']];
const BIRD = [['....ww.......', '.....www.....', 'kk...wwwbb...', '.kbbbbbbbbky.', '...bbbbbbb...', '.............'], ['.............', '.............', 'kk.wwwwwbb...', '.kbwwwbbbbky.', '...bbbbbbb...', '.............'], ['.............', '.............', 'kk......bb...', '.kbbbbbbbbky.', '...bwwwbbb...', '....www......']];
const FROG = [['.ek..ke.', '.llllll.', 'gllllllg', 'ggbbbbgg', 'kg.kk.gk'], ['.ek..ke.', '.llllll.', 'glbbbblg', 'gbbbbbbg', 'kg.kk.gk']];
const WINGS = [['#f0a030', '#ffe38a'], ['#4fb4f0', '#eaf6ff'], ['#e86a92', '#ffd0dc']];
const BIRDS = [['#3466aa', '#5a94d4'], ['#dcd5c8', '#fdf9ec']];
const CYCLE = [0, 1, 2, 1];

function bake(scene, key, frames, colors) {
  if (scene.textures.exists(key)) return key;
  const w = frames[0][0].length, h = frames[0].length, tex = scene.textures.createCanvas(key, w * frames.length, h), g = tex.getContext();
  frames.forEach((rows, f) => {
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (colors[c]) { g.fillStyle = colors[c]; g.fillRect(f * w + x, y, 1, 1); } }));
    tex.add(f, 0, f * w, 0, w, h);
  });
  tex.refresh();
  return key;
}
function paint(scene, key, w, h, draw) {
  if (!scene.textures.exists(key)) {
    const tex = scene.textures.createCanvas(key, w, h);
    draw(tex.getContext());
    tex.refresh();
  }
  return key;
}
const oval = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };

/* ---- thác: khung hoạt ảnh dựng dần, mỗi lượt cập nhật vài khung để không khựng lúc vào map ---- */
const FPS = 12, COUNT = 24, COLS = 6;      // vòng lặp của hiệu ứng dài 2 giây
function waterfallTexture(scene, [, , height, width, seed], jobs) {
  const key = `wild_fall_${height}_${width}_${seed}`;
  if (scene.textures.exists(key)) return key;
  const [w, h] = waterfall.meta.size, [ox, oy] = waterfall.meta.origin;
  const tex = scene.textures.createCanvas(key, w * COLS, h * Math.ceil(COUNT / COLS)), g = tex.getContext();
  for (let f = 0; f < COUNT; f++) tex.add(f, 0, (f % COLS) * w, Math.floor(f / COLS) * h, w, h);
  const fx = createFx(waterfall, { palette: WATER, ledge: false, x: ox, y: oy, light: 0.25, height, width, seed });
  const frame = createFrame(w, h), pixels = g.createImageData(w, h);
  for (let i = 0; i < 60; i++) fx.update(1 / 30);                      // chạy trước cho dòng chảy đầy
  let f = 0;
  jobs.push(() => {
    for (let k = 0; k < 30 / FPS * 2; k++) fx.update(1 / 60);
    clearFrame(frame); fx.draw(frame); composite(frame, pixels.data);
    g.putImageData(pixels, (f % COLS) * w, Math.floor(f / COLS) * h);
    tex.refresh();
    return ++f < COUNT;
  });
  return key;
}

function along(pts, u) {
  const seg = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
  let d = u * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * d / seg[i], pts[i][1] + (pts[i + 1][1] - pts[i][1]) * d / seg[i]];
    d -= seg[i];
  }
  return pts[pts.length - 1];
}
// số giả ngẫu nhiên cố định theo chỉ số, để mỗi lần vào map trông như nhau
const rnd = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

export default function wildsFx(scene, ctx) {
  const map = MAPS[ctx.map], made = [], steps = [], jobs = [];
  const img = (x, y, key, frame, depth) => { const im = scene.add.image(x, y, key, frame).setDepth(depth); made.push(im); return im; };
  const [ox, oy] = waterfall.meta.origin, [fw, fh] = waterfall.meta.size;

  map.falls.forEach((f, i) => {
    const im = img(f[0], f[1], waterfallTexture(scene, f, jobs), 0, f[5] ?? BACK + 2).setOrigin(ox / fw, oy / fh);
    steps.push(t => im.setFrame((Math.floor(t * FPS) + i * 5) % COUNT));
  });

  const puff = paint(scene, 'wild_puff', 32, 20, g => { g.fillStyle = 'rgba(236,248,255,0.4)'; oval(g, 16, 10, 15, 9); });
  map.mist.forEach(([cx, cy, half, n], m) => {
    for (let i = 0; i < n; i++) {
      const im = img(cx, cy, puff, undefined, BACK + 4), u0 = rnd(i, m), dx = (rnd(i, m + 1) * 2 - 1) * half, size = 0.45 + rnd(i, m + 2) * 0.6, speed = 0.18 + rnd(i, m + 3) * 0.2;
      steps.push(t => {
        const u = (u0 + t * speed) % 1;
        im.setPosition(cx + dx * (1 + u * 0.5), cy - u * 30).setScale(size * (0.6 + u)).setAlpha(Math.sin(u * Math.PI) * 0.8);
      });
    }
  });

  map.rainbows.forEach(([x, y, r]) => {
    const key = paint(scene, `wild_bow_${r}`, r * 2, r, g => {
      g.lineWidth = 3;
      ['#e8685a', '#f0a050', '#f4dc6a', '#8ccc6a', '#64b4e0', '#9a86d0'].forEach((c, i) => {
        g.strokeStyle = c; g.beginPath(); g.arc(r, r, r - 2 - i * 3, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      });
    });
    img(x, y, key, undefined, BACK + 5).setOrigin(0.5, 1).setAlpha(0.28);
  });

  const streak = paint(scene, 'wild_streak', 1, 7, g => { g.fillStyle = '#c8f0ff'; g.fillRect(0, 0, 1, 7); });
  map.streams.forEach(([pts, half, n, period]) => {
    for (let i = 0; i < n; i++) {
      const im = img(0, 0, streak, undefined, BACK + 1), u0 = rnd(i, 7), off = (rnd(i, 8) * 2 - 1) * half;
      steps.push(t => {
        const u = (u0 + t / period) % 1, [x, y] = along(pts, u);
        im.setPosition(Math.round(x + off), Math.round(y)).setAlpha(Math.min(1, Math.min(u, 1 - u) * 6) * 0.8);
      });
    }
  });

  const frog = bake(scene, 'wild_frog', FROG, { k: '#173a18', g: '#3a8a2e', l: '#62b440', e: '#ffe38a', b: '#efe9a8' });
  map.frogs.forEach(([x, y]) => {
    const im = img(x, y, frog, 0, y).setOrigin(0.5, 1);
    steps.push(t => im.setFrame(Math.floor(t * 3) % 5 === 0 ? 1 : 0));
  });

  const wings = WINGS.map(([w, l], i) => bake(scene, `wild_butterfly_${i}`, BUTTERFLY, { k: '#2e1a28', w, l }));
  map.butterflies.forEach(([cx, cy], i) => {
    const im = img(cx, cy, wings[i % 3], 0, cy + 40);
    steps.push(t => im.setFrame(CYCLE[Math.floor(t * 14 + i) % 4])
      .setPosition(Math.round(cx + Math.sin(t * 0.8 + i * 2.1) * 34 + Math.sin(t * 2.4 + i) * 6), Math.round(cy + Math.sin(t * 1.6 + i * 1.3) * 20)));
  });

  const birds = BIRDS.map(([b, w], i) => bake(scene, `wild_bird_${i}`, BIRD, { k: '#2e1a28', b, w, y: '#f4b838' }));
  const bird = key => img(0, 0, key, 0, 8e5);
  map.flocks.forEach(f => {
    const dir = f.to[0] > f.from[0] ? 1 : -1;
    for (let i = 0; i < f.n; i++) {
      const im = bird(birds[f.color]).setFlipX(dir < 0), rank = Math.ceil(i / 2), side = i % 2 ? 9 : -9;
      steps.push(t => {
        const u = (t / f.period + (f.phase || 0)) % 1;
        im.setFrame(CYCLE[Math.floor(t * 10 + i) % 4])
          .setPosition(f.from[0] + (f.to[0] - f.from[0]) * u - rank * 20 * dir, f.from[1] + (f.to[1] - f.from[1]) * u + rank * side + Math.sin(t * 5 + i) * 2);
      });
    }
  });
  map.circling.forEach(c => {
    for (let i = 0; i < c.n; i++) {
      const im = bird(birds[0]);
      steps.push(t => {
        const a = t * 0.8 + i * Math.PI * 2 / c.n;
        im.setFrame(CYCLE[Math.floor(t * 10 + i) % 4]).setFlipX(Math.sin(a) > 0)
          .setPosition(c.x + Math.cos(a) * c.r, c.y + i * 14 + Math.sin(a) * 22);
      });
    }
  });

  let t = 0, next = 0;
  const tick = dt => { t += dt; for (const step of steps) step(t); };
  tick(0);
  return {
    update(dt) {
      // mỗi khung dựng tối đa 2 khung thác còn thiếu
      for (let k = 0; k < 2 && jobs.length; k++) {
        next %= jobs.length;
        if (jobs[next]()) next++; else jobs.splice(next, 1);
      }
      tick(dt);
    },
    destroy() { for (const im of made) im.destroy(); },
  };
}

(window.MAPFX ||= {}).wilds = wildsFx;
