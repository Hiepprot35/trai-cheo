// node preview.cjs [id...] -> preview.png: mỗi hàng một loài, 4 mùa
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const Trees = require('./trees.cjs');
const ids = process.argv.slice(2);
const list = Trees.list.filter(t => (ids.length ? ids.includes(t.id) : !t.id.startsWith('oak')));
const SEASONS = [['spring', 'XUAN'], ['summer', 'HA'], ['autumn', 'THU'], ['winter', 'DONG']];
const ASCII = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toUpperCase();
const cell = (t, season) => { const c = new P.Buf(64, 80), f = t.frame(P, 0, { season, bg: 'season', leaves: false }); c.clear(f.get(0, 0)); P.wrapBlit ? null : null; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) c.pset(x + (64 - f.w) / 2, y + 80 - f.h, f.get(x, y)); return c; };
P.save(P.sheet(list.flatMap(t => SEASONS.map(([s, label]) => ({ buf: cell(t, s), label: ASCII(t.name) + ' ' + label, scale: 3 }))), { cols: ids.length ? 4 : 8 }), path.join(__dirname, 'preview.png'));
