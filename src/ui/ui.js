// lớp giao diện HTML phủ lên game: đồng hồ, thanh công cụ, lời thoại, bong bóng truyện tranh, shop, túi đồ, bảng note
import { G, keys } from '../core/data.js';
import { Economy } from '../systems/economy.js';
import { Quests } from '../systems/quest.js';
import { TOOLS, Tool } from '../systems/tools.js';
import { SFX } from '../systems/sfx.js';
import { $, UI, syncCoinsUI, say } from './core.js';
import { dlgOpen, dlgChoices, pickDlgChoice, advanceDialogue, closeDialogue } from './dialogue.js';
import { openNotes, closeNotes, initNotesControls } from './notes.js';
import { crownOpen, closeCrownModal, viewing, closeView, deskOpen, closeDeskView, initDeskControls } from './desk.js';
import { mapOpen, renderWorldMapGrid, closeMap, toggleMap } from './map.js';
import { closeMenu } from './menus.js';
import { furnOpen, closeFurnitureShop } from './furnitureShop.js';
import { bagOpen, renderBagView, renderHotbar, closeBag, toggleBag } from './bag.js';
import { syncQuestBadge, qtTargetScene, updateQuestTrackerHUD, openHubQuests, renderQuests, hubOpen, syncHubStats, openHub, closeHub, toggleHub } from './hub.js';
import { syncMusicBtns, initMusicControls } from './music.js';
import { Furniture } from '../systems/furniture.js';
import { OutdoorDecor } from '../systems/outdoorDecor.js';

// mặt tiền cho các cảnh: mọi thứ của giao diện vẫn nhập từ ui.js
export { UI, setWeatherLabel, syncCoinsUI, say, flash, setUse, setCapyStackBtn, setMountBtn, fade, setDecorBar } from './core.js';
export { showComic, hideComic, updateComic, openDialogue, closeDialogue } from './dialogue.js';
export { rideTransition, hud } from './ride.js';
export { openNotes } from './notes.js';
export { openCrownModal, closeCrownModal, openView, closeView, openDeskView, closeDeskView } from './desk.js';
export { openSeedMenu, openMenu, openShop, openFashionShop, openDogShop, openLivestockShop, closeMenu } from './menus.js';
export { openMap, closeMap, toggleMap } from './map.js';
export { openFurnitureShop, closeFurnitureShop } from './furnitureShop.js';
export { openBag, closeBag, toggleBag } from './bag.js';
export { updateQuestTrackerHUD, openHub, closeHub, toggleHub } from './hub.js';

