// Nền đất vẽ từng điểm ảnh theo mùa: cỏ/tuyết có khối, đường cuội viền sắc, hồ nước viền bờ.
// Các lưới nhiễu và mặt nạ nước/đường tính một lần, mỗi mùa chỉ tô lại màu.

const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const shade = (c, t) => (t < 0 ? mix(c, [0, 0, 0], -t) : mix(c, [255, 255, 255], t));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// nhiễu giá trị nội suy mượt: một ô lưới là `cell` điểm ảnh
function noiseField(w, h, cell, seed) {
  const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = new Float32Array(gw * gh);
  let s = seed;
  for (let i = 0; i < g.length; i++) { s = (s * 16807) % 2147483647; g[i] = s / 2147483647; }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = y / cell, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < w; x++) {
      const fx = x / cell, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx);
      const a = g[y0 * gw + x0], b = g[y0 * gw + x0 + 1], c = g[(y0 + 1) * gw + x0], d = g[(y0 + 1) * gw + x0 + 1];
      out[y * w + x] = a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    }
  }
  return out;
}

// khoảng cách (4 hướng) tới điểm gần nhất có giá trị khác; chặn ở 255
function chamfer(mask, w, h, inside) {
  const d = new Uint8Array(w * h), BIG = 255;
  for (let i = 0; i < d.length; i++) d[i] = (mask[i] ? 1 : 0) === inside ? BIG : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (d[i] === 0) continue;
    let v = d[i];
    if (x > 0 && d[i - 1] + 1 < v) v = d[i - 1] + 1;
    if (y > 0 && d[i - w] + 1 < v) v = d[i - w] + 1;
    d[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; if (d[i] === 0) continue;
    let v = d[i];
    if (x < w - 1 && d[i + 1] + 1 < v) v = d[i + 1] + 1;
    if (y < h - 1 && d[i + w] + 1 < v) v = d[i + w] + 1;
    d[i] = v;
  }
  return d;
}


