// Hai khung xem thử 480x300 (16:10) xếp chồng, trên nền cỏ của game: khu chăn nuôi, rồi công trình ở xưởng mộc.
const fs = require('fs'), path = require('path');

module.exports = (P, stills, props) => {
  const W = 480, PANEL = 300, H = PANEL * 2 + 4, out = new P.Buf(W, H);
  const bits = Buffer.from(fs.readFileSync(path.join(__dirname, '../../src/maps/farm/terrain.js'), 'utf8').match(/GRASS_TILE_B64 = '([^']+)'/)[1], 'base64');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y % 40) * 64 + (x % 64);
    if (y >= PANEL && y < PANEL + 4) { out.px[y * W + x] = 0xff141a2a; continue; }
    out.px[y * W + x] = (bits[i >> 3] >> (7 - (i & 7))) & 1 ? 0xff26bc89 : 0xff2ca464;
  }
  const draw = (src, x, y) => {
    for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) {
      const s = src.px[j * src.w + i], a = (s >>> 24) / 255, X = x + i, Y = y + j;
      if (!a || X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const u = out.px[Y * W + X], m = k => Math.round(((s >>> (8 * k)) & 255) * a + ((u >>> (8 * k)) & 255) * (1 - a));
      out.px[Y * W + X] = (0xff000000 | (m(2) << 16) | (m(1) << 8) | m(0)) >>> 0;
    }
  };
  const foot = (src, cx, by) => draw(src, Math.round(cx - src.w / 2), Math.round(by - src.h));
  const yard = (x0, y0, cols, rows, part) => {
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if ((part === 'back') !== (j === 0)) continue;
      const gtx = cols >> 1, edgeX = i === 0 || i === cols - 1, edgeY = j === 0 || j === rows - 1;
      if (!edgeX && !edgeY) continue;
      if (j === rows - 1 && Math.abs(i - gtx) <= 1) continue;
      let k = edgeY ? 'h' : 'v';
      if (edgeX && edgeY) k = (j === 0 ? 'n' : 's') + (i === 0 ? 'w' : 'e');
      if (j === rows - 1 && i === gtx - 2) k = 'post_l';
      if (j === rows - 1 && i === gtx + 2) k = 'post_r';
      foot(props['ranch_fence_' + k], x0 + i * 16 + 8, y0 + j * 16 + 16);
    }
    if (part !== 'back') foot(props.ranch_gate_open, x0 + (cols >> 1) * 16 + 8, y0 + rows * 16);
  };
  const house = (name, cx, by) => { const sh = props['ranch_shadow_' + name.slice(6)]; draw(sh, Math.round(cx - sh.w / 2) + 4, by - 16); foot(stills[name], cx, by + 1); };

  // khung 1: khu chăn nuôi
  foot(props.ranch_ground_barn, 162, 252);
  foot(props.ranch_ground_coop, 372, 252);
  yard(66, 156, 12, 7, 'back'); yard(308, 156, 8, 7, 'back');
  house('house_barn', 142, 216);
  foot(props.ranch_haystack, 226, 208); foot(props.ranch_bucket, 210, 222); foot(props.ranch_hayrack_full, 106, 242); foot(props.ranch_straw_0, 204, 240);
  yard(66, 156, 12, 7, 'front');
  house('house_coop', 354, 212);
  foot(props.ranch_straw_1, 392, 228); foot(props.ranch_feeder_full, 410, 216); foot(props.ranch_waterer, 418, 240); foot(props.ranch_nest, 324, 238); foot(props.ranch_straw_2, 352, 240);
  yard(308, 156, 8, 7, 'front');
  foot(props.ranch_bale, 34, 258); foot(props.ranch_gate_closed, 446, 292);

  // khung 2: công trình mua được ngoài các chuồng
  const B = PANEL + 4;
  house('house_carpenter', 76, B + 268);
  house('house_mainplus', 236, B + 276);
  house('house_greenhouse', 400, B + 262);
  return out;
};
