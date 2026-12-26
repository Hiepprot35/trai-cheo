// Ảnh nào trong HOUSES thuộc sân trại. Dùng chung lúc chạy (packs.js) và lúc build (scripts/build.mjs
// gộp ảnh khởi động), nên file này không được import gì.
export const SHOP_IMAGES = [/^beer_/];

const NOT_IN_WORLD = [
  /^cpi_/, // trong nhà
  ...SHOP_IMAGES,
  /^jps_/, // phố cổ Nhật
  /^mktw_/, // chợ làng
  /^hns_/, // phố Golden Palace
  /^kyo_/, // Kyoto
  /^grk_/, // Hy Lạp cổ
  /^prop_(olive_tree|cypress|amphora|marble|market_stall|red_bridge|boat|sail_ship)/, // đồ chung chỉ map xa dùng
  /^ldn_/, // phố London
  /^gh_/, // trong nhà kính
  /^wld_/, // nền 2 map rừng núi
  /^prop_(giant_tree|world_tree|boulder|fallen_log|tall_fir|birch_tree|broad_tree|fern|red_mushrooms|tent|campfire|wood_bridge|rope_bridge|mountain_shrine)/, // đồ rừng núi
  /^(mnl|mon)_/, // 3 tầng phiêu lưu và quái
  // không cần làm texture: ảnh chỉ dùng cho <img> của giao diện, hoặc nền sân vẽ thẳng lên canvas
  /^office_player_avt$/, /^hill_ground_/,
];

export const inWorld = key => !NOT_IN_WORLD.some(re => re.test(key));
