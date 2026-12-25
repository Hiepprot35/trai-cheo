// màn chờ lúc khởi động game (khung HTML #loadingScreen)
export const loadUI = (() => {
  const el = document.getElementById('loadingScreen');
  const fill = document.getElementById('loadBarFill');
  const pct = document.getElementById('loadPct');
  const txt = document.getElementById('loadStatus');
  return {
    show() {
      if (el) el.classList.add('on');
    },
    set(p, msg) {
      const v = Math.max(0, Math.min(100, Math.round(p)));
      if (fill) fill.style.width = v + '%';
      if (pct) pct.textContent = v + '%';
      if (txt && msg) txt.textContent = msg;
    },
    hide() {
      if (!el) return;
      this.set(100, 'Sẵn sàng vào Trại Chẻo!');
      el.classList.remove('on');
    },
  };
})();
