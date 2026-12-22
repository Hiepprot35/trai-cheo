// Hệ thống nhiệm vụ (Quest) lưu bằng localStorage (1 key JSON duy nhất)
const QUEST_KEY = 'trai-cheo-quests-v1';

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const MILESTONE_QUESTS = [
  { id: 'm_pet', type: 'milestone', event: 'pet', title: 'Chăm sóc Chẻo', desc: 'Vuốt ve bé Chẻo 5 lần', goal: 5, reward: 40 },
  { id: 'm_fetch', type: 'milestone', event: 'fetch', title: 'Ném bóng vui vẻ', desc: 'Ném bóng cho Chẻo nhặt về 2 lần', goal: 2, reward: 50 },
  { id: 'm_harvest', type: 'milestone', event: 'harvest', title: 'Người làm vườn', desc: 'Hái hoa tươi trong vườn 2 lần', goal: 2, reward: 60 },
  { id: 'm_talk', type: 'milestone', event: 'talk', title: 'Chuyện trò quanh trại', desc: 'Trò chuyện với NPC 3 lần', goal: 3, reward: 40 },
  { id: 'm_shop', type: 'milestone', event: 'buy_item', title: 'Khách quen cửa hàng', desc: 'Mua 1 món đồ uống hoặc bánh', goal: 1, reward: 45 },
  { id: 'm_travel', type: 'milestone', event: 'visit', title: 'Du lịch bằng tàu', desc: 'Đi tàu sang Nhật, Pháp hoặc Hàn', goal: 1, reward: 80 },
  { id: 'm_checkin_3', type: 'milestone', event: 'office_checkin', title: 'Nhân viên chăm chỉ', desc: 'Chấm công vào ca ở văn phòng 3 lần', goal: 3, reward: 80 },
  { id: 'm_work_5', type: 'milestone', event: 'office_work', title: 'Bàn tay vàng KPI', desc: 'Hoàn thành công việc tại bàn 5 lần', goal: 5, reward: 110 },
  { id: 'm_office_talk', type: 'milestone', event: 'office_talk', title: 'Kết nối đồng nghiệp', desc: 'Trò chuyện với đồng nghiệp ở văn phòng 3 lần', goal: 3, reward: 50 },
  { id: 'm_sale_3', type: 'milestone', event: 'office_sale', title: 'Copywriter văn phòng', desc: 'Hoàn thành 3 ticket SEO (10 từ) do Lead giao', goal: 3, reward: 120 },
  { id: 'm_dog', type: 'milestone', event: 'buy_dog', title: 'Đón bé Chẻo thứ 2', desc: 'Nhận nuôi thêm 1 bé Chẻo (400 Xu)', goal: 1, reward: 120 },
  { id: 'm_spirited_rescue', type: 'milestone', event: 'spirited_rescue', title: 'Giải cứu Chẻo khỏi Spirited Away', desc: 'Vào Vùng Đất Linh Hồn đưa bé Chẻo ham ăn trở về', goal: 1, reward: 150 },
  { id: 'm_beer_friends', type: 'milestone', event: 'beer_friends', title: 'Uống bia cùng 2 bạn thân', desc: 'Vào Quán Bia uống cùng Bát Tràng & Troll, chụp ảnh và chia 3 bill', goal: 1, reward: 100 },
];

export const DAILY_QUESTS = [
  { id: 'd_pet', type: 'daily', event: 'pet', title: 'Vuốt ve hằng ngày', desc: 'Vuốt ve bé Chẻo 3 lần', goal: 3, reward: 30 },
  { id: 'd_talk', type: 'daily', event: 'talk', title: 'Hỏi thăm mọi người', desc: 'Nói chuyện với NPC 2 lần', goal: 2, reward: 25 },
  { id: 'd_fetch', type: 'daily', event: 'fetch', title: 'Chơi ném bóng', desc: 'Chẻo nhặt bóng về 1 lần', goal: 1, reward: 35 },
  { id: 'd_office_visit', type: 'daily', event: 'office_visit', title: 'Đi làm đúng giờ', desc: 'Đi tàu tới Văn phòng 1 lần', goal: 1, reward: 25 },
  { id: 'd_checkin', type: 'daily', event: 'office_checkin', title: 'Chấm công vào ca', desc: 'Quẹt thẻ ở máy chấm công cạnh cửa', goal: 1, reward: 30 },
  { id: 'd_work', type: 'daily', event: 'office_work', title: 'Hoàn thành công việc', desc: 'Làm việc tại bàn của bạn ở văn phòng', goal: 1, reward: 45 },
  { id: 'd_sale', type: 'daily', event: 'office_sale', title: 'Ticket từ Lead: SEO 10 từ', desc: 'Gõ đủ 10 từ trên màn máy tính để đóng ticket hôm nay', goal: 1, reward: 0 },
  { id: 'd_checkout', type: 'daily', event: 'office_checkout', title: 'Tan ca về nhà', desc: 'Chấm công ra sau khi hoàn thành việc', goal: 1, reward: 30 },
];

