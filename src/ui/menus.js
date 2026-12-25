// menu quán, hạt giống và các cửa hàng
import { G, keys } from '../core/data.js';
import { harvestIconCanvas, growFor } from '../systems/garden.js';
import { Economy, ITEMS, OUTFIT_PRICES, DOG_PRICE, DOG_TYPES, LIVESTOCK_TYPES } from '../systems/economy.js';
import { Quests } from '../systems/quest.js';
import { Ranch, typeOfKind } from '../systems/ranchStore.js';
import { $, syncCoinsUI, say } from './core.js';
import { hideComic } from './dialogue.js';
import { el } from './notes.js';
import { makeItemIconEl } from './bag.js';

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
  for (const s of seeds) {
    const card = el('div', 'seedCard');
    const sq = el('div', 'seedSq');
    const cvs = document.createElement('canvas');
    cvs.width = 24; cvs.height = 24;
    const ctx = cvs.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const ic = harvestIconCanvas(s.kind);
    ctx.drawImage(ic, 0, 0, ic.width, ic.height, 2, 2, 20, 20);
    sq.append(cvs);

    const info = el('div', 'seedInfo');
    const meta = el('div', 'seedMeta');
    const untill = s.kind === '__untill__';
    // nhãn theo đúng thứ nhận được khi thu hoạch: lúa ra thóc, cây khác ra nông sản bán được
    if (!untill) {
      meta.append(
        el('span', 'seedPrice', s.grain ? `+${s.grain} Thóc` : `Bán +${ITEMS['crop_' + s.kind].sell} Xu`),
        el('span', 'seedTime', `Chín ${fmtGrowSec(growFor(s.kind)[1])}`)
      );
    }
    const btn = el('button', 'btn', untill ? 'Vun' : 'Trồng');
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
      // gà, bò, cừu: ghi sĩ số từng chuồng cùng loại
      const type = typeOfKind(t.kind), full = !!type && !Ranch.pick(type);
      const desc = type ? `${t.desc} · ${Ranch.buildings(type).map(b => `${Ranch.label(b.buildingId)}: ${Ranch.tag(b)}`).join(', ')}` : t.desc;
      const prev = el('div', 'shopPrev');
      prev.append(animalPreviewCanvas(t.kind));
      const short = !full && Economy.coins < t.price;
      const b = el('button', 'btn', full ? 'Chuồng đầy' : short ? `Cần ${pTxt} Xu` : `Mua ${t.name.split(' ')[0]}`);
      b.disabled = short;
      b.onclick = () => {
        const res = Ranch.buy(t.kind);
        if (!res.ok) { say(res.msg, 2800); return; }
        if (onBuy) onBuy(res);
        render();
      };
      card.append(
        prev,
        el('b', '', t.name),
        el('div', 'sd', desc),
        el('div', 'shopPrice', `${pTxt} Xu`),
        b
      );
      list.appendChild(card);
    }
  };
  render();
  $('menu').classList.add('on');
}

export function closeMenu() { if (!menuOpen) return; menuOpen = false; G.modal = false; setMenuMode(false); $('menu').classList.remove('on'); }
