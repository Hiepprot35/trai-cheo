// lớp giao diện HTML phủ lên game: đồng hồ, thanh công cụ, lời thoại, bong bóng truyện tranh, shop, túi đồ, bảng note
import { G, keys, dateLabel, SKYK, Notes, dayKey, dueAt } from '../core/data.js';
import { Garden, plantCanvas, GROW } from '../systems/garden.js';
import { trainImg } from '../maps/station.js';
import { Economy, ITEMS, OUTFIT_PRICES, DOG_PRICE, DOG_TYPES, LIVESTOCK_TYPES } from '../systems/economy.js';
import { Furniture, FURNITURE, FURN_CATS, FURN_MAP, drawFurnitureSprite } from '../systems/furniture.js';
import { OutdoorDecor, OUTDOOR_ITEMS, OUTDOOR_CATS, OUTDOOR_MAP } from '../systems/outdoorDecor.js';
import { Quests } from '../systems/quest.js';
import { SFX } from '../systems/sfx.js';
const $ = id => document.getElementById(id);
const track_ = (k, h) => track(k, h);
export const UI = { act: () => { }, nextWeather: () => { }, openDogShop: () => { }, openTrain: () => { }, openFurnitureShop: () => { }, toggleCapyStack: () => { }, getMapInfo: () => null, goScene: () => { }, cancelDecor: () => false, rotateDecor: () => false, sceneName: 'Trại Chẻo', weatherLabel: '—', awakeText: '1/1' };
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
  if ($('fsCoins')) $('fsCoins').textContent = txt;
}

let sayTimer = 0;
export function say(msg, ms = 2400) { const s = $('say'); s.textContent = msg; s.classList.add('on'); clearTimeout(sayTimer); sayTimer = setTimeout(() => s.classList.remove('on'), ms); }
export function flash(kind) { const idx = { pet: 0, ball: 1, call: 2, farm: 3 }[kind]; if (idx === undefined) return; const el = $('bar')?.querySelectorAll('.slot.act')[idx]; if (!el) return; el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 220); }
let useKind = 'use';
export function setUse(label, kind = 'use') { useKind = kind || 'use'; const b = $('enter'); if (label) { b.textContent = label; b.style.display = 'block'; } else b.style.display = 'none'; }
export function setCapyStackBtn(show, stacked = false) {
  const b = $('capyStackBtn'), lbl = $('capyStackLbl');
  if (!b) return;
  b.style.display = show ? 'flex' : 'none';
  b.classList.toggle('on', !!stacked);
  if (lbl) lbl.textContent = stacked ? 'Tách hàng Capi' : 'Chồng 5 Capi';
}
export function fade(mid, ms = 280) { const f = $('fade'); f.style.opacity = 1; setTimeout(() => { mid(); f.style.opacity = 0; }, ms); }

/* ---------- bong bóng thoại kiểu truyện tranh nổi trên đầu NPC ---------- */
const comicState = { active: false, scene: null, target: null, until: 0, timer: 0 };
function stopComicTimer() { if (comicState.timer) { clearInterval(comicState.timer); comicState.timer = 0; } }
export function showComic(text, speaker, scene, target, ms = 3600) {
  const box = $('comic'); if (!box) return;
  stopComicTimer();
  const nm = $('comicName'), tx = $('comicText');
  if (speaker) { nm.textContent = speaker; nm.style.display = 'inline-block'; }
  else nm.style.display = 'none';
  const full = String(text || '');
  let pos = 0;
  tx.textContent = '';
  comicState.active = true;
  comicState.scene = scene;
  comicState.target = target;
  comicState.until = performance.now() + Math.max(ms, full.length * 28 + 1800);
  updateComic(scene);
  box.classList.add('on');
  if (!full.length) return;
  SFX.unlock();
  SFX.play('type');
  comicState.timer = setInterval(() => {
    pos += 1;
    if (pos >= full.length) { tx.textContent = full; stopComicTimer(); }
    else {
      tx.textContent = full.slice(0, pos);
      const ch = full[pos - 1];
      if (pos % 4 === 1 && ch && ch !== ' ') SFX.play('type');
    }
  }, 24);
}
export function hideComic() {
  stopComicTimer();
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

/* ---------- hộp hội thoại RPG có chân dung nhân vật & chọn kịch bản ---------- */
let dlgOpen = false, dlgScript = [], dlgIdx = 0, dlgFull = '', dlgPos = 0, dlgTimer = 0, dlgDone = null;
let dlgChoices = [], dlgGaveReward = false;
const PORT_BG = {
  chairman: '#3c2e4d',
  deptHead: '#27425c',
  hrm: '#5c2c40',
  lead: '#234c49',
  guy: '#2d3f5e',
  glasses: '#4f3a2e',
  haku: '#58c9ec',
  npc_bat_trang: '#284a6e',
  npc_troll: '#5e4326',
  npc_livestock_seller: '#6b4728',
  player: '#3a3052',
};
let hakuPortImg = null;
function getHakuPortrait() {
  if (hakuPortImg) return hakuPortImg.complete && hakuPortImg.naturalWidth > 0 ? hakuPortImg : null;
  if (typeof HOUSES === 'undefined' || !HOUSES.npc_haku_portrait) return null;
  const im = new Image();
  im.onload = () => { if (dlgOpen && (dlgScript[dlgIdx]?.sprite === 'haku' || dlgScript[dlgIdx]?.sprite === 'npc_haku')) drawDlgPortrait(dlgScript[dlgIdx].sprite); };
  im.src = HOUSES.npc_haku_portrait;
  hakuPortImg = im;
  return im.complete && im.naturalWidth > 0 ? im : null;
}
let playerPortImg = null;
function getPlayerPortrait() {
  if (playerPortImg) return playerPortImg.complete && playerPortImg.naturalWidth > 0 ? playerPortImg : null;
  if (typeof HOUSES === 'undefined' || !HOUSES.office_player_avt) return null;
  const im = new Image();
  im.onload = () => { if (dlgOpen && (dlgScript[dlgIdx]?.sprite === 'player' || dlgScript[dlgIdx]?.sprite === 'office_player')) drawDlgPortrait(dlgScript[dlgIdx].sprite); };
  im.src = HOUSES.office_player_avt;
  playerPortImg = im;
  return im.complete && im.naturalWidth > 0 ? im : null;
}
const npcAvatarImgs = {};
// NPC chibi có chân dung riêng; nhân vật chính, Haku và các vị ở thị trấn linh hồn giữ ảnh cũ
function getNpcAvatar(kind) {
  if (!kind || /^(player|office_player|haku|npc_haku|sa_|beer_|yubaba)/.test(kind) || typeof NPC_AVATARS === 'undefined') return null;
  const url = NPC_AVATARS['avt_' + castNameOf(kind)];
  if (!url) return null;
  let im = npcAvatarImgs[kind];
  if (!im) {
    im = npcAvatarImgs[kind] = new Image();
    im.onload = () => { if (dlgOpen && dlgScript[dlgIdx]?.sprite === kind) drawDlgPortrait(kind); };
    im.src = url;
  }
  return im;
}
function drawDlgPortrait(spriteKind) {
  const cvs = $('dlgPortrait'), wrap = $('dlgPortWrap');
  if (!cvs) return;
  cvs.style.display = 'block';
  if (wrap) wrap.style.background = '#1b2440';
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 48, 48);
  if (spriteKind === 'haku' || spriteKind === 'npc_haku') {
    const hp = getHakuPortrait();
    if (hp) {
      ctx.drawImage(hp, 0, 0, hp.naturalWidth, hp.naturalHeight, 0, 0, 48, 48);
      return;
    }
  }
  if (spriteKind === 'player' || spriteKind === 'office_player') {
    const pp = getPlayerPortrait();
    if (pp) {
      const nw = pp.naturalWidth, nh = pp.naturalHeight;
      const side = Math.min(nw, nh);
      const sx = Math.round((nw - side) / 2);
      const sy = Math.round((nh - side) / 2);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(pp, sx, sy, side, side, 0, 0, 48, 48);
      return;
    }
  }
  const avatar = getNpcAvatar(spriteKind);
  if (avatar) {
    if (avatar.complete && avatar.naturalWidth > 0) ctx.drawImage(avatar, 0, 0, 48, 48);
    return;
  }
  ctx.fillStyle = PORT_BG[spriteKind] || '#223052';
  ctx.fillRect(0, 0, 48, 48);
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  ctx.fillRect(0, 0, 48, 12);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.fillRect(0, 38, 48, 10);
  if (typeof HOUSES !== 'undefined' && HOUSES[spriteKind] && (spriteKind.startsWith('npc_') || spriteKind.startsWith('sa_') || spriteKind.startsWith('beer_') || spriteKind === 'yubaba_full')) {
    const key = spriteKind;
    if (!window.__npcPortCache) window.__npcPortCache = {};
    let im = window.__npcPortCache[key];
    if (!im) {
      im = new Image();
      im.onload = () => { if (dlgOpen && dlgScript[dlgIdx]?.sprite === key) drawDlgPortrait(key); };
      im.src = HOUSES[key];
      window.__npcPortCache[key] = im;
    }
    if (im.complete && im.naturalWidth > 0) {
      const nw = im.naturalWidth, nh = im.naturalHeight;
      const sc = Math.min(44 / nw, 44 / nh);
      const dw = Math.round(nw * sc), dh = Math.round(nh * sc);
      ctx.drawImage(im, 0, 0, nw, nh, Math.round((48 - dw) / 2), Math.round(46 - dh), dw, dh);
      return;
    }
  }
  const spr = spriteKind === 'player' || spriteKind === 'office_player' ? hero('down', 0, G.outfit) : guestSprite(spriteKind);
  if (spr.width === 60) { ctx.drawImage(spr, 0, 0, 60, 54, 2, 8, 44, 40); return; }
  if (spr.width === 32) { ctx.drawImage(spr, 0, 2, 32, 26, 2, 6, 44, 36); return; }
  const sw = Math.min(spr.width, 20), sx = Math.max(0, Math.round((spr.width - sw) / 2));
  ctx.drawImage(spr, sx, 0, sw, 24, 2, 4, 44, 52);
}
function stopDlgTimer() { if (dlgTimer) { clearInterval(dlgTimer); dlgTimer = 0; } }
function hideDlgChoices() {
  dlgChoices = [];
  const box = $('dlgChoices');
  if (box) { box.classList.remove('on'); box.textContent = ''; }
}
function grantDlgReward(rw) {
  if (!rw) return false;
  const parts = [];
  if (rw.giftKey) {
    if (Economy.claimGift(rw.giftKey)) {
      if (rw.item && ITEMS[rw.item]) {
        Economy.addItem(rw.item, rw.qty || 1);
        parts.push(`Nhận ${ITEMS[rw.item].name}`);
      }
      if (rw.coins) {
        Economy.earn(rw.coins);
        parts.push(`+${rw.coins} Xu`);
      }
      if (parts.length) {
        dlgGaveReward = true;
        say(rw.msg || `Quà thưởng: ${parts.join(' & ')}!`, 3800);
      }
      return true;
    }
    if (rw.coinsRepeat) {
      Economy.earn(rw.coinsRepeat);
      dlgGaveReward = true;
      say(rw.repeatMsg || `Đã nhận quà đặc biệt trước đó (+${rw.coinsRepeat} Xu)!`, 2800);
      return true;
    }
    return false;
  }
  if (rw.item && ITEMS[rw.item]) {
    Economy.addItem(rw.item, rw.qty || 1);
    parts.push(`Nhận ${ITEMS[rw.item].name}`);
  }
  if (rw.coins) {
    Economy.earn(rw.coins);
    parts.push(`+${rw.coins} Xu`);
  }
  if (parts.length) {
    dlgGaveReward = true;
    say(rw.msg || parts.join(' & ') + '!', 3200);
    return true;
  }
  return false;
}
function pickDlgChoice(idx) {
  if (!dlgOpen || !dlgChoices.length || idx < 0 || idx >= dlgChoices.length) return;
  SFX.play('click');
  const ch = dlgChoices[idx];
  hideDlgChoices();
  if (ch.onPick) ch.onPick();
  if (ch.reward) grantDlgReward(ch.reward);
  const tail = dlgScript.slice(dlgIdx + 1);
  const branch = Array.isArray(ch.reply) ? ch.reply : [];
  dlgScript = [...branch, ...tail];
  dlgIdx = 0;
  if (!dlgScript.length) closeDialogue(true);
  else showDlgTurn();
}
function renderDlgChoices(choices) {
  const box = $('dlgChoices'); if (!box) return;
  box.textContent = '';
  dlgChoices = choices;
  choices.forEach((ch, i) => {
    const btn = el('button', 'dlgChoice');
    btn.type = 'button';
    const tag = ch.reward?.giftKey && Economy.hasGift(ch.reward.giftKey) ? ' (đã nhận quà)' : '';
    btn.append(el('span', 'dcNum', String(i + 1)), ch.label + tag);
    btn.addEventListener('click', e => { e.stopPropagation(); pickDlgChoice(i); });
    box.appendChild(btn);
  });
  box.classList.add('on');
}
function finishDlgLine() {
  const turn = dlgScript[dlgIdx];
  $('dlgText').textContent = dlgFull;
  stopDlgTimer();
  if (turn && Array.isArray(turn.choices) && turn.choices.length) {
    $('dlgNext').classList.remove('on');
    renderDlgChoices(turn.choices);
  } else {
    $('dlgNext').classList.add('on');
  }
}
function showDlgTurn() {
  const turn = dlgScript[dlgIdx];
  if (!turn) return closeDialogue(true);
  stopDlgTimer();
  hideDlgChoices();
  $('dlgName').textContent = (turn.speaker || 'NPC') + ':';
  $('dlgStep').textContent = `${dlgIdx + 1}/${dlgScript.length}`;
  drawDlgPortrait(turn.sprite || 'player');
  dlgFull = turn.text || '';
  dlgPos = 0;
  $('dlgText').textContent = '';
  $('dlgNext').classList.remove('on');
  if (!dlgFull.length) return finishDlgLine();
  SFX.unlock();
  SFX.play('type');
  let tick = 0;
  dlgTimer = setInterval(() => {
    dlgPos += 1;
    tick++;
    if (dlgPos >= dlgFull.length) {
      finishDlgLine();
      return;
    }
    const ch = dlgFull[dlgPos - 1];
    $('dlgText').textContent = dlgFull.slice(0, dlgPos);
    if (tick % 3 === 1 && ch && ch !== ' ') SFX.play('type');
  }, 24);
}
function advanceDialogue() {
  if (!dlgOpen) return;
  if (dlgPos < dlgFull.length) {
    dlgPos = dlgFull.length;
    finishDlgLine();
    return;
  }
  if (dlgChoices.length) return;
  SFX.play('click');
  dlgIdx++;
  if (dlgIdx >= dlgScript.length) closeDialogue(true);
  else showDlgTurn();
}
export function openDialogue(script, onDone) {
  if (!Array.isArray(script) || !script.length) return;
  SFX.unlock();
  SFX.play('click');
  dlgOpen = true; dlgScript = [...script]; dlgIdx = 0; dlgDone = onDone || null; dlgGaveReward = false;
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 };
  $('dlg').classList.add('on');
  showDlgTurn();
}
export function closeDialogue(finished = false) {
  if (!dlgOpen) return;
  stopDlgTimer();
  hideDlgChoices();
  dlgOpen = false;
  G.modal = false;
  $('dlg').classList.remove('on');
  const cb = dlgDone, gave = dlgGaveReward;
  dlgDone = null; dlgGaveReward = false;
  if (finished && cb) cb(gave);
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
  const player = hero('down', 0, G.outfit);
  const pw = player._s ? Math.round(player.width * player._s) : player.width;
  const ph = player._s ? Math.round(player.height * player._s) : player.height;
  g.drawImage(player, 89, 45 + bob, pw, ph);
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
  SFX.play('train');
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


let crownOpen = false;
export function openCrownModal(title, caption) {
  const m = $('crownModal'); if (!m) return;
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 }; crownOpen = true;
  if ($('crownTitle') && title) $('crownTitle').textContent = title;
  if ($('crownCap') && caption) $('crownCap').textContent = caption;
  m.classList.add('on');
}
export function closeCrownModal() {
  if (!crownOpen) return;
  crownOpen = false; G.modal = false;
  if ($('crownModal')) $('crownModal').classList.remove('on');
}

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

