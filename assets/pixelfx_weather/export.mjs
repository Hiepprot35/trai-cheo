// node assets/pixelfx_weather/export.mjs -> sheet PNG thời tiết (cột = khung hình, hàng = biến thể) + src/systems/weather/weatherSheets.js
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createFrame, clearFrame, createFx, composite } from '../../src/vendor/pixelfx/core/index.js';

const P = createRequire(import.meta.url)(homedir() + '/.claude/skills/codixel/core/pixel.js');
const root = fileURLToPath(new URL('../..', import.meta.url));
const OUT = root + 'assets/images/props/weather/';
mkdirSync(OUT, { recursive: true });

// tên file hiệu ứng, số biến thể
const SHEETS = [['rain-drop', 9], ['splash', 2], ['snowflake', 4], ['snow-land', 2], ['leaf', 5], ['petal', 3], ['mote', 2], ['sun-ray', 2], ['fog-tile', 2], ['cloud-shadow', 1], ['bolt', 3], ['gust', 2]];
const table = {};
for (const [name, variants] of SHEETS) {
  const mod = await import(`./${name}.js`);
  const { size: [fw, fh], origin: [ox, oy], duration, fps } = mod.meta;
  const frames = Math.max(1, Math.round(duration * fps));
  const sheet = new P.Buf(fw * frames, fh * variants);
  const frame = createFrame(fw, fh), rgba = new Uint8ClampedArray(fw * fh * 4);
  for (let v = 0; v < variants; v++) for (let i = 0; i < frames; i++) {
    const fx = createFx(mod, { x: ox, y: oy, variant: v });
    if (i) fx.update(i / fps);
    clearFrame(frame);
    fx.draw(frame, 'back'); fx.draw(frame, 'front');
    composite(frame, rgba, null);
    const px = new Uint32Array(rgba.buffer);
    for (let y = 0; y < fh; y++) sheet.px.set(px.subarray(y * fw, (y + 1) * fw), (v * fh + y) * sheet.w + i * fw);
  }
  const key = 'wx_' + name.replace('-', '_');
  P.save(sheet, OUT + key + '.png');
  table[key] = { fw, fh, frames, variants, fps: +fps.toFixed(2), ox, oy };
}
writeFileSync(root + 'src/systems/weather/weatherSheets.js',
  '// Tự sinh bởi assets/pixelfx_weather/export.mjs — đừng sửa tay. Cột = khung hình, hàng = biến thể.\nexport const WX_SHEETS = {\n'
  + Object.entries(table).map(([k, v]) => `  ${k}: ${JSON.stringify(v).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ')},`).join('\n') + '\n};\n');
console.log(Object.entries(table).map(([k, v]) => `${k} ${v.fw * v.frames}x${v.fh * v.variants}`).join('\n'));
