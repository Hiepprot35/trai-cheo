// Bake công trình và đồ chuồng trại. Chạy: node assets/codixel_farm/bake.cjs
//   assets/images/buildings/log/house_*_sheet.webp + src/maps/farm/farmHousesData.js  (nhà hoạt ảnh)
//   assets/images/props/ranch/ranch_*.webp                                       (rào, máng, rơm, bóng)
//   assets/codixel_farm/preview.png                                              (cảnh xem thử 480x300)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { P } = require('../codixel_log_houses/house.cjs');
const { framesOf, COLS, STATES } = require('../codixel_log_houses/bake.cjs');
const SPECS = require('./specs.cjs');
const PROPS = require('./props.cjs');
const preview = require('./preview.cjs');

const ROOT = path.join(__dirname, '../..');

// lưu PNG tạm rồi đổi sang WebP không mất dữ liệu ở đúng chỗ game đọc
function webp(buf, dir, name) {
  fs.mkdirSync(dir, { recursive: true });
  const png = path.join(dir, `${name}.png`);
  P.save(buf, png);
  execFileSync('python3', [path.join(ROOT, 'scripts/to_webp.py'), png]);
}

const data = [], stills = {};
for (const spec of SPECS) {
  const rows = framesOf(spec), fw = rows[0][0].w, fh = rows[0][0].h;
  const sheet = new P.Buf(fw * COLS, fh * STATES.length);
  rows.forEach((row, r) => row.forEach((fr, f) => {
    for (let y = 0; y < fh; y++) sheet.px.set(fr.px.subarray(y * fw, (y + 1) * fw), (r * fh + y) * sheet.w + f * fw);
  }));
  webp(sheet, path.join(ROOT, 'assets/images/buildings/log'), `${spec.name}_sheet`);
  data.push(`  ${spec.name}: ${JSON.stringify({ fw, fh, bodyW: spec.w, bodyH: spec.h, door: rows[0][0].door })},`);
  stills[spec.name] = rows[4][0];
}
fs.writeFileSync(path.join(ROOT, 'src/maps/farm/farmHousesData.js'), `// Sinh bởi assets/codixel_farm/bake.cjs, đừng sửa tay.\nexport const FARM_HOUSES = {\n${data.join('\n')}\n};\n`);

// bỏ các hàng trống dưới chân: game đặt ảnh theo điểm chân nên đáy ảnh phải chạm điểm thấp nhất
function trimFoot(buf) {
  let h = buf.h;
  while (h > 1 && !buf.px.subarray((h - 1) * buf.w, h * buf.w).some(c => c >>> 24)) h--;
  if (h === buf.h) return buf;
  const out = new P.Buf(buf.w, h);
  out.px.set(buf.px.subarray(0, h * buf.w));
  return out;
}
const props = Object.fromEntries(Object.entries(PROPS()).map(([name, buf]) => [name, trimFoot(buf)]));
for (const [name, buf] of Object.entries(props)) webp(buf, path.join(ROOT, 'assets/images/props/ranch'), name);

P.save(preview(P, stills, props), path.join(__dirname, 'preview.png'));
console.log('đã bake', SPECS.length, 'công trình,', Object.keys(props).length, 'đạo cụ');
