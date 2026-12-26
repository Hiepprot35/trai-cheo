// trợ giúp chung: nhãn, lời nhắc, nút hành động, chuyển cảnh mờ
import { Economy } from '../systems/progress/economy.js';
import { el } from './notes.js';

export const $ = id => document.getElementById(id);
// HUD được cập nhật liên tục: chỉ ghi vào DOM khi chữ thật sự đổi, khỏi bắt trình duyệt dựng lại mỗi khung
export const setText = (el, text) => { if (el && el.textContent !== String(text)) el.textContent = text; };
export const track_ = (k, h) => track(k, h);
export const UI = { act: () => { }, nextWeather: () => { }, openDogShop: () => { }, openTrain: () => { }, openFurnitureShop: () => { }, placeFurniture: null, placeDecor: null, toggleCapyStack: () => { }, toggleMount: null, beforeUse: null, getMapInfo: () => null, goScene: () => { }, cancelDecor: () => false, rotateDecor: () => false, sceneName: 'Trại Chẻo', weatherLabel: '—', awakeText: '1/1' };
export function setWeatherLabel(label) {
  UI.weatherLabel = label || 'Trong nhà';
  const el = $('hubWeather'); if (el) el.textContent = UI.weatherLabel;
  const hs = $('hsWeather'); if (hs) hs.textContent = UI.weatherLabel;
}
export function syncCoinsUI() {
  const txt = `${Economy.coins} Xu`;
  for (const id of ['hubCoins', 'menuCoins', 'bagCoins', 'bagDrawerCoins', 'hsCoins', 'fsCoins']) setText($(id), txt);
}

let sayTimer = 0;
export function say(msg, ms = 2400) { const s = $('say'); s.textContent = msg; s.classList.add('on'); clearTimeout(sayTimer); sayTimer = setTimeout(() => s.classList.remove('on'), ms); }
export function flash() { const el = $('bar')?.querySelector('.slot.act.on'); if (!el) return; el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 220); }
export function setUse(label) {
  const b = $('enter'), display = label ? 'block' : 'none';
  if (label) setText(b, label);
  if (b.style.display !== display) b.style.display = display;
}
// nút gọi Chẻo cưỡi: null ẩn, 'off' gọi, 'coming' đang chạy tới, 'on' đang cưỡi
let mountState;
export function setMountBtn(state) {
  if (state === mountState) return;
  mountState = state;
  const b = $('mountBtn'), lbl = $('mountLbl');
  if (!b) return;
  b.style.display = state ? 'flex' : 'none';
  b.classList.toggle('on', state === 'on');
  if (lbl && state) lbl.textContent = state === 'on' ? 'Xuống Chẻo' : state === 'coming' ? 'Chẻo đang tới…' : 'Gọi Chẻo cưỡi';
}
export function setCapyStackBtn(show, stacked = false) {
  const b = $('capyStackBtn'), lbl = $('capyStackLbl');
  if (!b) return;
  b.style.display = show ? 'flex' : 'none';
  b.classList.toggle('on', !!stacked);
  if (lbl) lbl.textContent = stacked ? 'Tách hàng Capi' : 'Chồng 5 Capi';
}
export function fade(mid, ms = 280) { const f = $('fade'); f.style.opacity = 1; setTimeout(() => { mid(); f.style.opacity = 0; }, ms); }

/* ---------- Thanh trạng thái trang trí & Cửa hàng nội thất ---------- */
export function setDecorBar(text, onCancel, extras = []) {
  const bar = $('decorBar');
  if (!bar) return;
  bar.textContent = '';
  if (!text) {
    bar.classList.remove('on');
    return;
  }
  bar.append(el('span', '', text));
  for (const ex of extras) {
    const b = el('button', 'btn', ex.label);
    b.type = 'button';
    b.onclick = ex.onClick;
    bar.append(b);
  }
  if (onCancel) {
    const c = el('button', 'btn', 'Xong (Esc)');
    c.type = 'button';
    c.onclick = onCancel;
    bar.append(c);
  }
  bar.classList.add('on');
}
