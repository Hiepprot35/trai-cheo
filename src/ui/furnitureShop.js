// Một bảng danh mục, ba ngữ cảnh:
//   'shop'    tiệm nội thất: chỉ mua, đồ vào túi
//   'home'    đang ở trong nhà: xem chỗ rồi mua & đặt, hoặc đặt đồ trong túi
//   'builder' xưởng thợ mộc: mua công trình, mua & bày đồ sân vườn
import { G, keys } from '../core/data.js';
import { Economy } from '../systems/progress/economy.js';
import { Furniture, FURNITURE, FURN_CATS, FURN_MAP, drawFurnitureSprite, furnImage } from '../systems/placement/furniture.js';
import { OutdoorDecor, OUTDOOR_ITEMS, OUTDOOR_CATS, OUTDOOR_MAP } from '../systems/placement/outdoorDecor.js';
import { BUILDINGS, BUILDING_MAP, BuildingStore, footCols, FOOT_ROWS } from '../systems/placement/buildings.js';
import { GH_FLOORS } from '../systems/placement/greenhouseItems.js';
import { ghFloor, ownsFloor, buyFloor, useFloor } from '../systems/farm/greenhouse.js';
import { $, syncCoinsUI, say } from './core.js';
import { hideComic } from './dialogue.js';
import { el } from './notes.js';

// đồ nhà kính là ảnh có sẵn: vẽ khi tải xong, phóng số nguyên cho nét
const drawTex = (cvs, def, cx, by, maxW, maxH, maxK) => {
  const im = furnImage(def), go = () => {
    const k = Math.max(1, Math.min(maxK, Math.floor(Math.min(maxW / im.naturalWidth, maxH / im.naturalHeight)))) , fit = Math.min(1, maxW / im.naturalWidth, maxH / im.naturalHeight);
    const s = fit < 1 ? fit : k, g = cvs.getContext('2d'), dw = Math.round(im.naturalWidth * s), dh = Math.round(im.naturalHeight * s);
    g.imageSmoothingEnabled = false;
    g.drawImage(im, Math.round(cx - dw / 2), Math.round(by - dh), dw, dh);
  };
  if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true });
};
const furnPreviewCanvas = id => {
  if (FURN_MAP[id].tex) {
    const cvs = document.createElement('canvas');
    cvs.width = 48; cvs.height = 48;
    drawTex(cvs, FURN_MAP[id], 24, 47, 46, 46, 2);
    return cvs;
  }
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

export let furnOpen = false, furnMode = 'indoor', furnCat = 'all', furnSelId = FURNITURE[0].id, furnOpts = null;
let furnCtx = 'home', floorSelId = GH_FLOORS[0].id;

const HEADS = {
  shop: ['🛋️', 'TIỆM NỘI THẤT', 'Mua mang về: đồ vào túi, về nhà mở túi để đặt'],
  home: ['🏠', 'MUA & ĐẶT NỘI THẤT', 'Đang ở trong nhà: xem chỗ trước rồi mới chốt mua'],
  builder: ['🔨', 'CỬA HÀNG NHÀ', 'Mua cả công trình rồi tự chọn chỗ dựng'],
  greenhouse: ['🪴', 'BÀY BIỆN NHÀ KÍNH', 'Mua & đặt đồ, hoặc đặt đồ trong túi'],
};

const fitCanvas = (src, w, h) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const k = Math.min(w / src.width, h / src.height, 2);
  g.drawImage(src, Math.round((w - src.width * k) / 2), Math.round(h - src.height * k), Math.round(src.width * k), Math.round(src.height * k));
  return c;
};