/* ---------- màn hình ngồi ghế làm việc trước máy tính (có view cửa sổ & cây để bàn) ---------- */
let deskOpen = false, deskRaf = 0, deskMode = 'code', deskOpts = null, deskBusy = 0, deskOnClose = null, saleTopicIdx = 0;
const countWords = s => (s || '').trim().split(/\s+/).filter(Boolean).length;
const getSalePrompt = () => {
  const list = Array.isArray(deskOpts?.salePrompts) && deskOpts.salePrompts.length
    ? deskOpts.salePrompts
    : ['Ticket từ Lead: Viết 10 từ SEO giới thiệu Trại Chẻo cuối tuần.'];
  return list[saleTopicIdx % list.length];
};
function updateSaleProgress() {
  const inp = $('deskSaleInput'), fill = $('deskSaleFill'), cnt = $('deskSaleCount');
  const words = countWords(inp?.value || '');
  const pct = Math.min(100, Math.round((words / 10) * 100));
  const done = words >= 10;
  if (fill) { fill.style.width = `${pct}%`; fill.classList.toggle('done', done); }
  if (cnt) { cnt.textContent = `${words}/10 từ`; cnt.classList.toggle('done', done); }
  return words;
}
function syncSaleOverlay() {
  const ov = $('deskSaleOverlay'), topic = $('deskSaleTopic');
  const show = deskOpen && deskMode === 'sale' && deskBusy <= 0;
  if (ov) ov.classList.toggle('on', show);
  if (topic) topic.textContent = getSalePrompt();
  return updateSaleProgress();
}
function syncDeskUI() {
  const pill = $('deskStatusPill'), btn = $('deskWorkBtn'), msg = $('deskMsg');
  const st = deskOpts?.getState ? deskOpts.getState() : { checkedIn: false, worked: false, saleDone: false, checkedOut: false, inTime: '' };
  const words = syncSaleOverlay();
  if (pill) {
    pill.classList.remove('in', 'warn');
    if (st.checkedOut) { pill.textContent = `Đã tan ca (${st.outTime || '--:--'})`; pill.classList.add('in'); }
    else if (st.worked && st.saleDone) { pill.textContent = 'Xong KPI & ticket hôm nay'; pill.classList.add('in'); }
    else if (st.worked) { pill.textContent = 'Đã xong việc hôm nay'; pill.classList.add('in'); }
    else if (st.checkedIn) { pill.textContent = `Đã vào ca ${st.inTime || ''}`; pill.classList.add('in'); }
    else { pill.textContent = 'Chưa chấm công'; pill.classList.add('warn'); }
  }
  if (btn) {
    if (deskBusy > 0) { btn.textContent = 'Đang xử lý...'; btn.disabled = true; }
    else if (deskMode === 'sale') {
      if (!st.checkedIn) { btn.textContent = 'Chưa chấm công'; btn.disabled = false; }
      else if (st.saleDone) { btn.textContent = 'Đã xong ticket'; btn.disabled = true; }
      else if (words < 10) { btn.textContent = `Đóng ticket (${words}/10 từ)`; btn.disabled = true; }
      else { btn.textContent = 'Hoàn thành ticket'; btn.disabled = false; }
    }
    else if (!st.checkedIn) { btn.textContent = 'Chưa chấm công'; btn.disabled = false; }
    else if (st.worked) { btn.textContent = 'Đã xong việc'; btn.disabled = true; }
    else { btn.textContent = 'Làm việc (+30 Xu)'; btn.disabled = false; }
  }
  if (msg && deskBusy <= 0 && !msg.dataset.locked) {
    if (!st.checkedIn) msg.textContent = 'Ngắm view thư giãn chút rồi ra máy chấm công cạnh cửa vào ca nhé!';
    else if (deskMode === 'sale') {
      msg.textContent = st.saleDone
        ? 'Bạn đã hoàn thành ticket SEO hôm nay do Lead giao rồi!'
        : 'Ticket do Lead giao: gõ đủ 10 từ tiếng Việt ngay trên màn máy tính để xong ticket hôm nay.';
    }
    else if (st.worked) msg.textContent = 'Xong việc hôm nay rồi! Đổi tab Ticket SEO để hoàn thành ticket do Lead giao hoặc ra chấm công tan ca.';
    else msg.textContent = 'Đang ngồi tại bàn làm việc — bấm "Làm việc (+30 Xu)" hoặc chuyển tab "Ticket SEO"!';
  }
}

