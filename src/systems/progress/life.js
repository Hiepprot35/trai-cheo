// Sức khoẻ nhân vật dùng chung mọi map (máu, độ no) và sổ ngày tháng. Đồng hồ game (core/data.js) chạy thì
// đói dần; qua ngày mới thì chuồng trại ra sản phẩm. Ngày, giờ, máu, độ no lưu chung một khoá.
import { G, LIFE_KEY, clockHooks, skipTo } from '../../core/data.js';
import { readJSON, writeJSON } from '../../core/storage.js';
import { Economy, FOOD } from './economy.js';
import { Ranch } from '../farm/ranchStore.js';

export const MAX = 100;
const HUNGER = 2.5;          // độ no mất mỗi giờ game: khoảng 60 một ngày
const STARVE = 3;            // máu mất mỗi giờ game khi bụng rỗng
const STARVE_FLOOR = 10;     // đói không làm chết
const SAFE_AFTER = 5;        // giây không bị đánh thì máu mới hồi

const clamp = v => Math.max(0, Math.min(MAX, v));
const saved = readJSON(LIFE_KEY) || {};
const listeners = new Set(), dayListeners = new Set();
let lastHurt = -99, unsaved = 0;

export const Life = {
  hp: Number.isFinite(saved.hp) ? clamp(saved.hp) : MAX,
  food: Number.isFinite(saved.food) ? clamp(saved.food) : MAX,
  regen: 6,                  // máu hồi mỗi giây khi no và yên ổn; map đánh nhau đổi theo độ khó
  get starving() { return this.food <= 0; },

  onChange(fn) { listeners.add(fn); fn(); },
  onDay(fn) { dayListeners.add(fn); },
  changed() { for (const fn of listeners) fn(); },
  save() {
    unsaved = 0;
    writeJSON(LIFE_KEY, { day: G.day, h: G.h, hp: this.hp, food: this.food });
  },

  hurt(n) { this.hp = clamp(this.hp - n); lastHurt = G.t; this.changed(); },
  // gục vì quái: tỉnh lại với nửa bình máu, bụng vơi đi
  collapse() { this.hp = MAX / 2; this.food = Math.max(10, this.food - 15); this.changed(); this.save(); },

  eat(id) {
    const food = FOOD[id];
    if (!food) return { ok: false, msg: 'Món này không ăn được.' };
    if (this.food >= MAX && this.hp >= MAX) return { ok: false, msg: 'Đang no căng, để dành lát nữa.' };
    if (!Economy.useItem(id, 1)) return { ok: false, msg: 'Trong túi không còn món này.' };
    const [no, heal] = food;
    this.food = clamp(this.food + no);
    this.hp = clamp(this.hp + heal);
    this.changed(); this.save();
    return { ok: true, msg: `Ngon quá! +${no} no${heal ? `, +${heal} máu` : ''}` };
  },

  // ngủ tới 6 rưỡi sáng: đầy máu, sáng dậy hơi đói
  sleep() {
    this.hp = MAX;
    this.food = Math.max(20, this.food - 20);
    skipTo(6.5);
    this.changed(); this.save();
  },
};

clockHooks.add((hours, newDay) => {
  if (hours) {
    Life.food = clamp(Life.food - HUNGER * hours);
    if (Life.starving) { if (Life.hp > STARVE_FLOOR) Life.hp = Math.max(STARVE_FLOOR, Life.hp - STARVE * hours); }
    else if (Life.food > 20 && G.t - lastHurt > SAFE_AFTER) Life.hp = clamp(Life.hp + Life.regen * hours * 30);   // 1 giờ game = 30 giây
    unsaved += hours;
    Life.changed();
  }
  if (newDay) {
    const produced = Ranch.newDay();
    for (const fn of dayListeners) fn(produced);
  }
  if (newDay || unsaved > .2) Life.save();
});
addEventListener('pagehide', () => { if (unsaved) Life.save(); });
