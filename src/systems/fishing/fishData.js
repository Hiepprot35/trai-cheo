// Các loài câu được ở bãi biển. Dữ liệu thuần, không import gì.
//   weight  tỉ lệ cắn câu        rare   loài hiếm: đầu cầu tàu cắn nhiều hơn
//   hits    số lần canh trúng vạch để kéo lên (0: kéo phát lên luôn)
//   zone    bề rộng vùng xanh (0..1)    speed  tốc độ con trỏ (vòng/giây)
//   cm      cỡ cá ngắn nhất và dài nhất
export const FISH = [
  { id: 'fish_com', name: 'Cá cơm', sell: 4, weight: 26, hits: 1, zone: .34, speed: .7, cm: [6, 12], desc: 'Bé xíu, bơi cả đàn gần bờ' },
  { id: 'fish_nuc', name: 'Cá nục', sell: 7, weight: 22, hits: 2, zone: .32, speed: .75, cm: [15, 28], desc: 'Cá biển quen mặt, kho tiêu rất bắt cơm' },
  { id: 'fish_noc', name: 'Cá nóc', sell: 12, weight: 10, hits: 2, zone: .28, speed: .85, cm: [10, 22], desc: 'Phồng tròn khi giận, chỉ để ngắm' },
  { id: 'fish_muc', name: 'Mực ống', sell: 14, weight: 12, hits: 2, zone: .28, speed: .9, cm: [14, 34], desc: 'Mực tươi, nướng sa tế thơm lừng' },
  { id: 'fish_hong', name: 'Cá hồng', sell: 16, weight: 11, hits: 2, zone: .26, speed: .9, cm: [24, 50], desc: 'Vảy đỏ au, hấp gừng ngon tuyệt' },
  { id: 'fish_thu', name: 'Cá thu', sell: 20, weight: 9, hits: 3, zone: .26, speed: .95, cm: [32, 70], desc: 'Thân dài, lưng vằn xanh' },
  { id: 'fish_ngu', name: 'Cá ngừ', sell: 40, weight: 4, rare: true, hits: 3, zone: .22, speed: 1.05, cm: [50, 110], desc: 'Khoẻ, kéo mỏi cả tay' },
  { id: 'fish_map', name: 'Cá mập con', sell: 70, weight: 2, rare: true, hits: 4, zone: .21, speed: 1.1, cm: [60, 120], desc: 'Lạc đàn vào gần bờ, nhớ giữ tay' },
  { id: 'fish_vang', name: 'Cá ánh kim', sell: 150, weight: .7, rare: true, hits: 4, zone: .18, speed: 1.2, cm: [20, 40], desc: 'Vảy lấp lánh như nắng, cả làng hiếm ai thấy' },
  { id: 'fish_ung', name: 'Ủng cũ', sell: 1, weight: 6, hits: 0, zone: 0, speed: 0, cm: [26, 30], desc: 'Không phải cá. Ai đó làm rơi từ lâu lắm rồi' },
];

// chọn một loài; deep = đang đứng ở đầu cầu tàu, nước sâu
export function rollFish(deep, random = Math.random) {
  const weights = FISH.map(f => f.weight * (deep && f.rare ? 2.5 : 1));
  let r = random() * weights.reduce((a, b) => a + b, 0);
  return FISH.find((f, i) => (r -= weights[i]) < 0) || FISH[0];
}
