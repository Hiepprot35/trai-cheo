// Vẽ địa hình: ô đất/cỏ lấy từ tileset của dự án (đưa về 16px), code thêm gờ cỏ, rêu, bóng, dốc và nước.
const path = require('path');

const SEASONS = {
  spring: { grass: ['#84bd68', '#5f9a55', '#a6da7c'], path: ['#7a593a', '#b99464', '#d4b282', '#e6c89c'], water: ['#3a7591', '#5ba8cc', '#79c2e0', '#b8ecff'] },
  summer: { grass: ['#6eb352', '#4c8a3a', '#90d272'], path: ['#7d5a3b', '#bf9966', '#d9b784', '#edd0a2'], water: ['#2b668a', '#4595c4', '#68b4de', '#aee2ff'] },
  autumn: { grass: ['#c9a661', '#9c7c42', '#e2c583'], path: ['#63442a', '#9c7348', '#b88e5f', '#cca678'], water: ['#3e6275', '#5e8ea6', '#82b0c7', '#b8dae8'] },
  winter: { grass: ['#dce8f2', '#aec3da', '#f4faff'], path: ['#6e523a', '#b08c66', '#c9a882', '#dec19e'], water: ['#4b7e99', '#7ab8d9', '#9ad0eb', '#e3f6ff'] },
};

