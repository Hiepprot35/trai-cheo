// bảng ghi chú và nhắc việc
import { G, keys, Notes, dayKey, dueAt } from '../core/data.js';
import { $, say } from './core.js';
import { hideComic } from './dialogue.js';

/* ---------- bảng note ---------- */
const COLORS = ['#fff6dc', '#ffd2dc', '#d3eaff', '#dcf7cf', '#ffeaa8'];
let notes = Notes.load(), pickColor = COLORS[0];
const DAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const byDue = (a, b) => dueAt(a) === dueAt(b) ? b.at - a.at : dueAt(a) < dueAt(b) ? -1 : 1;
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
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
export function closeNotes() { G.modal = false; $('notes').classList.remove('on'); }
export function initNotesControls() {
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
}
