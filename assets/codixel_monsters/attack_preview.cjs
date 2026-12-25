// node attack_preview.cjs -> attack_frames.png (mọi khung đòn đánh, HIT = khung gây sát thương)
const P = require(process.env.HOME + "/.claude/skills/codixel/core/pixel.js");
const M = require("./attack.cjs");
const only = process.argv[2];

const list = M.LIST.filter((m) => !only || m.id === only);
const cols = only ? 4 : 11, items = [];
for (const m of list) {
  const set = M.attack.frames(m);
  set.bufs.forEach((s, f) => {
    const b = new P.Buf(s.w, s.h);
    b.clear([40, 38, 62]);
    M.over(b, s, 0, 0);
    items.push({ buf: b, label: (m.id + " " + f + (M.attack.ATK[m.id].hit.includes(f) ? " HIT" : "")).toUpperCase(), scale: only ? 6 : 3 });
  });
  if (!only) for (let k = set.bufs.length; k < cols; k++) items.push({ buf: new P.Buf(1, 1), label: " ", scale: 1 });
}
P.save(P.sheet(items, { cols }), (process.env.OUT || __dirname) + (only ? `/attack_${only}.png` : "/attack_frames.png"));
console.log("ok");
