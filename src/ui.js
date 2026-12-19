// lớp giao diện HTML phủ lên game: đồng hồ, thanh công cụ, lời thoại, bong bóng truyện tranh, shop, túi đồ, bảng note
import { G, keys, dateLabel, SKYK, Notes, dayKey, dueAt } from './data.js';
import { Garden } from './garden.js';
import { trainImg } from './station.js';
import { Economy, ITEMS, OUTFIT_PRICES, DOG_PRICE, DOG_TYPES } from './economy.js';
import { Quests } from './quest.js';
const $ = id => document.getElementById(id);
const track_ = (k, h) => track(k, h);
export const UI = { act: () => { }, nextWeather: () => { }, openDogShop: () => { }, sceneName: 'Trại Chẻo', weatherLabel: '—', awakeText: '1/1' };
export function setWeatherLabel(label) {
  UI.weatherLabel = label || 'Trong nhà';
  const el = $('hubWeather'); if (el) el.textContent = UI.weatherLabel;
  const hs = $('hsWeather'); if (hs) hs.textContent = UI.weatherLabel;
}
export function syncCoinsUI() {
  const txt = `${Economy.coins} Xu`;
  if ($('hubCoins')) $('hubCoins').textContent = txt;
  if ($('menuCoins')) $('menuCoins').textContent = txt;
  if ($('bagCoins')) $('bagCoins').textContent = txt;
  if ($('bagDrawerCoins')) $('bagDrawerCoins').textContent = txt;
  if ($('hsCoins')) $('hsCoins').textContent = txt;
}

let sayTimer = 0;
export function say(msg, ms = 2400) { const s = $('say'); s.textContent = msg; s.classList.add('on'); clearTimeout(sayTimer); sayTimer = setTimeout(() => s.classList.remove('on'), ms); }
export function flash(kind) { const idx = { pet: 0, ball: 1, call: 2 }[kind]; if (idx === undefined) return; const el = $('bar')?.querySelectorAll('.slot.act')[idx]; if (!el) return; el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 220); }
export function setUse(label) { const b = $('enter'); if (label) { b.textContent = label; b.style.display = 'block'; } else b.style.display = 'none'; }
export function fade(mid, ms = 280) { const f = $('fade'); f.style.opacity = 1; setTimeout(() => { mid(); f.style.opacity = 0; }, ms); }

/* ---------- bong bóng thoại kiểu truyện tranh nổi trên đầu NPC ---------- */
const comicState = { active: false, scene: null, target: null, until: 0 };
export function showComic(text, speaker, scene, target, ms = 3600) {
  const box = $('comic'); if (!box) return;
  const nm = $('comicName'), tx = $('comicText');
  if (speaker) { nm.textContent = speaker; nm.style.display = 'inline-block'; }
  else nm.style.display = 'none';
  tx.textContent = text;
  comicState.active = true;
  comicState.scene = scene;
  comicState.target = target;
  comicState.until = performance.now() + ms;
  updateComic(scene);
  box.classList.add('on');
}
export function hideComic() {
  comicState.active = false;
  comicState.target = null;
  const box = $('comic'); if (box) box.classList.remove('on');
}
export function updateComic(scene) {
  if (!comicState.active) return;
  if (G.modal || comicState.scene !== scene || performance.now() > comicState.until) {
    hideComic(); return;
  }
  const t = comicState.target, box = $('comic');
  if (!t || !scene?.cameras?.main || !box) return;
  const cam = scene.cameras.main;
  const sx = (t.x - cam.worldView.x) * cam.zoom;
  const sy = (t.y - 42 - cam.worldView.y) * cam.zoom;
  const px = Math.max(132, Math.min(innerWidth - 132, sx));
  const py = Math.max(76, Math.min(innerHeight - 96, sy));
  box.style.left = Math.round(px) + 'px';
  box.style.top = Math.round(py) + 'px';
}

/* ---------- hộp hội thoại RPG có chân dung nhân vật theo kịch bản ---------- */
let dlgOpen = false, dlgScript = [], dlgIdx = 0, dlgFull = '', dlgPos = 0, dlgTimer = 0, dlgDone = null;
const PORT_BG = {
  chairman: '#3c2e4d',
  deptHead: '#27425c',
  hrm: '#5c2c40',
  lead: '#234c49',
  guy: '#2d3f5e',
  glasses: '#4f3a2e',
  player: '#3a3052',
};
function drawDlgPortrait(spriteKind) {
  const cvs = $('dlgPortrait'); if (!cvs) return;
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 48, 48);
  // nền khung chân dung màu đậm hài hòa với hộp thoại
  ctx.fillStyle = PORT_BG[spriteKind] || '#223052';
  ctx.fillRect(0, 0, 48, 48);
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  ctx.fillRect(0, 0, 48, 12);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.fillRect(0, 38, 48, 10);
  const spr = spriteKind === 'player' ? girl('down', 0, G.outfit) : guestSprite(spriteKind);
  // zoom cận mặt/ngực từ sprite 22x36 lên 48x48 sắc nét
  ctx.drawImage(spr, 2, 2, 18, 22, 2, 6, 44, 52);
}
function stopDlgTimer() { if (dlgTimer) { clearInterval(dlgTimer); dlgTimer = 0; } }
function showDlgTurn() {
  const turn = dlgScript[dlgIdx];
  if (!turn) return closeDialogue(true);
  stopDlgTimer();
  $('dlgName').textContent = (turn.speaker || 'NPC') + ':';
  $('dlgStep').textContent = `${dlgIdx + 1}/${dlgScript.length}`;
  drawDlgPortrait(turn.sprite || 'player');
  dlgFull = turn.text || '';
  dlgPos = 0;
  $('dlgText').textContent = '';
  $('dlgNext').classList.remove('on');
  dlgTimer = setInterval(() => {
    dlgPos += 2;
    if (dlgPos >= dlgFull.length) {
      $('dlgText').textContent = dlgFull;
      stopDlgTimer();
      $('dlgNext').classList.add('on');
    } else {
      $('dlgText').textContent = dlgFull.slice(0, dlgPos);
    }
  }, 24);
}
function advanceDialogue() {
  if (!dlgOpen) return;
  if (dlgPos < dlgFull.length) {
    stopDlgTimer();
    dlgPos = dlgFull.length;
    $('dlgText').textContent = dlgFull;
    $('dlgNext').classList.add('on');
    return;
  }
  dlgIdx++;
  if (dlgIdx >= dlgScript.length) closeDialogue(true);
  else showDlgTurn();
}
export function openDialogue(script, onDone) {
  if (!Array.isArray(script) || !script.length) return;
  dlgOpen = true; dlgScript = script; dlgIdx = 0; dlgDone = onDone || null;
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 };
  $('dlg').classList.add('on');
  showDlgTurn();
}
export function closeDialogue(finished = false) {
  if (!dlgOpen) return;
  stopDlgTimer();
  dlgOpen = false;
  G.modal = false;
  $('dlg').classList.remove('on');
  const cb = dlgDone; dlgDone = null;
  if (finished && cb) cb();
}