// Ô nước liền mạch 80×80 trích từ assets/images/buildings/home/output_tileset.png (x:220..300, y:360..440)
const WATER_PAL = [[0x00, 0x99, 0xdb], [0x09, 0x9f, 0xe0], [0x11, 0xa3, 0xe3], [0x23, 0xaa, 0xe5]];
const WATER_TILE_B64 = 'VUAAAAAAAABVAAAAAAAAAAAABVVVQAAAAAAAAFUAAAAAAAAAAAAFVVVAAAAAAAAAVQAAAAAAAAAAAAVVVVAAAAAAAABVQAAAAAAAAAAAFVVVVAAAAAAAAVVAAAAAAAAAAAAVVVVVAAAAAAAFVVUAAAAAAAAAAFWqqVVQAAAAAFVAVVUAAAAAAAAFVqpVVVQAAAAFVAAVVUAAAAAAABVVVVVVVVVVVVVQAABVVAAAAAABVVVVAABVVVVVVVAAAFWVQAAAAFVVQAAAAAABVVa+VAAVVaVVVVVVVVQAAAAAAAAVVapVVVVVZVVVVVVVUAAAAAAAABVVVVVVVVVVQAAAAVVQAAAAAAAAVVVVVVAVVVVAAAAABVAAAAAAAAFVVVVVQAAAFVAAAAABVAAAAAAABVVUAFVAAAABVUAAAAFVUAAAAAFVVQAABVAAAAAVVAAAFVVVVVVVVVVAAAAAVAAAAAFVQABVVVVVVVVVVUAAAABUAAAAAVVAAFVVVVVVVVVVQAAAAFQAAAABVUAAVVVVVVVVWlUAAAAAFUAAAABaVVVVAAAVVVVaVQAAAAAVQAAAAFpVVVUAABVVVVpVAAAAABVAAAAAWlVVVQAAFQBWqVQAAAAABVUAAAAalVVAAAAAABWlQAAAAAABVQAAABaVVAAAAAAABVUAAAAAAABVVAAABVUAAAAAAAABVAAAAAAAAFVUAAAFQAAAAAAAAAFUAAAAAAAAFVUAAAUAAAAAAAAAAFQAAAAAAAAAVUAABQAAAAAAAAAAFAAAAAAAAABVUAAEAAAAAAAAAAAUAAAAAAAAAFVVABUAAAAAAAAAABUAAAAAAAAAVVVVVQAAAAAAAAAAVUAAAAAAAABVVVVVQAAAAAAAAABVVAAAAAAAFVVqlVVAAAAAAAAAAVVVQAAAAABVVVqVVVUAAAAAAAAFWlVVVAAAAVVVVlUAVVUAAAAAAFValVVVVAAFVQAVVAAVVVAAAABVVVlVVVVVVVUAAAVQAABVVQAAFVVVWVVVVVVVVQAABVAAAFVVAAAVVVVZVVVVVVVVAAAFUAAAVVUAABVVVVVVVVVVVVQAAAVUABVVVVVVVVVVVVVVVVVVVAAABVQAFVVVVVVVVVVVVVVVVVVUAAAFVAAVVVVVVVVVVVVVVVVValQAAFVVVVVVpVVVVVVVUAAAVVVqlVVVVVVVVVVlQAFVVVUAAAAAFVaVVVUAAAAVVVVAAABVUAAAAAABVVVVAAAAAAAAVUAAAFVAAAAAAAAVVQAAAAAAAAABUAAVVUAAAAAAAAVUAAAAAAAAAABUAVVVAAAAAAAABVAAAAAAAAAAAAVVVVUAAAAAAAAFQAAAAAAAAAAAAVWqVUAAAAAAAAUAAAAAAAAAAAABaqpVUAAAAAAAFQAAAAAAAAAAAABaqqlVAAAAAAFVQAAAAAAAAAAAAFqqVVVVAAABVVVAAAAAAAAAAAABVVVVVpVVVVVVVVAAAAAAAAAAAAFVVVVVqqVVVVVVVAAAAAAAAAAABVAAABVqlVUAAAFVQAAAAAAAAAAVAAAAFWqVVQAAAVVAAAAAAAAAABUAAAAVapVVAAABVUAAAAAAAAAAFQAAAAFqlAAAAAAFVVVAAAAAAAFQAAAAAWqUAAAAAAVVVUAAAAAAAVAAAAABapQAAAAABVVVQAAAAAABUAAAAABaUAAAAAAAFVVVUAAAAFVQAAAAAFpUAAAAAAAAAVVVVVVVVUAAAAAAWVUAAAAAAAAAAVVVVVVpQAAAAAFVVVVUAAAAAAABVVVVqqlAAAAABVVVVVVUAAAAAAVVVaqqqlAAAABVVQAAABVUAAABVVVVVVVaVAAAVVVAAAAAABVVVVVVVVVVVVVVQABVVAAAAAAAAVVqqVVUAAAAFVVVVapQAAAAAAAAWqqpVAAAAAAABVVVqlAAAAAAAAAWqlVQAAAAAAABWqqpQAAAAAAAABaVVQAAAAAAAAAWqlVAAAAAAAAAFVVUAAAAAAAAABWqVUAAAAAAAAAVVQAAAAAAAAAAFapVQAAAAAAAABVAAAAAAAAAAAAFqlVAAAAAAAAAVQAAAAAAAAAAAAVqVUAAAAAAAABVAAAAAAAAAAAABWpVQAAAAAAAAFUAAAAAAAAAAAAFag==';
const WATER_TILE_W = 80, WATER_TILE_H = 80;
const WATER_TILE = (() => {
  const bin = atob(WATER_TILE_B64);
  const out = new Uint8Array(WATER_TILE_W * WATER_TILE_H);
  for (let i = 0; i < bin.length; i++) {
    const b = bin.charCodeAt(i);
    const o = i * 4;
    out[o] = (b >> 6) & 3;
    out[o + 1] = (b >> 4) & 3;
    out[o + 2] = (b >> 2) & 3;
    out[o + 3] = b & 3;
  }
  return out;
})();

