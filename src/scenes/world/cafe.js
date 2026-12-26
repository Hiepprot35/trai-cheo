// Làm chủ quán ở sân trước quán cà phê: khách tới ngồi, nhận order, lấy cà phê ở cửa sổ quán, bưng ra, thu Xu.
import { readJSON, writeJSON } from '../../core/storage.js';
import { G, texKey } from '../../core/data.js';
import { Economy } from '../../systems/progress/economy.js';
import { SFX } from '../../systems/audio/sfx.js';
import { say, openMenu } from '../../ui/ui.js';
import { MapData } from '../../maps/cache.js';
import { Actor } from '../../engine/Actor.js';

const SAVE_KEY = 'trai-cheo-cafe-v1';
const PRICE = 10, TIP = 3, TIP_WINDOW = 30;              // tiền một ly, tiền boa nếu bưng ra trong 30 giây
const ASK_PATIENCE = 60, DRINK_PATIENCE = 75, DRINK_TIME = 14;
const ARRIVE = [10, 22];                                 // giây giữa hai lượt khách
const OPEN_SETS = 3, SET_PRICE = [150, 220, 300, 380], WAITER_PRICE = 400;
const TRAY = 2, BREW_TIME = 1.2;
const SCALE = 1, REACH = 32, SEAT = 20, GUEST_SPEED = 34, WAITER_SPEED = 48;
const ORIGIN_Y = 58 / 64;                                // khung 96x64 của bàn ghế: chân ở hàng 58
const KINDS = ['student', 'artist', 'baker', 'musician', 'florist', 'postman', 'elder', 'glasses', 'guy', 'frenchLady', 'blonde', 'tourist'];

const between = ([a, b]) => a + Math.random() * (b - a);
const load = () => {
  try {
    const d = readJSON(SAVE_KEY);
    if (d) return { sets: Math.min(OPEN_SETS + SET_PRICE.length, Math.max(OPEN_SETS, d.sets | 0)), waiter: !!d.waiter, served: d.served | 0 };
  } catch { /* dữ liệu hỏng thì chơi lại từ đầu */ }
  return { sets: OPEN_SETS, waiter: false, served: 0 };
};

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const cache = {};
const once = (key, make) => cache[key] || (cache[key] = make());

// khách ngồi: nửa trên của model nhìn nghiêng, đùi và cẳng chân vẽ theo màu quần. side 0 = ghế trái, 1 = ghế phải
function seated(kind, side) {
  return once(`sit:${kind}:${side}`, () => {
    // khách ngồi được ghép sẵn vào canvas riêng nên phải thu nhỏ ở đây (Actor không còn biết _s)
    const raw = guestSprite(kind, 0, true, 'side'), k = raw._s || 1;
    const [src, small] = canvas(Math.round(raw.width * k), Math.round(raw.height * k));
    small.drawImage(raw, 0, 0, src.width, src.height);
    const sw = src.width, sh = src.height;
    const px = src.getContext('2d').getImageData(0, 0, sw, sh).data;
    let top = sh, bottom = 0;
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (px[(y * sw + x) * 4 + 3]) { top = Math.min(top, y); bottom = Math.max(bottom, y + 1); }
    const count = new Map();
    for (let y = bottom - 8; y < bottom - 2; y++) for (let x = 0; x < sw; x++) {
      const i = (y * sw + x) * 4;
      if (px[i + 3] && px[i] * 0.3 + px[i + 1] * 0.6 + px[i + 2] * 0.1 > 45) {
        const col = `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`;
        count.set(col, (count.get(col) || 0) + 1);
      }
    }
    const pants = [...count].sort((a, b) => b[1] - a[1])[0]?.[0] || '#4a4050';
    // vẽ cho ghế trái (nhìn sang phải), ghế phải thì lật cả khung 96x64
    const [c, x] = canvas(96, 64), base = 57, seat = base - 14, sx = 48 - 29 + 9, cut = bottom - 9;
    const leg = (col, bx, by, w, h) => { x.fillStyle = col; x.fillRect(bx, by, w, h); };
    leg('#2c1b2c', sx - 4, seat - 4, 16, 7); leg('#2c1b2c', sx + 6, seat, 7, base - seat);
    leg(pants, sx - 3, seat - 3, 14, 5); leg(pants, sx + 7, seat, 5, base - 3 - seat); leg('#2c1b2c', sx + 7, base - 3, 7, 3);
    x.drawImage(src, 0, top, sw, cut - top, sx - sw / 2, seat + 1 - (cut - top), sw, cut - top);
    if (!side) return c;
    const [f, fx] = canvas(96, 64);
    fx.translate(96, 0); fx.scale(-1, 1); fx.drawImage(c, 0, 0);
    return f;
  });
}