/* ---------- màn hình chờ tàu khi đi giữa các ga ---------- */
let riding = false, rideRaf = 0, cachedTrain = null;
const drawTrainWait = (ctx, t, p, fromName) => {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const sky = track_(SKYK, G.h).map(Math.round);
  const lum = (sky[0] + sky[1] + sky[2]) / 765;
  const night = Math.max(0, Math.min(1, (0.68 - lum) * 2.2));
  const g = ctx;

  g.fillStyle = `rgb(${sky})`; g.fillRect(0, 0, W, H);
  if (night > 0.2) {
    for (let i = 0; i < 36; i++) {
      const sx = (i * 67 + 13) % W, sy = (i * 31 + 7) % 58;
      const tw = 0.45 + 0.55 * Math.sin(t * 2.8 + i * 1.9);
      g.fillStyle = `rgba(255,250,220,${(night * tw).toFixed(2)})`;
      g.fillRect(sx, sy, 1, 1);
    }
    const mx = 194, my = 20;
    g.fillStyle = '#e8eefc'; g.fillRect(mx - 4, my - 4, 8, 8);
    g.fillStyle = `rgb(${sky})`; g.fillRect(mx - 1, my - 4, 5, 6);
  } else {
    const sx = 192, sy = 20;
    g.fillStyle = '#ffd25a'; g.fillRect(sx - 5, sy - 5, 10, 10);
    g.fillStyle = '#fff3b0'; g.fillRect(sx - 3, sy - 3, 6, 6);
  }

  g.fillStyle = night > 0.4 ? '#223347' : '#587890';
  for (let i = 0; i < 8; i++) {
    const bx = i * 36 - 10, bh = 22 + (i * 19) % 18;
    g.beginPath(); g.moveTo(bx, 78); g.lineTo(bx + 24, 78 - bh); g.lineTo(bx + 48, 78); g.fill();
    g.fillStyle = night > 0.4 ? '#8da3b8' : '#e8f2fc';
    g.beginPath(); g.moveTo(bx + 17, 78 - bh + 7); g.lineTo(bx + 24, 78 - bh); g.lineTo(bx + 31, 78 - bh + 7); g.fill();
    g.fillStyle = night > 0.4 ? '#223347' : '#587890';
  }
  g.fillStyle = night > 0.4 ? '#1b2c38' : '#315463';
  for (let i = 0; i < 20; i++) {
    const px = i * 13 - 2 + (i * 5) % 4, ph = 15 + (i * 11) % 14;
    g.beginPath(); g.moveTo(px - 6, 86); g.lineTo(px, 86 - ph); g.lineTo(px + 6, 86); g.fill();
  }

  R(g, night > 0.4 ? '#9ab0c4' : '#e8f1fa', 0, 82, W, 12);
  R(g, '#b9a07a', 0, 86, W, 18);
  for (let x = 0; x < W; x += 12) R(g, '#a68a63', x, 86, 1, 18);
  R(g, '#f2f7ff', 0, 85, W, 2);
  R(g, '#e8c14a', 0, 100, W, 3);
  R(g, '#c9a02f', 0, 103, W, 1);

  R(g, '#3f5a78', 32, 34, 176, 14); R(g, '#2f4660', 32, 46, 176, 3);
  for (let x = 34; x < 206; x += 6) { R(g, '#4d6c8e', x, 36, 5, 3); R(g, '#4d6c8e', x + 3, 41, 5, 3); }
  R(g, '#f4f8ff', 36, 30, 168, 5); R(g, '#f4f8ff', 30, 33, 180, 2);
  for (const px of [44, 192]) { R(g, '#5a3a22', px, 49, 5, 39); R(g, '#2b2320', px - 1, 86, 7, 3); }

  const signText = pixText((fromName || 'GA TÀU').toUpperCase(), '#fff6dc', 8, true);
  const sw = Math.min(138, Math.max(78, signText.width + 16));
  const sx0 = Math.round((W - sw) / 2);
  R(g, '#2b2320', sx0 + 8, 49, 1, 5); R(g, '#2b2320', sx0 + sw - 9, 49, 1, 5);
  R(g, '#5a3a22', sx0, 53, sw, 14); R(g, '#8a5a35', sx0 + 2, 55, sw - 4, 10);
  g.drawImage(signText, Math.round((W - signText.width) / 2), 56, Math.min(signText.width, sw - 8), signText.height);

  const pulse = 0.88 + Math.sin(t * 4.2) * 0.12;
  for (const lx of [58, 182]) {
    const gr = g.createRadialGradient(lx, 57, 1, lx, 57, 26);
    gr.addColorStop(0, `rgba(255,155,85,${(0.48 * pulse * (0.4 + night * 0.6)).toFixed(2)})`);
    gr.addColorStop(1, 'rgba(255,155,85,0)');
    g.fillStyle = gr; g.fillRect(lx - 26, 31, 52, 52);
    R(g, '#2b2320', lx, 49, 1, 4); E_(g, lx, 57, 4, 5, '#d8324a');
    R(g, '#ffd25a', lx - 3, 52, 6, 1); R(g, '#ffd25a', lx - 3, 62, 6, 1);
  }

  const lampX = 160;
  const lgr = g.createRadialGradient(lampX, 58, 1, lampX, 58, 36);
  lgr.addColorStop(0, `rgba(255,226,140,${(0.5 * (0.35 + night * 0.65)).toFixed(2)})`);
  lgr.addColorStop(1, 'rgba(255,226,140,0)');
  g.fillStyle = lgr; g.fillRect(lampX - 36, 22, 72, 72);
  R(g, '#2b2320', lampX - 1, 58, 2, 30); R(g, '#2b2320', lampX - 3, 54, 6, 5);
  R(g, '#ffe9a0', lampX - 2, 55, 4, 3); R(g, '#2b2320', lampX - 2, 87, 4, 2);

  const bx = 86, by = 82;
  R(g, '#5a3a22', bx, by - 2, 68, 3); R(g, '#8a5a35', bx, by + 2, 68, 3);
  R(g, '#5a3a22', bx + 2, by + 5, 4, 6); R(g, '#5a3a22', bx + 62, by + 5, 4, 6);
  R(g, '#2b2320', bx + 1, by + 10, 6, 1); R(g, '#2b2320', bx + 61, by + 10, 6, 1);

  const bob = Math.sin(t * 2.6) > 0.35 ? 1 : 0;
  const player = girl('down', 0, G.outfit);
  g.drawImage(player, 94, 58 + bob);
  const dog = dogSprite('sit', 'right', 0, 1, true, p > 0.65, 0);
  g.drawImage(dog.c, 126, 90 - dog.fy + (bob ? 0 : 1));

  R(g, '#5d626b', 0, 104, W, 24);
  for (let x = 0; x < W; x += 9) R(g, '#5a3a22', x + 2, 106, 4, 18);
  R(g, '#aeb7c2', 0, 110, W, 2); R(g, '#6b7480', 0, 112, W, 1);
  R(g, '#aeb7c2', 0, 118, W, 2); R(g, '#6b7480', 0, 120, W, 1);
  R(g, '#1b2234', 0, 126, W, H - 126);

  if (!cachedTrain) cachedTrain = trainImg();
  const tc = cachedTrain;
  const ap = Math.max(0, Math.min(1, (p - 0.14) / 0.72));
  const ease = 1 - Math.pow(1 - ap, 3);
  const tx = Math.round(-tc.width - 10 + ease * (tc.width + 216));
  const tbob = ap < 1 && ap > 0 ? Math.round(Math.sin(t * 24) * 0.6) : 0;
  if (tx > -tc.width + 4) {
    const hx = tx + tc.width - 1;
    const hgr = g.createRadialGradient(hx + 2, 113, 1, hx + 28, 113, 38);
    hgr.addColorStop(0, `rgba(255,246,176,${(0.55 * (0.4 + night * 0.6)).toFixed(2)})`);
    hgr.addColorStop(1, 'rgba(255,246,176,0)');
    g.fillStyle = hgr; g.fillRect(hx - 2, 82, 72, 52);
    g.drawImage(tc, tx, 89 + tbob);
  }

  g.fillStyle = '#ffffff';
  for (let i = 0; i < 42; i++) {
    const fx = (i * 53 + t * (10 + (i % 4) * 4)) % W;
    const fy = (i * 37 + t * (14 + (i % 5) * 4)) % H;
    g.fillRect(Math.round(fx), Math.round(fy), i % 5 === 0 ? 2 : 1, 1);
  }
};

