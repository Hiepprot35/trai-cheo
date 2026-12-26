// Chỉ đường tới mục tiêu của nhiệm vụ đang theo dõi: đường chấm vàng, mũi tên và vòng sáng ở đích.
// TARGETS: mỗi loại nhiệm vụ trỏ tới đâu, tuỳ đang đứng ở cảnh nào. Cảnh muốn đi vòng vật cản
// thì trả lưới tìm đường ở questNav().
import { G, findNearest } from '../../core/data.js';
import { OSTATION } from '../../maps/interiors/office.js';
import { Garden } from '../../systems/farm/garden.js';
import { MapData } from '../../maps/cache.js';
import { Quests } from '../../systems/progress/quest.js';
import { findPath } from '../../systems/nav/path.js';
import { updateQuestTrackerHUD } from '../../ui/ui.js';
import { speakerOf } from '../../content/speakers.js';

const nearest = (s, list) => (list && list.length ? findNearest(list, s.me.x, s.me.y, 9999) : null);
// đích nằm ở cảnh khác: chỉ xuống mép dưới màn hình, kèm nút đi tới
const away = (s, label, goScene, goLabel, x = s.mw / 2) => ({ x, y: s.mh - 14, label, goScene, goLabel });
const home = (s, label) => away(s, label, 'World', 'Về Trại →');
// đang ở trại và muốn sang map đi tàu: chỉ tới ga gần nhất; trả null nếu không ở trại
const station = (s, label, goScene, goLabel) => {
  const st = s.scene.key === 'World' ? nearest(s, MapData.world?.stations) : null;
  return st && { x: st.x, y: st.y, label, goScene, goLabel };
};
const toOffice = (s, label = 'Tới Văn phòng') =>
  station(s, 'Ga tàu → Văn phòng', 'Office', 'Tới VP →') || away(s, label, 'Office', 'Tới VP →');
// nhiệm vụ làm trong Văn phòng: tới nơi thì inside(), chưa tới thì dẫn đường sang
const inOffice = inside => (s, q) => (s.scene.key === 'Office' ? inside(s, q) : toOffice(s));
const clock = inOffice((s, q) => ({ x: 726, y: 296, label: q.event === 'office_checkin' ? 'Máy chấm công (vào ca)' : 'Máy chấm công (tan ca)' }));
const desk = inOffice((s, q) => ({ x: 586, y: 356, label: q.event === 'office_sale' ? 'Bàn của bạn (Ticket SEO)' : 'Bàn làm việc của bạn' }));
const dog = (s, q) => {
  const d = nearest(s, s.dogs);
  if (d) return { x: d.x, y: d.y, label: q.event === 'fetch' ? 'Chẻo (ô Bóng, bấm E)' : 'Bé Chẻo (ô Tay, bấm E)' };
  return s.scene.key === 'World' ? { x: 488, y: 1040, label: 'Khu chuồng Chẻo' } : home(s, 'Về Trại Chẻo gặp bé');
};

