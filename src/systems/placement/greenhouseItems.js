// Đồ nhà kính bán ở tiệm nội thất, chỉ đặt được trong nhà kính, và cách bày mặc định.
// Toạ độ của một món là điểm giữa đáy chân đế (w x h). dy: ảnh thò xuống dưới chân đế bao nhiêu px.
// cells: ô trồng cây, toạ độ là chỗ chân thân chạm đất; slots: chỗ kê chậu nhỏ; small: chậu kê được lên slot; wall: treo trên vách sau.

const gh = (id, name, desc, price, w, h, extra = {}) =>
  ({ id, tex: extra.tex || id, name, desc, price, w, h, cat: 'garden', catLabel: 'Nhà kính', gh: true, walkable: false, ...extra });
const grid = (xs, ys) => ys.flatMap(y => xs.map(x => [x, y]));

export const GH_ITEMS = [
  gh('gh_bed', 'Luống đất lớn', 'Luống gỗ rộng, trồng được 8 cây', 240, 96, 32, { dy: 1, cells: grid([-33, -11, 11, 33], [-24, -13]) }),
  gh('gh_bed_small', 'Luống đất nhỏ', 'Luống gỗ gọn, trồng được 4 cây', 130, 48, 32, { dy: 1, cells: grid([-11, 11], [-24, -13]) }),
  gh('gh_pot_soil', 'Chậu trồng đất nung', 'Trồng được 1 cây, kê lên kệ hay bàn cũng được', 25, 12, 9, { small: true, cells: [[0, -10]] }),
  gh('gh_stand', 'Kệ hoa ba tầng', 'Kệ sồi bậc thang, kê được 8 chậu', 180, 48, 14, {
    slots: [[-10, -33], [9, -33], [-15, -18], [0, -18], [15, -18], [-17, -4], [0, -4], [17, -4]],
  }),
  gh('gh_table', 'Bàn kê chậu', 'Bàn gỗ thấp, kê được 4 chậu', 130, 44, 18, { tex: 'srw_mkt_table_wood', slots: [[-11, -24], [11, -24], [-11, -11], [11, -11]] }),
  gh('gh_pot_daisy', 'Chậu cúc', 'Cúc vàng trắng trong chậu đất nung', 55, 14, 10, { small: true }),
  gh('gh_pot_lav', 'Chậu oải hương', 'Oải hương tím thơm nhẹ', 55, 14, 10, { small: true }),
  gh('gh_herbs', 'Bát rau thơm', 'Rau thơm xanh mướt', 35, 14, 9, { small: true, tex: 'cpi_bowl_herbs' }),
  gh('gh_sprout', 'Chậu cây mầm', 'Mầm non vừa nhú', 30, 14, 9, { small: true, tex: 'cpi_plant_pot' }),
  gh('gh_vase', 'Bình hoa nhỏ', 'Một cành hoa cắm bình gốm xanh', 40, 10, 8, { small: true, tex: 'cpi_vase' }),
  gh('gh_pot_pile', 'Chồng chậu rỗng', 'Chậu đất nung xếp chồng', 20, 14, 9, { small: true }),
  gh('gh_tall', 'Chậu lưỡi hổ', 'Cây cao lá nhọn', 70, 15, 10, { tex: 'srw_mkt_plant_tall' }),
  gh('gh_bush', 'Chậu cây lá tròn', 'Cây cảnh lớn lá dày', 90, 16, 11, { tex: 'cafe_plant' }),
  gh('gh_bush_flower', 'Chậu cây ra hoa', 'Cây cảnh lớn lấm tấm hoa', 110, 16, 11, { tex: 'cafe_plant_flower' }),
  gh('gh_flower_table', 'Khay hoa', 'Bàn bày sẵn nhiều chậu hoa nhỏ', 200, 42, 16, { tex: 'srw_mkt_table_flower' }),
  gh('gh_bench', 'Bàn ươm cây', 'Bàn làm vườn có khay hạt, bình tưới, xẻng', 220, 80, 16),
  gh('gh_tank', 'Bể nước', 'Bể đá có vòi đồng: cầm Bình tưới bấm E để múc đầy', 250, 48, 16, { water: true }),
  gh('gh_barrel', 'Thùng gỗ', 'Thùng hứng nước', 60, 16, 12, { tex: 'srw_mkt_barrel' }),
  gh('gh_bucket', 'Xô nước', 'Xô gỗ đầy nước', 40, 14, 10, { tex: 'srw_mkt_bucket_water' }),
  gh('gh_sack', 'Bao đất', 'Đất trồng trong bao bố', 30, 14, 10),
  gh('gh_stool', 'Ghế đẩu', 'Ghế thấp để ngồi tỉa cây', 35, 12, 8, { tex: 'cpi_stool_front' }),
  gh('gh_basket_a', 'Giỏ dây leo', 'Giỏ mây treo vách sau', 80, 24, 8, { wall: true }),
  gh('gh_basket_b', 'Giỏ dây leo rậm', 'Giỏ mây treo vách sau, lá dày hơn', 80, 24, 8, { wall: true }),
];

