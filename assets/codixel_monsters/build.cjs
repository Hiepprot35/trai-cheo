// node build.cjs -> monsters.html (một file, mở thẳng) + preview.gif (idle, walk) + attack.gif
const fs = require("fs");
const lib = process.env.HOME + "/.claude/skills/codixel/core/pixel.js";
const P = require(lib);
const M = require("./attack.cjs");

const read = (f) => fs.readFileSync(f, "utf8");
const html = read(__dirname + "/template.html")
  .replace("/*__PIXEL__*/", () => read(lib))
  .replace("/*__MONSTERS__*/", () => read(__dirname + "/monsters.cjs"))
  .replace("/*__ATTACK__*/", () => read(__dirname + "/attack.cjs"));
fs.writeFileSync(__dirname + "/monsters.html", html);

const set = M.LIST.map((m) => ({ idle: M.frames(m, "idle").bufs, walk: M.frames(m, "walk").bufs }));
const frames = [], delay = [];
for (const [anim, loops] of [["idle", 2], ["walk", 3]])
  for (let k = 0; k < loops * 8; k++) {
    const s = M.background("cave");
    M.LIST.forEach((m, i) => M.place(s, m, i, set[i][anim][k % 8]));
    frames.push(s);
    delay.push(anim === "idle" ? M.frames(M.LIST[0], "idle").ms[k % 8] : 120);
  }
fs.writeFileSync(__dirname + "/preview.gif", P.gif(frames, { delay, scale: 5 }));
// đòn đánh: cắt một vòng lặp tại đúng các mốc đổi khung để giữ nguyên nhịp
const { PERIOD, ATK, frameAt, place: placeAtk, stageBg, frames: atkFrames } = M.attack;
const atk = M.LIST.map((m) => atkFrames(m).bufs);
const marks = new Set([0, PERIOD]);
M.LIST.forEach((m, i) => {
  let t = i * 330;
  for (const ms of [0, ...ATK[m.id].ms]) marks.add((t += ms) % PERIOD);
});
const times = [...marks].sort((a, b) => a - b);
const shots = [], waits = [];
for (let k = 0; k + 1 < times.length; k++) {
  const s = stageBg("cave");
  M.LIST.forEach((m, i) => {
    const f = frameAt(i, times[k]);
    placeAtk(s, i, atk[i][f], f);
  });
  shots.push(s);
  waits.push(Math.max(20, times[k + 1] - times[k]));
}
fs.writeFileSync(__dirname + "/attack.gif", P.gif(shots, { delay: waits, scale: 4 }));
console.log("ok", html.length, "attack.gif frames", shots.length);