const TARGETS = {
  pet: dog,
  fetch: dog,
  harvest: s => {
    if (s.scene.key !== 'World') return home(s, 'Về Trại Chẻo trồng cây');
    const c = nearest(s, Garden.entries().filter(e => e.t.kind).map(e => ({ x: e.tx * 16 + 8, y: e.ty * 16 + 12 })));
    return c ? { ...c, label: 'Cây của bạn (E)' } : { x: 2008, y: 1008, label: 'Cuốc đất trồng cây (E)' };
  },
  talk: s => {
    const n = nearest(s, s.npcs);
    if (n) return { x: n.x, y: n.y, label: `Nói chuyện: ${speakerOf(n)} (E)` };
    return s.scene.key === 'World' ? null : home(s, 'Về Trại Chẻo tìm NPC');
  },
  buy_item: s => {
    const key = s.scene.key, door = MapData.world?.cafeDoor;
    if (key === 'Cafe') return { x: 184, y: 120, label: 'Quầy cà phê (E)' };
    if (key === 'Shop' && s.shop?.spot) return { x: s.shop.spot.x, y: s.shop.spot.y, label: 'Quầy mua đồ (E)' };
    if (key === 'World' && door) return { x: door.x, y: door.base, label: 'Quán cà phê (E)' };
    return away(s, 'Tới Quán cà phê', 'Cafe', 'Vào Cafe →');
  },
  visit: s => {
    if (s.scene.key === 'Office') return null;
    return station(s, 'Ga tàu → Văn phòng', 'Office', 'Tới VP →') || away(s, 'Đi tàu sang Văn phòng', 'Office', 'Tới VP →', OSTATION ? OSTATION.x : s.mw / 2);
  },
  office_visit: s => (s.scene.key === 'Office' ? null : toOffice(s, 'Đi tới Văn phòng')),
  office_checkin: clock,
  office_checkout: clock,
  office_work: desk,
  office_sale: desk,
  office_talk: inOffice(s => {
    const n = nearest(s, s.npcs);
    return n ? { x: n.x, y: n.y, label: `Đồng nghiệp: ${speakerOf(n)}` } : { x: 520, y: 320, label: 'Trò chuyện đồng nghiệp' };
  }),
  buy_dog: s => (s.scene.key === 'World' ? { x: 488, y: 1088, label: 'Chuồng Chẻo (400 Xu)' } : home(s, 'Về Trại Chẻo → Chuồng Chẻo')),
  beer_friends: s => {
    if (s.scene.key !== 'World') return home(s, 'Về Trại Chẻo → Quán Bia');
    const bar = MapData.world.shopDoors.find(d => d.id === 'beer');
    return bar ? { x: bar.x, y: bar.base + 10, label: 'Quán Bia (Bát Tràng & Troll)' } : null;
  },
};

export class QuestGuide {
  constructor(scene) {
    this.scene = scene;
    this.g = scene.add.graphics().setDepth(8.9e5);
    this.path = null;
    this.asked = { at: -9, tx: 0, ty: 0, px: 0, py: 0 };   // lần tìm đường gần nhất
  }

  target(q) {
    if (!q || q.done) return null;
    const s = this.scene;
    // văn phòng nằm trong toà Golden Palace: ngoài phố thì chỉ vào cửa sảnh
    if (s.scene.key === 'HanoiStreet' && q.event.startsWith('office_')) return { x: 576, y: 380, label: 'Thang máy lên Văn phòng (E)' };
    return TARGETS[q.event]?.(s, q) ?? null;
  }

  update() {
    const g = this.g;
    g.clear();
    const q = Quests.getTrackedQuest();
    if (!q || G.modal) return updateQuestTrackerHUD(null);
    const tgt = this.target(q);
    if (!tgt) return updateQuestTrackerHUD({ label: q.desc });
    const { x: px, y: py } = this.scene.me;
    const dist = Math.hypot(tgt.x - px, tgt.y - py);
    const meters = Math.max(0, Math.round(dist / 16));
    updateQuestTrackerHUD({ label: meters > 1 ? `${tgt.label} · ${meters}m` : tgt.label, goScene: tgt.goScene, goLabel: tgt.goLabel });
    if (q.done) return;
    const t = G.t || 0;
    const pulse = 0.5 + 0.5 * Math.sin(t * 5);
    if (dist > 24) {
      const points = this.route(px, py, tgt, dist, t);
      this.drawTrail(points, dist, t);
      this.drawArrow(points, px, py, tgt, dist, pulse);
    }
    this.drawMarker(tgt, t, pulse);
  }

