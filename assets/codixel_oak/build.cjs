// node build.cjs  -> trees.html (một file, mở thẳng bằng trình duyệt)
const fs = require('fs'), path = require('path'), os = require('os');
const core = fs.readFileSync(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'), 'utf8');
const oak = fs.readFileSync(path.join(__dirname, 'trees.cjs'), 'utf8');
const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bộ cây pixel 4 mùa</title>
<style>
  body { margin: 0; min-height: 100vh; background: #17181f; color: #e8e4d8; font: 14px/1.5 monospace; display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 16px; box-sizing: border-box; }
  canvas { image-rendering: pixelated; display: block; }
  .bar, .grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
  .grid { align-items: flex-end; }
  figure { margin: 0; text-align: center; }
  button { font: inherit; background: #2b2d3a; color: inherit; border: 1px solid #555a70; padding: 6px 14px; cursor: pointer; }
  button[aria-pressed="true"] { background: #e8c468; color: #1c1810; }
</style>
</head>
<body>
<div class="bar" id="bar"></div>
<div class="grid" id="grid"></div>
<script>
${core}
</script>
<script>
${oak}
</script>
<script>
(function () {
  const SEASONS = [['spring', 'Xuân'], ['summer', 'Hạ'], ['autumn', 'Thu'], ['winter', 'Đông']];
  const bar = document.getElementById('bar'), grid = document.getElementById('grid');
  let season = 'summer', moving = true, t = 0;
  const views = Trees.list.map(tree => {
    const fig = document.createElement('figure'), c = document.createElement('canvas'), cap = document.createElement('figcaption');
    c.width = tree.W; c.height = tree.H; cap.textContent = tree.name; fig.append(c, cap); grid.append(fig);
    return { tree, c, ctx: c.getContext('2d') };
  });
  const draw = () => { for (const v of views) P.blit(v.tree.frame(P, moving ? t : 0, { season, bg: 'season', leaves: moving }), v.ctx); };
  // phóng theo số nguyên cho pixel đều, mọi cây cùng một tỉ lệ
  const fit = () => {
    const s = Math.max(2, Math.min(5, Math.floor((innerWidth - 80) / (64 * 4)), Math.floor((innerHeight - 130) / (80 * 3))));
    for (const v of views) { v.c.style.width = v.tree.W * s + 'px'; v.c.style.height = v.tree.H * s + 'px'; }
  };
  const button = (label, run) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => run(b); bar.append(b); return b; };
  const tabs = SEASONS.map(([id, name]) => button(name, () => { season = id; mark(); draw(); }));
  const mark = () => tabs.forEach((b, i) => b.setAttribute('aria-pressed', SEASONS[i][0] === season));
  button('Dừng gió, lá rơi', b => { moving = !moving; b.textContent = moving ? 'Dừng gió, lá rơi' : 'Bật gió, lá rơi'; draw(); });
  addEventListener('resize', fit);
  mark(); fit(); draw();
  setInterval(() => { if (moving) { t = (t + 1) % Trees.LOOP; draw(); } }, 100);
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'trees.html'), html);
console.log('trees.html', (html.length / 1024).toFixed(0), 'KB');
