// Sân hiên quán cà phê đi liền với căn quán: dựng quán là có sân, phá quán là mất cả sân.
// Đúng bố cục bản chơi riêng (assets/codixel_cafe): mọi số dưới đây là toạ độ của cảnh đó,
// trong đó cửa quán ở x = 150 và chân tường ở y = 162. Bàn ghế do scenes/world/cafe.js vẽ.
import { doorDx } from './logHouses.js';

// owner: 'map' là quán có sẵn, còn lại là uid của quán mua. (cx, base) là giữa chân nhà.
export function buildCafeYard(cx, base, owner) {
  const props = [], solids = [], glows = [];
  const dx = cx + doorDx('house_cafe') - 150, dy = base - 162, X = x => x + dx, Y = y => y + dy;
  const block = (x, y, w, h) => { const r = { x: X(x), y: Y(y), w, h, cafeOf: owner }; solids.push(r); return r; };
  // thứ tự mở bàn: ba bộ đầu có sẵn, sau đó mua lần lượt
  const sets = [['red', 46, 192], ['moss', 258, 192], ['moss', 226, 249], ['moss', 104, 249], ['red', 320, 249], ['red', 336, 192], ['red', 40, 249]]
    .map(([cloth, x, y]) => ({ cloth, x: X(x), y: Y(y), solid: block(x - 30, y - 10, 60, 10) }));
  const yard = {
    owner, x: cx, base, sets, gate: X(151), aisle: Y(208), home: { x: X(170), y: Y(178) }, road: { x: X(20), y: Y(284) },
    counter: { x: cx + 60, y: base + 10 }, lot: { x: X(2), y: base - 24, w: 384, h: 160, cafeOf: owner },
    // phần sàn gỗ: bấm búa vào đây là phá cả quán
    box: { x: X(5), y: Y(150), width: 378, height: 126 },
  };
  const piece = (tex, x, y, floor, scale = 1) => {
    const o = { img: { width: 1, height: 1 }, tex, scale, x: Math.round(X(x) - 0.5), y: Math.round(Y(y) - 1), sy: Y(y), fixed: true, depth: Y(floor ?? y), cafeOf: owner };
    props.push(o);
    return o;
  };
  const deck = piece('cafe_deck', 192, 270); deck.isGround = true; deck.depth = -1200;
  const fence = (o, ...s) => Object.assign(o, { solids: s });
  fence(piece('cafe_fence_back_l', 39, 164, 162), block(8, 156, 60, 6));
  fence(piece('cafe_fence_back_r', 352, 164, 162), block(324, 156, 54, 6));
  fence(piece('cafe_fence_side', 8, 268, 157), block(5, 156, 5, 112));
  fence(piece('cafe_fence_side', 378, 268, 157), block(374, 156, 5, 112));
  fence(piece('cafe_fence_front_l', 66, 271, 269), block(6, 263, 120, 6));
  fence(piece('cafe_fence_front_r', 277, 271, 269), block(176, 263, 202, 6));
  for (const x of [126, 174]) fence(piece('cafe_gate_post', x, 274, 272));
  for (const x of [90, 213]) { piece('cafe_lamp', x, 188, 184).solid = block(x - 4, 178, 8, 6); glows.push({ x: X(x), y: Y(140), r: 30, c: 1, cafeOf: owner }); }
  piece('cafe_plant', 66, 174, 170).solid = block(58, 164, 16, 6);
  piece('cafe_plant_flower', 329, 172, 168).solid = block(321, 162, 16, 6);
  piece('cafe_cat_ginger', 122, 182, 176); piece('cafe_cat_grey', 188, 273, 270);
  for (const [tex, x, y, scale] of [['animal_vang_sit', 273, 250, 0.7], ['animal_bong_sleep', 96, 194, 0.7], ['animal_mia', 356, 273, 0.65], ['animal_dau_ngoi', 364, 249, 0.65]]) piece(tex, x, y, y, scale);
  return { yard, props, solids, glows };
}