function drawDeskScene(ctx, t) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const sky = track_(SKYK, G.h).map(Math.round);
  const lum = (sky[0] + sky[1] + sky[2]) / 765;
  const night = Math.max(0, Math.min(1, (0.68 - lum) * 2.2));
  const dusk = Math.max(0, Math.min(1, 1 - Math.abs(G.h - 17.8) / 2.2));

  // 1) Tường văn phòng hai bên cửa sổ
  R(ctx, '#2b3444', 0, 0, W, 118);
  R(ctx, '#384357', 0, 0, 26, 118);
  R(ctx, '#384357', W - 26, 0, 26, 118);
  R(ctx, '#47556e', 24, 0, 4, 118);
  R(ctx, '#47556e', W - 28, 0, 4, 118);

  // 2) Cửa sổ toàn cảnh nhìn ra bầu trời & thành phố đằng sau
  const wx = 28, wy = 8, ww = W - 56, wh = 104;
  ctx.fillStyle = `rgb(${sky})`;
  ctx.fillRect(wx, wy, ww, wh);
  if (dusk > 0.15) {
    const gr = ctx.createLinearGradient(0, wy + 24, 0, wy + wh);
    gr.addColorStop(0, `rgba(255,148,88,0)`);
    gr.addColorStop(1, `rgba(255,136,84,${(dusk * 0.55).toFixed(2)})`);
    ctx.fillStyle = gr; ctx.fillRect(wx, wy, ww, wh);
  }
  if (night > 0.25) {
    for (let i = 0; i < 42; i++) {
      const sx = wx + 6 + (i * 61 + 17) % (ww - 12);
      const sy = wy + 6 + (i * 29 + 9) % 52;
      const tw = 0.4 + 0.6 * Math.sin(t * 2.5 + i * 1.7);
      ctx.fillStyle = `rgba(255,250,224,${(night * tw).toFixed(2)})`;
      ctx.fillRect(sx, sy, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1);
    }
    const mx = wx + 216, my = wy + 22;
    R(ctx, '#eef4ff', mx - 5, my - 5, 10, 10);
    ctx.fillStyle = `rgb(${sky})`; ctx.fillRect(mx - 1, my - 5, 6, 7);
  } else {
    const sx = wx + 214, sy = wy + 20 + Math.round(dusk * 18);
    R(ctx, '#ffd45e', sx - 6, sy - 6, 12, 12);
    R(ctx, '#fff3b8', sx - 4, sy - 4, 8, 8);
    // mây trôi nhẹ
    ctx.fillStyle = dusk > 0.3 ? 'rgba(255,220,196,.78)' : 'rgba(255,255,255,.82)';
    for (let i = 0; i < 4; i++) {
      const cx = wx + ((i * 78 + t * (4 + i)) % (ww + 40)) - 20;
      const cy = wy + 18 + (i % 2) * 14;
      ctx.fillRect(Math.round(cx), cy, 26, 6);
      ctx.fillRect(Math.round(cx + 5), cy - 4, 15, 4);
    }
  }
  // dãy cao ốc thành phố xa phía sau
  for (let i = 0; i < 16; i++) {
    const bx = wx + i * 17;
    const bh = 28 + ((i * 37) % 44);
    const by = wy + wh - bh;
    R(ctx, i % 2 ? '#4d6078' : '#3d4f66', bx, by, 16, bh);
    R(ctx, '#687e99', bx, by, 2, bh);
    if (i % 3 === 0) {
      R(ctx, '#3a4a5e', bx + 7, by - 8, 1, 8);
      if (Math.sin(t * 3 + i) > 0) R(ctx, '#ff6470', bx + 7, by - 9, 1, 1);
    }
    for (let py = by + 5; py < wy + wh - 6; py += 6) {
      for (let px = bx + 3; px < bx + 13; px += 4) {
        const lit = ((px * 7 + py * 3 + i) % 5) === 0 || (night > 0.35 && ((px + py * 2) % 3) === 0);
        if (lit) R(ctx, night > 0.3 ? '#ffe896' : '#cfe9ff', px, py, 2, 3);
      }
    }
  }
  // hàng cây xanh sát mép dưới cửa sổ
  for (let i = 0; i < 18; i++) {
    const tx = wx + i * 16 + 2;
    const tr = 8 + (i % 3) * 2;
    E_(ctx, tx, wy + wh - 2, tr, 9, i % 2 ? '#2f6e52' : '#3d8562');
    E_(ctx, tx - 2, wy + wh - 4, tr - 3, 5, '#52a376');
  }
  // phản chiếu kính nhẹ & khung chia ô cửa sổ
  ctx.fillStyle = 'rgba(255,255,255,.06)';
  ctx.beginPath(); ctx.moveTo(wx + 24, wy); ctx.lineTo(wx + 56, wy); ctx.lineTo(wx + 12, wy + wh); ctx.lineTo(wx - 20, wy + wh); ctx.fill();
  ctx.beginPath(); ctx.moveTo(wx + 188, wy); ctx.lineTo(wx + 208, wy); ctx.lineTo(wx + 164, wy + wh); ctx.lineTo(wx + 144, wy + wh); ctx.fill();
  // rèm cuốn kéo lên gọn phía trên
  R(ctx, '#e8e2d4', wx, wy, ww, 8);
  R(ctx, '#c9c0ad', wx, wy + 7, ww, 2);
  // thanh khung cửa sổ
  R(ctx, '#1e2530', wx, wy, ww, 3);
  R(ctx, '#1e2530', wx + 86, wy, 4, wh);
  R(ctx, '#1e2530', wx + ww - 90, wy, 4, wh);
  R(ctx, '#262f3d', wx - 4, wy + wh - 2, ww + 8, 6);
  R(ctx, '#4b586e', wx - 4, wy + wh - 2, ww + 8, 2);

  // 3) Mặt bàn gỗ ấm áp phía trước
  R(ctx, '#6e492e', 0, 114, W, 66);
  R(ctx, '#996a43', 0, 114, W, 54);
  for (let y = 122; y < 168; y += 9) R(ctx, '#875a36', 0, y, W, 1);
  R(ctx, '#b38155', 0, 114, W, 3);
  R(ctx, '#4d301c', 0, 168, W, 12);

  // 4) Thảm lót bàn (desk mat) màu xanh xám
  R(ctx, '#273142', 74, 134, 174, 34);
  R(ctx, '#313d52', 76, 136, 170, 30);

  // 5) Đèn bàn bên trái tỏa ánh vàng ấm
  const lampOn = 0.25 + night * 0.45;
  const lgr = ctx.createRadialGradient(46, 86, 2, 54, 118, 62);
  lgr.addColorStop(0, `rgba(255,224,130,${lampOn.toFixed(2)})`);
  lgr.addColorStop(1, 'rgba(255,224,130,0)');
  ctx.fillStyle = lgr; ctx.fillRect(0, 44, 118, 120);
  R(ctx, '#2d333d', 16, 130, 22, 4);
  R(ctx, '#4a5263', 24, 92, 3, 39);
  R(ctx, '#4a5263', 24, 88, 18, 3);
  R(ctx, '#d49a38', 33, 81, 20, 9);
  R(ctx, '#f0be59', 35, 80, 16, 7);
  R(ctx, '#fff3b8', 36, 89, 14, 2);

  // 6) Chậu cây để bàn trái (trầu bà / monstera lá đung đưa nhẹ)
  const sway = Math.sin(t * 1.9) * 1.1;
  R(ctx, '#dbd4c5', 48, 108, 22, 22);
  R(ctx, '#efeae0', 48, 108, 14, 21);
  R(ctx, '#c2b9a7', 47, 106, 24, 3);
  R(ctx, '#4f3524', 50, 108, 18, 2);
  E_(ctx, 48 + sway, 98, 9, 6, '#2d6e47');
  E_(ctx, 67 + sway * 0.7, 96, 8, 6, '#367d53');
  E_(ctx, 59 + sway, 85, 10, 8, '#469e68');
  E_(ctx, 55 + sway, 82, 5, 4, '#6ec28e');
  R(ctx, '#336143', 58, 92, 2, 16);
  // giấy note nhỏ dán cạnh trái bàn
  R(ctx, '#ffe58a', 14, 140, 18, 14); R(ctx, '#c9a638', 16, 144, 12, 1); R(ctx, '#c9a638', 16, 147, 9, 1);
  R(ctx, '#ffc2d4', 28, 146, 16, 14); R(ctx, '#b86c82', 30, 150, 11, 1); R(ctx, '#b86c82', 30, 153, 8, 1);

  // 7) Cây sen đá / xương rồng nhỏ + cốc cà phê bốc khói + lịch bàn bên phải
  // chậu xương rồng đất nung
  R(ctx, '#9e5339', 252, 112, 18, 18);
  R(ctx, '#c26c4e', 252, 112, 12, 17);
  R(ctx, '#a6583d', 250, 110, 22, 3);
  R(ctx, '#4a3122', 253, 112, 16, 2);
  R(ctx, '#3d8052', 257, 95, 8, 17);
  R(ctx, '#56a86e', 258, 96, 4, 16);
  R(ctx, '#3d8052', 253, 101, 4, 6);
  R(ctx, '#56a86e', 265, 99, 4, 6);
  R(ctx, '#ff7ca8', 259, 92, 4, 3); // hoa hồng nhỏ trên đầu xương rồng
  // cốc cà phê nóng
  R(ctx, '#e8e4da', 278, 122, 14, 14);
  R(ctx, '#ffffff', 278, 122, 9, 13);
  R(ctx, '#c4bfb3', 292, 125, 4, 8);
  R(ctx, '#d43b4b', 282, 127, 4, 4); // trái tim nhỏ trên cốc
  R(ctx, '#6b4228', 280, 122, 10, 2);
  for (let i = 0; i < 3; i++) {
    const sy = 119 - ((t * 10 + i * 6) % 16);
    const sx = 281 + i * 4 + Math.sin(t * 3 + i) * 1.4;
    ctx.fillStyle = `rgba(255,255,255,${(0.7 * (1 - (119 - sy) / 16)).toFixed(2)})`;
    ctx.fillRect(Math.round(sx), Math.round(sy), 2, 3);
  }
  // lịch bàn nhỏ gỗ bên phải
  R(ctx, '#593b25', 258, 142, 34, 22);
  R(ctx, '#f7f4ed', 260, 144, 30, 18);
  R(ctx, '#d64550', 260, 144, 30, 5);
  const dtTxt = pixText(dateLabel(), '#2d2320', 7, true);
  ctx.drawImage(dtTxt, Math.round(275 - dtTxt.width / 2), 151);

  // Vật phẩm đặc biệt đã nhận từ HRM / Chủ tịch hiển thị ngay trên bàn làm việc!
  if (Economy.hasGift('hrm_hand_wash')) {
    // Tuýp sữa rửa tay Dang Dang xanh sữa
    R(ctx, '#335875', 238, 108, 10, 16);
    R(ctx, '#9dd6f5', 239, 109, 8, 14);
    R(ctx, '#6b3e26', 241, 113, 4, 3);
    R(ctx, '#ffe0c8', 241, 115, 4, 2);
    R(ctx, '#f5f8fc', 240, 124, 6, 4);
  }
  if (Economy.hasGift('chairman_3ce_kuromi')) {
    // Thỏi son 3CE Kuromi Olive Hàn Quốc hồng tím
    R(ctx, '#472a3a', 296, 116, 8, 18);
    R(ctx, '#e0a2b8', 297, 117, 6, 6);
    R(ctx, '#c97896', 297, 123, 6, 10);
    R(ctx, '#1f1722', 297, 127, 6, 5);
    R(ctx, '#ff7eb0', 299, 128, 2, 1);
    R(ctx, '#fff5f9', 298, 129, 4, 2);
  }

  // 8) Màn hình máy tính trung tâm
  const mx = 84, my = 32, mw = 152, mh = 90;
  // quầng sáng dịu quanh màn hình
  const sgr = ctx.createRadialGradient(mx + mw / 2, my + mh / 2, 24, mx + mw / 2, my + mh / 2, 92);
  sgr.addColorStop(0, night > 0.3 ? 'rgba(110,175,255,.22)' : 'rgba(140,200,255,.08)');
  sgr.addColorStop(1, 'rgba(110,175,255,0)');
  ctx.fillStyle = sgr; ctx.fillRect(mx - 20, my - 16, mw + 40, mh + 34);
  // chân đế màn hình
  R(ctx, '#262d38', 152, my + mh, 16, 13);
  R(ctx, '#1c222b', 132, my + mh + 12, 56, 5);
  R(ctx, '#384152', 134, my + mh + 12, 52, 2);
  // viền màn hình
  R(ctx, '#1a1f28', mx - 3, my - 3, mw + 6, mh + 6);
  R(ctx, '#2a3240', mx - 1, my - 1, mw + 2, mh + 2);
  // nền desktop
  R(ctx, '#141a26', mx, my, mw, mh);
  // thanh taskbar trên cùng
  const st = deskOpts?.getState ? deskOpts.getState() : { checkedIn: false, worked: false };
  R(ctx, '#222b3d', mx, my, mw, 9);
  R(ctx, st.checkedIn ? '#5ce6a0' : '#ff8c66', mx + 4, my + 3, 4, 4);
  const hh = Math.floor(G.h), mm = Math.floor((G.h - hh) * 60 / 10) * 10;
  const clk = pixText(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, '#e8eefc', 6, true);
  ctx.drawImage(clk, mx + mw - clk.width - 4, my + 1);
  const tabLabel = deskMode === 'code' ? 'VS Code — trai-cheo' : deskMode === 'kpi' ? 'Bảng KPI & Chấm công' : deskMode === 'sale' ? 'Ticket SEO — Lead giao (10 từ)' : 'Lofi Radio 24/7';
  const tl = pixText(tabLabel, '#c7d6f5', 6, false);
  ctx.drawImage(tl, mx + 12, my + 1);

  if (deskBusy > 0) {
    // Thanh tiến độ làm việc trực tiếp trên màn hình máy tính
    const p = Math.min(1, 1 - deskBusy / 1.25);
    R(ctx, '#1b2436', mx + 22, my + 30, mw - 44, 34);
    R(ctx, '#4da3e8', mx + 22, my + 30, mw - 44, 2);
    const t1 = pixText('Đang xử lý task...', '#ffe58a', 7, true);
    ctx.drawImage(t1, Math.round(mx + (mw - t1.width) / 2), my + 36);
    R(ctx, '#0f1420', mx + 30, my + 50, mw - 60, 7);
    R(ctx, '#5ce6a0', mx + 31, my + 51, Math.round((mw - 62) * p), 5);
  } else if (deskMode === 'code') {
    // Sidebar file
    R(ctx, '#1a2232', mx, my + 9, 28, mh - 9);
    for (let i = 0; i < 6; i++) R(ctx, i === 2 ? '#4da3e8' : '#4a5875', mx + 4, my + 15 + i * 8, 18 - (i % 3) * 3, 2);
    // Dòng code cuộn & con trỏ nhấp nháy
    const colors = ['#7dc4ff', '#f5a87a', '#8fe6a8', '#e8a8f0', '#ffe58a'];
    const scroll = Math.floor(t * 2) % 6;
    for (let r = 0; r < 10; r++) {
      const ly = my + 14 + r * 6;
      const ind = ((r + scroll) % 3) * 6;
      const len1 = 14 + ((r * 13 + scroll * 7) % 24);
      const len2 = 10 + ((r * 19) % 28);
      R(ctx, '#3e4a63', mx + 32, ly, 4, 2);
      R(ctx, colors[(r + scroll) % colors.length], mx + 40 + ind, ly, len1, 2);
      if (mx + 44 + ind + len1 + len2 < mx + mw - 6) {
        R(ctx, '#c7d2e8', mx + 43 + ind + len1, ly, len2, 2);
      }
    }
    if (Math.floor(t * 2.5) % 2) R(ctx, '#ffe58a', mx + 76, my + 68, 2, 5);
    // Terminal nhỏ ở đáy
    R(ctx, '#0f141f', mx + 28, my + mh - 14, mw - 28, 14);
    R(ctx, '#5ce6a0', mx + 32, my + mh - 9, 36, 2);
    R(ctx, '#8aa0c4', mx + 72, my + mh - 9, 44, 2);
  } else if (deskMode === 'kpi') {
    // Biểu đồ KPI tăng dần
    R(ctx, '#1b2436', mx + 8, my + 16, mw - 16, 48);
    const vals = [14, 22, 18, 28, 34, 30, 38];
    vals.forEach((v, i) => {
      const h = Math.round(v * (0.88 + 0.12 * Math.sin(t * 2 + i)));
      const col = i === vals.length - 1 ? '#5ce6a0' : i >= 4 ? '#4da3e8' : '#7b8eb8';
      R(ctx, col, mx + 18 + i * 17, my + 58 - h, 11, h);
    });
    const stText = !st.checkedIn ? 'Chưa chấm công!' : st.worked ? 'KPI: 100% — Hoàn thành' : 'KPI: 65% — Đang làm...';
    const kt = pixText(stText, !st.checkedIn ? '#ff9980' : '#ffe58a', 7, true);
    ctx.drawImage(kt, Math.round(mx + (mw - kt.width) / 2), my + 70);
  } else if (deskMode === 'sale') {
    // Overlay HTML #deskSaleOverlay phủ trực tiếp trên vùng màn hình để gõ tiếng Việt mượt
  } else {
    // Màn Chill Lofi với bé Chẻo nhỏ nhún nhảy theo nhịp nhạc
    const sky2 = ctx.createLinearGradient(0, my + 9, 0, my + mh);
    sky2.addColorStop(0, '#2a1f4a'); sky2.addColorStop(1, '#5c3163');
    ctx.fillStyle = sky2; ctx.fillRect(mx, my + 9, mw, mh - 9);
    const dog = dogSprite('sit', 'right', 0, 1, true, Math.sin(t * 4) > 0, 0);
    const dy = Math.round(Math.sin(t * 5) * 1.2);
    ctx.drawImage(dog.c, mx + 18, my + 68 - Math.round(dog.c.height * 0.72) + dy, Math.round(dog.c.width * 0.72), Math.round(dog.c.height * 0.72));
    // sóng nhạc equalizer
    for (let i = 0; i < 12; i++) {
      const eh = 5 + Math.round(Math.abs(Math.sin(t * 4.5 + i * 0.65)) * 22);
      R(ctx, i % 2 ? '#ff8fb8' : '#ffd27a', mx + 64 + i * 6, my + 68 - eh, 4, eh);
    }
    const lt = pixText('♪ Chill beats to pet Chẻo ♪', '#fff2d6', 6, false);
    ctx.drawImage(lt, mx + 52, my + 74);
  }

  // 9) Bàn phím cơ & chuột không dây phía trước
  R(ctx, '#1b2029', 96, 142, 112, 22);
  R(ctx, '#2d3545', 98, 144, 108, 18);
  const typing = deskBusy > 0 || (deskMode === 'code' && Math.floor(t * 6) % 2 === 0);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 13; col++) {
      const lit = typing && ((col + row * 5 + Math.floor(t * 14)) % 17 === 0);
      R(ctx, lit ? '#8be8ff' : '#dce3f0', 101 + col * 8, 146 + row * 5, 6, 3);
    }
  }
  R(ctx, '#cfd6e3', 124, 159, 44, 2); // thanh Space
  // Chuột không dây
  R(ctx, '#1b2029', 222, 146, 16, 18);
  R(ctx, '#dce3f0', 224, 148, 12, 14);
  R(ctx, '#8aa0c4', 229, 149, 2, 5);
}

