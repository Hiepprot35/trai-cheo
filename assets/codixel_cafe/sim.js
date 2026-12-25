/* Luật chơi: khách, nhân viên, chủ quán, tiền. Chỉ có dữ liệu, không vẽ gì. */
(function (P, root) {
"use strict";
const AISLE = 208, ROAD = 284, MID = 150, DOOR_Y = 166, HOME = [170, 178];
// [x bàn, hàng sàn nơi chân bàn chạm, màu khăn]
const TABLES = [[46, 192, "pot"], [258, 192, "moss"], [336, 192, "pot"],
  [40, 249, "moss"], [104, 249, "pot"], [226, 249, "moss"], [320, 249, "pot"]];

// ---------- Số để chỉnh độ khó ----------
const OPEN_AT_START = [0, 1, 5];
const BUY_ORDER = [4, 6, 2, 3], TABLE_PRICE = [80, 120, 160, 220];
const WAITER_PRICE = 250;
const PRICE = 15, TIP = 5, TIP_WITHIN = 250, TAKEAWAY = 6;
const TRAY = 2;                                  // chủ quán bưng tối đa 2 ly
const ASK_PATIENCE = 400, DRINK_PATIENCE = 500;  // khung (10 khung = 1 giây)

// đi dọc các đoạn thẳng ngang / dọc trong a.path; trả về true khi tới nơi
function move(a) {
  let left = a.speed;
  a.moving = a.path.length > 0;
  while (a.path.length) {
    const [tx, ty] = a.path[0], dx = tx - a.x, dy = ty - a.y, d = Math.abs(dx) + Math.abs(dy);
    if (d > 0) a.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    if (d <= left) { a.x = tx; a.y = ty; left -= d; a.dist += d; a.path.shift(); }
    else if (left > 0) { a.x += Math.sign(dx) * Math.min(left, Math.abs(dx)); a.y += Math.sign(dy) * Math.min(left, Math.abs(dy)); a.dist += left; left = 0; }
    else break;
  }
  return a.path.length === 0;
}
const seatX = (t, side) => t.x + side * 20;
const seatY = (t) => (t.y < AISLE ? t.y + 3 : t.y - 3);
const waiting = (g) => g.state === "wait" || g.state === "ordered";

// game = true: có chủ quán, tiền, khách biết bỏ đi. game = false: quán tự chạy.
function create({ seed = 5, guests = [], waiter = "", game = false } = {}) {
  const r = P.rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1));
  const actor = (props) => ({ dir: "down", dist: 0, path: [], moving: false, state: "idle", t: 0, ...props });
  const s = {
    tick: 0, nextSpawn: 1, game, money: 0, served: 0, lost: 0, bought: 0, hired: !game, pops: [], message: "",
    tables: TABLES.map(([x, y, cloth], i) => ({ x, y, cloth, seats: [null, null], open: !game || OPEN_AT_START.includes(i) })),
    people: [],
    waiter: actor({ name: waiter, x: HOME[0], y: HOME[1], speed: game ? 4 : 5, orders: [] }),
    owner: game ? actor({ x: 176, y: AISLE, speed: 6, cups: 0, pour: 0, queue: [], job: null }) : null,
  };
  const pop = (x, y, text, good = true) => s.pops.push({ x, y, text, good, t: 0 });

  // ---------- Khách ----------
  function leave(g) {
    const exit = r() < 0.5 ? -20 : 404;
    if (g.table) { g.table.seats[g.side < 0 ? 0 : 1] = null; g.path = [[g.x, AISLE], [MID, AISLE]]; g.table = null; }
    else g.path = [[MID, AISLE]];
    g.path.push([MID, ROAD], [exit, ROAD]);
    g.state = "leave";
  }
  function giveUp(g) {
    s.lost++;
    pop(g.x, g.y - 50, ":(", false);
    leave(g);
  }
  function serve(g) {
    g.state = "drink"; g.t = int(160, 260); g.fast = s.tick - g.since <= TIP_WITHIN; g.claimed = null; s.served++;
  }
  function pay(g) {
    if (!s.game) return;
    const sum = PRICE + (g.fast ? TIP : 0);
    s.money += sum;
    pop(g.x, g.y - 50, "+" + sum);
  }
  function spawn() {
    const free = [];
    s.tables.forEach((t) => { if (t.open) t.seats.forEach((who, i) => { if (!who) free.push([t, i ? 1 : -1]); }); });
    const cap = s.game ? s.tables.filter((t) => t.open).length * 2 + 2 : 9;
    if (s.people.length >= cap) return;
    const used = new Set(s.people.map((g) => g.name)), idle = guests.filter((n) => !used.has(n));
    const pool = idle.length ? idle : guests;
    const g = actor({ name: pool[int(0, pool.length - 1)], x: r() < 0.5 ? -20 : 404, y: ROAD, speed: 3, table: null, side: 0, cup: false, claimed: null, since: 0, fast: false });
    if (!free.length || r() < 0.22) { g.state = "toShop"; g.path = [[MID, ROAD], [MID, AISLE], [MID, DOOR_Y]]; }
    else {
      const [t, side] = free[int(0, free.length - 1)];
      t.seats[side < 0 ? 0 : 1] = g;
      Object.assign(g, { table: t, side, state: "arrive" });
      g.path = [[MID, ROAD], [MID, AISLE], [seatX(t, side), AISLE], [seatX(t, side), seatY(t)]];
    }
    s.people.push(g);
  }
  function guestStep(g) {
    g.moving = false;
    if (g.state === "arrive") { if (move(g)) { g.state = "wait"; g.t = 0; g.since = s.tick; } }
    else if (g.state === "toShop") { if (move(g)) { g.state = "inside"; g.t = int(30, 50); } }
    else if (g.state === "inside") {
      if (--g.t <= 0) {
        g.cup = true;
        if (s.game) { s.money += TAKEAWAY; pop(MID, 120, "+" + TAKEAWAY); }
        leave(g);
      }
    } else if (waiting(g)) {
      g.t++;
      // nhân viên đã nhận thì khách chờ
      if (s.game && g.claimed !== "waiter" && g.t > (g.state === "wait" ? ASK_PATIENCE : DRINK_PATIENCE)) giveUp(g);
    } else if (g.state === "drink") { if (--g.t <= 0) { pay(g); leave(g); } }
    else if (g.state === "leave" && move(g)) g.state = "gone";
  }

  // ---------- Nhân viên ----------
  function nextDelivery(w) {
    w.orders = w.orders.filter(waiting);
    const g = w.orders[0];
    if (!g) { w.state = "back"; w.path = [[w.x, AISLE], [MID, AISLE], [MID, HOME[1]], HOME.slice()]; return; }
    w.state = "deliver";
    w.path = [[w.x, AISLE], [g.table.x, AISLE]];
  }
  function waiterStep(w) {
    w.moving = false;
    if (!s.hired) return;
    if (w.state === "idle") {
      w.dir = "down";
      const next = s.people.filter((g) => waiting(g) && !g.claimed).sort((a, b) => a.since - b.since).slice(0, 2);
      if (next.length) {
        for (const g of next) g.claimed = "waiter";
        w.orders = next; w.state = "toKitchen"; w.path = [[MID, HOME[1]], [MID, DOOR_Y]];
      }
    } else if (w.state === "toKitchen") { if (move(w)) { w.state = "inside"; w.t = 14; } }
    else if (w.state === "inside") { if (--w.t <= 0) nextDelivery(w); }
    else if (w.state === "deliver") { if (move(w)) { w.state = "serve"; w.t = 8; w.dir = w.orders[0].table.y < AISLE ? "up" : "down"; } }
    else if (w.state === "serve") {
      if (--w.t <= 0) { const g = w.orders.shift(); if (waiting(g)) serve(g); nextDelivery(w); }
    } else if (w.state === "back" && move(w)) w.state = "idle";
  }

  // ---------- Chủ quán ----------
  const route = (a, x, y = AISLE) => {
    const path = a.y !== AISLE ? [[a.x, AISLE]] : [];
    path.push([x, AISLE]);
    if (y !== AISLE) path.push([x, y]);
    return path;
  };
  const ordersToPour = () => s.people.filter((g) => g.state === "ordered" && g.claimed === "owner").length;
  function atGuest(o, g) {
    if (!waiting(g)) return;
    if (o.cups > 0) { o.cups--; serve(g); }
    else if (g.state === "wait") { g.state = "ordered"; g.t = 0; s.message = "Đã nhận order. Bấm lại khách để pha và bưng ra."; }
    else s.message = "Chưa có cà phê: bấm cửa quán để pha.";
    o.dir = g.table && g.table.y < AISLE ? "up" : "down";
  }
  function ownerStep(o) {
    o.moving = false;
    if (o.state === "idle") {
      o.job = o.queue.shift() || null;
      if (!o.job) return;
      const j = o.job;
      if (j.type === "guest") {
        if (!waiting(j.g)) return;
        o.path = route(o, j.g.table.x + j.g.side * 14);
      } else o.path = j.type === "door" ? route(o, MID, DOOR_Y) : route(o, j.x);
      o.state = "going";
    } else if (o.state === "going") {
      if (!move(o)) return;
      o.state = "idle";
      if (o.job.type === "guest") atGuest(o, o.job.g);
      else if (o.job.type === "door") {
        const n = Math.min(TRAY, ordersToPour()) - o.cups;
        if (n > 0) { o.state = "inside"; o.t = 15; o.pour = n; s.message = "Đang pha..."; }
        else o.dir = "down";
      }
    } else if (o.state === "inside") {
      if (--o.t <= 0) { o.cups += o.pour; o.state = "going"; o.job = { type: "walk" }; o.path = [[MID, AISLE]]; s.message = "Pha xong. Bấm khách để bưng ra."; }
    }
  }

  // ---------- Thao tác của người chơi ----------
  // toạ độ theo pixel của cảnh (384x288)
  s.click = (x, y) => {
    const o = s.owner;
    if (!o) return false;
    const has = (type) => o.queue.some((j) => j.type === type) || (o.state !== "idle" && o.job?.type === type);
    if (x >= MID - 26 && x <= MID + 26 && y >= 112 && y <= 178) {
      if (!has("door") && o.queue.length < 6) o.queue.push({ type: "door" });
      return true;
    }
    for (const g of s.people) {
      if (!waiting(g)) continue;
      const t = g.table, x0 = g.side < 0 ? t.x - 34 : t.x;
      if (x < x0 || x > x0 + 34 || y < t.y - 64 || y > t.y + 2) continue;
      if (g.claimed === "waiter") { s.message = "Nhân viên đang lo khách này."; return true; }
      if (o.queue.some((j) => j.g === g) || (o.state === "going" && o.job?.g === g) || o.queue.length >= 6) return true;
      g.claimed = "owner";
      o.queue = o.queue.filter((j) => j.type !== "walk");
      // đã nhận order mà tay chưa có ly: vào pha trước
      const planned = o.queue.filter((j) => j.type === "guest" && j.g.state === "ordered").length;
      if (g.state === "ordered" && o.cups + o.pour * (o.state === "inside") <= planned && !has("door")) o.queue.push({ type: "door" });
      o.queue.push({ type: "guest", g });
      return true;
    }
    if (y > 196 && y < 266 && !o.queue.some((j) => j.type !== "walk")) {
      o.queue = [{ type: "walk", x: Math.max(16, Math.min(368, Math.round(x))) }];
      return true;
    }
    return false;
  };
  s.tablePrice = () => (s.bought < BUY_ORDER.length ? TABLE_PRICE[s.bought] : null);
  s.waiterPrice = () => (s.hired ? null : WAITER_PRICE);
  s.buyTable = () => {
    const price = s.tablePrice();
    if (price === null || s.money < price) return false;
    s.money -= price;
    s.tables[BUY_ORDER[s.bought++]].open = true;
    return true;
  };
  s.hire = () => {
    if (s.hired || s.money < WAITER_PRICE) return false;
    s.money -= WAITER_PRICE;
    s.hired = true;
    return true;
  };

  s.step = () => {
    s.tick++;
    if (--s.nextSpawn <= 0) { spawn(); s.nextSpawn = s.game ? int(45, 80) - s.bought * 4 : int(30, 60); }
    s.people.forEach(guestStep);
    s.people = s.people.filter((g) => g.state !== "gone");
    waiterStep(s.waiter);
    if (s.owner) ownerStep(s.owner);
    for (const p of s.pops) p.t++;
    s.pops = s.pops.filter((p) => p.t < 16);
    return s;
  };
  return s;
}

const api = { create, AISLE, ROAD, DOOR_Y };
if (typeof module !== "undefined") module.exports = api;
else root.Sim = api;
})(typeof require !== "undefined" ? require("./pixel.js") : globalThis.P, typeof globalThis !== "undefined" ? globalThis : this);