module.exports = (P, K) => {
  const T = 16;
  const sheet = P.load(path.join(__dirname, '../images/buildings/home/output_tileset.png'));
  // tileset xuất ở ô 20px (phóng 1.25 lần); lấy lại lưới 16px
  const tile = (x0, y0) => Array.from({ length: T * T }, (_, i) => {
    const v = sheet.px[(y0 + Math.floor(((i / T) | 0) * 1.25 + .5)) * sheet.w + x0 + Math.floor((i % T) * 1.25 + .5)];
    return (v >>> 24) < 128 ? null : [v & 255, (v >>> 8) & 255, (v >>> 16) & 255];
  });
  const TILE = { midL: tile(20, 620), mid: tile(40, 620), midR: tile(60, 620), baseL: tile(20, 640), base: tile(40, 640), baseR: tile(60, 640) };
  const GRASS = [[20, 40], [40, 40], [60, 40], [80, 40], [100, 40], [120, 40]].map(([x, y]) => tile(x, y));
  const flatGreen = GRASS[0][0];

  const hex = K.hex;
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const COOL = [38, 62, 96], WARM = [255, 236, 150];
  let BASE, DARK, HI, PATH, WATER, winter;
  const setSeason = key => { const v = SEASONS[key]; [BASE, DARK, HI] = v.grass.map(hex); PATH = v.path.map(hex); WATER = v.water.map(hex); winter = key === 'winter'; };
  // tầng cao sáng và ấm hơn, thung lũng tối và lạnh
  const tone = (c, level, hollow) => (hollow ? mix(c, COOL, .28) : level === 0 ? c : mix(c, WARM, level * .07));
  const STONE = K.STONE;
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
  const noise = (x, y, c) => {
    const x0 = Math.floor(x / c), y0 = Math.floor(y / c), fx = x / c - x0, fy = y / c - y0, v = (a, b) => (hash(a, b) % 1000) / 1000;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return (v(x0, y0) * (1 - sx) + v(x0 + 1, y0) * sx) * (1 - sy) + (v(x0, y0 + 1) * (1 - sx) + v(x0 + 1, y0 + 1) * sx) * sy;
  };

  function render(m, { lines = null, transparentGround = false, season = 'spring' } = {}) {
    setSeason(season);
    const W = m.W * T, H = m.H * T, b = K.canvas(P, W, H);
    const cell = (x, y) => [Math.max(0, Math.min(m.W - 1, x >> 4)), Math.max(0, Math.min(m.H - 1, y >> 4))];
    const typeAt = (x, y) => { const [a, c] = cell(x, y); return m.type[c][a]; };
    const surf = (x, y) => { const [a, c] = cell(x, y); return m.L[c][a]; };
    const hollowAt = (x, y) => { const [a, c] = cell(x, y); return m.hollow[c][a]; };
    // lệch toạ độ khi tra ô để mép cỏ, đường mòn và bờ nước lượn thay vì vuông theo ô
    const wx = (x, y) => x + Math.round((noise(x, y, 11) - .5) * 9), wy = (x, y) => y + Math.round((noise(x + 977, y, 11) - .5) * 9);
    const smooth = (x, y) => {
      const gx = x / T - .5, gy = y / T - .5, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
      const at = (a, c) => m.L[Math.max(0, Math.min(m.H - 1, c))][Math.max(0, Math.min(m.W - 1, a))];
      const q = [at(x0, y0), at(x0 + 1, y0), at(x0, y0 + 1), at(x0 + 1, y0 + 1)], w = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy];
      let lv = Math.min(...q);
      for (let k = lv + 1; k <= 3; k++) if (q.reduce((a, v, i) => a + (v >= k ? w[i] : 0), 0) > .5) lv = k;
      return lv;
    };
    const level = (x, y) => (typeAt(x, y) === 'ground' ? smooth(wx(x, y), y) : surf(x, y));

    // ---- mép vách liền nét: nội suy giữa các cột ô để đầu vách vát chéo thay vì bậc thang
    const heads = [];
    for (let tx = 0; tx < m.W; tx++) heads[tx] = m.face.map((r, ty) => r[tx] && r[tx].row === 0 ? { ty, up: r[tx].up, fh: r[tx].h * T, hollow: m.hollow[ty][tx] } : null).filter(Boolean);
    for (const r of m.ramps) for (let tx = r.x; tx < r.x + r.w; tx++) {
      const ref = [...(heads[r.x - 1] || []), ...(heads[r.x + r.w] || [])].find(h => h.up === r.to && Math.abs(h.ty - r.y - 1) <= 3);
      if (ref) heads[tx].push({ ...ref, ty: r.y + 1 });
    }
    const segs = Array.from({ length: W }, (_, x) => {
      const tx = x >> 4, u = (x % T) / T - .5, dir = u < 0 ? -1 : 1;
      return heads[tx].map(h => {
        const n = (heads[tx + dir] || []).find(o => o.up === h.up && Math.abs(o.ty - h.ty) <= 3);
        const k = Math.abs(u), lift = n ? (n.ty - h.ty) * T * k : 0;
        let top = h.ty * T + lift + (noise(x, h.ty * 31, 13) - .5) * 7;
        let fh = h.fh + (n ? (n.fh - h.fh) * k : 0) + (noise(x, h.up * 53, 21) - .5) * 9;
        // vai vách thoải dần xuống lối mòn
        for (const r of m.ramps) {
          if (r.ladder || r.to !== h.up || Math.abs(r.y + 1 - h.ty) > 2) continue;
          const dist = Math.abs(x - (r.x + r.w / 2) * T) - 12, sh = Math.max(0, 1 - Math.max(0, dist) / 46) ** 1.4;
          top += fh * .62 * sh; fh *= 1 - .62 * sh;
        }
        return { ...h, top: Math.round(top), fh: Math.round(fh), trim: n ? 0 : Math.max(0, Math.round(k * T - 1)) };
      });
    });
    const next = (x, g, dir) => (segs[x + dir] || []).find(o => o.up === g.up && Math.abs(o.top - g.top) <= 14);
    const ends = [];
    for (let x = 0; x < W; x++) for (const g of segs[x]) for (const dir of [-1, 1]) if (!next(x, g, dir)) ends.push({ x, g, dir });
    for (const { x, g, dir } of ends) {
      let cur = g;
      for (let d = 0; d < 26 && cur; d++) {
        const k = (1 - d / 26) ** 2, at = x - dir * d;
        cur.cut = Math.max(cur.cut || 0, k);
        cur = next(at, cur, -dir);
      }
    }
    for (const col of segs) for (const g of col) if (g.cut) { g.top += Math.round(g.fh * .72 * g.cut); g.fh = Math.round(g.fh * (1 - .72 * g.cut)); g.trim = 0; }
    const segAt = (x, y) => segs[x].find(g => y >= g.top - 2 && y < g.top + g.fh);
    // đường mòn: làm mượt tuyến (Chaikin) rồi quét cọ tròn bề rộng thay đổi
    const trod = new Uint8Array(W * H);
    for (const line of lines || []) {
      let pts = line.filter((_, i) => i % 3 === 0 || i === line.length - 1).map(([x, y]) => [x * T + 8, y * T + 8]);
      pts = pts.map(([x, y], i) => (i && i < pts.length - 1 ? [x + (noise(x, y, 23) - .5) * 14, y + (noise(y, x, 23) - .5) * 14] : [x, y]));
      for (let it = 0; it < 3; it++) pts = [pts[0], ...pts.slice(0, -1).flatMap((p, i) => { const q = pts[i + 1]; return [[p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]]; }), pts[pts.length - 1]];
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 2) || 1;
        for (let k = 0; k <= n; k++) {
          const cx = Math.round(ax + (bx - ax) * k / n), cy = Math.round(ay + (by - ay) * k / n), r = 7 + Math.round(noise(cx, cy, 17) * 5);
          for (let j = -r; j <= r; j++) for (let q = -r; q <= r; q++) if (q * q + j * j * 1.4 <= r * r && cx + q >= 0 && cx + q < W && cy + j >= 0 && cy + j < H) trod[(cy + j) * W + cx + q] = 1;
        }
      }
    }
    const onTrail = (x, y) => x >= 0 && y >= 0 && x < W && y < H && trod[y * W + x] === 1;

    // ---- nền cỏ, đường mòn
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = typeAt(x, y);
      let lv = level(x, y), hol = hollowAt(x, y);
      if (t === 'face' || t === 'ramp') {                          // trên mép vách là cỏ tầng trên
        const g = segs[x].find(q => y >= q.ty * T - T && y < q.ty * T + 4 * T);
        if (g && y < g.top) { lv = g.up; hol = false; }
      }
      const [ca, cc] = cell(x, y), raised = [-1, 0, 1].some(dy => [-1, 0, 1].some(dx => m.L[cc + dy]?.[ca + dx] > 0 || m.hollow[cc + dy]?.[ca + dx]));
      if (transparentGround && !raised && t !== 'ramp' && !(t === 'water' && x >= m.COAST * T)) continue;
      const pick = hash(x >> 4, y >> 4) % 17;      // phần lớn ô trơn, thỉnh thoảng mới có ô có đốm
      const g = (pick < GRASS.length && GRASS[pick][(y % T) * T + (x % T)]) || flatGreen;
      let c = g[1] > flatGreen[1] + 4 ? HI : g[1] < flatGreen[1] - 4 ? DARK : BASE;
      if (c !== BASE) c = mix(BASE, c, .6);
      if (noise(x, y, 38) > .66) c = mix(c, DARK, .22);
      c = tone(c, lv, hol);
      const tx = x + Math.round((noise(x, y, 5) - .5) * 4), ty = y + Math.round((noise(x + 977, y, 5) - .5) * 4);
      if (onTrail(tx, ty)) {
        const edge = !onTrail(tx + 3, ty) || !onTrail(tx - 3, ty) || !onTrail(tx, ty + 2) || !onTrail(tx, ty - 3);
        c = tone(edge ? PATH[1] : hash(x >> 1, y >> 1) % 17 === 0 ? PATH[3] : PATH[2], 0, hol);
      }
      b.dot(x, y, c);
    }

    // ---- nước: hồ theo elip mềm, biển có bãi cát; bờ sáng, lòng đậm, dither ở ranh giới
    const coast = y => m.COAST * T + Math.round((noise(5, y, 46) - .5) * 30 + (noise(9, y, 13) - .5) * 8) - 6;
    const depth = (x, y) => {
      let d = coast(y) - x;
      for (const p of m.pooldefs) {
        const q = Math.hypot((x - p.cx * T) / (p.rx * T), (y - p.cy * T) / (p.ry * T)) + (noise(x, y, 15) - .5) * .22;
        d = Math.max(d, (1 - q) * Math.min(p.rx, p.ry) * T);
      }
      for (const c of m.channels) { const mid = (c.x0 + c.x1 + 1) * T / 2, y0 = (c.y0 - 1) * T, half = 14 + Math.max(0, 1 - (y - y0 - T) / 34) * 11 + (noise(x, y, 7) - .5) * 3; if (y >= y0 && y < (c.y1 + 1) * T - 2) d = Math.max(d, half - Math.abs(x - mid)); }
      return d;
    };
    const SAND = ['#b99464', '#d9bc82', '#ebd49a'].map(hex);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (segs[x].some(g => y >= g.top - 2 && y < g.top + g.fh - g.trim) || typeAt(x, y) === 'ramp') continue;
      const d = depth(x, y), sand = x - coast(y), chk = (x + y) & 1;
      if (d <= 0) {
        if (sand >= 0 && sand < 22 && surf(x, y) === 0) b.dot(x, y, sand < 4 ? SAND[0] : sand < 15 || (sand < 18 && chk) ? SAND[2] : SAND[1]);
        else if (d > -5 && x > coast(y) + 30) b.dot(x, y, tone(d > -2 ? [92, 92, 74] : DARK, surf(x, y), hollowAt(x, y)), d > -2 ? .9 : .65);
        continue;
      }
      const c = d <= 1.5 && x > coast(y) + 30 ? (noise(x, y, 6) > .55 ? WATER[3] : WATER[2]) : d <= 2 ? WATER[3] : d <= 6 || (d <= 7 && chk) ? (x > coast(y) + 30 && d > 3 ? WATER[1] : WATER[2]) : d <= 15 || (d <= 16 && chk) ? WATER[1] : WATER[0];
      b.dot(x, y, tone(c, 0, hollowAt(x, y)));
      if (noise(x, y * 4, 9) > .8) b.dot(x, y, WATER[3], .3);
    }

    // ---- mép tầng ở hai hông và phía sau: dựa trên bản đồ cao độ từng điểm ảnh, vách mặt nam vẽ đè lên sau
    let lvMap = new Int8Array(W * H);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
      let v = level(x, y);
      if (typeAt(x, y) === 'face') { const g = segs[x].find(q => y >= q.ty * T && y < q.ty * T + 4 * T); if (g && y < g.top) v = g.up; }
      if (segs[x].some(g => y >= g.top && y < g.top + g.fh)) v = -1;          // mặt vách: không tính là tầng
      lvMap[y * W + x] = v;
    }
    // lọc đa số để bỏ mảnh vụn, răng cưa
    for (let pass = 0; pass < 2; pass++) {
      const out = lvMap.slice();
      for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) {
        const v = lvMap[y * W + x];
        if (v < 0) continue;
        const n = [0, 0, 0, 0];
        for (let j = -4; j <= 4; j += 2) for (let i = -4; i <= 4; i += 2) { const u = lvMap[(y + j) * W + x + i]; if (u >= 0) n[u]++; }
        const best = n.indexOf(Math.max(...n));
        if (n[best] > n[v] + 3) out[y * W + x] = best;
      }
      lvMap = out;
    }
    const lvAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : lvMap[y * W + x]);
    // khoảng cách tới ô thấp hơn theo một hướng
    const drop = (x, y, dx, dy, lv, max) => {
      for (let k = 1; k <= max; k++) {
        const a = x + dx * k, c = y + dy * k, u = lvAt(a, c);
        if (u < 0) return 0;
        if (u < lv) return k;
      }
      return 0;
    };
    const sideOk = (x, y) => lvAt(x, y) >= 0 && typeAt(x, y) !== 'water' && typeAt(x, y) !== 'ramp' && typeAt(x, y) !== 'bridge';
    const bulgeAt = (y, lv) => Math.round(noise(y, lv * 71, 29) * 12 + noise(y, lv * 13, 9) * 6);
    const band = new Uint8Array(W * H), seen = new Uint8Array(W * H);
    for (let y = m.RIDGE * T; y < H; y++) for (let x = m.COAST * T; x < W; x++) {
      if (!sideOk(x, y)) continue;
      const lv = lvAt(x, y), wide = 13 + bulgeAt(y, lv);
      if (drop(x, y, 1, 0, lv, wide) || drop(x, y, -1, 0, lv, wide)) band[y * W + x] = 1;
    }
    // cắt các vạch ngang ló ra ở chỗ hông gặp vách: đoạn dọc quá ngắn thì bỏ
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
      if (!band[y * W + x]) continue;
      let end = y; while (end < H && band[end * W + x]) end++;
      if (end - y < 10) for (let j = y; j < end; j++) band[j * W + x] = 0;
      y = end;
    }
    for (let i = 0; i < W * H; i++) {
      if (!band[i] || seen[i]) continue;
      const part = [i]; seen[i] = 1;
      for (let n = 0; n < part.length; n++) for (const d of [1, -1, W, -W]) { const j = part[n] + d; if (band[j] && !seen[j]) { seen[j] = 1; part.push(j); } }
      let top = H, bottom = 0;
      for (const j of part) { const y = (j / W) | 0; top = Math.min(top, y); bottom = Math.max(bottom, y); }
      if (bottom - top < 28) for (const j of part) band[j] = 0;
    }
    for (let y = m.RIDGE * T; y < H; y++) for (let x = m.COAST * T; x < W; x++) {
      const lv = lvAt(x, y);
      if (!sideOk(x, y)) continue;
      // sườn đá: mép lồi lõm, chia tảng so le như đá núi
      const wide = 13 + bulgeAt(y, lv);
      const e = drop(x, y, 1, 0, lv, wide), w = drop(x, y, -1, 0, lv, wide), n = drop(x, y, 0, -1, lv, 6);
      const d = e && (!w || e <= w) ? e : w, east = d === e;
      if (d && band[y * W + x]) {
        const inner = wide - d, cw = 11, ch = 13;
        // tảng đá = ô Voronoi quanh tâm lệch ngẫu nhiên
        let f1 = 1e9, f2 = 1e9, id = 0, ox = 0, oy = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          const gx = Math.floor(x / cw) + i, gy = Math.floor(y / ch) + j, h = hash(gx, gy), px = (gx + (h % 100) / 100) * cw, py = (gy + ((h >> 8) % 100) / 100) * ch;
          const q = Math.hypot(x - px, (y - py) * .9);
          if (q < f1) { f2 = f1; f1 = q; id = h; ox = x - px; oy = y - py; } else if (q < f2) f2 = q;
        }
        let c = TILE.mid[T * (2 + (id % 3) * 3) + 3] || TILE.mid[T * 2 + 3];
        c = mix(c, east ? COOL : WARM, east ? .1 + (inner / wide) * .28 : .06);
        if (f2 - f1 < 1.3) c = mix(c, COOL, .5);                               // khe giữa các tảng
        else if (ox + oy * 1.4 < -4) c = mix(c, WARM, .26);                    // mặt đón sáng
        else if (ox + oy * 1.4 > 5) c = mix(c, COOL, .24);
        if (d <= 2) c = mix(c, COOL, d === 1 ? .65 : .35);
        const lip = 3 + Math.round(noise(x * 2, y, 6) * 5);
        if (inner < lip) c = inner >= lip - 1 ? mix(tone(DARK, lv), COOL, .15) : inner >= lip - 3 ? tone(HI, lv) : tone(BASE, lv);
        b.dot(x, y, c);
        continue;
      }
      if (n) b.dot(x, y, n === 1 ? mix(DARK, COOL, .4) : n <= 3 ? tone(HI, lv) : tone(HI, lv), n <= 3 ? 1 : .45);
    }
    // bóng đổ xuống tầng dưới phía đông (sáng từ trên trái)
    for (let y = m.RIDGE * T; y < H; y++) for (let x = m.COAST * T; x < W; x++) {
      const lv = lvAt(x, y);
      if (lv < 0 || typeAt(x, y) === 'ramp') continue;
      for (let k = 1; k <= 11; k++) if (lvAt(x - k, y) > lv) { b.dot(x, y, [30, 34, 62], k < 8 || ((x + y) & 1) ? .32 : .13); break; }
    }

    // ---- mặt vách từ tileset, gờ cỏ nhô, rêu rủ
    for (let x = 0; x < W; x++) for (const g of segs[x]) {
      const grass = tone(BASE, g.up), dk = mix(tone(DARK, g.up), COOL, .18);
      const FH = g.fh;
      for (let k = 0; k < FH - g.trim; k++) {
        const data = k >= FH - T ? TILE.base : TILE.mid, v = k >= FH - T ? k - (FH - T) : k % T;
        let c = data[Math.max(0, v) * T + (x % T)] || TILE.mid[x % T];
        c = mix(c, COOL, (k / FH) * .26 + (g.hollow ? .14 : 0));
        // khối đá lồi lõm: sáng bên trái, tối bên phải
        const bump = noise(x, g.up * 41 + (k >> 4), 11);
        c = mix(c, bump > .5 ? WARM : COOL, Math.abs(bump - .5) * .34);
        const seam = (x + Math.round(noise(x, g.top + k, 7) * 6)) % 23;       // khe đá chia khối
        if (seam === 0) c = mix(c, COOL, .32); else if (seam === 1) c = mix(c, WARM, .14);
        if (k >= FH - g.trim - 1) c = mix(c, COOL, .45);
        b.dot(x, g.top + k, c);
      }
      const lip = 3 + Math.round(noise(x, g.ty * 77, 9) * 6) + (noise(x + 333, g.ty, 4) > .7 ? 2 : 0);
      for (let k = -2; k < lip; k++) b.dot(x, g.top + k, k >= lip - 1 ? dk : k >= lip - 3 ? tone(HI, g.up) : grass);
      for (let k = 0; k < 6; k++) b.dot(x, g.top + lip + k, [34, 20, 44], k < 3 ? .45 : .2);
      if (hash(x, g.ty) % 19 === 0) { const len = 5 + hash(g.ty, x) % 11; for (let k = 0; k < len; k++) b.dot(x + (k > 6 ? 1 : 0), g.top + lip + k, k > len - 3 ? tone(HI, g.up) : dk); }
      for (let k = 0; k < 7; k++) b.dot(x, g.top + g.fh - g.trim + k, [30, 34, 62], k < 4 ? .34 : (x + k) & 1 ? .24 : .1);
    }
    // mỏm đá chìa ra khỏi vách và đá vụn dưới chân
    const boulder = (cx, cy, r) => { for (let j = -r; j <= 1; j++) for (let i = -r; i <= r; i++) if (i * i + j * j * 2 <= r * r) b.dot(cx + i, cy + j, j < -r / 2 ? STONE[5] : i > 0 ? STONE[2] : STONE[3]); };
    for (let x = 8; x < W - 16; x += 13) for (const g of segs[x]) {
      const h = hash(x, g.ty);
      if (h % 6 === 0) {
        const w = 9 + h % 6, y = g.top + Math.round(g.fh * .4) + (h >> 4) % 9;
        if (g.fh < 30) continue;
        for (let i = 0; i < w; i++) {
          const cut = i === 0 || i === w - 1 ? 1 : 0;
          b.dot(x + i, y + cut, STONE[5]); b.dot(x + i, y + 1 + cut, STONE[4]);
          for (let k = 2; k < 5 - cut; k++) b.dot(x + i, y + k, i < w / 2 ? STONE[3] : STONE[2]);
          for (let k = 0; k < 3; k++) b.dot(x + i, y + 5 - cut + k, [34, 20, 44], .4 - k * .1);
        }
      }
      if (h % 4 === 1) boulder(x, g.top + g.fh, 2 + (h >> 7) % 4);
    }

    // ---- lối lên: dốc đất uốn chữ S, mép đá, vài phiến đá lát so le
    m.ramps.forEach((r, i) => {
      const cx = r.x * T + r.w * T / 2, top = (r.y + 1) * T - 13, bot = (r.y + 1) * T + 3 * T + 5;
      const WOOD = ['#452a1d', '#6e4328', '#98602f', '#bd8749', '#dcae6c'].map(hex), ROPE = ['#8a7448', '#d8c38c'].map(hex);
      // đất mòn hình bầu ở đầu và chân thang
      for (const [py, rx, ry] of [[top + 3, 13, 6], [bot + 3, 17, 8]]) for (let j = -ry; j <= ry; j++) for (let q = -rx; q <= rx; q++) {
        const d = (q / rx) ** 2 + (j / ry) ** 2 + (noise(cx + q, py + j, 5) - .5) * .7;
        if (d < 1) b.dot(cx + q, py + j, d > .62 ? PATH[1] : PATH[2], d > .62 && ((q + j) & 1) ? .6 : 1);
      }
      // nửa bề rộng: chân rộng hơn đỉnh (thang dựa nghiêng vào vách)
      const half = y => 8 + Math.round((y - top) / (bot - top) * 3);
      for (let y = top + 8; y < bot + 3; y++) for (let q = -half(y); q <= half(y) + 5; q++) b.dot(cx + q, y, [34, 20, 44], q > half(y) ? .3 : .13);   // bóng đổ
      for (let y = top + 6, n = 0; y < bot - 3; y += 7, n++) {
        const h = hash(n, i + 7), w = half(y), tilt = (h % 3) - 1;                 // bậc đẽo tay: hơi lệch, không đều
        for (let q = -w - 1; q <= w + 1; q++) {
          const yy = y + Math.round(q / (w + 1) * tilt * .8);
          b.dot(cx + q, yy, WOOD[4]); b.dot(cx + q, yy + 1, WOOD[(h >> 4) % 4 === 0 ? 2 : 3]); b.dot(cx + q, yy + 2, WOOD[1]); b.dot(cx + q, yy + 3, [34, 20, 44], .4);
        }
        for (const side of [-1, 1]) { const px = cx + side * w - 1; b.box(px, y, 3, 1, ROPE[1]); b.box(px, y + 1, 3, 1, ROPE[0]); b.box(px, y + 2, 3, 1, ROPE[1]); }
      }
      for (const side of [-1, 1]) for (let y = top - 3; y < bot; y++) {
        const x = cx + side * (half(y) + 1) - 1 + (noise(y, i * 9 + side, 11) > .62 ? side : 0);   // cây làm tay thang hơi cong
        const grain = hash(y >> 2, i + side) % 4 === 0;
        b.dot(x - 1, y, WOOD[0]); b.dot(x, y, WOOD[grain ? 2 : 3]); b.dot(x + 1, y, WOOD[side < 0 ? 2 : 1]); b.dot(x + 2, y, WOOD[0]);
        if (y === top - 3) { b.dot(x, y - 1, WOOD[4]); b.dot(x + 1, y - 1, WOOD[4]); }
      }
      // cỏ mọc quanh chân thang
      for (let n = 0; n < 9; n++) {
        const h = hash(n, i + 31), x = cx + (n % 2 ? 1 : -1) * (9 + h % 9), y = bot + (h >> 5) % 6, len = 3 + (h >> 9) % 4;
        for (let k = 0; k < len; k++) { b.dot(x, y - k, k > len - 2 ? HI : DARK); b.dot(x + 2, y - k + 2, DARK); }
      }
    });

    // ---- bụi cây, tảng đá bám hông đồi và chân vách
    for (let ty = 3; ty < m.H - 1; ty++) for (let tx = m.COAST + 1; tx < m.W - 1; tx++) {
      if (m.type[ty][tx] !== 'ground' || m.walk[ty][tx]) continue;
      const k = hash(tx * 7, ty * 3);
      if (k % 3 === 0 && !winter) K.bush(b, tx * T + 4 + k % 9, ty * T + 8 + (k >> 4) % 7, 3 + k % 3);
      else if (k % 3 === 1) boulder(tx * T + 4 + k % 9, ty * T + 9 + (k >> 4) % 6, 3 + (k >> 8) % 3);
    }
    for (let x = m.COAST * T + 20; x < W - 8; x += 9) for (const g of segs[x]) {
      const k = hash(x, g.up);
      if (k % 7 === 0 && !winter && !onTrail(x, g.top + g.fh + 4)) K.bush(b, x, g.top + g.fh + 2, 3 + k % 3);
    }

    // ---- đá quanh hồ, đá kê hai bên miệng và chân thác
    {
      const rockAt = (x, y, r) => { for (let j = -r; j <= 2; j++) for (let i = -r; i <= r; i++) if (i * i + j * j * 1.8 <= r * r) b.dot(x + i, y + j, j < -r / 2 ? STONE[5] : j > 0 ? STONE[1] : i > r / 3 ? STONE[2] : STONE[3]); b.box(x - r + 1, y + 2, r * 2 - 1, 2, [30, 40, 70], .35); };
      m.pooldefs.forEach((p, n) => {
        for (let k = 0; k < 26; k++) {
          const h = hash(k, n + 3), a = k / 26 * Math.PI * 2 + (h % 10) / 40;
          if (h % 3 === 0) continue;
          const x = Math.round(p.cx * T + Math.cos(a) * (p.rx * T + 1)), y = Math.round(p.cy * T + Math.sin(a) * (p.ry * T + 1));
          if (typeAt(x, y) === 'ramp' || segs[x]?.some(g => y >= g.top - 4 && y < g.top + g.fh + 2) || Math.abs(x - 126 * T) < 22 && n < 3) continue;
          rockAt(x, y, 2 + (h >> 6) % 4);
        }
      });
      for (const w of m.waterfalls) {
        const cx = (w.x + w.width / 2) * T, lip = w.top * T, foot = (w.top + 3) * T;
        for (const side of [-1, 1]) {
          rockAt(cx + side * 18, lip + 2, 5); rockAt(cx + side * 17, lip + 16, 3);
          rockAt(cx + side * 21, foot + 4, 6); rockAt(cx + side * 28, foot + 9, 3);
        }
      }
    }

    // ---- núi đá phía bắc: nền rừng xa phủ sương, đỉnh đá sáng trái tối phải, chân có bụi
    const RH = m.RIDGE * T, left = m.COAST * T + 10;
    const peaks = [];
    for (let x = left + 20, n = 0; x < W + 60; n++) { const k = hash(n, 911); peaks.push({ x, h: 22 + k % 27, w: 34 + (k >> 8) % 34 }); x += 30 + (k >> 16) % 40; }
    for (let x = left; x < W; x++) {
      let best = null, high = 0;
      for (const p of peaks) { const v = p.h * (1 - Math.abs(x - p.x) / p.w); if (v > high) { high = v; best = p; } }
      const foot = RH - 2 + Math.round((noise(x, 3, 27) - .5) * 14), crest = Math.round(foot - 9 - high - noise(x, 8, 6) * 5);
      const fade = Math.min(1, (x - left) / 40);
      for (let y = 0; y < foot; y++) {
        if (y < crest) { b.dot(x, y, mix([70, 104, 108], [46, 74, 86], noise(x, y, 9)), fade); continue; }
        const d = y - crest, lit = x < (best ? best.x + Math.round((noise(y, best.x, 8) - .5) * 14) : x + 1);
        let c = lit ? STONE[d < 3 ? 5 : 3] : STONE[d < 3 ? 3 : 2];
        if (winter && d < 9 + noise(x, y, 4) * 8) { b.dot(x, y, lit ? [246, 250, 255] : [196, 212, 234], fade); continue; }
        const crack = (x + Math.round(noise(x, y, 7) * 9) + (lit ? y : -y) + 4000) % 17;
        if (crack === 0) c = STONE[1]; else if (crack === 1 && lit) c = STONE[4];
        if (y > foot - 12 && noise(x, y, 6) > .5 - (y - foot + 12) / 30) c = noise(x + 50, y, 3) > .5 ? BASE : DARK;
        b.dot(x, y, c, fade);
      }
      for (let k = 0; k < 6; k++) b.dot(x, foot + k, [30, 34, 62], (.34 - k * .05) * fade);
    }
    // mép biển từng hàng (cho sóng vỗ)
    b.coast = Array.from({ length: H }, (_, y) => coast(y));
    return b;
  }
  return { render, T, SEASONS };
};
