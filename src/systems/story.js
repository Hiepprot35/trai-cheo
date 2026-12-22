// Quản lý cốt truyện (lưu localStorage bằng 1 khóa JSON có phiên bản)
const STORY_KEY = 'trai-cheo-story-v1';

const defaultState = () => ({
  chapter: 'start',
  seen: {},
});

class StoryManager {
  constructor() {
    this.data = this.load();
  }
  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORY_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return defaultState();
      return {
        chapter: typeof raw.chapter === 'string' ? raw.chapter : 'start',
        seen: raw.seen && typeof raw.seen === 'object' ? { ...raw.seen } : {},
      };
    } catch {
      return defaultState();
    }
  }
  save() {
    try { localStorage.setItem(STORY_KEY, JSON.stringify(this.data)); } catch { /* bỏ qua nếu trình duyệt chặn */ }
  }
  hasSeen(id) {
    return !!this.data.seen[id];
  }
  mark(id, chapter) {
    this.data.seen[id] = true;
    if (chapter) this.data.chapter = chapter;
    this.save();
  }
  reset() {
    this.data = defaultState();
    this.save();
  }
}

export const Story = new StoryManager();

export function buildSpiritedIntroScript(onAccept) {
  return [
    { speaker: 'Bưu tá Nam', sprite: 'postman', text: 'Cheehiroo ơi! Nguy to rồi, thở không ra hơi đây…!' },
    { speaker: 'Bưu tá Nam', sprite: 'postman', text: 'Hồi nãy một bé Chẻo trong trại ngửi thấy mùi bánh bốc khói thơm phức, thế là ham ăn chạy tọt qua cổng đường hầm mất tiêu!' },
    { speaker: 'Bưu tá Nam', sprite: 'postman', text: 'Mình chạy theo thì thấy bên kia đường hầm chính là thế giới Spirited Away (Vùng Đất Linh Hồn) — lạc vào đó lâu là nguy lắm!' },
    {
      speaker: 'Bưu tá Nam', sprite: 'postman',
      text: 'Giờ cả trại chỉ trông vào Cheehiroo vào trong đó giải cứu bé Chẻo về thôi!',
      choices: [
        {
          label: 'Đi ngay! Mình phải cứu bé Chẻo về!',
          onPick: () => onAccept && onAccept('brave'),
          reply: [
            { speaker: 'Bạn', sprite: 'player', text: 'Bé Chẻo ham ăn quá đi! Mình sẽ vào Spirited Away đưa bé về ngay!' },
            { speaker: 'Bưu tá Nam', sprite: 'postman', text: 'Tuyệt quá! Cậu lại gặp Haku đứng gần đường lên nhà để hỏi lối vào thế giới bên kia nhé!' },
          ],
        },
        {
          label: 'Bé Chẻo lạc ở đâu, ai biết đường vào?',
          onPick: () => onAccept && onAccept('ask'),
          reply: [
            { speaker: 'Bạn', sprite: 'player', text: 'Nhưng mình vào Vùng Đất Linh Hồn bằng cách nào bây giờ?' },
            { speaker: 'Bưu tá Nam', sprite: 'postman', text: 'Cậu lại hỏi Haku đứng gần lối lên Nhà Chẻo đi! Haku là thần sông ở đó nên rành đường lắm.' },
          ],
        },
        {
          label: 'Lại ham ăn rồi… để mình chuẩn bị!',
          onPick: () => onAccept && onAccept('prep'),
          reply: [
            { speaker: 'Bạn', sprite: 'player', text: 'Trời ạ, lại ham ăn nữa rồi… Để mình chuẩn bị đồ rồi đi cứu bé!' },
            { speaker: 'Bưu tá Nam', sprite: 'postman', text: 'Ừ, nhớ mang theo ít Xu hoặc đồ ăn ngon dụ bé, xong cứ qua gặp Haku nhé!' },
          ],
        },
      ],
    },
  ];
}

