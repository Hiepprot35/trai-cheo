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