function setTabs(tabsEl, cats, countOf) {
  tabsEl.textContent = '';
  const tab = (label, on, run) => {
    const b = el('button', 'fsTab' + (on ? ' on' : ''), label);
    b.type = 'button';
    b.onclick = run;
    tabsEl.appendChild(b);
  };
  if (furnCtx === 'builder') {
    tab('🏠 Công trình', furnMode === 'build', () => { furnMode = 'build'; furnSelId = BUILDINGS[0].id; renderFurnShop(); });
    tab('🌳 Sân vườn', furnMode === 'outdoor', () => { furnMode = 'outdoor'; furnCat = 'all'; furnSelId = OUTDOOR_ITEMS[0].id; renderFurnShop(); });
  }
  if (!cats) return;
  if (furnCtx === 'builder') {
    const sep = el('span', '', '│');
    sep.style.opacity = '0.35'; sep.style.padding = '0 4px'; sep.style.alignSelf = 'center';
    tabsEl.append(sep);
  }
  for (const c of cats) tab(`${c.label} (${countOf(c)})`, furnCat === c.id, () => { furnCat = c.id; renderFurnShop(); });
}

function renderBuildings() {
  setTabs($('fsTabs'), null);
  if (!BUILDING_MAP[furnSelId]) furnSelId = BUILDINGS[0].id;
  const grid = $('fsGrid');
  grid.textContent = '';
  for (const b of BUILDINGS) {
    const card = el('div', 'fsItem' + (b.id === furnSelId ? ' on' : ''));
    const stage = el('div', 'fsStage');
    stage.append(fitCanvas(furnOpts.thumb(b.tex), 80, 60));
    const n = BuildingStore.count(b.id);
    if (n) stage.append(el('span', 'fsBadge placed', `Đã dựng ${n}`));
    card.append(stage, el('div', 'fsName', b.name), el('span', 'fsTag', `${b.price} Xu`));
    card.onclick = () => { furnSelId = b.id; renderFurnShop(); };
    grid.appendChild(card);
  }

  const b = BUILDING_MAP[furnSelId], detail = $('fsDetail');
  detail.textContent = '';
  const wrap = el('div', 'fsRoomWrap'), stage = fitCanvas(furnOpts.thumb(b.tex), 200, 120);
  stage.id = 'fsRoomCanvas';
  wrap.append(stage);
  const head = el('div', 'fsDHead'), left = el('div');
  left.append(el('b', '', b.name), el('span', 'fsCatPill', 'Công trình'));
  head.append(left, el('span', 'fsDPrice', `${b.price} Xu`));
  const specs = el('div', 'fsSpecs');
  const spec = (v, k) => { const d = el('div', 'fsSpec'); d.append(el('b', '', v), k); specs.append(d); };
  spec(`${footCols(b.tex)} × ${FOOT_ROWS} ô`, 'Móng nhà');
  spec(b.use === 'home' ? 'Vào được nhà' : b.use === 'silo' ? 'Mở kho thóc' : b.use === 'cafe' || b.use?.startsWith('shop:') ? 'Vào được quán' : 'Công trình ngoài sân', 'Công dụng');
  spec(`${BuildingStore.count(b.id)}${b.limit ? ' / ' + b.limit : ''} căn`, 'Đã dựng');
  const acts = el('div', 'fsActions');
  const standing = b.unique && furnOpts.standing?.(b.tex);
  const full = standing || BuildingStore.atLimit(b.id), poor = Economy.coins < b.price;
  const buy = el('button', 'btn fsBuyBtn', standing ? 'Căn này đang có trên map' : full ? 'Đã có rồi' : poor ? `Cần ${b.price} Xu` : `Mua & chọn chỗ đặt (${b.price} Xu)`);
  buy.type = 'button';
  buy.disabled = full || poor;
  buy.onclick = () => { closeFurnitureShop(); furnOpts.onBuild(b.id); };
  acts.append(buy);
  detail.append(wrap, head, el('p', 'fsDDesc', b.desc), specs, acts);
  $('fsSummary').textContent = `Đã dựng ${BuildingStore.list().length} công trình · Xu chỉ bị trừ khi bạn đặt xuống`;
}


