// Làng Trại Chẻo: ghép nữ nhân vật chính (heroine.cjs) và 10 NPC (npcs.cjs) 48x48 lên nền. Chạy được cả Node lẫn trình duyệt.
(function (root) {
  'use strict';
  const node = typeof require === 'function' && typeof module !== 'undefined';
  const P = node ? require(require('path').join(require('os').homedir(), '.claude/skills/codixel/core/pixel.js')) : root.P;
  const Hero = node ? require('./heroine.cjs') : root.Heroine;
  const Npcs = node ? require('./npcs.cjs') : root.Npcs;
  const N = 24;                  // ô nền; nhân vật 48x48 thì nền phóng đôi
  const IDLE = Hero.IDLE;

  const CAST = [{ id: 'farmer', name: 'Nông dân', role: 'Nhân vật chính (nữ)', phase: 0, size: Hero.N, idle: Hero.idle }, ...Npcs.CAST];
  const idle = (C, f) => C.idle(f + C.phase);
  const blend = (buf, x, y, col, a) => { if (x >= 0 && y >= 0 && x < buf.w && y < buf.h) buf.pset(x, y, P.col(P.mix(P.unpack(buf.get(x, y)), col, a))); };

  /* ---------- nền và bóng ---------- */
  function background(kind, seed) {
    const buf = new P.Buf(N, N), R = P.rng(seed * 97 + 5);
    if (kind === 'grass') {
      buf.clear([62, 116, 60]);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const v = P.noise(x * 0.16 + seed * 7, y * 0.16, 3);
        if (v > 0.62) buf.pset(x, y, P.col([72, 130, 62])); else if (v < 0.36) buf.pset(x, y, P.col([52, 102, 60]));
      }
      for (let i = 0; i < 9; i++) {
        const x = 1 + Math.floor(R() * 21), y = 2 + Math.floor(R() * 20);
        [[0, 0], [2, 0], [1, 1]].forEach(([a, b]) => buf.pset(x + a, y + b, P.col([98, 156, 66])));
        buf.pset(x + 1, y + 2, P.col([44, 88, 56]));
      }
      if (seed % 2) buf.pset(seed % 4 === 1 ? 2 : 21, 5, P.col([190, 186, 96]));
    } else if (kind === 'brick') {
      buf.clear([112, 86, 88]);
      for (let row = 0; row < 6; row++) {
        const off = row % 2 ? 4 : 0;
        for (let col = -1; col < 4; col++) {
          const x = col * 8 + off, y = row * 4, v = P.hash(col + seed * 3, row, 11);
          const base = v < 0.33 ? [146, 112, 100] : v < 0.66 ? [140, 106, 98] : [152, 118, 104];
          buf.rect(x, y, x + 7, y + 3, base);
          buf.rect(x, y, x + 7, y + 1, P.mix(base, [220, 184, 146], 0.2));
          buf.pset(x + 6, y + 2, P.col(P.mix(base, [70, 44, 74], 0.4)));
        }
      }
    } else {
      buf.clear([36, 34, 52]);
      for (let i = 0; i < 5; i++) buf.pset(Math.floor(R() * N), Math.floor(R() * N), P.col([52, 50, 72]));
    }
    return buf;
  }
  function shadow(buf, rx = 14, a = 0.5) {
    for (let y = 40; y < buf.h; y++) for (let x = 0; x < buf.w; x++) {
      if (Math.hypot((x - 23.5) / rx, (y - 45.6) / 2.6) <= 1) blend(buf, x, y, [14, 12, 34], a);
    }
  }
  // nền luôn là ô 24x24; nhân vật 48x48 thì nền phóng đôi để hạt nền cùng cỡ giữa các thẻ
  function scene(bg, sprite, seed) {
    let base = background(bg, seed);
    base = base.scaled(sprite.w / N);
    shadow(base, sprite.shadow);
    for (let i = 0; i < base.px.length; i++) {
      const c = sprite.px[i], a = c >>> 24;
      if (a) base.px[i] = a === 255 ? c : P.col(P.mix(P.unpack(base.px[i]), P.unpack(c), a / 255));
    }
    return base;
  }

  const api = { N, IDLE, RUN: Hero.RUN, CAST, idle, run: Hero.run, background, shadow, scene };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Villagers = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
