// Lớp phủ "Đang vào ..." khi map phải tải thêm ảnh. Cảnh cũ đã ngủ, cảnh mới chưa dựng nên chặn
// chuột và phím suốt lúc tải; chỉ hiện ra nếu tải lâu hơn một nhịp.
// Không đụng G.modal: hiệu ứng đi tàu và các menu tự khoá/mở nó, có thể ngay trong lúc đang tải.
const SHOW_AFTER_MS = 150;

const swallow = e => { if (!e.metaKey && !e.ctrlKey) e.stopImmediatePropagation(); };

export function showMapLoading(loader, title) {
  const box = document.getElementById('mapLoading');
  if (!box) return;
  const progress = v => { box.textContent = `Đang vào ${title}… ${Math.round(v * 100)}%`; };
  progress(0);
  box.classList.add('wait');
  addEventListener('keydown', swallow, true);
  const timer = setTimeout(() => box.classList.add('on'), SHOW_AFTER_MS);
  loader.on('progress', progress);
  loader.once('complete', () => {
    clearTimeout(timer);
    box.classList.remove('wait', 'on');
    removeEventListener('keydown', swallow, true);
    loader.off('progress', progress);
  });
}
