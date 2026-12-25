// Gói nhiều khung hình vẽ sẵn vào một canvas texture: GPU chỉ tải một lần, vẽ chung một lượt,
// lúc chơi chỉ đổi khung. parts: [{ name, w, h, paint(ctx, x, y) }]
export function buildAtlas(scene, key, parts, width = 1024) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const order = [...parts].sort((a, b) => b.h - a.h);
  let x = 0, y = 0, row = 0;
  for (const p of order) {
    if (x + p.w > width) { x = 0; y += row + 1; row = 0; }
    p.x = x; p.y = y;
    x += p.w + 1; row = Math.max(row, p.h);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = y + row;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  for (const p of order) p.paint(ctx, p.x, p.y);
  const tex = scene.textures.addCanvas(key, canvas);
  for (const p of order) tex.add(p.name, 0, p.x, p.y, p.w, p.h);
  return tex;
}
