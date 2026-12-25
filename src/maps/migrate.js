// Chuyển một lần các vị trí người chơi đã lưu sang địa hình đồi mới.
const V1 = 'trai-cheo-hill-map-v1', V2 = 'trai-cheo-terrain-v2';
const T = 16;
// bản đồ phẳng đầu tiên -> bản đồ ba bậc (v1)
const liftV1 = (x, y) => y + (x >= 1860 && x <= 2200 && y >= 520 && y <= 720 ? 256 : y < 320 ? 0 : y < 672 ? 80 : 256);
// nông trại dời xuống thêm 128px so với v1
const shiftFarm = (x, y) => (x >= 1860 && x <= 2200 && y >= 776 && y <= 976 ? y + 128 : y);

// ô gần nhất (theo vòng tròn lan dần) thoả điều kiện
function nearest(tx, ty, ok) {
  for (let r = 0; r < 80; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && ok(tx + dx, ty + dy)) return [tx + dx, ty + dy];
  }
  return [tx, ty];
}

// Bản đồ có sông và cầu (v3): đồ và luống nằm trên nước hoặc nhà mới được dời sang ô trống gần nhất
const V3 = 'trai-cheo-terrain-v3';
function moveOffRiver({ garden, decor, canTill, canStand }) {
  try { if (localStorage.getItem(V3)) return; } catch { return; }
  const tiles = {}, homeless = [];
  for (const [k, t] of Object.entries(garden.data.tiles)) {
    const [tx, ty] = k.split(',').map(Number);
    if (canTill(tx, ty)) tiles[k] = t; else homeless.push([tx, ty, t]);
  }
  for (const [tx, ty, t] of homeless) {
    const [nx, ny] = nearest(tx, ty, (x, y) => canTill(x, y) && !tiles[`${x},${y}`]);
    tiles[`${nx},${ny}`] = t;
  }
  garden.data.tiles = tiles; garden.save();
  for (const p of decor.data.placed) {
    const tx = p.x >> 4, ty = (p.y - 4) >> 4;
    if (canStand(tx, ty)) continue;
    const [nx, ny] = nearest(tx, ty, canStand);
    p.x = nx * T + 8; p.y = ny * T + 16;
  }
  decor.save();
  try { localStorage.setItem(V3, '1'); } catch { /* lần sau chuyển lại */ }
}

export function migrateSaves(ctx) {
  migrateHills(ctx);
  moveOffRiver(ctx);
}

function migrateHills({ garden, decor, canTill, canStand }) {
  let lift;
  try {
    if (localStorage.getItem(V2)) return;
    lift = !localStorage.getItem(V1);
  } catch { return; }
  const move = (x, y) => shiftFarm(x, lift ? liftV1(x, y) : y);

  const tiles = {}, homeless = [];
  for (const [k, t] of Object.entries(garden.data.tiles)) {
    const [tx, ty] = k.split(',').map(Number);
    const ny = move(tx * T + 8, ty * T + 8) >> 4;
    if (canTill(tx, ny)) tiles[`${tx},${ny}`] = t; else homeless.push([tx, ny, t]);
  }
  // cây trên chỗ nay là vách hoặc nước được dời sang ô trống gần nhất, không mất
  for (const [tx, ty, t] of homeless) {
    const [nx, ny] = nearest(tx, ty, (x, y) => canTill(x, y) && !tiles[`${x},${y}`]);
    tiles[`${nx},${ny}`] = t;
  }
  garden.data.tiles = tiles; garden.save();

  for (const p of decor.data.placed) {
    const y = move(p.x, p.y), tx = p.x >> 4, ty = y >> 4;
    if (canStand(tx, ty)) { p.y = y; continue; }
    const [nx, ny] = nearest(tx, ty, canStand);
    p.x = nx * T + 8; p.y = ny * T + 14;
  }
  decor.save();
  try { localStorage.setItem(V1, '1'); localStorage.setItem(V2, '1'); } catch { /* bị chặn: lần sau chuyển lại */ }
}