export function rideTransition(fromName, toName, onArrive, ms = 2900) {
  if (riding) return;
  riding = true; G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 };
  const wrap = $('trainLoad'), cvs = $('trainCanvas'), st = $('trainStatus');
  $('trainRoute').textContent = `${fromName} → ${toName}`;
  st.textContent = 'Đang đợi tàu...';
  const ctx = cvs.getContext('2d'); ctx.imageSmoothingEnabled = false;
  wrap.classList.add('on');
  const t0 = performance.now();
  const loop = now => {
    const elapsed = now - t0;
    const p = Math.min(1, elapsed / ms);
    drawTrainWait(ctx, elapsed / 1000, p, fromName);
    if (p < 0.55) st.textContent = 'Đang đợi tàu' + '.'.repeat((Math.floor(elapsed / 380) % 3) + 1);
    else if (p < 0.86) st.textContent = 'Tàu đang vào ga!';
    else st.textContent = 'Tàu tới rồi, lên tàu thôi!';
    if (p < 1) { rideRaf = requestAnimationFrame(loop); return; }
    cancelAnimationFrame(rideRaf);
    onArrive();
    wrap.classList.remove('on');
    setTimeout(() => { riding = false; G.modal = false; }, 290);
  };
  cancelAnimationFrame(rideRaf);
  rideRaf = requestAnimationFrame(loop);
}

