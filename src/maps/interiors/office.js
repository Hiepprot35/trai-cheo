// màn Văn phòng lớn (Office): Phòng Chủ tịch, Phòng họp, Khu làm việc mở, Góc HRM, Pantry & sảnh thang máy (văn phòng nằm trong toà Golden Palace)
import { yepGateProp } from './yep.js';
import { OW, OH, OHZ, ORAIL, OSTATION } from './office/data.js';
import { citySky, officeFloorAndWalls } from './office/shell.js';
import { execDesk, bossChair, deskChair, workDeskBank, singleDesk, meetingTable, whiteboard, bookshelf, roundTable, officeSofa, pantryCounter, officePlant, filingCab, timeClockKiosk, liftDoors } from './office/furniture.js';
export { OW, OH, OHZ, ORAIL, OSTATION, OSHOPS, WorkLog, WORK_TASKS, SALE_PROMPTS } from './office/data.js';

export const OL = '#2e2622';

export function buildOffice() {
  const [bg, g] = mk(OW, OH);
  citySky(g);
  officeFloorAndWalls(g);
  // tường khép sảnh phía nam (chỗ này trước là sân ga)
  R(g, '#4f5d70', 0, ORAIL - 46, 18, OH - ORAIL + 46); R(g, '#4f5d70', OW - 18, ORAIL - 46, 18, OH - ORAIL + 46);
  R(g, '#4f5d70', 0, ORAIL - 46, OW, OH - ORAIL + 46); R(g, '#8a94a6', 18, ORAIL - 46, OW - 36, 2);

  const props = [], solids = [];
  const add = (img, fx, fy) => props.push({ img, x: Math.round(fx - img.width / 2), y: Math.round(fy - img.height), sy: fy });
  const solid = (x, y, w, h) => solids.push({ x, y, w, h });

  // va chạm tường biên & vách kính
  solid(0, 0, OW, OHZ + 22);
  solid(0, 0, 18, ORAIL - 50);
  solid(OW - 18, 0, 18, ORAIL - 50);
  solid(290, OHZ + 20, 6, 146);
  solid(18, 262, 200, 13);
  solid(274, 262, 22, 13);
  solid(558, OHZ + 20, 6, 146);
  solid(558, 262, 24, 13);
  solid(638, 262, 240, 13);
  solid(0, ORAIL - 56, OW, 10);

  // Phòng Chủ tịch (trên trái)
  add(bookshelf(), 68, 152); solid(40, 124, 56, 28);
  add(bossChair(), 154, 174); solid(142, 156, 24, 16);
  add(execDesk(), 154, 204); solid(110, 172, 88, 30);

  // Phòng họp lớn (trên phải)
  add(whiteboard(), 724, 150); solid(674, 126, 100, 22);
  add(meetingTable(), 724, 222); solid(632, 176, 184, 42);

  // Khu Trưởng phòng (trên giữa hơi lệch trái, dưới phòng Chủ tịch)
  add(singleDesk(), 148, 328); solid(120, 298, 56, 28);
  add(deskChair('#543f59', '#745a7a'), 148, 352);
  add(filingCab(), 48, 328); solid(36, 300, 24, 28);

  // Khu làm việc mở (trung tâm - 2 dãy bàn lớn 3 chỗ + 1 dãy bên phải) + ghế xoay từng chỗ
  add(workDeskBank(), 300, 344); solid(230, 314, 140, 28);
  add(workDeskBank(), 300, 424); solid(230, 394, 140, 28);
  add(workDeskBank(), 586, 344); solid(516, 314, 140, 28);
  const stdChair = deskChair('#3f5873', '#537396');
  const myChair = deskChair('#2b6cb0', '#4f94db');
  const warmChair = deskChair('#6e483c', '#8f6253');
  for (const bx of [256, 300, 344]) {
    add(stdChair, bx, 362);
    add(stdChair, bx, 442);
  }
  add(stdChair, 542, 362);
  add(myChair, 586, 362); // ghế ngồi làm việc của bạn
  add(stdChair, 630, 362);

  // Góc HRM (dưới trái)
  add(roundTable(), 118, 456); solid(96, 430, 44, 24);
  add(officeSofa(), 196, 514); solid(164, 488, 64, 24);

  // Pantry & Lounge (dưới phải) + ghế bar nhỏ
  add(pantryCounter(), 744, 446); solid(688, 412, 112, 32);
  add(warmChair, 710, 464);
  add(warmChair, 750, 464);
  add(officeSofa(), 744, 514); solid(712, 488, 64, 24);

  // Máy chấm công đặt ngay cạnh thang máy
  add(timeClockKiosk(), 726, 294); solid(719, 284, 14, 10);

  // Góc sự kiện Tiệc Tết YEP 2.5D có bạt backdrop & dây nhung quây 3 chiều sát tường bắc
  add(yepGateProp(), 428, 222);
  solid(328, 152, 66, 66);
  solid(462, 152, 66, 66);

  // Cây cối văn phòng rải khắp không gian cho xanh mát
  const fig = officePlant('fig'), mon = officePlant('monstera'), palm = officePlant('palm');
  const plants = [
    [fig, 260, 158], [palm, 38, 250], [mon, 308, 156], [fig, 548, 156],
    [palm, 852, 158], [mon, 850, 250], [fig, 38, 360], [palm, 38, 514],
    [mon, 340, 514], [fig, 520, 514], [palm, 852, 366], [mon, 852, 514],
  ];
  for (const [img, px, py] of plants) {
    add(img, px, py);
    solid(px - 8, py - 8, 16, 8);
  }

  // thang máy xuống sảnh Golden Palace
  add(liftDoors(), OSTATION.x, OSTATION.y - 20);
  solid(OSTATION.x - 36, 262, 72, 16);
  props.sort((a, b) => a.sy - b.sy);

  // 2 bé Chẻo mascot dạo/ngồi trong văn phòng
  const seats = [
    { x: 486, y: 234, model: 0, hat: false, n: 1 },
    { x: 678, y: 492, model: 2, hat: true, n: 2 },
  ];

  // NPCs: Chủ tịch, Trưởng phòng (đeo kính, tóc hơi ít), HRM, Lead + 2 nhân viên phụ
  const npcs = [
    {
      name: 'Chủ tịch', sprite: 'chairman', x: 154, y: 222, action: 'wave',
      ambientCd: 11, ambientDist: 56,
      lines: ['Lại đây chọn chủ đề trao đổi nhé! (Bấm E để mở hội thoại)'],
      script: [
        {
          speaker: 'Chủ tịch', sprite: 'chairman',
          text: 'Chào em! Hôm nay em lên văn phòng gặp tôi có việc gì nào?',
          choices: [
            {
              label: 'Báo cáo tiến độ dự án & kết quả KPI',
              reward: {
                giftKey: 'chairman_3ce_kuromi',
                item: 'lip_3ce_kuromi',
                coins: 30,
                coinsRepeat: 10,
                msg: 'Chủ tịch thưởng Son 3CE Kuromi Olive Hàn Quốc & +30 Xu!',
                repeatMsg: 'Chủ tịch khen làm tốt (+10 Xu, son 3CE Kuromi đã nhận trước đó)!',
              },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Dạ em báo cáo nhanh: các task quan trọng đã xong, KPI quý này tăng rất đẹp ạ!' },
                { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Xuất sắc! Tinh thần làm việc thế này xứng đáng có thưởng lớn.' },
                { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Tôi tặng riêng em thỏi Son 3CE Kuromi Olive Hàn Quốc phiên bản giới hạn kèm 30 Xu nhé!' },
                { speaker: 'Bạn', sprite: 'office_player', text: 'Ôi xịn quá, em cảm ơn Chủ tịch nhiều lắm ạ!' },
              ],
            },
            {
              label: 'Kể chuyện mấy bé Chẻo béo ở trại',
              reward: { coins: 20, msg: 'Chủ tịch cười vui và lì xì +20 Xu!' },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Ở Trại Chẻo mới đón thêm khách, mấy bé béo tròn lăn khắp sân luôn ạ!' },
                { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Haha nghe đã thấy giải trí rồi. Làm việc căng thẳng nhớ về chơi với mấy bé cho thư giãn nhé!' },
                { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Cầm 20 Xu mua thêm ít bánh cho tụi nhỏ nha.' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Trưởng phòng', sprite: 'deptHead', x: 148, y: 348, action: 'chat',
      ambientCd: 10, ambientDist: 56,
      lines: ['Deadline dí sát nút rồi… (Bấm E để nói chuyện)'],
      script: [
        {
          speaker: 'Trưởng phòng', sprite: 'deptHead',
          text: 'Ơi em ơi, hôm nay deadline dí sát quá, em muốn bàn gì nào?',
          choices: [
            {
              label: 'Hỏi tiến độ deadline & báo cáo',
              reward: { coins: 15, msg: 'Đã cập nhật tiến độ với Trưởng phòng (+15 Xu)!' },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Chủ tịch dặn em hỏi thăm tiến độ dự án ạ. Mà anh có vẻ hơi mệt nha.' },
                { speaker: 'Trưởng phòng', sprite: 'deptHead', text: 'Tháng này release mấy đợt liên tiếp, tóc tôi vốn đã ít nay lại rụng thêm mấy sợi rồi đây này!' },
                { speaker: 'Trưởng phòng', sprite: 'deptHead', text: 'Đeo kính soi kỹ từng dòng báo cáo rồi mà bug cứ từ đâu nhảy ra… xong sớm tôi duyệt về sớm luôn!' },
              ],
            },
            {
              label: 'Rủ anh nghỉ tay uống cà phê Pantry',
              reward: { coins: 15, msg: 'Trưởng phòng cảm kích (+15 Xu)!' },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Anh tạm gác bàn phím ra Pantry làm ly cà phê cho đỡ căng thẳng đi ạ.' },
                { speaker: 'Trưởng phòng', sprite: 'deptHead', text: 'Ôi may có em nhắc, anh nãy giờ chưa uống ngụm nước nào! Lát nhớ nhắn Team Lead chốt slide nha.' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'HRM', sprite: 'hrm', x: 118, y: 478, action: 'wave',
      ambientCd: 10, ambientDist: 58,
      lines: ['Nhớ chấm công nha! (Bấm E để trao đổi)'],
      script: [
        {
          speaker: 'HRM', sprite: 'hrm',
          text: 'Chào bạn! Sáng nay bạn đã quẹt thẻ chấm công chưa? Bạn muốn hỏi chị việc gì nào?',
          choices: [
            {
              label: 'Báo cáo chấm công & nhận phúc lợi tháng',
              reward: {
                giftKey: 'hrm_hand_wash',
                item: 'hand_wash',
                coins: 20,
                coinsRepeat: 10,
                msg: 'HRM tặng Sữa rửa tay Dang Dang & +20 Xu!',
                repeatMsg: 'HRM khen đi làm đều (+10 Xu, Sữa rửa tay Dang Dang đã nhận trước đó)!',
              },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Dạ em vừa xuống tàu là chạy thẳng vào máy chấm công liền ạ!' },
                { speaker: 'HRM', sprite: 'hrm', text: 'Chăm chỉ quá trời! Tháng này công ty có gói quà chăm sóc cá nhân cho nhân viên đi làm đúng giờ.' },
                { speaker: 'HRM', sprite: 'hrm', text: 'Chị tặng bạn tuýp Sữa rửa tay Dang Dang (The Orchid Skin) màu xanh sữa dịu nhẹ kèm 20 Xu nhé!' },
                { speaker: 'Bạn', sprite: 'office_player', text: 'Ôi tuýp xinh quá, em cảm ơn chị HRM nhiều ạ!' },
              ],
            },
            {
              label: 'Hỏi lịch team building Trại Chẻo',
              reward: { coins: 15, msg: 'Đã nắm lịch team building (+15 Xu)!' },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Chị ơi bao giờ công ty mình đi team building ra Trại Chẻo thế ạ?' },
                { speaker: 'HRM', sprite: 'hrm', text: 'Cuối tháng này nha! Chị đang chốt số lượng người và đặt vé tàu cho cả công ty.' },
                { speaker: 'Bạn', sprite: 'office_player', text: 'Tuyệt quá, để em về dọn sân trại đón mọi người luôn!' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Team Lead', sprite: 'lead', x: 356, y: 374, action: 'walk',
      path: [[246, 374], [462, 374], [462, 300], [560, 374]], speed: 15,
      ambientCd: 10, ambientDist: 54,
      lines: ['Daily standup nào! (Bấm E để họp)'],
      script: [
        {
          speaker: 'Team Lead', sprite: 'lead',
          text: 'À vừa đúng lúc! Hôm nay bạn muốn trao đổi nhanh phần nào?',
          choices: [
            {
              label: 'Daily standup & review PR',
              reward: { coins: 15, msg: 'Hoàn tất daily standup (+15 Xu)!' },
              reply: [
                { speaker: 'Bạn', sprite: 'office_player', text: 'Trưởng phòng đang hỏi slide báo cáo 3 giờ chiều với Chủ tịch đấy anh ơi.' },
                { speaker: 'Team Lead', sprite: 'lead', text: 'Hả? 3 giờ chiều nay rồi á? Mình tưởng tuần sau… thôi xong!' },
                { speaker: 'Team Lead', sprite: 'lead', text: 'Task này chắc sửa 15 phút là xong… nhớ đừng push thẳng code lên nhánh main nhé!' },
              ],
            },
            {
              label: 'Hỏi mẹo fix bug nhanh',
              reward: { coins: 15, msg: 'Đã bỏ túi thêm kinh nghiệm (+15 Xu)!' },
              reply: [
                { speaker: 'Team Lead', sprite: 'lead', text: 'Bí kíp là cứ đọc kỹ log từ dưới lên, đừng quên check localStorage và cache!' },
                { speaker: 'Team Lead', sprite: 'lead', text: 'Cần pair-debug thì ới mình ở dãy bàn trung tâm nha.' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Anh Minh (Dev)', sprite: 'guy', x: 724, y: 242, action: 'chat',
      ambientCd: 12, ambientDist: 50,
      lines: ['Đang chờ họp… (Bấm E)'],
      script: [
        { speaker: 'Anh Minh (Dev)', sprite: 'guy', text: 'Chào bạn, ngồi xuống bàn họp đợi với mình chút nhé.' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Hôm nay phòng họp căng thẳng không anh?' },
        { speaker: 'Anh Minh (Dev)', sprite: 'guy', text: 'Cột KPI xanh lè trên bảng trắng kìa nên chắc Chủ tịch vui thôi. Chứ anh Trưởng phòng thì vẫn soi từng pixel!' },
        { speaker: 'Anh Minh (Dev)', sprite: 'guy', text: 'Tí họp xong ra Pantry làm ly espresso cho tỉnh táo nhé.' },
      ],
    },
    {
      name: 'Chị Hà (QA)', sprite: 'glasses', x: 644, y: 454, action: 'sip',
      ambientCd: 12, ambientDist: 50,
      lines: ['Lại lòi ra 3 bug… (Bấm E)'],
      script: [
        { speaker: 'Chị Hà (QA)', sprite: 'glasses', text: 'Suỵt… chị vừa test ra thêm 3 con bug nhỏ ngay trước giờ nghỉ trưa!' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Trời ơi, Team Lead nghe được chắc xỉu luôn quá.' },
        { speaker: 'Chị Hà (QA)', sprite: 'glasses', text: 'Thôi để chị uống xong cốc trà này rồi log ticket nhẹ nhàng cho team sửa.' },
        { speaker: 'Chị Hà (QA)', sprite: 'glasses', text: 'May mà có bé Chẻo béo ở góc Pantry, nhìn cục bông đó là hết stress liền!' },
      ],
    },
    {
      name: 'Bé Linh (Design)', sprite: 'blonde', x: 256, y: 360, action: 'chat',
      ambientCd: 14, ambientDist: 44,
      lines: ['Chỉnh xong nút bo tròn 8px rồi!', 'Ai cho mình xin mã màu xanh sữa với?'],
      script: [
        { speaker: 'Bé Linh (Design)', sprite: 'blonde', text: 'Chào bạn! Mình đang chỉnh lại bảng màu UI theo tông pastel dịu mắt hơn.' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Trông xinh xắn lắm luôn, cố lên nhé!' },
      ],
    },
    {
      name: 'Anh Dũng (BE)', sprite: 'guy', x: 300, y: 360, action: 'sip',
      ambientCd: 15, ambientDist: 44,
      lines: ['API chạy xanh lè!', 'Ai vừa drop database môi trường dev thế?!'],
      script: [
        { speaker: 'Anh Dũng (BE)', sprite: 'guy', text: 'Hôm nay server chạy mượt lắm, không có bug gì lớn cả!' },
        { speaker: 'Anh Dũng (BE)', sprite: 'guy', text: 'Bạn ngồi bàn bên phải làm việc xong nhớ commit gọn gàng nhé.' },
      ],
    },
    {
      name: 'Chị Mai (PM)', sprite: 'frenchLady', x: 256, y: 440, action: 'wave',
      ambientCd: 14, ambientDist: 48,
      lines: ['Cập nhật Jira giúp chị nhé!', 'Sprint này cả team làm đỉnh quá!'],
      script: [
        { speaker: 'Chị Mai (PM)', sprite: 'frenchLady', text: 'Chào buổi sáng! Tiến độ hôm nay ổn áp không em?' },
        { speaker: 'Chị Mai (PM)', sprite: 'frenchLady', text: 'Xong task thì nhớ quẹt thẻ tan ca đúng giờ nha.' },
      ],
    },
    {
      name: 'Khánh (Intern)', sprite: 'blondGuy', x: 344, y: 440, action: 'music',
      ambientCd: 14, ambientDist: 46,
      lines: ['Em đang học git rebase ạ…', 'Cà phê ở Pantry ngon quá trời!'],
      script: [
        { speaker: 'Khánh (Intern)', sprite: 'blondGuy', text: 'Anh/chị ơi, cho em hỏi git push --force có sao không ạ?' },
        { speaker: 'Bạn', sprite: 'office_player', text: 'Đừng nha Khánh ơi!! Team Lead xỉu tại chỗ đó!' },
      ],
    },
    {
      name: 'Tuấn (Mobile)', sprite: 'artist', x: 542, y: 360, action: 'chat',
      ambientCd: 13, ambientDist: 44,
      lines: ['Ngồi cạnh bạn làm việc vui ghê!', 'Build Xcode sắp xong rồi…'],
      script: [
        { speaker: 'Tuấn (Mobile)', sprite: 'artist', text: 'Bạn về bàn ngồi rồi hả? Ngồi vào ghế bên cạnh bấm E là mở màn hình máy tính làm việc liền đó!' },
        { speaker: 'Tuấn (Mobile)', sprite: 'artist', text: 'View cửa sổ sau lưng mát mắt cực.' },
      ],
    },
    {
      name: 'Chị Trang (HR)', sprite: 'hrm', x: 184, y: 468, action: 'chat',
      ambientCd: 15, ambientDist: 48,
      lines: ['Nhớ đăng ký ăn trưa nha!', 'Hôm nay văn phòng đông vui ghê!'],
      script: [
        { speaker: 'Chị Trang (HR)', sprite: 'hrm', text: 'Hôm nay công ty có đông đủ mọi người nên rôm rả hẳn!' },
        { speaker: 'Chị Trang (HR)', sprite: 'hrm', text: 'Chúc bạn một ngày làm việc thật vui nhé.' },
      ],
    },
    {
      name: 'Nam (FE)', sprite: 'lead', x: 468, y: 460, action: 'walk',
      path: [[432, 460], [640, 460], [640, 392], [432, 392]], speed: 14,
      ambientCd: 13, ambientDist: 48,
      lines: ['Ra Pantry lấy trà sữa đây!', 'CSS canh giữa khó ghê…'],
      script: [
        { speaker: 'Nam (FE)', sprite: 'lead', text: 'Mình đang đi lấy thêm ly nước mát rồi quay lại code tiếp đây.' },
        { speaker: 'Nam (FE)', sprite: 'lead', text: 'Bàn bạn có view nhìn ra thành phố đẹp nhất văn phòng luôn á!' },
      ],
    },
    {
      name: 'Chị Vy (Sale)', sprite: 'glasses', x: 664, y: 242, action: 'wave',
      ambientCd: 15, ambientDist: 48,
      lines: ['Vừa chốt thêm khách mới rồi!', 'Phòng họp mát lạnh luôn!'],
      script: [
        { speaker: 'Chị Vy (Sale)', sprite: 'glasses', text: 'Hôm nay phòng họp kín lịch cả ngày, doanh số tăng vèo vèo!' },
        { speaker: 'Chị Vy (Sale)', sprite: 'glasses', text: 'Chút nữa cả phòng liên hoan nhẹ ở Pantry nhé.' },
      ],
    },
  ];

  const glows = [
    { x: 154, y: 170, r: 46, c: 0 },
    { x: 724, y: 196, r: 52, c: 0 },
    { x: 300, y: 344, r: 56, c: 1 },
    { x: 726, y: 272, r: 22, c: 1 },
    { x: 586, y: 334, r: 30, c: 1 },
    { x: 744, y: 432, r: 42, c: 0 },
    { x: 428, y: 204, r: 54, c: 2 },
  ];
  glows.push({ x: OSTATION.x, y: OSTATION.y - 48, r: 22, c: 1 });

  const lighting = { mode: 'outdoor', glowMax: 0.55, glowOffset: 0.12, dayTint: [252, 252, 255] };
  const weather = { type: 'none' };
  return { bg, props, solids, glows, lighting, weather, seats, npcs };
}

export const officePins = () => [
  { x: 154, y: 204, label: 'Phòng Chủ tịch', color: '#991b1b' },
  { x: 148, y: 328, label: 'Trưởng phòng', color: '#7c3aed' },
  { x: 118, y: 456, label: 'Góc HRM', color: '#db2777' },
  { x: 724, y: 210, label: 'Phòng họp lớn', color: '#2563eb' },
  { x: 726, y: 296, label: 'Máy chấm công', color: '#059669' },
  { x: 586, y: 356, label: 'Bàn của bạn', color: '#0284c7' },
  { x: 744, y: 454, label: 'Pantry & Café', color: '#b45309' },
  { x: 428, y: 204, label: 'Góc Tiệc Tết YEP', color: '#dc2626' },
  { x: OSTATION.x, y: OSTATION.y, label: 'Thang máy xuống sảnh', color: '#1d4ed8' },
];
