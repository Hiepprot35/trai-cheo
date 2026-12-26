// node map_preview.cjs -> map_floor1..3.png (toàn tầng 1152x720) + map_preview.png (3 tầng trên một ảnh)
const P = require(process.env.HOME + "/.claude/skills/codixel/core/pixel.js");
const L = require("./map.cjs");
const sheet = P.load(__dirname + "/../codixel_villagers/export/hero.png");
const all = [];
for (let id = 0; id < L.COUNT; id++) {
  const full = new P.Buf(L.W, L.H), d = L.build(id);
  L.render(id, full, 0, 0, 1000, { ...d.spawn, moving: false }, sheet);
  P.save(full, __dirname + "/map_floor" + (id + 1) + ".png");
  all.push({ buf: full, label: "TANG " + (id + 1), scale: 1 });
}
P.save(P.sheet(all, { cols: 1 }), __dirname + "/map_preview.png");
console.log("ok");
