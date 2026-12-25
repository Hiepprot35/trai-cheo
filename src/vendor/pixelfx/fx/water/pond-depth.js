import { Rng, hex, mix, clamp, TAU } from "../../core/index.js";

export const meta = {
  name: "Pond depth",
  desc: "Water with depth, from above: stones and weed on the bed, caustic light, fish rising and sinking over their own shadows, lily pads, bubbles and a leaping fish.",
  tags: ["water", "fish", "pond", "ambient", "game"],
  size: [200, 128],
  origin: [0, 0],
  duration: 8,
  loop: true,
  fps: 12,
  bg: "dark",
  options: {
    mask: null, // Uint8Array w*h, 1 = water to draw on; none = a demo pond
    dist: null, // Uint8Array w*h, pixels to the shore
    w: 200, h: 128,
    fish: 6, school: 6, lily: 5, weed: 12, stones: 16, flowers: true, jumps: true,
    threats: null, // [{ x, y }] in frame pixels that the fish flee from
    seed: 9,
  },
};

const SPECIES = [
  { body: "#f28a34", patch: "#fff2dc", fin: "#ffc27a" }, // koi cam
  { body: "#f3efe6", patch: "#d9442c", fin: "#ffffff" }, // koi trắng đỏ
  { body: "#f4c53c", patch: "#e07c18", fin: "#ffe48a" }, // cá vàng
  { body: "#5f7f58", patch: "#3a5846", fin: "#90ae74" }, // chép
  { body: "#33506a", patch: "#1d3248", fin: "#52748c" }, // trê sẫm
];
const MINNOW = { body: "#cfe6e8", patch: "#8fb8c4", fin: "#eafcff" };
const DEEP = hex("#1f6488"), SHADOW = hex("#07223c"), EYE = hex("#101820");
const CAUSTIC = hex("#d4f8ff"), STONE_LO = hex("#17384c"), STONE = hex("#3f6a70"), STONE_HI = hex("#8fb4a4");
const WEED = hex("#1d5c40"), WEED_HI = hex("#5ca862");
const PAD_LO = hex("#1f5a34"), PAD = hex("#3f9244"), PAD_HI = hex("#8ccc58");
const PETAL = hex("#ffd4e6"), PETAL_LO = hex("#f08ab4"), POLLEN = hex("#ffd84a");
const FOAM = hex("#eafcff");

// vân nắng: lưới 48x48 lặp khít, 12 khung lặp khít
const TILE = 48, FRAMES = 12;
let caustics = null;
function causticTiles() {
  if (caustics) return caustics;
  caustics = [];
  for (let f = 0; f < FRAMES; f++) {
    const m = new Uint8Array(TILE * TILE), ph = (f / FRAMES) * TAU;
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const u = (x / TILE) * TAU, v = (y / TILE) * TAU;
      const a = Math.sin(2 * u + 1.3 * Math.sin(v + ph)) + Math.sin(2 * v + 1.3 * Math.sin(u - ph));
      const b = Math.sin(u + v + ph) * 0.35;
      m[y * TILE + x] = Math.abs(a + b) < 0.16 ? 1 : 0;
    }
    caustics.push(m);
  }
  return caustics;
}

function demoPond(w, h) {
  const mask = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = Math.hypot((x - w / 2) / (w / 2 - 6), (y - h / 2) / (h / 2 - 6)) + Math.sin(Math.atan2(y - h / 2, x - w / 2) * 5) * 0.04;
    mask[y * w + x] = q < 1 ? 1 : 0;
  }
  return mask;
}

/** Pixels to the nearest non-water cell, two-pass, capped at 255. */
export function shoreDistance(mask, w, h) {
  const d = new Uint8Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = mask[i] ? 255 : 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x]) d[y * w + x] = Math.min(d[y * w + x], at(x - 1, y) + 1, at(x, y - 1) + 1);
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) if (d[y * w + x]) d[y * w + x] = Math.min(d[y * w + x], at(x + 1, y) + 1, at(x, y + 1) + 1);
  return d;
}