const rects = (x, list) => { for (const [col, rx, ry, rw, rh] of list) { x.fillStyle = col; x.fillRect(rx, ry, rw, rh); } };
const INK = '#2c1b2c', PAPER = '#fff6dc', BROWN = '#8a4a2a', ROSE = '#a8423c';
function bubble(kind) {
  return once(`bubble:${kind}`, () => {
    const [c, x] = canvas(15, 17);
    rects(x, [[INK, 1, 0, 13, 14], [INK, 0, 1, 15, 12], [PAPER, 1, 1, 13, 12], [INK, 5, 14, 5, 1], [INK, 6, 15, 3, 1], [INK, 7, 16, 1, 1], [PAPER, 6, 13, 3, 1], [PAPER, 7, 14, 1, 1]]);
    if (kind === 'ask') rects(x, [[ROSE, 5, 3, 5, 2], [ROSE, 9, 4, 2, 3], [ROSE, 7, 6, 3, 2], [ROSE, 6, 8, 2, 1], [ROSE, 6, 10, 2, 2]]);
    else rects(x, [['#b5ae9a', 5, 2, 1, 2], ['#b5ae9a', 8, 2, 1, 2], [BROWN, 4, 5, 7, 6], [BROWN, 11, 6, 2, 1], [BROWN, 11, 9, 2, 1], [BROWN, 12, 6, 1, 4], [INK, 3, 11, 9, 1]]);
    return c;
  });
}
const trayCup = () => once('tray', () => {
  const [c, x] = canvas(9, 9);
  rects(x, [[INK, 0, 2, 7, 7], [PAPER, 1, 3, 5, 5], [BROWN, 1, 3, 5, 1], [INK, 7, 3, 2, 4], [PAPER, 7, 4, 1, 2]]);
  return c;
});
const coinText = n => once(`coin:${n}`, () => {
  const t = pixText(`+${n} Xu`, '#ffd45a', 7, true), [c, x] = canvas(t.width + 2, t.height + 2);
  const [sil, sx] = canvas(t.width, t.height);
  sx.drawImage(t, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = INK; sx.fillRect(0, 0, t.width, t.height);
  for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) x.drawImage(sil, dx, dy);
  x.drawImage(t, 1, 1);
  return c;
});

