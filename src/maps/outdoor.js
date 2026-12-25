// Bản đồ ngoài trời: đồi nhiều tầng phía Bắc (nền bake sẵn, xem assets/codixel_terrain_rebuild/export.cjs)
// và đồng bằng phía Nam (chuồng, chợ, nông trại, ga tàu). Biển chạy dọc mạn trái.
import { MW, MH, W, H, hit } from '../core/data.js';
import { TERRAIN } from './terrainData.js';
import { doorDx } from './logHouses.js';
import { RANCH, addRanch, addBuilding } from './ranch.js';
import { SHOPS } from './shops.js';
import { RAIL_Y, STATIONS, TORII, torii } from './station.js';
import { LAND, isCausewayTile, onCauseway, drawCauseway, drawPath, drawRail, drawPlatform, gateImg, signImg } from './farmRail.js';

const T = 16;
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const LABELS = {
  house_home: 'NHÀ CHẺO', house_villa_a: 'BIỆT THỰ A', house_villa_b: 'BIỆT THỰ B', house_apartment: 'CĂN HỘ',
  house_row: 'QUÁN BIA', house_flower: 'HOA TƯƠI', house_boba: 'TRÀ SỮA', house_furniture: 'NỘI THẤT',
  house_bakery: 'TIỆM BÁNH', house_carpenter: 'THỢ MỘC', house_storage: 'KHO', house_grocery: 'TẠP HOÁ', house_market: 'SIÊU THỊ', house_pharmacy: 'NHÀ THUỐC',
};

const bit = (rows, tx, ty) => ty >= 0 && ty < MH && tx >= 0 && tx < MW && rows[ty][tx] === '1';
export const isWalkTile = (tx, ty) => isCausewayTile(tx, ty) || bit(TERRAIN.walk, tx, ty);
export const isGroundTile = (tx, ty) => bit(TERRAIN.ground, tx, ty);
export const isTrailTile = (tx, ty) => bit(TERRAIN.trail, tx, ty);

export function isWater(x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H || onCauseway(x, y)) return false;
  if (x < TERRAIN.coast[y | 0]) return true;
  if (TERRAIN.bridges.some(b => x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1)) return false;
  const rv = TERRAIN.river[y >> 3];
  if (rv && x >= rv[0] && x <= rv[1]) return true;
  return TERRAIN.channels.some(c => x >= c.x0 && x < c.x1 && y >= c.y0 && y < c.y1)
    || TERRAIN.pools.some(p => ((x - p.cx) / p.rx) ** 2 + ((y - p.cy) / p.ry) ** 2 <= 1);
}

// ô không đi được gộp thành dải ngang, dải giống nhau ở các hàng liền nhau gộp tiếp thành khối
function terrainSolids() {
  const out = [], open = new Map();
  for (let ty = 0; ty < MH; ty++) {
    for (let tx = 0; tx < MW; tx++) {
      if (isWalkTile(tx, ty)) continue;
      let end = tx;
      while (end + 1 < MW && !isWalkTile(end + 1, ty)) end++;
      const key = `${tx},${end}`, prev = open.get(key);
      if (prev && prev.y + prev.h === ty * T) prev.h += T;
      else { const s = { x: tx * T, y: ty * T, w: (end - tx + 1) * T, h: T }; out.push(s); open.set(key, s); }
      tx = end;
    }
  }
  return out;
}

function bridgeRail(span) {
  const [c, g] = mk(span + 8, 18);
  for (let i = 0; i <= 4; i++) { const x = Math.round(i * span / 4) + 1; R(g, '#2a1630', x, 2, 6, 16); R(g, '#b87430', x + 1, 3, 2, 14); R(g, '#8a4c24', x + 3, 3, 2, 14); R(g, '#f6c868', x + 1, 3, 4, 1); }
  R(g, '#2a1630', 2, 5, span + 4, 5); R(g, '#f6c868', 2, 6, span + 4, 1); R(g, '#b87430', 2, 7, span + 4, 1); R(g, '#8a4c24', 2, 8, span + 4, 1);
  return c;
}

