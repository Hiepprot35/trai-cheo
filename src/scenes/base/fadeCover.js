// vật cao chỉ mờ đi khi che kín nhân vật (đầu và gần hết thân), giống ngoài sân trại.
// scene.tall: [{ im, x, y, w, h, depth, key, hung? }]; (x, y) là điểm giữa đáy ảnh
export function fadeCover(scene, dt) {
  const { x: px, y: py } = scene.me;
  const points = [[px, py - 22], [px, py - 14], [px - 4, py - 15], [px + 4, py - 15], [px, py - 8]];
  const ease = Math.min(1, dt * 11);
  for (const o of scene.tall) {
    let covered = 0, head = false;
    if (o.depth > py + 1 && py > o.y - o.h && Math.abs(px - o.x) < o.w / 2 + 5) {
      points.forEach(([x, y], i) => {
        const u = Math.floor(x - o.x + o.w / 2), v = Math.floor(y - o.y + o.h);
        if (u < 0 || v < 0 || u >= o.w || v >= o.h || !(scene.textures.getPixelAlpha(u, v, o.key) > 128)) return;
        covered++;
        if (!i) head = true;
      });
    }
    const target = head && covered >= 4 ? 0.4 : 1;
    if (o.im.alpha === target) continue;
    const alpha = Math.abs(o.im.alpha - target) > 0.015 ? o.im.alpha + (target - o.im.alpha) * ease : target;
    for (const im of [o.im, ...(o.hung || [])]) im.setAlpha(alpha);
  }
}