export function hud(awake, total) {
  const h = Math.floor(G.h), m = Math.floor((G.h - h) * 60 / 10) * 10;
  $('time').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  $('date').textContent = dateLabel() + (G.day ? '' : ' · Giáng Sinh');
  if (awake !== undefined) { UI.awakeText = awake + '/' + total; $('awake').textContent = UI.awakeText; }
  $('pets').textContent = G.pets;
  $('flowers').textContent = Garden.data.harvested;
  syncCoinsUI();
  if (hubOpen) syncHubStats();
  if (document.activeElement !== $('slider')) $('slider').value = G.h;
  const g = $('dial').getContext('2d'); g.clearRect(0, 0, 32, 32); g.imageSmoothingEnabled = false;
  const sky = track_(SKYK, G.h).map(Math.round);
  g.fillStyle = `rgb(${sky})`; g.fillRect(2, 2, 28, 28);
  if (G.h > 6.5 && G.h < 18.5) { const px = 16 + Math.cos(((G.h - 6) / 12) * Math.PI + Math.PI) * 11, py = 25 - Math.sin(((G.h - 6) / 12) * Math.PI) * 18; g.fillStyle = '#ffd25a'; g.fillRect(Math.round(px) - 3, Math.round(py) - 3, 6, 6); g.fillStyle = '#fff3b0'; g.fillRect(Math.round(px) - 2, Math.round(py) - 2, 3, 3); }
  else { const ang = ((G.h >= 18.5 ? G.h - 18.5 : G.h + 5.5) / 12) * Math.PI, mx = 16 - Math.cos(ang) * 11, my = 25 - Math.sin(ang) * 18; g.fillStyle = '#e8eefc'; g.fillRect(Math.round(mx) - 3, Math.round(my) - 3, 6, 6); g.fillStyle = `rgb(${sky})`; g.fillRect(Math.round(mx), Math.round(my) - 3, 3, 4); }
  g.fillStyle = '#e9f1f8'; g.fillRect(2, 26, 28, 4);
}

/* ---------- bảng note ---------- */
const COLORS = ['#fff6dc', '#ffd2dc', '#d3eaff', '#dcf7cf', '#ffeaa8'];
let notes = Notes.load(), pickColor = COLORS[0];
const DAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const byDue = (a, b) => dueAt(a) === dueAt(b) ? b.at - a.at : dueAt(a) < dueAt(b) ? -1 : 1;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const dayLabel = date => { const [y, m, d] = date.split('-').map(Number); return `${DAYS[new Date(y, m - 1, d).getDay()]} ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`; };
const persist = () => { Notes.save(notes); renderNotes(); };

function noteCard(n, now) {
  const late = !!n.date && !n.done && dueAt(n) < now;
  const card = el('div', 'note' + (n.done ? ' done' : '') + (late ? ' late' : ''));
  card.style.background = n.color;
  const meta = [n.time, n.remind && 'có nhắc', late && 'quá hạn'].filter(Boolean).join(' · ');
  const f = el('div', 'nf');
  const toggle = el('button', 'nx', n.done ? 'Mở lại' : 'Xong');
  toggle.onclick = () => { n.done = !n.done; persist(); };
  const x = el('button', 'nx', 'Gỡ');
  x.onclick = () => { notes = notes.filter(q => q.id !== n.id); persist(); };
  f.append(toggle, x);
  card.append(el('div', 'nt', n.text), el('div', 'nm', meta), f);
  return card;
}
function renderNotes() {
  const box = $('noteList'); box.textContent = '';
  if (!notes.length) { box.appendChild(el('div', 'empty', 'Bảng đang trống, ghim ghi chú đầu tiên nhé.')); return; }
  const now = Date.now(), groups = new Map();
  for (const n of [...notes].sort(byDue)) { const k = n.date || ''; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(n); }
  for (const [k, list] of groups) {
    box.appendChild(el('div', 'day', k ? dayLabel(k) : 'Không có lịch'));
    for (const n of list) box.appendChild(noteCard(n, now));
  }
}
export function openNotes() { G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 }; $('noteDate').value = dayKey(new Date()); renderNotes(); $('notes').classList.add('on'); }
function checkReminders() {
  const now = Date.now(); let fired = false;
  for (const n of notes) if (n.remind && !n.done && !n.alerted && dueAt(n) <= now) {
    n.alerted = true; fired = true;
    if (now - dueAt(n) < 10 * 60e3) say('Nhắc: ' + n.text.slice(0, 80), 6000);
  }
  if (fired) persist();
}
function closeNotes() { G.modal = false; $('notes').classList.remove('on'); }

/* ---------- khung xem ---------- */
let viewing = false, viewRaf = 0;
export function openView(title, caption, draw) {
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 }; viewing = true;
  $('viewTitle').textContent = title; $('viewCap').textContent = caption;
  const ctx = $('viewCanvas').getContext('2d'); ctx.imageSmoothingEnabled = false;
  $('view').classList.add('on');
  const loop = ms => { draw(ctx, ms / 1000); viewRaf = requestAnimationFrame(loop); };
  cancelAnimationFrame(viewRaf); viewRaf = requestAnimationFrame(loop);
}
export function closeView() { if (!viewing) return; viewing = false; cancelAnimationFrame(viewRaf); G.modal = false; $('view').classList.remove('on'); }

const setMenuMode = grid => {
  const box = $('menu')?.querySelector('.box'), list = $('menuList');
  if (box) box.classList.toggle('wide', !!grid);
  if (list) list.classList.toggle('shopGrid', !!grid);
};

// Vẽ preview pixel art của từng model Chẻo lên canvas thẻ cửa hàng
const dogPreviewCanvas = t => {
  const cvs = document.createElement('canvas');
  cvs.width = 48; cvs.height = 48;
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const s = dogSprite('sit', 'right', 0, 1, t.hat, false, t.model);
  const k = Math.max(1, Math.min(2, Math.floor(Math.min(44 / s.c.width, 44 / s.c.height))));
  const dw = Math.round(s.c.width * k), dh = Math.round(s.c.height * k);
  ctx.fillStyle = 'rgba(40,60,90,.18)';
  ctx.fillRect(10, 40, 28, 4);
  ctx.drawImage(s.c, Math.round((48 - dw) / 2), 42 - dh, dw, dh);
  return cvs;
};

