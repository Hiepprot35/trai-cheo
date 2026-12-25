// cây/đá/đạo cụ người chơi đã dọn ở sân (lưu trong trình duyệt)

export const ClearedProps = {
  KEY: 'trai-cheo-cleared-props-v1',
  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(this.KEY) || '[]');
      return new Set(Array.isArray(raw) ? raw : []);
    } catch { return new Set(); }
  },
  save(set) {
    try { localStorage.setItem(this.KEY, JSON.stringify([...set])); } catch {}
  },
};
export const CLEAR_META = {
  tree:      { label: 'Chặt cây (E)',       done: 'Đã chặt cây!',       reward: 5, wood: 3, dist: 34, cols: [0x8a5a35, 0x6b4226, 0x4ea84f, 0x86c968], sfx: 'hoe' },
  rock:      { label: 'Cuốc đá (E)',        done: 'Đã cuốc vỡ đá!',     reward: 5, dist: 28, cols: [0x9aa5b1, 0xb8c2cc, 0x6c757d],           sfx: 'hoe' },
  bush:      { label: 'Dọn bụi (E)',        done: 'Đã dọn bụi cây!',    reward: 3, dist: 28, cols: [0x4ea84f, 0x7bc96f, 0x2d6a4f],           sfx: 'hoe' },
  stump:     { label: 'Dọn gốc cây (E)',    done: 'Đã dọn gốc cây!',    reward: 5, wood: 2, dist: 30, cols: [0x8a5a35, 0x6b4226, 0xb88352],           sfx: 'hoe' },
  log:       { label: 'Chặt khúc gỗ (E)',   done: 'Đã dọn khúc gỗ!',    reward: 5, wood: 2, dist: 30, cols: [0x8a5a35, 0x6b4226, 0xb88352],           sfx: 'hoe' },
  hay:       { label: 'Dọn rơm (E)',        done: 'Đã dọn đống rơm!',   reward: 4, dist: 28, cols: [0xe9c46a, 0xd9a441, 0xf4e4a1],           sfx: 'hoe' },
  snowman:   { label: 'Phá người tuyết (E)',done: 'Đã phá người tuyết!',reward: 3, dist: 28, cols: [0xffffff, 0xd8ebff, 0xa8d0f0],           sfx: 'hoe' },
  birdhouse: { label: 'Tháo chuồng chim (E)',done:'Đã tháo chuồng chim!',reward:4, dist: 28, cols: [0x8a5a35, 0xb88352, 0xe0a96d],           sfx: 'hoe' },
  flower:    { label: 'Dọn cụm hoa (E)',    done: 'Đã dọn cụm hoa!',    reward: 2, dist: 24, cols: [0xf7c2d2, 0xffe88c, 0x7bc96f],           sfx: 'hoe' },
  reeds:     { label: 'Cắt lau sậy (E)',    done: 'Đã cắt lau sậy!',    reward: 2, dist: 24, cols: [0x86c968, 0x5c9642, 0xd9b56c],           sfx: 'hoe' },
  mushroom:  { label: 'Dọn nấm (E)',        done: 'Đã dọn cụm nấm!',    reward: 2, dist: 24, cols: [0xd8324a, 0xf6e3bf, 0xc99763],           sfx: 'hoe' },
  fence:     { label: 'Dỡ hàng rào (E)',    done: 'Đã dỡ hàng rào!',    reward: 2, dist: 28, cols: [0x8a5a35, 0xb88352, 0x6b4226],           sfx: 'hoe' },
  lamp:      { label: 'Gỡ đèn (E)',         done: 'Đã gỡ đèn!',         reward: 3, dist: 28, cols: [0xffe27a, 0x8d9aa6, 0x4a5568],           sfx: 'hoe' },
  bench:     { label: 'Gỡ ghế (E)',         done: 'Đã gỡ ghế!',         reward: 3, dist: 30, cols: [0x8a5a35, 0xb88352, 0x6b4226],           sfx: 'hoe' },
  prop:      { label: 'Gỡ vật này (E)',     done: 'Đã gỡ đồ!',          reward: 2, dist: 30, cols: [0xc9a882, 0x8a5a35, 0xd8c9a8],           sfx: 'hoe' },
};
