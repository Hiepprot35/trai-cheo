// Vũ khí và kỹ năng: chỉ là bảng. Thêm vũ khí = thêm một mục trong WEAPONS; thêm kỹ năng = một mục trong SKILLS.
//   art    hình vũ khí theo trục cán: mỗi mảnh [chất liệu, đa giác [a, b]] (a: dọc cán tính từ bàn tay, b: ngang)
//   combo  chuỗi đòn thường khi bấm đánh liên tiếp
//   skills id trong SKILLS, theo thứ tự phím K, L, U
// Đòn: pose (slash | smash | thrust), time (giây), hit (lúc trúng, 0..1), power (nhân sát thương vũ khí),
//   shape (arc | line | circle), reach (px), arc (độ) / width (px), push (đẩy lùi), fx (tên trong fx.js),
//   lunge (px lao tới), stun (giây), big (đòn mạnh: tia chí mạng, rung màn hình)

const shaft = (from, to, mat = 'wood') => [mat, [[from, -1], [to, -1], [to, 1], [from, 1]]];

export const WEAPONS = {
  sword: {
    name: 'Kiếm sắt', damage: 10,
    art: [
      shaft(-4, 3, 'leather'),
      ['gold', [[2.5, -4], [4.5, -4], [4.5, 4], [2.5, 4]]],
      ['iron', [[4.5, -1.8], [17, -1.8], [21, 0], [17, 1.8], [4.5, 1.8]]],
    ],
    combo: [
      { pose: 'slash', time: .34, hit: .5, power: 1, shape: 'arc', reach: 34, arc: 150, push: 6, fx: 'slash' },
      { pose: 'slash', time: .34, hit: .5, power: 1.2, shape: 'arc', reach: 34, arc: 150, push: 6, fx: 'double' },
      { pose: 'smash', time: .5, hit: .55, power: 2, shape: 'arc', reach: 38, arc: 130, push: 14, fx: 'cleave', big: true },
    ],
    skills: ['spin', 'dash', 'quake'],
  },
  spear: {
    name: 'Giáo dài', damage: 9,
    art: [
      shaft(-8, 18),
      ['red', [[16, -2.5], [19, -2.5], [19, 2.5], [16, 2.5]]],
      ['iron', [[19, -2.6], [27, 0], [19, 2.6]]],
    ],
    combo: [
      { pose: 'thrust', time: .3, hit: .5, power: 1, shape: 'line', reach: 52, width: 14, push: 8, fx: 'thrust' },
      { pose: 'thrust', time: .3, hit: .5, power: 1.1, shape: 'line', reach: 52, width: 14, push: 8, fx: 'thrust' },
      { pose: 'slash', time: .48, hit: .55, power: 1.6, shape: 'arc', reach: 44, arc: 220, push: 16, fx: 'spin', big: true },
    ],
    skills: ['dash', 'spin', 'quake'],
  },
  hammer: {
    name: 'Búa tạ', damage: 17,
    art: [
      shaft(-6, 14),
      ['iron', [[12, -6], [20, -6], [20, 6], [12, 6]]],
      ['gold', [[15, -6], [17, -6], [17, 6], [15, 6]]],
    ],
    combo: [
      { pose: 'smash', time: .62, hit: .58, power: 1, shape: 'arc', reach: 32, arc: 140, push: 16, fx: 'hammer' },
      { pose: 'slash', time: .55, hit: .55, power: 1.3, shape: 'arc', reach: 34, arc: 180, push: 22, fx: 'slash', big: true },
    ],
    skills: ['quake', 'spin', 'dash'],
  },
};

export const SKILLS = {
  spin: { name: 'Chém xoáy', icon: '🌀', cd: 4, pose: 'slash', time: .5, hit: .45, power: 1.6, shape: 'circle', reach: 44, push: 18, fx: 'spin' },
  dash: { name: 'Lao đâm', icon: '💨', cd: 5, pose: 'thrust', time: .42, hit: .55, power: 1.8, shape: 'line', reach: 66, width: 18, push: 10, lunge: 44, fx: 'thrust', big: true },
  quake: { name: 'Địa chấn', icon: '💥', cd: 10, pose: 'smash', time: .7, hit: .57, power: 2.4, shape: 'circle', reach: 62, push: 20, stun: 1.8, fx: 'quake', big: true },
};
