// Nông trại: vẽ ô đất, cây theo giai đoạn và icon nông sản (không giữ trạng thái vườn).
import { resolveSeed } from './seeds.js';

// ô đất đã cuốc: mép tối khi bên cạnh là đất chưa cuốc, luống nổi theo hàng, ướt thì sẫm hơn
let soilSheet = null;      // soil_tiles: 16 cột theo mask, hàng khô và hàng ướt

let treeSoilSheet = null;  // soil_trees: đất gốc cây ăn quả (assets/codixel_soil/export.cjs)

const TREE_SOIL = ['apple_tree', 'plum_tree', 'lemon_tree', 'coconut_tree', 'banana_tree'], TS_W = 56, TS_H = 80;

let youngWheatSheet = null;

let ripeWheatSheet = null;

const soilCache = {};

export function setSoilSheet(img) {
  soilSheet = img;
  for (const k of Object.keys(soilCache)) delete soilCache[k];
}

export function setTreeSoilSheet(img) {
  treeSoilSheet = img;
  for (const k of Object.keys(soilCache)) delete soilCache[k];
  cache.clear();
}

// vạt đất dưới gốc cây đã lớn (stage 1, 2): vẽ sát mặt đất, thay cho ô cuốc vuông.
// Ảnh 56×80, đáy khung cây của plantCanvas nằm cao hơn đáy ảnh 8px.
export function treeSoil(kind, stage) {
  const key = `tree_${kind}_${stage}`;
  if (soilCache[key]) return soilCache[key];
  const [c, x] = mk(TS_W, TS_H), col = TREE_SOIL.indexOf(kind);
  if (!treeSoilSheet || col < 0) return c;
  x.drawImage(treeSoilSheet, col * TS_W, (stage - 1) * 2 * TS_H, TS_W, TS_H, 0, 0, TS_W, TS_H);
  return (soilCache[key] = c);
}

export function setWheatSheets(youngImg, ripeImg) {
  youngWheatSheet = youngImg;
  ripeWheatSheet = ripeImg;
  cache.clear();
}

export function soilTile(mask, wet) {
  const key = mask + (wet ? 'w' : 'd') + (soilSheet ? 's' : 'p');
  if (soilCache[key]) return soilCache[key];
  const [c, x] = mk(16, 16);
  if (soilSheet) {
    // mép, góc bo đã vẽ sẵn trong soil_tiles (assets/codixel_soil)
    x.drawImage(soilSheet, mask * 16, wet ? 16 : 0, 16, 16, 0, 0, 16, 16);
    return soilCache[key] = c;
  }
  // chưa tải được ảnh: vẽ tạm ô đất phẳng
  const dark = wet ? '#33210f' : '#5a3a20', light = wet ? '#5e4129' : '#94653d', edge = '#2f1f12';
  R(x, wet ? '#4a3220' : '#7a5232', 0, 0, 16, 16);
  for (let y = 1; y < 16; y += 4) { R(x, dark, 0, y + 2, 16, 1); R(x, light, 0, y, 16, 1); }
  if (!(mask & 1)) R(x, edge, 0, 0, 16, 1);
  if (!(mask & 4)) R(x, edge, 0, 15, 16, 1);
  if (!(mask & 8)) R(x, edge, 0, 0, 1, 16);
  if (!(mask & 2)) R(x, edge, 15, 0, 1, 16);
  return soilCache[key] = c;
}

let dropCanvas = null;

export function dropIcon() {
  if (dropCanvas) return dropCanvas;
  const [c, x] = mk(7, 9);
  R(x, '#2b5d86', 3, 0, 1, 1); R(x, '#2b5d86', 2, 1, 3, 1); R(x, '#2b5d86', 1, 3, 5, 4); R(x, '#2b5d86', 2, 7, 3, 1);
  R(x, '#6cc0f0', 3, 1, 1, 1); R(x, '#6cc0f0', 2, 3, 3, 4); R(x, '#a8e2ff', 2, 3, 1, 2);
  return dropCanvas = c;
}

let flowerSheet = null;

let cropSheet = null;

let plantsSheet = null;

let suppliesSheet = null;

const cache = new Map();

const iconCache = new Map();

export function setFlowerSheet(img) {
  flowerSheet = img;
  cache.clear();
}

export function setCropSheet(img) {
  cropSheet = img;
  cache.clear();
}

export function setPlantsSheet(img) {
  plantsSheet = img;
  cache.clear();
  iconCache.clear();
}

export function setSuppliesSheet(img) {
  suppliesSheet = img;
  iconCache.clear();
}

// Plants.png vẽ sẵn mảng đất đỏ (đúng hai màu này) dưới mỗi gốc cây, lệch với đất ruộng, luống và chậu
const SHEET_SOIL = [[0x85, 0x47, 0x38], [0x6c, 0x38, 0x33]];

const isSheetSoil = (d, i) => SHEET_SOIL.some(([r, g, b]) => Math.abs(d[i] - r) < 4 && Math.abs(d[i + 1] - g) < 4 && Math.abs(d[i + 2] - b) < 4);

