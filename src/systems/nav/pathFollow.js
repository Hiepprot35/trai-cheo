// đi tới đích (d.gx, d.gy), vòng tránh vật cản bằng A* khi đường thẳng bị chắn

import { clamp, hit } from '../../core/data.js';
import { findPath, lineClear } from './path.js';

export function moveDog(d, dt, sp, solids, b, nav) {
  const goalDx = d.gx - d.x, goalDy = d.gy - d.y;
  const goalDist = Math.hypot(goalDx, goalDy);
  if (goalDist < 3) { d._path = null; d._stuckT = 0; d._stuckCount = 0; return true; }

  // khởi tạo bộ theo dõi kẹt
  d._repathT = Math.max(0, (d._repathT || 0) - dt);
  d._stuckT = (d._stuckT || 0) + dt;
  if (d._stuckX === undefined) { d._stuckX = d.x; d._stuckY = d.y; }

  // nếu đường thẳng tới đích thoáng thì đi thẳng luôn cho mượt
  let tx = d.gx, ty = d.gy;
  const clear = lineClear(solids, d.x, d.y, d.gx, d.gy, hit, 3, 3, 6);
  if (clear) {
    d._path = null;
    d._pathIdx = 0;
  } else if (nav) {
    const goalMoved = d._pgx === undefined || Math.hypot(d.gx - d._pgx, d.gy - d._pgy) > 18;
    if ((!d._path || d._pathIdx >= d._path.length || goalMoved) && d._repathT <= 0) {
      d._path = findPath(nav, d.x, d.y, d.gx, d.gy, 900);
      d._pathIdx = 0;
      d._pgx = d.gx; d._pgy = d.gy;
      d._repathT = 0.45 + Math.random() * 0.25;
      if (!d._path || !d._path.length) return true;
    }
    if (d._path && d._pathIdx < d._path.length) {
      while (d._pathIdx < d._path.length && Math.hypot(d._path[d._pathIdx].x - d.x, d._path[d._pathIdx].y - d.y) < 5) {
        d._pathIdx++;
      }
      if (d._pathIdx >= d._path.length) { d._stuckT = 0; return true; }
      tx = d._path[d._pathIdx].x;
      ty = d._path[d._pathIdx].y;
    }
  }

  const dx = tx - d.x, dy = ty - d.y, l = Math.hypot(dx, dy);
  if (l < 0.5) return true;
  const step = Math.min(l, sp * dt);
  const nx = clamp(d.x + dx / l * step, b.x0, b.x1);
  const ny = clamp(d.y + dy / l * step, b.y0, b.y1);

  let moved = false;
  if (!hit(solids, nx, ny, 3, 3)) {
    d.x = nx; d.y = ny; moved = true;
  } else {
    // trượt dọc theo vật cản (X hoặc Y) thay vì đứng im
    if (!hit(solids, nx, d.y, 3, 3) && Math.abs(nx - d.x) > 0.05) { d.x = nx; moved = true; }
    if (!hit(solids, d.x, ny, 3, 3) && Math.abs(ny - d.y) > 0.05) { d.y = ny; moved = true; }
  }

  if (moved) {
    d.dir = Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    d.ft += dt * sp * .35; d.f = Math.floor(d.ft) % 4;
  } else {
    // bị kẹt ngay frame này -> xóa đường cũ để A* tìm vòng tránh
    d._path = null;
    d._repathT = Math.min(d._repathT, 0.1);
  }

  // phát hiện kẹt kéo dài (dậm chân tại chỗ)
  if (d._stuckT >= 0.65) {
    const prog = Math.hypot(d.x - d._stuckX, d.y - d._stuckY);
    d._stuckX = d.x; d._stuckY = d.y; d._stuckT = 0;
    if (prog < 2.2) {
      d._stuckCount = (d._stuckCount || 0) + 1;
      d._path = null;
      d._repathT = 0;
      if (d._stuckCount >= 2) { d._stuckCount = 0; return true; }
    } else {
      d._stuckCount = 0;
    }
  }
  return false;
}