/* ---------- menu chung & cửa hàng mua/bán ---------- */
let menuOpen = false;
export function openMenu(items, onPick, title = 'Menu quán cà phê', verb = 'Gọi') {
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 }; menuOpen = true;
  setMenuMode(false);
  $('menuTitle').textContent = title;
  if ($('menuCoins')) $('menuCoins').style.display = 'none';
  const list = $('menuList'); list.textContent = '';
  for (const it of items) {
    const row = el('div', 'mi'), txt = el('div', 'mt');
    txt.append(el('b', '', it.name), el('div', 'md', it.desc));
    const b = el('button', 'btn', verb); b.onclick = () => { closeMenu(); onPick(it); };
    row.append(txt, b); list.appendChild(row);
  }
  $('menu').classList.add('on');
}

// Mở cửa hàng mua đồ (hiển thị Xu, số đang có, nút Mua & Bán trực tiếp)
export function openShop(title, itemIds, onBuy) {
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 }; menuOpen = true;
  setMenuMode(false);
  $('menuTitle').textContent = title;
  const render = () => {
    syncCoinsUI();
    if ($('menuCoins')) $('menuCoins').style.display = 'inline-block';
    const list = $('menuList'); list.textContent = '';
    for (const id of itemIds) {
      const it = ITEMS[id]; if (!it) continue;
      const qty = Economy.count(id);
      const row = el('div', 'mi'), txt = el('div', 'mt');
      txt.append(
        el('b', '', `${it.name}${qty > 0 ? ` (có ${qty})` : ''}`),
        el('div', 'md', `${it.desc} · Mua ${it.buy} Xu · Bán ${it.sell} Xu`)
      );
      const act = el('div', 'mact');
      const buyBtn = el('button', 'btn', `Mua ${it.buy}`);
      buyBtn.disabled = Economy.coins < it.buy;
      buyBtn.onclick = () => {
        const res = Economy.buy(id);
        say(res.msg, 2400);
        if (res.ok) { Quests.progress('buy_item', 1); if (onBuy) onBuy(it); }
        render();
      };
      act.append(buyBtn);
      if (qty > 0) {
        const sellBtn = el('button', 'btn', `Bán +${it.sell}`);
        sellBtn.onclick = () => {
          const res = Economy.sell(id);
          say(res.msg, 2200);
          render();
        };
        act.append(sellBtn);
      }
      row.append(txt, act);
      list.appendChild(row);
    }
  };
  render();
  $('menu').classList.add('on');
}

// Mở cửa hàng thời trang (mua 1 lần bằng Xu, sau đó mặc miễn phí mãi mãi)
export function openFashionShop(title, onEquip) {
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 }; menuOpen = true;
  setMenuMode(false);
  $('menuTitle').textContent = title;
  const render = () => {
    syncCoinsUI();
    if ($('menuCoins')) $('menuCoins').style.display = 'inline-block';
    const list = $('menuList'); list.textContent = '';
    for (const o of OUTFITS) {
      const owned = Economy.hasOutfit(o.id);
      const wearing = o.id === G.outfit;
      const price = OUTFIT_PRICES[o.id] ?? 80;
      const row = el('div', 'mi'), txt = el('div', 'mt');
      txt.append(
        el('b', '', `${o.name}${wearing ? ' (đang mặc)' : owned ? ' (đã sở hữu)' : ''}`),
        el('div', 'md', `${o.desc}${owned ? '' : ` · Giá ${price} Xu`}`)
      );
      const b = el('button', 'btn', wearing ? 'Đang mặc' : owned ? 'Mặc' : `Mua ${price} Xu`);
      if (wearing) b.disabled = true;
      else if (!owned && Economy.coins < price) b.disabled = true;
      b.onclick = () => {
        if (!owned) {
          const res = Economy.buyOutfit(o.id);
          if (!res.ok) return say(res.msg, 2400);
          say(`Đã mua ${o.name} (−${res.price} Xu) và mặc luôn!`, 2800);
        } else {
          say(`Đã mặc ${o.name}! Xinh quá`, 2400);
        }
        onEquip(o);
        render();
      };
      row.append(txt, b);
      list.appendChild(row);
    }
  };
  render();
  $('menu').classList.add('on');
}

// Mở cửa hàng nhận nuôi chó Chẻo dạng thẻ trưng bày model (mỗi loại 1 model sẵn có, giá 400 Xu)
export function openDogShop(onBuy) {
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 }; menuOpen = true;
  setMenuMode(true);
  const render = () => {
    syncCoinsUI();
    $('menuTitle').textContent = `Cửa hàng nhận nuôi Chẻo (có ${Economy.dogs.length})`;
    if ($('menuCoins')) $('menuCoins').style.display = 'inline-block';
    const list = $('menuList'); list.textContent = '';
    for (const t of DOG_TYPES) {
      const owned = Economy.dogCount(t.model);
      const card = el('div', 'shopCard');
      if (owned > 0) card.append(el('span', 'shopOwned', `Đang có ${owned}`));
      const prev = el('div', 'shopPrev');
      prev.append(dogPreviewCanvas(t));
      const b = el('button', 'btn', Economy.coins < DOG_PRICE ? `Cần ${DOG_PRICE} Xu` : 'Nhận nuôi');
      b.disabled = Economy.coins < DOG_PRICE;
      b.onclick = () => {
        const res = Economy.buyDog(t.model);
        say(res.msg, 2800);
        if (res.ok) { Quests.progress('buy_dog', 1); if (onBuy) onBuy(res.dog, res.index); }
        render();
      };
      card.append(
        prev,
        el('b', '', t.name),
        el('div', 'sd', t.desc),
        el('div', 'shopPrice', `${DOG_PRICE} Xu`),
        b
      );
      list.appendChild(card);
    }
  };
  render();
  $('menu').classList.add('on');
}

