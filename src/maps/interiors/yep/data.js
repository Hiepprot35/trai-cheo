// Tiệc YEP: kích thước, sổ sự kiện theo ngày và lời bói.
import { G } from '../../../core/data.js';
import { readJSON, writeJSON } from '../../../core/storage.js';

export const YW = 44 * 16, YH = 34 * 16, YHZ = 104, YRAIL = YH - 16;

export const YSTATION = { x: 352, y: 500 }; // điểm quay lại Văn phòng

export const YSHOPS = [
  { id: 'stage_pageant', x: 294, y: 204, label: 'Thi King & Queen YEP (E)' },
  { id: 'stage_mic', x: 352, y: 204, label: 'Sân khấu • Nâng ly YEP (E)' },
  { id: 'checkin_yep', x: 132, y: 374, label: 'Nhận Lì Xì Tết (E)' },
  { id: 'lucky_draw', x: 572, y: 374, label: 'Bốc thăm may mắn (E)' },
  { id: 'buffet', x: 352, y: 406, label: 'Thưởng thức Tiệc Tết (E)' },
  { id: 'exit_office', x: 352, y: 500, label: 'Quay lại Văn phòng (E)' },
];

const YEP_KEY = 'trai-cheo-yep-v1';

const todayStr = () => `day${G.day}`;

export const YepLog = {
  load() {
    const t = todayStr();
    try {
      const raw = readJSON(YEP_KEY);
      if (raw && raw.day === t) {
        return { day: t, lixi: !!raw.lixi, draw: !!raw.draw, buffet: !!raw.buffet, toast: !!raw.toast, queen: !!raw.queen, queenName: raw.queenName || '' };
      }
    } catch { /* bỏ qua */ }
    return { day: t, lixi: false, draw: false, buffet: false, toast: false, queen: false, queenName: '' };
  },
  save(s) {
    writeJSON(YEP_KEY, s);
    return s;
  },
  mark(field) {
    const s = this.load();
    const first = !s[field];
    s[field] = true;
    this.save(s);
    return { first, state: s };
  },
};

export const YEP_FORTUNES = [
  { text: 'Quẻ Đại Cát: Năm mới tiền vào như nước, KPI vượt 200%!', coins: 50 },
  { text: 'Quẻ Hồng Phát: Traffic SEO lên top 1 Google toàn tập!', coins: 45 },
  { text: 'Quẻ An Khang: Cả năm khoẻ mạnh, deadline nhẹ tênh!', coins: 35 },
  { text: 'Quẻ Nhân Duyên: Gặp toàn đồng đội dễ thương, sếp tâm lý!', coins: 40 },
  { text: 'Quẻ Tài Lộc: Trúng giải khuyến khích tiệc cuối năm!', coins: 30 },
  { text: 'Quẻ May Mắn: Cả năm đi làm không bao giờ tắc đường!', coins: 35 },
];