function eraseSheetSoil(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) if (img.data[i + 3] && isSheetSoil(img.data, i)) img.data[i + 3] = 0;
  ctx.putImageData(img, 0, 0);
}

// Cắt gọn vùng pixel trong sheet rồi vẽ sắc nét căn giữa-đáy vào canvas (w × h).
// soil: 'keepBox' xoá đất sau khi đo khung (cây giữ nguyên cỡ và chỗ đứng), 'trim' xoá trước (icon căn theo thân lá)
function drawTrimmedRect(ctx, img, sx, sy, sw, sh, dstW, dstH, alignBottom = true, soil = null) {
  const [tmp, tx] = mk(sw, sh);
  tx.imageSmoothingEnabled = false;
  tx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  if (soil === 'trim') eraseSheetSoil(tx, sw, sh);
  const imgData = tx.getImageData(0, 0, sw, sh).data;
  let minX = sw, minY = sh, maxX = -1, maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (imgData[(y * sw + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) return false;
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const pad = alignBottom ? 1 : 2;
  const scale = Math.min((dstW - pad) / bw, (dstH - pad) / bh);
  const clamped = alignBottom ? Math.min(1, scale) : Math.min(1.6, scale);
  const dw = Math.max(1, Math.round(bw * clamped));
  const dh = Math.max(1, Math.round(bh * clamped));
  const dx = Math.round((dstW - dw) / 2);
  const dy = alignBottom ? (dstH - 1 - dh) : Math.round((dstH - dh) / 2);
  if (soil === 'keepBox') eraseSheetSoil(tx, sw, sh);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, minX, minY, bw, bh, dx, dy, dw, dh);
  return true;
}

// Icon quả/củ/hoa rời KHÔNG dính đất (ưu tiên cắt từ Supplies.png)
export function harvestIconCanvas(kind) {
  const key = `${kind}_${suppliesSheet ? 1 : 0}_${plantsSheet ? 1 : 0}`;
  if (iconCache.has(key)) return iconCache.get(key);
  const def = resolveSeed(kind);
  const [c, x] = mk(20, 20);
  if (def && def.iconRect && suppliesSheet) {
    const [sx, sy, sw, sh] = def.iconRect;
    if (drawTrimmedRect(x, suppliesSheet, sx, sy, sw, sh, 20, 20, false)) {
      iconCache.set(key, c);
      return c;
    }
  }
  if (def && def.plantRects && plantsSheet) {
    const [sx, sy, sw, sh] = def.plantRects[2];
    if (drawTrimmedRect(x, plantsSheet, sx, sy, sw, sh, 20, 20, false, 'trim')) {
      iconCache.set(key, c);
      return c;
    }
  }
  // Fallback: dùng stage 2
  const fallback = plantCanvas(kind, 2);
  x.imageSmoothingEnabled = false;
  x.drawImage(fallback, 0, 0, fallback.width, fallback.height, 1, 0, 18, 20);
  iconCache.set(key, c);
  return c;
}

// đất dưới gốc cây rau: giữ dáng mô đất vẽ sẵn trong Plants.png, tô lại cho khớp màu ô cuốc
const MOUND = ['#462b1e', '#5a3428', '#744a33', '#8c5e3c', '#a47450'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));

function dressSoil(tx, w, h, wet) {
  const src = tx.getImageData(0, 0, w, h).data, W = w + 4, H = h + 1;
  const type = new Uint8Array(W * H), rgba = new Uint8ClampedArray(W * H * 4);    // 1 cây, 2 đất, 3 đất bóng
  let lo = w, hi = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, j = y * W + x + 2;
    if (!src[i + 3]) continue;
    rgba.set(src.subarray(i, i + 4), j * 4);
    type[j] = isSheetSoil(src, i) ? (Math.abs(src[i] - SHEET_SOIL[1][0]) < 4 ? 3 : 2) : 1;
    if (type[j] > 1) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
  }
  if (hi - lo < 18) {                                     // mô nhỏ: nới 1px mỗi bên để không lẫn vào luống
    const base = type.slice();
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W; x++) {
      const j = y * W + x;
      if (!base[j] && ((x > 0 && base[j - 1] > 1) || (x < W - 1 && base[j + 1] > 1))) type[j] = 2;
    }
  }
  const solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && type[y * W + x] > 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const j = y * W + x;
    if (type[j] < 2) continue;
    let k = type[j] === 3 ? 2 : 3;
    if (!solid(x, y - 1) || !solid(x - 1, y)) k = 4;      // gờ bắt sáng trên trái
    if (!solid(x + 1, y)) k = 1;
    if (!solid(x, y + 1)) k = 0;                          // chân mô
    const c = MOUND[k];
    rgba.set(wet ? [c[0] * 0.68, c[1] * 0.68, c[2] * 0.76, 255] : [c[0], c[1], c[2], 255], j * 4);
  }
  const [out, ox] = mk(W, H);
  ox.putImageData(new ImageData(rgba, W, H), 0, 0);
  return out;
}

