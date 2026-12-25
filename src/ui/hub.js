// nhiệm vụ và bảng điều khiển chính
import { G, keys, dateLabel } from '../core/data.js';
import { Garden } from '../systems/garden.js';
import { Economy } from '../systems/economy.js';
import { Quests } from '../systems/quest.js';
import { SFX } from '../systems/sfx.js';
import { $, UI, syncCoinsUI, say } from './core.js';
import { hideComic } from './dialogue.js';
import { el } from './notes.js';
import { renderBag } from './bag.js';
import { ac } from './music.js';
import { uiScale } from './ui.js';

/* ---------- Nhiệm vụ (Quest) trong Hub ESC ---------- */
export function syncQuestBadge() {
  const n = Quests.claimableCount();
  for (const id of ['hubQuestBadge', 'tabQuestBadge']) {
    const el = $(id);
    if (!el) continue;
    el.textContent = n;
    el.classList.toggle('on', n > 0);
  }
}
let lastQtKey = '';
export let qtTargetScene = null;
export function updateQuestTrackerHUD(info) {
  const box = $('questTracker');
  if (!box) return;
  const q = Quests.getTrackedQuest();
  if (!q) {
    if (lastQtKey !== '') { lastQtKey = ''; box.classList.remove('on', 'done'); qtTargetScene = null; }
    return;
  }
  const hint = q.done
    ? (q.reward > 0 ? 'Xong! Bấm để nhận Xu' : 'Đã hoàn thành!')
    : (info?.label || q.desc);
  const prog = `${q.cur}/${q.goal}`;
  const goScene = !q.done && info?.goScene ? info.goScene : '';
  const goLabel = info?.goLabel || 'Đi tới →';
  const key = `${q.id}|${q.done ? 1 : 0}|${prog}|${hint}|${goScene}|${goLabel}`;
  if (key === lastQtKey) return;
  lastQtKey = key;
  qtTargetScene = goScene || null;
  box.classList.add('on');
  box.classList.toggle('done', !!q.done);
  if ($('qtTitle')) $('qtTitle').textContent = (q.done ? '✓ ' : '▸ ') + q.title;
  if ($('qtHint')) $('qtHint').textContent = hint;
  if ($('qtProg')) $('qtProg').textContent = prog;
  const goBtn = $('qtGo');
  if (goBtn) {
    goBtn.style.display = goScene ? 'inline-block' : 'none';
    if (goScene) goBtn.textContent = goLabel;
  }
}
export function openHubQuests() {
  if (!hubOpen) openHub();
  document.querySelectorAll('#hub .htab').forEach(b => b.classList.toggle('on', b.dataset.tab === 'quests'));
  document.querySelectorAll('#hub .hpane').forEach(p => p.classList.toggle('on', p.id === 'pane-quests'));
  renderQuests();
}
function renderQuestList(containerId, items) {
  const box = $(containerId); if (!box) return;
  box.textContent = '';
  for (const q of items) {
    const row = el('div', 'qItem' + (q.claimed ? ' claimed' : q.done ? ' done' : '') + (q.tracked ? ' tracked' : ''));
    const info = el('div', 'qInfo');
    const bar = el('div', 'qBar'), fill = el('div', 'qFill');
    fill.style.width = `${Math.round((q.cur / q.goal) * 100)}%`;
    bar.append(fill);
    info.append(el('b', '', q.title), el('small', '', q.desc), bar);

    const right = el('div', 'qRight');
    if (q.reward > 0) right.append(el('span', 'qRew', `+${q.reward} Xu`));
    else right.append(el('span', 'qRew', 'Ticket Lead'));
    if (q.claimed) {
      right.append(el('span', 'qMeta', 'Đã nhận'));
    } else if (q.done && q.reward <= 0) {
      right.append(el('span', 'qMeta', 'Đã xong'));
    } else if (q.done) {
      const btn = el('button', 'btn', 'Nhận');
      btn.onclick = () => {
        const res = Quests.claim(q.id);
        if (!res.ok) return say(res.msg, 2400);
        Economy.earn(res.reward);
        say(res.msg, 2800);
        renderQuests();
        syncHubStats();
        updateQuestTrackerHUD(null);
      };
      right.append(btn);
    } else {
      right.append(el('span', 'qMeta', `${q.cur}/${q.goal}`));
      const tbtn = el('button', 'btn qTrackBtn' + (q.tracked ? ' on' : ''), q.tracked ? 'Đang dẫn' : 'Dẫn đường');
      tbtn.onclick = () => {
        if (q.tracked) {
          Quests.setTracked(null);
          updateQuestTrackerHUD(null);
          renderQuests();
          say(`Đã tắt dẫn đường: ${q.title}`, 1800);
        } else {
          Quests.setTracked(q.id);
          updateQuestTrackerHUD(null);
          renderQuests();
          closeHub();
          say(`Đang dẫn đường: ${q.title}`, 2200);
        }
      };
      right.append(tbtn);
    }
    row.append(info, right);
    box.append(row);
  }
}
export function renderQuests() {
  syncQuestBadge();
  renderQuestList('qDailyList', Quests.list('daily'));
  renderQuestList('qMileList', Quests.list('milestone'));
}

/* ---------- hub hướng dẫn & menu ESC ---------- */
export let hubOpen = false;
export function syncHubStats() {
  syncCoinsUI();
  const h = Math.floor(G.h), m = Math.floor((G.h - h) * 60 / 10) * 10;
  if ($('hsTime')) $('hsTime').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} · ${dateLabel()}`;
  if ($('hsWeather')) $('hsWeather').textContent = UI.weatherLabel || 'Trong nhà';
  if ($('hsAwake')) $('hsAwake').textContent = UI.awakeText;
  if ($('hsPets')) $('hsPets').textContent = G.pets;
  if ($('hsFlowers')) $('hsFlowers').textContent = Garden.data.harvested;
  if ($('hsOutfits')) $('hsOutfits').textContent = `${Economy.data.ownedOutfits.length}/${OUTFITS.length}`;
  if ($('hsOutfit')) {
    const o = typeof OUTFITS !== 'undefined' ? OUTFITS.find(x => x.id === G.outfit) : null;
    $('hsOutfit').textContent = o ? o.name : G.outfit;
  }
  if ($('hubSub')) $('hubSub').textContent = 'Đang ở: ' + (UI.sceneName || 'Trại Chẻo');
  if ($('hubMusic')) { $('hubMusic').textContent = ac ? 'Tắt nhạc' : 'Bật nhạc'; $('hubMusic').classList.toggle('on', !!ac); }
  if ($('hubSfx')) { const on = SFX.isEnabled(); $('hubSfx').textContent = on ? 'SFX: Bật' : 'SFX: Tắt'; $('hubSfx').classList.toggle('on', on); }
  if ($('hubReal')) $('hubReal').classList.toggle('on', G.real);
  if ($('hubFollow')) { $('hubFollow').textContent = G.free ? 'Theo bé' : 'Camera tự do'; $('hubFollow').classList.toggle('on', G.free); }
  if ($('hubUval')) $('hubUval').textContent = Math.round(uiScale * 100) + '%';
}
export function openHub() {
  if (G.modal || hubOpen) return;
  G.modal = true; hubOpen = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 };
  syncHubStats();
  renderBag();
  renderQuests();
  $('hub').classList.add('on');
}
export function closeHub() {
  if (!hubOpen) return;
  hubOpen = false; G.modal = false;
  $('hub').classList.remove('on');
}
export function toggleHub() { if (hubOpen) closeHub(); else openHub(); }