export const cafeMethods = {
  initCafeYard() {
    const yard = MapData.world.cafeYard;
    if (!yard || !this.textures.exists('cafe_table_red')) { this.cafeShop = null; return; }
    const data = load();
    const piece = (key, t, depth) => this.add.image(t.x, t.y, key).setOrigin(0.5, ORIGIN_Y).setScale(SCALE).setDepth(depth);
    const sets = yard.sets.map(t => ({
      x: t.x, y: t.y, solid: t.solid, open: false, seats: [null, null],
      parts: [piece('cafe_chair_l', t, t.y - 1), piece('cafe_chair_r', t, t.y - 1), piece(`cafe_table_${t.cloth}`, t, t.y)],
      cups: [piece('cafe_cup_l', t, t.y + 0.1), piece('cafe_cup_r', t, t.y + 0.1)],
    }));
    this.cafeShop = {
      yard, data, sets, guests: [], cups: 0, brew: 0, spawnT: 3, waiter: null, pops: [], told: false,
      bars: this.add.graphics().setDepth(8.1e5),
      order: this.add.image(yard.counter.x, yard.counter.y - 34, texKey(this, bubble('cup'))).setDepth(8e5).setVisible(false),
      tray: [0, 1].map(() => this.add.image(0, 0, texKey(this, trayCup())).setDepth(8e5).setVisible(false)),
    };
    this.openCafeSets();
    if (data.waiter) this.hireCafeWaiter();
  },
  // dọn bàn ghế, khách và nhân viên khi quán bị phá
  closeCafeYard() {
    const c = this.cafeShop;
    if (!c) return;
    const walker = a => { a.sh.destroy(); a.im.destroy(); };
    for (const s of c.sets) for (const im of [...s.parts, ...s.cups]) im.destroy();
    for (const g of c.guests) { walker(g.a); g.sit?.destroy(); g.mark?.destroy(); }
    if (c.waiter) walker(c.waiter.a);
    for (const o of [c.bars, c.order, ...c.tray, ...c.pops.map(p => p.im)]) o.destroy();
    this.cafeShop = null;
  },
  openCafeSets() {
    const c = this.cafeShop;
    c.sets.forEach((s, i) => {
      s.open = i < c.data.sets;
      for (const im of s.parts) im.setVisible(s.open);
      for (const im of s.cups) im.setVisible(false);
      if (s.open) this._clearedSolids.delete(s.solid); else this._clearedSolids.add(s.solid);
    });
    this.rebuildWorldSolids();
  },
  hireCafeWaiter() {
    const c = this.cafeShop, { home } = c.yard;
    c.waiter = { ...home, home, path: [], a: new Actor(this), target: null, step: 'idle', t: 0 };
  },
  saveCafe() {
    writeJSON(SAVE_KEY, this.cafeShop.data);
  },

  /* ---------- khách ---------- */
  spawnCafeGuest() {
    const c = this.cafeShop, free = [];
    for (const s of c.sets) if (s.open) s.seats.forEach((g, side) => { if (!g) free.push([s, side]); });
    if (!free.length) return;
    const [set, side] = free[Math.floor(Math.random() * free.length)];
    const used = new Set(c.guests.map(g => g.kind)), pool = KINDS.filter(k => !used.has(k));
    const { road, gate, aisle } = c.yard, sx = set.x + (side ? SEAT : -SEAT);
    const g = {
      kind: pool[Math.floor(Math.random() * pool.length)] || KINDS[0], set, side, seatX: sx, state: 'in',
      x: road.x, y: road.y, path: [[gate, road.y], [gate, aisle], [sx, aisle], [sx, set.y]], t: 0, claimed: false,
      a: new Actor(this), sit: null, mark: null,
    };
    set.seats[side] = g;
    c.guests.push(g);
    if (!c.told && Math.hypot(this.me.x - c.yard.x, this.me.y - c.yard.base) < 220) {
      c.told = true;
      say('Quán có khách! Khách ngồi xuống thì lại gần bấm E để nhận order.', 3800);
    }
  },
  // đi theo các điểm trong path; trả về true khi tới nơi
  walkCafe(o, speed, dt) {
    const p = o.path[0];
    if (!p) return true;
    const dx = p[0] - o.x, dy = p[1] - o.y, d = Math.hypot(dx, dy), step = speed * dt;
    if (d <= step) { [o.x, o.y] = p; o.path.shift(); return !o.path.length; }
    o.x += dx / d * step; o.y += dy / d * step;
    o.dir = Math.abs(dx) > Math.abs(dy) ? 'side' : dy < 0 ? 'up' : 'down';
    o.flip = dx < 0;
    return false;
  },
  drawCafeWalker(o, kind, moving) {
    const spr = guestSprite(kind, Math.floor(G.t * (moving ? 8 : 1.6)), moving, moving ? o.dir : null);
    o.a.set(spr, o.x, o.y, spr.width / 2, spr.height - 2, moving && o.dir === 'side' && o.flip, 12);
  },
  takeCafeOrder(g) {
    if (g.state !== 'wait') return;
    g.state = 'ordered'; g.t = 0;
    g.mark.setTexture(texKey(this, bubble('cup')));
    SFX.play('pet');
  },
  serveCafe(g) {
    if (g.state !== 'ordered') return false;
    const pay = PRICE + (g.t <= TIP_WINDOW ? TIP : 0);
    g.state = 'drink'; g.t = 0;
    g.mark.setVisible(false);
    g.set.cups[g.side].setVisible(true);
    Economy.earn(pay);
    this.cafeShop.data.served += 1;
    this.saveCafe();
    SFX.play('coin');
    this.cafeShop.pops.push({ im: this.add.image(g.seatX, g.set.y - 44, texKey(this, coinText(pay))).setDepth(8.2e5), life: 1.4 });
    return true;
  },
  leaveCafe(g) {
    const { road, gate, aisle } = this.cafeShop.yard;
    g.set.cups[g.side].setVisible(false);
    g.set.seats[g.side] = null;
    g.sit?.destroy(); g.sit = null;
    g.mark?.setVisible(false);
    g.a.show(true);
    g.state = 'out';
    g.path = [[g.seatX, aisle], [gate, aisle], [gate, road.y], [road.x, road.y]];
  },

  /* ---------- mỗi khung hình ---------- */
  updateCafeYard(dt) {
    const c = this.cafeShop;
    if (!c) return;
    if (G.modal) dt = 0;
    c.spawnT -= dt;
    if (c.spawnT <= 0) { c.spawnT = between(ARRIVE); this.spawnCafeGuest(); }
    c.bars.clear();
    const bar = (x, y, left) => {
      c.bars.fillStyle(0x2c1b2c, 1).fillRect(x - 8, y, 16, 3);
      c.bars.fillStyle(left > 0.5 ? 0x5a9030 : left > 0.25 ? 0xeb9836 : 0xa8423c, 1).fillRect(x - 7, y + 1, Math.max(1, Math.round(14 * left)), 1);
    };
    for (let i = c.guests.length - 1; i >= 0; i--) {
      const g = c.guests[i];
      g.t += dt;
      if (g.state === 'in' || g.state === 'out') {
        const done = this.walkCafe(g, GUEST_SPEED, dt);
        this.drawCafeWalker(g, g.kind, !done);
        if (!done) continue;
        if (g.state === 'out') { g.a.sh.destroy(); g.a.im.destroy(); g.mark?.destroy(); c.guests.splice(i, 1); continue; }
        g.state = 'wait'; g.t = 0;
        g.a.show(false);
        g.sit = this.add.image(g.set.x, g.set.y, texKey(this, seated(g.kind, g.side))).setOrigin(0.5, ORIGIN_Y).setScale(SCALE).setDepth(g.set.y - 0.5);
        g.mark = this.add.image(g.seatX, g.set.y - 42, texKey(this, bubble('ask'))).setOrigin(0.5, 1).setDepth(8e5);
        continue;
      }
      if (g.state === 'drink') {
        if (g.t >= DRINK_TIME) this.leaveCafe(g);
        continue;
      }
      const limit = g.state === 'wait' ? ASK_PATIENCE : DRINK_PATIENCE, left = 1 - g.t / limit;
      if (left <= 0) { this.leaveCafe(g); continue; }
      g.mark.setY(g.set.y - 42 - (Math.floor(G.t * 2 + i) % 2));
      bar(g.seatX, g.set.y - 41, left);
    }
    if (c.brew > 0) {
      c.brew = Math.max(0, c.brew - dt);
      if (!c.brew) { c.cups = TRAY; SFX.play('pet'); say(`Pha xong ${TRAY} ly. Bưng ra cho khách thôi!`, 2000); }
    }
    const waiting = c.guests.filter(g => g.state === 'ordered' && !g.claimed).length;
    c.order.setVisible(c.brew > 0 || waiting > c.cups);
    if (c.brew > 0) bar(c.yard.counter.x, c.yard.counter.y - 24, 1 - c.brew / BREW_TIME);
    c.tray.forEach((im, i) => im.setVisible(i < c.cups).setPosition(Math.round(this.me.x) - 5 + i * 10, Math.round(this.me.y) - 34));
    this.updateCafeWaiter(dt);
    for (let i = c.pops.length - 1; i >= 0; i--) {
      const p = c.pops[i];
      p.life -= dt; p.im.y -= 12 * dt; p.im.setAlpha(Math.min(1, p.life * 2));
      if (p.life <= 0) { p.im.destroy(); c.pops.splice(i, 1); }
    }
  },
  updateCafeWaiter(dt) {
    const c = this.cafeShop, w = c.waiter;
    if (!w) return;
    const go = (x, y) => { w.path = [[x, y]]; };
    const free = () => { if (w.target) w.target.claimed = false; w.target = null; w.step = 'idle'; go(w.home.x, w.home.y); };
    const g = w.target;
    // khách đã được chủ quán phục vụ hoặc đã bỏ về thì thôi
    if (g && !((w.step === 'ask' && g.state === 'wait') || (w.step !== 'ask' && g.state === 'ordered'))) free();
    if (w.step === 'idle') {
      const next = c.guests.filter(q => q.state === 'ordered' || q.state === 'wait').sort((a, b) => b.t - a.t)[0];
      if (next) {
        w.target = next; next.claimed = true;
        if (next.state === 'wait') { w.step = 'ask'; go(next.seatX, next.set.y + 9); }
        else { w.step = 'fetch'; go(c.yard.counter.x - 14, c.yard.counter.y); }
      }
    }
    const moving = !this.walkCafe(w, WAITER_SPEED, dt);
    this.drawCafeWalker(w, 'barista', moving);
    if (moving || !w.target) return;
    if (w.step === 'ask') {
      this.takeCafeOrder(w.target);
      w.step = 'fetch'; w.t = 0; go(c.yard.counter.x - 14, c.yard.counter.y);
    } else if (w.step === 'fetch') {
      w.t += dt;
      if (w.t >= BREW_TIME) { w.step = 'serve'; w.t = 0; go(w.target.seatX, w.target.set.y + 9); }
    } else if (w.step === 'serve') {
      this.serveCafe(w.target);
      free();
    }
  },

  /* ---------- người chơi bấm E ---------- */
  cafeInteract() {
    const c = this.cafeShop;
    if (!c) return null;
    let best = null, bd = REACH;
    for (const g of c.guests) {
      if (g.state !== 'wait' && g.state !== 'ordered') continue;
      const d = Math.hypot(g.seatX - this.me.x, g.set.y - this.me.y);
      if (d < bd) { bd = d; best = g; }
    }
    if (best?.state === 'wait') return { kind: 'use', label: 'Nhận order (E)', run: () => this.takeCafeOrder(best) };
    if (best && c.cups > 0) return { kind: 'use', label: 'Bưng cà phê ra (E)', run: () => { if (this.serveCafe(best)) c.cups -= 1; } };
    const at = Math.abs(this.me.x - c.yard.counter.x) < 26 && this.me.y > c.yard.base && this.me.y < c.yard.base + 22;
    if (at) {
      const need = c.guests.filter(g => g.state === 'ordered' && !g.claimed).length;
      if (c.brew > 0) return { kind: 'use', label: 'Đang pha cà phê…', run: () => {} };
      if (need > c.cups && c.cups < TRAY) return { kind: 'use', label: 'Lấy cà phê (E)', run: () => this.brewCafe() };
      return { kind: 'use', label: 'Quản lý quán (E)', run: () => this.openCafeMenu() };
    }
    if (best) return { kind: 'use', label: 'Chưa có cà phê: ra cửa sổ quán lấy', run: () => say('Lấy cà phê ở cửa sổ lớn của quán trước đã!', 2200) };
    return null;
  },
  brewCafe() {
    this.cafeShop.brew = BREW_TIME;
  },
  openCafeMenu() {
    const c = this.cafeShop, d = c.data, more = d.sets < c.sets.length, price = SET_PRICE[d.sets - OPEN_SETS];
    openMenu([
      { name: 'Pha sẵn 2 ly', desc: 'Cầm sẵn trên tay, khách gọi là bưng ra ngay', act: 'brew' },
      { name: more ? `Thêm một bộ bàn ghế (${price} Xu)` : 'Sân đã đủ bảy bộ bàn', desc: `Đang mở ${d.sets}/${c.sets.length} bộ, thêm bàn là thêm khách`, act: 'set' },
      { name: d.waiter ? 'Đã có nhân viên phục vụ' : `Thuê nhân viên phục vụ (${WAITER_PRICE} Xu)`, desc: 'Tự nhận order, pha và bưng cà phê khi bạn đang ở ngoài trại', act: 'waiter' },
    ], it => {
      if (it.act === 'brew') {
        if (c.cups < TRAY && !c.brew) this.brewCafe();
      } else if (it.act === 'set') {
        if (!more) return say('Sân đã đủ bàn rồi!', 2200);
        if (!Economy.spend(price)) return say(`Chưa đủ ${price} Xu để thêm bàn!`, 2400);
        d.sets += 1; this.saveCafe(); this.openCafeSets(); SFX.play('coin');
        say('Đã kê thêm một bộ bàn ghế ra sân!', 2400);
      } else if (it.act === 'waiter') {
        if (d.waiter) return say('Nhân viên đang làm việc rồi!', 2200);
        if (!Economy.spend(WAITER_PRICE)) return say(`Chưa đủ ${WAITER_PRICE} Xu để thuê nhân viên!`, 2400);
        d.waiter = true; this.saveCafe(); this.hireCafeWaiter(); SFX.play('confetti');
        say('Đã thuê nhân viên phục vụ cho quán!', 2400);
      }
    }, `Quán cà phê của bạn (đã phục vụ ${d.served} khách)`, 'Chọn');
  },
};
