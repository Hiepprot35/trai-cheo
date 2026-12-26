// Đồ trong nhà kính (Bước 3). furnish() -> { sprites, props, solids, shadows }
// Đồ hình học dựng bằng code; chậu, cây, bao đất lấy từ asset có sẵn (src/ là bản PNG của chúng).
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const { POT, HEAP, bedSoil } = require('../codixel_soil/pots.cjs');   // chậu đầy đất, đất luống, ụn đất ở gốc
const rgb = h => P.col([1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const ramp = (...a) => a.map(rgb);
const OAK = ramp('#4a3040', '#80543e', '#a87750', '#c59a66', '#dfbc82', '#f4dfae');   // như khung phòng
const CLAY = ramp('#4e2a32', '#80402f', '#a85c3c', '#c67a4c', '#de9c66');
const DIRT = ramp('#3a262a', '#4c3430', '#614437', '#775642', '#8e6b50');
const METAL = ramp('#2f3448', '#566078', '#7e8ca2', '#aab8c8', '#dce8ee');
const STONE = ramp('#4a3040', '#53465a', '#726a72', '#938c86', '#b5ae9a', '#cfc6a8');
const WATER = ramp('#2c5870', '#3f7e90', '#5fa4ae', '#98d0d0', '#e0f4ee');
const LEAF = ramp('#1f4534', '#2f6436', '#4c8a34', '#76ac38', '#a8cc4c');
const WICK = ramp('#4a3040', '#7a5236', '#a67a46', '#c9a05e', '#e2c47e');
// ảnh vốn là PNG thì đọc thẳng trong assets/images; ảnh webp mới cần bản PNG ở src/
const IMAGES = path.join(__dirname, '..', 'images');
const SRC = n => P.load(n === 'plants_sheet' ? path.join(IMAGES, 'sheets', 'Plants.png')
  : n.startsWith('srw_mkt_') ? path.join(IMAGES, 'props', 'srw_market', n + '.png') : path.join(__dirname, 'src', n + '.png'));

const art = (w, h) => new P.Buf(w, h);
const box = (b, x, y, w, h, c) => b.rect(x, y, x + w, y + h, c);
const paste = (dst, src, x, y) => {                     // góc trên-trái
  for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) { const c = src.px[j * src.w + i]; if ((c >>> 24) > 127) dst.pset(x + i, y + j, c); }
};
const stand = (dst, src, cx, base) => paste(dst, src, Math.round(cx - src.w / 2), base - src.h);   // theo điểm chân
const lined = (b, r) => P.selout(b, r[1], r[0]);

/* ---------- đồ nhỏ ---------- */
function pot(w, h) {
  const b = art(w, h);
  box(b, 0, 0, w, 3, CLAY[3]); box(b, 0, 0, w, 1, CLAY[4]); box(b, w - 2, 0, 2, 3, CLAY[2]); box(b, 1, 1, w - 2, 1, DIRT[1]);
  for (let y = 3; y < h; y++) {
    const inset = 1 + ((y - 3) * 2 / Math.max(1, h - 3) | 0), ww = w - inset * 2;
    box(b, inset, y, ww, 1, CLAY[2]); box(b, inset, y, 2, 1, CLAY[3]); box(b, inset + ww - 2, y, 2, 1, CLAY[1]);
  }
  box(b, 2, 3, w - 4, 1, CLAY[1]);
  return lined(b, CLAY);
}
const planted = (plant, w, h, sink = 3) => {            // cụm cây có sẵn cắm vào chậu đất nung
  const p = pot(w, h), b = art(Math.max(plant.w, p.w), plant.h + p.h - sink);
  stand(b, plant, b.w / 2, plant.h); stand(b, p, b.w / 2, b.h);
  return b;
};
function wateringCan() {
  const b = art(17, 12);
  box(b, 6, 3, 8, 9, METAL[2]); box(b, 6, 3, 2, 9, METAL[3]); box(b, 12, 3, 2, 9, METAL[1]); box(b, 6, 3, 8, 1, METAL[4]); box(b, 6, 9, 8, 1, METAL[1]);
  for (let i = 0; i < 5; i++) box(b, 5 - i, 8 - i, 2, 2, METAL[i < 3 ? 2 : 3]);
  box(b, 0, 2, 2, 4, METAL[3]); box(b, 0, 2, 1, 4, METAL[4]);
  box(b, 8, 0, 6, 1, METAL[3]); box(b, 7, 1, 1, 2, METAL[3]); box(b, 14, 1, 1, 2, METAL[2]); box(b, 15, 3, 1, 5, METAL[2]); box(b, 14, 8, 1, 1, METAL[1]);
  return lined(b, METAL);
}
function spray() {
  const b = art(8, 12);
  box(b, 1, 5, 5, 7, WATER[2]); box(b, 1, 5, 1, 7, WATER[3]); box(b, 5, 5, 1, 7, WATER[1]); box(b, 2, 7, 1, 2, WATER[4]);
  box(b, 2, 3, 3, 2, METAL[3]); box(b, 1, 0, 5, 3, CLAY[2]); box(b, 1, 0, 5, 1, CLAY[4]); box(b, 6, 1, 2, 1, CLAY[2]); box(b, 5, 3, 1, 2, CLAY[1]);
  return lined(b, METAL);
}
function seedTray() {
  const b = art(19, 9);
  box(b, 0, 1, 19, 8, DIRT[0]); box(b, 0, 1, 19, 1, OAK[3]);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    box(b, 1 + i * 4 + (i > 1 ? 1 : 0), 3 + j * 3, 3, 2, DIRT[2]);
    b.pset(2 + i * 4 + (i > 1 ? 1 : 0), 2 + j * 3, LEAF[3 + ((i + j) % 2)]); b.pset(2 + i * 4 + (i > 1 ? 1 : 0), 3 + j * 3, LEAF[2]);
  }
  return b;
}
function trowel() {
  const b = art(14, 9);
  for (let i = 0; i < 5; i++) { box(b, i, i + 1, 2, 2, OAK[3]); b.pset(i + 1, i + 1, OAK[4]); }
  box(b, 5, 5, 2, 2, METAL[1]);
  for (const [y, x, w] of [[3, 8, 3], [4, 7, 6], [5, 7, 7], [6, 7, 6], [7, 8, 3]]) box(b, x, y, w, 1, METAL[2]);
  box(b, 8, 4, 4, 1, METAL[4]); box(b, 8, 6, 4, 1, METAL[1]);
  return lined(b, METAL);
}
function pile() {                                        // chồng chậu rỗng
  const b = art(14, 18), a = pot(12, 8);
  stand(b, a, 7, 18); stand(b, a, 7, 14); stand(b, a, 7, 10);
  return b;
}