export function openDeskView(opts = {}) {
  if (deskOpen) return;
  deskOpen = true; deskOpts = opts; deskBusy = 0; deskOnClose = opts.onClose || null;
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 };
  if ($('deskMsg')) delete $('deskMsg').dataset.locked;
  syncDeskUI();
  const wrap = $('deskView'), cvs = $('deskCanvas');
  if (!wrap || !cvs) return;
  const ctx = cvs.getContext('2d'); ctx.imageSmoothingEnabled = false;
  wrap.classList.add('on');
  let last = performance.now();
  const loop = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (deskBusy > 0) {
      deskBusy = Math.max(0, deskBusy - dt);
      if (deskBusy === 0 && deskOpts?.onFinishWork) {
        const res = deskOpts.onFinishWork();
        if ($('deskMsg') && res?.msg) {
          $('deskMsg').textContent = res.msg;
          $('deskMsg').dataset.locked = '1';
        }
        syncDeskUI();
      }
    }
    drawDeskScene(ctx, now / 1000);
    deskRaf = requestAnimationFrame(loop);
  };
  cancelAnimationFrame(deskRaf);
  deskRaf = requestAnimationFrame(loop);
}

export function closeDeskView() {
  if (!deskOpen) return;
  deskOpen = false; deskBusy = 0;
  cancelAnimationFrame(deskRaf);
  G.modal = false;
  if ($('deskSaleOverlay')) $('deskSaleOverlay').classList.remove('on');
  if (document.activeElement?.id === 'deskSaleInput') document.activeElement.blur();
  if ($('deskView')) $('deskView').classList.remove('on');
  const cb = deskOnClose; deskOnClose = null; deskOpts = null;
  if (cb) cb();
}

const setMenuMode = mode => {
  const box = $('menu')?.querySelector('.box'), list = $('menuList');
  if (box) box.classList.toggle('wide', !!mode);
  if (list) {
    list.classList.toggle('shopGrid', mode === true || mode === 'shop');
    list.classList.toggle('seedGrid', mode === 'seed');
  }
};

// Vẽ preview pixel art của từng model Chẻo lên canvas thẻ cửa hàng
const dogPreviewCanvas = t => {
  const cvs = document.createElement('canvas');
  cvs.width = 48; cvs.height = 48;
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const pose = t.model === 12 ? 'sleep' : 'sit';
  const s = dogSprite(pose, 'right', 0, 1, t.hat, false, t.model);
  const k = Math.max(1, Math.min(2, Math.floor(Math.min(44 / s.c.width, 44 / s.c.height))));
  const dw = Math.round(s.c.width * k), dh = Math.round(s.c.height * k);
  ctx.fillStyle = 'rgba(40,60,90,.18)';
  ctx.fillRect(10, 40, 28, 4);
  ctx.drawImage(s.c, Math.round((48 - dw) / 2), 42 - dh, dw, dh);
  return cvs;
};

/* ---------- menu chọn hạt giống dạng 2 cột ô vuông ---------- */
const fmtGrowSec = ms => {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60), r = s % 60;
  return r ? `${m}p${r}s` : `${m}p`;
};
export function openSeedMenu(seeds, onPick, title = 'Chọn hạt giống') {
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 }; menuOpen = true;
  setMenuMode('seed');
  $('menuTitle').textContent = title;
  if ($('menuCoins')) $('menuCoins').style.display = 'none';
  const list = $('menuList'); list.textContent = '';
  const sellPrice = ITEMS.flower ? ITEMS.flower.sell : 15;
  const growTxt = fmtGrowSec(GROW[1]);
  for (const s of seeds) {
    const card = el('div', 'seedCard');
    const sq = el('div', 'seedSq');
    const cvs = document.createElement('canvas');
    cvs.width = 24; cvs.height = 28;
    const ctx = cvs.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(plantCanvas(s.kind, 2), 0, 0);
    sq.append(cvs);

    const info = el('div', 'seedInfo');
    const meta = el('div', 'seedMeta');
    meta.append(
      el('span', 'seedPrice', `Bán +${sellPrice} Xu`),
      el('span', 'seedTime', `Nở ${growTxt}`)
    );
    const btn = el('button', 'btn', 'Trồng');
    btn.type = 'button';
    btn.onclick = e => { e.stopPropagation(); closeMenu(); onPick(s); };
    card.onclick = () => { closeMenu(); onPick(s); };
    info.append(el('b', '', s.name), el('div', 'sd', s.desc), meta, btn);
    card.append(sq, info);
    list.appendChild(card);
  }
  $('menu').classList.add('on');
}

/* ---------- menu chung & cửa hàng mua/bán ---------- */
let menuOpen = false;
const resolveMenuIcon = it => {
  if (typeof UI_ICONS === 'undefined') return null;
  if (it.iconKey && UI_ICONS[it.iconKey]) return UI_ICONS[it.iconKey];
  if (it.scene && UI_ICONS['area_' + String(it.scene).toLowerCase()]) return UI_ICONS['area_' + String(it.scene).toLowerCase()];
  const nm = (it.name || '').toLowerCase();
  if (nm.includes('tiệm bánh') || nm.includes('cà phê')) return UI_ICONS.area_cafe;
  if (nm.includes('nhà chẻo')) return UI_ICONS.area_house;
  if (nm.includes('văn phòng')) return UI_ICONS.area_office;
  if (nm.includes('yep') || nm.includes('tết')) return UI_ICONS.area_yep;
  if (nm.includes('trại') || nm.includes('kho')) return UI_ICONS.area_world;
  return null;
};
export function openMenu(items, onPick, title = 'Menu quán cà phê', verb = 'Gọi') {
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 }; menuOpen = true;
  setMenuMode(false);
  $('menuTitle').textContent = title;
  if ($('menuCoins')) $('menuCoins').style.display = 'none';
  const list = $('menuList'); list.textContent = '';
  for (const it of items) {
    const row = el('div', 'mi'), txt = el('div', 'mt');
    txt.append(el('b', '', it.name), el('div', 'md', it.desc));
    const src = resolveMenuIcon(it);
    const left = el('div', 'miLead');
    if (src) {
      const ico = el('div', 'miIco');
      const img = el('img'); img.src = src; img.alt = it.name;
      ico.append(img);
      left.append(ico);
    }
    left.append(txt);
    const b = el('button', 'btn', verb); b.onclick = () => { closeMenu(); onPick(it); };
    row.append(left, b); list.appendChild(row);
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
      const left = el('div', 'miLead');
      const ico = el('div', 'miIco');
      ico.append(makeItemIconEl(id, ''));
      left.append(ico, txt);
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
      row.append(left, act);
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
      const price = t.price ?? DOG_PRICE;
      const pTxt = price.toLocaleString('vi-VN');
      const card = el('div', 'shopCard');
      if (owned > 0) card.append(el('span', 'shopOwned', `Đang có ${owned}`));
      const prev = el('div', 'shopPrev');
      prev.append(dogPreviewCanvas(t));
      const b = el('button', 'btn', Economy.coins < price ? `Cần ${pTxt} Xu` : 'Nhận nuôi');
      b.disabled = Economy.coins < price;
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
        el('div', 'shopPrice', `${pTxt} Xu`),
        b
      );
      list.appendChild(card);
    }
  };
  render();
  $('menu').classList.add('on');
}

// Vẽ icon pixel của gia súc (lấy từ HOUSES['animal_<kind>_f0']) lên thẻ cửa hàng
const animalPreviewCanvas = kind => {
  const cvs = document.createElement('canvas');
  cvs.width = 56; cvs.height = 48;
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(40,60,90,.16)';
  ctx.fillRect(12, 39, 32, 4);
  const key = 'animal_' + kind + '_f0';
  if (typeof HOUSES !== 'undefined' && HOUSES[key]) {
    const im = new Image();
    const draw = () => {
      const k = Math.max(1, Math.min(2, Math.floor(Math.min(48 / im.naturalWidth, 40 / im.naturalHeight)) || 1));
      const dw = Math.round(im.naturalWidth * k), dh = Math.round(im.naturalHeight * k);
      ctx.clearRect(0, 0, 56, 48);
      ctx.fillStyle = 'rgba(40,60,90,.16)';
      ctx.fillRect(12, 39, 32, 4);
      ctx.drawImage(im, Math.round((56 - dw) / 2), 42 - dh, dw, dh);
    };
    im.onload = draw;
    im.src = HOUSES[key];
    if (im.complete && im.naturalWidth > 0) draw();
  }
  return cvs;
};

// Mở cửa hàng mua gia súc dạng thẻ trưng bày giống Cửa hàng nhận nuôi Chẻo
export function openLivestockShop(getTotalCount, onBuy) {
  G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 }; menuOpen = true;
  setMenuMode(true);
  const render = () => {
    syncCoinsUI();
    const capyNow = getTotalCount ? getTotalCount('capy') : 0;
    $('menuTitle').textContent = capyNow >= 5
      ? 'Cửa hàng Gia Súc (Đủ 5 Capi xếp hàng!)'
      : `Cửa hàng Gia Súc (Capi: ${capyNow}/5)`;
    if ($('menuCoins')) $('menuCoins').style.display = 'inline-block';
    const list = $('menuList'); list.textContent = '';
    for (const t of LIVESTOCK_TYPES) {
      const owned = getTotalCount ? getTotalCount(t.kind) : Economy.animalCount(t.kind);
      const pTxt = t.price.toLocaleString('vi-VN');
      const card = el('div', 'shopCard');
      card.append(el('span', 'shopOwned', t.kind === 'capy' ? `Có ${owned}/5` : `Có ${owned}`));
      const prev = el('div', 'shopPrev');
      prev.append(animalPreviewCanvas(t.kind));
      const b = el('button', 'btn', Economy.coins < t.price ? `Cần ${pTxt} Xu` : `Mua ${t.name.split(' ')[0]}`);
      b.disabled = Economy.coins < t.price;
      b.onclick = () => {
        const res = Economy.buyAnimal(t.kind);
        if (!res.ok) { say(res.msg, 2800); return; }
        if (onBuy) onBuy(res);
        render();
      };
      card.append(
        prev,
        el('b', '', t.name),
        el('div', 'sd', t.desc),
        el('div', 'shopPrice', `${pTxt} Xu`),
        b
      );
      list.appendChild(card);
    }
  };
  render();
  $('menu').classList.add('on');
}


/* ---------- Bản đồ khu vực hiện tại & Thế giới ---------- */
const WORLD_AREAS = [
  { key: 'World', name: 'Trại Chẻo', desc: 'Chuồng Chẻo, nhà tầng, quán cà phê, vườn hoa & phố đô thị' },
  { key: 'House', name: 'Nhà Chẻo', desc: 'Nhà 2 tầng ấm cúng, giường ngủ & nơi đặt nội thất' },
  { key: 'Cafe', name: 'Quán cà phê', desc: 'Cà phê nóng, bánh ngọt & các bé Chẻo ngồi chơi' },
  { key: 'Office', name: 'Văn phòng', desc: 'Phòng Chủ tịch, Trưởng phòng, HRM, bàn làm việc & góc YEP' },
  { key: 'Yep', name: 'Tiệc Tết • YEP', desc: 'Lì xì, bốc thăm may mắn, buffet Tết & thi Queen 2026' },
  { key: 'SpiritedTown', name: 'Spirited Away', iconKey: 'area_spirited_town', desc: 'Nhà Tắm Dầu, Phố Chợ Linh Hồn, Ga Tàu Trên Nước & Phòng Lò Hơi' },
];
let mapOpen = false, mapRaf = 0;

