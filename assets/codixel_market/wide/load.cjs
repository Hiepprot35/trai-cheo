// Dựng cảnh bản rộng trong Node (dùng chung cho preview.cjs và export.cjs)
const path = require('path'), os = require('os'), fs = require('fs'), vm = require('vm');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
// canvas tối giản đủ cho bộ vẽ đất của game
globalThis.document = { createElement: () => {
  const cv = { width: 0, height: 0 };
  let data = null, fill = [0, 0, 0];
  const buf = () => data || (data = new Uint8ClampedArray(cv.width * cv.height * 4));
  const ctx = {
    beginPath() {},
    ellipse(cx, cy, rx, ry) { this.e = [cx, cy, rx, ry]; },
    fill() { const [cx, cy, rx, ry] = this.e; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) this.fillRect(x, y, 1, 1); },
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: img => buf().set(img.data),
    getImageData: () => ({ data: buf() }),
    set fillStyle(v) { if (v[0] !== '#') throw new Error('fillStyle ' + v); fill = [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)); },
    fillRect: (x, y, w, h) => { for (let j = y | 0; j < (y | 0) + h; j++) for (let i = x | 0; i < (x | 0) + w; i++) if (i >= 0 && j >= 0 && i < cv.width && j < cv.height) buf().set([...fill, 255], (j * cv.width + i) * 4); },
  };
  cv.getContext = () => ctx;
  return cv;
} };
const FX = vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'cache/fxlib.js'), 'utf8') + '\nFXLIB');
const dir = path.join(__dirname, 'cache/img');
const img = Object.fromEntries(fs.readdirSync(dir).map(f => [f.slice(0, -4), P.load(path.join(dir, f))]));
const mods = Object.fromEntries(['kit', 'ground', 'stalls', 'props', 'npcs', 'scene'].map(n => [n, require(`../${n}.cjs`)]));
const scene = require('./wide.cjs')(P, mods, FX, img);
module.exports = { P, scene };
