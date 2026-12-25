// Ảnh nào trong HOUSES thuộc sân trại. Dùng chung lúc chạy (packs.js) và lúc build (scripts/build.mjs
// gộp ảnh khởi động), nên file này không được import gì.
export const SHOP_IMAGES = [/^beer_/];

const NOT_IN_WORLD = [
  /^cpi_/, // trong nhà
  ...SHOP_IMAGES,
  /^jps_/, // phố cổ Nhật
  /^mktw_/, // chợ làng
  /^hns_/, // phố Golden Palace
  /^gh_/, // trong nhà kính
  // không cần làm texture: ảnh chỉ dùng cho <img> của giao diện, hoặc nền sân vẽ thẳng lên canvas
  /^office_player_avt$/, /^hill_ground_/,
];

export const inWorld = key => !NOT_IN_WORLD.some(re => re.test(key));
