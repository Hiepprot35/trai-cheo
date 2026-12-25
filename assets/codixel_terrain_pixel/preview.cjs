// node assets/codixel_terrain_pixel/preview.cjs -> preview.png + preview.gif (chỉ xem thử, chưa đụng game)
const path = require('path'), os = require('os'), fs = require('fs');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const K = require('../codixel_log_houses/parts.cjs'), M = require('../codixel_terrain_rebuild/layout.cjs');
const { render } = require('./render.cjs')(P, K);
const F = require('./fences.cjs')(P), Q = require('./puddles.cjs')(P), G = require('./soils.cjs')(P);

const m = M.build(), { lines } = M.trails(m), map = render(m, { lines });
const X0 = 600, Y0 = 640, W = 480, H = 320;
const scene = P.crop(map, X0, Y0, W, H);
const line = (x0, y0, x1, y1) => { const out = []; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) out.push([x, y]); return out; };
const pen = (w, h, gap) => [...line(0, 0, w, 0), ...line(0, h, w, h).filter(([x]) => x !== gap), ...line(0, 1, 0, h - 1), ...line(w, 1, w, h - 1)];
const GRASS = ['#2f7430', '#a4d834'];
G.patch(scene, 'cay', 134, 84, 120, 56, GRASS);
F.place(scene, 'go', pen(8, 4, 4), 128, 68);
G.patch(scene, 'rom', 300, 92, 72, 40, GRASS);
F.place(scene, 'trang', pen(5, 3, 2), 288, 76);
G.patch(scene, 'nut', 386, 76, 78, 52, GRASS);
G.patch(scene, 'am', 372, 274, 90, 44, GRASS);
F.place(scene, 'da', line(0, 0, 5, 0), 352, 156);
const PUD = [[1, 3, 24, 100], [0, 5, 172, 156], [2, 8, 376, 2], [0, 11, 396, 278]];
const puds = PUD.map(([s, seed, x, y]) => ({ f: Q.frames(s, seed), x, y }));
const frames = Array.from({ length: Q.N }, (_, t) => {
  const b = P.crop(scene, 0, 0, W, H);
  for (const p of puds) b.sprite(p.f[t], p.x, p.y);
  return b;
});
fs.writeFileSync(path.join(__dirname, 'preview.gif'), P.gif(frames, { delay: 110, scale: 2 }));

const card = type => {
  const b = new P.Buf(112, 72);
  for (let i = 0; i < 112 * 72; i++) b.px[i] = map.px[(700 + ((i / 112) | 0)) * map.w + 900 + (i % 112)];
  F.place(b, type, pen(4, 2, 2), 16, 14);
  return b;
};
const NAMES = { go: 'GO', trang: 'TRANG', da: 'DA', tre: 'TRE' };
const ref = P.load(process.argv[2]);
const cliffs = P.sheet([{ buf: P.crop(ref, 290, 290, 260, 110), label: 'ANH MAU', scale: 3 }, { buf: P.crop(map, 620, 832, 260, 110), label: 'BAN MOI', scale: 3 }], { cols: 2 });
const top = P.sheet([{ buf: frames[1], label: 'CANH', scale: 3 }], { cols: 1 });
const soils = P.sheet(G.types.map(t => { const b = new P.Buf(96, 96), k = G.tile(t); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) b.sprite(k, i * 48, j * 48); return { buf: b, label: 'NEN ' + G.NAMES[t], scale: 4 }; }), { cols: 3 });
const water = P.sheet([0, 3, 6, 9].map(t => ({ buf: puds[0].f[t], label: 'VUNG ' + t, scale: 4 })), { cols: 4 });
P.save(P.sheet([top, cliffs, soils, water], { cols: 1 }), path.join(__dirname, 'preview.png'));
