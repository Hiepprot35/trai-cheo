// Đóng mã và ảnh của game vào một file HTML chạy độc lập: python3 prep.py && node build.cjs
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const here = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
execFileSync('npx', ['--no-install', 'esbuild', 'fxlib.mjs', '--bundle', '--format=iife', '--global-name=FXLIB', '--outfile=cache/fxlib.js', '--log-level=warning'], { cwd: __dirname, stdio: 'inherit' });
const core = fs.readFileSync(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'), 'utf8');
const dir = path.join(__dirname, 'cache/img');
const data = Object.fromEntries(fs.readdirSync(dir).map(f => [f.slice(0, -4), 'data:image/png;base64,' + fs.readFileSync(path.join(dir, f)).toString('base64')]));
const script = [
  `(function () {\n${core}\n})();`,
  here('cache/fxlib.js'),
  ...['kit', 'ground', 'stalls', 'props', 'npcs', 'scene'].map(n => here(`../${n}.cjs`)),
  here('wide.cjs'),
  `window.MK_DATA = ${JSON.stringify(data)};`,
  here('ui.js'),
].join('\n');
const html = here('../template.html')
  .replace(/Khu chợ làng · bản thiết kế màn chơi/, 'Khu chợ làng (bản rộng) · 1152×720')
  .replace('/*SCRIPT*/', () => script.replace(/<\/script/gi, '<\\/script'));
fs.writeFileSync(path.join(__dirname, 'village_market_wide.html'), html);
console.log('village_market_wide.html', (html.length / 1024).toFixed(0) + ' KB');