const UI_SCALE_KEY = 'trai-cheo-ui-scale-v1';
export let uiScale = (() => { try { const v = parseFloat(localStorage.getItem(UI_SCALE_KEY)); return v >= .5 && v <= 1.3 ? v : .8; } catch { return .8; } })();
const fitUI = () => {
  const mk = innerWidth < 700 ? 1 : Math.min(1.25, Math.max(.9, innerWidth / 1300));
  const k = innerWidth < 700 ? 1 : uiScale;
  document.documentElement.style.setProperty('--k', k.toFixed(3));
  document.documentElement.style.setProperty('--mk', mk.toFixed(3));
  if ($('uval')) $('uval').textContent = Math.round(uiScale * 100) + '%';
};
const syncSfxBtns = () => {
  const on = SFX.isEnabled();
  for (const id of ['sfxBtn', 'hubSfx']) {
    const b = $(id);
    if (b) { b.textContent = on ? 'SFX: Bật' : 'SFX: Tắt'; b.classList.toggle('on', on); }
  }
};
export function initUI() {
  fitUI(); addEventListener('resize', fitUI);
  initMusicControls();
  syncSfxBtns();
  syncMusicBtns();
  syncCoinsUI();
  syncQuestBadge();
  const refreshBag = () => { syncCoinsUI(); renderHotbar(); if (bagOpen) renderBagView('bagGrid', 'bagDetail', 'bagCap'); };
  Economy.onChange(refreshBag);
  Furniture.onChange(refreshBag);
  OutdoorDecor.onChange(refreshBag);
  Quests.onChange(() => { syncQuestBadge(); updateQuestTrackerHUD(null); if (hubOpen) renderQuests(); });
  updateQuestTrackerHUD(null);
  if ($('questTracker')) $('questTracker').addEventListener('click', e => {
    if (e.target.closest('#qtClose') || e.target.closest('#qtGo')) return;
    if (!G.modal) openHubQuests();
  });
  if ($('qtClose')) $('qtClose').addEventListener('click', e => {
    e.stopPropagation();
    Quests.setTracked(null);
    updateQuestTrackerHUD(null);
    say('Đã tắt dẫn đường nhiệm vụ.', 1800);
  });
  if ($('qtGo')) $('qtGo').addEventListener('click', e => {
    e.stopPropagation();
    if (qtTargetScene && UI.goScene) {
      SFX.play('click');
      UI.goScene(qtTargetScene);
    }
  });
  Quests.onComplete(q => say(
    q.reward > 0
      ? `Hoàn thành: ${q.title}! Mở ESC → Nhiệm vụ để nhận +${q.reward} Xu`
      : `Đã hoàn thành: ${q.title}!`,
    3800
  ));
  renderHotbar();
  Tool.onChange = () => { renderHotbar(); SFX.play('click'); };
  // lăn chuột đổi công cụ (trên bản đồ hoặc trên thanh ô)
  addEventListener('wheel', e => {
    if (G.modal || !(e.target.tagName === 'CANVAS' || e.target.closest?.('#bar'))) return;
    Tool.step(e.deltaY > 0 ? 1 : -1);
  }, { passive: true });
  $('enter').addEventListener('pointerdown', e => { e.preventDefault(); if (!UI.beforeUse?.()) UI.act('use'); });
  $('slider').addEventListener('input', e => { G.h = +e.target.value; G.real = false; $('real').classList.remove('on'); });
  $('real').addEventListener('click', e => { G.real = !G.real; e.target.classList.toggle('on', G.real); });
  if ($('sfxBtn')) $('sfxBtn').addEventListener('click', () => { const on = SFX.toggle(); syncSfxBtns(); if (on) SFX.play('click'); say(on ? 'Đã bật hiệu ứng âm thanh!' : 'Đã tắt hiệu ứng âm thanh.', 1800); });
  if ($('hubSfx')) $('hubSfx').addEventListener('click', () => { const on = SFX.toggle(); syncSfxBtns(); if (on) SFX.play('click'); });
  $('notesBtn').addEventListener('click', () => { SFX.play('click'); openNotes(); });
  $('noteClose').addEventListener('click', closeNotes);
  $('viewClose').addEventListener('click', closeView);
  initDeskControls();
  $('menuClose').addEventListener('click', closeMenu);
  if ($('fsClose')) $('fsClose').addEventListener('click', closeFurnitureShop);
  if ($('furnShop')) $('furnShop').addEventListener('click', e => { if (e.target.id === 'furnShop') closeFurnitureShop(); });
  $('help').addEventListener('click', toggleHub);
  $('hubClose').addEventListener('click', closeHub);
  $('hubResume').addEventListener('click', closeHub);
  $('hub').addEventListener('click', e => { if (e.target.id === 'hub') closeHub(); });
  document.querySelectorAll('#hub .htab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#hub .htab').forEach(b => b.classList.remove('on'));
      document.querySelectorAll('#hub .hpane').forEach(p => p.classList.remove('on'));
      btn.classList.add('on');
      const pane = $('pane-' + btn.dataset.tab);
      if (pane) pane.classList.add('on');
      if (btn.dataset.tab === 'stats') syncHubStats();
      if (btn.dataset.tab === 'quests') renderQuests();
    });
  });
  $('hubNotes').addEventListener('click', () => { closeHub(); openNotes(); });
  if ($('trainBtn')) $('trainBtn').addEventListener('click', () => { SFX.play('click'); if (!G.modal) UI.openTrain(); });
  if ($('furnBtn')) $('furnBtn').addEventListener('click', () => { SFX.play('click'); if (!G.modal) UI.openFurnitureShop(); });
  if ($('mapBtn')) $('mapBtn').addEventListener('click', () => { SFX.play('click'); toggleMap(); });
  if ($('mountBtn')) $('mountBtn').addEventListener('click', e => { e.currentTarget.blur(); SFX.play('click'); if (!G.modal) UI.toggleMount?.(); });
  if ($('capyStackBtn')) $('capyStackBtn').addEventListener('click', () => { SFX.play('click'); if (!G.modal && UI.toggleCapyStack) UI.toggleCapyStack(); });
  if ($('mapClose')) $('mapClose').addEventListener('click', closeMap);
  if ($('mapModal')) $('mapModal').addEventListener('click', e => { if (e.target.id === 'mapModal') closeMap(); });
  document.querySelectorAll('#mapModal .mapTab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#mapModal .mapTab').forEach(b => b.classList.remove('on'));
      document.querySelectorAll('#mapModal .mapPane').forEach(p => p.classList.remove('on'));
      btn.classList.add('on');
      const pane = $('mpane-' + btn.dataset.mtab);
      if (pane) pane.classList.add('on');
      if (btn.dataset.mtab === 'world') renderWorldMapGrid();
    });
  });
  if ($('hubTrain')) $('hubTrain').addEventListener('click', () => { closeHub(); UI.openTrain(); });
  if ($('hubFurn')) $('hubFurn').addEventListener('click', () => { closeHub(); UI.openFurnitureShop(); });
  if ($('hubAdopt')) $('hubAdopt').addEventListener('click', () => { closeHub(); UI.openDogShop(); });
  if ($('bagClose')) $('bagClose').addEventListener('click', closeBag);
  if ($('bagAdopt')) $('bagAdopt').addEventListener('click', () => { closeBag(); UI.openDogShop(); });
  $('hubWeatherBtn').addEventListener('click', () => { UI.nextWeather(); syncHubStats(); });
  $('hubMusic').addEventListener('click', () => { $('music').click(); syncHubStats(); });
  $('hubReal').addEventListener('click', () => { $('real').click(); syncHubStats(); });
  $('hubFollow').addEventListener('click', () => { $('follow').click(); syncHubStats(); });
  $('hubPet').addEventListener('click', () => { closeHub(); UI.act('pet'); });
  $('hubZout').addEventListener('click', () => $('zout').click());
  $('hubZin').addEventListener('click', () => $('zin').click());
  $('hubUout').addEventListener('click', () => { $('uout').click(); syncHubStats(); });
  $('hubUin').addEventListener('click', () => { $('uin').click(); syncHubStats(); });
  $('clockMin').addEventListener('click', e => {
    const min = $('clock').classList.toggle('min');
    e.target.textContent = min ? '+' : '−';
  });
  const setUIScale = d => {
    uiScale = Math.round(Math.max(.5, Math.min(1.3, uiScale + d)) * 10) / 10;
    try { localStorage.setItem(UI_SCALE_KEY, String(uiScale)); } catch { /* bỏ qua */ }
    fitUI();
  };
  $('uout').addEventListener('click', () => setUIScale(-.1));
  $('uin').addEventListener('click', () => setUIScale(.1));
  const ZOOM = [.35, .45, .6, .8, 1, 1.25, 1.6, 2];
  const zoomStep = d => { const i = ZOOM.indexOf(G.zoomAdj); G.zoomAdj = ZOOM[Math.max(0, Math.min(ZOOM.length - 1, (i < 0 ? 2 : i) + d))]; };
  $('zin').addEventListener('click', () => zoomStep(1));
  $('zout').addEventListener('click', () => zoomStep(-1));
  $('follow').addEventListener('click', e => {
    G.free = !G.free; G.panBy = { x: 0, y: 0 };
    e.target.textContent = G.free ? 'Theo bé' : 'Tự do';
    e.target.classList.toggle('on', G.free);
  });
  let drag = null;
  $('game').addEventListener('pointerdown', e => { if (G.free) drag = { x: e.clientX, y: e.clientY }; });
  addEventListener('pointerup', () => { drag = null; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const z = G.zoomAdj * 2;
    G.panBy.x -= (e.clientX - drag.x) / z; G.panBy.y -= (e.clientY - drag.y) / z;
    drag = { x: e.clientX, y: e.clientY };
  });
  $('menu').addEventListener('click', e => { if (e.target.id === 'menu') closeMenu(); });
  $('view').addEventListener('click', e => { if (e.target.id === 'view') closeView(); });
  if ($('dlg')) $('dlg').addEventListener('click', () => advanceDialogue());
  if ($('crownClose')) $('crownClose').addEventListener('click', () => closeCrownModal());
  if ($('crownModal')) $('crownModal').addEventListener('click', e => { if (e.target.id === 'crownModal') closeCrownModal(); });
  initNotesControls();
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (bagOpen) { closeBag(); return; }
      if (hubOpen) { closeHub(); return; }
      if (crownOpen) { closeCrownModal(); return; }
      if (dlgOpen) { closeDialogue(false); return; }
      if (deskOpen) { closeDeskView(); return; }
      if (mapOpen) { closeMap(); return; }
      if (furnOpen) { closeFurnitureShop(); return; }
      if (G.modal) { closeNotes(); closeView(); closeMenu(); return; }
      if (UI.cancelDecor && UI.cancelDecor()) return;
      openHub(); return;
    }
    if (G.modal) {
      if (bagOpen && e.key.toLowerCase() === 'i') { e.preventDefault(); closeBag(); return; }
      if (mapOpen && e.key.toLowerCase() === 'm') { e.preventDefault(); closeMap(); return; }
      if (furnOpen && e.key.toLowerCase() === 'g') { e.preventDefault(); closeFurnitureShop(); return; }
      if (dlgOpen && dlgChoices.length && e.key >= '1' && e.key <= String(Math.min(9, dlgChoices.length))) { e.preventDefault(); pickDlgChoice(Number(e.key) - 1); return; }
      if (dlgOpen && (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); advanceDialogue(); return; }
      if (deskOpen && document.activeElement?.id === 'deskSaleInput') return;
      if (deskOpen && (e.key === 'e' || e.key === 'E')) { e.preventDefault(); closeDeskView(); return; }
      if (viewing && (e.key === 'e' || e.key === ' ')) closeView();
      return;
    }
    const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    keys.add(k); if (e.repeat) return;
    const slot = TOOLS[Number(k) - 1];
    if (slot) Tool.select(slot.id);
    else if (k === 'i') toggleBag();
    else if (k === 't') UI.openTrain();
    else if (k === 'g') UI.openFurnitureShop();
    else if (k === 'm') toggleMap();
    else if (k === 'c') { if (UI.toggleCapyStack) UI.toggleCapyStack(); }
    else if (k === 'r') { if (UI.rotateDecor) UI.rotateDecor(); }
    else if (k === 'f') UI.toggleMount?.();
    else if (k === 'e') { if (!UI.beforeUse?.()) UI.act('use'); }
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());
  const stick = $('stick'), knob = $('knob');
  const mv = e => { const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), l = Math.hypot(dx, dy) || 1, m = Math.min(l, 40); G.joy = { x: dx / l * m / 40, y: dy / l * m / 40 }; knob.style.transform = `translate(${dx / l * m}px,${dy / l * m}px)`; };
  stick.addEventListener('pointerdown', e => { stick.setPointerCapture(e.pointerId); mv(e); });
  stick.addEventListener('pointermove', e => { if (stick.hasPointerCapture(e.pointerId)) mv(e); });
  const end = () => { G.joy = { x: 0, y: 0 }; knob.style.transform = ''; };
  stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
  if (!('ontouchstart' in window) && innerWidth > 800) stick.style.display = 'none';

}