/* ---------- đồ lớn ---------- */
function bed(w = 96) {                                   // w x 32 trên sàn, thành cao 6
  const b = art(w, 39);
  box(b, 0, 0, w, 32, OAK[0]); box(b, 1, 1, w - 2, 30, OAK[3]); box(b, 1, 1, w - 2, 1, OAK[5]); box(b, 1, 1, 1, 30, OAK[4]);
  box(b, w - 2, 2, 1, 29, OAK[2]); box(b, 3, 3, w - 6, 26, OAK[0]);
  paste(b, bedSoil(w), 4, 4);                             // hai hàng đánh luống
  box(b, 0, 31, w, 8, OAK[0]); box(b, 1, 32, w - 2, 6, OAK[2]); box(b, 1, 32, w - 2, 1, OAK[4]); box(b, 1, 35, w - 2, 1, OAK[1]);
  for (const x of w > 64 ? [1, 31, 63, w - 5] : [1, w - 5]) { box(b, x, 32, 4, 6, OAK[3]); box(b, x, 32, 4, 1, OAK[5]); box(b, x + 3, 32, 1, 6, OAK[1]); b.pset(x + 1, 34, OAK[0]); }
  return b;
}
function bench() {                                       // bàn ươm 80x16, mặt cao 12; đồ để trên mặt
  const b = art(82, 46), top = 18;
  box(b, 1, top, 80, 15, OAK[0]); box(b, 2, top + 1, 78, 13, OAK[3]); box(b, 2, top + 1, 78, 1, OAK[5]);
  for (const y of [top + 5, top + 10]) box(b, 2, y, 78, 1, OAK[2]);
  box(b, 1, top + 15, 80, 4, OAK[0]); box(b, 2, top + 15, 78, 3, OAK[2]); box(b, 2, top + 15, 78, 1, OAK[4]);
  for (const x of [3, 75]) { box(b, x, top + 19, 5, 9, OAK[0]); box(b, x + 1, top + 19, 3, 8, OAK[2]); box(b, x + 1, top + 19, 1, 8, OAK[4]); }
  box(b, 8, top + 23, 67, 3, OAK[0]); box(b, 8, top + 23, 67, 2, OAK[1]); box(b, 8, top + 23, 67, 1, OAK[3]);
  stand(b, pot(10, 9), 20, top + 24); stand(b, pot(8, 7), 31, top + 24); stand(b, pot(10, 9), 56, top + 24); stand(b, pot(8, 7), 67, top + 24);
  stand(b, pile(), 13, top + 9); stand(b, seedTray(), 30, top + 10); stand(b, wateringCan(), 53, top + 11); stand(b, spray(), 72, top + 9);
  paste(b, trowel(), 34, top + 5); box(b, 62, top + 8, 7, 3, DIRT[2]); box(b, 63, top + 7, 4, 1, DIRT[3]); b.pset(60, top + 11, DIRT[3]); b.pset(70, top + 11, DIRT[2]);
  return b;
}
function plantStand(kinds) {                             // kệ bậc thang 3 tầng, chân đế 48x14
  const b = art(50, 58), shelf = (y, x, w) => {
    box(b, x, y, w, 6, OAK[0]); box(b, x + 1, y + 1, w - 2, 2, OAK[4]); box(b, x + 1, y + 1, w - 2, 1, OAK[5]); box(b, x + 1, y + 3, w - 2, 2, OAK[2]);
  };
  for (const x of [4, 43]) { box(b, x - 1, 18, 5, 40, OAK[0]); box(b, x, 18, 3, 39, OAK[2]); box(b, x, 18, 1, 39, OAK[4]); }
  const items = k => ({
    herbs: () => SRC('cpi_bowl_herbs'), sprout: () => SRC('cpi_plant_pot'), vase: () => SRC('cpi_vase'),
    daisy: () => planted(SRC('prop_flowers_daisy'), 12, 9, 5), lav: () => planted(SRC('prop_flowers_lavender'), 12, 9, 5), pot: () => pot(11, 10),
  })[k]();
  [[22, 6, 38], [37, 2, 46], [51, 0, 50]].forEach(([y, x, w], row) => {
    shelf(y, x, w);
    kinds[row].forEach((k, i) => stand(b, items(k), x + (w * (i + .5)) / kinds[row].length, y + 3));
  });
  return b;
}
function tank() {                                        // bể đá 48x16, cao 12; vòi đồng trên vách
  const b = art(50, 52), top = 24;
  box(b, 34, 0, 4, 16, CLAY[0]); box(b, 35, 0, 2, 16, CLAY[3]); box(b, 35, 0, 1, 16, CLAY[4]);      // ống đồng
  box(b, 25, 13, 12, 5, CLAY[0]); box(b, 26, 14, 10, 3, CLAY[2]); box(b, 26, 14, 10, 1, CLAY[4]); box(b, 25, 17, 4, 4, CLAY[0]); box(b, 26, 17, 2, 3, CLAY[2]);
  box(b, 31, 9, 8, 3, CLAY[0]); box(b, 32, 10, 6, 1, CLAY[4]);                                       // tay vặn
  b.pset(27, 23, WATER[3]); b.pset(27, 24, WATER[4]); b.pset(27, 27, WATER[3]);
  box(b, 1, top, 48, 16, STONE[0]); box(b, 2, top + 1, 46, 14, STONE[4]); box(b, 2, top + 1, 46, 1, STONE[5]);
  box(b, 6, top + 4, 38, 9, STONE[1]); box(b, 6, top + 5, 38, 8, WATER[2]); box(b, 6, top + 5, 38, 2, WATER[1]);
  box(b, 24, top + 8, 7, 1, WATER[4]); box(b, 22, top + 10, 11, 1, WATER[3]); box(b, 10, top + 11, 8, 1, WATER[3]); box(b, 36, top + 7, 5, 1, WATER[3]);
  box(b, 1, top + 16, 48, 12, STONE[0]); box(b, 2, top + 16, 46, 11, STONE[2]); box(b, 2, top + 16, 46, 1, STONE[3]);
  for (const [x, y] of [[13, 17], [29, 17], [40, 17], [7, 22], [21, 22], [35, 22]]) box(b, x, top + y, 1, 5, STONE[1]);
  box(b, 2, top + 21, 46, 1, STONE[1]);
  for (const [x, y, w] of [[4, 26, 7], [5, 25, 4], [38, 26, 8], [41, 25, 3], [18, 15, 3]]) box(b, x, top + y, w, 1, LEAF[w > 5 ? 2 : 3]);
  return b;
}
function basket(bush, seed) {                            // giỏ mây treo xà: lá lấy từ bụi cây có sẵn
  const b = art(32, 52), rnd = P.rng(seed);
  const leaf = SRC(bush), bb = P.trim(leaf, 0);
  for (let i = 0; i < 9; i++) { b.pset(15 - i, i + 1, WICK[2]); b.pset(16 + i, i + 1, WICK[1]); }  // hai dây
  box(b, 15, 0, 2, 2, METAL[2]);
  paste(b, P.crop(bb, 0, 0, bb.w, 15), 16 - (bb.w >> 1), 11);
  box(b, 6, 23, 20, 3, WICK[0]); box(b, 7, 23, 18, 2, WICK[3]); box(b, 7, 23, 18, 1, WICK[4]);
  for (let y = 26; y < 33; y++) {
    const inset = 7 + ((y - 26) >> 1); box(b, inset, y, 32 - inset * 2, 1, WICK[2]);
    for (let x = inset + ((y % 2) * 2); x < 32 - inset; x += 4) box(b, x, y, 2, 1, WICK[3]);
    b.pset(inset, y, WICK[4]); b.pset(31 - inset, y, WICK[1]);
  }
  box(b, 10, 33, 12, 1, WICK[0]);
  const strand = (x, y, n) => {                          // dây leo rủ, lá so le
    for (let i = 0; i < n; i++) {
      const sx = x + Math.round(Math.sin(i / 3 + x) * 1.2), side = (i >> 2) % 2 ? 1 : -1;
      b.pset(sx, y + i, LEAF[1]);
      if (i % 4 === 1) {
        const lx = sx + (side > 0 ? 1 : -4), c = 2 + (rnd() * 2 | 0);
        box(b, lx, y + i - 1, 4, 4, LEAF[0]); box(b, lx, y + i, 4, 2, LEAF[c]); box(b, lx + 1, y + i - 1, 2, 4, LEAF[c]); b.pset(lx + 1, y + i, LEAF[4]);
      }
    }
  };
  strand(6, 23, 22); strand(13, 29, 11); strand(26, 23, 27); strand(20, 30, 9);
  return b;
}

