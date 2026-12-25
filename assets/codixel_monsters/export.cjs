// node export.cjs -> export/: mỗi quái một sheet (hàng idle, walk, attack), bóng, viên lửa, manifest.json
const fs = require("fs");
const P = require(process.env.HOME + "/.claude/skills/codixel/core/pixel.js");
const M = require("./attack.cjs");
const { ATK, render, BOLT, FIRE, hex } = M.attack;
const out = __dirname + "/export";
fs.mkdirSync(out, { recursive: true });

const ROWS = ["idle", "walk", "attack"];
const MARGIN = 24; // nới khung khi dựng để hiệu ứng không bị cắt, sau đó cắt sát lại
// bước chân của Walk (px mỗi bên, phần chu kỳ chân chạm đất) -> tốc độ đi để chân không trượt
const STRIDE = { skeleton: [4, 0.6], ghoul: [3, 0.6], shaman: [3, 0.6], hound: [2.5, 0.7], ronin: [5, 0.6] };

// điểm ảnh của một khung, toạ độ tính từ điểm chân (x = 16 trong khung gốc, y = mép dưới thân)
const dots = (buf, ax, ay) => {
  const list = [];
  for (let y = 0; y < buf.h; y++)
    for (let x = 0; x < buf.w; x++) if (buf.px[y * buf.w + x] >>> 24) list.push([x - ax, y - ay, buf.px[y * buf.w + x]]);
  return list;
};
// ô đều nhau, điểm chân nằm giữa ô theo chiều ngang: lật ngang không bị lệch chân
function box(frames) {
  let half = 1, up = 1, down = 0;
  for (const f of frames)
    for (const [x, y] of f) (half = Math.max(half, -x, x + 1)), (up = Math.max(up, -y)), (down = Math.max(down, y + 1));
  return { cell: [half * 2, up + down], anchor: [half, up] };
}
function sheet(rows, { cell: [cw, ch], anchor: [ax, ay] }, cols) {
  const b = new P.Buf(cw * cols, ch * rows.length);
  rows.forEach((frames, r) =>
    frames.forEach((f, c) => {
      for (const [x, y, px] of f) b.px[(r * ch + ay + y) * b.w + c * cw + ax + x] = px;
    }),
  );
  return b;
}

const manifest = {
  facing: "right",
  notes: [
    "Frame index = row * cols + column. ms is the full time of each frame.",
    "anchor = the ground point between the feet; it is centered horizontally, so flipX needs no offset.",
    "attack.move[i] = [dx, dy] from where the attack started, facing right (negate dx when flipped). The last frame is back at 0.",
    "shadow: draw under the monster at anchor + offset; follow move dx only, never dy.",
    "shot.from = spawn point of the bolt anchor relative to the monster anchor, facing right.",
  ],
  monsters: {},
};
const preview = [];

