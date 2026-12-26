// Đồ trên map có cử động gì, tra theo TÊN ảnh. ThingLayer đọc bảng này khi vật vào sổ (sân trại lẫn map phố).
// Dòng khớp đầu tiên thắng.
//   bush    đi qua được, rung và bung lá; leaves: mùa lấy màu lá cố định (bỏ trống thì theo mùa đang chơi)
//   sway    đung đưa theo gió: amp px ngọn lệch, still phần gốc đứng yên, bend độ cong
//   fall    rụng lá (mùa đông thì thôi): variants loại lá của wx_leaf, rate số lá mỗi giây
export const BEHAVIORS = [
  { match: /^(cx_(bush|flower)|cp_bush)_/, bush: true },
  { match: /^jps_shrub_/, bush: true, leaves: 'autumn' },
  { match: /^jps_tea$/, bush: true, leaves: 'summer' },
  { match: /^jps_bamboo_far_/, sway: { amp: 2, still: .15, bend: 2 } },
  { match: /^jps_bamboo_/, sway: { amp: 3, still: .1, bend: 2 }, fall: { variants: [3, 4], rate: .05 } },
  { match: /^jps_momiji_/, sway: { amp: 2, still: .5, bend: 1.3 }, fall: { variants: [1, 1, 0], rate: .45 } },
];

export const behaviorOf = name => BEHAVIORS.find(b => b.match.test(name)) || null;