const isDrawableImg = img => img && (
  (typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement) ||
  (typeof HTMLImageElement !== 'undefined' && img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0) ||
  (typeof ImageBitmap !== 'undefined' && img instanceof ImageBitmap) ||
  (typeof OffscreenCanvas !== 'undefined' && img instanceof OffscreenCanvas)
);

function drawLocalMap() {
  const cvs = $('mapCanvas'), leg = $('mapLegend');
  const info = UI.getMapInfo ? UI.getMapInfo() : null;
  if (!cvs) return;
  const g = cvs.getContext('2d');
  if (!info || !isDrawableImg(info.bg)) {
    if (cvs.width !== 480 || cvs.height !== 260) { cvs.width = 480; cvs.height = 260; }
    g.clearRect(0, 0, cvs.width, cvs.height);
    g.fillStyle = '#1f2937';
    g.fillRect(0, 0, cvs.width, cvs.height);
    g.fillStyle = '#fef3c7';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold 14px ui-monospace, Menlo, monospace';
    g.fillText('Khu vực này chưa có bản đồ chi tiết', cvs.width / 2, cvs.height / 2);
    return;
  }
  const maxW = 680, maxH = 380;
  const sc = Math.min(maxW / info.w, maxH / info.h);
  const cw = Math.max(160, Math.round(info.w * sc));
  const ch = Math.max(120, Math.round(info.h * sc));
  if (cvs.width !== cw || cvs.height !== ch) { cvs.width = cw; cvs.height = ch; }
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, cw, ch);
  g.drawImage(info.bg, 0, 0, info.w, info.h, 0, 0, cw, ch);
  if (Array.isArray(info.props)) {
    for (const p of info.props) {
      if (!isDrawableImg(p.img)) continue;
      const pw = p.img.naturalWidth || p.img.width;
      const ph = p.img.naturalHeight || p.img.height;
      if (!pw || !ph) continue;
      g.drawImage(p.img, Math.round(p.x * sc), Math.round(p.y * sc), Math.max(1, Math.round(pw * sc)), Math.max(1, Math.round(ph * sc)));
    }
  }
  // Vẽ các điểm quan trọng (pins)
  const pins = info.pins || [];
  const t = performance.now() / 1000;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold 10px ui-monospace, Menlo, monospace';
  pins.forEach((p, idx) => {
    const px = Math.round(p.x * sc), py = Math.round(p.y * sc);
    g.fillStyle = p.color || '#d8324a';
    g.beginPath(); g.arc(px, py, 8, 0, Math.PI * 2); g.fill();
    g.lineWidth = 2; g.strokeStyle = '#fff8dc'; g.stroke();
    g.fillStyle = '#fff';
    g.fillText(String(idx + 1), px, py + 0.5);
  });
  // Vẽ vị trí người chơi (chấm xanh nhấp nháy)
  if (info.player) {
    const ux = Math.round(info.player.x * sc), uy = Math.round(info.player.y * sc);
    const pulse = 8 + Math.sin(t * 6) * 3;
    g.fillStyle = 'rgba(56,189,248,0.35)';
    g.beginPath(); g.arc(ux, uy, pulse, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0ea5e9';
    g.beginPath(); g.arc(ux, uy, 6, 0, Math.PI * 2); g.fill();
    g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
  }
  if (leg && !leg.dataset.built) {
    leg.dataset.built = '1';
    leg.textContent = '';
    const meItem = el('div', 'mapLegItem');
    const meDot = el('span', 'mapDot', '★');
    meDot.style.background = '#0ea5e9';
    meItem.append(meDot, el('span', '', 'Vị trí của bạn'));
    leg.appendChild(meItem);
    pins.forEach((p, idx) => {
      const it = el('div', 'mapLegItem');
      const dot = el('span', 'mapDot', String(idx + 1));
      dot.style.background = p.color || '#d8324a';
      it.append(dot, el('span', '', p.label));
      leg.appendChild(it);
    });
  }
}

function renderWorldMapGrid() {
  const grid = $('worldMapGrid');
  if (!grid) return;
  const info = UI.getMapInfo ? UI.getMapInfo() : null;
  const curKey = info?.key || '';
  grid.textContent = '';
  for (const a of WORLD_AREAS) {
    const isCur = a.key === curKey;
    const card = el('div', 'wCard' + (isCur ? ' cur' : ''));
    const areaSrc = typeof UI_ICONS !== 'undefined' ? (a.iconKey ? UI_ICONS[a.iconKey] : UI_ICONS['area_' + a.key.toLowerCase()]) : null;
    let thumb = null;
    if (areaSrc) {
      thumb = el('div', 'wThumb');
      const img = el('img'); img.src = areaSrc; img.alt = a.name;
      thumb.append(img);
    }
    const head = el('b', '', a.name);
    if (isCur) head.append(el('span', 'wBadge', 'Đang ở đây'));
    const btn = el('button', 'btn', isCur ? 'Đang xem' : 'Di chuyển tới');
    btn.type = 'button';
    btn.disabled = isCur;
    btn.onclick = () => {
      closeMap();
      if (UI.goScene) UI.goScene(a.key);
    };
    card.append(...(thumb ? [thumb] : []), head, el('small', '', a.desc), btn);
    grid.appendChild(card);
  }
}

export function openMap() {
  if (mapOpen || G.modal) return;
  mapOpen = true; G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 };
  const info = UI.getMapInfo ? UI.getMapInfo() : null;
  if ($('mapTitle')) $('mapTitle').textContent = `Bản đồ • ${info?.title || UI.sceneName || 'Trại Chẻo'}`;
  if ($('mapLegend')) delete $('mapLegend').dataset.built;
  renderWorldMapGrid();
  $('mapModal').classList.add('on');
  const loop = () => {
    if (!mapOpen) return;
    drawLocalMap();
    mapRaf = requestAnimationFrame(loop);
  };
  cancelAnimationFrame(mapRaf);
  mapRaf = requestAnimationFrame(loop);
}
export function closeMap() {
  if (!mapOpen) return;
  mapOpen = false; G.modal = false;
  cancelAnimationFrame(mapRaf);
  if ($('mapModal')) $('mapModal').classList.remove('on');
}
export function toggleMap() { if (mapOpen) closeMap(); else openMap(); }

export function closeMenu() { if (!menuOpen) return; menuOpen = false; G.modal = false; setMenuMode(false); $('menu').classList.remove('on'); }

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

const furnPreviewCanvas = id => {
  const spr = drawFurnitureSprite(id);
  const cvs = document.createElement('canvas');
  cvs.width = 48; cvs.height = 48;
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const k = Math.max(1, Math.min(2, Math.floor(Math.min(44 / spr.width, 44 / spr.height))));
  const dw = Math.round(spr.width * k), dh = Math.round(spr.height * k);
  ctx.drawImage(spr, Math.round((48 - dw) / 2), Math.round((48 - dh) / 2) + 2, dw, dh);
  return cvs;
};

let furnOpen = false, furnMode = 'indoor', furnCat = 'all', furnSelId = FURNITURE[0].id, furnOpts = null;

const outdoorPreviewImg = tex => {
  const img = document.createElement('img');
  if (typeof HOUSES !== 'undefined' && HOUSES[tex]) img.src = HOUSES[tex];
  img.alt = tex;
  img.style.maxWidth = '46px';
  img.style.maxHeight = '46px';
  img.style.imageRendering = 'pixelated';
  img.style.objectFit = 'contain';
  return img;
};

function drawOutdoorYardPreview(cvs, f) {
  if (!cvs || !f) return;
  const W = cvs.width, H = cvs.height;
  const g = cvs.getContext('2d');
  g.imageSmoothingEnabled = false;
  R(g, f.cat === 'lamp' ? '#24344d' : '#b7e3f5', 0, 0, W, 56);
  R(g, f.cat === 'lamp' ? '#364d6b' : '#d8f1fc', 0, 38, W, 18);
  R(g, f.cat === 'lamp' ? '#395a3e' : '#7ac267', 0, 56, W, H - 56);
  R(g, f.cat === 'lamp' ? '#2e4a33' : '#6ab057', 0, 86, W, H - 86);
  for (let x = 10; x < W; x += 24) R(g, f.cat === 'lamp' ? '#4a704d' : '#8ed178', x, 66 + (x % 16), 3, 2);
  if (f.glow) {
    const gr = g.createRadialGradient(W / 2 + 8, 68, 2, W / 2 + 8, 68, 56);
    gr.addColorStop(0, 'rgba(255,214,120,0.75)');
    gr.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = gr; g.fillRect(0, 12, W, H - 12);
  }
  const drawSprite = im => {
    const nw = im.naturalWidth || 24, nh = im.naturalHeight || 24;
    const sc = Math.min(82 / nw, 78 / nh, 2.2);
    const dw = Math.round(nw * sc), dh = Math.round(nh * sc);
    const cx = Math.round(W / 2 + 8), by = 98;
    E_(g, cx, by - 1, Math.round(dw * 0.4), 5, 'rgba(20,40,20,0.28)');
    g.drawImage(im, Math.round(cx - dw / 2), Math.round(by - dh), dw, dh);
    const dog = dogSprite('sit', 'right', 0, 1, false, false, 0);
    g.drawImage(dog.c, 24, 102 - dog.c.height);
  };
  if (typeof HOUSES !== 'undefined' && HOUSES[f.tex]) {
    const im = new Image();
    im.onload = () => { if (cvs.dataset.tex === f.tex) drawSprite(im); };
    cvs.dataset.tex = f.tex;
    im.src = HOUSES[f.tex];
    if (im.complete && im.naturalWidth > 0) drawSprite(im);
  }
}

function drawFurnRoomPreview(cvs, f) {
  if (!cvs || !f) return;
  const W = cvs.width, H = cvs.height;
  const g = cvs.getContext('2d');
  g.imageSmoothingEnabled = false;

  // Tường kem ấm + sọc giấy dán tường
  R(g, '#f2e4cc', 0, 0, W, 70);
  for (let x = 0; x < W; x += 12) R(g, '#ead8b8', x, 0, 2, 70);
  // Cửa sổ nhỏ chiếu nắng
  R(g, '#5e3c23', 18, 12, 34, 34);
  R(g, '#bfe3f7', 21, 15, 28, 28);
  R(g, '#dff4ff', 21, 15, 11, 28);
  R(g, '#5e3c23', 34, 15, 2, 28);
  R(g, '#5e3c23', 21, 28, 28, 2);
  R(g, '#8a5d3b', 16, 45, 38, 4);
  // Khung tranh trang trí bên phải tường
  R(g, '#6b4228', W - 52, 16, 28, 22);
  R(g, '#fff6dc', W - 49, 19, 22, 16);
  R(g, '#7fb069', W - 47, 27, 18, 6);
  R(g, '#e87a90', W - 40, 23, 4, 4);
  // Nẹp chân tường
  R(g, '#8f603a', 0, 66, W, 5);
  R(g, '#5c3920', 0, 70, W, 2);
  // Sàn gỗ sồi ấm áp
  R(g, '#c99763', 0, 72, W, H - 72);
  for (let y = 78; y < H; y += 9) R(g, '#b88450', 0, y, W, 1);
  for (let x = 14; x < W; x += 28) R(g, '#bd8954', x, 72, 1, H - 72);
  // Vệt nắng từ cửa sổ
  g.fillStyle = 'rgba(255,248,200,0.22)';
  g.beginPath();
  g.moveTo(21, 49); g.lineTo(49, 49); g.lineTo(86, H); g.lineTo(14, H);
  g.fill();

  // Bóng & sản phẩm đang xem
  const spr = drawFurnitureSprite(f.id);
  const k = f.walkable ? 2 : Math.max(1, Math.min(2.5, Math.min(110 / spr.width, 66 / spr.height)));
  const dw = Math.round(spr.width * k), dh = Math.round(spr.height * k);
  const cx = Math.round(W / 2 + 8);
  const by = f.walkable ? 104 : 98;
  E_(g, cx, by - 1, Math.round(dw * 0.48), f.walkable ? 3 : 6, 'rgba(58,31,12,0.25)');
  g.drawImage(spr, Math.round(cx - dw / 2), Math.round(by - dh), dw, dh);

  // Bé Chẻo nhỏ đứng bên cạnh để ước lượng tỷ lệ thực tế
  const dog = dogSprite('sit', 'right', 0, 1, false, false, 0);
  g.drawImage(dog.c, 28, 102 - dog.c.height);
}