// kiểu nền của nhà kính (vẽ ở assets/codixel_greenhouse/room.cjs); nền đầu tiên có sẵn
const floor = (id, name, desc, price) => ({ id, name, desc, price, tex: id === 'flag' ? 'gh_room' : `gh_floor_${id}` });
export const GH_FLOORS = [
  floor('flag', 'Đá ghép', 'Đá phiến ghép và lối gạch giữa nhà, có sẵn', 0),
  floor('slate', 'Đá phiến xám', 'Phiến đá vuông xám mát, ghép so le', 300),
  floor('cobble', 'Sỏi cuội', 'Sỏi tròn ghép sát như sân vườn xưa', 250),
  floor('brick', 'Gạch nung', 'Gạch đỏ xếp so le khắp nhà', 250),
  floor('wood', 'Ván gỗ', 'Ván dài màu mật ong, ấm chân', 350),
  floor('tile', 'Gạch bông', 'Ô kem xen xanh cốm, có hoa nhỏ', 400),
  floor('lawn', 'Thảm cỏ, lối đá', 'Cỏ xanh và lối đá bước giữa nhà', 300),
];

const DAISY = 'gh_pot_daisy', LAV = 'gh_pot_lav', HERB = 'gh_herbs', SPR = 'gh_sprout', VASE = 'gh_vase', POT = 'gh_pot_soil';
const BED_CELLS = 8;
const bedOf = kinds => Array.from({ length: BED_CELLS }, (_, i) => kinds[(i + (i >> 2)) % kinds.length]);

// bố cục mặc định, được tặng kèm nhà kính; dời, cất hay mua thêm đều được
export const GH_DEFAULT = [
  ['gh_bench', 72, 80], ['gh_barrel', 24, 80], ['gh_sack', 119, 80],
  ['gh_stand', 152, 80, { pots: [DAISY, VASE, HERB, SPR, HERB, POT, LAV, HERB] }],
  ['gh_stand', 264, 80, { pots: [SPR, LAV, DAISY, HERB, VASE, HERB, POT, DAISY] }],
  ['gh_flower_table', 317, 80], ['gh_tank', 367, 80], ['gh_bucket', 390, 98],
  ['gh_basket_a', 48, 52], ['gh_basket_b', 112, 52], ['gh_basket_a', 304, 52], ['gh_basket_b', 368, 52],
  ['gh_bed', 112, 144, { crops: bedOf(['cauliflower', 'broccoli']), ripe: true }],
  ['gh_bed', 304, 144, { crops: bedOf(['chili']), ripe: true }],
  ['gh_bed', 112, 208, { crops: bedOf(['radish', 'onion']), ripe: true }],
  ['gh_bed', 304, 208, { crops: bedOf(['chili']) }],
  ['gh_tall', 24, 134], ['gh_tall', 24, 198], ['gh_tall', 392, 180],
  ['gh_sprout', 24, 110], ['gh_pot_lav', 24, 162], ['gh_pot_daisy', 392, 144], ['gh_pot_pile', 392, 116],
  ['gh_bush', 24, 240], ['gh_bush_flower', 392, 214], ['gh_stool', 388, 236],
];