export function create(o) {
  const W = o.w, H = o.h, demo = !o.mask;
  const mask = o.mask ?? demoPond(W, H), dist = o.dist ?? shoreDistance(mask, W, H);
  const R = new Rng(o.seed), tiles = causticTiles();
  const cells = [];
  for (let i = 0; i < mask.length; i++) if (mask[i]) cells.push(i);
  const distAt = (x, y) => { x |= 0; y |= 0; return x < 0 || y < 0 || x >= W || y >= H ? 0 : dist[y * W + x]; };
  const spot = (min, max = 255) => {
    for (let k = 0; k < 80; k++) {
      const i = cells[R.int(0, cells.length - 1)];
      if (dist[i] >= min && dist[i] <= max) return { x: i % W, y: (i / W) | 0 };
    }
    return null;
  };
  const wet = (x, y) => x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x];

  // ---- đáy: sỏi nằm ở mép nông, mờ dần vào chỗ sâu
  const bed = [];
  for (let i = 0; i < o.stones; i++) {
    const s = spot(4, 14);
    if (!s) continue;
    const n = R.int(1, 3);
    for (let k = 0; k < n; k++) {
      const x = s.x + R.int(-4, 4), y = s.y + R.int(-2, 2), big = R.next() < 0.45;
      const px = [[0, 0, STONE_HI], [1, 0, STONE], [0, 1, STONE], [1, 1, STONE_LO], ...(big ? [[2, 0, STONE], [2, 1, STONE_LO], [1, -1, STONE_HI], [0, 2, STONE_LO], [1, 2, STONE_LO]] : [])];
      for (const [dx, dy, c] of px) bed.push([x + dx, y + dy, c, 0.55]);
    }
  }
  const weeds = [];
  for (let i = 0; i < o.weed; i++) {
    const s = spot(5, 16);
    if (!s) continue;
    for (let k = -1; k <= 1; k++) weeds.push({ x: s.x + k * 2, y: s.y + Math.abs(k), n: R.int(4, 9) - Math.abs(k) * 2, ph: R.range(0, TAU) });
  }

  // ---- cá
  const makeFish = (sp, len, speed) => {
    const s = spot(8) ?? spot(2) ?? { x: W / 2, y: H / 2 };
    return { x: s.x, y: s.y, a: R.range(0, TAU), turn: 0, len, speed, z: R.range(0.15, 0.7), zp: R.range(0, TAU), ph: R.range(0, TAU), flee: 0, jump: -1, k: R.range(0, TAU),
      col: { body: hex(sp.body), patch: hex(sp.patch), fin: hex(sp.fin) } };
  };
  const fish = [];
  for (let i = 0; i < o.fish; i++) fish.push(makeFish(SPECIES[(i + R.int(0, 1)) % SPECIES.length], R.range(12, 18), R.range(9, 16)));
  const lead = o.school ? makeFish(MINNOW, 7, 17) : null;
  const school = [];
  for (let i = 0; i < o.school; i++) {
    const f = makeFish(MINNOW, R.range(5, 7), 17);
    f.off = { x: R.range(-13, 13), y: R.range(-10, 10) };
    f.x = lead.x + f.off.x; f.y = lead.y + f.off.y;
    school.push(f);
  }

  const lilies = [];
  for (let i = 0; i < o.lily * 3 && lilies.length < o.lily; i++) {
    const s = spot(8, 18);
    if (!s || lilies.some((l) => Math.hypot(l.x - s.x, l.y - s.y) < 13)) continue;
    lilies.push({ ...s, r: R.range(3.4, 6), notch: R.range(0, TAU), flower: R.next() < 0.4, ph: R.range(0, TAU) });
  }

  const bubbles = [], rings = [], drops = [];
  let t = 0, nextBubble = 0.4, nextJump = R.range(2, 5);

  const splash = (x, y) => {
    rings.push({ x, y, t: 0, life: 0.9, r: 10 });
    rings.push({ x, y, t: -0.18, life: 0.9, r: 7 });
    for (let i = 0; i < 9; i++) drops.push({ x, y, vx: R.range(-26, 26), vy: R.range(-50, -18), t: 0, life: R.range(0.25, 0.5), y0: y });
  };

  // đổi hướng mượt về phía `want`, tối đa `rate` rad/s
  const steer = (f, want, rate, dt) => {
    let d = ((want - f.a + Math.PI) % TAU + TAU) % TAU - Math.PI;
    f.a += clamp(d, -rate * dt, rate * dt);
  };

  const swim = (f, dt, goal) => {
    f.ph += dt * (4 + f.speed * (f.flee > 0 ? 0.9 : 0.28));
    if (f.jump >= 0) {
      f.jump += dt / 0.75;
      f.x += Math.cos(f.a) * 26 * dt; f.y += Math.sin(f.a) * 26 * dt;
      if (f.jump >= 1) { f.jump = -1; f.z = 0.3; splash(f.x, f.y); }
      return;
    }
    for (const th of o.threats ?? []) {
      if (Math.hypot(f.x - th.x, f.y - th.y) < 52) { f.flee = 1.3; f.from = th; }
    }
    f.flee -= dt;
    f.turn += R.range(-1, 1) * dt * 6;
    f.turn *= 1 - dt * 1.6;
    f.a += f.turn * dt;
    if (f.flee > 0) steer(f, Math.atan2(f.y - f.from.y, f.x - f.from.x), 8, dt);
    else if (goal) steer(f, Math.atan2(goal.y - f.y, goal.x - f.x), 3, dt);
    // gần bờ thì quay về phía nước sâu hơn
    const look = f.len * 0.5 + 6;
    if (distAt(f.x + Math.cos(f.a) * look, f.y + Math.sin(f.a) * look) < 6) {
      const gx = distAt(f.x + 6, f.y) - distAt(f.x - 6, f.y), gy = distAt(f.x, f.y + 6) - distAt(f.x, f.y - 6);
      steer(f, gx || gy ? Math.atan2(gy, gx) : f.a + Math.PI, 6, dt);
    }
    const v = f.speed * (f.flee > 0 ? 3 : 1);
    const nx = f.x + Math.cos(f.a) * v * dt, ny = f.y + Math.sin(f.a) * v * dt;
    if (distAt(nx, ny) >= 3 || distAt(nx, ny) >= distAt(f.x, f.y)) { f.x = nx; f.y = ny; }
    else f.a += Math.PI * dt * 5;
    const target = f.flee > 0 ? 0.85 : 0.42 + 0.38 * Math.sin(t * 0.45 + f.zp);
    f.z += (target - f.z) * Math.min(1, dt * 1.4);
  };

  const update = (dt) => {
    t += dt;
    for (const f of fish) swim(f, dt);
    if (lead) {
      swim(lead, dt);
      for (const f of school) {
        const goal = { x: lead.x + f.off.x, y: lead.y + f.off.y };
        f.speed = 12 + Math.min(14, Math.hypot(goal.x - f.x, goal.y - f.y) * 0.8);
        swim(f, dt, goal);
      }
    }
    if ((nextBubble -= dt) <= 0) {
      nextBubble = R.range(0.3, 1.1);
      const s = spot(7);
      if (s) bubbles.push({ ...s, t: 0, life: R.range(1, 1.8) });
    }
    if (o.jumps && (nextJump -= dt) <= 0) {
      nextJump = R.range(4, 10);
      const f = fish.find((c) => c.jump < 0 && c.flee <= 0 && distAt(c.x, c.y) > 12 && distAt(c.x + Math.cos(c.a) * 22, c.y + Math.sin(c.a) * 22) > 8);
      if (f) { f.jump = 0; splash(f.x, f.y); fish.push(fish.splice(fish.indexOf(f), 1)[0]); }
    }
    for (const list of [bubbles, rings, drops]) {
      for (let i = list.length - 1; i >= 0; i--) if ((list[i].t += dt) >= list[i].life) list.splice(i, 1);
    }
    for (const d of drops) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 190 * dt; }
  };

  // dáng cá nhìn từ trên: rải đĩa dọc sống lưng đang uốn, mỗi điểm ảnh giữ một mã màu
  const shape = (f, len, wid) => {
    const cells = new Map(), ca = Math.cos(f.a), sa = Math.sin(f.a), amp = len * 0.13;
    const set = (x, y, c) => cells.set((Math.round(x) + 512) * 1024 + (Math.round(y) + 512), c);
    const at = (s) => {
      const bend = Math.sin(f.ph - s * 3.4) * amp * s * s, back = (s - 0.45) * len;
      return [f.x - ca * back - sa * bend, f.y - sa * back + ca * bend];
    };
    const radius = (s) => wid * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(1, s * 0.86 + 0.09)))) * (s > 0.6 ? 1 - (s - 0.6) * 1.7 : 1);
    // đuôi xoè
    const [ex, ey] = at(1), [mx, my] = at(0.86), tl = Math.max(2, Math.round(len * 0.24));
    const tx = ex - mx, ty = ey - my, tn = Math.hypot(tx, ty) || 1, ux = tx / tn, uy = ty / tn;
    for (let k = 0; k <= tl; k++) {
      const spread = (k / tl) * wid * 1.15;
      for (let j = -spread; j <= spread; j += 0.7) if (Math.abs(j) >= spread * 0.3 || k < tl * 0.5) set(ex + ux * k - uy * j, ey + uy * k + ux * j, 2);
    }
    // vây ngực
    const [fx, fy] = at(0.34), rf = radius(0.34);
    for (const side of [-1, 1]) for (let k = 0; k < Math.max(2, len * 0.18); k++) set(fx - ca * k * 0.8 - sa * side * (rf + k * 0.7), fy - sa * k * 0.8 + ca * side * (rf + k * 0.7), 2);
    for (let s = 0; s <= 1.0001; s += 0.6 / len) {
      const [cx, cy] = at(s), r = radius(s);
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > r * r + 0.25) continue;
        const side = (dx + dy) / 1.41; // nắng từ trên-trái
        let c = side < -r * 0.35 ? 3 : side > r * 0.4 ? 4 : 0;
        if (len >= 9 && Math.sin(s * 10 + f.k) + Math.sin(s * 4.3 + f.k * 2) > 0.55 && s > 0.12 && s < 0.85) c = c === 4 ? 6 : 1;
        set(x, y, c);
      }
    }
    if (len >= 11) {
      const [hx, hy] = at(0.11), r = radius(0.11);
      for (const side of [-1, 1]) set(hx - sa * side * (r - 0.4), hy + ca * side * (r - 0.4), 5);
    }
    return cells;
  };
  const unkey = (k) => [((k / 1024) | 0) - 512, (k % 1024) - 512];
  const sizeOf = (f) => { const len = f.len * (1.08 - f.z * 0.28); return [len, len * (f.len < 9 ? 0.17 : 0.2)]; };

  const drawFish = (p, f, alpha, fog, lift = 0) => {
    const [len, wid] = sizeOf(f), C = f.col;
    const tone = [C.body, C.patch, C.fin, mix(C.body, FOAM, 0.35), mix(C.body, SHADOW, 0.3), EYE, mix(C.patch, SHADOW, 0.25)].map((c) => mix(c, DEEP, fog));
    for (const [k, code] of shape(f, len, wid)) {
      const [x, y] = unkey(k);
      if (lift || wet(x, y)) p.blendPx(x, y - lift, tone[code], code === 2 ? alpha * 0.8 : alpha);
    }
  };

  const ink = (p, x, y, c, a) => { x = Math.round(x); y = Math.round(y); if (wet(x, y)) p.blendPx(x, y, c, a); };

  const draw = (p) => {
    if (demo) {
      for (let i = 0; i < W * H; i++) {
        const d = dist[i];
        const c = !d ? hex("#6fae54") : d <= 2 ? hex("#9adcf0") : d <= 6 ? hex("#42acc8") : d <= 15 ? hex("#2f93b8") : hex("#226e92");
        p.put(i % W, (i / W) | 0, c);
      }
    }
    for (const [x, y, c, a] of bed) ink(p, x, y, c, a);
    for (const w of weeds) {
      for (let j = 0; j < w.n; j++) {
        const x = w.x + Math.sin(t * 1.4 + w.ph + j * 0.45) * (j / w.n) * 2.6;
        ink(p, x, w.y - j, j > w.n - 3 ? WEED_HI : WEED, 0.72);
        if (j % 3 === 1) ink(p, x + (j % 2 ? 1 : -1), w.y - j, WEED, 0.55);
      }
    }
    // vân nắng rõ ở chỗ nông, gần như tắt ở lòng sâu
    const tile = tiles[Math.floor(t * 7) % FRAMES];
    for (const i of cells) {
      const d = dist[i];
      if (d < 3) continue;
      const x = i % W, y = (i / W) | 0;
      if (tile[(y % TILE) * TILE + (x % TILE)]) p.blendPx(x, y, CAUSTIC, d < 10 ? 0.26 : d < 18 ? 0.15 : 0.08);
    }
    const all = [...fish, ...school].filter((f) => f.jump < 0).sort((a, b) => b.z - a.z);
    // bóng cá trên đáy: cá càng nổi cao thì bóng càng lệch xa thân
    for (const f of all) {
      const [len, wid] = sizeOf(f), h = 1 - f.z, ox = 2 + 5 * h, oy = 3 + 8 * h;
      for (const [k] of shape(f, len, wid)) {
        const [x, y] = unkey(k);
        ink(p, x + ox, y + oy, SHADOW, 0.2 + f.z * 0.16);
      }
    }
    // cá con bớt mờ, kẻo nhìn như rác nổi
    for (const f of all) { const k = f.len < 9 ? 0.5 : 1; drawFish(p, f, 1 - f.z * 0.3 * k, f.z * 0.48 * k); }

    for (const l of lilies) {
      const bob = Math.round(Math.sin(t * 0.9 + l.ph) * 0.8), x = l.x + bob, y = l.y, r = l.r;
      const inPad = (dx, dy) => {
        if ((dx * dx) / (r * r) + (dy * dy) / (r * r * 0.5) > 1) return false;
        const d = ((Math.atan2(dy, dx) - l.notch) % TAU + TAU) % TAU;
        return !(d < 0.7 && dx * dx + dy * dy > 1);
      };
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) if (inPad(dx, dy)) ink(p, x + dx + 4, y + dy + 7, SHADOW, 0.34);
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        if (!inPad(dx, dy)) continue;
        let c = dx + dy * 1.4 < -r * 0.45 ? PAD_HI : PAD;
        if (!inPad(dx, dy + 1) || !inPad(dx + 1, dy)) c = PAD_LO;
        ink(p, x + dx, y + dy, c, 1);
      }
      if (l.flower && o.flowers) {
        for (const [dx, dy, c] of [[-2, -1, PETAL_LO], [2, -1, PETAL_LO], [-1, -2, PETAL], [1, -2, PETAL], [0, -3, PETAL], [-1, -1, PETAL], [1, -1, PETAL], [0, -1, POLLEN], [0, -2, POLLEN], [-1, 0, PETAL_LO], [0, 0, PETAL], [1, 0, PETAL_LO]]) ink(p, x + dx, y + dy, c, 1);
      }
    }
    // bọt khí nổi lên: chấm mờ ở sâu, sáng dần, tới mặt thì vỡ thành vòng nhỏ
    for (const b of bubbles) {
      const k = b.t / b.life;
      if (k < 0.8) {
        const x = b.x + Math.sin(b.t * 6) * 0.8, y = b.y - k * 7;
        ink(p, x, y, FOAM, 0.25 + k * 0.7);
        if (k > 0.45) ink(p, x + 1, y + 1, SHADOW, 0.3);
      } else {
        const r = 1 + (k - 0.8) * 14;
        for (let a = 0; a < TAU; a += 0.7) ink(p, b.x + Math.cos(a) * r, b.y - 6 + Math.sin(a) * r * 0.6, FOAM, (1 - k) * 4);
      }
    }
    for (const g of rings) {
      if (g.t < 0) continue;
      const k = g.t / g.life, r = 2 + g.r * k;
      for (let a = 0; a < TAU; a += 1 / r) ink(p, g.x + Math.cos(a) * r, g.y + Math.sin(a) * r * 0.6, FOAM, (1 - k) * 0.85);
    }
    for (const f of fish) {
      if (f.jump < 0) continue;
      const lift = Math.round(Math.sin(f.jump * Math.PI) * 13);
      for (const [k] of shape(f, f.len, f.len * 0.2)) { const [x, y] = unkey(k); ink(p, x, y, SHADOW, 0.3); }
      const z = f.z;
      f.z = 0; drawFish(p, f, 1, 0, lift); f.z = z;
    }
    for (const d of drops) p.blendPx(Math.round(d.x), Math.round(d.y), FOAM, 1 - d.t / d.life);
  };

  return { update, draw, fish, school };
}
