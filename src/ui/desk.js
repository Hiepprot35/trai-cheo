// khung xem ảnh và bàn làm việc
import { G, keys, dateLabel, SKYK } from '../core/data.js';
import { Economy } from '../systems/progress/economy.js';
import { $, track_, say } from './core.js';
import { hideComic } from './dialogue.js';

export let crownOpen = false;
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
export let viewing = false, viewRaf = 0;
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
export let deskOpen = false, deskRaf = 0, deskMode = 'code', deskOpts = null, deskBusy = 0, deskOnClose = null, saleTopicIdx = 0;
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
export function initDeskControls() {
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
}
