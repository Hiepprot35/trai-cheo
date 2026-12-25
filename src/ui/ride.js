// hoạt cảnh đi tàu và đồng hồ
import { G, keys, dateLabel, SKYK } from '../core/data.js';
import { Garden } from '../systems/garden.js';
import { trainImg } from '../maps/station.js';
import { SFX } from '../systems/sfx.js';
import { $, track_, UI, syncCoinsUI, setText } from './core.js';
import { hideComic } from './dialogue.js';
import { hubOpen, syncHubStats } from './hub.js';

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
  const pk = (player._s || 1) * heroScale();
  const pw = Math.round(player.width * pk);
  const ph = Math.round(player.height * pk);
  const [footX, footY] = heroFoot();
  g.drawImage(player, 106 - Math.round(footX * pk), 96 - Math.round(footY * pk) + bob, pw, ph);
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

let dialHour = -99;
export function hud(awake, total) {
  const h = Math.floor(G.h), m = Math.floor((G.h - h) * 60 / 10) * 10;
  setText($('time'), `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  setText($('date'), dateLabel() + (G.day ? '' : ' · Giáng Sinh'));
  if (awake !== undefined) { UI.awakeText = awake + '/' + total; setText($('awake'), UI.awakeText); }
  setText($('pets'), G.pets);
  setText($('flowers'), Garden.data.harvested);
  syncCoinsUI();
  if (hubOpen) syncHubStats();
  if (document.activeElement !== $('slider')) $('slider').value = G.h;
  if (Math.abs(G.h - dialHour) < 0.02) return;
  dialHour = G.h;
  const g = $('dial').getContext('2d'); g.clearRect(0, 0, 32, 32); g.imageSmoothingEnabled = false;
  const sky = track_(SKYK, G.h).map(Math.round);
  g.fillStyle = `rgb(${sky})`; g.fillRect(2, 2, 28, 28);
  if (G.h > 6.5 && G.h < 18.5) { const px = 16 + Math.cos(((G.h - 6) / 12) * Math.PI + Math.PI) * 11, py = 25 - Math.sin(((G.h - 6) / 12) * Math.PI) * 18; g.fillStyle = '#ffd25a'; g.fillRect(Math.round(px) - 3, Math.round(py) - 3, 6, 6); g.fillStyle = '#fff3b0'; g.fillRect(Math.round(px) - 2, Math.round(py) - 2, 3, 3); }
  else { const ang = ((G.h >= 18.5 ? G.h - 18.5 : G.h + 5.5) / 12) * Math.PI, mx = 16 - Math.cos(ang) * 11, my = 25 - Math.sin(ang) * 18; g.fillStyle = '#e8eefc'; g.fillRect(Math.round(mx) - 3, Math.round(my) - 3, 6, 6); g.fillStyle = `rgb(${sky})`; g.fillRect(Math.round(mx), Math.round(my) - 3, 3, 4); }
  g.fillStyle = '#e9f1f8'; g.fillRect(2, 26, 28, 4);
}
