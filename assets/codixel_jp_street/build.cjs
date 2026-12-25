// Đóng mọi mã (lõi pixel của codixel, bộ sinh nhà gỗ, cảnh) vào một file HTML: node build.cjs
const fs = require('fs'), path = require('path'), os = require('os');
const read = f => fs.readFileSync(f, 'utf8');
const here = f => read(path.join(__dirname, f));
const core = read(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const houseDir = path.join(__dirname, '../codixel_log_houses');

const mods = ['parts', 'iso', 'extras', 'house']
  .map(n => `__reg['${n}'] = function (module, exports, require) {\n${read(path.join(houseDir, n + '.cjs'))}\n};`)
  .join('\n');

const shim = `const __reg = {}, __done = {};
function __require(id) {
  if (id === 'path') return { join: (...a) => a.join('/') };
  if (id === 'os') return { homedir: () => '' };
  if (id.endsWith('pixel.js')) return window.P;
  const n = id.replace('./', '').replace('.cjs', '');
  if (!__done[n]) { const module = { exports: {} }; __reg[n](module, module.exports, __require); __done[n] = module.exports; }
  return __done[n];
}`;

const script = [
  `(function () {\n${core}\n})();`,
  shim, mods,
  here('palette.cjs'), here('machiya.cjs'), here('scene.cjs'),
  here('ui.js'),
].join('\n');

const html = here('template.html').replace('/*SCRIPT*/', () => script.replace(/<\/script/gi, '<\\/script'));
fs.writeFileSync(path.join(__dirname, 'jp_street.html'), html);
console.log('jp_street.html', (html.length / 1024).toFixed(0) + ' KB');