function renderFurnShop() {
  syncCoinsUI();
  const isOut = furnMode === 'outdoor';
  const ITEMS_LIST = isOut ? OUTDOOR_ITEMS : FURNITURE;
  const CATS_LIST = isOut ? OUTDOOR_CATS : FURN_CATS;
  const MAP = isOut ? OUTDOOR_MAP : FURN_MAP;
  const STORE = isOut ? OutdoorDecor : Furniture;
  const totalOwned = ITEMS_LIST.reduce((s, f) => s + STORE.ownedCount(f.id), 0);
  const totalPlaced = STORE.data.placed.length;

  const tabsEl = $('fsTabs');
  if (tabsEl) {
    tabsEl.textContent = '';
    const mIn = el('button', 'fsTab' + (!isOut ? ' on' : ''), '🏠 Trong nhà');
    mIn.type = 'button';
    mIn.onclick = () => { furnMode = 'indoor'; furnCat = 'all'; furnSelId = FURNITURE[0].id; renderFurnShop(); };
    const mOut = el('button', 'fsTab' + (isOut ? ' on' : ''), '🌳 Ngoài trời');
    mOut.type = 'button';
    mOut.onclick = () => { furnMode = 'outdoor'; furnCat = 'all'; furnSelId = OUTDOOR_ITEMS[0].id; renderFurnShop(); };
    tabsEl.append(mIn, mOut);
    const sep = el('span', '', '│');
    sep.style.opacity = '0.35'; sep.style.padding = '0 4px'; sep.style.alignSelf = 'center';
    tabsEl.append(sep);
    for (const c of CATS_LIST) {
      const count = c.id === 'all'
        ? ITEMS_LIST.length
        : c.id === 'placed'
          ? totalPlaced
          : ITEMS_LIST.filter(f => f.cat === c.id).length;
      const b = el('button', 'fsTab' + (furnCat === c.id ? ' on' : ''), `${c.label} (${count})`);
      b.type = 'button';
      b.onclick = () => { furnCat = c.id; renderFurnShop(); };
      tabsEl.appendChild(b);
    }
  }

  const list = furnCat === 'all'
    ? ITEMS_LIST
    : furnCat === 'placed'
      ? ITEMS_LIST.filter(f => STORE.placedCount(f.id) > 0)
      : ITEMS_LIST.filter(f => f.cat === furnCat);

  if (list.length && !list.some(f => f.id === furnSelId)) furnSelId = list[0].id;

  const grid = $('fsGrid');
  if (grid) {
    grid.textContent = '';
    if (!list.length) {
      grid.appendChild(el('div', 'fsEmpty', isOut ? 'Ngoài map chưa bày cây/đèn nào. Chọn mục "Tất cả" để mua và trang trí nhé!' : 'Trong Nhà Chẻo chưa bày món nội thất nào. Chọn mục "Tất cả" để mua và trang trí nhé!'));
    } else {
      for (const f of list) {
        const owned = STORE.ownedCount(f.id);
        const avail = STORE.availableCount(f.id);
        const placed = STORE.placedCount(f.id);
        const card = el('div', 'fsItem' + (f.id === furnSelId ? ' on' : ''));
        const stage = el('div', 'fsStage');
        stage.append(isOut ? outdoorPreviewImg(f.tex) : furnPreviewCanvas(f.id));
        if (owned > 0) {
          const badge = el('span', 'fsBadge' + (avail > 0 ? '' : ' placed'), avail > 0 ? `Sẵn ${avail}` : `Đang bày ${placed}`);
          stage.append(badge);
        }
        card.append(stage, el('div', 'fsName', f.name), el('span', 'fsTag', `${f.price} Xu`));
        card.onclick = () => { furnSelId = f.id; renderFurnShop(); };
        grid.appendChild(card);
      }
    }
  }

  const detail = $('fsDetail');
  if (detail) {
    detail.textContent = '';
    const f = MAP[furnSelId] || ITEMS_LIST[0];
    const owned = STORE.ownedCount(f.id);
    const avail = STORE.availableCount(f.id);
    const placed = STORE.placedCount(f.id);

    const roomWrap = el('div', 'fsRoomWrap');
    const rcvs = document.createElement('canvas');
    rcvs.id = 'fsRoomCanvas';
    rcvs.width = 200; rcvs.height = 120;
    roomWrap.append(rcvs);
    if (isOut) drawOutdoorYardPreview(rcvs, f);
    else drawFurnRoomPreview(rcvs, f);

    const head = el('div', 'fsDHead');
    const hLeft = el('div');
    hLeft.append(el('b', '', f.name), el('span', 'fsCatPill', f.catLabel || (isOut ? 'Ngoài trời' : 'Nội thất')));
    head.append(hLeft, el('span', 'fsDPrice', `${f.price} Xu`));

    const specs = el('div', 'fsSpecs');
    const s1 = el('div', 'fsSpec'); s1.append(el('b', '', `${f.w} × ${f.h} px`), 'Kích thước đặt');
    const s2 = el('div', 'fsSpec'); s2.append(el('b', '', f.walkable ? 'Đi qua được' : (f.glow ? 'Tự sáng ban đêm' : 'Có va chạm')), 'Tương tác');
    const s3 = el('div', 'fsSpec'); s3.append(el('b', '', `${owned} món`), 'Đã sở hữu');
    const s4 = el('div', 'fsSpec'); s4.append(el('b', '', `${avail} sẵn · ${placed} đang bày`), 'Trạng thái');
    specs.append(s1, s2, s3, s4);

    const acts = el('div', 'fsActions');
    const buyBtn = el('button', 'btn fsBuyBtn', Economy.coins < f.price ? `Cần ${f.price} Xu` : `Mua thêm (${f.price} Xu)`);
    buyBtn.type = 'button';
    buyBtn.disabled = Economy.coins < f.price;
    buyBtn.onclick = () => {
      const res = STORE.buy(f.id, Economy);
      say(res.msg, 2600);
      renderFurnShop();
    };
    const placeBtn = el('button', 'btn fsPlaceBtn', avail > 0 ? (isOut ? 'Đặt ra map' : 'Đặt vào nhà') : 'Chưa có sẵn');
    placeBtn.type = 'button';
    placeBtn.disabled = avail <= 0;
    placeBtn.onclick = () => {
      const cb = isOut ? furnOpts?.onPlaceOutdoor : furnOpts?.onPlace;
      closeFurnitureShop();
      if (cb) cb(f.id);
    };
    acts.append(buyBtn, placeBtn);

    detail.append(roomWrap, head, el('p', 'fsDDesc', f.desc), specs, acts);
  }

  if ($('fsSummary')) $('fsSummary').textContent = isOut
    ? `Ngoài trời: Đã sở hữu ${totalOwned} món · Đang bày ${totalPlaced} món trên bản đồ`
    : `Đã sở hữu ${totalOwned} món · Đang bày ${totalPlaced} món trong Nhà Chẻo`;
  if ($('fsRemoveBtn')) {
    $('fsRemoveBtn').disabled = totalPlaced <= 0;
    $('fsRemoveBtn').onclick = () => {
      const cb = isOut ? furnOpts?.onRemoveOutdoor : furnOpts?.onRemoveMode;
      closeFurnitureShop();
      if (cb) cb();
    };
  }
  if ($('fsClearBtn')) {
    $('fsClearBtn').disabled = totalPlaced <= 0;
    $('fsClearBtn').onclick = () => {
      const fn = isOut ? furnOpts?.onClearOutdoor : furnOpts?.onClearAll;
      if (!fn) return;
      const n = fn();
      say(isOut ? `Đã thu dọn ${n} cây/đèn ngoài trời về kho!` : `Đã thu dọn ${n} món về kho nội thất!`, 2400);
      renderFurnShop();
    };
  }
}

export function openFurnitureShop(opts = {}) {
  furnOpts = opts;
  if (opts.mode === 'outdoor' || opts.mode === 'indoor') {
    furnMode = opts.mode;
    furnCat = 'all';
    furnSelId = furnMode === 'outdoor' ? OUTDOOR_ITEMS[0].id : FURNITURE[0].id;
  }
  furnOpen = true; G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 };
  renderFurnShop();
  if ($('furnShop')) $('furnShop').classList.add('on');
}
export function closeFurnitureShop() {
  if (!furnOpen) return;
  furnOpen = false; G.modal = false;
  if ($('furnShop')) $('furnShop').classList.remove('on');
}