  // đường A* vòng tránh nhà cửa, hàng rào và ao hồ (tìm lại sau 0.35s hoặc khi người, đích dời xa)
  route(px, py, tgt, dist, now) {
    const nav = this.scene.questNav?.();
    if (nav && dist > 28) {
      const a = this.asked;
      if (!this.path || now - a.at > 0.35 || Math.hypot(tgt.x - a.tx, tgt.y - a.ty) > 16 || Math.hypot(px - a.px, py - a.py) > 20) {
        this.asked = { at: now, tx: tgt.x, ty: tgt.y, px, py };
        this.path = findPath(nav, px, py, tgt.x, tgt.y, 1400) || null;
      }
      if (this.path && this.path.length) return [{ x: px, y: py }, ...this.path];
    }
    return [{ x: px, y: py }, { x: tgt.x, y: tgt.y }];
  }

  // nét chấm vàng chạy dọc theo từng đoạn đường
  drawTrail(points, dist, t) {
    const g = this.g, step = 18, maxLen = Math.min(dist + 220, 460);
    let walked = 0, acc = (t * 38) % step;
    for (let i = 0; i < points.length - 1 && walked < maxLen; i++) {
      const a = points[i], b = points[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len < 1) continue;
      const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
      while (acc <= len && walked + acc <= maxLen) {
        const x = a.x + ux * acc, y = a.y - 2 + uy * acc, at = walked + acc;
        if (at >= 16) {
          const fade = Math.max(0.28, 1 - at / (maxLen + 60));
          g.fillStyle(0x4a2a12, 0.5 * fade);
          g.fillCircle(x, y, 3.4);
          g.fillStyle(0xffe066, 0.96 * fade);
          g.fillCircle(x, y, 2.2);
        }
        acc += step;
      }
      acc -= len;
      walked += len;
    }
  }

  // mũi tên cạnh người, theo bước kế tiếp của đường đi (không chỉ xuyên tường)
  drawArrow(points, px, py, tgt, dist, pulse) {
    let dx = points[1].x - px, dy = points[1].y - py, len = Math.hypot(dx, dy);
    if (len < 12 && points.length > 2) { dx = points[2].x - px; dy = points[2].y - py; len = Math.hypot(dx, dy); }
    const ux = len > 0.5 ? dx / len : (tgt.x - px) / dist;
    const uy = len > 0.5 ? dy / len : (tgt.y - py) / dist;
    const r = 22 + pulse * 3;
    const ax = px + ux * r, ay = py - 10 + uy * r;
    const nx = -uy, ny = ux;
    const tipX = ax + ux * 9, tipY = ay + uy * 9;
    const lX = ax - ux * 4 + nx * 6, lY = ay - uy * 4 + ny * 6;
    const rX = ax - ux * 4 - nx * 6, rY = ay - uy * 4 - ny * 6;
    const g = this.g;
    g.fillStyle(0x4a2a12, 0.85);
    g.fillTriangle(tipX + ux, tipY + uy, lX - ux + nx, lY - uy + ny, rX - ux - nx, rY - uy - ny);
    g.fillStyle(0xffe066, 0.98);
    g.fillTriangle(tipX, tipY, lX, lY, rX, rY);
  }

  // vòng sáng và mũi tên kim cương nhấp nhô ngay trên mục tiêu
  drawMarker(tgt, t, pulse) {
    const g = this.g;
    const bob = Math.sin(t * 4.5) * 4;
    const rx = 11 + pulse * 5, ry = 5 + pulse * 2.5;
    g.lineStyle(2, 0xffe066, 0.55 + 0.35 * pulse);
    g.strokeEllipse(tgt.x, tgt.y - 2, rx * 2, ry * 2);
    const mx = tgt.x, my = tgt.y - 34 + bob;
    g.fillStyle(0x4a2a12, 0.9);
    g.fillTriangle(mx, my + 12, mx - 8, my + 1, mx + 8, my + 1);
    g.fillTriangle(mx, my - 9, mx - 8, my + 1, mx + 8, my + 1);
    g.fillStyle(0xffe066, 1);
    g.fillTriangle(mx, my + 10, mx - 6, my + 1, mx + 6, my + 1);
    g.fillStyle(0xfff7cc, 1);
    g.fillTriangle(mx, my - 7, mx - 6, my + 1, mx + 6, my + 1);
  }
}
