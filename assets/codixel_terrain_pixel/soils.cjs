// Sáu mẫu nền đất 48x48, lát liền mạch (mọi nét đều quấn vòng theo 48px).
module.exports = P => {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const N = 48;
  // [khe, tối, nền, sáng, chói]
  const PAL = {
    cam: ['#96591c', '#cf8a22', '#eaa82c', '#f7c648', '#ffe084'],
    cay: ['#3c200e', '#5e3416', '#84501f', '#a86c2a', '#c98e42'],
    am: ['#2e1a14', '#4a2c1c', '#683e24', '#845432', '#8fb6c0'],
    nut: ['#6e4a24', '#a87c42', '#c99c58', '#dfb870', '#f0d294'],
    soi: ['#6a4018', '#a86e28', '#c48a36', '#b4aaa0', '#e4ddd0'],
    rom: ['#8a5618', '#b87c24', '#d09c34', '#f0cc50', '#fbe892'],
  };
  const NAMES = { cam: 'CAM', cay: 'CAY', am: 'AM', nut: 'NUT', soi: 'SOI', rom: 'ROM' };
  function tile(type, N = 48) {
    const k = (N / 48) ** 2;
    const c = PAL[type].map(hex), b = new P.Buf(N, N), rng = P.rng(type.charCodeAt(0) * 31 + type.charCodeAt(type.length - 1));
    const set = (x, y, i) => b.pset(((x % N) + N) % N, ((y % N) + N) % N, c[i]);
    const at = () => [Math.floor(rng() * N), Math.floor(rng() * N)];
    const stamps = (n, rows) => { for (let q = 0; q < Math.max(1, Math.round(n * k)); q++) { const [x, y] = at(); rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') set(x + i, y + j, +ch); })); } };
    b.rect(0, 0, N, N, c[2]);
    if (type === 'cam') { stamps(22, ['333', '.3.']); stamps(16, ['11']); stamps(6, ['.33.', '3331', '.11.']); stamps(10, ['4']); }
    if (type === 'cay') for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const wob = ((x >> 2) * 7 % 5) > 2 ? 1 : 0, v = (y + wob) % 8;          // mỗi luống cao 8px, hai luống một ô
      set(x, y, v < 1 ? 4 : v < 3 ? 3 : v < 5 ? 2 : v < 6 ? 1 : v < 7 ? 0 : 1);
    }
    if (type === 'cay') { stamps(20, ['33', '11']); stamps(10, ['1']); }
    if (type === 'am') { stamps(20, ['111', '.1.']); stamps(12, ['33']); stamps(3, ['..1111..', '11111111', '.114411.', '..111...']); stamps(3, ['4']); }
    if (type === 'nut') {
      const g = N / 8, seeds = Array.from({ length: g * g }, (_, i) => [(i % g) * 8 + rng() * 6, Math.floor(i / g) * 8 + rng() * 6]);
      const near = (x, y) => {
        let a = 1e9, z = 1e9, id = 0;
        seeds.forEach(([sx, sy], i) => { const dx = Math.min(Math.abs(x - sx), N - Math.abs(x - sx)), dy = Math.min(Math.abs(y - sy), N - Math.abs(y - sy)), d = Math.hypot(dx, dy); if (d < a) { z = a; a = d; id = i; } else if (d < z) z = d; });
        return [z - a, id];
      };
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const [gap] = near(x, y);
        if (gap < 1.1) set(x, y, 0); else if (near(x, (y + N - 2) % N)[0] < 1.1) set(x, y, 3); else if (near(x, (y + 2) % N)[0] < 1.1) set(x, y, 1);
      }
      stamps(14, ['1']); stamps(10, ['33']);
    }
    if (type === 'soi') { stamps(16, ['11']); stamps(14, ['.44.', '4333', '.00.']); stamps(14, ['43', '00']); stamps(16, ['3', '0']); }
    if (type === 'rom') { stamps(30, ['...3', '..3.', '.1..']); stamps(30, ['3...', '.33.', '...1']); stamps(20, ['33333', '.111.']); stamps(16, ['4..', '.4.']); stamps(12, ['0']); }
    return b;
  }
  // ô 16px tự nối: mask 1=Bắc 2=Đông 4=Nam 8=Tây; cạnh không có ô cùng loại thì cỏ tua vào
  function cell(type, mask, grass = ['#1f5f50', '#a4d834']) {
    const t = tile(type, 16), [deep, tip] = grass.map(hex), b = new P.Buf(16, 16);
    const jag = [1, 2, 1, 0, 1, 1, 2, 1, 0, 1, 2, 2, 1, 0, 1, 1];
    const inside = (x, y) => (mask & 1 || y >= jag[x & 15]) && (mask & 4 || y < 16 - jag[(x + 5) & 15]) && (mask & 8 || x >= jag[(y + 3) & 15]) && (mask & 2 || x < 16 - jag[(y + 9) & 15])
      && !(!(mask & 9) && x + y < 4) && !(!(mask & 3) && 15 - x + y < 4) && !(!(mask & 12) && x + 15 - y < 4) && !(!(mask & 6) && 30 - x - y < 4);
    const out = (x, y) => x >= 0 && y >= 0 && x < 16 && y < 16 && !inside(x, y);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (!inside(x, y)) continue;
      const c = out(x, y - 1) || out(x - 1, y) ? deep : out(x, y - 2) || out(x - 2, y) ? hex(PAL[type][1]) : out(x, y + 1) || out(x + 1, y) ? tip : null;
      b.pset(x, y, c || t.px[y * 16 + x]);
    }
    return b;
  }
  return { tile, cell, types: Object.keys(PAL), NAMES };
};