/* ---------- Túi đồ dạng ô trượt từ dưới lên (dùng chung cho Drawer & Hub ESC) ---------- */
const BAG_SLOTS = 64;
const ITEM_ICONS = {
  can_water: '💧', grain_bag: '🌾', honey: '🍯', jam: '🍓', milk: '🥛', bouquet: '💐', boba: '🧋', taro_tea: '🧋', band_aid: '🩹', vitamin: '💊', noodle: '🍜', rice_bag: '🍚',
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

function drawCustomItemCanvas(id) {
  const cvs = document.createElement('canvas');
  cvs.width = 24; cvs.height = 24;
  cvs.className = 'itemPix';
  const g = cvs.getContext('2d');
  g.imageSmoothingEnabled = false;
  if (id.startsWith('seed_')) {
    // gói hạt giống in hình cây trưởng thành
    g.fillStyle = '#5a3a22'; g.fillRect(4, 1, 16, 22);
    g.fillStyle = '#f4e6c8'; g.fillRect(5, 4, 14, 18);
    g.fillStyle = '#b0834c'; g.fillRect(5, 2, 14, 3); g.fillStyle = '#d6a868'; g.fillRect(5, 2, 14, 1);
    g.drawImage(plantCanvas(id.slice(5), 2), 0, 0, 24, 28, 3, 4, 18, 19);
    return cvs;
  }
  if (id.startsWith('crop_')) {
    // icon pixel nông sản thu hoạch lấy trực tiếp từ sprite chín
    const spr = plantCanvas(id.slice(5), 2);
    g.drawImage(spr, 0, 0, spr.width, spr.height, 1, 0, 22, 24);
    return cvs;
  }
  if (id === 'hand_wash') {
    // Tuýp sữa rửa tay / kem tay Dang Dang (The Orchid Skin) màu xanh sữa
    g.fillStyle = '#335875'; g.fillRect(6, 2, 12, 17);
    g.fillStyle = '#9dd6f5'; g.fillRect(7, 3, 10, 15);
    g.fillStyle = '#bce6fc'; g.fillRect(7, 3, 3, 14);
    g.fillStyle = '#6b3e26'; g.fillRect(9, 7, 6, 4);
    g.fillStyle = '#ffe0c8'; g.fillRect(10, 8, 4, 4);
    g.fillStyle = '#2d2320'; g.fillRect(10, 10, 1, 1); g.fillRect(13, 10, 1, 1);
    g.fillStyle = '#e86f7c'; g.fillRect(11, 11, 2, 1);
    g.fillStyle = '#ffffff'; g.fillRect(9, 13, 6, 4);
    g.fillStyle = '#4da3e8'; g.fillRect(8, 12, 2, 1); g.fillRect(14, 12, 2, 1);
    g.fillStyle = '#335875'; g.fillRect(7, 17, 10, 1);
    g.fillStyle = '#738294'; g.fillRect(8, 18, 8, 5);
    g.fillStyle = '#f5f8fc'; g.fillRect(9, 18, 6, 4);
    g.fillStyle = '#d6e1ed'; g.fillRect(9, 21, 6, 1);
    return cvs;
  }
  if (id === 'lip_3ce_kuromi') {
    // Son 3CE Kuromi Olive Hàn Quốc (tông hồng tím pastel + mũ Kuromi đen đầu lâu hồng)
    g.fillStyle = '#472a3a'; g.fillRect(8, 2, 8, 20);
    g.fillStyle = '#e0a2b8'; g.fillRect(9, 3, 6, 6);
    g.fillStyle = '#f0c4d4'; g.fillRect(9, 3, 2, 6);
    g.fillStyle = '#9e5c78'; g.fillRect(9, 9, 6, 1);
    g.fillStyle = '#c97896'; g.fillRect(9, 10, 6, 11);
    g.fillStyle = '#b05d7d'; g.fillRect(9, 13, 6, 8);
    g.fillStyle = '#e8a8bf'; g.fillRect(9, 10, 2, 4);
    g.fillStyle = '#1f1722'; g.fillRect(9, 15, 2, 2); g.fillRect(13, 15, 2, 2);
    g.fillStyle = '#1f1722'; g.fillRect(9, 17, 6, 4);
    g.fillStyle = '#ff7eb0'; g.fillRect(11, 17, 2, 1);
    g.fillStyle = '#fff5f9'; g.fillRect(10, 18, 4, 2);
    g.fillStyle = '#1f1722'; g.fillRect(10, 19, 1, 1); g.fillRect(13, 19, 1, 1);
    return cvs;
  }
  return null;
}

function makeItemIconEl(id, cls) {
  const custom = drawCustomItemCanvas(id);
  if (custom) {
    const wrap = el('span', cls);
    wrap.append(custom);
    return wrap;
  }
  const pngSrc = typeof UI_ICONS !== 'undefined' ? UI_ICONS['item_' + id] : null;
  if (pngSrc) {
    const wrap = el('span', cls);
    const img = el('img', 'itemPix');
    img.src = pngSrc;
    img.alt = ITEMS[id]?.name || id;
    wrap.append(img);
    return wrap;
  }
  return el('span', cls, ITEM_ICONS[id] || '📦');
}

let bagOpen = false, selectedBagId = null, selectedBarIdx = -1;

function drawBagIconCanvas(cvs) {
  cvs.width = 16; cvs.height = 16;
  const g = cvs.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#4a2a12'; g.fillRect(5, 2, 6, 3);
  g.fillStyle = '#e0a96d'; g.fillRect(6, 3, 4, 2);
  g.fillStyle = '#4a2a12'; g.fillRect(2, 4, 12, 10);
  g.fillStyle = '#b96d38'; g.fillRect(3, 5, 10, 8);
  g.fillStyle = '#d4864a'; g.fillRect(3, 5, 10, 4);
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
      slot.append(makeItemIconEl(it.id, 'bagIcon'));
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
  const ico = el('div', 'bagDetailIco');
  ico.append(makeItemIconEl(sel.id, ''));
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

const BAR_ACTS = [
  { kind: 'pet', icon: 'hand', label: 'Vuốt ve', title: 'Vuốt ve (Space)' },
  { kind: 'ball', icon: 'ball', label: 'Ném bóng', title: 'Ném bóng (B)' },
  { kind: 'call', icon: 'bell', label: 'Gọi Chẻo', title: 'Gọi Chẻo (F)' },
  { kind: 'farm', emoji: '⛏️', label: 'Cày cuốc', title: 'Cày cuốc / Nông trại / Chặt cây (Q)' },
];

function renderHotbar() {
  const bar = $('bar'); if (!bar) return;
  const items = Economy.bagItems();
  bar.textContent = '';

  // 3 nút hành động gọn bên trái
  for (const a of BAR_ACTS) {
    const s = el('div', 'slot act');
    s.title = a.title;
    if (a.emoji) {
      s.append(el('span', 'sico', a.emoji), a.label);
    } else {
      const c = document.createElement('canvas');
      const ic = icon(a.icon);
      c.width = ic.width; c.height = ic.height;
      c.getContext('2d').drawImage(ic, 0, 0);
      s.append(c, a.label);
    }
    s.addEventListener('pointerdown', e => { e.preventDefault(); UI.act(a.kind); });
    bar.appendChild(s);
  }

  bar.appendChild(el('div', 'barSep'));

  // 1 nút mở duy nhất túi đồ 64 ô nhỏ
  const bagBtn = el('div', 'slot bagBtn' + (bagOpen ? ' on' : ''));
  bagBtn.title = `Mở túi đồ (${items.length}/${BAG_SLOTS} ô) — phím I`;
  const bc = document.createElement('canvas');
  drawBagIconCanvas(bc);
  bagBtn.append(el('i', '', 'I'), bc, 'Túi đồ');
  if (items.length > 0) bagBtn.append(el('span', 'sqty', String(items.length)));
  bagBtn.addEventListener('pointerdown', e => { e.preventDefault(); toggleBag(); });
  bar.appendChild(bagBtn);
}

function renderBag() {
  syncCoinsUI();
  renderHotbar();
  renderBagView('bagGrid', 'bagDetail', 'bagCap');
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
let lastQtKey = '';
let qtTargetScene = null;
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
function openHubQuests() {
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

/* ---------- nhạc nền game (7 bài cozy theo cảnh / mùa / giờ) ---------- */
const MUSIC_KEY = 'trai-cheo-music-v1';
const MUSIC_VOL_KEY = 'trai-cheo-music-vol-v1';
let musicPrefOn = (() => { try { const v = localStorage.getItem(MUSIC_KEY); return v !== '0' && v !== 'false'; } catch { return true; } })();
let musicVol = (() => { try { const v = parseFloat(localStorage.getItem(MUSIC_VOL_KEY)); return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.55; } catch { return 0.55; } })();
let ac = null, tuneTimer = 0, bgmMaster = null, bgmEcho = null;
let manualTrackIdx = -1; // -1 = tự động theo cảnh/mùa/giờ
let activeTrackId = 'farm_day';
const nFreq = semi => 261.63 * (2 ** (semi / 12)); // C4 = 0

const BGM_TRACKS = [
  {
    id: 'farm_day', name: 'Sáng trên trại Chẻo', beat: 0.42, bassType: 'sine', arpType: 'triangle', melType: 'triangle', melVol: 0.085, arpVol: 0.048, bassVol: 0.13,
    bars: [
      { bass: -12, arp: [0, 4, 7, 12], mel: [[12, 1], [14, 1], [16, 2], [19, 2], [16, 2]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[14, 1], [16, 1], [14, 2], [11, 2], [7, 2]] },
      { bass: -15, arp: [-3, 0, 4, 9], mel: [[12, 1], [14, 1], [12, 2], [9, 2], [12, 2]] },
      { bass: -19, arp: [-7, -3, 0, 5], mel: [[12, 1], [14, 1], [16, 1.5], [14, .5], [12, 2], [11, 2]] },
    ],
  },
  {
    id: 'spring_breeze', name: 'Gió xuân hoa nở', beat: 0.36, bassType: 'sine', arpType: 'sine', melType: 'triangle', melVol: 0.08, arpVol: 0.045, bassVol: 0.11,
    bars: [
      { bass: -7, arp: [5, 9, 12, 16], mel: [[17, 1], [19, 1], [21, 2], [19, 1], [17, 1], [14, 2]] },
      { bass: -10, arp: [2, 5, 9, 12], mel: [[16, 1.5], [17, .5], [14, 2], [12, 2], [14, 2]] },
      { bass: -14, arp: [-2, 2, 5, 9], mel: [[14, 1], [16, 1], [17, 2], [21, 2], [19, 2]] },
      { bass: -12, arp: [0, 4, 7, 10], mel: [[19, 1], [17, 1], [16, 2], [12, 2], [14, 2]] },
    ],
  },
  {
    id: 'autumn_rain', name: 'Chiều thu dịu êm', beat: 0.50, bassType: 'sine', arpType: 'triangle', melType: 'sine', melVol: 0.095, arpVol: 0.042, bassVol: 0.13,
    bars: [
      { bass: -15, arp: [-3, 0, 4, 7], mel: [[12, 2], [11, 1], [9, 1], [7, 2], [4, 2]] },
      { bass: -19, arp: [-7, -3, 0, 4], mel: [[9, 2], [11, 2], [12, 2], [7, 2]] },
      { bass: -17, arp: [-5, -1, 2, 5], mel: [[14, 2], [12, 1], [11, 1], [9, 2], [7, 2]] },
      { bass: -20, arp: [-8, -5, -1, 2], mel: [[11, 2], [9, 2], [7, 4]] },
    ],
  },
  {
    id: 'winter_snow', name: 'Đêm tuyết trắng', beat: 0.48, bassType: 'sine', arpType: 'sine', melType: 'sine', melVol: 0.09, arpVol: 0.052, bassVol: 0.11,
    bars: [
      { bass: -12, arp: [0, 7, 12, 19], mel: [[24, 2], [23, 1], [19, 1], [21, 2], [19, 2]] },
      { bass: -17, arp: [-5, 2, 7, 14], mel: [[19, 2], [16, 2], [14, 4]] },
      { bass: -15, arp: [-3, 4, 9, 16], mel: [[21, 2], [19, 1], [16, 1], [19, 2], [17, 2]] },
      { bass: -19, arp: [-7, 0, 5, 12], mel: [[16, 2], [14, 2], [12, 4]] },
    ],
  },
  {
    id: 'farm_night', name: 'Đêm yên bình', beat: 0.56, bassType: 'sine', arpType: 'sine', melType: 'sine', melVol: 0.075, arpVol: 0.04, bassVol: 0.12,
    bars: [
      { bass: -12, arp: [0, 4, 7, 11], mel: [[16, 2], [14, 2], [12, 4]] },
      { bass: -15, arp: [-3, 0, 4, 7], mel: [[12, 2], [9, 2], [11, 4]] },
      { bass: -19, arp: [-7, -3, 0, 4], mel: [[12, 2], [14, 1], [16, 1], [14, 4]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[11, 2], [7, 2], [12, 4]] },
    ],
  },
  {
    id: 'cafe_lofi', name: 'Quán cà phê góc phố', beat: 0.52, bassType: 'sine', arpType: 'triangle', melType: 'sine', melVol: 0.088, arpVol: 0.046, bassVol: 0.135,
    bars: [
      { bass: -10, arp: [2, 5, 9, 12], mel: [[14, 1.5], [16, .5], [17, 2], [14, 2], [12, 2]] },
      { bass: -17, arp: [-5, -1, 2, 5], mel: [[11, 1.5], [14, .5], [12, 2], [9, 2], [11, 2]] },
      { bass: -12, arp: [0, 4, 7, 11], mel: [[12, 2], [16, 2], [14, 2], [11, 2]] },
      { bass: -15, arp: [-3, 0, 4, 7], mel: [[9, 1.5], [12, .5], [11, 2], [7, 4]] },
    ],
  },
  {
    id: 'journey_east', name: 'Phố đèn lồng', beat: 0.44, bassType: 'sine', arpType: 'triangle', melType: 'triangle', melVol: 0.082, arpVol: 0.046, bassVol: 0.115,
    bars: [
      // Pentatonic D minor / Japanese-inspired koto shimmer
      { bass: -14, arp: [-2, 3, 5, 10], mel: [[10, 1], [12, 1], [15, 2], [17, 2], [15, 2]] },
      { bass: -19, arp: [-7, -2, 3, 5], mel: [[12, 1], [10, 1], [8, 2], [5, 4]] },
      { bass: -17, arp: [-5, 0, 3, 7], mel: [[15, 1], [17, 1], [19, 2], [15, 2], [12, 2]] },
      { bass: -14, arp: [-2, 3, 5, 10], mel: [[12, 2], [10, 2], [10, 4]] },
    ],
  },
  {
    id: 'classic_fur_elise', name: 'Für Elise — Beethoven', beat: 0.28, bassType: 'sine', arpType: 'triangle', melType: 'sine', melVol: 0.095, arpVol: 0.038, bassVol: 0.105,
    bars: [
      { bass: -15, arp: [-3, 4, 9, 4], mel: [[16, 1], [15, 1], [16, 1], [15, 1], [16, 1], [11, 1], [14, 1], [12, 1]] },
      { bass: -15, arp: [-3, 4, 9, 4], mel: [[9, 2], [0, 1], [4, 1], [9, 1], [11, 3]] },
      { bass: -20, arp: [-8, -1, 4, -1], mel: [[4, 1], [8, 1], [11, 1], [12, 3], [4, 1], [16, 1]] },
      { bass: -15, arp: [-3, 4, 9, 4], mel: [[15, 1], [16, 1], [15, 1], [16, 1], [11, 1], [14, 1], [12, 1], [9, 1]] },
    ],
  },
  {
    id: 'classic_canon', name: 'Canon in D — Pachelbel', beat: 0.44, bassType: 'sine', arpType: 'triangle', melType: 'sine', melVol: 0.092, arpVol: 0.044, bassVol: 0.125,
    bars: [
      { bass: -10, arp: [2, 6, 9, 14], mel: [[18, 4], [16, 4]] },
      { bass: -15, arp: [-3, 2, 6, 11], mel: [[14, 4], [13, 4]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[11, 4], [9, 4]] },
      { bass: -19, arp: [-7, -3, 2, 7], mel: [[11, 4], [13, 4]] },
    ],
  },
  {
    id: 'classic_ode', name: 'Ode to Joy — Beethoven', beat: 0.36, bassType: 'sine', arpType: 'triangle', melType: 'triangle', melVol: 0.088, arpVol: 0.042, bassVol: 0.12,
    bars: [
      { bass: -12, arp: [0, 4, 7, 12], mel: [[16, 2], [16, 2], [17, 2], [19, 2]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[19, 2], [17, 2], [16, 2], [14, 2]] },
      { bass: -12, arp: [0, 4, 7, 12], mel: [[12, 2], [12, 2], [14, 2], [16, 2]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[16, 3], [14, 1], [14, 4]] },
    ],
  },
  {
    id: 'classic_clair', name: 'Clair de Lune — Debussy', beat: 0.54, bassType: 'sine', arpType: 'sine', melType: 'sine', melVol: 0.095, arpVol: 0.046, bassVol: 0.105,
    bars: [
      { bass: -12, arp: [0, 4, 7, 11], mel: [[19, 3], [16, 2], [12, 3]] },
      { bass: -15, arp: [-3, 0, 4, 9], mel: [[16, 2], [14, 1], [12, 2], [11, 3]] },
      { bass: -19, arp: [-7, -3, 0, 5], mel: [[14, 2], [12, 2], [9, 4]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[11, 2], [14, 2], [12, 4]] },
    ],
  },
  {
    id: 'classic_greensleeves', name: 'Greensleeves (Cổ điển)', beat: 0.42, bassType: 'sine', arpType: 'triangle', melType: 'sine', melVol: 0.09, arpVol: 0.042, bassVol: 0.115,
    bars: [
      { bass: -15, arp: [-3, 0, 4, 9], mel: [[9, 1], [12, 2], [14, 1], [16, 2], [17, 1], [16, 1]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[14, 2], [11, 1], [7, 2], [9, 1], [11, 2]] },
      { bass: -15, arp: [-3, 0, 4, 9], mel: [[12, 2], [9, 1], [9, 2], [8, 1], [9, 2]] },
      { bass: -20, arp: [-8, -4, -1, 4], mel: [[11, 2], [8, 1], [4, 2], [4, 3]] },
    ],
  },
];

function pickAutoTrack() {
  const sn = (UI.sceneName || '').toLowerCase();
  const wl = (UI.weatherLabel || '').toLowerCase();
  if (sn.includes('nhật') || sn.includes('hàn') || sn.includes('linh')) return BGM_TRACKS[6]; // journey_east
  if (sn.includes('nhà') || sn.includes('cà phê') || sn.includes('cafe') || sn.includes('cửa hàng') || sn.includes('văn phòng') || sn.includes('ga')) return BGM_TRACKS[5]; // cafe_lofi
  if (wl.includes('sương')) return BGM_TRACKS[10]; // classic_clair
  if (wl.includes('mây')) return BGM_TRACKS[8]; // classic_canon
  if (wl.includes('tuyết')) return BGM_TRACKS[3]; // winter_snow
  if (wl.includes('mưa') || wl.includes('bão') || wl.includes('thu')) return BGM_TRACKS[2]; // autumn_rain
  if (G.h < 6 || G.h >= 20) return BGM_TRACKS[4]; // farm_night
  if (wl.includes('xuân') || wl.includes('hoa')) return BGM_TRACKS[1]; // spring_breeze
  return BGM_TRACKS[0]; // farm_day
}

function getCurrentTrack() {
  if (manualTrackIdx >= 0 && manualTrackIdx < BGM_TRACKS.length) return BGM_TRACKS[manualTrackIdx];
  return pickAutoTrack();
}

function playBgmNote(freq, at, dur, type, vol) {
  if (!ac || !bgmMaster) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g);
  g.connect(bgmMaster);
  if (bgmEcho && vol >= 0.06) g.connect(bgmEcho);
  o.start(at); o.stop(at + dur + 0.04);
}
function playTune() {
  if (!ac || !bgmMaster) return;
  if (ac.state !== 'running') {
    tuneTimer = setTimeout(playTune, 350);
    return;
  }
  const track = getCurrentTrack();
  activeTrackId = track.id;
  syncMusicBtns();
  const beat = track.beat;
  let at = ac.currentTime + 0.06;
  for (const bar of track.bars) {
    const barStart = at;
    playBgmNote(nFreq(bar.bass), barStart, beat * 7.6, track.bassType, track.bassVol);
    bar.arp.forEach((semi, idx) => {
      playBgmNote(nFreq(semi), barStart + idx * beat * 2, beat * 2.1, track.arpType, track.arpVol);
    });
    let mt = barStart;
    for (const [semi, len] of bar.mel) {
      playBgmNote(nFreq(semi), mt, Math.max(0.2, len * beat * 0.94), track.melType, track.melVol);
      mt += len * beat;
    }
    at += beat * 8;
  }
  tuneTimer = setTimeout(playTune, Math.max(200, (at - ac.currentTime - 0.1) * 1000));
}
function primeAudioCtx(ctx) {
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch { /* bỏ qua */ }
}
function resumeMusicIfNeeded() {
  if (!ac) return;
  if (ac.state === 'suspended' || ac.state === 'interrupted') {
    ac.resume().then(() => {
      primeAudioCtx(ac);
      if (!tuneTimer) playTune();
    }).catch(() => {});
  }
}
function syncMusicBtns() {
  const on = !!ac;
  for (const id of ['music', 'hubMusic']) {
    const b = $(id);
    if (b) { b.textContent = on ? 'Tắt nhạc' : 'Bật nhạc'; b.classList.toggle('on', on); }
  }
  const tName = getCurrentTrack().name;
  const label = manualTrackIdx >= 0 ? tName : `${tName} (Tự động)`;
  if ($('hubTrackName')) $('hubTrackName').textContent = label;
  if ($('musicVol')) $('musicVol').value = String(musicVol);
  if ($('hubMusicVol')) $('hubMusicVol').value = String(musicVol);
}
function setMusicVolume(v) {
  musicVol = Math.max(0, Math.min(1, Number(v) || 0));
  try { localStorage.setItem(MUSIC_VOL_KEY, String(musicVol)); } catch {}
  if (bgmMaster && ac) bgmMaster.gain.setTargetAtTime(musicVol, ac.currentTime, 0.05);
  syncMusicBtns();
}
function nextMusicTrack() {
  if (manualTrackIdx < 0) {
    const cur = BGM_TRACKS.findIndex(t => t.id === activeTrackId);
    manualTrackIdx = (cur + 1) % BGM_TRACKS.length;
  } else {
    manualTrackIdx++;
    if (manualTrackIdx >= BGM_TRACKS.length) manualTrackIdx = -1; // quay về chế độ tự động
  }
  const t = getCurrentTrack();
  if (!ac) {
    musicPrefOn = true;
    try { localStorage.setItem(MUSIC_KEY, '1'); } catch {}
    startMusic();
  } else {
    clearTimeout(tuneTimer);
    tuneTimer = 0;
    playTune();
  }
  syncMusicBtns();
  say(manualTrackIdx >= 0 ? `♫ Đang phát: ${t.name}` : `♫ Chế độ tự động: ${t.name}`, 2400);
}
function startMusic() {
  if (ac) { resumeMusicIfNeeded(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ac = new AC();
    bgmMaster = ac.createGain();
    bgmMaster.gain.value = musicVol;

    // Warm wooden lowpass filter to soften oscillator edges
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    lp.Q.value = 0.6;

    // Soft acoustic echo/reverb tail
    const delay = ac.createDelay(1.0);
    delay.delayTime.value = 0.28;
    const fb = ac.createGain();
    fb.gain.value = 0.22;
    const echoFilter = ac.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 1600;
    bgmEcho = ac.createGain();
    bgmEcho.gain.value = 0.24;

    bgmEcho.connect(delay);
    delay.connect(echoFilter);
    echoFilter.connect(fb);
    fb.connect(delay);
    echoFilter.connect(lp);

    bgmMaster.connect(lp);
    lp.connect(ac.destination);

    primeAudioCtx(ac);
    if (ac.state !== 'running') {
      ac.resume().then(() => { primeAudioCtx(ac); if (!tuneTimer) playTune(); }).catch(() => {});
    }
    clearTimeout(tuneTimer);
    playTune();
    syncMusicBtns();
  } catch { ac = null; bgmMaster = null; bgmEcho = null; }
}
function stopMusic() {
  clearTimeout(tuneTimer); tuneTimer = 0;
  if (ac) { try { ac.close(); } catch { /* bỏ qua */ } ac = null; bgmMaster = null; bgmEcho = null; }
  syncMusicBtns();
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
const syncSfxBtns = () => {
  const on = SFX.isEnabled();
  for (const id of ['sfxBtn', 'hubSfx']) {
    const b = $(id);
    if (b) { b.textContent = on ? 'SFX: Bật' : 'SFX: Tắt'; b.classList.toggle('on', on); }
  }
};
export function initUI() {
  fitUI(); addEventListener('resize', fitUI);
  const unlockSfx = () => {
    SFX.unlock();
    if (!musicPrefOn) return;
    if (!ac) startMusic();
    else resumeMusicIfNeeded();
  };
  addEventListener('pointerdown', unlockSfx, { passive: true });
  addEventListener('touchend', unlockSfx, { passive: true });
  addEventListener('click', unlockSfx, { passive: true });
  addEventListener('keydown', unlockSfx, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && musicPrefOn && ac) resumeMusicIfNeeded();
  });
  syncSfxBtns();
  syncMusicBtns();
  syncCoinsUI();
  syncQuestBadge();
  Economy.onChange(() => { syncCoinsUI(); renderHotbar(); if (bagOpen) renderBagView('bagGrid', 'bagDetail', 'bagCap'); });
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
  if ($('bar')) $('bar').addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('bar').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  $('enter').addEventListener('pointerdown', e => { e.preventDefault(); UI.act(useKind); });
  $('slider').addEventListener('input', e => { G.h = +e.target.value; G.real = false; $('real').classList.remove('on'); });
  $('real').addEventListener('click', e => { G.real = !G.real; e.target.classList.toggle('on', G.real); });
  $('music').addEventListener('click', () => {
    if (ac) { musicPrefOn = false; try { localStorage.setItem(MUSIC_KEY, '0'); } catch {} stopMusic(); return; }
    musicPrefOn = true; try { localStorage.setItem(MUSIC_KEY, '1'); } catch {} startMusic();
  });
  if ($('nextMusic')) $('nextMusic').addEventListener('click', () => { SFX.play('click'); nextMusicTrack(); });
  if ($('hubNextMusic')) $('hubNextMusic').addEventListener('click', () => { SFX.play('click'); nextMusicTrack(); });
  if ($('musicVol')) $('musicVol').addEventListener('input', e => setMusicVolume(e.target.value));
  if ($('hubMusicVol')) $('hubMusicVol').addEventListener('input', e => setMusicVolume(e.target.value));
  if ($('sfxBtn')) $('sfxBtn').addEventListener('click', () => { const on = SFX.toggle(); syncSfxBtns(); if (on) SFX.play('click'); say(on ? 'Đã bật hiệu ứng âm thanh!' : 'Đã tắt hiệu ứng âm thanh.', 1800); });
  if ($('hubSfx')) $('hubSfx').addEventListener('click', () => { const on = SFX.toggle(); syncSfxBtns(); if (on) SFX.play('click'); });
  $('notesBtn').addEventListener('click', () => { SFX.play('click'); openNotes(); });
  $('noteClose').addEventListener('click', closeNotes);
  $('viewClose').addEventListener('click', closeView);
  if ($('deskClose')) $('deskClose').addEventListener('click', closeDeskView);
  if ($('deskView')) $('deskView').addEventListener('click', e => { if (e.target.id === 'deskView') closeDeskView(); });
  document.querySelectorAll('#deskTabs .btn').forEach(btn => {
    btn.addEventListener('click', () => {
      deskMode = btn.dataset.mode || 'code';
      document.querySelectorAll('#deskTabs .btn').forEach(b => b.classList.toggle('on', b === btn));
      if ($('deskMsg')) delete $('deskMsg').dataset.locked;
      syncDeskUI();
      if (deskMode === 'sale' && $('deskSaleInput')) $('deskSaleInput').focus();
    });
  });
  if ($('deskSaleInput')) $('deskSaleInput').addEventListener('input', () => {
    if ($('deskMsg')) delete $('deskMsg').dataset.locked;
    syncDeskUI();
  });
  if ($('deskSaleShuffle')) $('deskSaleShuffle').addEventListener('click', () => {
    const list = Array.isArray(deskOpts?.salePrompts) && deskOpts.salePrompts.length ? deskOpts.salePrompts : [];
    if (list.length) saleTopicIdx = (saleTopicIdx + 1) % list.length;
    syncSaleOverlay();
    if ($('deskSaleInput')) $('deskSaleInput').focus();
  });
  if ($('deskWorkBtn')) $('deskWorkBtn').addEventListener('click', () => {
    if (!deskOpen || deskBusy > 0) return;
    const st = deskOpts?.getState ? deskOpts.getState() : { checkedIn: false, worked: false };
    if (!st.checkedIn) {
      const m = 'Bạn chưa chấm công! Đứng dậy ra máy chấm công cạnh cửa trước nhé.';
      if ($('deskMsg')) { $('deskMsg').textContent = m; $('deskMsg').dataset.locked = '1'; }
      say(m, 3000);
      return;
    }
    if (deskMode === 'sale') {
      const words = countWords($('deskSaleInput')?.value || '');
      if (words < 10) {
        const m = `Còn thiếu ${10 - words} từ nữa! Viết đủ 10 từ để đóng ticket nhé.`;
        if ($('deskMsg')) { $('deskMsg').textContent = m; $('deskMsg').dataset.locked = '1'; }
        say(m, 2600);
        return;
      }
      const res = deskOpts?.onFinishSale ? deskOpts.onFinishSale(words, getSalePrompt()) : { msg: 'Đã xong ticket hôm nay!' };
      if ($('deskSaleInput')) $('deskSaleInput').value = '';
      if ($('deskMsg') && res?.msg) { $('deskMsg').textContent = res.msg; $('deskMsg').dataset.locked = '1'; }
      syncDeskUI();
      return;
    }
    if (st.worked) return;
    deskBusy = 1.25;
    if ($('deskMsg')) { $('deskMsg').textContent = 'Đang tập trung hoàn thành task...'; delete $('deskMsg').dataset.locked; }
    syncDeskUI();
  });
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
    if (k === ' ') UI.act('pet');
    else if (k === 'b') UI.act('ball');
    else if (k === 'f') UI.act('call');
    else if (k === 'i') toggleBag();
    else if (k === 't') UI.openTrain();
    else if (k === 'g') UI.openFurnitureShop();
    else if (k === 'm') toggleMap();
    else if (k === 'c') { if (UI.toggleCapyStack) UI.toggleCapyStack(); }
    else if (k === 'r') { if (UI.rotateDecor) UI.rotateDecor(); }
    else if (k === 'e') UI.act('use');
    else if (k === 'q') UI.act('farm');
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