export function closeMenu() { if (!menuOpen) return; menuOpen = false; G.modal = false; setMenuMode(false); $('menu').classList.remove('on'); }

/* ---------- Túi đồ dạng ô trượt từ dưới lên (dùng chung cho Drawer & Hub ESC) ---------- */
const BAG_SLOTS = 64;
const ITEM_ICONS = {
  flower: '🌸',
  cf_sua: '☕',
  tra_dao: '🧋',
  choco: '🍫',
  banh_mi: '🥖',
  flan: '🍮',
  ramen: '🍜',
  gyoza: '🥟',
  matcha: '🍵',
  mochi: '🍡',
  croissant: '🥐',
  macaron: '🧁',
  espresso: '☕',
  tteokbokki: '🌶️',
  bingsu: '🍧',
  honey_tea: '🍯',
};
let bagOpen = false, selectedBagId = null, selectedBarIdx = -1;

function drawBagIconCanvas(cvs) {
  cvs.width = 16; cvs.height = 16;
  const g = cvs.getContext('2d');
  g.imageSmoothingEnabled = false;
  // quai túi
  g.fillStyle = '#4a2a12'; g.fillRect(5, 2, 6, 3);
  g.fillStyle = '#e0a96d'; g.fillRect(6, 3, 4, 2);
  // thân túi pixel
  g.fillStyle = '#4a2a12'; g.fillRect(2, 4, 12, 10);
  g.fillStyle = '#b96d38'; g.fillRect(3, 5, 10, 8);
  g.fillStyle = '#d4864a'; g.fillRect(3, 5, 10, 4);
  // nắp & khóa vàng
  g.fillStyle = '#4a2a12'; g.fillRect(3, 8, 10, 1);
  g.fillStyle = '#ffe07a'; g.fillRect(7, 7, 2, 3);
  g.fillStyle = '#4a2a12'; g.fillRect(7, 10, 2, 1);
}

function renderBagView(gridId, detailId, capId) {
  const grid = $(gridId), detail = $(detailId), cap = $(capId);
  if (!grid || !detail) return;
  const items = Economy.bagItems();
  const totalSlots = Math.max(BAG_SLOTS, Math.ceil(items.length / 8) * 8);
  if (cap) cap.textContent = `${items.length}/${totalSlots} ô`;

  if (selectedBagId && !items.some(x => x.id === selectedBagId)) {
    selectedBagId = items[0]?.id || null;
  } else if (!selectedBagId && items.length) {
    selectedBagId = items[0].id;
  }

  grid.textContent = '';
  for (let i = 0; i < totalSlots; i++) {
    const it = items[i];
    const slot = el('div', 'bagSlot' + (it ? '' : ' empty') + (it && it.id === selectedBagId ? ' on' : ''));
    if (it) {
      slot.title = `${it.name} (×${it.qty})`;
      slot.append(el('span', 'bagIcon', ITEM_ICONS[it.id] || '📦'));
      if (it.qty > 1) slot.append(el('span', 'bagQty', `×${it.qty}`));
      slot.onclick = () => { selectedBagId = it.id; renderBag(); };
    } else {
      slot.title = `Ô trống ${i + 1}`;
      slot.onclick = () => { selectedBagId = null; renderBag(); };
    }
    grid.appendChild(slot);
  }

  detail.textContent = '';
  const sel = items.find(x => x.id === selectedBagId);
  if (!sel) {
    const msg = items.length
      ? 'Chạm vào một ô có đồ để xem chi tiết hoặc bán.'
      : 'Ô trống — vuốt ve Chẻo, hái hoa hoặc ghé tiệm mua đồ để cất vào túi nhé!';
    detail.appendChild(el('div', 'bagEmptyTxt', msg));
    return;
  }
  const left = el('div', 'bagDetailLeft');
  const ico = el('div', 'bagDetailIco', ITEM_ICONS[sel.id] || '📦');
  const info = el('div', 'bagDetailInfo');
  info.append(
    el('b', '', `${sel.name} × ${sel.qty}`),
    el('small', '', `${sel.desc} · Giá bán ${sel.sell} Xu`)
  );
  left.append(ico, info);
  const sellBtn = el('button', 'btn', `Bán +${sel.sell} Xu`);
  sellBtn.onclick = () => {
    const res = Economy.sell(sel.id);
    say(res.msg, 2200);
    renderBag();
    syncHubStats();
  };
  detail.append(left, sellBtn);
}

function renderBarTip(items) {
  const tip = $('barTip'); if (!tip) return;
  const it = selectedBarIdx >= 0 ? items[selectedBarIdx] : null;
  if (!it || G.modal) { tip.classList.remove('on'); tip.textContent = ''; return; }
  tip.textContent = '';
  const info = el('div', 'btInfo');
  info.append(
    el('b', '', `${it.name} × ${it.qty}`),
    el('small', '', `${it.desc} · Bán ${it.sell} Xu`)
  );
  const sellBtn = el('button', 'btn', `Bán +${it.sell}`);
  sellBtn.onclick = e => {
    e.stopPropagation();
    const res = Economy.sell(it.id);
    say(res.msg, 2200);
    renderBag();
    syncHubStats();
  };
  const closeBtn = el('button', 'btn btClose', '×');
  closeBtn.onclick = e => { e.stopPropagation(); selectedBarIdx = -1; renderHotbar(); };
  tip.append(el('span', 'btIco', ITEM_ICONS[it.id] || '📦'), info, sellBtn, closeBtn);
  tip.classList.add('on');
}

