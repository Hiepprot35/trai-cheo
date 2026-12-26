// Bake sheet + meta cho mọi nhà. Chạy: node assets/codixel_log_houses/bake.cjs [tên...]
const fs = require('fs'), path = require('path');
const { P, render, PADX, HEAD } = require('./house.cjs');
const SPECS = require('./specs.cjs');

const COLS = 8;
const TAU = Math.PI * 2;
const REST = { breath: 0, wind: 0, glow: [0.6, 0.6, 0.6], open: 0, sway: 0, smoke: 0 };
const glowAt = f => [0, 1, 2].map(k => 0.62 + 0.3 * Math.sin(TAU * f / COLS + k * 2.1) + (f === 5 && k === 1 ? -0.14 : 0));
const breathAt = f => (f >= 3 && f <= 6 ? 1 : 0);
const swayAt = f => Math.sin(TAU * f / COLS) * 1.3;

// mỗi hàng một trạng thái; hàng live gộp mọi chuyển động nền để game chỉ cần chạy một anim
const STATES = [
  { name: 'idle', fps: 6, loop: true, at: f => ({ breath: breathAt(f), wind: f / COLS }) },
  { name: 'glow', fps: 6, loop: true, at: f => ({ glow: glowAt(f) }) },
  { name: 'smoke', fps: 8, loop: true, at: f => ({ smoke: f / COLS }) },
  { name: 'door', fps: 10, loop: false, at: f => ({ open: [0, 1, 2, 3, 3, 2, 1, 0][f], sway: swayAt(f) }) },
  { name: 'live', fps: 7, loop: true, at: f => ({ breath: breathAt(f), wind: f / COLS, glow: glowAt(f), sway: swayAt(f), smoke: f / COLS }) },
];
const framesOf = spec => STATES.map(st => Array.from({ length: COLS }, (_, f) => render(spec, { ...REST, ...st.at(f) })));

function bake(spec) {
  const rows = framesOf(spec), fw = rows[0][0].w, fh = rows[0][0].h;
  const sheet = new P.Buf(fw * COLS, fh * STATES.length);
  rows.forEach((row, r) => row.forEach((fr, f) => {
    for (let y = 0; y < fh; y++) sheet.px.set(fr.px.subarray(y * fw, (y + 1) * fw), (r * fh + y) * sheet.w + f * fw);
  }));
  P.save(sheet, path.join(__dirname, `${spec.name}_sheet.png`));
  const meta = {
    name: spec.name, sheet: `${spec.name}_sheet.png`, frameWidth: fw, frameHeight: fh, columns: COLS, rows: STATES.length,
    states: Object.fromEntries(STATES.map((s, r) => [s.name, { row: r, start: r * COLS, frames: COLS, fps: s.fps, loop: s.loop }])),
    // điểm đặt chân nhà: giữa đáy khung, khớp setOrigin(0.5, 1) của game
    anchor: { x: fw / 2, y: fh, originX: 0.5, originY: 1 },
    body: { x: PADX, y: HEAD, width: spec.w, height: spec.h }, door: rows[0][0].door, replaces: spec.name,
  };
  fs.writeFileSync(path.join(__dirname, `${spec.name}_meta.json`), JSON.stringify(meta, null, 2) + '\n');
  return rows;
}

// bản dùng trong game: chỉ những nhà có mặt trên bản đồ (khu Pháp, Hàn chưa dùng ảnh nhà)
function exportGame(all) {
  const dir = path.join(__dirname, '../images/buildings/log');
  fs.mkdirSync(dir, { recursive: true });
  const pngs = [];
  const data = all.filter(a => /^house_/.test(a.spec.name)).map(({ spec, rows }) => {
    pngs.push(path.join(dir, `${spec.name}_sheet.png`));
    fs.copyFileSync(path.join(__dirname, `${spec.name}_sheet.png`), pngs.at(-1));
    const fr = rows[0][0];
    return `  ${spec.name}: ${JSON.stringify({ fw: fr.w, fh: fr.h, bodyW: spec.w, bodyH: spec.h, door: fr.door })},`;
  });
  require('child_process').execFileSync('python3', [path.join(__dirname, '../../scripts/to_webp.py'), ...pngs]);
  fs.writeFileSync(path.join(__dirname, '../../src/maps/farm/logHousesData.js'), `// Sinh bởi assets/codixel_log_houses/bake.cjs, đừng sửa tay.\nexport const LOG_HOUSES = {\n${data.join('\n')}\n};\n`);
}

module.exports = { bake, framesOf, STATES, COLS, SPECS };

if (require.main === module) {
  const only = process.argv.slice(2);
  const all = SPECS.filter(s => !only.length || only.includes(s.name)).map(s => ({ spec: s, rows: bake(s) }));
  if (!only.length && !process.env.CDX_PREVIEW) exportGame(all);   // CDX_PREVIEW=1: chỉ xem, không đổi game
  if (!only.length) require('./preview.cjs').run(all).catch(e => { console.error(e); process.exit(1); });
  console.log('đã bake', all.length, 'nhà');
}
