// Câu cá: thả phao → chờ → cá cắn (bấm giật) → canh vạch để kéo → cá vào túi.
// Đi vào file riêng của map có nước (xem fx/maps/beach.js): không import mã game, mọi thứ đưa qua ctx.
//   ctx.me()                 nhân vật { x, y, dir, moving }
//   ctx.busy()               đang mở bảng, hội thoại: câu tạm dừng
//   ctx.open(x, y)           chỗ đó có phải mặt nước thả phao được không
//   ctx.deep()               đang đứng ở chỗ nước sâu
//   ctx.roll(deep)           chọn loài cá
//   ctx.icon(id)             canvas hình cá
//   ctx.give(fish, cm)       cất cá vào túi
//   ctx.say(msg, ms), ctx.sound(name)
//   fx: { plip(x, y, size), splash(x, y), alert(x, y), shine(x, y) }

const DIRS = { down: [0, 1], left: [-1, 0], right: [1, 0] };
// đầu cần so với chân nhân vật, theo hướng quăng
const TIP = { down: [13, -24], left: [-20, -27], right: [20, -27] };
const BAR = { w: 54, h: 6, y: -44 };
const lerp = (a, b, k) => a + (b - a) * k;
const rand = (a, b) => a + Math.random() * (b - a);

export function createFishing(scene, ctx, fx) {
  const line = scene.add.graphics();
  const bar = scene.add.graphics().setDepth(9.2e5);
  let state = 'idle', t = 0, cast = null, fish = null, pop = null;
  let wait = 0, nibble = 0, reel = null, alert = null;

  // tìm chỗ quăng: ưu tiên hướng đang quay mặt, mép nước phải ở gần chân
  function spot() {
    const me = ctx.me();
    const order = [me.dir, 'down', 'left', 'right'].filter((d, i, all) => DIRS[d] && all.indexOf(d) === i);
    for (const dir of order) {
      const [vx, vy] = DIRS[dir];
      for (let r = 8; r <= 30; r += 2) {
        if (!ctx.open(me.x + vx * r, me.y + vy * r)) continue;
        for (let far = r + 26; far >= r; far -= 4) {
          const x = me.x + vx * far, y = me.y + vy * far + (vy ? 0 : -2);
          if (ctx.open(x, y)) return { dir, x: Math.round(x), y: Math.round(y) };
        }
      }
    }
    return null;
  }

  const hush = () => { alert?.stop(); alert = null; };
  const end = () => {
    hush();
    state = 'idle'; t = 0; fish = reel = cast = null;
    line.clear(); bar.clear();
  };
  const fail = msg => { ctx.say(msg, 2200); end(); };

  // thẻ giấy sau con cá: cá chỉ cỡ 16 px, không có nền thì lẫn vào cảnh
  function card(id) {
    const key = `fishing_${id}`;
    if (!scene.textures.exists(key)) {
      const icon = ctx.icon(id), w = icon.width + 8, h = icon.height + 8;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'), box = (color, x, y, bw, bh) => { g.fillStyle = color; g.fillRect(x, y, bw, bh); };
      box('#2e1a28', 1, 0, w - 2, h); box('#2e1a28', 0, 1, w, h - 2);
      box('#f6e2b8', 1, 1, w - 2, h - 2); box('#fff6dc', 2, 1, w - 4, 1); box('#d8b078', 2, h - 2, w - 4, 1);
      g.drawImage(icon, 4, 4);
      scene.textures.addCanvas(key, c);
    }
    return key;
  }

  function land() {
    const cm = Math.round(rand(...fish.cm));
    ctx.give(fish, cm);
    ctx.say(fish.id === 'fish_ung' ? 'Kéo lên được... một chiếc ủng cũ. Đã cất vào túi.' : `Câu được ${fish.name} dài ${cm} cm! Đã cất vào túi.`, 3200);
    ctx.sound('harvest');
    fx.splash(cast.x, cast.y);
    pop?.destroy();
    pop = scene.add.image(cast.x, cast.y, card(fish.id)).setDepth(9.15e5);
    state = 'catch'; t = 0; reel = null;
    line.clear(); bar.clear();
  }

  // vùng xanh mới, tránh chỗ con trỏ đang đứng để không ăn may
  const newZone = () => {
    let at;
    do at = rand(0, 1 - fish.zone); while (Math.abs(at + fish.zone / 2 - reel.pos) < .25);
    reel.from = at;
  };

  function press() {
    const me = ctx.me();
    if (state === 'cast' || state === 'catch') return;
    if (state === 'wait') return fail('Chưa có gì cắn, kéo lên sớm quá.');
    if (state === 'bite') {
      hush();                                       // dấu "!" còn treo thì che thanh kéo
      if (!fish.hits) return land();
      state = 'reel'; t = 0;
      reel = { pos: 0, from: 0, hits: 0, miss: 0, flash: 0, good: true, home: { x: cast.x, y: cast.y } };
      newZone();
      ctx.sound('click');
      return;
    }
    if (state !== 'reel') return;
    const good = reel.pos >= reel.from && reel.pos <= reel.from + fish.zone;
    reel.flash = .18; reel.good = good;
    if (good) {
      reel.hits++;
      ctx.sound('water');
      // phao bị kéo dần vào bờ, nhưng không lên khỏi mặt nước
      const k = reel.hits / (fish.hits + 1) * .6, x = lerp(reel.home.x, me.x, k), y = lerp(reel.home.y, me.y, k);
      if (ctx.open(x, y)) { cast.x = Math.round(x); cast.y = Math.round(y); }
      fx.plip(cast.x, cast.y, 1);
      if (reel.hits >= fish.hits) return land();
      newZone();
    } else {
      reel.miss++;
      ctx.sound('click');
      if (reel.miss >= 3) return fail('Đứt dây mất rồi, cá thoát!');
    }
  }

  function drawLine(me, float, sag) {
    const [tx, ty] = TIP[cast.dir], side = cast.dir === 'left' ? -1 : 1;
    const hx = me.x + side * 4, hy = me.y - 10, ex = me.x + tx, ey = me.y + ty;
    line.clear().setDepth(me.y + .5);
    line.lineStyle(2, 0x5e3a22).lineBetween(hx, hy, ex, ey);
    line.lineStyle(1, 0xe6bb70).lineBetween(hx, hy - 1, ex, ey - 1);
    if (!float) return;
    line.lineStyle(1, 0xfdf6e0, .85);
    let px = ex, py = ey;
    for (let i = 1; i <= 8; i++) {
      const k = i / 8, x = lerp(ex, float.x, k), y = lerp(ey, float.y, k) + Math.sin(k * Math.PI) * sag;
      line.lineBetween(px, py, x, y);
      px = x; py = y;
    }
    const fx0 = Math.round(float.x), fy0 = Math.round(float.y);
    line.fillStyle(0x2e1a28).fillRect(fx0 - 2, fy0 - 2, 5, 4);
    line.fillStyle(0xe0574a).fillRect(fx0 - 1, fy0 - 2, 3, float.sunk ? 1 : 2);
    if (!float.sunk) line.fillStyle(0xfff6e6).fillRect(fx0 - 1, fy0, 3, 1);
  }

  function drawBar(me) {
    const x = Math.round(me.x - BAR.w / 2), y = Math.round(me.y + BAR.y);
    bar.clear();
    bar.fillStyle(0x2e1a28).fillRect(x - 2, y - 2, BAR.w + 4, BAR.h + 4);
    bar.fillStyle(reel.flash > 0 ? (reel.good ? 0x2f6a32 : 0x8e2430) : 0x3b2c38).fillRect(x, y, BAR.w, BAR.h);
    bar.fillStyle(0x7cbc46).fillRect(x + Math.round(reel.from * BAR.w), y, Math.round(fish.zone * BAR.w), BAR.h);
    bar.fillStyle(0xd2ee8c).fillRect(x + Math.round(reel.from * BAR.w), y, Math.round(fish.zone * BAR.w), 1);
    bar.fillStyle(0xffffff).fillRect(x + Math.round(reel.pos * (BAR.w - 2)), y - 2, 2, BAR.h + 4);
    // chấm dưới thanh: xanh là số lần trúng cần có, đỏ là số lần hụt
    const dot = (cx, on, color) => bar.fillStyle(0x2e1a28).fillRect(cx - 1, y + BAR.h + 3, 5, 5).fillStyle(on ? color : 0x8a7a80).fillRect(cx, y + BAR.h + 4, 3, 3);
    for (let i = 0; i < fish.hits; i++) dot(x + i * 6, i < reel.hits, 0xd2ee8c);
    for (let i = 0; i < 3; i++) dot(x + BAR.w - 3 - i * 6, i < reel.miss, 0xe0574a);
  }

  function update(dt) {
    if (state === 'idle' || ctx.busy()) return;
    const me = ctx.me();
    // đi chỗ khác là thu cần (cá đã lên thì vẫn là của mình)
    if (state !== 'catch' && me.moving) return end();
    t += dt;

    if (state === 'catch') {
      const up = Math.min(1, t / .55);
      const x = lerp(cast.x, me.x, up), y = lerp(cast.y, me.y - 42, up) - Math.sin(up * Math.PI) * 30;
      pop.setPosition(Math.round(x), Math.round(y));
      if (up === 1 && !cast.shone) { cast.shone = true; fx.shine(me.x, me.y - 42); }
      if (t > 1.9) { pop.destroy(); pop = null; end(); }
      return;
    }

    if (state === 'cast') {
      const k = Math.min(1, t / .45), [tx, ty] = TIP[cast.dir];
      drawLine(me, { x: lerp(me.x + tx, cast.x, k), y: lerp(me.y + ty, cast.y, k) - Math.sin(k * Math.PI) * 22 }, 0);
      if (k === 1) {
        state = 'wait'; t = 0;
        wait = rand(2.5, 6.5); nibble = rand(.9, 2);
        fx.plip(cast.x, cast.y, 1);
        ctx.sound('water');
      }
      return;
    }

    let dip = Math.sin(t * 3) * .8, sag = 7, sunk = false;
    if (state === 'wait') {
      // rỉa thử: phao nhún nhẹ, chưa phải lúc giật
      nibble -= dt;
      if (nibble < 0) dip += 2;
      if (nibble < -.18) { nibble = rand(1.1, 2.4); fx.plip(cast.x, cast.y, .55); }
      if (t >= wait) {
        state = 'bite'; t = 0;
        fish = ctx.roll(ctx.deep());
        fx.plip(cast.x, cast.y, 1);
        alert = fx.alert(me.x, me.y);
        ctx.sound('coin');
      }
    } else if (state === 'bite') {
      sunk = true; dip = 2; sag = 1;
      if (t > 1.1) return fail('Cá đớp mồi rồi chuồn mất!');
    } else if (state === 'reel') {
      sunk = Math.sin(t * 14) > 0; dip = sunk ? 2 : 0; sag = 0;
      reel.flash -= dt;
      const phase = (t * fish.speed) % 2;
      reel.pos = phase < 1 ? phase : 2 - phase;
      if (t > 14) return fail('Giằng co lâu quá, cá tuột mất.');
      drawBar(me);
    }
    drawLine(me, { x: cast.x + (state === 'reel' ? Math.round(Math.sin(t * 9) * 2) : 0), y: cast.y + dip, sunk }, sag);
  }

  return {
    get active() { return state !== 'idle'; },
    get state() { return state; },
    canCast: () => state === 'idle' && !!spot(),
    cast() {
      const at = spot();
      if (!at) return false;
      cast = at; state = 'cast'; t = 0;
      ctx.me().dir = at.dir;
      ctx.sound('click');
      return true;
    },
    press,
    cancel() { pop?.destroy(); pop = null; end(); },
    // chữ trên nút hành động; null là để cảnh tự quyết
    label() {
      if (state === 'wait') return 'Thu cần (E)';
      if (state === 'bite') return 'GIẬT! (E)';
      if (state === 'reel') return 'Kéo (E)';
      return this.canCast() ? 'Thả câu (E)' : null;
    },
    update,
    destroy() { pop?.destroy(); line.destroy(); bar.destroy(); },
  };
}