// khung cắt theo phần có hình (tính cả mô đất gốc)
function cropPlant(img, [sx, sy, sw, sh]) {
  const [tmp, tx] = mk(sw, sh);
  tx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  const d = tx.getImageData(0, 0, sw, sh).data;
  let x0 = sw, y0 = sh, x1 = -1, y1 = -1;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (d[(y * sw + x) * 4 + 3]) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x1 < 0) return null;
  const [c, cx] = mk(x1 - x0 + 1, y1 - y0 + 1);
  cx.drawImage(tmp, -x0, -y0);
  return [c, cx];
}

// cây rau và cây non. soil: 'farm' | 'wet' (mô đất tô lại, khung 28×28, đáy là mặt đất),
// 'bare' (không đất, khung 28×30, chân thân ở (14, 27): chậu và luống nhà kính tự đắp đất)
function drawCrop(ctx, img, rect, soil) {
  const crop = cropPlant(img, rect);
  if (!crop) return false;
  const [src, sx] = crop, w = src.width, h = src.height;
  ctx.imageSmoothingEnabled = false;
  if (soil !== 'bare') {
    const im = dressSoil(sx, w, h, soil === 'wet'), k = Math.min(1, 23 / w, 28 / (h + 1));
    const dw = Math.round(im.width * k), dh = Math.round(im.height * k);
    ctx.drawImage(im, 0, 0, im.width, im.height, Math.round((28 - dw) / 2), 28 - dh, dw, dh);
    return true;
  }
  eraseSheetSoil(sx, w, h);
  const k = Math.min(1, 23 / w, 27 / h), dw = Math.max(1, Math.round(w * k)), dh = Math.max(1, Math.round(h * k));
  const [small, s] = mk(dw, dh);
  s.imageSmoothingEnabled = false;
  s.drawImage(src, 0, 0, w, h, 0, 0, dw, dh);
  const d = s.getImageData(0, 0, dw, dh).data, on = (x, y) => d[(y * dw + x) * 4 + 3] > 0;
  let foot = dh - 1;
  while (foot > 0 && !Array.from({ length: dw }, (_, x) => on(x, foot)).some(Boolean)) foot--;
  let lo = dw, hi = 0;
  for (let y = Math.max(0, foot - 2); y <= foot; y++) for (let x = 0; x < dw; x++) if (on(x, y)) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
  ctx.drawImage(small, 14 - Math.round((lo + hi) / 2), 27 - foot);
  return true;
}

export function plantCanvas(kind, stage, soil = 'farm') {
  const key = `${kind}_${stage}_${soil}_${plantsSheet ? 1 : 0}_${treeSoilSheet ? 1 : 0}_${flowerSheet ? 1 : 0}_${cropSheet ? 1 : 0}_${youngWheatSheet ? 1 : 0}_${ripeWheatSheet ? 1 : 0}`;
  if (cache.has(key)) return cache.get(key);
  const def = resolveSeed(kind);
  const st = Math.max(0, Math.min(2, stage));
  // Cây ăn quả thân gỗ to: dùng canvas lớn hơn (không bị ép nhỏ vào 24×28); cây rau theo drawCrop
  const grownTree = !!(def && def.isTree && st >= 1);
  const cw = grownTree ? (st === 2 ? 54 : 40) : (soil === 'bare' || (def && def.plantRects && plantsSheet) ? 28 : 24);
  const ch = grownTree ? (st === 2 ? 72 : 52) : (soil === 'bare' ? 30 : 28);
  const [c, x] = mk(cw, ch);
  if (def && def.plantRects && plantsSheet) {
    const [sx, sy, sw, sh] = def.plantRects[st];
    const drawn = grownTree
      ? drawTrimmedRect(x, plantsSheet, sx, sy, sw, sh, cw, ch, true, 'keepBox')
      : drawCrop(x, plantsSheet, def.plantRects[st], soil);
    if (drawn) {
      // gờ đất đè lên chân thân (vạt đất phía sau do treeSoil vẽ riêng, sát mặt đất)
      const col = grownTree && treeSoilSheet ? TREE_SOIL.indexOf(kind) : -1;
      if (col >= 0) x.drawImage(treeSoilSheet, col * TS_W + (TS_W - cw) / 2, ((st - 1) * 2 + 1) * TS_H + 72 - ch, cw, ch, 0, 0, cw, ch);
      cache.set(key, c);
      return c;
    }
  }
  if (st === 0) {
    R(x, '#3d2210', 8, 24, 8, 3);
    R(x, '#4e8a5a', 11, 19, 2, 6);
    R(x, '#6db86a', 8, 18, 3, 2);
    R(x, '#6db86a', 13, 18, 3, 2);
  } else if (st === 1) {
    R(x, '#3d2210', 8, 24, 8, 3);
    R(x, '#3d7047', 11, 12, 2, 13);
    R(x, '#5fa85c', 6, 17, 5, 3);
    R(x, '#5fa85c', 13, 15, 5, 3);
    R(x, '#78c973', 10, 9, 4, 4);
    R(x, '#a6e398', 11, 10, 2, 2);
  } else {
    R(x, '#4e8a5a', 11, 13, 2, 14);
    E_(x, 12, 9, 5, 5, '#e8a0b0');
    E_(x, 12, 9, 2, 2, '#ffd25a');
  }
  cache.set(key, c);
  return c;
}
