// Quản lý cốt truyện (lưu localStorage bằng 1 khóa JSON có phiên bản)
import { Store } from '../../core/Store.js';
const STORY_KEY = 'trai-cheo-story-v1';

const defaultState = () => ({
  chapter: 'start',
  seen: {},
});

class StoryManager extends Store {
  constructor() { super(STORY_KEY); }
  defaultData() { return defaultState(); }
  parse(raw) {
    return {
      chapter: typeof raw.chapter === 'string' ? raw.chapter : 'start',
      seen: raw.seen && typeof raw.seen === 'object' ? { ...raw.seen } : {},
    };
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