const HOTBAR_SLOTS = 6;
const BAR_ACTS = [
  { kind: 'pet', icon: 'hand', label: 'Vuốt ve', title: 'Vuốt ve (Space)' },
  { kind: 'ball', icon: 'ball', label: 'Ném bóng', title: 'Ném bóng (B)' },
  { kind: 'call', icon: 'bell', label: 'Gọi Chẻo', title: 'Gọi Chẻo (F)' },
];

function renderHotbar() {
  const bar = $('bar'); if (!bar) return;
  const items = Economy.bagItems();
  if (selectedBarIdx >= HOTBAR_SLOTS || (selectedBarIdx >= 0 && !items[selectedBarIdx])) selectedBarIdx = -1;
  bar.textContent = '';

  // 3 nút hành động gọn bên trái
  for (const a of BAR_ACTS) {
    const s = el('div', 'slot act');
    s.title = a.title;
    const c = document.createElement('canvas');
    const ic = icon(a.icon);
    c.width = ic.width; c.height = ic.height;
    c.getContext('2d').drawImage(ic, 0, 0);
    s.append(c, a.label);
    s.addEventListener('pointerdown', e => { e.preventDefault(); UI.act(a.kind); });
    bar.appendChild(s);
  }

  bar.appendChild(el('div', 'barSep'));

  // 6 ô đồ gọn trên thanh
  for (let i = 0; i < HOTBAR_SLOTS; i++) {
    const it = items[i];
    const slot = el('div', 'slot item' + (it ? '' : ' empty') + (i === selectedBarIdx ? ' on' : ''));
    slot.append(el('i', '', String(i + 1)));
    if (it) {
      slot.title = `${it.name} (×${it.qty})`;
      slot.append(el('span', 'sico', ITEM_ICONS[it.id] || '📦'));
      if (it.qty > 1) slot.append(el('span', 'sqty', String(it.qty)));
      slot.onclick = () => {
        selectedBarIdx = selectedBarIdx === i ? -1 : i;
        selectedBagId = it.id;
        renderHotbar();
      };
    } else {
      slot.title = `Ô trống ${i + 1}`;
      slot.onclick = () => { selectedBarIdx = -1; renderHotbar(); };
    }
    bar.appendChild(slot);
  }

  // Nút mở lưới túi đồ 64 ô đầy đủ
  const bagBtn = el('div', 'slot bagBtn' + (bagOpen ? ' on' : ''));
  bagBtn.title = `Mở túi đồ đầy đủ (${items.length}/${BAG_SLOTS} ô) — phím I`;
  const bc = document.createElement('canvas');
  drawBagIconCanvas(bc);
  bagBtn.append(el('i', '', 'I'), bc, 'Túi đồ');
  if (items.length > HOTBAR_SLOTS) bagBtn.append(el('span', 'sqty', `+${items.length - HOTBAR_SLOTS}`));
  bagBtn.addEventListener('pointerdown', e => { e.preventDefault(); toggleBag(); });
  bar.appendChild(bagBtn);

  renderBarTip(items);
}

function selectBarSlot(idx) {
  const items = Economy.bagItems();
  if (idx < 0 || idx >= HOTBAR_SLOTS) return;
  if (!items[idx]) { selectedBarIdx = -1; renderHotbar(); return; }
  selectedBarIdx = selectedBarIdx === idx ? -1 : idx;
  selectedBagId = items[idx].id;
  renderHotbar();
}

function renderBag() {
  syncCoinsUI();
  renderHotbar();
  renderBagView('bagGrid', 'bagDetail', 'bagCap');
  renderBagView('hubBagGrid', 'hubBagDetail', 'hubBagCap');
}

export function openBag() {
  if (bagOpen || G.modal) return;
  bagOpen = true; G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 };
  renderBag();
  if ($('bagDrawer')) $('bagDrawer').classList.add('on');
}
export function closeBag() {
  if (!bagOpen) return;
  bagOpen = false; G.modal = false;
  if ($('bagDrawer')) $('bagDrawer').classList.remove('on');
}
export function toggleBag() {
  if (bagOpen) closeBag();
  else openBag();
}

/* ---------- Nhiệm vụ (Quest) trong Hub ESC ---------- */
function syncQuestBadge() {
  const n = Quests.claimableCount();
  for (const id of ['hubQuestBadge', 'tabQuestBadge']) {
    const el = $(id);
    if (!el) continue;
    el.textContent = n;
    el.classList.toggle('on', n > 0);
  }
}
function renderQuestList(containerId, items) {
  const box = $(containerId); if (!box) return;
  box.textContent = '';
  for (const q of items) {
    const row = el('div', 'qItem' + (q.claimed ? ' claimed' : q.done ? ' done' : ''));
    const info = el('div', 'qInfo');
    const bar = el('div', 'qBar'), fill = el('div', 'qFill');
    fill.style.width = `${Math.round((q.cur / q.goal) * 100)}%`;
    bar.append(fill);
    info.append(el('b', '', q.title), el('small', '', q.desc), bar);

    const right = el('div', 'qRight');
    right.append(el('span', 'qRew', `+${q.reward} Xu`));
    if (q.claimed) {
      right.append(el('span', 'qMeta', 'Đã nhận'));
    } else if (q.done) {
      const btn = el('button', 'btn', 'Nhận');
      btn.onclick = () => {
        const res = Quests.claim(q.id);
        if (!res.ok) return say(res.msg, 2400);
        Economy.earn(res.reward);
        say(res.msg, 2800);
        renderQuests();
        syncHubStats();
      };
      right.append(btn);
    } else {
      right.append(el('span', 'qMeta', `${q.cur}/${q.goal}`));
    }
    row.append(info, right);
    box.append(row);
  }
}
function renderQuests() {
  syncQuestBadge();
  renderQuestList('qDailyList', Quests.list('daily'));
  renderQuestList('qMileList', Quests.list('milestone'));
}

