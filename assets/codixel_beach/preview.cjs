// Xem trước: node assets/codixel_beach/preview.cjs [--gif]
const path = require("path");
const os = require("os");
const P = require(path.join(os.homedir(), ".claude/skills/codixel/core/pixel.js"));
const createBeach = require("./scene.cjs");

const beach = createBeach(P);
const at = (f) => path.join(__dirname, f);

P.save(beach.frame(0).scaled(3), at("preview.png"));
if (process.argv.includes("--gif")) {
  const frames = [];
  for (let t = 0; t < beach.T; t++) frames.push(beach.frame(t));
  require("fs").writeFileSync(at("preview.gif"), P.gif(frames, { delay: 1000 / beach.FPS, scale: 2 }));
}
