// Tiệc YEP: cuộc thi King & Queen và vương miện.

// Tạo kịch bản thi King & Queen có chấm điểm đáp án + đối thủ (Mai & Linh) trả lời random
export function buildPageantContest(onDone) {
  let myScore = 0;
  let maiScore = 0;
  let linhScore = 0;
  const randPts = () => [3, 2, 1, 0][Math.floor(Math.random() * 4)];
  const rivalComment = (name, pts) => pts === 3 ? `${name} trả lời xuất sắc (+3đ)!`
    : pts === 2 ? `${name} trả lời khá ổn (+2đ).`
    : pts === 1 ? `${name} hơi run nhẹ (+1đ).`
    : `${name} bị lạc đề mất rồi (0đ)!`;

  const scoreLine = () => {
    const m = randPts(), l = randPts();
    maiScore += m; linhScore += l;
    return `${rivalComment('Mai', m)} ${rivalComment('Linh', l)}`;
  };

  return [
    {
      speaker: 'Chủ tịch', sprite: 'chairman',
      text: 'Chào mừng đến với chung kết QUEEN • YEP 2026! Hôm nay có 3 thí sinh: Bạn (Đầm Đuôi Cá), Mai (Đầm Kem Đào) và Linh (Đầm Ngân Hà). Ai điểm cao nhất sau 3 câu sẽ đăng quang!',
    },
    {
      speaker: 'Chị Trang (HR)', sprite: 'hrm',
      text: 'Câu 1 (3đ): Khi sát deadline cuối năm mà đồng đội quá tải, đáp án nào ghi điểm cao nhất?',
      choices: [
        {
          label: 'A. Chủ động chia việc, phối hợp gỡ từng đầu mục đúng hạn.',
          onPick: () => { myScore += 3; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Em sẽ chủ động nhận thêm việc trong khả năng để cả team về đích cùng nhau ạ!' },
            { speaker: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead', text: 'Đáp án chuẩn mực! Bạn (+3đ). ' + scoreLine() },
          ],
        },
        {
          label: 'B. Đi mua trà sữa cho cả phòng rồi tính sau.',
          onPick: () => { myScore += 1; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Em sẽ đi mua trà sữa trước cho cả phòng vui rồi tính tiếp ạ!' },
            { speaker: 'Chị Vy (Sale)', sprite: 'glasses', text: 'Dễ thương đó nhưng hơi chậm tiến độ nha! Bạn (+1đ). ' + scoreLine() },
          ],
        },
        {
          label: 'C. Tắt máy đi ngủ sớm cho khoẻ.',
          onPick: () => { myScore += 0; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Em nghĩ chắc… tắt máy đi ngủ sớm cho khoẻ ạ.' },
            { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Ồ hơi lạc đề mất rồi! Bạn (0đ). ' + scoreLine() },
          ],
        },
      ],
    },
    {
      speaker: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead',
      text: 'Câu 2 (3đ): Yếu tố cốt lõi nhất để bài viết SEO lên Top 1 bền vững là gì?',
      choices: [
        {
          label: 'A. Hiểu đúng ý định người đọc & tối ưu nội dung giá trị.',
          onPick: () => { myScore += 3; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Quan trọng nhất là đúng Search Intent, viết có tâm và tối ưu kỹ thuật đều đặn ạ!' },
            { speaker: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead', text: 'Chính xác tuyệt đối! Bạn (+3đ). ' + scoreLine() },
          ],
        },
        {
          label: 'B. Nhồi thật nhiều từ khoá lặp đi lặp lại trong bài.',
          onPick: () => { myScore += 0; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Cứ lặp lại từ khoá thật nhiều lần chắc là lên top thôi ạ!' },
            { speaker: 'Anh Đức (Trưởng phòng)', sprite: 'deptHead', text: 'Sai mất rồi, Google phạt spam đó! Bạn (0đ). ' + scoreLine() },
          ],
        },
        {
          label: 'C. Viết thật dài cho có vẻ chuyên nghiệp.',
          onPick: () => { myScore += 1; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Em cứ viết thật dài để nhìn bài đầy đặn hơn ạ.' },
            { speaker: 'Chị Trang (HR)', sprite: 'hrm', text: 'Cũng có ý nhưng chưa đúng trọng tâm! Bạn (+1đ). ' + scoreLine() },
          ],
        },
      ],
    },
    {
      speaker: 'Chị Vy (Sale)', sprite: 'glasses',
      text: 'Câu 3 (3đ): Nếu trở thành Queen đêm YEP 2026, bạn chọn thông điệp nào cho cả công ty?',
      choices: [
        {
          label: 'A. Cảm ơn tập thể đã đồng hành & chúc cả nhà bứt phá!',
          onPick: () => { myScore += 3; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Vương miện này thuộc về tinh thần đoàn kết của cả nhà! Chúc năm mới bứt phá rực rỡ!' },
            { speaker: 'Chủ tịch', sprite: 'chairman', text: 'Câu trả lời xứng đáng hoa hậu! Bạn (+3đ). ' + scoreLine() },
          ],
        },
        {
          label: 'B. Hôm nay mình xinh nhất nên mình xứng đáng!',
          onPick: () => { myScore += 1; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Thật ra hôm nay em mặc đầm xinh nhất nên em xứng đáng ạ!' },
            { speaker: 'Chị Vy (Sale)', sprite: 'glasses', text: 'Tự tin ghê nha! Bạn (+1đ). ' + scoreLine() },
          ],
        },
        {
          label: 'C. Em chỉ mong hết tiệc sớm để về đi ngủ thôi.',
          onPick: () => { myScore += 0; },
          reply: [
            { speaker: 'Bạn', sprite: 'office_player', text: 'Em hơi buồn ngủ rồi, mong hết tiệc sớm ạ…' },
            { speaker: 'Chị Trang (HR)', sprite: 'hrm', text: 'Trời ơi cả hội trường cười xỉu! Bạn (0đ). ' + scoreLine() },
          ],
        },
      ],
    },
    {
      speaker: 'Chủ tịch', sprite: 'chairman',
      text: 'Đã có kết quả chung cuộc từ Ban Giám Khảo! Hãy cùng hướng mắt lên sân khấu đón chờ khoảnh khắc trao vương miện!',
      choices: [
        {
          label: 'Công bố người chiến thắng!',
          onPick: () => {
            let winnerId = 'player', winnerName = 'Bạn';
            if (maiScore > myScore && maiScore >= linhScore) { winnerId = 'mai'; winnerName = 'Mai (Marketing)'; }
            else if (linhScore > myScore && linhScore > maiScore) { winnerId = 'linh'; winnerName = 'Linh (Design)'; }
            if (onDone) onDone({ winnerId, winnerName, myScore, maiScore, linhScore });
          },
          reply: [],
        },
      ],
    },
  ];
}

// Vương miện Queen pixel art gắn trực tiếp lên đầu nhân vật trong cutscene trao giải
export function queenCrownSprite() {
  const [c, g] = mk(17, 12);
  // Nền vương miện vàng kim 3 đỉnh + 2 đỉnh phụ
  R(g, '#b87a10', 2, 7, 13, 4);
  R(g, '#f0b828', 2, 6, 13, 4);
  R(g, '#ffe45e', 3, 6, 11, 2);
  // 5 chóp nhọn vương miện
  R(g, '#f0b828', 2, 4, 2, 3); R(g, '#ffe45e', 2, 3, 2, 2); R(g, '#fff8c4', 2, 2, 1, 1);
  R(g, '#f0b828', 5, 4, 2, 3); R(g, '#ffe45e', 5, 3, 1, 2);
  R(g, '#f0b828', 7, 2, 3, 5); R(g, '#ffe45e', 8, 1, 1, 5); R(g, '#fff8c4', 8, 0, 1, 2);
  R(g, '#f0b828', 10, 4, 2, 3); R(g, '#ffe45e', 11, 3, 1, 2);
  R(g, '#f0b828', 13, 4, 2, 3); R(g, '#ffe45e', 13, 3, 2, 2); R(g, '#fff8c4', 14, 2, 1, 1);
  // Đá quý đỏ, xanh dương, xanh lá giống mẫu
  R(g, '#ff2e55', 8, 7, 1, 2); R(g, '#ff9bb0', 8, 7, 1, 1); // ruby giữa
  R(g, '#38bdf8', 4, 8, 2, 1); // sapphire trái
  R(g, '#38bdf8', 11, 8, 2, 1); // sapphire phải
  R(g, '#22c55e', 6, 7, 1, 1); // emerald
  R(g, '#22c55e', 10, 7, 1, 1); // emerald
  R(g, '#9c650c', 2, 10, 13, 1); // bóng viền đáy
  return outline(c, '#3a1f10');
}
