// bong bóng truyện tranh và hội thoại
import { G, keys } from '../core/data.js';
import { Economy, ITEMS } from '../systems/progress/economy.js';
import { SFX } from '../systems/audio/sfx.js';
import { $, say } from './core.js';
import { el } from './notes.js';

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
export let dlgOpen = false, dlgScript = [], dlgIdx = 0, dlgFull = '', dlgPos = 0, dlgTimer = 0, dlgDone = null;
export let dlgChoices = [], dlgGaveReward = false;
const PORT_BG = {
  chairman: '#3c2e4d',
  deptHead: '#27425c',
  hrm: '#5c2c40',
  lead: '#234c49',
  guy: '#2d3f5e',
  glasses: '#4f3a2e',
  lang_potter: '#284a6e',
  lang_troll: '#5e4326',
  npc_livestock_seller: '#6b4728',
  player: '#3a3052',
};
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
function drawDlgPortrait(spriteKind) {
  const cvs = $('dlgPortrait'), wrap = $('dlgPortWrap');
  if (!cvs) return;
  cvs.style.display = 'block';
  if (wrap) wrap.style.background = '#1b2440';
  const ctx = cvs.getContext('2d');
  // canvas 256px cho chân dung nét; phần vẽ bên dưới vẫn tính theo khung 48
  ctx.setTransform(cvs.width / 48, 0, 0, cvs.height / 48, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 48, 48);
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
  ctx.fillStyle = PORT_BG[spriteKind] || '#223052';
  ctx.fillRect(0, 0, 48, 48);
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  ctx.fillRect(0, 0, 48, 12);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.fillRect(0, 38, 48, 10);
  if (typeof HOUSES !== 'undefined' && HOUSES[spriteKind] && (spriteKind.startsWith('npc_') || spriteKind.startsWith('beer_'))) {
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
  if (spr.width === 48) { ctx.drawImage(spr, 6, 2, 36, 32, 2, 4, 44, 39); return; }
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
export function pickDlgChoice(idx) {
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
export function advanceDialogue() {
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
