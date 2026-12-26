// màn chờ lúc khởi động game (khung HTML #loadingScreen)
const TIPS = [
  'Bấm T để lên tàu hoả đi tới Phố Hà Nội, Nhật Bản cổ hay Bãi biển.',
  'Bấm F bất cứ lúc nào để gọi Chẻo Nơ tới cưỡi.',
  'Bấm I để mở túi đồ, ăn vặt khi đói để hồi sức và máu.',
  'Bấm M để xem bản đồ khu vực hiện tại & bản đồ thế giới.',
  'Từ 6 giờ tối có thể lên giường trên Tầng 2 ngủ để sang ngày mới.',
  'Vuốt ve Chẻo, hái hoa và làm nhiệm vụ mỗi ngày để nhận thêm Xu.',
];

export const loadUI = (() => {
  const el = document.getElementById('loadingScreen');
  const fill = document.getElementById('loadBarFill');
  const pct = document.getElementById('loadPct');
  const txt = document.getElementById('loadStatus');
  const tipEl = document.getElementById('loadTip');

  let cur = 0;
  let tipIdx = 0;
  let tipTimer = 0;
  let hidden = false;

  const showNextTip = () => {
    if (!tipEl) return;
    tipEl.classList.add('fade');
    setTimeout(() => {
      tipIdx = (tipIdx + 1) % TIPS.length;
      tipEl.textContent = TIPS[tipIdx];
      tipEl.classList.remove('fade');
    }, 260);
  };

  return {
    show() {
      if (!el) return;
      hidden = false;
      cur = 0;
      el.classList.remove('done');
      el.classList.add('on');
      if (tipEl && !tipTimer) {
        tipIdx = Math.floor(Math.random() * TIPS.length);
        tipEl.textContent = TIPS[tipIdx];
        tipTimer = setInterval(showNextTip, 2800);
      }
    },
    set(p, msg) {
      if (hidden) return;
      const next = Math.max(cur, Math.max(0, Math.min(100, Math.round(p))));
      cur = next;
      if (fill) fill.style.width = Math.max(4, next) + '%';
      if (pct) pct.textContent = next + '%';
      if (txt && msg) txt.textContent = msg;
    },
    hide() {
      if (!el || hidden) return;
      this.set(100, 'Sẵn sàng vào Trại Chẻo!');
      hidden = true;
      if (tipTimer) { clearInterval(tipTimer); tipTimer = 0; }
      el.classList.add('done');
      setTimeout(() => el.classList.remove('on'), 180);
    },
  };
})();
