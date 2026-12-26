// node assets/codixel_terrain_rebuild/export.cjs  -> nền 4 mùa, sheet thác và src/maps/farm/terrainData.js cho game
const fs = require('fs'), path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const K = require('../codixel_log_houses/parts.cjs');
const M = require('./layout.cjs');
const { render, T, SEASONS } = require('../codixel_terrain_pixel/render.cjs')(P, K);
const F = require('./falls.cjs')(P, K);
const ROOT = path.join(__dirname, '../..'), IMG = path.join(ROOT, 'assets/images');

const m = M.build(), { path: trail, lines } = M.trails(m), trees = M.treeSockets(m, trail);
const falls = m.waterfalls.map(w => ({ ...w, ...F.place(w, T) }));
let coast;
const pngs = [];
const save = (buf, file) => { P.save(buf, file); pngs.push(file); };
for (const season of Object.keys(SEASONS)) {
  const ground = render(m, { lines, season });
  coast = ground.coast;
  save(ground, path.join(IMG, 'tilesets', `hill_ground_${season}.png`));
  for (const w of falls) save(P.pack(F.frames(w.len, SEASONS[season].water), { cols: F.N }), path.join(IMG, 'props/waterfall', `${w.id}_${season}.png`));
}

require('child_process').execFileSync('python3', [path.join(ROOT, 'scripts/to_webp.py'), ...pngs]);

const bits = g => g.map(r => r.map(v => (v ? '1' : '0')).join(''));
const data = {
  tile: T, cols: m.W, rows: m.H, coastCol: m.COAST, railRow: m.RAIL_ROW,
  walk: bits(m.walk), trail: bits(trail), ground: bits(m.type.map(r => r.map(t => t === 'ground'))),
  houses: m.sockets.map(s => ({ sprite: s.sprite, x: s.anchor.x, y: s.anchor.y, w: s.body.w, h: s.body.h })),
  ramps: m.ramps.map(r => ({ id: r.id, x: (r.x + 1) * T + 8, top: r.y * T, bottom: (r.y + r.h) * T })),
  pools: m.pooldefs.map(p => ({ cx: Math.round(p.cx * T), cy: Math.round(p.cy * T), rx: Math.round(p.rx * T), ry: Math.round(p.ry * T), ...(p.tidy ? { tidy: true } : {}) })),
  channels: m.channels.map(c => ({ x0: c.x0 * T, x1: (c.x1 + 1) * T, y0: c.y0 * T, y1: (c.y1 + 1) * T })),
  // sông theo dải 8px (cho isWater), cầu để vẽ lan can trước
  river: Array.from({ length: (m.H * T) / 8 }, (_, i) => { const x = M.riverX(i * 8 + 4); return x == null ? 0 : [Math.round(x - m.riverHalf), Math.round(x + m.riverHalf)]; }),
  bridges: m.bridges.map(b => ({ x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 })),
  cave: m.cave,
  falls: falls.map(w => ({ id: w.id, x: w.x, y: w.y, w: F.W, h: w.len + F.H_PAD, frames: F.N })),
  trees: trees.map(t => [t.x, t.y, t.idx]),
  coast,
};
fs.writeFileSync(path.join(ROOT, 'src/maps/farm/terrainData.js'), '// Sinh bởi assets/codixel_terrain_rebuild/export.cjs, đừng sửa tay.\nexport const TERRAIN = ' + JSON.stringify(data) + ';\n');
console.log('nhà', data.houses.length, '| cây', data.trees.length, '| dốc', data.ramps.length);