// Ô cỏ liền mạch 64×40 trích từ assets/submission_daneeklu/tilesets/tallgrass.png (x:16..80, y:94..134)
const GRASS_TILE_W = 64, GRASS_TILE_H = 40;
const GRASS_TILE_B64 = 'AAYAABgWEEMADwACHJcSAwAZAAc2MwADADiED4IAGAPAIEAdgAA8AsIACFBBAGYA9wAM4DIAhgQ3ANz4IAAgBg8R5TAQBOAOC3HgEQAJ+A/IeqAHABs4GdDmEg6IOgEQwcAEDJh8AcBgAEAEOGwD4GQA4AAqJENADgHwAAaAIwY+A8IABcAADi+CBQELoCALYwAPAcmAFAgAARwBwACyABwGAiiAADIAPgICPCgAgABzAC88OCHAYyAEHTA8Y0BjAAAYYGTyIMYBiZAAAPABEBHCwAEByYEQEeYGAwUDwAA5tAwHTALCBjmCEA/GBiIMNQEByAAABw5AAAPAAAQNFgCJA2AQRggCAIeGEhjvAACCB8YHPO2AAYgCQA8U4MwD3CAASYEIHAI+cADAgRgWAH5xgKAALLYYZHOAIAAAgFs=';
const GRASS_TILE = (() => {
  const bin = atob(GRASS_TILE_B64);
  const out = new Uint8Array(GRASS_TILE_W * GRASS_TILE_H);
  for (let i = 0; i < bin.length; i++) {
    const b = bin.charCodeAt(i);
    const o = i * 8;
    for (let k = 0; k < 8; k++) out[o + k] = (b >> (7 - k)) & 1;
  }
  return out;
})();

export const SEASON_PAL = {
  spring: { base: '#84bd68', d: '#75ad5a', hi: '#9cd47f', speck: ['#f7c2d2', '#ffe88c', '#f5fff0'], pond: '#5ba8cc', pondR: '#79c2e0', pondE: '#3a7591', pondH: '#b8ecff', path: '#d4b282', pathD: '#b99464', pathH: '#e6c89c', pathE: '#7a593a', farmTrim: '#6ea352' },
  summer: { base: '#6eb352', d: '#5ea042', hi: '#86c968', speck: ['#f5ffe8', '#bfe88b', '#ffe97a'], pond: '#4595c4', pondR: '#68b4de', pondE: '#2b668a', pondH: '#aee2ff', path: '#d9b784', pathD: '#bf9966', pathH: '#edd0a2', pathE: '#7d5a3b', farmTrim: '#5c9642' },
  autumn: { base: '#c9a661', d: '#b89350', hi: '#dbbc79', speck: ['#db7939', '#f2bf52', '#ad572b'], pond: '#5e8ea6', pondR: '#82b0c7', pondE: '#3e6275', pondH: '#b8dae8', path: '#b88e5f', pathD: '#9c7348', pathH: '#cca678', pathE: '#63442a', farmTrim: '#ab8748' },
  winter: { base: '#dce8f2', d: '#cfdeeb', hi: '#eff6fc', speck: ['#c1d4e6', '#ffffff', '#e6f0f8'], pond: '#7ab8d9', pondR: '#9ad0eb', pondE: '#4b7e99', pondH: '#e3f6ff', path: '#c9a882', pathD: '#b08c66', pathH: '#dec19e', pathE: '#6e523a', farmTrim: '#c5d7e6' },
};

