// node export.cjs -> export/tool_<id>.png (24x24), build nạp vào UI_ICONS
const fs = require('fs'), path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const { TOOLS, ORDER } = require('./tools.cjs');
const out = path.join(__dirname, 'export');
fs.mkdirSync(out, { recursive: true });
for (const id of ORDER) P.save(TOOLS[id], path.join(out, 'tool_' + id + '.png'));
console.log(ORDER.length, 'icon');
