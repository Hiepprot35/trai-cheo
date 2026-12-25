// node preview.cjs  -> cafe.html, preview.png, frames.png, preview.gif
// Đổi model: sửa cast.json (hoặc export lại ảnh NPC) rồi chạy lại.
const P = require("./pixel.js"), Cafe = require("./cafe.js"), Sim = require("./sim.js"), fs = require("fs"), path = require("path"), os = require("os");
const { execFileSync } = require("child_process");
const out = (n) => path.join(__dirname, n);
const cast = JSON.parse(fs.readFileSync(out("cast.json"), "utf8"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cafe-"));
const sprites = {};
function load(dir, name, scale) {
  let file = out(path.join(dir, name + ".png"));
  if (!fs.existsSync(file)) { // pixel.js chỉ đọc PNG; đổi webp bằng sips (macOS)
    file = path.join(tmp, name + ".png");
    execFileSync("sips", ["-s", "format", "png", out(path.join(dir, name + ".webp")), "--out", file], { stdio: "ignore" });
  }
  let b = P.load(file);
  if (scale) { b = P.trim(b); b = P.resize(b, Math.round(b.w * scale), Math.round(b.h * scale), { mode: true }); }
  sprites[name] = b;
}
for (const n of new Set([cast.waiter, ...cast.guests])) load(cast.npcDir, n);
for (const d of cast.dogs) load(cast.dogDir, d.name, d.scale || 1);
load(cast.ownerDir, "hero");
sprites.owner = sprites.hero; delete sprites.hero;
cast.ownerInfo = JSON.parse(fs.readFileSync(out(path.join(cast.ownerDir, "hero.json")), "utf8"));
fs.rmSync(tmp, { recursive: true, force: true });
const house = require("./cafe_house.cjs").bake();   // tòa quán, cùng bộ sinh với nhà trong game
sprites.house = house.sheet;
cast.houseInfo = house.info;

// quay 20 giây: máy đóng vai chủ quán, mỗi khi rảnh thì bấm khách chờ lâu nhất
const sim = Sim.create({ seed: 5, guests: cast.guests, waiter: cast.waiter, game: true });
const play = require("./bot.cjs");
for (let i = 0; i < 1500; i++) { sim.step(); play(sim); }
const frames = Array.from({ length: 200 }, () => { sim.step(); play(sim); return Cafe.draw(new P.Buf(Cafe.W, Cafe.H), sim, sprites, cast); });
P.save(P.sheet([{ buf: frames[60], label: "3X", scale: 3 }]), out("preview.png"));
P.save(P.sheet([0, 30, 60, 90, 150, 199].map((f) => ({ buf: frames[f], label: "F" + f })), { cols: 2, scale: 2 }), out("frames.png"));
fs.writeFileSync(out("preview.gif"), P.gif(frames, { delay: Cafe.DELAY, scale: 2 }));

// bản một file: nhúng JS và model vào HTML, mở đâu cũng chạy
const data = Object.fromEntries(Object.entries(sprites).map(([n, b]) => [n, "data:image/png;base64," + Buffer.from(P.png(b)).toString("base64")]));
const html = fs.readFileSync(out("template.html"), "utf8")
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => "<script>\n" + fs.readFileSync(out(f), "utf8") + "\n</script>")
  .replace("<!--DATA-->", () => "<script>const SPRITES = " + JSON.stringify(data) + ", CAST = " + JSON.stringify(cast) + ";</script>");
fs.writeFileSync(out("cafe.html"), html);
console.log(Object.entries(sprites).map(([n, b]) => n + " " + b.w + "x" + b.h).join(", "));
