// bản đồ khu vực và thế giới
import { G, keys } from '../core/data.js';
import { $, UI } from './core.js';
import { hideComic } from './dialogue.js';
import { el } from './notes.js';

/* ---------- Bản đồ khu vực hiện tại & Thế giới ---------- */
const WORLD_AREAS = [
  { key: 'World', name: 'Trại Chẻo', desc: 'Chuồng Chẻo, nhà tầng, quán cà phê, vườn hoa & phố đô thị' },
  { key: 'House', name: 'Nhà Chẻo', desc: 'Nhà 2 tầng ấm cúng, giường ngủ & nơi đặt nội thất' },
  { key: 'Cafe', name: 'Quán cà phê', desc: 'Cà phê nóng, bánh ngọt & các bé Chẻo ngồi chơi' },
  { key: 'Market', name: 'Chợ làng', desc: 'Quảng trường chợ, sạp hàng, đài phun nước & suối cạnh bìa rừng' },
  { key: 'Beach', name: 'Bãi biển', desc: 'Đi bộ từ trại theo lối đất phía tây: câu cá, thuyền neo & đảo nhỏ' },
  { key: 'JapanStreet', name: 'Phố cổ Nhật', desc: 'Đường đá, nhà machiya, cổng torii & đèn lồng lúc chiều thu' },
  { key: 'HanoiStreet', name: 'Phố Golden Palace', desc: 'Đại lộ Hà Nội, ba toà tháp (Văn phòng ở sảnh giữa), nhà ống & công trường' },
  { key: 'Kyoto', name: 'Kyoto', desc: 'Đền cổ, gác vàng, tháp năm tầng, lối torii và cầu đỏ bắc qua sông' },
  { key: 'Greece', name: 'Hy Lạp cổ', desc: 'Đền Athena trên đồi đá, nhà hát bậc đá, quảng trường và bến thuyền' },
  { key: 'LondonStreet', name: 'London', desc: 'Big Ben, Tower Bridge, phố gạch đỏ, pub và ga tàu điện ngầm bên sông Thames' },
  { key: 'WildForest', name: 'Rừng Thác', desc: 'Rừng rậm, thác lớn, hang đá, phế tích rêu và thú rừng' },
  { key: 'CloudPeak', name: 'Núi Mây', desc: 'Đi bộ từ Rừng Thác: vách đá, cầu treo, miếu núi và cổ thụ trên đỉnh' },
  { key: 'Graveyard', name: 'Nghĩa địa hoang', desc: '3 tầng phiêu lưu: nghĩa địa, hầm mộ & phế tích đất tro' },
  { key: 'Office', name: 'Văn phòng', desc: 'Trong toà Golden Palace: phòng Chủ tịch, HRM, bàn làm việc & góc YEP' },
  { key: 'Yep', name: 'Tiệc Tết • YEP', desc: 'Lì xì, bốc thăm may mắn, buffet Tết & thi Queen 2026' },
];
export let mapOpen = false, mapRaf = 0;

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

export function renderWorldMapGrid() {
  const grid = $('worldMapGrid');
  if (!grid) return;
  const info = UI.getMapInfo ? UI.getMapInfo() : null;
  const curKey = info?.key || '';
  grid.textContent = '';
  for (const a of WORLD_AREAS) {
    const isCur = a.key === curKey;
    const card = el('div', 'wCard' + (isCur ? ' cur' : ''));
    const areaSrc = typeof UI_ICONS !== 'undefined' ? UI_ICONS['area_' + a.key.toLowerCase()] : null;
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
