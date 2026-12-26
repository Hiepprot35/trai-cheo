// Màn sự kiện YEP — Tiệc Tết (Year End Party) vào từ Văn phòng
import { YW, YH, YHZ } from './yep/data.js';
import { blossomTree, banquetTable, lixiDesk, luckyBooth, buffetTable, speakerTower, podiumMic } from './yep/furniture.js';
export { YW, YH, YHZ, YRAIL, YSTATION, YSHOPS, YepLog, YEP_FORTUNES } from './yep/data.js';
export { yepGateProp } from './yep/gate.js';
export { buildPageantContest, queenCrownSprite } from './yep/pageant.js';

export function buildYep() {
  const [bg, g] = mk(YW, YH);

  // Nền ngoài viền tối ấm
  R(g, '#2a0e14', 0, 0, YW, YH);

  // Tường hội trường đỏ đô + vàng kim sang trọng
  R(g, '#661822', 18, 12, YW - 36, YHZ + 10);
  R(g, '#82202d', 18, 22, YW - 36, YHZ - 14);
  for (let px = 32; px < YW - 32; px += 48) {
    R(g, '#9c2a39', px, 26, 36, YHZ - 28);
    R(g, '#d4af37', px, 26, 36, 2);
    R(g, '#d4af37', px, YHZ - 4, 36, 2);
  }
  R(g, '#e5c158', 18, YHZ + 10, YW - 36, 6);
  R(g, '#4a1118', 18, YHZ + 16, YW - 36, 4);

  // Dây đèn lồng đỏ & đèn vàng giăng ngang trên cao
  R(g, '#e5c158', 24, 34, YW - 48, 1);
  for (let lx = 56; lx < YW - 56; lx += 68) {
    R(g, '#e5c158', lx + 4, 34, 1, 6);
    R(g, '#d92626', lx, 40, 10, 12);
    R(g, '#ff6b52', lx + 2, 42, 4, 8);
    R(g, '#e5c158', lx + 1, 40, 8, 1);
    R(g, '#e5c158', lx + 1, 51, 8, 1);
    R(g, '#ffd25a', lx + 4, 52, 2, 4);
  }

  // Backdrop Sân khấu lớn ở giữa tường bắc
  R(g, '#4d1018', 208, 22, 288, 92);
  R(g, '#b82536', 214, 26, 276, 84);
  R(g, '#e5c158', 214, 26, 276, 3);
  R(g, '#e5c158', 214, 107, 276, 3);
  R(g, '#e5c158', 214, 26, 3, 84);
  R(g, '#e5c158', 487, 26, 3, 84);
  const title1 = pixText('TIỆC TẾT • YEP 2026', '#ffe88a', 10, true);
  const title2 = pixText('MỪNG XUÂN SUM VẦY', '#fff5d6', 7, true);
  g.drawImage(title1, Math.floor((YW - title1.width) / 2), 48);
  g.drawImage(title2, Math.floor((YW - title2.width) / 2), 72);
  // pháo hoa / sao vàng trang trí 2 góc backdrop
  for (const [sx, sy] of [[242, 54], [258, 42], [446, 42], [462, 56]]) {
    R(g, '#ffe88a', sx - 3, sy, 7, 1);
    R(g, '#ffe88a', sx, sy - 3, 1, 7);
    R(g, '#fff', sx, sy, 1, 1);
  }

  // Sàn thảm đỏ đô toàn hội trường
  R(g, '#751b26', 18, YHZ + 20, YW - 36, YH - YHZ - 40);
  for (let ty = YHZ + 20; ty < YH - 24; ty += 16) {
    for (let tx = 18; tx < YW - 18; tx += 16) {
      if (((tx + ty) / 16) % 2 === 0) R(g, '#82202d', tx, ty, 16, 16);
    }
  }
  // Thảm lối đi đỏ tươi viền vàng dẫn thẳng từ cửa vào lên sân khấu
  R(g, '#a82233', 316, 200, 72, 316);
  R(g, '#e5c158', 316, 200, 3, 316);
  R(g, '#e5c158', 385, 200, 3, 316);

  // Bục sân khấu gỗ cao ở phía trên giữa
  R(g, '#522416', 196, 120, 312, 84);
  R(g, '#8f472c', 196, 120, 312, 68);
  R(g, '#a65738', 196, 120, 312, 4);
  R(g, '#e5c158', 196, 186, 312, 3);
  R(g, '#9c1f2e', 196, 189, 312, 15);
  R(g, '#e5c158', 196, 202, 312, 2);
  // Bậc thang lên sân khấu ở giữa
  R(g, '#a65738', 328, 188, 48, 8);
  R(g, '#7a3c24', 328, 196, 48, 8);

  // Cổng / biển LỐI VỀ VĂN PHÒNG ở tường nam
  R(g, '#4d1018', 308, 496, 88, 28);
  R(g, '#e5c158', 312, 498, 80, 2);
  const exitT = pixText('VỀ VĂN PHÒNG', '#ffe88a', 6, true);
  g.drawImage(exitT, Math.floor((YW - exitT.width) / 2), 505);

  const props = [], solids = [];
  const add = (img, fx, fy) => props.push({ img, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy });
  const solid = (x, y, w, h) => solids.push({ x, y, w, h });

  // Tường biên
  solid(0, 0, YW, YHZ + 24);
  solid(0, 0, 22, YH);
  solid(YW - 22, 0, 22, YH);
  solid(0, YH - 22, YW, 22);

  // Cây hoa đào & hoa mai 2 bên sân khấu
  add(blossomTree('dao'), 148, 186); solid(136, 170, 24, 14);
  add(blossomTree('mai'), 556, 186); solid(544, 170, 24, 14);
  add(blossomTree('mai'), 68, 260); solid(56, 244, 24, 14);
  add(blossomTree('dao'), 636, 260); solid(624, 244, 24, 14);

  // Loa & bục micro sân khấu
  add(speakerTower(), 218, 182); solid(208, 166, 20, 14);
  add(speakerTower(), 486, 182); solid(476, 166, 20, 14);
  add(podiumMic(), 352, 176); solid(342, 162, 20, 12);

  // 4 bàn tiệc tròn đỏ vàng
  for (const [tx, ty] of [[182, 286], [522, 286], [218, 434], [486, 434]]) {
    add(banquetTable(), tx, ty);
    solid(tx - 24, ty - 26, 48, 22);
  }

  // Quầy Lì Xì (trái), Vòng quay may mắn (phải), Buffet Tết (giữa dưới)
  add(lixiDesk(), 132, 368); solid(100, 344, 64, 22);
  add(luckyBooth(), 572, 368); solid(540, 344, 64, 22);
  add(buffetTable(), 352, 388); solid(298, 366, 108, 20);

  const npcs = [
    {
      name: 'Chủ tịch', sprite: 'chairman', x: 294, y: 184, action: 'wave',
      ambientCd: 11, ambientDist: 64,
      lines: ['Chúc cả công ty năm mới vạn sự như ý!', 'Nâng ly chúc mừng YEP 2026 nào!'],
      script: [
        { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Chào em! Cảm ơn em cả năm qua đã cố gắng hết mình cùng Trại Chẻo và công ty nhé!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Dạ em cảm ơn Chủ tịch nhiều ạ! Chúc sếp và cả nhà năm mới phát tài rực rỡ!' },
        { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Em nhớ ghé Quầy Lì Xì bên trái, Bốc thăm may mắn bên phải rồi lên sân khấu nâng ly nhé!' },
      ],
    },
    {
      name: 'Chị Trang (HR)', sprite: 'hrm', x: 132, y: 334, action: 'wave',
      ambientCd: 12, ambientDist: 56,
      lines: ['Vào nhận bao lì xì đỏ chót nè!', 'Chúc năm mới vui vẻ phát tài!'],
      script: [
        { speaker: 'Chị Trang (HR)', sprite: 'hrm', text: 'Lại đây nhận lì xì đầu năm lấy lộc nào em ơi! Bấm E ở Quầy Lì Xì trước mặt nhé!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Dạ em cảm ơn chị Trang ạ! Không khí tiệc Tết ấm áp quá trời.' },
      ],
    },
    {
      name: 'Tuấn (Mobile)', sprite: 'artist', x: 572, y: 334, action: 'chat',
      ambientCd: 13, ambientDist: 52,
      lines: ['Mong bốc trúng giải đặc biệt quá!', 'Năm nay thưởng nóng ngon ghê!'],
      script: [
        { speaker: 'Tuấn (Mobile)', sprite: 'artist', text: 'Thử vận may ở quầy bốc thăm đi bạn ơi, toàn quẻ đại cát với Xu xịn không à!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Để mình bốc thử xem năm mới có lên top 1 không nè!' },
      ],
    },
    {
      name: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead', x: 138, y: 282, action: 'sip',
      ambientCd: 14, ambientDist: 52,
      lines: ['Tối nay không bàn deadline nha!', 'Một hai ba dzô!'],
      script: [
        { speaker: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead', text: 'Tiệc YEP rồi, gác hết ticket với deadline sang một bên đi em! Ăn ngon uống vui nhé.' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Dạ vâng anh, năm mới em lại chiến tiếp cùng team ạ!' },
      ],
    },
    {
      name: 'Chị Vy (Sale)', sprite: 'glasses', x: 566, y: 282, action: 'wave',
      ambientCd: 14, ambientDist: 52,
      lines: ['Doanh số vượt KPI luôn rồi!', 'Bánh chưng bàn này ngon cực!'],
      script: [
        { speaker: 'Chị Vy (Sale)', sprite: 'glasses', text: 'Chị vừa chốt xong đơn cuối năm kịp ăn tiệc nè, nhẹ hết cả người luôn!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Chúc mừng chị Vy nha, quá đỉnh luôn!' },
      ],
    },
    {
      name: 'Nam (FE)', sprite: 'lead', x: 320, y: 274, action: 'walk',
      path: [[320, 268], [384, 268], [384, 326], [320, 326]], speed: 15,
      ambientCd: 13, ambientDist: 48,
      lines: ['Tiệc Tết năm nay lung linh ghê!', 'Chờ màn karaoke mở màn nè!'],
      script: [
        { speaker: 'Nam (FE)', sprite: 'lead', text: 'Bạn định lên sân khấu hát bài gì mở màn YEP tối nay đó?' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Đợi mình nâng ly chúc mừng cả công ty trước đã nha!' },
      ],
    },
    {
      name: 'Khánh (Intern)', sprite: 'guy', x: 424, y: 404, action: 'sip',
      ambientCd: 15, ambientDist: 48,
      lines: ['Bánh chưng với nem rán ngon xỉu!', 'Lần đầu đi YEP vui quá!'],
      script: [
        { speaker: 'Khánh (Intern)', sprite: 'guy', text: 'Quầy buffet ở giữa có đủ bánh chưng, nem rán, mứt Tết ngon mê ly luôn bạn ơi!' },
      ],
    },
    // 2 đối thủ thi Queen mặc 2 bộ đầm mới thêm (dress2.png & dress3.png)
    {
      name: 'Mai (Marketing)', rivalId: 'mai', outfit: 'yepgown2', x: 256, y: 246, action: 'wave',
      ambientCd: 11, ambientDist: 56,
      lines: ['Đầm kem đào nay cháy sân khấu luôn!', 'Hồi hộp vòng ứng xử quá!'],
      script: [
        { speaker: 'Mai (Marketing)', sprite: 'blonde', text: 'Hôm nay mình diện đầm công chúa kem đào đi thi Queen nè! Chúc bạn thi tốt nhé, nhưng mình không nhường đâu!' },
      ],
    },
    {
      name: 'Linh (Design)', rivalId: 'linh', outfit: 'yepgown3', x: 448, y: 246, action: 'wave',
      ambientCd: 11, ambientDist: 56,
      lines: ['Đầm xanh đêm ngân hà hợp đèn YEP ghê!', 'Chuẩn bị câu trả lời kỹ lắm rồi!'],
      script: [
        { speaker: 'Linh (Design)', sprite: 'frenchLady', text: 'Tối nay mình mặc đầm ngân hà xanh tím để toả sáng trên sân khấu đó. Hẹn gặp bạn ở vòng ứng xử nha!' },
      ],
    },
    // Thêm khách mời dự tiệc cho hội trường đông vui rộn ràng
    {
      name: 'An (BA)', sprite: 'blonde', x: 226, y: 312, action: 'chat',
      ambientCd: 14, ambientDist: 46,
      lines: ['Hội trường năm nay đẹp xỉu!', 'Ai thắng Queen nhớ khao trà sữa nha!'],
      script: [{ speaker: 'An (BA)', sprite: 'blonde', text: 'Năm nay có tận 3 thí sinh mặc đầm dạ hội lộng lẫy quá trời, không biết ai giành vương miện đây!' }],
    },
    {
      name: 'Hoàng (QA)', sprite: 'blondGuy', x: 482, y: 312, action: 'sip',
      ambientCd: 15, ambientDist: 46,
      lines: ['Hôm nay nghỉ bắt bug một tối!', 'Cổ vũ nhiệt tình nào!'],
      script: [{ speaker: 'Hoàng (QA)', sprite: 'blondGuy', text: 'Cuối năm hết bug rồi, ngồi nhâm nhi cổ vũ phần thi King & Queen thôi!' }],
    },
    {
      name: 'Thuỷ (Content)', sprite: 'frenchLady', x: 274, y: 404, action: 'music',
      ambientCd: 13, ambientDist: 48,
      lines: ['Nhạc Tết vang khắp phòng luôn!', 'Đồ ăn ngon quá đi!'],
      script: [{ speaker: 'Thuỷ (Content)', sprite: 'frenchLady', text: 'Nhớ trả lời câu hỏi SEO thật chuẩn nhé, câu đó ăn điểm cao lắm đó!' }],
    },
    {
      name: 'Minh (Backend)', sprite: 'guy', x: 432, y: 326, action: 'walk',
      path: [[432, 320], [500, 320], [500, 386], [432, 386]], speed: 14,
      ambientCd: 14, ambientDist: 48,
      lines: ['Server ổn định, yên tâm ăn tiệc!', 'Đứng cổ vũ từ đầu đến cuối luôn!'],
      script: [{ speaker: 'Minh (Backend)', sprite: 'guy', text: 'Lên sân khấu tự tin lên nha, trả lời đúng trọng tâm là ăn đứt đối thủ!' }],
    },
  ];

  const glows = [
    { x: 352, y: 150, r: 88, c: 0 },
    { x: 148, y: 164, r: 44, c: 2 },
    { x: 556, y: 164, r: 44, c: 2 },
    { x: 132, y: 352, r: 48, c: 1 },
    { x: 572, y: 352, r: 48, c: 1 },
    { x: 352, y: 382, r: 58, c: 0 },
    { x: 352, y: 492, r: 40, c: 2 },
  ];
  for (let lx = 56; lx < YW - 56; lx += 68) glows.push({ x: lx + 5, y: 48, r: 30, c: 2 });

  const lighting = { mode: 'outdoor', glowMax: 0.45, glowOffset: 0.16, dayTint: [255, 244, 232] };
  const weather = { type: 'none' };
  return { bg, props, solids, glows, lighting, weather, seats: [], npcs };
}

export const yepPins = () => [
  { x: 294, y: 204, label: 'Thi King & Queen', color: '#d97706' },
  { x: 352, y: 204, label: 'Sân khấu nâng ly', color: '#dc2626' },
  { x: 132, y: 374, label: 'Quầy Lì Xì Tết', color: '#e11d48' },
  { x: 572, y: 374, label: 'Bốc thăm may mắn', color: '#7c3aed' },
  { x: 352, y: 406, label: 'Buffet Tết', color: '#b45309' },
  { x: 352, y: 500, label: 'Về Văn phòng', color: '#2563eb' },
];