// một khung cắt đúng cỡ 1x từ ảnh phòng nhà kính, để xem mặt nền
const floorCanvas = (def, w, h, sx, sy, after) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const im = furnImage(def), go = () => {
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(im, sx, sy, w, h, 0, 0, w, h);
    after?.(g);
  };
  if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true });
  return c;
};

// kiểu nền nhà kính: mua một lần, lúc nào đứng trong nhà kính cũng đổi qua lại được
function renderFloors() {
  if (!GH_FLOORS.some(f => f.id === floorSelId)) floorSelId = GH_FLOORS[0].id;
  const inGh = furnCtx === 'greenhouse', current = ghFloor().id;
  const price = f => (ownsFloor(f.id) ? (f.id === current ? 'Đang lát' : 'Đã có') : `${f.price} Xu`);
  const grid = $('fsGrid');
  grid.textContent = '';
  for (const f of GH_FLOORS) {
    const card = el('div', 'fsItem' + (f.id === floorSelId ? ' on' : ''));
    const stage = el('div', 'fsStage');
    stage.append(floorCanvas(f, 80, 48, 140, 104));
    card.append(stage, el('div', 'fsName', f.name), el('span', 'fsTag', price(f)));
    card.onclick = () => { floorSelId = f.id; renderFurnShop(); };
    grid.appendChild(card);
  }

  const f = GH_FLOORS.find(x => x.id === floorSelId), owned = ownsFloor(f.id), detail = $('fsDetail');
  detail.textContent = '';
  const wrap = el('div', 'fsRoomWrap');
  const view = floorCanvas(f, 200, 120, 108, 24, g => {
    const pup = dogSprite('sit', 'right', 0, 1, false, false, 0);
    g.drawImage(pup.c, 28, 102 - pup.c.height);
  });
  view.id = 'fsRoomCanvas';
  wrap.append(view);
  const head = el('div', 'fsDHead'), left = el('div');
  left.append(el('b', '', f.name), el('span', 'fsCatPill', 'Nền nhà kính'));
  head.append(left, el('span', 'fsDPrice', price(f)));

  const acts = el('div', 'fsActions'), poor = !owned && Economy.coins < f.price;
  const label = f.id === current && inGh ? 'Đang lát nền này'
    : owned ? (inGh ? 'Lát nền này' : 'Đã có · vào nhà kính để lát')
    : poor ? `Cần ${f.price} Xu`
    : inGh ? `Mua & lát (${f.price} Xu)` : `Mua (${f.price} Xu)`;
  const b = el('button', 'btn fsBuyBtn', label);
  b.type = 'button';
  b.disabled = poor || (owned && (!inGh || f.id === current));
  b.onclick = () => {
    const res = owned ? { ok: true, msg: `Đã lát nền ${f.name.toLowerCase()}.` } : buyFloor(f.id, Economy);
    if (res.ok && inGh) { useFloor(f.id); furnOpts?.onFloor?.(); }
    say(res.msg, 2600);
    syncCoinsUI();
    renderFurnShop();
  };
  acts.append(b);
  detail.append(wrap, head, el('p', 'fsDDesc', f.desc), acts);
  $('fsSummary').textContent = inGh ? `Đang lát: ${ghFloor().name}` : 'Nền mua xong được giữ sẵn, vào nhà kính bấm G để lát';
}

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
  if (f.tex) {                                          // đồ nhà kính: xem trước trên nền nhà kính
    const room = furnImage({ tex: 'gh_room' }), paint = () => {
      g.imageSmoothingEnabled = false;
      g.drawImage(room, 140, 0, W, H, 0, 0, W, H);
      E_(g, W / 2 + 8, 97, Math.min(48, Math.round(f.w * 0.8)), 6, 'rgba(58,31,12,0.25)');
      const pup = dogSprite('sit', 'right', 0, 1, false, false, 0);
      g.drawImage(pup.c, 28, 102 - pup.c.height);
      drawTex(cvs, f, W / 2 + 8, 98, 130, 90, 2);
    };
    if (room.complete && room.naturalWidth) paint(); else room.addEventListener('load', paint, { once: true });
    return;
  }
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
  const [icon, title, sub] = HEADS[furnCtx], box = $('furnShop');
  box.querySelector('.fsSign').textContent = icon;
  box.querySelector('.fsBrand b').textContent = title;
  box.querySelector('.fsBrand small').textContent = sub;
  box.setAttribute('aria-label', title);
  const buildTab = furnMode === 'build';
  // nút gỡ, thu dọn chỉ có nghĩa ở nơi bày được đồ
  box.querySelector('.fsFootActs').style.display = furnCtx === 'shop' || buildTab ? 'none' : '';
  if (buildTab) return renderBuildings();
  const isOut = furnMode === 'outdoor';
  // đang ở trong nhà thì không bày đồ nhà kính; ở nhà kính thì đồ nhà kính lên đầu
  const inHome = furnCtx === 'home', inGh = furnCtx === 'greenhouse';
  const furnList = inHome ? FURNITURE.filter(x => !x.gh) : inGh ? [...FURNITURE.filter(x => x.gh), ...FURNITURE.filter(x => !x.gh)] : FURNITURE;
  const ITEMS_LIST = isOut ? OUTDOOR_ITEMS : furnList;
  const CATS_LIST = isOut ? OUTDOOR_CATS : inHome ? FURN_CATS.filter(c => c.id !== 'garden') : FURN_CATS;
  const MAP = isOut ? OUTDOOR_MAP : FURN_MAP;
  const STORE = isOut ? OutdoorDecor : Furniture;
  const totalOwned = ITEMS_LIST.reduce((s, f) => s + STORE.ownedCount(f.id), 0);
  const here = isOut ? STORE.data.placed : STORE.data.placed.filter(p => (p.floor === 'gh') === inGh);
  const totalPlaced = here.length;

  if (furnCat === 'garden' && inHome) furnCat = 'all';
  let cats = furnCtx === 'shop' ? CATS_LIST.filter(c => c.id !== 'placed') : CATS_LIST;
  // mục nền chỉ có ở tiệm và trong nhà kính
  if (furnCtx === 'shop' || inGh) {
    const at = cats.findIndex(c => c.id === 'garden') + 1;
    cats = [...cats.slice(0, at), { id: 'floor', label: 'Nền' }, ...cats.slice(at)];
  }
  setTabs($('fsTabs'), cats, c => c.id === 'all' ? ITEMS_LIST.length : c.id === 'floor' ? GH_FLOORS.length : c.id === 'placed' ? totalPlaced : ITEMS_LIST.filter(f => f.cat === c.id).length);
  if (furnCat === 'floor') {
    renderFloors();
    syncFootActs(isOut, inGh, totalPlaced);
    return;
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
      grid.appendChild(el('div', 'fsEmpty', isOut ? 'Ngoài map chưa bày cây/đèn nào. Chọn mục "Tất cả" để mua và trang trí nhé!' : inGh ? 'Nhà kính đang trống. Chọn mục "Tất cả" để mua và bày đồ nhé!' : 'Trong Nhà Chẻo chưa bày món nội thất nào. Chọn mục "Tất cả" để mua và trang trí nhé!'));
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
    const f = ITEMS_LIST.find(x => x.id === furnSelId) || ITEMS_LIST[0];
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
    if (f.cells) s2.firstChild.textContent = `Trồng ${f.cells.length} cây`;
    else if (f.slots) s2.firstChild.textContent = `Kê ${f.slots.length} chậu`;
    else if (f.wall) s2.firstChild.textContent = 'Treo vách sau';
    else if (f.small && furnCtx !== 'home') s2.firstChild.textContent = 'Kê lên kệ được';
    specs.append(s1, s2, s3, s4);

    const acts = el('div', 'fsActions'), poor = Economy.coins < f.price;
    const button = (cls, label, disabled, run) => {
      const b = el('button', 'btn ' + cls, label);
      b.type = 'button'; b.disabled = disabled; b.onclick = run;
      acts.append(b);
    };
    const leave = run => () => { closeFurnitureShop(); run?.(f.id); };
    if (furnCtx === 'home' || furnCtx === 'greenhouse') {
      button('fsBuyBtn', poor ? `Cần ${f.price} Xu` : `Xem chỗ đặt & mua (${f.price} Xu)`, poor, leave(furnOpts?.onBuyPlace));
      button('fsPlaceBtn', avail > 0 ? `Đặt từ túi (${avail})` : 'Trong túi chưa có', avail <= 0, leave(furnOpts?.onPlace));
    } else {
      button('fsBuyBtn', poor ? `Cần ${f.price} Xu` : furnCtx === 'shop' ? `Mua bỏ vào túi (${f.price} Xu)` : `Mua (${f.price} Xu)`, poor, () => {
        const res = STORE.buy(f.id, Economy);
        say(res.msg, 2600);
        renderFurnShop();
      });
      // gạch lát cần nhiều ô: mua sỉ một lần
      if (isOut && f.autoTile) button('fsBuyBtn', `Mua 10 ô (${f.price * 10} Xu)`, Economy.coins < f.price * 10, () => {
        say(STORE.buy(f.id, Economy, 10).msg, 2600);
        renderFurnShop();
      });
      if (isOut) button('fsPlaceBtn', avail > 0 ? 'Đặt ra map' : 'Chưa có sẵn', avail <= 0, leave(furnOpts?.onPlaceOutdoor));
    }

    detail.append(roomWrap, head, el('p', 'fsDDesc', f.desc), specs, acts);
  }

  if ($('fsSummary')) $('fsSummary').textContent = furnCtx === 'shop'
    ? `Đã sở hữu ${totalOwned} món · Đồ mua xong nằm trong túi (I), về nhà đặt`
    : isOut
    ? `Ngoài trời: Đã sở hữu ${totalOwned} món · Đang bày ${totalPlaced} món trên bản đồ`
    : `Đã sở hữu ${totalOwned} món · Đang bày ${totalPlaced} món trong ${inGh ? 'nhà kính' : 'Nhà Chẻo'}`;
  syncFootActs(isOut, inGh, totalPlaced);
}