export function makeTerrain({ W, H, MW, MH, path, ponds, plazas = [], sea = null }) {
  const big = noiseField(W, H, 22, 1301), mid = noiseField(W, H, 7, 77), nx = noiseField(W, H, 9, 5), ny = noiseField(W, H, 9, 911);

  // hồ: elip méo nhẹ bằng nhiễu nên viền cong mượt, không còn bậc thang theo ô
  const pond = new Uint8Array(W * H);
  const isSea = new Uint8Array(W * H);
  for (const p of ponds) {
    const x0 = Math.max(0, p.cx - p.rx - 12 | 0), x1 = Math.min(W - 1, p.cx + p.rx + 12 | 0);
    const y0 = Math.max(0, p.cy - p.ry - 12 | 0), y1 = Math.min(H - 1, p.cy + p.ry + 12 | 0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const e = ((x - p.cx) / p.rx) ** 2 + ((y - p.cy) / p.ry) ** 2 + (big[y * W + x] - .5) * .34;
      if (e <= 1) pond[y * W + x] = 1;
    }
  }
  // biển chạy dọc hết mạn trái (x: 0..x1) với bờ cát vàng uốn lượn tự nhiên
  if (sea && sea.side === 'left') {
    const sx1 = sea.x1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x <= Math.min(W - 1, sx1 + 40); x++) {
        const i = y * W + x;
        const wave = Math.sin(y * 0.011) * 18 + Math.sin(y * 0.027) * 9;
        const coastX = sx1 + wave + (big[i] - 0.5) * 30 + (mid[i] - 0.5) * 10;
        if (x <= coastX) {
          pond[i] = 1;
          isSea[i] = 1;
        }
      }
    }
  } else if (sea) {
    const sx0 = sea.x0, sy1 = sea.y1, spanX = W - sx0;
    for (let y = 0; y <= Math.min(H - 1, sy1 + 28); y++) {
      for (let x = Math.max(0, sx0 - 20); x < W; x++) {
        const i = y * W + x;
        const t = Math.max(0, (x - sx0) / spanX);
        const coastY = sy1 * Math.pow(t, 0.65) + (big[i] - 0.5) * 34 + (mid[i] - 0.5) * 12;
        if (y <= coastY && x >= sx0 - 6) {
          pond[i] = 1;
          isSea[i] = 1;
        }
      }
    }
  }
  // đường: lấy mẫu ô đường có xô lệch nhẹ để mép đường lượn tự nhiên
  const road = new Uint8Array(W * H);
  // đường mòn rừng đá cuội (path[ty][tx] === 2) tách riêng với đường phố gạch (=== 1)
  const trail = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, sx = x + ((nx[i] - .5) * 5 | 0), sy = y + ((ny[i] - .5) * 5 | 0);
    const tx = sx >> 4, ty = sy >> 4;
    if (tx >= 0 && ty >= 0 && tx < MW && ty < MH) {
      const v = path[ty][tx];
      if (v === 1) road[i] = 1;
      else if (v === 2) trail[i] = 1;
    }
  }
  // quảng trường lát đá (hỗ trợ hình chữ nhật sắc nét hoặc hình elip)
  for (const pl of plazas) {
    if (pl.rect) {
      const x0 = Math.max(0, Math.floor(pl.x0)), x1 = Math.min(W - 1, Math.ceil(pl.x1));
      const y0 = Math.max(0, Math.floor(pl.y0)), y1 = Math.min(H - 1, Math.ceil(pl.y1));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        road[y * W + x] = 1; trail[y * W + x] = 0;
      }
      continue;
    }
    const x0 = Math.max(0, Math.floor(pl.cx - pl.rx - 2)), x1 = Math.min(W - 1, Math.ceil(pl.cx + pl.rx + 2));
    const y0 = Math.max(0, Math.floor(pl.cy - pl.ry - 2)), y1 = Math.min(H - 1, Math.ceil(pl.cy + pl.ry + 2));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (((x - pl.cx) / pl.rx) ** 2 + ((y - pl.cy) / pl.ry) ** 2 <= 1) { road[y * W + x] = 1; trail[y * W + x] = 0; }
    }
  }
  // Không để nước ao tràn lên đường gạch hoặc đường mòn đá cuội
  for (let i = 0; i < road.length; i++) if (road[i] || trail[i]) pond[i] = 0;
  const pIn = chamfer(pond, W, H, 1), pOut = chamfer(pond, W, H, 0), rIn = chamfer(road, W, H, 1), tIn = chamfer(trail, W, H, 1);

  // ô nào có nước thì chặn đi qua; coverage tính theo tỉ lệ điểm ảnh nước
  const pondTile = Array.from({ length: MH }, () => new Uint8Array(MW));
  const pondCover = Array.from({ length: MH }, () => new Float32Array(MW));
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    let n = 0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) n += pond[(ty * 16 + y) * W + tx * 16 + x];
    pondCover[ty][tx] = n / 256; pondTile[ty][tx] = n > 0 ? 1 : 0;
  }

  function paint(pal, season) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    const img = cx.createImageData(W, H), px = img.data;
    const base = hex(pal.base), d1 = hex(pal.d), h1 = hex(pal.hi);
    const T = [shade(d1, -.1), d1, base, h1, shade(h1, .12)];
    const gBase = (season === 'spring' || season === 'summer') ? [0x64, 0xa4, 0x2c] : base;
    const gHi = (season === 'spring' || season === 'summer') ? [0x89, 0xbc, 0x26] : h1;
    const path0 = hex(pal.path), pathD = hex(pal.pathD), pathE = hex(pal.pathE), pathH = hex(pal.pathH);
    // Bảng màu đường mòn đá cuội tự nhiên trong rừng (nền đất ẩm/rêu + đá cuội xám bo tròn nhiều sắc độ)
    const soilC = season === 'winter' ? hex('#7e90a1') : season === 'autumn' ? hex('#6b5a42') : hex('#525e42');
    const soilD = shade(soilC, -.18);
    const pebblePals = season === 'winter'
      ? [hex('#9fb0bf'), hex('#b7c6d4'), hex('#8a9cad'), hex('#cdd9e3')]
      : [hex('#8c9298'), hex('#a4a8ab'), hex('#757c82'), hex('#9aa097')];
    // Bảng màu mặt nước & mặt cát lấy trực tiếp từ submission_daneeklu (sand.png & sandwater.png)
    const dWaterBorder = hex('#1e6dd5'), dWaterEdge = hex('#11a3e3');
    const dSandBase = hex('#ede26c'), dSandHi = hex('#efed69'), dSandMid = hex('#e7d35f'), dSandSh = hex('#e3c654'), dSandWet = hex('#d4b22b'), dSandEdge = hex('#b79543');
    const stone = [path0, shade(path0, .07), shade(path0, -.07), shade(path0, -.12)];
    const put = (i, c) => { const o = i * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; };
    const dDeepSea = hex('#007ec7'), dFoam = hex('#dff6ff');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, bay = BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5;
      // Độ lượn sóng viền cát & nước theo noise để tạo bờ cát cong hữu cơ giống sandwater.png
      const waveOff = (big[i] - .5) * 7.0 + (mid[i] - .5) * 4.5;
      const nearSea = sea && (sea.side === 'left' ? x < sea.x1 + 92 : (x > sea.x0 - 46 && y < sea.y1 + 52));
      const sandReach = (nearSea ? 36 : 13) + waveOff;
      if (pond[i]) {
        const d = pIn[i];
        const texIdx = WATER_TILE[(y % WATER_TILE_H) * WATER_TILE_W + (x % WATER_TILE_W)];
        let c;
        if (d === 1) c = dWaterBorder;
        else if (d === 2) c = isSea[i] ? dFoam : dWaterEdge;
        else if (isSea[i] && d > 18 && d % 14 === 0 && mid[i] > 0.52) c = dFoam;
        else if (isSea[i] && d > 44 && texIdx === 0) c = dDeepSea;
        else c = WATER_PAL[texIdx];
        put(i, c);
      } else if (pOut[i] <= sandReach && !road[i] && !trail[i]) {
        const do_ = pOut[i];
        // Vân sóng cát dạng bầu dục ngang giống sand.png
        const row = (y / 6) | 0, off = (row & 1) * 7;
        const rx = ((x + off + (big[i] - .5) * 6) % 14) / 14 - .5;
        const ry = ((y + (mid[i] - .5) * 2.5) % 6) / 6 - .5;
        const oval = rx * rx * 1.1 + ry * ry * 2.6;
        let c;
        if (do_ === 1) c = dSandEdge;
        else if (do_ <= 3.5 + (mid[i] - .5) * 2.2) c = dSandWet;
        else if (do_ >= sandReach - 3.2) c = do_ >= sandReach - 1.1 ? (mid[i] > .45 ? dSandWet : dSandEdge) : dSandWet;
        else {
          if (oval > .42 && mid[i] > .48) c = dSandSh;
          else if (oval < .16 && big[i] > .42) c = dSandHi;
          else if (mid[i] > .62) c = dSandMid;
          else c = dSandBase;
        }
        put(i, c);
      } else if (pOut[i] <= sandReach + 3.5 && !road[i] && !trail[i] && mid[i] > .82 && ((x * 7 + y * 13) % 5 === 0)) {
        // Các hạt cát li ti loang tự nhiên ra mép cỏ/tuyết
        put(i, (x + y) % 2 ? dSandWet : dSandEdge);
      } else if (road[i]) {
        let c;
        if (rIn[i] === 1) c = pathE;
        else if (rIn[i] === 2) c = (!road[i - W * 2] || !road[i - 2]) ? pathH : pathD;
        else {
          // đá cuội bo tròn kiểu Craftpix: mỗi viên đá lệch nhẹ theo lưới so le, kẽ mạch vữa nâu ấm
          const row = (y / 7) | 0, off = (row & 1) * 5, col = ((x + off) / 10) | 0;
          const lx = x + off - col * 10, ly = y - row * 7;
          const hs = ((col * 73856093) ^ (row * 19349663)) >>> 0;
          const isCorner = (lx === 0 || lx === 9) && (ly === 0 || ly === 6);
          const isMortar = lx === 0 || ly === 0 || isCorner || ((hs & 3) === 0 && lx === 9 && ly === 5);
          if (isMortar) c = shade(pathD, -.12);
          else {
            c = stone[hs % 4];
            const jitter = (((hs >> 4) & 7) - 3) * .02;
            c = shade(c, jitter + .06);
            if (ly === 1 || (lx === 1 && ly <= 3)) c = shade(c, .18);
            else if (lx === 9 || ly === 6 || (lx === 8 && ly >= 4)) c = shade(c, -.14);
          }
        }
        put(i, c);
      } else {
        const gx = x % GRASS_TILE_W, gy = y % GRASS_TILE_H;
        put(i, GRASS_TILE[gy * GRASS_TILE_W + gx] ? gHi : gBase);
      }
    }
    cx.putImageData(img, 0, 0);

    // chi tiết nhỏ rải theo mùa: chùm cỏ/đụn tuyết, hoa, lá rụng, lấp lánh
    let s = season === 'spring' ? 31 : season === 'summer' ? 47 : season === 'autumn' ? 59 : 71;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const R_ = (c, x, y, w, h) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); };
    const free = (x, y) => x > 3 && y > 3 && x < W - 8 && y < H - 8 && !pond[y * W + x] && !road[y * W + x] && !trail[y * W + x] && pOut[y * W + x] > 4 && rIn[y * W + x] === 0 && tIn[y * W + x] === 0 && !road[y * W + x + 6] && !road[y * W + x - 4];
    const darkC = '#' + T[0].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    const midC = pal.d, lightC = pal.hi;
    for (let n = 0, k = 0; n < 2200 && k < 9000; k++) {
      const x = rnd() * W | 0, y = rnd() * H | 0; if (!free(x, y)) continue; n++;
      if (season === 'winter') { R_(darkC, x, y + 1, 5, 1); R_(pal.hi, x + 1, y, 3, 1); R_('#ffffff', x + 1, y, 2, 1); }
      else { R_(darkC, x, y + 2, 1, 2); R_(midC, x + 1, y, 1, 4); R_(darkC, x + 2, y + 1, 1, 3); R_(lightC, x + 1, y, 1, 1); }
    }
    const nFl = season === 'spring' ? 260 : season === 'summer' ? 170 : season === 'autumn' ? 50 : 0;
    for (let n = 0, k = 0; n < nFl && k < 4000; k++) {
      const x = rnd() * W | 0, y = rnd() * H | 0; if (!free(x, y)) continue; n++;
      const c = pal.speck[n % pal.speck.length];
      R_('#3f7a3f', x, y + 2, 1, 2); R_(c, x - 1, y, 3, 1); R_(c, x, y - 1, 1, 3); R_('#ffe88c', x, y, 1, 1);
    }
    if (season === 'autumn') for (let n = 0, k = 0; n < 420 && k < 6000; k++) {
      const x = rnd() * W | 0, y = rnd() * H | 0; if (!free(x, y)) continue; n++;
      R_(pal.speck[n % pal.speck.length], x, y, 2, 1); R_(pal.speck[(n + 1) % pal.speck.length], x + 1, y + 1, 1, 1);
    }
    if (season === 'winter') for (let n = 0, k = 0; n < 260 && k < 4000; k++) {
      const x = rnd() * W | 0, y = rnd() * H | 0; if (!free(x, y)) continue; n++;
      R_(n % 3 ? '#ffffff' : '#cfe8ff', x, y, 1, 1);
    }
    // sen và lau sậy làm hồ đỡ trống
    for (const p of ponds) {
      for (let n = 0, k = 0; n < 9 && k < 200; k++) {
        const x = p.cx + (rnd() - .5) * p.rx * 1.5 | 0, y = p.cy + (rnd() - .5) * p.ry * 1.4 | 0;
        if (!pond[y * W + x] || pIn[y * W + x] < 8) continue; n++;
        if (season === 'winter') continue;
        cx.fillStyle = '#4e8a5a'; cx.beginPath(); cx.ellipse(x, y, 5, 2.6, 0, 0, 7); cx.fill();
        R_('#6fb06a', x - 3, y - 1, 5, 1); R_('#3a6e45', x - 5, y + 1, 4, 1);
        if (n % 3 === 0 && season !== 'autumn') { R_('#f4a6b8', x - 1, y - 2, 3, 2); R_('#fff0f4', x, y - 2, 1, 1); }
      }
      for (let n = 0, k = 0; n < 7 && k < 300; k++) {
        const a = rnd() * 6.283, x = p.cx + Math.cos(a) * p.rx * .95 | 0, y = p.cy + Math.sin(a) * p.ry * .95 | 0;
        if (pond[y * W + x] || pOut[y * W + x] > 3) continue; n++;
        const stem = season === 'winter' ? '#9aa88c' : season === 'autumn' ? '#8a7b3c' : '#4e8a3a';
        R_(stem, x, y - 8, 1, 9); R_(stem, x + 2, y - 6, 1, 7); R_(season === 'winter' ? '#cdb89a' : '#6b4a2a', x, y - 10, 1, 3);
      }
    }
    return cv;
  }
  const roadMask = new Uint8Array(W * H);
  for (let i = 0; i < roadMask.length; i++) if (road[i] || trail[i]) roadMask[i] = 1;
  return { paint, pondTile, pondCover, pondMask: pond, roadMask, trailMask: trail };
}
