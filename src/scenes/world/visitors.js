// WorldScene: khách và cư dân đi dạo. Gộp vào prototype ở ../world.js.
import { clamp, hit, G, texKey } from '../../core/data.js';
import { MapData } from '../../maps/cache.js';
import { OB } from '../../maps/farm/bounds.js';
import { CHAR_SCALE, Actor } from '../../engine/Actor.js';
import { moveDog } from '../../systems/nav/pathFollow.js';

export const visitorsMethods = {
  createVisitors() {
    // 5 NPC khách đứng quanh hàng rào xem Chẻo + 10 NPC cư dân đi dạo random khắp khu đô thị Trại Chẻo
    const visitorCfg = [
      {
        name: 'Anh Minh', sprite: 'guy', x: 468, y: 852, patrol: 22, action: 'wave',
        lines: [
          'Ủa mấy con Chẻo này béo dữ vậy, cho ăn cái gì thế?',
          'Đủ cả Chẻo, Mía, Khoai, Đậu, Chậu luôn kìa!',
          'Con đội nón Noel kia chắc ăn hết phần cả chuồng rồi!',
          'Trông nó lạch bạch đi qua đi lại mắc cười xỉu!',
          'Cho xin công thức nuôi béo như vầy với chủ trại ơi!',
        ],
      },
      {
        name: 'Chị Lan', sprite: 'glasses', x: 544, y: 854, patrol: 22, action: 'chat',
        lines: [
          'Con nằm kia nhìn như cục bông gòn biết thở vậy trời!',
          'Mắt long lanh thế kia ai mà cầm lòng được…',
          '400 Xu một bé hả? Để đi hái thêm hoa gom tiền mới được.',
          'Nuôi một con thôi thì cô đơn lắm, phải sắm đủ bộ luôn mới đã!',
          'Trông mặt ngơ ngác đáng yêu không chịu nổi luôn á.',
        ],
      },
      {
        name: 'Sophie', sprite: 'blonde', x: 642, y: 852, patrol: 24, action: 'wave',
        lines: [
          'Trời ơi, mấy bé Chẻo này mập ú mập ụ cưng quá đi!',
          'Chụp tấm ảnh check-in với mấy cục mỡ di động này thôi!',
          'Bé béo béo bên phải mới quay sang nhìn mình kìa!',
          'Ở Paris không có trại Chẻo nào béo tròn thế này đâu.',
          'Ui cái đuôi ngắn ngủn vẫy tít mù kìa!',
        ],
      },
      {
        name: 'Lucas', sprite: 'blondGuy', x: 874, y: 852, patrol: 24, action: 'music',
        lines: [
          'Ôi bé này lăn chứ không phải đi nữa rồi!',
          'Đứa nào đặt tên là Chẻo nghe vừa cưng vừa béo vậy?',
          'Hôm nay lạnh thế mà mấy bé vẫn lông xù ấm áp ghê.',
          'Nghe nói vuốt ve mấy bé là được thưởng Xu đấy!',
          'Sao càng béo nhìn lại càng muốn bế về nhà vậy trời!',
        ],
      },
      {
        name: 'Cô Camille', sprite: 'frenchLady', x: 1004, y: 852, patrol: 22, action: 'chat',
        lines: [
          'Ngủ say tới mức không biết trời trăng gì luôn kìa.',
          'Mình đứng ngắm từ nãy giờ mà quên mất giờ lên tàu rồi…',
          '5 chuồng thú xếp tách riêng gọn gàng dễ ngắm ghê ha!',
          'Cẩn thận nhé, lỡ bước vào đây là không muốn về nữa đâu!',
          'Chẻo lớn mặt to kia trông như ông cụ non dễ thương thật.',
        ],
      },
      // 16 NPC cư dân mới trải khắp khu Tây, ga Bắc, đại lộ, quảng trường & khu Đông (dùng bộ cast)
      { name: 'Cô Ngọc', sprite: 'baker', x: 568, y: 312, action: 'wave', roam: true, speed: 15, roamZone: { x0: 472, x1: 804, y0: 250, y1: 490 }, lines: ['Mùi bánh nóng bay tận sang vườn hoa luôn!', 'Sáng nay không khí mát mẻ đi dạo thích ghê.'] },
      { name: 'Anh Long', sprite: 'hoodie', x: 740, y: 368, action: 'music', roam: true, speed: 19, roamZone: { x0: 504, x1: 904, y0: 260, y1: 520 }, lines: ['Nghe nhạc lo-fi đi dạo quanh trại là số một!', 'Cây cối dạo này lên màu đẹp phết đấy.'] },
      { name: 'Chú Sơn', sprite: 'chairman', x: 904, y: 310, action: 'chat', roam: true, speed: 14, roamZone: { x0: 804, x1: 1244, y0: 240, y1: 420 }, lines: ['Khu này quy hoạch ngày càng khang trang rồi đấy.', 'Chủ trại chăm lo đàn Chẻo mát tay thật.'] },
      { name: 'Chị Uyên', sprite: 'hrm', x: 1024, y: 320, action: 'wave', roam: true, speed: 17, roamZone: { x0: 824, x1: 1364, y0: 245, y1: 460 }, lines: ['Cuối tuần cả văn phòng rủ nhau sang Trại Chẻo chơi!', 'Đường ra ga tàu gần xịt, đi bộ chút là tới.'] },
      { name: 'Kiệt', sprite: 'lead', x: 1174, y: 300, action: 'chat', roam: true, speed: 20, roamZone: { x0: 924, x1: 1464, y0: 240, y1: 480 }, lines: ['Đang tranh thủ đi dạo cho thoáng đầu óc xíu.', 'Đông vui thế này nhìn cũng thấy có năng lượng!'] },
      { name: 'Bé Mây', sprite: 'girlBlue', x: 1314, y: 310, action: 'wave', roam: true, speed: 22, roamZone: { x0: 1044, x1: 1624, y0: 250, y1: 510 }, lines: ['Em đi tìm mấy bé Capi để chụp ảnh nè!', 'Chị thấy bé nào đội mũ Noel thì chỉ em với nha.'] },
      { name: 'Anh Hoàng', sprite: 'lang_guard', x: 1504, y: 340, action: 'chat', roam: true, speed: 16, roamZone: { x0: 1264, x1: 1764, y0: 260, y1: 530 }, lines: ['Trời này dạo bộ ở đại lộ phía Đông dễ chịu thật.', 'Lát nữa mình ghé quán cà phê nghỉ chân chút.'] },
      { name: 'Chị Vy', sprite: 'tourist', x: 1644, y: 360, action: 'wave', roam: true, speed: 18, roamZone: { x0: 1324, x1: 1794, y0: 280, y1: 560 }, lines: ['Mình từ xa tới chơi, ở đây dễ thương quá trời!', 'Chắc phải mua thêm ít hoa mang về làm quà.'] },
      { name: 'Minh Anh', outfit: 'sakura', x: 844, y: 580, action: 'chat', roam: true, speed: 17, roamZone: { x0: 744, x1: 1204, y0: 470, y1: 710 }, lines: ['Đi dạo từ công viên Chẻo sang chợ có mấy bước thôi.', 'Hôm nay đông người ghé chơi quá ha!'] },
      { name: 'Tuấn Kiệt', sprite: 'tourist', x: 1024, y: 640, action: 'wave', roam: true, speed: 21, roamZone: { x0: 804, x1: 1344, y0: 490, y1: 740 }, lines: ['Vừa xuống ga là thấy ngay không khí nhộn nhịp.', 'Mấy con Chẻo nhìn béo ú cưng xỉu luôn!'] },
      { name: 'Cô Hằng', sprite: 'frenchLady', x: 1264, y: 560, action: 'chat', roam: true, speed: 14, roamZone: { x0: 1044, x1: 1544, y0: 460, y1: 720 }, lines: ['Chiều nay gió mát, ra quảng trường hóng chút nhé.', 'Đi chậm ngắm phố xá thế này mới thấy bình yên.'] },
      { name: 'Anh Phúc', sprite: 'barista', x: 1464, y: 600, action: 'wave', roam: true, speed: 19, roamZone: { x0: 1224, x1: 1744, y0: 480, y1: 740 }, lines: ['Cà phê nóng mới pha, đi ngang nhớ ghé ủng hộ nha!', 'Hôm nay quán đông khách nên mình chạy giao suốt.'] },
      { name: 'Bé Sóc', sprite: 'student', x: 1604, y: 740, action: 'music', roam: true, speed: 22, roamZone: { x0: 1344, x1: 1784, y0: 640, y1: 860 }, lines: ['Tan học ra ngắm đàn bò đàn gà vui lắm luôn!', 'Ước gì nhà em cũng có một bé Chẻo béo như thế.'] },
      { name: 'Chú Hùng', sprite: 'farmer', x: 1694, y: 770, action: 'chat', roam: true, speed: 15, roamZone: { x0: 1364, x1: 1794, y0: 650, y1: 860 }, lines: ['Rau củ tươi mới hái hồi sáng sớm đấy.', 'Bãi đất trống bên kia cất thêm cái nhà là đẹp.'] },
      { name: 'Chị Đào', sprite: 'florist', x: 1424, y: 810, action: 'wave', roam: true, speed: 16, roamZone: { x0: 1204, x1: 1664, y0: 700, y1: 870 }, lines: ['Hoa hồng với cúc trắng mới nở thơm nức luôn.', 'Lượn một vòng trại rồi ghé tiệm bánh nhé!'] },
      { name: 'Nam Phong', sprite: 'hoodie', x: 964, y: 720, action: 'music', roam: true, speed: 19, roamZone: { x0: 744, x1: 1304, y0: 560, y1: 790 }, lines: ['Đường đá mát lạnh, đi bộ buổi chiều đúng bài!', 'Bạn có hay đi dạo quanh bờ hồ không?'] },
      // 10 NPC cư dân đi dạo ngẫu nhiên khắp Trại Chẻo
      {
        name: 'Bé Na', outfit: 'sakura', x: 872, y: 496, action: 'wave', roam: true, speed: 20,
        lines: [
          'Dạo này Trại Chẻo đông vui như phố lớn luôn á!',
          'Nhà tầng mới nhìn xịn xò quá trời!',
          'Tí nữa mình ghé tiệm nội thất mua cái đèn bàn.',
        ],
      },
      {
        name: 'Anh Tuấn', sprite: 'lang_smith', x: 1088, y: 496, action: 'chat', roam: true, speed: 18,
        lines: [
          'Đường phố rộng rãi đi bộ thích ghê.',
          'Nghe nói khu này sắp sầm uất hơn cả trung tâm rồi!',
          'Chào buổi sáng nhé chủ trại!',
        ],
      },
      {
        name: 'Chị Mai', outfit: 'matcha', x: 1200, y: 496, action: 'music', roam: true, speed: 17,
        lines: [
          'Quán cà phê góc kia thơm lừng luôn.',
          'Hôm nay tuyết rơi nhẹ chụp ảnh đẹp hết sảy!',
          'Mình đang đi bộ hóng gió quanh khu biệt thự.',
        ],
      },
      {
        name: 'Bác Hùng', sprite: 'lang_carpenter', x: 1368, y: 496, action: 'chat', roam: true, speed: 15,
        lines: [
          'Dãy nhà ngang nhìn mặt bên này cân đối phết!',
          'Khu này quy hoạch gọn gàng, sạch sẽ thật đấy.',
          'Lát nữa bác đi dạo một vòng xem ai trồng được gì.',
        ],
      },
      {
        name: 'Linh', outfit: 'redcoat', x: 1536, y: 496, action: 'wave', roam: true, speed: 22,
        lines: [
          'Ê bạn ơi, tiệm nội thất mở cửa chưa?',
          'Mới tậu bộ sofa mới, đặt ở Tầng 2 siêu xinh!',
          'Trại Chẻo giờ nhìn như thị trấn thu nhỏ luôn.',
        ],
      },
      {
        name: 'Minh Khoa', sprite: 'blondGuy', x: 928, y: 676, action: 'music', roam: true, speed: 21,
        lines: [
          'Vừa xuống tàu là thấy không khí nhộn nhịp ghê.',
          'Mấy bé Chẻo cứ chạy lon ton quanh sân vui mắt quá.',
          'Đi dạo một vòng rồi lát ghé quán cà phê nghỉ chân.',
        ],
      },
      {
        name: 'Thảo', outfit: 'sunny', x: 1152, y: 676, action: 'chat', roam: true, speed: 19,
        lines: [
          'Nhà bạn rộng lắm luôn, chia cả phòng với bếp riêng!',
          'Hôm nào rảnh cho mình qua chơi với mấy bé Chẻo nhé.',
          'Trời lành lạnh mà dạo phố thế này dễ chịu thật.',
        ],
      },
      {
        name: 'Anh Dũng', sprite: 'glasses', x: 1376, y: 676, action: 'chat', roam: true, speed: 16,
        lines: [
          'Khu phố thương mại này có đủ cà phê với nội thất.',
          'Đi làm về dạo quanh công viên Chẻo là hết mệt.',
          'Nay bạn có hái hoa ở vườn chưa?',
        ],
      },
      {
        name: 'Hana', outfit: 'indigo', x: 1552, y: 676, action: 'wave', roam: true, speed: 20,
        lines: [
          'Trại Chẻo nhìn ấm áp giống thị trấn mùa đông quá!',
          'Mình thích mấy dãy nhà 2 tầng nằm ngang ghê.',
          'Đi tàu sang Nhật hay Pháp chơi nhớ rủ mình nha!',
        ],
      },
      {
        name: 'Bảo', sprite: 'barista', x: 1704, y: 500, action: 'wave', roam: true, speed: 18,
        lines: [
          'Phía đông dạo này cũng đông vui rồi nè.',
          'Mình đi giao cà phê mang đi quanh khu phố.',
          'Cần mua đồ uống thì ghé quán mình nhé!',
        ],
      },
      {
        name: 'Bác Tư', sprite: 'farmer', x: 2082, y: 678, action: 'chat',
        lines: [
          'Giếng nước đá bên ga múc tưới cây tiện lắm đấy!',
          '20 ô đất rộng thênh thang, tha hồ trồng hoa bốn mùa nhé.',
          'Nhớ tưới nước... à mà đất này lúc nào cũng ẩm rồi!',
        ],
      },
      {
        name: 'Cô Hoa', sprite: 'florist', x: 710, y: 474, action: 'wave',
        lines: [
          'Xe hoa tươi hôm nay có hướng dương với tulip hồng mới về nè!',
          'Hoa trồng ở nông trại hái bán được khối Xu luôn đó.',
        ],
      },
      {
        name: 'Bưu tá Nam', sprite: 'postman', x: 1084, y: 280, action: 'wave', roam: true, speed: 22,
        lines: [
          'Có thư mới từ bạn bè ở Paris với Kyoto gửi về nè!',
          'Đi giao thư khắp 4 mùa ở Trại Chẻo vui lắm.',
        ],
      },
      {
        name: 'Ông Ba', sprite: 'lang_elder', x: 1100, y: 690, action: 'chat',
        lines: [
          'Ngày xưa ở đây chỉ có tuyết, giờ đủ cả Xuân Hạ Thu Đông rồi.',
          'Ngồi ghế gỗ ngắm mấy đứa nhỏ dạo phố thật thanh bình.',
        ],
      },
      {
        name: 'An Nhạc sĩ', sprite: 'musician', x: 1170, y: 678, action: 'music',
        lines: [
          'Gió thổi qua quảng trường nghe như một bản acoustic nhẹ nhàng.',
          'Ngồi đây gảy đàn lúc lá thu rơi thì hết bài luôn!',
        ],
      },
      {
        name: 'Bác Sáu (Chủ tiệm gia súc)', sprite: 'npc_livestock_seller', x: 1280, y: 798, action: 'wave', isLivestockSeller: true,
        lines: [
          'Bò sữa, lợn hồng, gà mái, Capi béo đều có đủ! Xem thử nhé!',
          'Đủ 5 bé Capi là tụi nó tự xếp hàng đi theo bạn vui lắm!',
          'Cần mua gia súc thì bấm E gặp bác nha!',
        ],
      },
      {
        name: 'Chị Hạnh', sprite: 'florist', x: 1234, y: 816, action: 'chat',
        lines: [
          'Chuồng bò mới của trại dựng đẹp ghê!',
          'Mình đang tính mua thêm con bò sữa về lấy sữa tươi mỗi sáng.',
        ],
      },
      {
        name: 'Anh Quang', sprite: 'farmer', x: 1326, y: 814, action: 'wave',
        lines: [
          'Trứng gà với sữa ở trại này tươi rói luôn nha!',
          'Mua thêm 1 bé Capi là đủ 5 con xếp hàng đi dạo cả trại đấy!',
        ],
      },
      {
        name: 'Bé Tí', sprite: 'student', x: 1256, y: 832, action: 'music',
        lines: [
          'Waa mấy bé Capi được ở sân rộng quá kìa!',
          'Mình thích xem 5 bé Capi xếp chồng lên nhau cực luôn!',
        ],
      },
      {
        name: 'Đầu bếp Hải', sprite: 'chef', x: 1656, y: 656, action: 'chat',
        lines: [
          'Mẻ bánh mì mới ra lò thơm nức mũi luôn nè!',
          'Nếu trời đổ mưa rào mùa hạ thì vào tiệm làm miếng bánh nóng nhé.',
        ],
      },
      {
        name: 'Minh Thư', sprite: 'student', x: 894, y: 490, action: 'wave', roam: true, speed: 23,
        lines: [
          'Mình đang đi chụp ảnh thời tiết 4 mùa của Trại Chẻo để làm bài tập!',
          'Thích nhất là mùa xuân hoa anh đào rơi và mùa hè có đom đóm nắng vàng.',
        ],
      },
    ];
    // toạ độ trong cấu hình theo bản đồ phẳng cũ: người đi dạo chia nhau phố trên đồi và đồng bằng
    // dải thứ hai né sân hiên quán cà phê (x 1225-1609): sân rào kín, người lạc vào là kẹt ở hàng rào
    const STREETS = [{ x0: 480, x1: 1040, y0: 724, y1: 756 }, { x0: 1624, x1: 1840, y0: 724, y1: 796 }, { x0: 470, x1: 800, y0: 916, y1: 952 }, { x0: 1230, x1: 1840, y0: 912, y1: 936 }];
    const MOVED = { 'Cô Hoa': [960, 724], 'Bác Tư': [2082, 1062], 'Đầu bếp Hải': [1656, 1104], 'Bác Sáu (Chủ tiệm gia súc)': [920, 932], 'Chị Hạnh': [968, 930], 'Anh Quang': [1040, 934], 'Bé Tí': [1096, 936], 'Sophie': [590, 1108], 'Lucas': [890, 1108], 'Ông Ba': [1372, 1046], 'An Nhạc sĩ': [1262, 964] };
    let street = 0;
    for (const v of visitorCfg) {
      if (MOVED[v.name]) [v.x, v.y] = MOVED[v.name];
      else if (v.roam) v.roamZone = STREETS[street++ % STREETS.length];
      else v.y += 256;
    }
    const findRoamStart = z => {
      for (let k = 0; k < 40; k++) {
        const x = z.x0 + Math.random() * (z.x1 - z.x0), y = z.y0 + Math.random() * (z.y1 - z.y0);
        if (!hit(MapData.world.solids, x, y, 5, 5)) return [x, y];
      }
      return [1160, 700];
    };
    this.visitors = visitorCfg.map((v, i) => {
      const [sx, sy] = v.roam ? findRoamStart(v.roamZone) : [v.x, v.y];
      return {
        ...v,
        x: sx, y: sy, homeX: sx, homeY: sy, gx: sx, gy: sy, dir: 'down', f: 0, ft: 0, moving: false, pTimer: 0.6 + Math.random() * 2.4, pMoving: false, rot: 0, greeted: false,
        a: new Actor(this),
        ic: this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(7e5).setVisible(false),
        flip: false, timer: v.roam ? (0.3 + Math.random() * 2.4) : (1 + i * .7), actOn: !v.roam, hop: 0, phase: i * 1.4, curSpeed: (v.speed || 18) * (0.88 + Math.random() * 0.24), stuckT: 0, lastX: sx, lastY: sy, lookDir: 'down', lookT: 1 + Math.random() * 2.5,
        saidAt: -15 + i * 2.5, ambientCd: v.roam ? 14 : 7, ambientDist: v.roam ? 42 : 68, _lastLine: -1,
      };
    });
  },
  updateVisitors(dt) {
    const frame = Math.floor(G.t * 2.2) % 2;
    for (const v of this.visitors) {
      v.hop = Math.max(0, v.hop - dt);
      v.timer -= dt;
      const dist = Math.hypot(v.x - this.me.x, v.y - this.me.y);
      let dy = 0, showIcon = false, iconKind = v.action;
      if (v.roam) {
        if (v.moving) {
          // Chậm lại / quay mặt chào nhẹ khi người chơi đến gần
          const greetPause = dist < 38;
          if (greetPause) {
            v.flip = this.me.x < v.x;
            v.lookDir = Math.abs(this.me.x - v.x) > Math.abs(this.me.y - v.y) ? 'side' : (this.me.y < v.y ? 'up' : 'down');
            if (v.action === 'wave') dy = -Math.abs(Math.sin(G.t * 7.5 + v.phase)) * 1.1;
          } else {
            const arrived = moveDog(v, dt, v.curSpeed || v.speed || 18, MapData.world.solids, OB, MapData.worldNav);
            // Tách nhẹ khỏi NPC khác để không đi chồng lên nhau
            for (const o of this.visitors) {
              if (o === v || !o.roam) continue;
              const dxo = v.x - o.x, dyo = v.y - o.y;
              const d2 = dxo * dxo + dyo * dyo;
              if (d2 > 0.5 && d2 < 289) {
                const d = Math.sqrt(d2);
                const push = ((17 - d) / 17) * 14 * dt;
                const nx = v.x + (dxo / d) * push, ny = v.y + (dyo / d) * push;
                if (!hit(MapData.world.solids, nx, ny, 4, 4)) { v.x = nx; v.y = ny; }
              }
            }
            const moved = Math.hypot(v.x - v.lastX, v.y - v.lastY);
            v.stuckT = moved < 6 * dt ? (v.stuckT || 0) + dt : 0;
            v.lastX = v.x; v.lastY = v.y;
            if (arrived || v.stuckT > 1.1) {
              v.moving = false;
              v.stuckT = 0;
              v.f = 0;
              v.actOn = Math.random() < 0.65;
              v.timer = 1.4 + Math.random() * 4.2;
              v.lookT = 1.0 + Math.random() * 2.2;
              v.lookDir = Math.random() < 0.65 ? 'down' : (Math.random() < 0.5 ? 'side' : 'up');
            } else {
              v.flip = v.dir === 'left';
              v.lookDir = (v.dir === 'left' || v.dir === 'right') ? 'side' : v.dir;
              dy = -Math.abs(Math.sin(G.t * 7.8 + v.phase)) * 1.25;
            }
          }
          showIcon = dist < 44;
        } else {
          // Thỉnh thoảng quay đầu nhìn quanh tự nhiên khi đứng nghỉ
          v.lookT = (v.lookT || 1.5) - dt;
          if (v.lookT <= 0 && dist >= 44) {
            v.lookT = 1.4 + Math.random() * 2.6;
            const r = Math.random();
            if (r < 0.45) v.lookDir = 'down';
            else if (r < 0.85) { v.lookDir = 'side'; v.flip = Math.random() < 0.5; }
            else v.lookDir = 'up';
          }
          if (v.timer <= 0) {
            let ok = false;
            const z = v.roamZone;
            for (let k = 0; k < 20; k++) {
              const wide = Math.random() < 0.28;
              const a = Math.random() * Math.PI * 2;
              const r = 65 + Math.random() * 190;
              const tx = wide ? (z.x0 + Math.random() * (z.x1 - z.x0)) : clamp(v.x + Math.cos(a) * r, z.x0, z.x1);
              const ty = wide ? (z.y0 + Math.random() * (z.y1 - z.y0)) : clamp(v.y + Math.sin(a) * r * 0.72, z.y0, z.y1);
              if (!hit(MapData.world.solids, tx, ty, 5, 5)) {
                v.gx = tx; v.gy = ty;
                v.curSpeed = (v.speed || 18) * (0.85 + Math.random() * 0.30);
                v.moving = true; v.actOn = false; v.stuckT = 0;
                ok = true; break;
              }
            }
            if (!ok) v.timer = 0.8 + Math.random() * 1.4;
          }
          showIcon = v.actOn || dist < 44;
          if (dist < 44) {
            v.flip = this.me.x < v.x;
            v.lookDir = Math.abs(this.me.x - v.x) > Math.abs(this.me.y - v.y) ? 'side' : (this.me.y < v.y ? 'up' : 'down');
            if (v.action === 'wave') dy = -Math.abs(Math.sin(G.t * 7.5 + v.phase)) * 1.1;
          } else if (v.action === 'music' && v.actOn) dy = Math.sin(G.t * 4 + v.phase) < 0 ? -1 : 0;
        }
        if (v.hop > 0) dy -= Math.sin((v.hop / .35) * Math.PI) * 3;
        const movingNow = v.moving && dist >= 38;
        const dKey = movingNow ? v.lookDir : (v.lookDir === 'up' ? 'up' : v.lookDir === 'side' ? 'side' : 'idle');
        const vFrame = movingNow ? v.f : (Math.floor(G.t * 1.5 + v.phase) % 2);
        const spr = v.outfit ? girl(dKey === 'idle' ? 'down' : dKey, movingNow ? v.f : 0, v.outfit) : guestSprite(v.sprite, vFrame, movingNow, dKey);
        v.a.set(spr, v.x, v.y + dy, spr.width / 2, spr.height - 2, v.flip, 12);
      } else {
        if (v.timer <= 0) { v.actOn = !v.actOn; v.timer = v.actOn ? 2.6 + Math.random() * 2.2 : 1.4 + Math.random() * 2.0; }
        // Tuần tra đi dạo nhẹ quanh khu vực (đặc biệt khu chuồng Chẻo & Khu Chợ)
        let walking = false;
        if (v.patrol || v.patrolY) {
          v.pTimer -= dt;
          if (!v.pMoving && v.pTimer <= 0) {
            const tx = v.homeX + (v.patrol ? (Math.random() * 2 - 1) * v.patrol : 0);
            const ty = v.homeY + (v.patrolY ? (Math.random() * 2 - 1) * v.patrolY : (v.patrol ? (Math.random() * 2 - 1) * 8 : 0));
            if (!hit(MapData.world.solids, tx, ty, 5, 5)) { v.gx = tx; v.gy = ty; v.pMoving = true; }
            v.pTimer = 2.0 + Math.random() * 2.8;
          }
          if (v.pMoving) {
            const pdx = v.gx - v.x, pdy = v.gy - v.y, pd = Math.hypot(pdx, pdy);
            if (pd < 1.5) {
              v.pMoving = false;
              v.pTimer = 1.6 + Math.random() * 2.6;
            } else {
              const spd = 16;
              const step = Math.min(pd, spd * dt);
              const nx = v.x + (pdx / pd) * step, ny = v.y + (pdy / pd) * step;
              if (!hit(MapData.world.solids, nx, ny, 4, 4)) { v.x = nx; v.y = ny; walking = true; }
              else { v.pMoving = false; v.pTimer = 1.0; }
              if (Math.abs(pdx) > 0.3) v.flip = pdx < 0;
            }
          }
        }
        // Chào mừng vui vẻ khi người chơi đến gần
        if (dist < 48) {
          if (!v.greeted) { v.greeted = true; v.hop = 0.32; }
          v.flip = this.me.x < v.x;
        } else {
          if (dist > 64) v.greeted = false;
          if (!walking && v.name === 'Cô Camille') v.flip = true;
          else if (!walking && Math.sin(G.t * 0.55 + v.phase) > 0.92) v.flip = !v.flip;
        }
        showIcon = v.actOn || dist < 52;
        // Nhịp thở, lắc lư nhẹ và nhún chân sinh động
        let sx = CHAR_SCALE, sy = CHAR_SCALE, rot = 0;
        if (walking) {
          const w = Math.sin(G.t * 10 + v.phase);
          dy = -Math.abs(w) * 1.9;
          rot = w * 0.07;
          sx = CHAR_SCALE * (1 - Math.abs(w) * 0.04);
          sy = CHAR_SCALE * (1 + Math.abs(w) * 0.05);
        } else {
          const br = Math.sin(G.t * 3.1 + v.phase);
          sx = CHAR_SCALE * (1 - br * 0.028);
          sy = CHAR_SCALE * (1 + br * 0.036);
          rot = Math.sin(G.t * 2.0 + v.phase) * 0.035;
          if (v.action === 'wave' && (dist < 52 || v.actOn)) {
            dy = -Math.abs(Math.sin(G.t * 7.5 + v.phase)) * 1.6;
            rot = Math.sin(G.t * 7.5 + v.phase) * 0.065;
          } else if (v.action === 'music' && v.actOn) {
            dy = -Math.abs(Math.sin(G.t * 5.2 + v.phase)) * 1.8;
            rot = Math.sin(G.t * 5.2 + v.phase) * 0.06;
          } else if (v.action === 'chat' && v.actOn) {
            dy = -Math.abs(Math.sin(G.t * 4.2 + v.phase)) * 0.9;
          }
        }
        if (v.hop > 0) dy -= Math.sin((v.hop / .35) * Math.PI) * 3.8;
        if (v.tex && this.textures.exists(v.tex)) {
          if (v.a.key !== v.tex) {
            v.a.key = v.tex;
            v.a.im.setTexture(v.tex).setOrigin(0.5, 1);
          }
          v.a.im.setFlipX(v.flip).setScale(sx, sy).setRotation(rot).setPosition(Math.round(v.x), Math.round(v.y + dy)).setDepth(v.y + (v.isLivestockSeller ? 4 : 0));
          const shS = Math.max(0.7, 1 - Math.abs(dy) * 0.055);
          v.a.sh.setPosition(Math.round(v.x), Math.round(v.y) - 1).setDisplaySize(14 * CHAR_SCALE * shS, 5 * CHAR_SCALE * shS).setDepth(v.y - .5);
        } else {
          const spr = guestSprite(v.sprite, Math.floor(G.t * 1.6 + v.phase) % 2, false);
          v.a.set(spr, v.x, v.y + dy, spr.width / 2, spr.height - 2, v.flip, 12);
        }
      }
      if (showIcon && ['chat', 'music', 'wave'].includes(iconKind)) {
        const ic = cafeActIcon(iconKind, frame);
        v.ic.setTexture(texKey(this, ic)).setPosition(Math.round(v.x), Math.round(v.y - 36 + dy - Math.sin(G.t * 3 + v.phase) * 1.2)).setVisible(true);
      } else v.ic.setVisible(false);
    }
  },
};