export function buildNightFlightScript(onAction) {
  return [
    { speaker: 'Haku', sprite: 'haku', text: 'Bám chắc vào nhé Cheehiroo… gió đêm trên dòng sông này thổi mạnh lắm.' },
    { speaker: 'Haku', sprite: 'haku', text: 'Mình phải nói thật với cậu… Mình đã bị Yubaba kiểm soát từ lâu vì đã quên mất tên thật của chính mình.' },
    { speaker: 'Haku', sprite: 'haku', text: 'Nếu bây giờ quay về Nhà Tắm Dầu mà vẫn không nhớ ra tên thật, Yubaba sẽ hoàn toàn khống chế mình… nguy hiểm lắm!' },
    { speaker: 'Bạn', sprite: 'player', text: 'Haku ơi… khoan đã! Hồi nhỏ mình từng ngã xuống một dòng sông xanh biếc, có một vị thần đã cứu mình…' },
    {
      speaker: 'Bạn', sprite: 'player',
      text: 'Tên dòng sông đó… tên thật của Haku là gì nhỉ?',
      choices: [
        {
          label: 'Nigihayami Kohaku Nushi',
          onPick: () => onAction && onAction('correct'),
          reply: [
            { speaker: 'Haku', sprite: 'haku', text: '…! Nigihayami Kohaku Nushi… Đúng rồi! Là tên thật của mình!' },
            { speaker: 'Haku', sprite: 'haku', text: 'Lời nguyền của Yubaba đã tan biến rồi! Cảm ơn cậu, Cheehiroo! Phía trước là Nhà Tắm Dầu — mình đi cứu bé Chẻo ngay nhé!' },
          ],
        },
        {
          label: 'Kurogane Tatsuo',
          onPick: () => onAction && onAction('wrong'),
          reply: [
            { speaker: 'Haku', sprite: 'haku', text: 'Không phải… đầu mình đau quá… Yubaba đang siết chặt phép thuật lên mình rồi!' },
            { speaker: 'Bạn', sprite: 'player', text: 'Chết rồi, sai tên thật mất! Phải quay về Trại Chẻo báo ngay cho NV9 thôi!' },
          ],
        },
        {
          label: 'Hayao Mizuki',
          onPick: () => onAction && onAction('wrong'),
          reply: [
            { speaker: 'Haku', sprite: 'haku', text: 'Không đúng đâu Cheehiroo… Mình vẫn không thoát khỏi sự khống chế của Yubaba được!' },
            { speaker: 'Bạn', sprite: 'player', text: 'Nguy quá, đoán sai tên rồi! Mình phải quay về Trại Chẻo báo lại cho NV9 ngay!' },
          ],
        },
      ],
    },
  ];
}

export function buildSpiritWorldIntroScript(onAction) {
  return [
    { speaker: 'Haku', sprite: 'haku', text: 'Tới nơi rồi, đây là Nhà Tắm Dầu (Aburaya) ở Vùng Đất Linh Hồn.' },
    { speaker: 'Haku', sprite: 'haku', text: 'Trên cây cầu đỏ có một đàn lợn đang chạy qua lại… Họ nói bé Chẻo ham ăn có thể đang bị giấu trong số này!' },
    { speaker: 'Haku', sprite: 'haku', text: 'Nhớ thật kỹ nhé Cheehiroo: hãy nhìn từng chú lợn — rồi chọn xem bé nào là Chẻo, hoặc tin vào trực giác của cậu!' },
    {
      speaker: 'Haku', sprite: 'haku',
      text: 'Cậu muốn thử đoán ngay bây giờ không?',
      choices: [
        {
          label: 'Để mình xem kỹ đàn lợn!',
          onPick: () => onAction && onAction('inspect'),
          reply: [
            { speaker: 'Bạn', sprite: 'player', text: 'Ừ, để mình chạm vào từng chú lợn xem sao… rồi bấm E để chốt đáp án!' },
          ],
        },
        {
          label: 'Không có bé Chẻo nào trong đàn lợn này cả!',
          onPick: () => onAction && onAction('correct'),
          reply: [
            { speaker: 'Bạn', sprite: 'player', text: 'Khoan đã! Cả 6 chú đều là lợn thật mà — KHÔNG có bé Chẻo nào trong đàn lợn này cả!' },
            { speaker: 'Haku', sprite: 'haku', text: 'Đúng rồi Cheehiroo!! Cậu đã vượt qua phép thử của Vùng Đất Linh Hồn!' },
          ],
        },
      ],
    },
  ];
}

export function buildSpiritWorldWinScript(onFinish) {
  return [
    { speaker: 'Haku', sprite: 'haku', text: 'Tuyệt vời lắm Cheehiroo! Không có chú lợn nào là Chẻo cả — cậu ấy chỉ mải ăn trong bếp thôi!' },
    { speaker: 'Bạn', sprite: 'player', text: 'Á! Bé Chẻo chạy ra từ cổng Nhà Tắm Dầu kìa! Lại đây mau nào, ham ăn quá đi!' },
    { speaker: 'Haku', sprite: 'haku', text: 'Giờ thì lời nguyền đã được hóa giải. Đưa bé Chẻo về lại Trại Chẻo thôi! (+200 Xu)' },
    {
      speaker: 'Haku', sprite: 'haku',
      text: 'Cậu muốn về Trại Chẻo ngay bây giờ chứ?',
      choices: [
        {
          label: 'Về Trại Chẻo ngay!',
          onPick: () => onFinish && onFinish('return'),
        },
        {
          label: 'Ở lại ngắm Nhà Tắm Dầu chút nữa',
          onPick: () => onFinish && onFinish('stay'),
        },
      ],
    },
  ];
}
