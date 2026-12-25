// node assets/codixel_terrain_pixel/export.cjs -> rào, cổng, mảng nền đất, sheet vũng nước cho game
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const F = require('./fences.cjs')(P), Q = require('./puddles.cjs')(P), G = require('./soils.cjs')(P);
const IMG = path.join(__dirname, '../images/props'), pngs = [];
require('fs').mkdirSync(path.join(IMG, 'puddles'), { recursive: true });
require('fs').mkdirSync(path.join(IMG, 'ground'), { recursive: true });
const save = (buf, rel) => { const f = path.join(IMG, rel + '.png'); P.save(buf, f); pngs.push(f); };
for (const [type, name] of [['go', 'fence'], ['trang', 'picket'], ['da', 'stone'], ['tre', 'bamboo']]) {
  for (let mask = 0; mask < 16; mask++) save(F.draw(type, mask), `fences/ff_at_${name}_${mask}`);
}
save(F.draw('go', 5), 'fences/ff_at_fence_5_r');
save(F.draw('go', 'gate'), 'fences/ff_fence_gate');
save(F.draw('trang', 'gate'), 'fences/ff_picket_gate');
for (const t of G.types) for (let mask = 0; mask < 16; mask++) save(G.cell(t, mask), `ground/nen_${t}_${mask}`);
const V = require('./plants.cjs')(P);
require('fs').mkdirSync(path.join(IMG, 'plants'), { recursive: true });
for (const s of V.seasons) { for (let i = 0; i < 4; i++) save(V.tree(s, i), `plants/cx_tree_${s}_${i}`); for (let i = 0; i < 2; i++) save(V.bush(s, i), `plants/cx_bush_${s}_${i}`); }
// cây trong cửa hàng (một mùa); anh đào lấy bản xuân, phong lấy bản thu
const TREES = require('../codixel_oak/trees.cjs');
for (const [id, season, name] of [['oak', 'summer', 'tree_oak'], ['sakura', 'spring', 'tree_sakura'], ['maple', 'autumn', 'tree_maple'], ['birch', 'summer', 'tree_birch'],
  ['willow', 'summer', 'tree_willow'], ['orange', 'summer', 'tree_orange'], ['cypress', 'summer', 'tree_cypress'], ['pineSmall', 'summer', 'prop_pine_tree']]) save(TREES[id].sprite(P, season), `trees/${name}`);
for (const k of ['post', 'double', 'red', 'torch']) save(V.lamp(k), `plants/cx_lamp_${k}`);
save(V.cave(), 'plants/cx_cave');
Q.SIZES.forEach((_, i) => save(P.pack(Q.frames(i, 3 + i * 4), { cols: Q.N }), `puddles/puddle_${i}`));
require('child_process').execFileSync('python3', [path.join(__dirname, '../../scripts/to_webp.py'), ...pngs]);
console.log('xuất', pngs.length, 'ảnh');
