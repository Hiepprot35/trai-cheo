// node preview.cjs -> preview.png (5 quái trên 3 nền) + frames.png (mọi khung Idle/Walk)
const P = require(process.env.HOME + "/.claude/skills/codixel/core/pixel.js");
const M = require("./monsters.cjs");

const rows = Object.keys(M.BG).map((bg) => {
  const s = M.background(bg);
  M.LIST.forEach((m, i) => M.place(s, m, i, m.draw("idle", 0)));
  return { buf: s, label: bg.toUpperCase(), scale: 6 };
});
rows.push({ buf: rows[0].buf, label: "1X", scale: 1 });
P.save(P.sheet(rows, { cols: 1 }), __dirname + "/preview.png");

const items = [];
for (const m of M.LIST)
  for (const anim of ["idle", "walk"])
    M.frames(m, anim).bufs.forEach((s, f) => {
      const b = new P.Buf(32, 40);
      b.clear([40, 38, 62]);
      M.over(b, s, 0, 40 - m.h);
      items.push({ buf: b, label: (m.id + " " + anim + " " + f).toUpperCase(), scale: 4 });
    });
P.save(P.sheet(items, { cols: 8 }), __dirname + "/frames.png");
console.log("ok");