/* ---------- hub hướng dẫn & menu ESC ---------- */
let hubOpen = false;
function syncHubStats() {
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

/* ---------- khởi tạo ---------- */
let ac = null, tuneTimer = 0;
const TUNE = [[4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2], [4, 1], [7, 1], [0, 1.5], [2, .5], [4, 4], [5, 1], [5, 1], [5, 1.5], [5, .5], [5, 1], [4, 1], [4, 1], [4, .5], [4, .5], [4, 1], [2, 1], [2, 1], [4, 1], [2, 2], [7, 2]];
function playTune() {
  let at = ac.currentTime + .05;
  for (const [semi, len] of TUNE) { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'triangle'; o.frequency.value = 523.25 * 2 ** (semi / 12); v.gain.setValueAtTime(.09, at); v.gain.exponentialRampToValueAtTime(.001, at + len * .3); o.connect(v).connect(ac.destination); o.start(at); o.stop(at + len * .3); at += len * .3; }
  tuneTimer = setTimeout(playTune, (at - ac.currentTime + 1.5) * 1000);
}
const UI_SCALE_KEY = 'trai-cheo-ui-scale-v1';
let uiScale = (() => { try { const v = parseFloat(localStorage.getItem(UI_SCALE_KEY)); return v >= .5 && v <= 1.3 ? v : .8; } catch { return .8; } })();
const fitUI = () => {
  const mk = innerWidth < 700 ? 1 : Math.min(1.25, Math.max(.9, innerWidth / 1300));
  const k = innerWidth < 700 ? 1 : uiScale;
  document.documentElement.style.setProperty('--k', k.toFixed(3));
  document.documentElement.style.setProperty('--mk', mk.toFixed(3));
  if ($('uval')) $('uval').textContent = Math.round(uiScale * 100) + '%';
};
export function initUI() {
  fitUI(); addEventListener('resize', fitUI);
  syncCoinsUI();
  syncQuestBadge();
  Economy.onChange(() => { syncCoinsUI(); renderHotbar(); if (bagOpen || hubOpen) { renderBagView('bagGrid', 'bagDetail', 'bagCap'); renderBagView('hubBagGrid', 'hubBagDetail', 'hubBagCap'); } });
  Quests.onChange(() => { syncQuestBadge(); if (hubOpen) renderQuests(); });
  Quests.onComplete(q => say(`Hoàn thành: ${q.title}! Mở ESC → Nhiệm vụ để nhận +${q.reward} Xu`, 3800));
  renderHotbar();
  if ($('bar')) $('bar').addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('bar').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  $('enter').addEventListener('pointerdown', e => { e.preventDefault(); UI.act('use'); });
  $('slider').addEventListener('input', e => { G.h = +e.target.value; G.real = false; $('real').classList.remove('on'); });
  $('real').addEventListener('click', e => { G.real = !G.real; e.target.classList.toggle('on', G.real); });
  $('music').addEventListener('click', e => { if (ac) { clearTimeout(tuneTimer); ac.close(); ac = null; e.target.textContent = 'Bật nhạc'; e.target.classList.remove('on'); return; } ac = new AudioContext(); playTune(); e.target.textContent = 'Tắt nhạc'; e.target.classList.add('on'); });
  $('notesBtn').addEventListener('click', openNotes);
  $('noteClose').addEventListener('click', closeNotes);
  $('viewClose').addEventListener('click', closeView);
  $('menuClose').addEventListener('click', closeMenu);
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
      if (btn.dataset.tab === 'bag') renderBag();
      if (btn.dataset.tab === 'quests') renderQuests();
    });
  });
  $('hubNotes').addEventListener('click', () => { closeHub(); openNotes(); });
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
  const ZOOM = [.6, .8, 1, 1.25, 1.6, 2];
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
  $('noteColors').append(...COLORS.map((c, i) => { const b = document.createElement('button'); b.className = 'chip' + (i ? '' : ' on'); b.style.background = c; b.onclick = () => { pickColor = c; [...$('noteColors').children].forEach(x => x.classList.remove('on')); b.classList.add('on'); }; return b; }));
  $('noteAdd').addEventListener('click', () => {
    const v = $('noteText').value.trim(); if (!v) return;
    const date = $('noteDate').value, time = $('noteTime').value, remind = $('noteRemind').checked;
    if (remind && !date) return say('Chọn ngày để nhắc nhé');
    if (remind && !time) return say('Chọn giờ để nhắc nhé');
    notes.unshift({ id: Date.now(), color: pickColor, text: v.slice(0, 280), at: Date.now(), date, time, remind, done: false, alerted: false });
    notes = notes.slice(0, 300);
    $('noteText').value = ''; $('noteTime').value = ''; $('noteRemind').checked = false; persist();
  });
  checkReminders(); setInterval(checkReminders, 15000);
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (bagOpen) { closeBag(); return; }
      if (hubOpen) { closeHub(); return; }
      if (dlgOpen) { closeDialogue(false); return; }
      if (G.modal) { closeNotes(); closeView(); closeMenu(); return; }
      openHub(); return;
    }
    if (G.modal) {
      if (bagOpen && e.key.toLowerCase() === 'i') { e.preventDefault(); closeBag(); return; }
      if (dlgOpen && (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); advanceDialogue(); return; }
      if (viewing && (e.key === 'e' || e.key === ' ')) closeView();
      return;
    }
    const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    keys.add(k); if (e.repeat) return;
    if (k === ' ') UI.act('pet');
    else if (k === 'b') UI.act('ball');
    else if (k === 'f') UI.act('call');
    else if (k === 'i') toggleBag();
    else if (k === 'e') UI.act('use');
    else if (k >= '1' && k <= '6') selectBarSlot(Number(k) - 1);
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
