// Giao diện: bật/tắt layer, lưới 16/32, tạm dừng, lưu PNG. Được build.cjs đóng vào jp_street.html.
(function () {
  const H = { render: __require('house').render, K: __require('parts'), I: __require('iso'), PADX: 8, HEAD: 32 };
  const lib = window.JP_SCENE(window.P, H, window.JP_PAL, window.JP_MACHIYA);
  const scene = lib.create(), W = lib.W, Hh = lib.H, FPS = lib.FPS;
  const $ = id => document.getElementById(id);
  const view = $('view'), ctx = view.getContext('2d'), grid = $('grid'), gctx = grid.getContext('2d');
  view.width = W; view.height = Hh;
  $('size').textContent = `${W} × ${Hh} px · ô 16 px = ${W / 16} × ${Hh / 16} ô`;

  const LAYERS = [
    ['ground', 'Ground', 'đất, đường đá, rãnh'],
    ['buildings', 'Buildings', 'nhà, torii, tường'],
    ['props', 'Props', 'đồ vật'],
    ['trees', 'Trees', 'cây, tre, rêu'],
    ['fx', 'FX', 'khói, lá, ánh đèn'],
  ];
  const vis = Object.fromEntries(LAYERS.map(([k]) => [k, true]));
  const boxes = {};
  for (const [key, name, note] of LAYERS) {
    const el = document.createElement('div');
    el.className = 'layer';
    el.innerHTML = `<label><input type="checkbox" id="l-${key}" checked> <span>${name} <small>${note}</small></span></label><button type="button" id="solo-${key}">chỉ xem</button>`;
    $('layers').appendChild(el);
    boxes[key] = el.querySelector('input');
    boxes[key].addEventListener('change', () => { vis[key] = boxes[key].checked; draw(); });
    el.querySelector('button').addEventListener('click', () => show(k => k === key));
  }
  function show(pick) {
    for (const [k] of LAYERS) { vis[k] = pick(k); boxes[k].checked = vis[k]; }
    draw();
  }
  $('all').addEventListener('click', () => show(() => true));

  // k = số điểm ảnh thật của màn hình cho mỗi pixel game, luôn là số nguyên để hình không nhoè
  let k = 2;
  function layoutGrid() {
    const dpr = window.devicePixelRatio || 1;
    grid.width = W * k; grid.height = Hh * k;
    grid.style.width = W * k / dpr + 'px'; grid.style.height = Hh * k / dpr + 'px';
    gctx.clearRect(0, 0, grid.width, grid.height);
    const lines = (step, color) => {
      gctx.fillStyle = color;
      for (let x = 0; x <= W; x += step) gctx.fillRect(Math.min(x * k, grid.width - 1), 0, 1, grid.height);
      for (let y = 0; y <= Hh; y += step) gctx.fillRect(0, Math.min(y * k, grid.height - 1), grid.width, 1);
    };
    if ($('g16').checked) lines(16, 'rgba(255,255,255,0.35)');
    if ($('g32').checked) lines(32, 'rgba(255,214,90,0.85)');
  }
  function fit() {
    const dpr = window.devicePixelRatio || 1;
    k = Math.max(1, Math.floor(Math.min((window.innerWidth - 24) / W, (window.innerHeight - 170) / Hh) * dpr));
    view.style.width = W * k / dpr + 'px'; view.style.height = Hh * k / dpr + 'px';
    layoutGrid();
  }
  window.addEventListener('resize', fit);
  $('g16').addEventListener('change', layoutGrid);
  $('g32').addEventListener('change', layoutGrid);

  let time = 1, last = null, shown = -1;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw() {
    shown = Math.floor(time * FPS);
    window.P.blit(scene.frame(vis, shown / FPS), ctx, 0, 0);
  }
  function tick(now) {
    if (last !== null && !paused) time += Math.min(0.25, (now - last) / 1000);
    last = now;
    if (Math.floor(time * FPS) !== shown) draw();
    requestAnimationFrame(tick);
  }
  const pauseBtn = $('pause');
  const label = () => { pauseBtn.textContent = paused ? 'Chạy hoạt ảnh' : 'Tạm dừng'; };
  pauseBtn.addEventListener('click', () => { paused = !paused; label(); });
  label();

  view.addEventListener('mousemove', e => {
    const r = view.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * W), y = Math.floor((e.clientY - r.top) / r.height * Hh);
    $('info').textContent = `px (${x}, ${y}) · ô16 (${x >> 4}, ${y >> 4}) · ô32 (${x >> 5}, ${y >> 5})`;
  });

  $('save').addEventListener('click', () => {
    const c = document.createElement('canvas');
    c.width = W; c.height = Hh;
    window.P.blit(scene.frame(vis, shown / FPS), c.getContext('2d'), 0, 0);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = 'jp_street_' + (LAYERS.filter(([k]) => vis[k]).map(([k]) => k).join('+') || 'trong') + '.png';
    a.click();
  });

  window.__jp = { scene, vis, show, seek(t) { time = t; paused = true; label(); draw(); } };
  fit();
  draw();
  requestAnimationFrame(tick);
})();