const ALL_QUESTS = [...DAILY_QUESTS, ...MILESTONE_QUESTS];

class QuestManager {
  constructor() {
    this.data = this.load();
    this.listeners = new Set();
    this.completeListeners = new Set();
    this.ensureDaily();
  }
  defaultData() {
    return { day: todayKey(), prog: {}, claimed: {}, trackedId: null };
  }
  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(QUEST_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return this.defaultData();
      return {
        day: typeof raw.day === 'string' ? raw.day : todayKey(),
        prog: raw.prog && typeof raw.prog === 'object' ? { ...raw.prog } : {},
        claimed: raw.claimed && typeof raw.claimed === 'object' ? { ...raw.claimed } : {},
        trackedId: typeof raw.trackedId === 'string' ? raw.trackedId : null,
      };
    } catch {
      return this.defaultData();
    }
  }
  save() {
    try { localStorage.setItem(QUEST_KEY, JSON.stringify(this.data)); } catch { /* bỏ qua nếu trình duyệt chặn */ }
    for (const fn of this.listeners) fn(this.data);
  }
  ensureDaily() {
    const today = todayKey();
    if (this.data.day !== today) {
      this.data.day = today;
      for (const q of DAILY_QUESTS) {
        delete this.data.prog[q.id];
        delete this.data.claimed[q.id];
      }
      this.save();
    }
  }
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  onComplete(fn) { this.completeListeners.add(fn); return () => this.completeListeners.delete(fn); }

  getTrackedId() {
    this.ensureDaily();
    return this.data.trackedId || null;
  }
  setTracked(id) {
    this.ensureDaily();
    this.data.trackedId = id || null;
    this.save();
  }
  getTrackedQuest() {
    this.ensureDaily();
    const id = this.data.trackedId;
    if (id) {
      const q = ALL_QUESTS.find(x => x.id === id);
      if (q && !this.data.claimed[q.id]) {
        const cur = Math.min(q.goal, this.data.prog[q.id] || 0);
        return { ...q, cur, done: cur >= q.goal, claimed: false };
      }
    }
    return null;
  }

  progress(event, amount = 1) {
    this.ensureDaily();
    let changed = false;
    const newlyDone = [];
    for (const q of ALL_QUESTS) {
      if (q.event !== event || this.data.claimed[q.id]) continue;
      const prev = this.data.prog[q.id] || 0;
      if (prev >= q.goal) continue;
      const next = Math.min(q.goal, prev + amount);
      this.data.prog[q.id] = next;
      changed = true;
      if (prev < q.goal && next >= q.goal) newlyDone.push(q);
    }
    if (changed) this.save();
    for (const q of newlyDone) {
      for (const fn of this.completeListeners) fn(q);
    }
  }

  claim(id) {
    this.ensureDaily();
    const q = ALL_QUESTS.find(x => x.id === id);
    if (!q) return { ok: false, msg: 'Không tìm thấy nhiệm vụ.' };
    if (this.data.claimed[id]) return { ok: false, msg: 'Nhiệm vụ này đã nhận thưởng rồi.' };
    const cur = this.data.prog[id] || 0;
    if (cur < q.goal) return { ok: false, msg: 'Nhiệm vụ chưa hoàn thành.' };
    this.data.claimed[id] = true;
    if (this.data.trackedId === id) this.data.trackedId = null;
    this.save();
    return { ok: true, quest: q, reward: q.reward, msg: `Nhận thưởng "${q.title}" (+${q.reward} Xu)!` };
  }

  list(type) {
    this.ensureDaily();
    const src = type === 'daily' ? DAILY_QUESTS : MILESTONE_QUESTS;
    return src.map(q => {
      const cur = Math.min(q.goal, this.data.prog[q.id] || 0);
      const claimed = !!this.data.claimed[q.id];
      const done = cur >= q.goal;
      const tracked = this.data.trackedId === q.id && !claimed;
      return { ...q, cur, done, claimed, tracked };
    });
  }

  claimableCount() {
    this.ensureDaily();
    let n = 0;
    for (const q of ALL_QUESTS) {
      if (q.reward > 0 && !this.data.claimed[q.id] && (this.data.prog[q.id] || 0) >= q.goal) n++;
    }
    return n;
  }
}

export const Quests = new QuestManager();
