// Gộp lõi codixel + scene.cjs + giao diện thành một file beach.html duy nhất.
// Chạy: node assets/codixel_beach/build.cjs
const fs = require("fs");
const path = require("path");
const os = require("os");
const core = path.join(os.homedir(), ".claude/skills/codixel/core");
const at = (f) => path.join(__dirname, f);
const inline = (file) => fs.readFileSync(file, "utf8").replace(/<\/script/gi, "<\\/script");
const page = fs.readFileSync(at("viewer.html"), "utf8")
  .replace("/*__CORE__*/", () => "/* codixel core\n" + fs.readFileSync(path.join(core, "../LICENSE"), "utf8") + "*/\n" + inline(path.join(core, "pixel.js")))
  .replace("/*__SCENE__*/", () => inline(at("scene.cjs")));
fs.writeFileSync(at("beach.html"), page);
console.log("beach.html", (page.length / 1024).toFixed(0) + " KB");
