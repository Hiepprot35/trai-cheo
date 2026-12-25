// Bảng màu và hàm vẽ dùng chung. Mọi sprite vẽ thẳng bằng toạ độ màn chơi (320x240).
(function (root) {
  function make(P) {
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const R = (...c) => c.map(hex);

    // Tối ngả tím/xanh lạnh, sáng ngả vàng ấm, không dùng đen tuyền.
    const C = {
      wood: R('#2b1a33', '#46253a', '#66363a', '#8c4e3b', '#af6d40', '#cd9350', '#e9bf70'),
      stone: R('#262447', '#3c3b62', '#585a7e', '#787d96', '#9aa0a8', '#bfc2b8', '#e4e1c8'),
      moss: R('#16303f', '#1f4a45', '#2f6a40', '#4c8a39', '#74a737', '#a3c448', '#d4df74'),
      red: R('#3b1236', '#671a3d', '#98263a', '#c23a37', '#de583c', '#f08252', '#fbb272'),
      cream: R('#6a5470', '#8f7486', '#b89a98', '#d9bfa8', '#eedab8', '#fbeccb', '#fff9e4'),
      blue: R('#171650', '#222c70', '#2d488f', '#3b6bae', '#5594c4', '#84bed4', '#c0e2de'),
      brown: R('#2e1430', '#4c2034', '#6c3031', '#904530', '#b26132', '#d2853d', '#eeaf58'),
      yellow: R('#5e2a37', '#944a32', '#c2762e', '#e3a232', '#f4c646', '#fce276', '#fff3b2'),
      green: R('#102b3e', '#17474a', '#23654a', '#398748', '#5fa84a', '#94c75c', '#cbe389'),
      plum: R('#241345', '#3b1d62', '#592f80', '#7b459a', '#9e61b0', '#c588c4', '#e8bad8'),
      pink: R('#4a1448', '#7a1f5a', '#ae326a', '#da5278', '#f07e8c', '#fba9a4', '#ffd8c8'),
      orange: R('#5a1c34', '#8c2f2e', '#bd4e22', '#e2741e', '#f49a2e', '#fdc04e', '#ffe18c'),
      skin: R('#5b2c40', '#8e4a48', '#bc6d52', '#dc9366', '#f1b683', '#fcd5a3', '#fff0cc'),
      water: R('#16275c', '#203f80', '#2b629f', '#3b88b8', '#5ab2c6', '#94dad0', '#d8f7e4'),
      ice: R('#53608e', '#7d93ba', '#aac6da', '#d4eae8', '#f6fffa'),
      iron: R('#17152e', '#292842', '#3f415c', '#5d6276', '#848a94'),
    };

    const INK = [38, 18, 56];   // hướng tối của viền: tím than, không phải đen
    const LIGHT = [255, 232, 176];

    const unpack = u => [u & 255, (u >>> 8) & 255, (u >>> 16) & 255];
    const luma = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
    const mix = (a, b, u) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * u));

    // Buffer phủ một hình chữ nhật trong toạ độ màn chơi.
    function area(x0, y0, x1, y1) {
      const b = new P.Buf(Math.ceil(x1 - x0), Math.ceil(y1 - y0));
      b.ox = Math.floor(x0); b.oy = Math.floor(y0);
      return b;
    }
    const dot = (b, x, y, c) => b.pset(Math.floor(x), Math.floor(y), c);
    const box = (b, x, y, w, h, c) => { if (w > 0 && h > 0) b.rect(x, y, x + w, y + h, c); };
    function oval(b, cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) b.pset(x, y, c);
        }
    }
    // Vẽ từ lưới ký tự; map: ký tự -> màu
    function art(b, x, y, rows, map, flip) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = map[row[flip ? row.length - 1 - i : i]];
          if (c) b.pset(x + i, y + j, c);
        }
      });
    }

    // Viền 1 px lấy màu tối từ chính pixel kề bên.
    function outline(src, amt = 0.64) {
      const out = area(src.ox - 1, src.oy - 1, src.ox + src.w + 1, src.oy + src.h + 1);
      const at = (x, y) => (x < 0 || y < 0 || x >= src.w || y >= src.h ? 0 : src.px[y * src.w + x]);
      for (let y = 0; y < out.h; y++)
        for (let x = 0; x < out.w; x++) {
          const i = y * out.w + x, c = at(x - 1, y - 1);
          if (c >>> 24) { out.px[i] = c; continue; }
          let best = null;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const n = at(x - 1 + dx, y - 1 + dy);
            if (n >>> 24) { const v = unpack(n); if (!best || luma(v) < luma(best)) best = v; }
          }
          if (best) out.px[i] = P.col(mix(best, INK, amt));
        }
      return out;
    }

    // Rim light: mép trên (và trái) sáng hơn một nấc.
    function rim(b, { amt = 0.36, maxY = Infinity, left = false } = {}) {
      const src = b.px.slice();
      const solid = (x, y) => x >= 0 && y >= 0 && x < b.w && y < b.h && (src[y * b.w + x] >>> 24) > 0;
      for (let y = 0; y < b.h; y++) {
        if (y + b.oy >= maxY) break;
        for (let x = 0; x < b.w; x++) {
          if (!solid(x, y)) continue;
          if (!solid(x, y - 1) || (left && !solid(x - 1, y))) b.px[y * b.w + x] = P.col(mix(unpack(src[y * b.w + x]), LIGHT, amt));
        }
      }
      return b;
    }

    // Trộn bán trong suốt (bóng, khói, ánh đèn). Trên nền trống thì giữ lại độ trong.
    function blend(fb, x, y, col, a) {
      x = Math.floor(x) - fb.ox; y = Math.floor(y) - fb.oy;
      if (a <= 0 || x < 0 || y < 0 || x >= fb.w || y >= fb.h) return;
      const i = y * fb.w + x, d = fb.px[i];
      const da = d >>> 24;
      if (da && da < 255) {
        const u = da / 255, out = a + u * (1 - a), c = unpack(d);
        const v = [0, 1, 2].map(i => Math.round((col[i] * a + c[i] * u * (1 - a)) / out));
        fb.px[i] = ((Math.round(out * 255) << 24) | (v[2] << 16) | (v[1] << 8) | v[0]) >>> 0;
      } else if (da) {
        const v = mix(unpack(d), col, a);
        fb.px[i] = ((d & 0xff000000) | (v[2] << 16) | (v[1] << 8) | v[0]) >>> 0;
      } else fb.px[i] = ((Math.round(a * 255) << 24) | (col[2] << 16) | (col[1] << 8) | col[0]) >>> 0;
    }

    function blit(dst, src, dx = 0, dy = 0) {
      for (let y = 0; y < src.h; y++)
        for (let x = 0; x < src.w; x++) {
          const c = src.px[y * src.w + x];
          if (c >>> 24) dst.pset(src.ox + x + dx, src.oy + y + dy, c);
        }
    }

    return { C, hex, mix, area, dot, box, oval, art, outline, rim, blend, blit, unpack };
  }
  if (typeof module !== 'undefined') module.exports = make;
  else root.MK_KIT = make;
})(typeof globalThis !== 'undefined' ? globalThis : this);
