// node map_export.cjs -> game/: ảnh mnl_* và mnl_map.json cho 3 tầng trong game (src/maps/streets/adventure.js đọc)
const fs = require("fs");
const P = require(process.env.HOME + "/.claude/skills/codixel/core/pixel.js");
const L = require("./map.cjs");
const out = __dirname + "/game/";
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);

const keys = new Map(); // ảnh giống hệt nhau chỉ lưu một lần
const keyOf = (img) => {
  const sig = img.w + "x" + img.h + ":" + Buffer.from(img.px.buffer).toString("base64");
  if (!keys.has(sig)) {
    const key = "mnl_p" + keys.size;
    P.save(img, out + key + ".png");
    keys.set(sig, key);
  }
  return keys.get(sig);
};

// vùng ngoài sàn hầm mộ -> các hình chữ nhật chắn (lưới 16px)
function voidRects() {
  const T = 16, cols = L.W / T, rows = L.H / T, used = new Uint8Array(cols * rows), rects = [];
  const wall = (c, r) => !L.ROOMS.some(([x, y, w, h]) => c >= x && c < x + w && r >= y && r < y + h) && !used[r * cols + c];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (!wall(c, r)) continue;
      let w = 1, h = 1;
      while (c + w < cols && wall(c + w, r)) w++;
      grow: while (r + h < rows) {
        for (let i = 0; i < w; i++) if (!wall(c + i, r + h)) break grow;
        h++;
      }
      for (let j = 0; j < h; j++) used.fill(1, (r + j) * cols + c, (r + j) * cols + c + w);
      rects.push([c * T, r * T, w * T, h * T]);
    }
  return rects;
}

const NAMES = [
  { key: "Graveyard", title: "Nghĩa địa hoang", bg: "#101a1f", indoor: false },
  { key: "Crypt", title: "Hầm mộ", bg: "#0a0912", indoor: true },
  { key: "AshRuins", title: "Phế tích đất tro", bg: "#332e3b", indoor: false },
];
const floors = NAMES.map((n, id) => {
  const d = L.build(id), ground = "mnl_ground" + (id + 1);
  P.save(d.ground, out + ground + ".png");
  return {
    ...n, ground, spawn: d.spawn, foes: d.foes,
    objects: d.props.filter((p) => p.img.w > 1).map((p) => [keyOf(p.img), p.x + (p.img.w >> 1), p.z]),
    solids: [...d.hits, ...(n.indoor ? voidRects() : [])],
    torches: d.torches,
    exits: d.exits.map((e) => ({ rect: e.rect, to: NAMES[e.to].key, at: e.at, label: e.label })),
  };
});

// lửa ma: dựng lại kênh alpha bằng cách vẽ trên nền đen rồi nền trắng
const N = 8, S = 48, sheet = new P.Buf(N * S, S);
for (let f = 0; f < N; f++) {
  const on = (bg) => {
    const b = new P.Buf(S, S);
    b.px.fill(bg);
    L.flame(b, S / 2, S / 2, f * 110 + 5, 0);
    return b.px;
  };
  const black = on(0xff000000), white = on(0xffffffff);
  for (let i = 0; i < S * S; i++) {
    const a = 255 - ((white[i] & 255) - (black[i] & 255));
    if (a <= 0) continue;
    const c = (s) => Math.min(255, Math.round((((black[i] >> s) & 255) * 255) / a));
    sheet.px[((i / S) | 0) * N * S + f * S + (i % S)] = ((a << 24) | (c(16) << 16) | (c(8) << 8) | c(0)) >>> 0;
  }
}
P.save(sheet, out + "mnl_flame.png");

fs.writeFileSync(out + "mnl_map.json", JSON.stringify({ size: [L.W, L.H], flame: { key: "mnl_flame", cell: S, frames: N, fps: 9 }, floors }));
console.log("ok", keys.size, "props,", fs.readdirSync(out).length, "files,", fs.readdirSync(out).reduce((s, f) => s + fs.statSync(out + f).size, 0) >> 10, "KB");
