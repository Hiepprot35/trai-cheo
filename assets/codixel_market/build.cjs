// Đóng lõi pixel của codixel và mã cảnh vào một file HTML chạy độc lập: node build.cjs
const fs = require('fs'), path = require('path'), os = require('os');
const read = f => fs.readFileSync(f, 'utf8');
const here = f => read(path.join(__dirname, f));
const core = read(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const script = [
  `(function () {\n${core}\n})();`,
  ...['kit', 'ground', 'stalls', 'props', 'npcs', 'scene'].map(n => here(n + '.cjs')),
  here('ui.js'),
].join('\n');
const html = here('template.html').replace('/*SCRIPT*/', () => script.replace(/<\/script/gi, '<\\/script'));
fs.writeFileSync(path.join(__dirname, 'village_market.html'), html);
console.log('village_market.html', (html.length / 1024).toFixed(0) + ' KB');