// hai nút ở chân bảng: gỡ từng món và thu dọn tất cả
function syncFootActs(isOut, inGh, totalPlaced) {
  if ($('fsRemoveBtn')) {
    $('fsRemoveBtn').disabled = totalPlaced <= 0;
    if (!$('fsRemoveBtn').dataset.label) $('fsRemoveBtn').dataset.label = $('fsRemoveBtn').textContent;
    $('fsRemoveBtn').textContent = inGh ? 'Dời / cất đồ' : $('fsRemoveBtn').dataset.label;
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
  const ctx = opts.ctx || 'home';
  if (ctx !== furnCtx || furnCat === 'placed') {
    furnCtx = ctx;
    furnMode = ctx === 'builder' ? 'build' : 'indoor';
    furnCat = 'all';
    furnSelId = ctx === 'builder' ? BUILDINGS[0].id : ctx === 'greenhouse' ? FURNITURE.find(x => x.gh).id : FURNITURE[0].id;
  }
  furnOpen = true; G.modal = true; hideComic(); keys.clear(); G.joy = { x: 0, y: 0 };
  renderFurnShop();
  if ($('furnShop')) $('furnShop').classList.add('on');
  // mở lại thì về đầu danh sách (đặt sau khi bảng đã hiện)
  for (const e of document.querySelectorAll('#furnShop .fsBody, #furnShop .fsShelf')) e.scrollTop = 0;
}
export function closeFurnitureShop() {
  if (!furnOpen) return;
  furnOpen = false; G.modal = false;
  if ($('furnShop')) $('furnShop').classList.remove('on');
}
