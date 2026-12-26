// node map_build.cjs -> map.html (một file, mở thẳng trên trình duyệt)
const fs = require("fs");
const read = (f) => fs.readFileSync(f, "utf8");
const html = read(__dirname + "/map_template.html")
  .replace("__HERO__", () => "data:image/png;base64," + fs.readFileSync(__dirname + "/../codixel_villagers/export/hero.png").toString("base64"))
  .replace("/*__PIXEL__*/", () => read(process.env.HOME + "/.claude/skills/codixel/core/pixel.js"))
  .replace("/*__MONSTERS__*/", () => read(__dirname + "/monsters.cjs"))
  .replace("/*__MAP__*/", () => read(__dirname + "/map.cjs"));
fs.writeFileSync(__dirname + "/map.html", html);
console.log("ok", html.length);