export function buildOutdoor() {
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const props = [], solids = terrainSolids(), glows = [], benches = [], zones = [], placed = [];
  const add = (img, fx, fy, tex, label, labelDy, scale = 1) => { const o = { img, tex, label, labelDy, scale, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy }; props.push(o); return o; };
  const solid = (x, y, w, h) => { const r = { x, y, w, h }; solids.push(r); return r; };
  const dummy = { width: 1, height: 1 };
  const addTex = (tex, fx, fy, scale = 1) => add(dummy, fx, fy, tex, null, null, scale);
  // đặt một đạo cụ, hộp va chạm rộng w cao h ngay trên chân; w = 0 thì đi xuyên được
  const put = (tex, x, y, w = 0, h = 0, scale = 1) => {
    const o = addTex(tex, x, y, scale);
    if (w) o.solid = solid(Math.round(x - w / 2), Math.round(y - h), w, h);
    return o;
  };

  /* ---------- nhà trên đồi ---------- */
  let door = null, cafeDoor = null;
  const shopDoors = [], SHOP_BY_TEX = Object.fromEntries(Object.entries(SHOPS).map(([id, sh]) => [sh.tex, id]));
  for (const h of TERRAIN.houses) {
    const img = { width: h.w, height: h.h };
    props.push({ img, tex: h.sprite, x: Math.round(h.x - h.w / 2), y: h.y - h.h, sy: h.y, cx: h.x, label: LABELS[h.sprite], isBuildingSign: true });
    const footW = Math.max(24, h.w - 10), footH = 28;
    solid(Math.round(h.x - footW / 2), h.y - footH, footW, footH);
    zones.push({ x: h.x - h.w / 2 - 12, y: h.y - h.h, w: h.w + 24, h: h.h + 32 });
    const d = { x: h.x + doorDx(h.sprite), base: h.y };
    if (h.sprite === 'house_home') door = d;
    if (h.sprite === 'house_cafe') cafeDoor = d;
    if (SHOP_BY_TEX[h.sprite]) shopDoors.push({ id: SHOP_BY_TEX[h.sprite], ...d });
    glows.push({ x: h.x - h.w / 2 + 24, y: h.y - 23, r: 22, c: 0 }, { x: h.x + h.w / 2 - 24, y: h.y - 23, r: 22, c: 0 }, { x: d.x - 10, y: h.y - 17, r: 14, c: 0 });
  }

  /* ---------- đồng bằng ---------- */
  // vùng chuồng cũ: giữ nguyên số để đồ rải ngẫu nhiên (và đồ đã dọn trong bản lưu) không bị xê dịch
  const PEN = { x0: 432, x1: 1056, y0: 976, y1: 1088 };
  const FARM = { x0: 1888, x1: 2128, y0: 928, y1: 1088 };

  const addSquareYard = (x0, y0, x1, y1, isGate) => {
    const tx0 = Math.round(x0 / T), ty0 = Math.round(y0 / T), tx1 = Math.round(x1 / T), ty1 = Math.round(y1 / T);
    const putF = (tx, ty, tex) => {
      const fp = addTex(tex, tx * T + 8, ty * T + T);
      if (tex === 'ff_fence_gate') return;
      // hitbox sát phần gỗ thật của từng mảnh rào để đi lọt khe
      if (tex === 'ff_at_fence_5' || tex === 'ff_at_fence_6' || tex === 'ff_at_fence_3') fp.solid = solid(tx * T + 5, ty * T + 2, tex === 'ff_at_fence_5' ? 6 : 11, 14);
      else if (tex === 'ff_at_fence_5_r' || tex === 'ff_at_fence_12' || tex === 'ff_at_fence_9') fp.solid = solid(tx * T + (tex === 'ff_at_fence_5_r' ? 5 : 0), ty * T + 2, tex === 'ff_at_fence_5_r' ? 6 : 11, 14);
      else fp.solid = solid(tx * T, ty * T + 6, 16, 8);
    };
    const edge = (tx, ty, tex) => putF(tx, ty, isGate(tx, ty) ? 'ff_fence_gate' : tex);
    putF(tx0, ty0, 'ff_at_fence_6'); putF(tx1, ty0, 'ff_at_fence_12'); putF(tx0, ty1, 'ff_at_fence_3'); putF(tx1, ty1, 'ff_at_fence_9');
    for (let tx = tx0 + 1; tx < tx1; tx++) { edge(tx, ty0, 'ff_at_fence_10'); edge(tx, ty1, 'ff_at_fence_10'); }
    for (let ty = ty0 + 1; ty < ty1; ty++) { edge(tx0, ty, 'ff_at_fence_5'); edge(tx1, ty, 'ff_at_fence_5_r'); }
  };
  addSquareYard(FARM.x0, FARM.y0, FARM.x1, FARM.y1, (tx, ty) =>
    ((ty === FARM.y0 / T || ty === FARM.y1 / T) && tx >= 124 && tx <= 126) || (tx === FARM.x0 / T && ty >= 62 && ty <= 63)
    || (tx === FARM.x1 / T && ty >= 63 && ty <= 64));

  zones.push(
    { x: 1174, y: 950, w: 688, h: 152 },                                               // chợ
    { x: PEN.x0 - 12, y: PEN.y0 - 20, w: PEN.x1 - PEN.x0 + 24, h: PEN.y1 - PEN.y0 + 36 },
    { x: FARM.x0 - 12, y: FARM.y0 - 12, w: FARM.x1 - FARM.x0 + 24, h: FARM.y1 - FARM.y0 + 24 },
    { x: 0, y: RAIL_Y - 60, w: W, h: 90 },
    { x: 440, y: 900, w: 360, h: 76 },                                                 // sân chó trước chuồng
    { x: 820, y: 890, w: 170, h: 80 },                                                 // quầy gia súc
    ...TERRAIN.bridges.map(b => ({ x: b.x0 - 40, y: b.y0 - 16, w: b.x1 - b.x0 + 80, h: b.y1 - b.y0 + 32 })),
    { x: 1250, y: 940, w: 100, h: 150 },                                               // quảng trường cây thông
    { x: 2134, y: RAIL_Y - 140, w: 150, h: 230 },                                      // nhà ga
    { x: 73 * T, y: 18 * T, w: 19 * T, h: 12 * T },                                    // vườn hoa ao cá
  );
  for (const t of TORII) zones.push({ x: t.x - 60, y: t.y - 40, w: 120, h: 60 });

  // sân quán cà phê, đúng bố cục bản chơi riêng (assets/codixel_cafe): mọi số dưới đây là toạ độ của cảnh đó,
  // trong đó cửa quán ở x = 150 và chân tường ở y = 162. Bàn ghế do scenes/world/cafe.js vẽ.
  const cafeHouse = TERRAIN.houses.find(h => h.sprite === 'house_cafe');
  let cafeYard = null;
  if (cafeHouse) {
    const { x: cx, y: base } = cafeHouse;
    const dx = cx + doorDx('house_cafe') - 150, dy = base - 162, X = x => x + dx, Y = y => y + dy;
    zones.push({ x: cx - 40, y: base, w: 184, h: 112 });
    const block = (x, y, w, h) => solid(X(x), Y(y), w, h);
    // thứ tự mở bàn: ba bộ đầu có sẵn, sau đó mua lần lượt
    const sets = [['red', 46, 192], ['moss', 258, 192], ['moss', 226, 249], ['moss', 104, 249], ['red', 320, 249], ['red', 336, 192], ['red', 40, 249]]
      .map(([cloth, x, y]) => ({ cloth, x: X(x), y: Y(y), solid: block(x - 30, y - 10, 60, 10) }));
    cafeYard = {
      x: cx, base, sets, gate: X(151), aisle: Y(208), home: { x: X(170), y: Y(178) }, road: { x: X(20), y: Y(284) },
      counter: { x: cx + 60, y: base + 10 }, lot: { x: X(2), y: base - 24, w: 384, h: 160 },
    };
    const piece = (tex, x, y, floor, scale = 1) => { const o = addTex(tex, X(x), Y(y), scale); o.fixed = true; o.depth = Y(floor ?? y); return o; };
    const deck = piece('cafe_deck', 192, 270); deck.isGround = true; deck.depth = -1200;
    piece('cafe_fence_back_l', 39, 164, 162); piece('cafe_fence_back_r', 352, 164, 162); block(8, 156, 60, 6); block(324, 156, 54, 6);
    piece('cafe_fence_side', 8, 268, 157); piece('cafe_fence_side', 378, 268, 157); block(5, 156, 5, 112); block(374, 156, 5, 112);
    piece('cafe_fence_front_l', 66, 271, 269); piece('cafe_fence_front_r', 277, 271, 269); block(6, 263, 120, 6); block(176, 263, 202, 6);
    for (const x of [126, 174]) piece('cafe_gate_post', x, 274, 272);
    for (const x of [90, 213]) { piece('cafe_lamp', x, 188, 184); block(x - 4, 178, 8, 6); glows.push({ x: X(x), y: Y(140), r: 30, c: 1 }); }
    piece('cafe_plant', 66, 174, 170); block(58, 164, 16, 6);
    piece('cafe_plant_flower', 329, 172, 168); block(321, 162, 16, 6);
    piece('cafe_cat_ginger', 122, 182, 176); piece('cafe_cat_grey', 188, 273, 270);
    for (const [tex, x, y, scale] of [['animal_vang_sit', 273, 250, 0.7], ['animal_bong_sleep', 96, 194, 0.7], ['animal_mia', 356, 273, 0.65], ['animal_dau_ngoi', 364, 249, 0.65]]) piece(tex, x, y, y, scale);
  }

  for (const [label, sx, sy] of [['KHU TÂY', 1124, 972], ['KHU ĐÔNG', 1228, 1092], ['KHU CHUỒNG THÚ', 416, 996], ['KHU NÔNG TRẠI', 1872, 1020], ['ĐẤT XÂY', 1344, 960], ['PHỐ MUA SẮM', 430, 752], ['XÓM NHÀ', 560, 450], ['PHỐ ĂN UỐNG', 1330, 752]]) {
    const sp = add(zoneSign(label), sx, sy, 'prop_signpost');
    sp.solid = solid(sx - 4, sy - 6, 8, 6);
  }

  // biển trơn, chữ viết bằng text của scene để giữ được dấu tiếng Việt
  { const sp = add(zoneSign('           '), 2304, 1002, 'sign_market_road'); sp.sign = 'Chợ làng →'; sp.solid = solid(2300, 996, 8, 6); }

  // cây thông Noel khổng lồ ở quảng trường khu Đông
  { const gp = add(giantPine(), 1300, 1052, 'prop_giant_pine'); gp.solid = solid(1282, 1038, 36, 16); }
  glows.push({ x: 1300, y: 988, r: 80, c: 1 });
  for (const [x, y] of [[1272, 1056], [1328, 1058]]) { const g = add(gifts(), x, y, 'prop_gifts'); g.solid = solid(x - 12, y - 10, 24, 10); }

  // lan can trước của cầu: che chân người đi trên cầu
  for (const b of TERRAIN.bridges) { const o = add(bridgeRail(b.x1 - b.x0), (b.x0 + b.x1) / 2, b.y1 + 5, 'prop_bridge_rail'); o.sy = b.y1 + 2; }

  // nhà chó sát vách sau chuồng Chẻo
  const kn = [['#e7c28a', '#cf9f5e', '#a8763a'], ['#e0e6ee', '#b9c4d4', '#8b97ad']];
  for (let i = 0; i < 2; i++) {
    const kx = 468 + i * 40, ky = 1014;
    const kp = add(kennel(kn[i]), kx, ky, 'prop_doghouse');
    kp.solid = solid(kx - 14, ky - 16, 28, 16);
  }

  // nông trại
  put('cp_scarecrow', 1992, 1086, 20, 12, 0.82);
  put('cp_scarecrow', 2112, 1086, 20, 12, 0.82);
  put('cp_crates', 1918, 1086, 20, 16, 0.88);
  const silo = { x: 2184, y: 1000 }, well = { x: 2242, y: 1008 }; // ngoài rào, phía trên sân ga
  { const w1 = put('cp_well', well.x, well.y, 0, 0, 0.92); w1.solid = solid(well.x - 14, well.y - 24, 30, 24); }
  // luống đất cuốc sẵn, gieo được ngay: [cột, hàng, rộng, cao] theo ô
  const beds = [[119, 60, 4, 2], [119, 64, 4, 3], [128, 59, 3, 3], [128, 64, 3, 3]]
    .flatMap(([x, y, w, h]) => Array.from({ length: w * h }, (_, i) => [x + i % w, y + (i / w | 0)]));
  put('prop_grain_silo', silo.x, silo.y, 54, 24);

  // khu chăn nuôi: rào, cổng, chuồng gà, chuồng bò cừu, máng và ổ (xem maps/ranch.js)
  const { troughs, pens } = addRanch({ addTex, put, solid, props });
  const trough = troughs[0];
  // xưởng thợ mộc: đứng trước cửa (hoặc bước vào) để mua công trình
  const builder = addBuilding(props, 'house_carpenter', 1436, 1003, LABELS.house_carpenter);
  solid(1386, 973, 106, 26);
  put('ranch_shadow_carpenter', 1440, 1006).isGround = true;
  const buildDoor = { x: 1436 + doorDx('house_carpenter'), base: builder.sy - 3 };
  glows.push({ x: 1397, y: 978, r: 22, c: 0 }, { x: 1458, y: 978, r: 22, c: 0 });

  const board = { x: 1356, y: 926 };
  { const bd = add(noticeBoard(), board.x, board.y, 'prop_notice_board'); bd.solid = solid(board.x - 16, board.y - 10, 32, 10); }
  const livestockShop = { x: 920, y: 932 };

  put('prop_trash_bin', 1238, 1066, 12, 10);

  const gate = torii();
  for (const t of TORII) { add(gate, t.x, t.y, 'jp_torii', null, null, 0.82); solid(t.x - 30, t.y - 10, 10, 10); solid(t.x + 20, t.y - 10, 10, 10); }
  const stations = STATIONS.map(st => {
    const { img, lanterns } = gateImg(st.name), base = RAIL_Y - 28;
    add(img, st.x, base).fixed = true;
    solid(st.x - 66, base - 22, 132, 20);
    for (const lx of lanterns) glows.push({ x: st.x + lx, y: base - 30, r: 18, c: 2 });
    return { ...st, y: RAIL_Y - 14 };
  });
  { const sign = add(signImg(), 36, 1101); sign.fixed = true; sign.solid = solid(32, 1101 - 7, 8, 7); }

  // bến cá và thuyền neo ven biển
  { const pier = addTex('ff_pier', 376, 752, 0.92); pier.isGround = true; pier.depth = -1200; }
  for (const [x, y, sc] of [[316, 722, .68], [298, 906, .66], [310, 518, .62]]) put('ff_boat_water', x, y, 0, 0, sc);

  // vườn hoa: 4 bồn hoa ở bốn góc, ghế quay ra ao cá, đèn ở góc sân
  for (const [bx, by] of [[73, 20], [89, 20], [73, 26], [89, 26]]) for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
    const mask = (j ? 1 : 0) | (i < 2 ? 2 : 0) | (j ? 0 : 4) | (i ? 8 : 0);
    const o = addTex(`nen_cay_${mask}`, (bx + i) * T + 8, (by + j + 1) * T); o.isGround = true; o.depth = -1500; o.fixed = true;
    addTex((bx + i + j) % 2 ? 'prop_flowers_daisy' : 'prop_flowers_lavender', (bx + i) * T + 8, (by + j) * T + 14, .9).clearable = 'flower';
  }
  for (const [x, y] of [[1286, 342], [1354, 342], [1286, 438], [1354, 438]]) { put('fr_bench', x, y, 32, 12); benches.push({ x, y: y - 2 }); }
  for (const [x, y] of [[1240, 340], [1416, 340], [1240, 438], [1416, 438]]) { const o = put('cx_lamp_post', x, y, 4, 3); glows.push({ x, y: y - 34, r: 76, c: 1 }); o.fixed = true; }

  // cửa hang đào hầm
  const cave = TERRAIN.cave;
  { addTex('cx_cave', cave.x, cave.y + 4).fixed = true; zones.push({ x: cave.x - 40, y: cave.y - 50, w: 80, h: 90 }); glows.push({ x: cave.x, y: cave.y - 18, r: 44, c: 2 }); }
  for (const dx of [-38, 38]) { const o = addTex('cx_lamp_torch', cave.x + dx, cave.y + 14); o.solid = solid(cave.x + dx - 3, cave.y + 8, 6, 6); glows.push({ x: cave.x + dx, y: cave.y - 18, r: 58, c: 2 }); }

  /* ---------- cây, đèn, đồ rải ---------- */
  const zoneHit = (x, y) => {
    const tx = x / T | 0, ty = y / T | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!isGroundTile(tx + dx, ty + dy) || !isWalkTile(tx + dx, ty + dy) || isTrailTile(tx + dx, ty + dy)) return true;
    return zones.some(z => x > z.x && x < z.x + z.w && y > z.y && y < z.y + z.h);
  };
  const forestTree = (x, y, idx, scale) => {
    const t = addTex(`cx_tree_spring_${idx}`, x, y, scale);
    t.seasonTreeIdx = idx; t.seasonPrefix = 'cx_tree'; t.clearable = 'tree';
    t.solid = solid(x - 4, y - 6, 8, 6);
    placed.push([x, y]);
  };
  // cây rừng theo socket địa hình; chừa thoáng trước và quanh nhà
  const forestBush = (x, y, i) => {
    const o = addTex(`cx_bush_spring_${i}`, x, y);
    o.seasonTreeIdx = i; o.seasonPrefix = 'cx_bush'; o.clearable = 'bush'; o.solid = solid(x - 8, y - 8, 16, 8);
    placed.push([x, y]);
  };
  for (const [x, y, idx] of TERRAIN.trees) {
    if (TERRAIN.houses.some(h => Math.abs(x - h.x) < h.w / 2 + 14 && y > h.y - 70 && y < h.y + 44)) continue;
    if (idx >= 4) forestBush(x, y, idx - 4);
    else forestTree(x, y, idx, .84 + rnd() * .3);
  }
  // rặng cây đồng bằng phía Đông và dưới đường ray
  for (let k = 0, grove = []; k < 1400; k++) {
    const x = Math.round(2150 + rnd() * (W - 2170)), y = Math.round(930 + rnd() * (H - 938));
    if (zoneHit(x, y) || grove.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.35) < 24 + rnd() * 18)) continue;
    grove.push([x, y]);
    forestTree(x, y, rnd() * 4 | 0, .84 + rnd() * .3);
  }
  // đèn cột sáng ven đường lát đá, cách nhau tối thiểu 150px
  const lamps = [];
  for (let ty = 3; ty < MH - 6; ty++) for (let tx = 3; tx < MW - 3; tx++) {
    if (!isTrailTile(tx, ty)) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) {
      const x = (tx + dx) * T + 8, y = (ty + dy) * T + 14;
      // đứng sát mép đường: không dùng zoneHit vì nó loại mọi ô cạnh đường
      if (!isGroundTile(tx + dx, ty + dy) || !isWalkTile(tx + dx, ty + dy) || isTrailTile(tx + dx, ty + dy)) continue;
      if (zones.some(z => x > z.x && x < z.x + z.w && y > z.y && y < z.y + z.h) || hit(solids, x, y, 8, 8) || lamps.some(([a, b]) => Math.hypot(a - x, b - y) < 150)) continue;
      const lp = addTex('cx_lamp_post', x, y);
      lp.solid = solid(x - 2, y - 3, 4, 3);
      glows.push({ x, y: y - 34, r: 76, c: 1 });
      lamps.push([x, y]); placed.push([x, y]);
    }
  }
  const scatter = (n, tex, w, h, clearKind, scale = 1) => {
    for (let c = 0, k = 0; k < 900 && c < n; k++) {
      const x = Math.round(400 + rnd() * (W - 440)), y = Math.round(90 + rnd() * (H - 130));
      if (zoneHit(x, y) || (w && hit(solids, x, y, w / 2 + 6, h + 6)) || placed.some(([a, b]) => Math.abs(a - x) < 34 && Math.abs(b - y) < 22)) continue;
      const o = put(tex, x, y, w, h, scale);
      if (clearKind) o.clearable = clearKind;
      placed.push([x, y]); c++;
      if (tex === 'fr_bench') benches.push({ x, y });
      if (tex === 'prop_stone_lantern') glows.push({ x, y: y - 16, r: 24, c: 0 });
    }
  };
  for (const [n, tex, w, h, kind] of [
    [3, 'fr_bench', 32, 12, null], [2, 'cp_rock_1', 30, 22, 'rock'], [2, 'cp_rock_blue', 26, 20, 'rock'], [2, 'cp_stump_1', 26, 14, 'stump'],
    [2, 'cp_log', 32, 14, 'log'], [1, 'prop_birdhouse', 14, 8, 'birdhouse'],
  ]) scatter(n, tex, w, h, kind);
  for (const [tex, kind, n] of [['prop_flowers_daisy', 'flower', 10], ['prop_flowers_lavender', 'flower', 8], ['cp_mushroom_sm', 'mushroom', 3]]) scatter(n, tex, 0, 0, kind, 0.9);
  // bụi rậm xanh đậm, mọc thành khóm 2-3 bụi
  for (let c = 0, k = 0; k < 1500 && c < 34; k++) {
    const x = Math.round(400 + rnd() * (W - 440)), y = Math.round(90 + rnd() * (H - 130));
    if (zoneHit(x, y) || hit(solids, x, y, 26, 14) || placed.some(([a, b]) => Math.abs(a - x) < 60 && Math.abs(b - y) < 34)) continue;
    for (const [dx, dy, i] of [[0, 0, 1], [20, 5, 0], [-18, 7, 0]].slice(0, 1 + (rnd() * 3 | 0))) {
      if (zoneHit(x + dx, y + dy)) continue;
      const o = addTex(`cx_bush_spring_${i}`, x + dx, y + dy);
      o.seasonTreeIdx = i; o.seasonPrefix = 'cx_bush'; o.clearable = 'bush'; o.solid = solid(x + dx - 8, y + dy - 8, 16, 8);
    }
    placed.push([x, y]); c++;
  }

  // lau sậy quanh các hồ
  for (const p of TERRAIN.pools) for (let i = 0; i < 6 && !p.tidy; i++) {
    const a = i / 6 * Math.PI * 2 + .35, x = Math.round(p.cx + Math.cos(a) * (p.rx + 5)), y = Math.round(p.cy + Math.sin(a) * (p.ry + 5));
    if (isWalkTile(x / T | 0, y / T | 0)) addTex('prop_reeds', x, y, .95).clearable = 'reeds';
  }

  // cây, đá, nấm rải ngẫu nhiên lọt vào sân hiên thì bỏ (lọc sau cùng để chỗ khác không bị xáo)
  if (cafeYard) {
    const { x: cx, base } = cafeYard;
    for (let i = props.length - 1; i >= 0; i--) {
      const p = props[i], px = p.x + p.img.width / 2;
      const l = cafeYard.lot;
      if (p.fixed || p.isBuildingSign || p.sy <= base - 16 || p.sy > l.y + l.h + 8 || px < l.x - 10 || px > l.x + l.w + 10) continue;
      if (p.solid) solids.splice(solids.indexOf(p.solid), 1);
      props.splice(i, 1);
    }
  }

  // dọn sau cùng (không đổi thứ tự rải ngẫu nhiên): bỏ đá cảnh, chừa trống quanh kho thóc và giếng,
  // rồi tỉa rừng cho tán khỏi đè lên nhau
  {
    const drop = p => {
      if (p.solid) solids.splice(solids.indexOf(p.solid), 1);
      props.splice(props.indexOf(p), 1);
    };
    for (const p of props.filter(p => !p.fixed && p.clearable)) {
      const nearStore = p.x > silo.x - 52 && p.x < well.x + 40 && p.sy > silo.y - 70 && p.sy < well.y + 30;
      if (p.clearable === 'rock' || nearStore) drop(p);
    }
    // bề rộng tán theo mẫu cây; duyệt từ cây đứng trước, cây nào chui vào tán cây đã giữ thì bỏ
    const CROWN = [36, 38, 48, 48], kept = [];
    for (const p of props.filter(p => p.seasonPrefix === 'cx_tree').sort((a, b) => b.sy - a.sy || a.x - b.x)) {
      const w = CROWN[p.seasonTreeIdx] * p.scale;
      if (kept.some(k => ((p.x - k.x) / ((w + k.w) * .36)) ** 2 + ((p.sy - k.y) / 25) ** 2 < 1)) drop(p);
      else kept.push({ x: p.x, y: p.sy, w });
    }
  }

  // vũng nước mưa: chỉ đặt trên đất trống đi được, rải đều, ưu tiên không đè lên đồ vật
  const puddles = [];
  {
    let s = 977; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const SIZE = [[42, 27], [64, 37], [92, 50]];
    for (let k = 0; k < 4000 && puddles.length < 22; k++) {
      const n = k % 5 === 0 ? 2 : k % 2, [w, h] = SIZE[n];
      const x = Math.round(400 + r() * (W - 400 - w)), y = Math.round(90 + r() * (H - 90 - h));
      let ok = !puddles.some(p => Math.hypot(p.x - x, p.y - y) < 190) && !placed.some(([a, b]) => a > x - 16 && a < x + w + 16 && b > y - 4 && b < y + h + 24);
      for (let j = 0; ok && j <= h; j += 8) for (let i = 0; ok && i <= w; i += 8) {
        const tx = (x + i) / T | 0, ty = (y + j) / T | 0;
        ok = isGroundTile(tx, ty) && isWalkTile(tx, ty) && !zoneHit(x + i, y + j) && !hit(solids, x + i, y + j, 4, 4);
      }
      if (ok) puddles.push({ x, y, n, w, h });
    }
  }

  /* ---------- bụi rậm và khóm hoa đi xuyên được ---------- */
  // thêm khóm bụi, khóm hoa; chạy sau cùng, bộ số ngẫu nhiên riêng nên không xê dịch đồ đã có (đã lưu đã dọn)
  const bushSpots = [];
  {
    let s = 4211; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const bushes = props.filter(p => p.seasonPrefix === 'cx_bush').map(p => [p.x, p.sy]);
    const free = (x, y) => !zoneHit(x, y) && !hit(solids, x, y, 12, 8) && !puddles.some(p => x > p.x - 16 && x < p.x + p.w + 16 && y > p.y - 8 && y < p.y + p.h + 16);
    const anywhere = () => [Math.round(400 + r() * (W - 440)), Math.round(90 + r() * (H - 130))];
    const byTree = () => { const [tx, ty] = TERRAIN.trees[r() * TERRAIN.trees.length | 0]; return [Math.round(tx + (r() - .5) * 70), Math.round(ty + 8 + r() * 30)]; };
    const plant = (prefix, i, x, y, kind) => {
      const o = addTex(`${prefix}_spring_${i}`, x, y);
      o.seasonTreeIdx = i; o.seasonPrefix = prefix; o.clearable = kind;
    };
    // 30 khóm bụi ven gốc cây rừng, rồi 30 khóm ngoài bãi cỏ
    for (const [pick, want] of [[byTree, 30], [anywhere, 30]]) {
      for (let c = 0, k = 0; k < 3000 && c < want; k++) {
        const [x, y] = pick();
        if (!free(x, y) || bushes.some(([a, b]) => Math.abs(a - x) < 56 && Math.abs(b - y) < 32)) continue;
        for (const [dx, dy, i] of [[0, 0, 1], [21, 6, 0], [-19, 8, 0]].slice(0, 2 + (r() * 2 | 0))) {
          if (!free(x + dx, y + dy)) continue;
          plant('cx_bush', i, x + dx, y + dy, 'bush');
          bushes.push([x + dx, y + dy]);
        }
        c++;
      }
    }
    // khóm hoa mọc thành vạt, mỗi vạt một màu chủ đạo, lẫn vài khóm màu khác
    const flowers = props.filter(p => (p.tex || '').startsWith('prop_flowers')).map(p => [p.x, p.sy]);
    for (let c = 0, k = 0, patches = []; k < 6000 && c < 70; k++) {
      const [px, py] = c % 3 ? anywhere() : byTree();
      if (!free(px, py) || patches.some(([a, b]) => Math.hypot(a - px, b - py) < 84)) continue;
      const main = r() * 4 | 0, want = 3 + (r() * 4 | 0);
      for (let n = 0, t = 0; t < 30 && n < want; t++) {
        const x = Math.round(px + (r() - .5) * 62), y = Math.round(py + (r() - .5) * 40);
        if (!free(x, y) || flowers.some(([a, b]) => Math.abs(a - x) < 17 && Math.abs(b - y) < 10) || bushes.some(([a, b]) => Math.abs(a - x) < 26 && Math.abs(b - y) < 14)) continue;
        plant('cx_flower', r() < .8 ? main : r() * 4 | 0, x, y, 'flower');
        flowers.push([x, y]); n++;
      }
      patches.push([px, py]); c++;
    }
    // mọi bụi rừng đều chui qua được: bỏ hộp chặn, chỉ giữ lại để không cuốc đất dưới bụi
    for (const p of props) if (p.seasonPrefix === 'cx_bush') {
      if (p.solid) { solids.splice(solids.indexOf(p.solid), 1); p.solid = null; }
      bushSpots.push({ x: p.x - 7, y: p.sy - 8, w: 16, h: 8 });
    }
  }

  {
    // khu chăn nuôi và đường sang chợ làng (cả dải dưới đường, để tán cây không che người đi)
    const road = { x: FARM.x1, y: 988, w: W - FARM.x1, h: 124 };
    const inLot = (x, y) => [RANCH.lot, road].some(L => x > L.x && x < L.x + L.w && y > L.y && y < L.y + L.h);
    for (let i = props.length - 1; i >= 0; i--) {
      const p = props[i];
      if (p.fixed || !(p.clearable || p.seasonPrefix || p.tex === 'cx_lamp_post') || !inLot(p.x, p.sy)) continue;
      if (p.solid) solids.splice(solids.indexOf(p.solid), 1);
      if (p.tex === 'cx_lamp_post') { const g = glows.findIndex(g => g.x === p.x && g.y === p.sy - 34); if (g >= 0) glows.splice(g, 1); }
      props.splice(i, 1);
    }
    for (let i = puddles.length - 1; i >= 0; i--) if (inLot(puddles[i].x, puddles[i].y)) puddles.splice(i, 1);
    for (let i = bushSpots.length - 1; i >= 0; i--) if (inLot(bushSpots[i].x, bushSpots[i].y)) bushSpots.splice(i, 1);
  }

  // chỗ cấm dựng công trình: sân trại, chuồng, ray, cửa nhà, cổng torii, hang, cầu, quảng trường
  const noBuild = [
    RANCH.lot, { x: FARM.x0 - 16, y: FARM.y0 - 16, w: FARM.x1 - FARM.x0 + 32, h: FARM.y1 - FARM.y0 + 32 },
    { x: 0, y: RAIL_Y - 60, w: W, h: H }, ...(cafeYard ? [cafeYard.lot] : []),
    ...TERRAIN.houses.map(h => ({ x: h.x - h.w / 2 - 8, y: h.y - h.h / 2, w: h.w + 16, h: h.h / 2 + 32 })),
    ...TORII.map(t => ({ x: t.x - 48, y: t.y - 48, w: 96, h: 72 })),
    ...TERRAIN.bridges.map(b => ({ x: b.x0 - 32, y: b.y0 - 16, w: b.x1 - b.x0 + 64, h: b.y1 - b.y0 + 32 })),
    { x: cave.x - 48, y: cave.y - 56, w: 96, h: 104 }, { x: 1250, y: 940, w: 100, h: 150 }, { x: 1368, y: 960, w: 140, h: 80 },
    { x: FARM.x1, y: 992, w: W - FARM.x1, h: 64 }, { x: 896, y: 896, w: 232, h: 48 }, { x: 73 * T, y: 18 * T, w: 19 * T, h: 12 * T },
    { x: silo.x - 52, y: silo.y - 70, w: well.x - silo.x + 96, h: 116 },
  ];

  /* ---------- nền theo mùa ---------- */
  const renderSeasonGround = sk => {
    const [cv, cx] = mk(W, H);
    cx.drawImage(HILL_GROUNDS[sk], 0, 0);
    for (const q of RANCH.yards) {
      const t = pixText(q.label, '#fff6dc', 8, true);
      const sw = t.width + 8, sx0 = Math.round(q.gate.x - sw / 2), sy0 = q.gate.y + 4;
      R(cx, '#2b1d14', sx0, sy0, sw, 13); R(cx, '#7c4c29', sx0 + 1, sy0 + 1, sw - 2, 11); R(cx, '#a8703f', sx0 + 1, sy0 + 1, sw - 2, 1); cx.drawImage(t, sx0 + 4, sy0 + 2);
    }
    // đất bồi lát tiếp bằng chính cỏ của nền mùa đó
    drawCauseway(cx, y => TERRAIN.coast[y], (x, y, len, sx) => cx.drawImage(HILL_GROUNDS[sk], sx, y, len, 1, x, y, len, 1));
    drawPath(cx, 0, LAND.end + 60);
    drawRail(cx, 0, W); for (const st of STATIONS) drawPlatform(cx, st.x);
    return cv;
  };
  const grounds = {};
  for (const sk of SEASONS) { let cv = null; Object.defineProperty(grounds, sk, { enumerable: true, get: () => cv || (HILL_GROUNDS[sk] ? (cv = renderSeasonGround(sk)) : grounds.spring) }); }

  // chỗ được cuốc: cỏ đi được, không phải đường, vật cản, sân chuồng, ray tàu hay mép bản đồ
  const NO_TILL = [
    RANCH.area,
    { x: 0, y: RAIL_Y - 46, w: W, h: H }, { x: 0, y: 0, w: W, h: 48 }, ...(cafeYard ? [cafeYard.lot] : []), { x: 0, y: 0, w: 24, h: H }, { x: W - 24, y: 0, w: 24, h: H }, ...bushSpots,
  ];
  const canTill = (tx, ty) => {
    if (!isGroundTile(tx, ty) || !isWalkTile(tx, ty) || isTrailTile(tx, ty)) return false;
    const x = tx * T, y = ty * T;
    for (const r of NO_TILL) if (x + T > r.x && x < r.x + r.w && y + T > r.y && y < r.y + r.h) return false;
    return !hit(solids, x + 8, y + 14, 6, 10);
  };
  const waterNear = (px, py, r) => {
    let best = null, bd = r;
    for (let dy = -r; dy <= r; dy += 3) for (let dx = -r; dx <= r; dx += 3) {
      const x = px + dx | 0, y = py + dy | 0, d = Math.hypot(dx, dy);
      if (d < bd && isWater(x, y)) { bd = d; best = { x, y }; }
    }
    return best;
  };

  props.sort((a, b) => a.sy - b.sy);
  const lighting = { mode: 'outdoor', glowMax: 0.95, glowOffset: 0.14 };
  const weather = { type: 'four_seasons', initial: 'spring_calm', autoCycle: true };
  return {
    get ground() { return grounds.winter; }, grounds, props, solids, glows, lighting, weather, door, cafeDoor, cafeYard, buildDoor, buildingDoors: [], noBuild, bushSpots, board, livestockShop, stations, silo, well,
    trough, troughs, pens, puddles, cave, beds, ponds: TERRAIN.pools, coast: Int16Array.from(TERRAIN.coast, (x, y) => (y >= 1052 && y < 1200 ? 0 : x)), canTill, waterNear, shopDoors, benches,
  };
}
