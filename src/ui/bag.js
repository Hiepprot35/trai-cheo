// túi đồ và thanh công cụ
import { G, keys } from '../core/data.js';
import { harvestIconCanvas } from '../systems/farm/garden.js';
import { fishIcon } from '../systems/fishing/fishIcons.js';
import { Economy, FOOD, ITEMS } from '../systems/progress/economy.js';
import { Life } from '../systems/progress/life.js';
import { TOOLS, Tool } from '../systems/tools.js';
import { Furniture, FURNITURE, FURN_MAP, drawFurnitureSprite, furnImage } from '../systems/placement/furniture.js';
import { OutdoorDecor, OUTDOOR_ITEMS } from '../systems/placement/outdoorDecor.js';
import { $, UI, syncCoinsUI, say } from './core.js';
import { hideComic } from './dialogue.js';
import { el } from './notes.js';
import { syncHubStats, hubOpen, closeHub } from './hub.js';

/* ---------- Túi đồ dạng ô trượt từ dưới lên (dùng chung cho Drawer & Hub ESC) ---------- */
const BAG_SLOTS = 64;
const ITEM_ICONS = {
  can_water: '💧', grain_bag: '🌾', honey: '🍯', jam: '🍓', milk: '🥛', bouquet: '💐', boba: '🧋', taro_tea: '🧋', band_aid: '🩹', vitamin: '💊', noodle: '🍜', rice_bag: '🍚',
  flower: '🌸',
  egg: '🥚', farm_milk: '🥛', wool: '🧶',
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
    // gói hạt giống in hình quả/củ/hoa rời không dính đất
    g.fillStyle = '#5a3a22'; g.fillRect(4, 1, 16, 22);
    g.fillStyle = '#f4e6c8'; g.fillRect(5, 4, 14, 18);
    g.fillStyle = '#b0834c'; g.fillRect(5, 2, 14, 3); g.fillStyle = '#d6a868'; g.fillRect(5, 2, 14, 1);
    const ic = harvestIconCanvas(id.slice(5));
    g.drawImage(ic, 0, 0, ic.width, ic.height, 4, 5, 16, 16);
    return cvs;
  }
  if (id.startsWith('fish_')) {
    const ic = fishIcon(id);
    g.drawImage(ic, Math.floor((24 - ic.width) / 2), Math.floor((24 - ic.height) / 2));
    return cvs;
  }
  if (id.startsWith('crop_')) {
    // icon pixel quả/củ/hoa rời lấy từ Supplies.png (không dính đất)
    const ic = harvestIconCanvas(id.slice(5));
    g.drawImage(ic, 0, 0, ic.width, ic.height, 2, 2, 20, 20);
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

// đồ đã mua còn nằm trong túi: nội thất và đồ sân vườn (đồ đang bày thì không tính)
function goodsItems() {
  const pick = (list, store, kind) => list.filter(f => store.availableCount(f.id) > 0)
    .map(f => ({ id: `${kind}:${f.id}`, kind, ref: f.id, name: f.name, desc: f.desc, tex: f.tex, qty: store.availableCount(f.id) }));
  return [...pick(FURNITURE, Furniture, 'furn'), ...pick(OUTDOOR_ITEMS, OutdoorDecor, 'yard')];
}
export const bagEntries = () => [...Economy.bagItems(), ...goodsItems()];

function goodsIconEl(it, cls) {
  const wrap = el('span', cls);
  if (it.kind === 'furn' && !FURN_MAP[it.ref].tex) {
    const src = drawFurnitureSprite(it.ref), c = document.createElement('canvas'), k = Math.min(1, 24 / src.width, 24 / src.height);
    c.width = 24; c.height = 24; c.className = 'itemPix';
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(src, Math.round((24 - src.width * k) / 2), Math.round((24 - src.height * k) / 2), Math.round(src.width * k), Math.round(src.height * k));
    wrap.append(c);
  } else {
    const img = el('img', 'itemPix');
    img.src = it.kind === 'furn' ? furnImage(FURN_MAP[it.ref]).src : typeof HOUSES !== 'undefined' ? HOUSES[it.tex] || '' : '';
    img.alt = it.name;
    img.style.objectFit = 'contain';
    wrap.append(img);
  }
  return wrap;
}
const entryIcon = (it, cls) => it.kind ? goodsIconEl(it, cls) : makeItemIconEl(it.id, cls);

export function makeItemIconEl(id, cls) {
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

const closeHubIfOpen = () => { if (hubOpen) closeHub(); };

export let bagOpen = false, selectedBagId = null, selectedBarIdx = -1;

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

export function renderBagView(gridId, detailId, capId) {
  const grid = $(gridId), detail = $(detailId), cap = $(capId);
  if (!grid || !detail) return;
  const items = bagEntries();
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
      slot.append(entryIcon(it, 'bagIcon'));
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
  ico.append(entryIcon(sel, ''));
  const info = el('div', 'bagDetailInfo');
  if (sel.kind) {
    const furn = sel.kind === 'furn', place = furn ? UI.placeFurniture : UI.placeDecor;
    info.append(el('b', '', `${sel.name} × ${sel.qty}`), el('small', '', `${furn ? 'Nội thất' : 'Đồ sân vườn'} · ${sel.desc}`));
    left.append(ico, info);
    const btn = el('button', 'btn', place ? 'Đặt' : furn ? (FURN_MAP[sel.ref].gh ? 'Vào nhà kính để đặt' : 'Về nhà để đặt') : 'Ra sân để đặt');
    btn.disabled = !place;
    btn.onclick = () => { closeBag(); closeHubIfOpen(); place(sel.ref); };
    detail.append(left, btn);
    return;
  }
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
  const holdBtn = el('button', 'btn', 'Cầm trên tay');
  holdBtn.onclick = () => { Tool.select(sel.id); closeBag(); closeHubIfOpen(); };
  const acts = el('div', 'bdAct');
  detail.append(left, acts);
  if (!FOOD[sel.id]) return acts.append(holdBtn, sellBtn);
  const [no, heal] = FOOD[sel.id];
  const eatBtn = el('button', 'btn', `Ăn +${no || heal} ${no ? 'no' : 'máu'}`);
  eatBtn.onclick = () => {
    say(Life.eat(sel.id).msg, 2200);
    renderBag();
  };
  acts.append(holdBtn, eatBtn, sellBtn);
}

// icon thanh công cụ (assets/codixel_tools), thiếu thì trả null để dùng hình cũ
function toolIcon(id) {
  const src = typeof UI_ICONS !== 'undefined' ? UI_ICONS['tool_' + id] : null;
  if (!src) return null;
  const img = el('img', 'toolPix');
  img.src = src;
  img.alt = '';
  return img;
}

export function renderHotbar() {
  const bar = $('bar'); if (!bar) return;
  const items = bagEntries();
  bar.textContent = '';
  Tool.validate();

  // ô công cụ và đồ: chạm để chọn, chạm lại ô đang chọn để dùng (cho màn cảm ứng)
  Tool.slots().forEach((t, i) => {
    if (i === TOOLS.length) bar.appendChild(el('div', 'barSep'));
    const s = el('div', 'slot act' + (t.id === Tool.current ? ' on' : ''));
    s.title = i < 9 ? `${t.label} (phím ${i + 1}), bấm E để dùng` : `${t.label}, bấm E để dùng`;
    s.dataset.name = t.label;
    if (i < 9) s.append(el('i', '', String(i + 1)));
    const pix = !t.item && toolIcon(t.id);
    if (t.item) {
      s.append(makeItemIconEl(t.id, 'sico'), el('span', 'sqty', String(t.qty)));
    } else if (pix) {
      s.append(pix);
    } else if (t.emoji) {
      s.append(el('span', 'sico', t.emoji));
    } else {
      const c = document.createElement('canvas');
      const ic = icon(t.icon);
      c.width = ic.width; c.height = ic.height;
      c.getContext('2d').drawImage(ic, 0, 0);
      s.append(c);
    }
    s.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (t.id === Tool.current) { if (!UI.beforeUse?.()) UI.act('use'); } else Tool.select(t.id);
    });
    bar.appendChild(s);
  });

  bar.appendChild(el('div', 'barSep'));

  // 1 nút mở duy nhất túi đồ 64 ô nhỏ
  const bagBtn = el('div', 'slot bagBtn' + (bagOpen ? ' on' : ''));
  bagBtn.title = `Mở túi đồ (${items.length}/${BAG_SLOTS} ô) — phím I`;
  let bc = toolIcon('bag');
  if (!bc) { bc = document.createElement('canvas'); drawBagIconCanvas(bc); }
  bagBtn.append(el('i', '', 'I'), bc);
  if (items.length > 0) bagBtn.append(el('span', 'sqty', String(items.length)));
  bagBtn.addEventListener('pointerdown', e => { e.preventDefault(); toggleBag(); });
  bar.appendChild(bagBtn);
}

export function renderBag() {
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
  renderHotbar();
}
export function toggleBag() {
  if (bagOpen) closeBag();
  else openBag();
}
