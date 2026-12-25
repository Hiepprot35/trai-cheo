// Giao diện: bật/tắt layer, lưới 16x16, tạm dừng, lưu PNG. Được build.cjs đóng vào village_market.html.
(function () {
  const P = window.P;
  const lib = window.MK_SCENE(P, { kit: window.MK_KIT, ground: window.MK_GROUND, stalls: window.MK_STALLS, props: window.MK_PROPS, npcs: window.MK_NPCS });
  const scene = lib.create(), W = lib.W, H = lib.H, FPS = lib.FPS;
  const $ = id => document.getElementById(id);
  const view = $('view'), ctx = view.getContext('2d'), grid = $('grid'), gctx = grid.getContext('2d');
  view.width = W; view.height = H;
  $('size').textContent = `${W} × ${H} px · ô 16 px = ${W / 16} × ${H / 16} ô`;

  const LAYERS = [
    ['ground', 'Ground', 'nền đá, lối đi, cỏ'],
    ['stalls', 'Stalls', 'quầy, đài phun, bảng, tường'],
    ['props', 'Props', 'hàng hoá, thùng, xe, dây cờ'],
    ['npcs', 'NPCs', 'tiểu thương, khách'],
    ['fx', 'FX', 'nước, khói, gió, ánh đèn'],
  ];
  const vis = {};
  for (const [key, name, note] of LAYERS) {
    vis[key] = true;
    const el = document.createElement('label');
    el.className = 'chip';
    el.innerHTML = `<input type="checkbox" id="l-${key}" checked> ${name} <small>${note}</small>`;
    $('layers').appendChild(el);
    el.querySelector('input').addEventListener('change', e => { vis[key] = e.target.checked; draw(); });
  }

  // k = số điểm ảnh thật của màn hình cho mỗi pixel game, luôn là số nguyên để hình không nhoè
  let k = 2;
  function layoutGrid() {
    const dpr = window.devicePixelRatio || 1;
    grid.width = W * k; grid.height = H * k;
    grid.style.width = W * k / dpr + 'px'; grid.style.height = H * k / dpr + 'px';
    gctx.clearRect(0, 0, grid.width, grid.height);
    if (!$('g16').checked) return;
    gctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let x = 0; x <= W; x += 16) gctx.fillRect(Math.min(x * k, grid.width - 1), 0, 1, grid.height);
    for (let y = 0; y <= H; y += 16) gctx.fillRect(0, Math.min(y * k, grid.height - 1), grid.width, 1);
  }
  function fit() {
    const dpr = window.devicePixelRatio || 1;
    k = Math.max(1, Math.floor(Math.min((window.innerWidth - 24) / W, (window.innerHeight - 170) / H) * dpr));
    view.style.width = W * k / dpr + 'px'; view.style.height = H * k / dpr + 'px';
    layoutGrid();
  }
  window.addEventListener('resize', fit);
  $('g16').addEventListener('change', layoutGrid);

  let time = 0, last = null, shown = -1;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw() {
    shown = Math.floor(time * FPS);
    ctx.clearRect(0, 0, W, H);
    P.blit(scene.frame(vis, shown / FPS), ctx, 0, 0);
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

  $('save').addEventListener('click', () => {
    const on = LAYERS.map(l => l[0]).filter(key => vis[key]);
    const a = document.createElement('a');
    a.href = view.toDataURL('image/png');
    a.download = `cho_lang_${on.join('_') || 'trong'}.png`;
    a.click();
  });

  view.addEventListener('mousemove', e => {
    const r = view.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * W), y = Math.floor((e.clientY - r.top) / r.height * H);
    $('info').textContent = `px (${x}, ${y}) · ô (${x >> 4}, ${y >> 4})`;
  });

  fit();
  draw();
  requestAnimationFrame(tick);
})();