for (const m of M.LIST) {
  const A = ATK[m.id], [padL, , padT] = A.pad;
  const idle = M.frames(m, "idle"), walk = M.frames(m, "walk");
  const rows = [
    idle.bufs.map((b) => dots(b, 16, m.h)),
    walk.bufs.map((b) => dots(b, 16, m.h)),
    A.pose.map((_, f) => dots(render(m, f, { inPlace: true, noShot: true, margin: MARGIN }), padL + MARGIN + 16, padT + MARGIN + m.h)),
  ];
  const shape = box(rows.flat());
  const cols = Math.max(...rows.map((r) => r.length));
  const file = `mon_${m.id}_sheet.png`;
  const img = sheet(rows, shape, cols);
  P.save(img, `${out}/${file}`);
  preview.push({ buf: img, label: `${m.id} ${shape.cell[0]}x${shape.cell[1]}`.toUpperCase(), scale: 2 });

  // bóng tiếp đất theo chuẩn đồ vật của game (alpha 80)
  const rx = m.shadow[1];
  const shade = new P.Buf(rx * 2, 4);
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < rx * 2; x++)
      if (((x + 0.5 - rx) / rx) ** 2 + ((y + 0.5 - 2) / 2.2) ** 2 <= 1) shade.px[y * shade.w + x] = ((80 << 24) | (80 << 16) | (40 << 8) | 30) >>> 0;
  P.save(shade, `${out}/mon_${m.id}_shadow.png`);

  const [stride, stance] = STRIDE[m.id];
  const cycle = walk.ms.reduce((a, b) => a + b) / 1000;
  manifest.monsters[m.id] = {
    name: m.name,
    sheet: file,
    cell: shape.cell,
    cols,
    anchor: shape.anchor,
    shadow: { file: `mon_${m.id}_shadow.png`, offset: [0, -1] },
    rows: {
      idle: { row: 0, count: idle.bufs.length, ms: idle.ms, loop: true },
      walk: { row: 1, count: walk.bufs.length, ms: walk.ms, loop: true, speed: Math.round((2 * stride) / (stance * cycle)) },
      attack: {
        row: 2,
        count: A.pose.length,
        ms: A.ms,
        loop: false,
        hit: A.hit,
        move: A.pose.map((_, f) => [A.dx?.[f] || 0, A.dy?.[f] || 0]),
      },
    },
  };
}

// ---------- viên lửa ma: 2 khung bay + 2 khung tan, gốc ở giữa đầu viên lửa ----------
const rgba = (col, a) => {
  const [r, g, b] = hex(col);
  return (((Math.round(a * 255) << 24) | (b << 16) | (g << 8) | r) >>> 0);
};
const head = (rows, a = 1) =>
  rows.flatMap((row, j) => [...row].flatMap((ch, i) => (ch === "." ? [] : [[i - 8, j - 3, rgba(FIRE[ch], a)]])));
const tail = Array.from({ length: 9 }, (_, i) => [-17 + i, 0, rgba("#56279a", 0.6 * (0.35 + (0.65 * i) / 8))]);
const sparks = [[-3, -2, "E"], [0, 1, "+"], [-5, 2, "e"], [2, -3, "="]].map(([x, y, c]) => [x, y, rgba(FIRE[c], 0.7)]);
const bolt = [head(BOLT[0]), head(BOLT[1]), [...tail, ...head(BOLT[1], 0.75)], sparks];
const boltShape = box(bolt);
const boltImg = sheet([bolt], boltShape, bolt.length);
P.save(boltImg, `${out}/mon_bolt_sheet.png`);
preview.push({ buf: boltImg, label: `BOLT ${boltShape.cell[0]}x${boltShape.cell[1]}`, scale: 4 });

// gốc viên lửa lúc rời trượng, đúng chỗ bản duyệt: đầu viên ở (39, 9) trong khung gốc
const shaman = M.LIST.find((m) => m.id === "shaman");
manifest.monsters.shaman.shot = { frame: ATK.shaman.hit[0], from: [39 - 16, 9 - shaman.h] };
manifest.shot = {
  sheet: "mon_bolt_sheet.png",
  cell: boltShape.cell,
  cols: bolt.length,
  anchor: boltShape.anchor,
  fly: { frames: [0, 1], ms: 90, loop: true },
  vanish: { frames: [2, 3], ms: 100, loop: false },
  speed: 70,
};

fs.writeFileSync(`${out}/manifest.json`, JSON.stringify(manifest, null, 1) + "\n");
P.save(P.sheet(preview, { cols: 1 }), __dirname + "/export_preview.png");
for (const [id, v] of Object.entries(manifest.monsters)) console.log(id.padEnd(9), "cell", v.cell.join("x"), "anchor", v.anchor.join(","), "cols", v.cols, "walk speed", v.rows.walk.speed);
console.log("bolt cell", boltShape.cell.join("x"), "anchor", boltShape.anchor.join(","));
