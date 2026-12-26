// màn đầu: Tiếp tục / Chơi mới, chọn độ khó và âm thanh
import { G, LIFE_KEY } from '../core/data.js';
import { readJSON, readText, writeText } from '../core/storage.js';
import { LEVELS, LEVEL_KEY } from '../features/combat/difficulty.js';
import { SFX } from '../systems/audio/sfx.js';
import { musicPref, setMusicPref } from '../ui/music.js';

const SAVE_PREF_KEYS = new Set([
  'trai-cheo-music-v1',
  'trai-cheo-music-vol-v1',
  'trai-cheo-sfx-v1',
  'trai-cheo-ui-scale-v1',
  LEVEL_KEY, // chọn trước khi chơi: không tính là bản lưu, Chơi mới không xoá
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

function initOptions() {
  const levels = document.getElementById('titleLevels'), desc = document.getElementById('titleLevelDesc');
  const pick = id => {
    for (const b of levels.children) b.setAttribute('aria-pressed', String(b.dataset.level === id));
    desc.textContent = LEVELS[id].desc;
  };
  for (const [id, level] of Object.entries(LEVELS)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.dataset.level = id;
    b.textContent = level.name;
    b.onclick = () => { writeText(LEVEL_KEY, id); pick(id); };
    levels.appendChild(b);
  }
  pick(LEVELS[readText(LEVEL_KEY)] ? readText(LEVEL_KEY) : 'normal');

  const toggle = (id, label, get, set) => {
    const b = document.getElementById(id);
    const paint = () => { b.textContent = `${label}: ${get() ? 'Bật' : 'Tắt'}`; b.setAttribute('aria-pressed', String(get())); };
    b.onclick = () => { set(!get()); paint(); };
    paint();
  };
  toggle('titleMusic', 'Nhạc', musicPref, setMusicPref);
  toggle('titleSfx', 'Âm thanh', () => SFX.isEnabled(), v => SFX.setEnabled(v));
}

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
  initOptions();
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
        const day = (readJSON(LIFE_KEY)?.day | 0) + 1;
        info.textContent = `Bản lưu: Ngày ${day} · ${coins} Xu · ${dogs} bé Chẻo`;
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
        // cờ chỉ dùng cho lần tải lại ngay sau đây
        if (saved) sessionStorage.setItem('tc_skip_title', '1');
      } catch {}
      if (saved) { location.reload(); return; }
      closeTitleAndStart();
    };
  }
}
