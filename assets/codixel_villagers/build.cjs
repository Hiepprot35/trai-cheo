// node build.cjs  -> villagers.html (một file, mở thẳng bằng trình duyệt)
const fs = require('fs'), path = require('path'), os = require('os');
const core = fs.readFileSync(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'), 'utf8');
const hero = fs.readFileSync(path.join(__dirname, 'heroine.cjs'), 'utf8');
const npcs = fs.readFileSync(path.join(__dirname, 'npcs.cjs'), 'utf8');
const cast = fs.readFileSync(path.join(__dirname, 'villagers.cjs'), 'utf8');
const moves = fs.readFileSync(path.join(__dirname, 'directions.cjs'), 'utf8');
const npcs4 = fs.readFileSync(path.join(__dirname, 'npcs4.cjs'), 'utf8');
const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,">
<title>Dân làng Trại Chẻo</title>
<style>
  body { margin: 0; min-height: 100vh; box-sizing: border-box; padding: 16px; background: #17181f; color: #e8e4d8; font: 14px/1.35 ui-monospace, Menlo, monospace; display: flex; flex-direction: column; align-items: center; gap: 14px; }
  h1, h2 { margin: 0; font-size: 16px; }
  .bar { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
  button { font: inherit; background: #2b2d3a; color: inherit; border: 1px solid #555a70; padding: 5px 12px; cursor: pointer; }
  button[aria-pressed="true"] { background: #e8c468; color: #1c1810; border-color: #e8c468; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, var(--cell, 192px)); justify-content: center; gap: 10px 12px; width: 100%; max-width: calc(6 * var(--cell, 192px) + 60px); }
  figure { margin: 0; text-align: center; }
  figcaption { margin-top: 3px; }
  figcaption b { display: block; }
  figcaption span { color: #a9a6b8; font-size: 12px; }
  canvas { display: block; image-rendering: pixelated; }
  .moves { display: grid; grid-template-columns: 80px repeat(4, 192px); gap: 8px; align-items: center; justify-items: center; }
  .moves canvas { background: transparent; }
  .walkers { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; max-width: 1300px; }
  .walkers .row { display: flex; gap: 4px; }
  .run { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 10px; }
  .run figure.cur canvas { outline: 2px solid #e8c468; }
</style>
</head>
<body>
<h1>Dân làng Trại Chẻo — 1 nhân vật chính + 10 NPC (48×48)</h1>
<div class="bar">
  <button id="gridBtn" aria-pressed="false">Lưới pixel</button>
  <button data-bg="grass" aria-pressed="true">Nền cỏ</button>
  <button data-bg="brick" aria-pressed="false">Gạch quảng trường</button>
  <button data-bg="dark" aria-pressed="false">Nền tối</button>
</div>
<h2>Nhân vật chính — 4 hướng</h2>
<div class="moves" id="moves"></div>
<h2>10 NPC — đi 4 hướng (xuống, trái, phải, lên)</h2>
<div class="walkers" id="walkers"></div>
<h2>Cả làng</h2>
<main class="grid" id="village"></main>
<h2>Nông dân — Run, 8 khung</h2>
<div class="run" id="run"></div>
<script>
${core}
</script>
<script>
${hero}
</script>
<script>
${npcs}
</script>
<script>
${cast}
</script>
<script>
${moves}
</script>
<script>
${npcs4}
</script>
<script>
(() => {
  const V = window.Villagers, N = V.N;
  const off = document.createElement('canvas');
  const octx = off.getContext('2d');
  let bg = 'grass', grid = false, tick = 0;

  function card(parent, title, sub, size) {
    const fig = document.createElement('figure'), cv = document.createElement('canvas'), cap = document.createElement('figcaption');
    cv.width = cv.height = size;
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', title + (sub ? ', ' + sub : ''));
    const b = document.createElement('b'); b.textContent = title; cap.append(b);
    if (sub) { const s = document.createElement('span'); s.textContent = sub; cap.append(s); }
    fig.append(cv, cap);
    parent.append(fig);
    return { fig, ctx: cv.getContext('2d'), size };
  }
  function show(c, buf) {
    const n = buf.w, step = c.size / n;
    off.width = off.height = n;
    P.blit(buf, octx);
    c.ctx.imageSmoothingEnabled = false;
    c.ctx.drawImage(off, 0, 0, c.size, c.size);
    if (!grid || step < 4) return;          // ô nhỏ hơn 4px thì lưới che mất hình
    c.ctx.fillStyle = step < 6 ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.22)';
    for (let i = 1; i < n; i++) { c.ctx.fillRect(i * step, 0, 1, c.size); c.ctx.fillRect(0, i * step, c.size, 1); }
  }

  const village = document.getElementById('village'), runRow = document.getElementById('run');
  const cards = V.CAST.map(C => card(village, C.name, C.role, 192));
  const runBig = card(runRow, 'Đang chạy', '', 192);
  const runSteps = Array.from({ length: V.RUN }, (_, f) => card(runRow, 'Khung ' + (f + 1), '', 96));

  const drawIdle = () => V.CAST.forEach((C, i) => show(cards[i], V.scene(bg, V.idle(C, tick), i)));
  function drawRun() {
    const f = runTick % V.RUN;
    show(runBig, V.scene(bg, V.run(f), 1));
    runSteps.forEach((c, i) => { show(c, V.scene(bg, V.run(i), 1)); c.fig.classList.toggle('cur', i === f); });
  }
  let runTick = 0;
  // 4 hướng: nền phóng theo ô 64x64, động tác một lần thì giữ khung cuối một nhịp rồi lặp
  const M = window.Moves, movesEl = document.getElementById('moves');
  const LABEL = { idle: 'Đứng', walk: 'Đi', hoe: 'Cuốc', chop: 'Chặt', down: 'Xuống', left: 'Trái', right: 'Phải', up: 'Lên' };
  const head = text => { const e = document.createElement('b'); e.textContent = text; movesEl.append(e); };
  head('');
  M.DIRS.forEach(d => head(LABEL[d]));
  const movers = [];
  Object.keys(M.ROWS).forEach(act => {
    head(LABEL[act]);
    M.DIRS.forEach(dir => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = M.CELL * 3;
      cv.setAttribute('role', 'img');
      cv.setAttribute('aria-label', LABEL[act] + ' ' + LABEL[dir]);
      movesEl.append(cv);
      const frames = Array.from({ length: M.ROWS[act].count }, (_, f) => M.draw(dir, act, f));
      movers.push({ ctx: cv.getContext('2d'), size: cv.width, act, frames, shown: -1 });
    });
  });
  const ground = () => {
    const tile = V.background(bg, 3).scaled(2), big = new P.Buf(M.CELL, M.CELL);
    for (let y = 0; y < M.CELL; y++) for (let x = 0; x < M.CELL; x++) big.px[y * M.CELL + x] = tile.px[(y % 48) * 48 + (x % 48)];
    for (let y = 52; y < M.CELL; y++) for (let x = 0; x < M.CELL; x++)
      if (Math.hypot((x - 31.5) / 14, (y - 57.6) / 2.6) <= 1) big.pset(x, y, P.col(P.mix(P.unpack(big.get(x, y)), [14, 12, 34], 0.5)));
    return big;
  };
  let soil = null, soilKind = '';
  function drawMoves(force) {
    if (soilKind !== bg) { soil = ground(); soilKind = bg; force = true; }
    const t = performance.now() / 1000;
    movers.forEach(m => {
      const R = M.ROWS[m.act], once = m.act === 'hoe' || m.act === 'chop';
      const i = Math.floor(t * R.fps) % (R.count + (once ? 6 : 0)), f = Math.min(i, R.count - 1);
      if (f === m.shown && !force) return;
      m.shown = f;
      const buf = new P.Buf(M.CELL, M.CELL);
      buf.px.set(soil.px);
      buf.sprite(m.frames[f], 0, 0);
      show(m, buf);
    });
  }
  setInterval(() => drawMoves(false), 35);

  // 10 NPC đi tại chỗ, mỗi người 4 hướng
  const W = window.Npcs4, walkersEl = document.getElementById('walkers');
  const walkers = W.CAST.map((C, n) => {
    const fig = document.createElement('figure'), row = document.createElement('div'), cap = document.createElement('figcaption'), b = document.createElement('b');
    row.className = 'row';
    b.textContent = C.name + ' — ' + C.role;
    cap.append(b);
    const views = W.DIRS.map(dir => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 96;
      cv.setAttribute('role', 'img');
      cv.setAttribute('aria-label', C.name + ' đi ' + LABEL[dir]);
      row.append(cv);
      return { ctx: cv.getContext('2d'), size: 96, frames: Array.from({ length: W.FRAMES }, (_, f) => W.draw(C, dir, f)) };
    });
    fig.append(row, cap);
    walkersEl.append(fig);
    return { views, n };
  });
  let step = 0;
  const drawWalkers = () => walkers.forEach(w => w.views.forEach(v => show(v, V.scene(bg, v.frames[step % W.FRAMES], w.n))));
  setInterval(() => { step++; drawWalkers(); }, 1000 / W.FPS);

  const redraw = () => { drawIdle(); drawRun(); drawMoves(true); drawWalkers(); };
  // cỡ phóng chẵn (4x, 6x, 8x) để cả ô 24 lẫn ô 48 đều phóng nguyên lần và 6 cột vừa cửa sổ
  function fit() {
    const s = Math.max(4, Math.min(8, 2 * Math.floor((document.documentElement.clientWidth - 92) / 6 / N / 2)));
    document.documentElement.style.setProperty('--cell', N * s + 'px');

    [...cards, runBig].forEach(c => { c.size = c.ctx.canvas.width = c.ctx.canvas.height = N * s; });
    redraw();
  }
  addEventListener('resize', fit);

  document.getElementById('gridBtn').addEventListener('click', e => {
    grid = !grid;
    e.currentTarget.setAttribute('aria-pressed', grid);
    redraw();
  });
  const bgBtns = [...document.querySelectorAll('[data-bg]')];
  bgBtns.forEach(btn => btn.addEventListener('click', () => {
    bg = btn.dataset.bg;
    bgBtns.forEach(b => b.setAttribute('aria-pressed', b === btn));
    redraw();
  }));

  fit();
  setInterval(() => { tick++; drawIdle(); }, 130);
  setInterval(() => { runTick++; drawRun(); }, 90);
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'villagers.html'), html);
console.log('villagers.html', (html.length / 1024).toFixed(0) + 'KB');
