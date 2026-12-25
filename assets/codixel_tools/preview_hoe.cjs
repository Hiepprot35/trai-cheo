// node preview_hoe.cjs -> preview_hoe.png: cuốc cũ, cuốc mới, rìu (để so dáng); dưới là đúng cỡ trên thanh, phóng 2 lần
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const { TOOLS } = require('./tools.cjs');
const items = [['CU', P.load(path.join(__dirname, 'export', 'tool_hoe.png'))], ['MOI', TOOLS.hoe], ['RIU', TOOLS.axe]];
const big = P.sheet(items.map(([label, buf]) => ({ label, buf })), { cols: 3, scale: 8 });
const rgb = h => P.col([1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const bar = new P.Buf(items.length * 52 + 8, 62); bar.clear([160, 108, 66]);
items.forEach(([, buf], i) => {
  const x = 6 + i * 52;
  bar.rect(x, 5, 48, 52, rgb('#4a2a12')); bar.rect(x + 2, 7, 44, 48, rgb('#f0c58c'));
  buf.px.forEach((v, k) => { if (v >>> 24) bar.pset(x + 12 + (k % 24), 16 + ((k / 24) | 0), v); });
});
const small = bar.scaled(2), out = new P.Buf(Math.max(big.w, small.w), big.h + small.h + 12);
out.clear([22, 22, 28]);
for (const [b, dy] of [[big, 0], [small, big.h + 12]]) b.px.forEach((v, k) => { if (v >>> 24) out.pset(k % b.w, dy + ((k / b.w) | 0), v); });
P.save(out, path.join(__dirname, 'preview_hoe.png'));