function furnish() {
  const sprites = {}, props = [], solids = [], shadows = [];
  const add = (name, buf) => (sprites[name] = sprites[name] || buf);
  // prop theo điểm chân (cx, base); sy = độ sâu vẽ; solid và bóng tính từ chân đế
  const put = (name, buf, cx, base, o = {}) => {
    add(name, buf);
    const b = sprites[name];
    props.push({ name, x: Math.round(cx - b.w / 2), y: base - b.h, sy: o.sy ?? base });
    if (o.w) { if (o.solid !== false) solids.push({ x: cx - o.w / 2, y: base - o.d, w: o.w, h: o.d }); shadows.push({ x: cx - o.w / 2, y: base - o.d, w: o.w, h: o.d, round: o.round }); }
  };
  // sát vách sau
  put('gh_bench', bench(), 72, 80, { w: 80, d: 17 });
  put('srw_mkt_barrel', SRC('srw_mkt_barrel'), 24, 80, { w: 16, d: 12, round: true });
  put('gh_sack', P.crop(SRC('cpi_sacks'), 0, 0, 18, 22), 119, 80, { w: 14, d: 10, round: true });
  put('gh_stand_a', plantStand([['daisy', 'vase'], ['herbs', 'sprout', 'herbs'], ['pot', 'lav', 'herbs']]), 152, 80, { w: 48, d: 14 });
  put('gh_stand_b', plantStand([['sprout', 'lav'], ['daisy', 'herbs', 'vase'], ['herbs', 'pot', 'daisy']]), 264, 80, { w: 48, d: 14 });
  put('srw_mkt_table_flower', SRC('srw_mkt_table_flower'), 317, 80, { w: 42, d: 16 });
  put('gh_tank', tank(), 367, 80, { w: 48, d: 17 });
  put('srw_mkt_bucket_water', SRC('srw_mkt_bucket_water'), 390, 98, { w: 14, d: 10, round: true });
  // giỏ treo từ xà (không chặn đường)
  put('gh_basket_a', basket('cx_bush_summer_0', 3), 48, 52, { sy: 62 });
  put('gh_basket_b', basket('cx_bush_summer_1', 11), 112, 52, { sy: 62 });
  put('gh_basket_a', sprites.gh_basket_a, 304, 52, { sy: 62 });
  put('gh_basket_b', sprites.gh_basket_b, 368, 52, { sy: 62 });
  // bốn luống và cây (cây tách riêng để sau này gieo/thu hoạch)
  const box4 = [[64, 112], [256, 112], [64, 176], [256, 176]], soil = bed();
  for (const [x, y] of box4) put('gh_bed', soil, x + 48, y + 33, { w: 96, d: 33, solid: false, sy: y + 32 });
  for (const [x, y] of box4) solids.push({ x, y, w: 96, h: 32 });
  const sheet = SRC('plants_sheet'), crop = (sx, sy, w, h) => P.trim(P.crop(sheet, sx, sy, w, h), 0);
  const C = { chili: crop(64, 96, 32, 32), broccoli: crop(64, 208, 32, 32), cauli: crop(64, 128, 32, 32), radish: crop(176, 400, 16, 32), onion: crop(176, 368, 16, 32), sprout: crop(0, 96, 32, 32) };
  const rows = ([x, y], kinds, per) => [0, 1].forEach(row => {
    for (let i = 0; i < per; i++) {
      const name = kinds[(i + row) % kinds.length];
      put('gh_crop_' + name, C[name], x + 4 + (88 * (i + .5)) / per, y + 14 + row * 13, { sy: y + 32.1 + row * .1 });
    }
  });
  rows(box4[0], ['cauli', 'broccoli'], 4); rows(box4[1], ['chili'], 3); rows(box4[2], ['radish', 'onion'], 6); rows(box4[3], ['sprout'], 6);
  // chậu dọc hai vách (chân đế 16 px sát vách, chừa đủ 2 ô lối đi)
  const tall = SRC('srw_mkt_plant_tall');
  for (const [cx, base] of [[24, 134], [24, 198], [392, 180]]) put('srw_mkt_plant_tall', tall, cx, base, { w: 15, d: 10, round: true });
  put('cpi_plant_pot', SRC('cpi_plant_pot'), 24, 110, { w: 14, d: 9, round: true });
  put('gh_pot_herbs', planted(SRC('prop_flowers_lavender'), 14, 11, 6), 24, 162, { w: 14, d: 10, round: true });
  put('gh_pot_daisy', planted(SRC('prop_flowers_daisy'), 14, 11, 6), 392, 144, { w: 14, d: 10, round: true });
  put('gh_pot_pile', pile(), 392, 116, { w: 14, d: 9, round: true });
  put('cafe_plant', SRC('cafe_plant'), 24, 240, { w: 16, d: 11, round: true });
  put('cafe_plant_flower', SRC('cafe_plant_flower'), 392, 214, { w: 16, d: 11, round: true });
  put('cpi_stool_front', SRC('cpi_stool_front'), 388, 236, { w: 12, d: 8, round: true });
  return { sprites, props, solids, shadows };
}
// từng món riêng cho kho đồ trong game (bố cục mặc định nằm ở src/systems/placement/greenhouseItems.js)
const items = () => ({
  gh_bed: bed(96), gh_bed_small: bed(48), gh_bench: bench(), gh_stand: plantStand([[], [], []]), gh_tank: tank(),
  gh_basket_a: basket('cx_bush_summer_0', 3), gh_basket_b: basket('cx_bush_summer_1', 11),
  gh_sack: P.crop(SRC('cpi_sacks'), 0, 0, 18, 22), gh_pot_pile: pile(), gh_pot_soil: POT, gh_heap_s: HEAP.s, gh_heap_m: HEAP.m,
  gh_pot_daisy: planted(SRC('prop_flowers_daisy'), 12, 9, 5), gh_pot_lav: planted(SRC('prop_flowers_lavender'), 12, 9, 5),
});
module.exports = { furnish, items };
