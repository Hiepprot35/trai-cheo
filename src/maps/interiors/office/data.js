// Văn phòng: kích thước, chỗ ra vào, sổ chấm công và nội dung công việc.
import { G } from '../../../core/data.js';
import { readJSON, writeJSON } from '../../../core/storage.js';

export const OW = 56 * 16, OH = 38 * 16, OHZ = 104, ORAIL = 586;

// chỗ bước ra khỏi thang máy (lên từ sảnh Golden Palace); ORAIL chỉ còn là mép nam của sàn
export const OSTATION = { x: 790, y: 298 };

export const OSHOPS = [
  { id: 'checkin', x: 726, y: 296, label: 'Máy chấm công (E)' },
  { id: 'workdesk', x: 586, y: 356, label: 'Làm việc tại bàn (E)' },
  { id: 'pantry', x: 744, y: 454, label: 'Pantry cà phê (E)' },
  { id: 'yep', x: 428, y: 218, label: 'Vào Tiệc Tết YEP (E)' },
  { id: 'exit', x: OSTATION.x, y: OSTATION.y - 6, label: 'Thang máy xuống sảnh (E)' },
];

const WORK_KEY = 'trai-cheo-work-v1';

const todayStr = () => `day${G.day}`;

const nowHM = () => `${String(Math.floor(G.h)).padStart(2, '0')}:${String(Math.floor(G.h % 1 * 60)).padStart(2, '0')}`;

export const WorkLog = {
  load() {
    const t = todayStr();
    try {
      const raw = readJSON(WORK_KEY);
      if (raw && typeof raw === 'object') {
        if (raw.day !== t) {
          return { day: t, checkedIn: false, inTime: '', worked: false, saleDone: false, saleCount: raw.saleCount || 0, checkedOut: false, outTime: '', totalDays: raw.totalDays || 0 };
        }
        return {
          day: t,
          checkedIn: !!raw.checkedIn,
          inTime: raw.inTime || '',
          worked: !!raw.worked,
          saleDone: !!raw.saleDone,
          saleCount: raw.saleCount || 0,
          checkedOut: !!raw.checkedOut,
          outTime: raw.outTime || '',
          totalDays: raw.totalDays || 0,
        };
      }
    } catch { /* bỏ qua */ }
    return { day: t, checkedIn: false, inTime: '', worked: false, saleDone: false, saleCount: 0, checkedOut: false, outTime: '', totalDays: 0 };
  },
  save(s) {
    writeJSON(WORK_KEY, s);
    return s;
  },
  checkIn() {
    const s = this.load();
    if (s.checkedIn) return { ok: false, state: s };
    s.checkedIn = true; s.inTime = nowHM();
    this.save(s);
    return { ok: true, state: s };
  },
  doWork() {
    const s = this.load();
    if (!s.checkedIn) return { ok: false, reason: 'not_in', state: s };
    if (s.worked) return { ok: false, reason: 'done', state: s };
    s.worked = true;
    this.save(s);
    return { ok: true, state: s };
  },
  completeSale(words = 0) {
    const s = this.load();
    if (words < 10) return { ok: false, reason: 'short', state: s };
    const firstToday = !s.saleDone;
    s.saleDone = true;
    if (firstToday) s.saleCount = (s.saleCount || 0) + 1;
    this.save(s);
    return { ok: true, firstToday, state: s };
  },
  checkOut() {
    const s = this.load();
    if (!s.checkedIn) return { ok: false, reason: 'not_in', state: s };
    if (s.checkedOut) return { ok: false, reason: 'done', state: s };
    s.checkedOut = true; s.outTime = nowHM();
    s.totalDays = (s.totalDays || 0) + 1;
    this.save(s);
    return { ok: true, state: s };
  },
};

export const WORK_TASKS = [
  'Đã fix xong 3 bug, đẩy PR và cập nhật báo cáo KPI!',
  'Đã hoàn thành API mới và test xanh lè cả bộ unit test!',
  'Đã review PR cho team và chốt kế hoạch sprint tiếp theo!',
  'Đã xử lý xong task ưu tiên và báo cáo tiến độ cho Trưởng phòng!',
];

export const SALE_PROMPTS = [
  'Ticket từ Lead: Viết 10 từ SEO rủ khách đi Trại Chẻo cuối tuần.',
  'Ticket từ Lead: Viết 10 từ SEO giới thiệu Son 3CE Kuromi Olive Hàn Quốc.',
  'Ticket từ Lead: Viết 10 từ SEO tuýp Sữa rửa tay Dang Dang dịu nhẹ.',
  'Ticket từ Lead: Viết 10 từ SEO combo cà phê & bánh flan ở Trại Chẻo.',
];
