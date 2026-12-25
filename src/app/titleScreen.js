// màn đầu: Tiếp tục / Chơi mới
import { G } from '../core/data.js';

const SAVE_PREF_KEYS = new Set([
  'trai-cheo-music-v1',
  'trai-cheo-music-vol-v1',
  'trai-cheo-sfx-v1',
  'trai-cheo-ui-scale-v1',
]);
const saveKeys = () => {
  const out = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('trai-cheo-') && !SAVE_PREF_KEYS.has(k)) out.push(k);
  }
  return out;
};
const hasSavedGame = () => {
  try { return saveKeys().length > 0; } catch { return false; }
};

// onMenu: menu đang hiện (tranh thủ tải trước); onStart: người chơi bấm vào game
export function showTitle({ onMenu, onStart }) {
  const titleWrap = document.getElementById('titleMenu');
  const btnCont = document.getElementById('btnContinue');
  const btnNew = document.getElementById('btnNewGame');
  const info = document.getElementById('titleSaveInfo');
  const saved = hasSavedGame();
  let skipTitle = false;
  try {
    skipTitle = sessionStorage.getItem('tc_skip_title') === '1';
    if (skipTitle) sessionStorage.removeItem('tc_skip_title');
  } catch {}

  const closeTitleAndStart = () => {
    if (titleWrap) {
      titleWrap.classList.add('hide');
      setTimeout(() => titleWrap.remove(), 340);
    }
    onStart();
  };

  if (skipTitle || !titleWrap) {
    if (titleWrap) titleWrap.remove();
    onStart();
    return;
  }

  G.modal = true;
  onMenu();

  if (btnCont) {
    btnCont.style.display = saved ? 'block' : 'none';
    btnCont.onclick = closeTitleAndStart;
  }
  if (info) {
    if (saved) {
      try {
        const eco = JSON.parse(localStorage.getItem('trai-cheo-economy-v1') || 'null');
        const coins = Number.isFinite(eco?.coins) ? eco.coins.toLocaleString('vi-VN') : '—';
        const dogs = Array.isArray(eco?.dogs) ? eco.dogs.length : 1;
        info.textContent = `Bản lưu: ${coins} Xu · ${dogs} bé Chẻo`;
        info.style.display = 'block';
      } catch {
        info.style.display = 'none';
      }
    } else {
      info.style.display = 'none';
    }
  }
  if (btnNew) {
    btnNew.onclick = () => {
      if (saved && !confirm('Bắt đầu lại từ đầu? Toàn bộ tiến trình đã lưu (Xu, vườn, đồ nội thất, đàn Chẻo...) sẽ được đặt lại.')) return;
      try {
        for (const k of saveKeys()) localStorage.removeItem(k);
        sessionStorage.setItem('tc_skip_title', '1');
      } catch {}
      if (saved) { location.reload(); return; }
      closeTitleAndStart();
    };
  }
}
