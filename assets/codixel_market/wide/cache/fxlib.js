var FXLIB = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // fxlib.mjs
  var fxlib_exports = {};
  __export(fxlib_exports, {
    SEASON_PAL: () => SEASON_PAL,
    clearFrame: () => clearFrame,
    createFrame: () => createFrame,
    createFx: () => createFx,
    leaf: () => leaf_exports,
    makeTerrain: () => makeTerrain,
    pond: () => pond_depth_exports
  });

  // ../../../src/vendor/pixelfx/core/math.js
  var TAU = Math.PI * 2;
  var clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  var Rng = class {
    constructor(seed = 1) {
      this.s = seed >>> 0 || 1;
    }
    next() {
      let t = this.s = this.s + 1831565813 >>> 0;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    range(a, b) {
      return a + (b - a) * this.next();
    }
    int(a, b) {
      return Math.floor(this.range(a, b + 1));
    }
    chance(p) {
      return this.next() < p;
    }
    sign() {
      return this.next() < 0.5 ? -1 : 1;
    }
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    }
    /** Roughly normal, mean 0, sd 1. */
    gauss() {
      return (this.next() + this.next() + this.next() + this.next() - 2) * 1.732;
    }
  };

  // ../../../src/vendor/pixelfx/core/color.js
  var rgb = (r, g, b) => 255 << 24 | (b & 255) << 16 | (g & 255) << 8 | r & 255;
  var red = (c) => c & 255;
  var green = (c) => c >>> 8 & 255;
  var blue = (c) => c >>> 16 & 255;
  function hex(h) {
    if (typeof h === "number") return h;
    let s = h.replace("#", "");
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    const v = parseInt(s.slice(0, 6), 16);
    return rgb(v >> 16 & 255, v >> 8 & 255, v & 255);
  }
  var toHex = (c) => "#" + [red(c), green(c), blue(c)].map((v) => v.toString(16).padStart(2, "0")).join("");
  function mix(a, b, t) {
    t = clamp(t);
    return rgb(red(a) + (red(b) - red(a)) * t, green(a) + (green(b) - green(a)) * t, blue(a) + (blue(b) - blue(a)) * t);
  }
  var ramp = (list) => list.map(hex);
  function fit(r, n) {
    r = r.map(hex);
    if (r.length === n) return r;
    return Array.from({ length: n }, (_, i) => r[Math.round(i * (r.length - 1) / Math.max(1, n - 1))]);
  }
  var PAL = {
    fire: ["#1f0b10", "#4a1118", "#8c1d1c", "#cc3a1a", "#f2701f", "#ffae35", "#ffe27a", "#fff8d6"],
    ember: ["#1a0a0e", "#3d1012", "#701a14", "#a8301a", "#e0561e", "#ff8a2a", "#ffc46a"],
    lava: ["#14060a", "#380a10", "#6e1210", "#ac2410", "#e8501a", "#ff8c2a", "#ffd25a"],
    smoke: ["#0e0c12", "#1d1a22", "#2e2a35", "#433e4b", "#5c5664", "#7b7484", "#a39cab"],
    dust: ["#1c1610", "#33281c", "#4f3f2c", "#6e5a40", "#927a58", "#b89f78", "#dcc8a2"],
    ice: ["#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff", "#ffffff"],
    water: ["#081830", "#0e2e5a", "#14508c", "#1c76bc", "#36a2e0", "#78ccf4", "#c4ecff", "#ffffff"],
    electric: ["#0a0f2e", "#172a78", "#2550d0", "#3f8cff", "#7cc8ff", "#c8f0ff", "#ffffff"],
    volt: ["#24160a", "#5e3a0c", "#a8680f", "#e8a218", "#ffd23c", "#fff08a", "#ffffff"],
    poison: ["#0d1a0c", "#173a14", "#265e18", "#3f8a1e", "#6cb82a", "#a8e04a", "#e0ff8a"],
    holy: ["#2a1c08", "#5a3e10", "#9a6c18", "#d8a428", "#ffd84a", "#fff09a", "#fffbe6", "#ffffff"],
    heal: ["#08201a", "#0f3f2c", "#17663e", "#24924e", "#3ec466", "#7ee88a", "#c8ffc4", "#ffffff"],
    arcane: ["#140a26", "#2b1252", "#481c88", "#6b2cc0", "#9a48ec", "#c684ff", "#ecc8ff", "#ffffff"],
    shadow: ["#050308", "#0f0a18", "#1c1230", "#2c1a4a", "#432468", "#5e3290", "#8048b8", "#a970e0"],
    blood: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a"],
    earth: ["#140e0a", "#2a1e14", "#47321e", "#69492a", "#8e6638", "#b88a52", "#dcb47c"],
    stone: ["#0e0e12", "#1c1c24", "#2c2c38", "#42424f", "#5c5c6b", "#7d7d8c", "#a4a4b2", "#d0d0da"],
    gold: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"],
    leaf: ["#0c1a0e", "#163418", "#225224", "#357530", "#4f9a3a", "#7cc048", "#b4e070", "#e4ffb0"],
    wood: ["#160c06", "#2e1a0c", "#4a2c14", "#6a421e", "#8e5c2c", "#b47c40", "#d8a464"],
    metal: ["#0c0e14", "#1c2230", "#2e3648", "#4a5468", "#6e7a90", "#9aa6ba", "#d0d8e6", "#ffffff"],
    bone: ["#1a1814", "#3a352c", "#5e5648", "#8a806c", "#b8ad96", "#e4dcc8", "#fffaf0"],
    neon: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"],
    cyber: ["#041418", "#08303a", "#0c5260", "#108088", "#18b4b0", "#4ce8d8", "#b4fff0", "#ffffff"],
    matrix: ["#020a04", "#05200c", "#0a3c16", "#106624", "#1a9a34", "#3cd650", "#a4ffa8", "#e8ffe8"],
    candy: ["#ff4a5a", "#ff9a2a", "#ffe03c", "#5ad84a", "#3cc8ff", "#7a6cff", "#f53cd1"],
    night: ["#07060d", "#0c0a18", "#131026", "#1b1734", "#241f44", "#2f2956"]
  };
  var RAMP = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, ramp(v)]));
  var WHITE = hex("#ffffff");
  var BLACK = hex("#000000");
  var INK = hex("#0b0a10");
  var PATCH = hex("#f53cd1");

  // ../../../src/vendor/pixelfx/core/sim.js
  var HOT = ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"].map(hex);
  var FIRE_RAMP = ["#ffffff", "#fff3a6", "#ffe26b", "#ffc23d", "#ff8a2a", "#f2561d", "#c9281f", "#8a1f17", "#4a1712"].map(hex);
  var SMOKE_RAMP = ["#7b6f72", "#5d5660", "#433d48", "#2b2630", "#1a171e"].map(hex);
  var P = { SPARK: 0, MOTE: 1, STREAK: 2, FLAKE: 3, VAPOUR: 4, DUST: 5, STAR: 6, EMBER: 7, SMOKE: 8, FIRE: 9, BRAND: 10, GRIT: 11 };
  var SOFT = /* @__PURE__ */ new Set([P.VAPOUR, P.DUST, P.SMOKE]);

  // ../../../src/vendor/pixelfx/core/font.js
  var MINI = {
    A: ".#.|#.#|###|#.#|#.#",
    B: "##.|#.#|##.|#.#|##.",
    C: ".##|#..|#..|#..|.##",
    D: "##.|#.#|#.#|#.#|##.",
    E: "###|#..|##.|#..|###",
    F: "###|#..|##.|#..|#..",
    G: ".##|#..|#.#|#.#|.##",
    H: "#.#|#.#|###|#.#|#.#",
    I: "###|.#.|.#.|.#.|###",
    J: "..#|..#|..#|#.#|.#.",
    K: "#.#|#.#|##.|#.#|#.#",
    L: "#..|#..|#..|#..|###",
    M: "#.#|###|###|#.#|#.#",
    N: "##.|#.#|#.#|#.#|#.#",
    O: ".#.|#.#|#.#|#.#|.#.",
    P: "##.|#.#|##.|#..|#..",
    Q: ".#.|#.#|#.#|##.|.##",
    R: "##.|#.#|##.|#.#|#.#",
    S: ".##|#..|.#.|..#|##.",
    T: "###|.#.|.#.|.#.|.#.",
    U: "#.#|#.#|#.#|#.#|###",
    V: "#.#|#.#|#.#|#.#|.#.",
    W: "#.#|#.#|###|###|#.#",
    X: "#.#|#.#|.#.|#.#|#.#",
    Y: "#.#|#.#|.#.|.#.|.#.",
    Z: "###|..#|.#.|#..|###",
    0: "###|#.#|#.#|#.#|###",
    1: ".#.|##.|.#.|.#.|###",
    2: "##.|..#|.#.|#..|###",
    3: "##.|..#|.#.|..#|##.",
    4: "#.#|#.#|###|..#|..#",
    5: "###|#..|##.|..#|##.",
    6: ".##|#..|###|#.#|###",
    7: "###|..#|.#.|.#.|.#.",
    8: "###|#.#|###|#.#|###",
    9: "###|#.#|###|..#|##.",
    "+": "...|.#.|###|.#.|...",
    "-": "...|...|###|...|...",
    "!": "#|#|#|.|#",
    "?": "##.|..#|.#.|...|.#.",
    ".": ".|.|.|.|#",
    ",": "..|..|..|.#|#.",
    ":": ".|#|.|#|.",
    "/": "..#|..#|.#.|#..|#..",
    "%": "#.#|..#|.#.|#..|#.#",
    x: "...|#.#|.#.|#.#|...",
    "*": "#.#|.#.|#.#|...|...",
    "'": "#|#|.|.|.",
    "(": ".#|#.|#.|#.|.#",
    ")": "#.|.#|.#|.#|#.",
    "<": "..#|.#.|#..|.#.|..#",
    ">": "#..|.#.|..#|.#.|#..",
    "=": "...|###|...|###|...",
    _: "...|...|...|...|###",
    "#": "#.#|###|#.#|###|#.#"
  };
  var BIG = {
    A: ".###.|#...#|#...#|#####|#...#|#...#|#...#",
    B: "####.|#...#|#...#|####.|#...#|#...#|####.",
    C: ".###.|#...#|#....|#....|#....|#...#|.###.",
    D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
    E: "#####|#....|#....|####.|#....|#....|#####",
    F: "#####|#....|#....|####.|#....|#....|#....",
    G: ".###.|#...#|#....|#.###|#...#|#...#|.####",
    H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
    I: "###|.#.|.#.|.#.|.#.|.#.|###",
    J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..",
    K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#",
    L: "#....|#....|#....|#....|#....|#....|#####",
    M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
    N: "#...#|#...#|##..#|#.#.#|#..##|#...#|#...#",
    O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.",
    P: "####.|#...#|#...#|####.|#....|#....|#....",
    Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#",
    R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
    S: ".####|#....|#....|.###.|....#|....#|####.",
    T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
    U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.",
    V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
    W: "#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.",
    X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
    Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..",
    Z: "#####|....#|...#.|..#..|.#...|#....|#####",
    0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.",
    1: ".#.|##.|.#.|.#.|.#.|.#.|###",
    2: ".###.|#...#|....#|...#.|..#..|.#...|#####",
    3: "#####|...#.|..#..|...#.|....#|#...#|.###.",
    4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.",
    5: "#####|#....|####.|....#|....#|#...#|.###.",
    6: "..##.|.#...|#....|####.|#...#|#...#|.###.",
    7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
    8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.",
    9: ".###.|#...#|#...#|.####|....#|...#.|.##..",
    "!": "#|#|#|#|#|.|#",
    "?": ".###.|#...#|....#|...#.|..#..|.....|..#..",
    "+": ".....|..#..|..#..|#####|..#..|..#..|.....",
    "-": "....|....|....|####|....|....|....",
    ".": ".|.|.|.|.|.|#",
    ",": "..|..|..|..|..|.#|#.",
    ":": ".|.|#|.|.|#|.",
    "/": "....#|....#|...#.|..#..|.#...|#....|#....",
    "%": "##...|##..#|...#.|..#..|.#...|#..##|...##",
    x: ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#",
    "*": ".....|..#..|#.#.#|.###.|#.#.#|..#..|.....",
    "'": "#|#|.|.|.|.|.",
    "<": "...#|..#.|.#..|#...|.#..|..#.|...#",
    ">": "#...|.#..|..#.|...#|..#.|.#..|#...",
    "=": "....|....|####|....|####|....|....",
    "(": "..#|.#.|#..|#..|#..|.#.|..#",
    ")": "#..|.#.|..#|..#|..#|.#.|#..",
    "#": ".#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#."
  };
  function build(table, h) {
    const out = {};
    for (const [ch, src] of Object.entries(table)) {
      const rows = src.split("|");
      out[ch] = { w: rows[0].length, rows: rows.map((r) => [...r].map((c) => c === "#")) };
      if (rows.length !== h) throw new Error(`glyph ${ch} has ${rows.length} rows, expected ${h}`);
    }
    return out;
  }
  var FONTS = {
    mini: { h: 5, space: 2, gap: 1, glyphs: build(MINI, 5) },
    big: { h: 7, space: 3, gap: 1, glyphs: build(BIG, 7) }
  };
  function textWidth(str, font = "mini") {
    const F = FONTS[font];
    let w = 0;
    for (const ch of String(str)) {
      const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
      w += (g ? g.w : F.space) + F.gap;
    }
    return Math.max(0, w - F.gap);
  }
  function rasterText(str, font, plot2) {
    const F = FONTS[font];
    let x = 0;
    for (const ch of String(str)) {
      const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
      if (!g) {
        x += F.space + F.gap;
        continue;
      }
      for (let r = 0; r < F.h; r++) for (let c = 0; c < g.w; c++) if (g.rows[r][c]) plot2(x + c, r);
      x += g.w + F.gap;
    }
  }

  // ../../../src/vendor/pixelfx/core/painter.js
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  var OUT = { c: 0, a: 1, l: 0, k: 0 };
  var sprites = /* @__PURE__ */ new WeakMap();
  var call = (v, ...args) => typeof v === "function" ? v(...args) : v;
  var Painter = class {
    constructor(frame2) {
      this.frame = frame2;
      this.reset();
    }
    /** Re-read the frame and clear placement, fade and light strength. */
    reset() {
      const f = this.frame;
      this.w = f.w;
      this.h = f.h;
      this.ox = f.ox | 0;
      this.oy = f.oy | 0;
      this.C = f.color;
      this.L = f.light;
      this.tx = 0;
      this.ty = 0;
      this.fx = 1;
      this.cs = 1;
      this.sn = 0;
      this.fade = 1;
      this.lightK = 1;
      this.layer = "front";
      return this;
    }
    /** Put the effect's origin at (x, y) in frame space, mirrored if flip, rotated by angle (radians). */
    place(x, y, flip = false, angle = 0) {
      this.tx = x;
      this.ty = y;
      this.fx = flip ? -1 : 1;
      this.cs = Math.cos(angle);
      this.sn = Math.sin(angle);
      return this;
    }
    // ---- transforms: local (effect) space <-> screen (frame) space
    toX(x, y) {
      return this.tx + x * this.fx * this.cs - y * this.sn;
    }
    toY(x, y) {
      return this.ty + x * this.fx * this.sn + y * this.cs;
    }
    fromX(sx, sy) {
      const dx = sx - this.tx, dy = sy - this.ty;
      return (dx * this.cs + dy * this.sn) * this.fx;
    }
    fromY(sx, sy) {
      const dx = sx - this.tx, dy = sy - this.ty;
      return -dx * this.sn + dy * this.cs;
    }
    // the screen pixel of the local pixel cell holding (x, y): mirrors and rotations land on whole cells
    cellX(x, y) {
      return Math.floor(this.toX(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
    }
    cellY(x, y) {
      return Math.floor(this.toY(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
    }
    // ---- raw writes, screen space, whole pixels. Color 0 means "nothing": it never erases what's there.
    put(sx, sy, c, a = 1) {
      if (!c) return;
      a *= this.fade;
      if (a < 1 && a <= BAYER[(sy & 3) << 2 | sx & 3]) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      this.C[y * this.w + x] = c;
    }
    add(sx, sy, c, k = 1) {
      k *= this.fade * this.lightK;
      if (k <= 4e-3) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = y * this.w + x, d = this.L[i];
      const r = Math.min(255, (d & 255) + (c & 255) * k) | 0;
      const g = Math.min(255, (d >>> 8 & 255) + (c >>> 8 & 255) * k) | 0;
      const b = Math.min(255, (d >>> 16 & 255) + (c >>> 16 & 255) * k) | 0;
      this.L[i] = 255 << 24 | b << 16 | g << 8 | r;
    }
    /**
     * Blend a color over what's there at alpha a (0..1), keeping the result's own alpha: soft smoke, vapour and
     * mist. Use dithered dot() for hard pixel fades and blend() for translucent volumes.
     */
    blendPx(sx, sy, c, a) {
      a *= this.fade;
      if (!c || a <= 4e-3) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = y * this.w + x, d = this.C[i], da = (d >>> 24) / 255, oa = a + da * (1 - a), k = a / oa;
      const ch = (s) => (c >>> s & 255) * k + (d >>> s & 255) * (1 - k) & 255;
      this.C[i] = (oa * 255 & 255) << 24 | ch(16) << 16 | ch(8) << 8 | ch(0);
    }
    /** Translucent pixel at a local point. */
    blend(x, y, c, a) {
      this.blendPx(this.cellX(x, y), this.cellY(x, y), c, a);
    }
    /** A translucent disc: puffs of smoke, vapour, dust. c and a may be functions of (d: 0 center..1 rim, angle). */
    disc(cx, cy, r, c, a) {
      if (r < 0.5) return this.blend(cx, cy, call(c, 0, 0), call(a, 0, 0));
      this.each(cx - r, cy - r, cx + r, cy + r, (x, y, sx, sy) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r) return;
        const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
        this.blendPx(sx, sy, call(c, d, ang), call(a, d, ang));
      });
    }
    /** Read back the color under a local point (0 if empty). */
    get(x, y) {
      const sx = this.cellX(x, y) - this.ox, sy = this.cellY(x, y) - this.oy;
      return sx < 0 || sy < 0 || sx >= this.w || sy >= this.h ? 0 : this.C[sy * this.w + sx];
    }
    // ---- pixels
    /** One opaque pixel. */
    px(x, y, c) {
      this.put(this.cellX(x, y), this.cellY(x, y), c, 1);
    }
    /** One pixel at alpha a (0..1), faded by ordered dither. */
    dot(x, y, c, a = 1) {
      if (a > 0) this.put(this.cellX(x, y), this.cellY(x, y), c, a);
    }
    /** Add light to one pixel. */
    light(x, y, c, k = 1) {
      this.add(this.cellX(x, y), this.cellY(x, y), c, k);
    }
    /**
     * Visit every screen pixel whose center falls in the local box [x0, x1] x [y0, y1], with that center in
     * local space: fn(lx, ly, sx, sy). The basis of every filled shape, so shapes mirror and rotate exactly.
     */
    each(x0, y0, x1, y1, fn) {
      let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity;
      for (let k = 0; k < 4; k++) {
        const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, sx = this.toX(x, y), sy = this.toY(x, y);
        if (sx < ax) ax = sx;
        if (sx > bx) bx = sx;
        if (sy < ay) ay = sy;
        if (sy > by) by = sy;
      }
      const sx0 = Math.max(Math.floor(ax), this.ox), sx1 = Math.min(Math.ceil(bx), this.ox + this.w - 1);
      const sy0 = Math.max(Math.floor(ay), this.oy), sy1 = Math.min(Math.ceil(by), this.oy + this.h - 1);
      for (let sy = sy0; sy <= sy1; sy++)
        for (let sx = sx0; sx <= sx1; sx++) {
          const cx = sx + 0.5, cy = sy + 0.5;
          fn(this.fromX(cx, cy), this.fromY(cx, cy), sx, sy);
        }
    }
    /**
     * A pixel shader over a local box. fn(x, y, out) returns a color, or sets out.c (color), out.a (alpha),
     * out.l (light color, defaults to out.c) and out.k (light amount). Return nothing to leave the pixel alone.
     */
    shade(x0, y0, x1, y1, fn) {
      const o = OUT;
      this.each(x0, y0, x1, y1, (lx, ly, sx, sy) => {
        o.c = 0;
        o.a = 1;
        o.l = 0;
        o.k = 0;
        const c = fn(lx, ly, o) || o.c;
        if (c) this.put(sx, sy, c, o.a);
        if (o.k > 0) this.add(sx, sy, o.l || c, o.k);
      });
    }
    // ---- shapes. Colors (c) and alphas (a) can be numbers or functions of the shape's own coordinates.
    /** 1 px line. c and a may be functions of u (0 at the start, 1 at the end). */
    line(x0, y0, x1, y1, c, a = 1) {
      let sx = this.cellX(x0, y0), sy = this.cellY(x0, y0);
      const ex = this.cellX(x1, y1), ey = this.cellY(x1, y1);
      const dx = Math.abs(ex - sx), dy = -Math.abs(ey - sy), stepx = sx < ex ? 1 : -1, stepy = sy < ey ? 1 : -1;
      const n = Math.max(dx, -dy) || 1, fc = typeof c === "function", fa = typeof a === "function";
      let err = dx + dy, i = 0;
      for (; ; ) {
        const u = i++ / n;
        this.put(sx, sy, fc ? c(u) : c, fa ? a(u) : a);
        if (sx === ex && sy === ey) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          sx += stepx;
        }
        if (e2 <= dx) {
          err += dx;
          sy += stepy;
        }
      }
    }
    /** Lines through a list of points [[x, y], ...]. */
    polyline(pts, c, a = 1) {
      for (let i = 1; i < pts.length; i++) this.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, a);
    }
    /** Thick segment with round ends. c and a may be functions of (u along, v across: 0 center, 1 edge). */
    beam(x0, y0, x1, y1, width, c, a = 1) {
      const r = width / 2, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-9;
      this.shade(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y, o) => {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / L2), px = x0 + dx * u - x, py = y0 + dy * u - y;
        const d2 = px * px + py * py;
        if (d2 > r * r) return;
        const v = Math.sqrt(d2) / r;
        o.c = call(c, u, v);
        o.a = call(a, u, v);
      });
    }
    /** Filled disc. c and a may be functions of (d: 0 center to 1 rim, angle). */
    circle(cx, cy, r, c, a = 1) {
      if (r < 0.6) return this.dot(cx, cy, call(c, 0, 0), call(a, 0, 0));
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r) return;
        const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
        o.c = call(c, d, ang);
        o.a = call(a, d, ang);
      });
    }
    /** Ellipse. c and a may be functions of (d: 0 center to 1 rim, angle). */
    ellipse(cx, cy, rx, ry, c, a = 1) {
      if (rx <= 0 || ry <= 0) return;
      this.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, d2 = dx * dx + dy * dy;
        if (d2 > 1) return;
        const d = Math.sqrt(d2), ang = Math.atan2(dy, dx);
        o.c = call(c, d, ang);
        o.a = call(a, d, ang);
      });
    }
    /** Ring from radius r - w to r. c and a may be functions of (v: 0 inner to 1 outer, angle). */
    ring(cx, cy, r, w, c, a = 1) {
      const r0 = Math.max(0, r - w);
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r || d2 < r0 * r0) return;
        const v = w > 0 ? (Math.sqrt(d2) - r0) / (r - r0 || 1) : 1, ang = Math.atan2(dy, dx);
        o.c = call(c, v, ang);
        o.a = call(a, v, ang);
      });
    }
    /**
     * Band of a ring from angle a0 to a1 (radians, a1 > a0), radius r - w to r: the slash and smear shape.
     * c and a may be functions of (u: 0 at a0 to 1 at a1, v: 0 inner to 1 outer). w can be a function of u
     * for a crescent that tapers at both ends.
     */
    arc(cx, cy, r, w, a0, a1, c, a = 1) {
      const span = a1 - a0, wf = typeof w === "function";
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d > r) return;
        let ang = Math.atan2(dy, dx) - a0;
        ang -= Math.floor(ang / (Math.PI * 2)) * Math.PI * 2;
        if (ang > span) return;
        const u = ang / span, ww = wf ? w(u) : w;
        if (ww <= 0 || d < r - ww) return;
        const v = (d - (r - ww)) / ww;
        o.c = call(c, u, v);
        o.a = call(a, u, v);
      });
    }
    /** Filled rectangle. */
    rect(x, y, w, h, c, a = 1) {
      if (this.sn === 0) {
        const X0 = Math.round(x), Y0 = Math.round(y), X1 = Math.round(x + w), Y1 = Math.round(y + h);
        for (let yy = Y0; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++) this.put(this.cellX(xx, yy), this.cellY(xx, yy), c, a);
        return;
      }
      this.shade(x, y, x + w, y + h, (lx, ly, o) => {
        if (lx < x || ly < y || lx >= x + w || ly >= y + h) return;
        o.c = c;
        o.a = a;
      });
    }
    /** Filled polygon from points [[x, y], ...] (even-odd rule). */
    poly(pts, c, a = 1) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of pts) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      const n = pts.length;
      this.shade(x0, y0, x1, y1, (x, y, o) => {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) return;
        o.c = call(c, x, y);
        o.a = call(a, x, y);
      });
    }
    tri(x0, y0, x1, y1, x2, y2, c, a = 1) {
      this.poly([[x0, y0], [x1, y1], [x2, y2]], c, a);
    }
    // ---- light
    /** Radial glow into the light buffer: k at the center, falling to 0 at radius r. */
    glow(x, y, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const cx = this.toX(x, y), cy = this.toY(x, y);
      const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r), y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
      for (let sy = y0; sy <= y1; sy++) {
        const dy = (sy + 0.5 - cy) / r;
        for (let sx = x0; sx <= x1; sx++) {
          const dx = (sx + 0.5 - cx) / r, d = dx * dx + dy * dy;
          if (d >= 1) continue;
          const f = 1 - Math.sqrt(d);
          this.add(sx, sy, c, f * f * k);
        }
      }
    }
    /** Glow around a segment (a soft beam of light). */
    glowLine(x0, y0, x1, y1, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const ax = this.toX(x0, y0), ay = this.toY(x0, y0), bx = this.toX(x1, y1), by = this.toY(x1, y1);
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
      const X0 = Math.floor(Math.min(ax, bx) - r), X1 = Math.ceil(Math.max(ax, bx) + r);
      const Y0 = Math.floor(Math.min(ay, by) - r), Y1 = Math.ceil(Math.max(ay, by) + r);
      for (let sy = Y0; sy <= Y1; sy++)
        for (let sx = X0; sx <= X1; sx++) {
          const px = sx + 0.5, py = sy + 0.5, u = clamp(((px - ax) * dx + (py - ay) * dy) / L2);
          const ex = ax + dx * u - px, ey = ay + dy * u - py, d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d >= 1) continue;
          const f = 1 - d;
          this.add(sx, sy, c, f * f * k);
        }
    }
    /** Glow hugging a circle of radius R (a shockwave's light), falling off over width r. */
    glowRing(x, y, R, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const cx = this.toX(x, y), cy = this.toY(x, y), E = R + r;
      for (let sy = Math.floor(cy - E); sy <= Math.ceil(cy + E); sy++)
        for (let sx = Math.floor(cx - E); sx <= Math.ceil(cx + E); sx++) {
          const d = Math.abs(Math.hypot(sx + 0.5 - cx, sy + 0.5 - cy) - R) / r;
          if (d >= 1) continue;
          const f = 1 - d;
          this.add(sx, sy, c, f * f * k);
        }
    }
    // ---- sprites, text, masks
    /**
     * A little sprite from strings: rows like ["..##..", ".#oo#."], pal maps characters to colors
     * ({ "#": "#222034", o: 0xff... }); "." and " " are empty. Top-left at (x, y).
     * opts: { scale, a, flip (mirror left-right), flipY (upside down), tint (draw every pixel in one color) }.
     */
    sprite(rows, pal, x, y, opts = {}) {
      let s = sprites.get(rows);
      if (!s) sprites.set(rows, s = rows.map((r) => [...r]));
      const k = opts.scale ?? 1, a = opts.a ?? 1, W = s[0]?.length ?? 0, cache = {};
      for (let r = 0; r < s.length; r++)
        for (let q = 0; q < s[r].length; q++) {
          const ch = s[r][q];
          if (ch === "." || ch === " ") continue;
          let c = opts.tint;
          if (c === void 0) {
            c = cache[ch];
            if (c === void 0) c = cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
          }
          if (!c) continue;
          const col = opts.flip ? W - 1 - q : q, row = opts.flipY ? s.length - 1 - r : r;
          if (k === 1) this.dot(x + col, y + row, c, a);
          else this.rect(x + col * k, y + row * k, k, k, c, a);
        }
    }
    /**
     * Pixel text. opts: { font: "mini" (3x5) | "big" (5x7), scale, align: "left" | "center" | "right",
     * outline: color, shadow: color, a }. (x, y) is the top of the text, at the left, center or right.
     */
    text(str, x, y, c, opts = {}) {
      const font = opts.font ?? "mini", k = opts.scale ?? 1, a = opts.a ?? 1, w = textWidth(str, font) * k;
      const left = Math.round(opts.align === "center" ? x - w / 2 : opts.align === "right" ? x - w : x), top = Math.round(y);
      const ol = opts.outline, sh = opts.shadow;
      if (ol !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k - 1, top + gy * k - 1, k + 2, k + 2, ol, a));
      if (sh !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k + 1, top + gy * k + 1, k, k, sh, a));
      rasterText(str, font, (gx, gy) => this.rect(left + gx * k, top + gy * k, k, k, call(c, gx, gy), a));
    }
    /** Size of text in pixels: [w, h]. */
    measure(str, opts = {}) {
      const k = opts.scale ?? 1;
      return [textWidth(str, opts.font ?? "mini") * k, FONTS[opts.font ?? "mini"].h * k];
    }
    /** Fill a mask ({ w, h, data }) with its top-left at (x, y). c may be a function of (mx, my). */
    mask(m, x, y, c, a = 1) {
      for (let my = 0; my < m.h; my++)
        for (let mx = 0; mx < m.w; mx++) if (m.data[my * m.w + mx]) this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
    }
    /** The 1 px outline just outside a mask. */
    outline(m, x, y, c, a = 1) {
      const at = (mx, my) => mx >= 0 && my >= 0 && mx < m.w && my < m.h && m.data[my * m.w + mx];
      for (let my = -1; my <= m.h; my++)
        for (let mx = -1; mx <= m.w; mx++)
          if (!at(mx, my) && (at(mx - 1, my) || at(mx + 1, my) || at(mx, my - 1) || at(mx, my + 1)))
            this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
    }
  };

  // ../../../src/vendor/pixelfx/core/actor.js
  var HERO = [
    "....kkkkk...",
    "..kkhhhhhk..",
    ".khhhhhhhhk.",
    ".khhhhhhhhhk",
    ".khhssssshhk",
    ".khsessesshk",
    ".khsessesshk",
    "..ksssssssk.",
    "...kkSSSkk..",
    "..kttttttk..",
    ".kttTttTttk.",
    ".ksttTTttsk.",
    ".kstttttttk.",
    "..kbbbbbbk..",
    "..kppkkppk..",
    "..kppk.kppk.",
    "..kppk.kppk.",
    "..koook.kook",
    "..kkkkk.kkkk"
  ];
  var HERO_PAL = {
    k: "#17121f",
    h: "#7a4128",
    s: "#f3c49d",
    S: "#c98b6c",
    e: "#17121f",
    t: "#5f6f94",
    T: "#46536f",
    b: "#8a5a32",
    p: "#38334a",
    o: "#6a4030",
    // the 2x character's extra detail
    H: "#a35d34",
    w: "#ffffff",
    m: "#a3564a",
    g: "#e8c060",
    L: "#7f90b6",
    O: "#8f5a3f",
    P: "#4b4560",
    // the scarf
    c: "#f53cd1",
    C: "#ff8fe6",
    D: "#a31f8a"
  };
  var DUMMY_PAL = {
    k: "#0e0c14",
    A: "#e4e6ec",
    B: "#b6b9c3",
    C: "#868995",
    D: "#5c5e6a",
    E: "#6e707c",
    F: "#4b4d58",
    G: "#34353f",
    J: "#2a2b33",
    m: "#f53cd1"
  };
  var HERO2 = [
    "...........kkk..........",
    "..........kAABk.........",
    ".........kAAABJk........",
    ".........kABBJJk........",
    ".........kBBBJCDk.......",
    ".........kBCJDDDk.......",
    ".........kkJJJDk........",
    ".......kkkkABBJCkk......",
    "......kAABCJBCCCkDk.....",
    "......kABBCJCCCmDkDk....",
    "......kBBCDDJCDDDkDk....",
    "......kABCDJDDDDDkk.....",
    ".....kAABDkDDDDJkk......",
    ".....kABCDkDDJJGkk......",
    ".....kABCkJJJGGGkk......",
    "....kJJCDkFFFGGGk.......",
    "....kAJJDkJJJGGGk.......",
    "....kJCJJkABBJGGk.......",
    ".....kJCCkBBCDJJJk......",
    ".....kCCCJBBCDJJDk......",
    ".....kCCCDJCCDkJDDk.....",
    "......kCDDJBCDkDDDk.....",
    ".......kDJJJCDkDDDkk....",
    ".......kJBCJCDkDDDkk....",
    ".......kBDJBCDkCDDkk....",
    "........kJJBCDkCDDk.....",
    "........kBBBCDkCCDDk....",
    "........kBBBCDkCCDDk....",
    ".........kBBCDkJDDDk....",
    "........kBJJJJkCJJJk....",
    "........kBBCCDkCCDDk....",
    "........kBBCDDkCDDk.....",
    "........kBBCDkCCDDk.....",
    "........kBCCDkCCDDk.....",
    "........kBCDDkCDDDk.....",
    ".......kJBCJkkkDJkkkk...",
    ".......kAJJAAAAkCCCCCk..",
    "........kkkkkkkkkkkkk..."
  ];
  function maskOf(rows, k = 1) {
    const h = rows.length * k, w = rows[0].length * k, data = new Uint8Array(w * h);
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === ".") return;
      for (let j = 0; j < k * k; j++) data[(y * k + (j / k | 0)) * w + x * k + j % k] = 1;
    }));
    return { w, h, data };
  }
  var MASKS = { 1: maskOf(HERO, 1), 2: maskOf(HERO2, 1) };
  function pixelsOf(rows, pal) {
    const w = rows[0].length, data = new Uint32Array(w * rows.length);
    rows.forEach((r, y) => [...r].forEach((ch, x) => data[y * w + x] = ch === "." ? 0 : hex(pal[ch])));
    return data;
  }
  var PIXELS = { 1: pixelsOf(HERO, HERO_PAL), 2: pixelsOf(HERO2, DUMMY_PAL) };
  function stockActor(k = 1) {
    k = k === 2 ? 2 : 1;
    const m = MASKS[k], x = -Math.floor(m.w / 2), y = -m.h;
    return { mask: m, pixels: PIXELS[k], x, y, w: m.w, h: m.h, k, head: [0, y], chest: [0, k === 2 ? -26 : y + 11], ...k === 2 ? { eyes: [[13, 3], [15, 3]] } : {} };
  }

  // ../../../src/vendor/pixelfx/core/fx.js
  function createFrame(w, h, ox = 0, oy = 0) {
    return { w, h, ox, oy, color: new Uint32Array(w * h), light: new Uint32Array(w * h) };
  }
  function clearFrame(f) {
    f.color.fill(0);
    f.light.fill(0);
    return f;
  }
  var painters = /* @__PURE__ */ new WeakMap();
  function painterFor(frame2) {
    let p = painters.get(frame2);
    if (!p) painters.set(frame2, p = new Painter(frame2));
    return p.reset();
  }
  var FADE = 0.3;
  var isRamp = (v) => Array.isArray(v) && v.length > 0 && v.every((c) => typeof c === "number" || /^#[0-9a-f]{3,8}$/i.test(c));
  function resolveOptions(meta3, o = {}) {
    const opts = { ...meta3.options ?? {}, ...o };
    for (const [k, def] of Object.entries(meta3.options ?? {}))
      if (isRamp(def) && isRamp(o[k]) && o[k].length !== def.length) opts[k] = fit(o[k], def.length).map(toHex);
    if (meta3.actor && !opts.actor) opts.actor = stockActor(meta3.actor === 2 ? 2 : 1);
    return opts;
  }
  function createFx(mod, o = {}) {
    const meta3 = mod.meta ?? {};
    const opts = resolveOptions(meta3, o);
    const impl = mod.create ? mod.create(opts) : mod;
    const D = meta3.duration ?? 1;
    let t = 0, stopAt = Infinity;
    return {
      meta: meta3,
      options: opts,
      get t() {
        return t;
      },
      update(dt) {
        t += dt;
        if (!impl.update) return;
        const n = Math.max(1, Math.ceil(dt * 120 - 1e-9));
        for (let i = 0; i < n; i++) impl.update(dt / n, opts);
      },
      draw(frame2, layer) {
        const p = painterFor(frame2);
        p.place(opts.x ?? 0, opts.y ?? 0, !!opts.flip, opts.angle ?? 0);
        p.fade = stopAt === Infinity ? 1 : clamp(1 - (t - stopAt) / FADE);
        p.lightK = opts.light ?? 1;
        const tt = meta3.loop ? t % D : Math.min(t, D);
        if (layer !== "front" && impl.drawBack) {
          p.layer = "back";
          impl.drawBack(p, tt, opts);
        }
        if (layer !== "back") {
          p.layer = "front";
          impl.draw(p, tt, opts);
        }
      },
      /** Let it end: loops fade out, one-shots cut short. */
      stop() {
        if (stopAt === Infinity) stopAt = t;
      },
      done() {
        return t - stopAt >= FADE || !meta3.loop && t >= D;
      }
    };
  }

  // ../../../src/vendor/pixelfx/core/scene.js
  var SKY = hex("#15131d");
  var SKY_TOP = hex("#0d0b14");
  var SKY_LOW = hex("#221d33");
  var FLOOR_EDGE = hex("#4a4263");
  var FLOOR = hex("#2b2639");
  var FLOOR_DARK = hex("#211d2d");
  var MORTAR = hex("#1a1724");

  // ../../../src/vendor/pixelfx/core/rig.js
  var PAL2 = Object.fromEntries(Object.entries(DUMMY_PAL).map(([k, v]) => [k, hex(v) >>> 0]));
  var INK2 = PAL2.k;
  var SEAM = PAL2.J;
  var MARK = PAL2.m;
  var SHELL = [PAL2.A, PAL2.B, PAL2.C, PAL2.D];
  var CORE = [PAL2.E, PAL2.F, PAL2.G, PAL2.G];
  var DEG = Math.PI / 180;
  var add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  var mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var len = (a) => Math.hypot(a[0], a[1], a[2]);
  var unit = (a) => mul(a, 1 / (len(a) || 1e-6));
  var rotY = (t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return [c, 0, s, 0, 1, 0, -s, 0, c];
  };
  var rotZ = (t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  };
  var mm = (A, B2) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B2[c] + A[r * 3 + 1] * B2[3 + c] + A[r * 3 + 2] * B2[6 + c];
    return o;
  };
  var mv = (M2, v) => [M2[0] * v[0] + M2[1] * v[1] + M2[2] * v[2], M2[3] * v[0] + M2[4] * v[1] + M2[5] * v[2], M2[6] * v[0] + M2[7] * v[1] + M2[8] * v[2]];
  var clamp01 = (v) => Math.max(0, Math.min(1, v));
  var M = {
    pelvis: 19.7,
    spine1: 2.8,
    spine2: 4.6,
    shoulderUp: 2.5,
    shoulderOut: 5.9,
    neckUp: 4,
    headUp: 3.1,
    hipDown: 1.1,
    hipOut: 2.8,
    thigh: 8.6,
    shin: 8.3,
    upper: 7.6,
    fore: 7.4,
    turn: 36 * DEG
  };
  var STAND = { lean: 0, crouch: 0, yaw: 0, fx: -3, fy: -15, bx: 5, by: -15, ffx: -2, ffy: -4, fbx: 3, fby: -4 };
  function ik(a, target, L1, L2, pole) {
    let to = sub(target, a), d = len(to);
    const reach = L1 + L2 - 0.02;
    if (d > reach) {
      to = mul(to, reach / d);
      d = reach;
    }
    const u = unit(to), along = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - along * along));
    let v = sub(pole, mul(u, dot(pole, u)));
    v = len(v) < 1e-4 ? unit(cross(u, [0, 0, 1])) : unit(v);
    return { joint: add(a, add(mul(u, along), mul(v, h))), end: add(a, to), u, v };
  }
  function frame(t, R) {
    return { t, R };
  }
  function boneFrame(a, b, pole) {
    const x = unit(sub(b, a));
    let y = sub(pole, mul(x, dot(pole, x)));
    y = len(y) < 1e-4 ? unit(cross(x, [0, 0, 1])) : unit(y);
    const z = cross(x, y);
    return frame(a, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]);
  }
  var weaponOf = (name) => WEAPONS[name];
  function solve(pose) {
    const q = { ...STAND, ...pose }, lean = q.lean, W = q.weapon && weaponOf(q.weapon), OW = q.offWeapon && weaponOf(q.offWeapon);
    const sa = q.sa ?? 0, wl = q.wl ?? 1, axisZ = Math.sqrt(Math.max(0, 1 - wl * wl)) * (q.wz ?? 1);
    const axis = [Math.cos(sa) * wl, -Math.sin(sa) * wl, axisZ], side = [-Math.sin(sa), -Math.cos(sa), 0];
    const two = !!(q.two && W), nearZ = q.fz ?? (two ? 3 : 4.5);
    const fwd = (q.fx - STAND.fx) / 24, farFwd = two ? 0 : (q.bx - STAND.bx) / 22;
    let turn = M.turn + (fwd >= 0 ? -44 * DEG * Math.min(1, fwd) : 28 * DEG * Math.min(1, -fwd * 1.8));
    turn += (farFwd > 0 ? 34 * DEG * Math.min(1, farFwd) : 0) + (q.twist ?? 0) * 4 * DEG;
    if (q.turn !== void 0) turn = q.turn;
    const hipTurn = M.turn + (turn - M.turn) * 0.45, tilt = Math.atan2(lean, 13);
    const Rp = mm(rotZ(-tilt * 0.25), rotY(-hipTurn)), Rc = mm(rotZ(-tilt), rotY(-turn));
    const ankleN = [q.ffx, -q.ffy - 1.8, q.fzz ?? 2.4], ankleF = [q.fbx, -q.fby - 1.8, q.bzz ?? -2.4];
    let pelvis = [lean * 0.2, M.pelvis - q.crouch, 0];
    const hipAt = (s) => add(pelvis, mv(Rp, [0, -M.hipDown, s * M.hipOut]));
    const maxLeg = (M.thigh + M.shin) * 0.995;
    for (const [s, a] of [[1, ankleN], [-1, ankleF]]) {
      const h = hipAt(s), dx = h[0] - a[0], dz = h[2] - a[2], flat = dx * dx + dz * dz;
      if (flat < maxLeg * maxLeg) {
        const top = a[1] + Math.sqrt(maxLeg * maxLeg - flat);
        if (h[1] > top) pelvis = [pelvis[0], pelvis[1] - (h[1] - top), pelvis[2]];
      }
    }
    const waist = add(pelvis, [Math.sin(tilt * 0.45) * M.spine1, Math.cos(tilt * 0.45) * M.spine1, 0]);
    const chest = add(waist, [Math.sin(tilt) * M.spine2, Math.cos(tilt) * M.spine2, 0]);
    const neck = add(chest, mv(Rc, [0, M.neckUp, 0]));
    const headTurn = M.turn * 0.9 + (turn - M.turn) * 0.35, nod = tilt * 0.35 + (q.hy ?? 0) * 7 * DEG, roll = (q.hx ?? 0) * 7 * DEG;
    const Rh = mm(rotZ(-nod - roll), rotY(-headTurn));
    const head = add(neck, mv(Rh, [0.15, M.headUp, 0]));
    const pick = (s, target) => {
      const base = add(chest, mv(Rc, [0, M.shoulderUp, s * M.shoulderOut])), to = sub(target, base), d = len(to);
      return add(base, mul(unit(to), Math.min(1.8, Math.max(0, d - 11) * 0.35)));
    };
    const nearT = [q.fx, -q.fy, nearZ];
    const farT = two ? [q.fx + axis[0] * W.two, -q.fy + axis[1] * W.two, nearZ + axis[2] * W.two] : [q.bx, -q.by, q.bz ?? (q.armsFront ? 5.5 : -4.5)];
    const sN = pick(1, nearT), sF = pick(-1, farT);
    const pole = (s, T, shoulder, hold) => {
      const up = clamp01((T[1] - shoulder[1] + 2) / 10);
      const base = [-0.55 + up * 1.1, -1 + up * 0.9, s * (0.45 + up * 0.5)];
      if (!hold) return base;
      const u = unit(sub(T, shoulder));
      let best = base, score = Infinity;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, x = unit(cross(u, [0.3, 1, 0.2])), y = cross(u, x), v = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
        const A = ik(shoulder, T, M.upper, M.fore, v), f = unit(sub(A.end, A.joint));
        const cost = Math.abs(dot(f, hold)) * 0.7 + (1 - dot(unit(base), v)) * 0.55;
        if (cost < score) {
          score = cost;
          best = v;
        }
      }
      return best;
    };
    const holdN = W ? W.across ? side : axis : null, holdF = two ? W.across ? side : axis : OW ? [Math.cos(q.sb ?? Math.PI), -Math.sin(q.sb ?? Math.PI), 0] : null;
    const armN = ik(sN, nearT, M.upper, M.fore, pole(1, nearT, sN, holdN)), armF = ik(sF, farT, M.upper, M.fore, pole(-1, farT, sF, holdF));
    const kneePole = (s) => mv(Rp, [1, 0, s * 0.35]);
    const hipN = hipAt(1), hipF = hipAt(-1);
    const legN = ik(hipN, ankleN, M.thigh, M.shin, kneePole(1)), legF = ik(hipF, ankleF, M.thigh, M.shin, kneePole(-1));
    const footDir = (s) => {
      const t = hipTurn * 0.6 + s * 8 * DEG;
      return [Math.cos(t), 0, Math.sin(t)];
    };
    const B2 = {
      pelvis: frame(pelvis, Rp),
      waist: frame(waist, mm(rotZ(-tilt * 0.6), rotY(-(turn + hipTurn) / 2))),
      chest: frame(chest, Rc),
      head: frame(head, Rh),
      neck: frame(neck, Rh),
      upperN: boneFrame(sN, armN.joint, armN.v),
      foreN: boneFrame(armN.joint, armN.end, armN.v),
      upperF: boneFrame(sF, armF.joint, armF.v),
      foreF: boneFrame(armF.joint, armF.end, armF.v),
      thighN: boneFrame(hipN, legN.joint, legN.v),
      shinN: boneFrame(legN.joint, legN.end, legN.v),
      thighF: boneFrame(hipF, legF.joint, legF.v),
      shinF: boneFrame(legF.joint, legF.end, legF.v)
    };
    B2.footN = frame(legN.end, mm(rotY(-Math.atan2(footDir(1)[2], footDir(1)[0])), rotZ(q.toeF ? -55 * DEG : 0)));
    B2.footF = frame(legF.end, mm(rotY(-Math.atan2(footDir(-1)[2], footDir(-1)[0])), rotZ(q.toeB ? -55 * DEG : 0)));
    return { B: B2, W, OW, q, axis, side, armN, armF, legN, legF, sN, sF, hipN, hipF, turn };
  }
  var BW = 300;
  var BH = 240;
  var OX = 150;
  var OY = 180;
  var Zb = new Float32Array(BW * BH);
  var Tone = new Float32Array(BW * BH);
  var Part = new Int8Array(BW * BH);
  var Mat = new Int8Array(BW * BH);
  var Fr = new Int8Array(BW * BH);
  var LX = new Float32Array(BW * BH);
  var LY = new Float32Array(BW * BH);
  var Col = new Uint32Array(BW * BH);
  var touched = [];
  var LIGHT = unit([-0.55, 0.72, 0.5]);
  var curFrameIndex = 0;
  var onlyPart = 0;
  function plot(i, z, tone, part, mat, wx, wy, color) {
    if (onlyPart && part !== onlyPart) return;
    if (Part[i] === 0) touched.push(i);
    else if (z <= Zb[i]) return;
    Zb[i] = z;
    Tone[i] = tone;
    Part[i] = part;
    Mat[i] = mat;
    Fr[i] = curFrameIndex;
    LX[i] = wx;
    LY[i] = wy;
    Col[i] = color;
  }
  var PART = { pelvis: 1, waist: 2, chest: 3, neck: 4, head: 5, face: 6, upperN: 7, elbowN: 8, foreN: 9, handN: 10, upperF: 11, elbowF: 12, foreF: 13, handF: 14, thighN: 15, kneeN: 16, shinN: 17, footN: 18, thighF: 19, kneeF: 20, shinF: 21, footF: 22, weapon: 23, offWeapon: 24 };
  var STEEL = Object.fromEntries(Object.entries({ hi: "#ffffff", a: "#e8edf6", b: "#a4afc6", d: "#68748f", gold: "#ffd84a", goldD: "#b8862a", grip: "#7a3a2a", gripD: "#4a2018", wood: "#8a5a32", woodD: "#5a3820", dark: "#3a3448", darkD: "#262033", olive: "#58663f", oliveA: "#7d8c58", oliveD: "#3a4529" }).map(([k, v]) => [k, hex(v) >>> 0]));
  function blade(T, from, length, w) {
    for (let i = from; i <= from + length + 0.01; i += 0.4) {
      const r = i - from, wd = r > length - 5 ? Math.max(0, (length - r) / 5 * w) : w;
      for (let k = -wd; k <= wd + 0.01; k += 0.4) T(i, k, k < -w * 0.4 ? STEEL.hi : k > w * 0.4 ? STEEL.d : STEEL.a);
    }
  }
  var haft = (T, from, to, a, d, r = 0.8) => {
    for (let i = from; i <= to; i += 0.4) for (let k = -r; k <= r + 0.01; k += 0.4) T(i, k, k > 0.1 ? d : a);
  };
  var WEAPONS = {
    // the fist is at i = 0; `two` is where the other hand goes; `across`: the handle lies across the weapon's length
    sword: { two: -4.4, draw(T, q) {
      const end = q.two ? -6.5 : -2.6;
      haft(T, end, 2.2, STEEL.grip, STEEL.gripD);
      for (let k = -1.4; k <= 1.4; k += 0.4) T(end - 0.4, k, STEEL.gold);
      for (let k = -4.6; k <= 4.6; k += 0.4) T(2.6, k, Math.abs(k) > 3.8 ? STEEL.goldD : STEEL.gold), T(3, k, STEEL.goldD);
      blade(T, 3.2, 25, 2.2);
    } },
    greatsword: { two: -4.8, draw(T) {
      haft(T, -7.2, 2.2, STEEL.grip, STEEL.gripD);
      for (let k = -1.8; k <= 1.8; k += 0.4) T(-7.6, k, STEEL.gold);
      for (let k = -6.6; k <= 6.6; k += 0.4) T(2.6, k, Math.abs(k) > 5.6 ? STEEL.goldD : STEEL.gold), T(3, k, STEEL.goldD);
      blade(T, 3.2, 31, 3);
      for (let i = 4; i <= 28; i += 0.4) T(i, 0, STEEL.b);
    } },
    dagger: { draw(T) {
      haft(T, -2.4, 1.8, STEEL.grip, STEEL.gripD);
      for (let k = -2.6; k <= 2.6; k += 0.4) T(2.2, k, STEEL.goldD);
      blade(T, 2.6, 10, 1.3);
    } },
    spear: { two: -12, draw(T) {
      haft(T, -18, 36, STEEL.wood, STEEL.woodD, 0.5);
      blade(T, 36, 11, 2);
      for (let k = -2.4; k <= 2.4; k += 0.4) T(36, k, STEEL.goldD);
    } },
    hammer: { two: -7, draw(T) {
      for (const lift of [-0.8, 0, 0.8]) for (let i = -10; i <= 18; i += 0.4) for (let k = -0.8; k <= 0.81; k += 0.4) T(i, k, k > 0.1 ? STEEL.woodD : STEEL.wood, lift);
      for (let i = 18; i <= 28; i += 0.4) for (let k = -9; k <= 9; k += 0.4) {
        const face = Math.abs(k) > 7.4 ? k < 0 ? STEEL.a : STEEL.d : i < 20 ? STEEL.hi : i > 26.4 ? STEEL.d : Math.abs(k) < 2 ? STEEL.gold : STEEL.b;
        T(i, k, face, 4.5);
        T(i, k, face, -4.5);
        if (i < 18.4 || i > 27.6 || Math.abs(k) > 8.6) for (let l = -4; l <= 4; l += 0.4) T(i, k, k < 0 ? STEEL.a : i > 27.6 ? STEEL.d : STEEL.b, l);
      }
    } },
    scythe: { two: -11, draw(T) {
      haft(T, -16, 31, STEEL.dark, STEEL.darkD, 0.5);
      for (let j = 0; j <= 28; j += 0.4) {
        const u = j / 28, w = 3.2 * (1 - u) + 0.3, b = 31.5 - u * u * 12;
        for (let k = -w; k <= w; k += 0.4) T(b + k, j + 0.8, k > w * 0.3 ? STEEL.hi : k < -w * 0.4 ? STEEL.d : STEEL.b);
      }
    } },
    claw: { draw(T) {
      for (const q0 of [-2.4, 0, 2.4])
        for (let i = 2; i <= 9.5; i += 0.4) {
          const u = (i - 2) / 7.5, k = q0 + u * u * 1.8;
          T(i, k, u > 0.55 ? STEEL.hi : STEEL.a);
          if (u < 0.6) T(i, k + 0.8, STEEL.d);
        }
    } },
    bow: { across: true, draw(T, q, off) {
      for (let u = -1; u <= 1.001; u += 0.025) {
        const k = u * 17, i = 6 * (1 - u * u) - 1;
        T(i, k, Math.abs(u) > 0.85 ? STEEL.goldD : STEEL.wood);
        T(i + 0.8, k, STEEL.woodD);
      }
      const tipA = T.at(-1, -17), tipB = T.at(-1, 17), mid = q.pull ? off : T.at(-1, 0);
      const line = (A, B2, c) => {
        const n = Math.max(2, Math.ceil(len(sub(B2, A)) / 0.4)), Z = STEEL.a;
        for (let k = 0; k <= n; k++) {
          const P2 = add(A, mul(sub(B2, A), k / n)), wx = Math.round(P2[0]), wy = Math.round(P2[1]), idx = (OY - wy) * BW + (OX + wx);
          curFrameIndex = -1;
          plot(idx, P2[2] + 0.05, 2, PART.weapon, 2, wx, wy, c ?? Z);
        }
      };
      line(tipA, mid);
      line(tipB, mid);
      if (q.nocked) {
        const nock = mid, tip = T.at(13, 0);
        line(nock, tip, STEEL.wood);
        for (let i = 9; i <= 13; i += 0.4) for (let k = -(13 - i) * 0.45; k <= (13 - i) * 0.45; k += 0.4) T(i, k, STEEL.hi);
      }
    } },
    pistol: { across: true, draw(T) {
      for (let i = -1; i <= 9.5; i += 0.4) for (let k = -4.2; k <= -2.4; k += 0.4) T(i, k, k < -3.6 ? STEEL.a : k > -2.9 ? STEEL.d : STEEL.b);
      for (let i = -1.2; i <= 1.2; i += 0.4) for (let k = -2.4; k <= 2.4; k += 0.4) T(i, k, STEEL.gripD);
      T(9, -4.6, STEEL.hi);
    } },
    launcher: { two: -9, draw(T) {
      for (let i = -14; i <= 22; i += 0.4) for (let k = -6; k <= -1; k += 0.4) T(i, k, k < -4.8 ? STEEL.oliveA : k > -2.2 ? STEEL.oliveD : Math.abs(i - 3) < 1.4 ? STEEL.gold : STEEL.olive);
      for (let k = -6.8; k <= -0.2; k += 0.4) T(22.4, k, STEEL.b), T(-14.4, k, STEEL.d);
    } },
    handle: { draw(T) {
      haft(T, -2.6, 6, STEEL.grip, STEEL.gripD);
      for (let k = -1.6; k <= 1.6; k += 0.4) T(-3, k, STEEL.gold), T(6.4, k, STEEL.gold);
    } }
  };
  var REST_FRAMES = null;
  REST_FRAMES = solve({}).B;

  // ../../../src/vendor/pixelfx/core/act.js
  var TW = 38;
  var TH = 52;
  var TP = Object.fromEntries(Object.entries({ ink: "#0b0a1a", wood: "#724c2e", woodL: "#a0703a", woodD: "#4e331f", straw: "#d2aa55", strawL: "#f0d98a", burlapD: "#86643a", burlap: "#b38b57", burlapL: "#c9a26c", red: "#9a2f3c", redL: "#c4434f", white: "#ffffff" }).map(([k, v]) => [k, hex(v)]));
  var DUST = ["#efe7dc", "#c9bfb8", "#8f8693", "#5a5468"].map(hex);
  var DUMMY = new Uint32Array(TW * TH);
  (function buildDummy() {
    const px = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < TW && y < TH) DUMMY[y * TW + x] = c;
    };
    const R = (x, y, w, h, c) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    };
    R(15, 38, 8, 14, TP.ink);
    R(16, 34, 6, 18, TP.wood);
    R(16, 34, 2, 18, TP.woodL);
    R(20, 34, 2, 18, TP.woodD);
    R(1, 18, 36, 1, TP.ink);
    R(1, 23, 36, 1, TP.ink);
    R(1, 19, 36, 4, TP.wood);
    R(1, 19, 36, 1, TP.woodL);
    R(1, 22, 36, 1, TP.woodD);
    for (const [bx, s] of [[0, -1], [33, 1]]) {
      R(bx, 17, 5, 8, TP.straw);
      for (const [dx, dy, c] of [[2, 16, TP.straw], [3, 15, TP.strawL], [1, 17, TP.strawL], [2, 25, TP.straw], [1, 26, TP.strawL], [3, 25, TP.burlapD], [2, 19, TP.strawL], [3, 21, TP.strawL], [1, 22, TP.burlapD], [2, 23, TP.strawL]]) px(bx + dx, dy, c);
      px(s < 0 ? bx - 1 : bx + 5, 19, TP.straw);
      px(s < 0 ? bx - 1 : bx + 5, 22, TP.strawL);
    }
    const sack = (x, y, w, h) => {
      R(x + 1, y, w - 2, 1, TP.ink);
      R(x + 1, y + h - 1, w - 2, 1, TP.ink);
      R(x, y + 1, 1, h - 2, TP.ink);
      R(x + w - 1, y + 1, 1, h - 2, TP.ink);
      R(x + 1, y + 1, w - 2, h - 2, TP.burlap);
      R(x + w - 4, y + 1, 3, h - 2, TP.burlapD);
      R(x + 1, y + h - 3, w - 2, 2, TP.burlapD);
      R(x + 1, y + 1, 1, h - 4, TP.burlapL);
      R(x + 1, y + 1, w - 6, 1, TP.burlapL);
      for (let j = y + 2; j < y + h - 2; j += 3) for (let i = x + 3 + j % 2; i < x + w - 4; i += 4) px(i, j, TP.burlapD);
    };
    sack(9, 17, 20, 24);
    for (let y = 19; y < 36; y++) for (let x = 11; x < 27; x++) {
      const d = Math.hypot(x - 18.5, y - 27);
      if (d > 4 && d < 5.4 || d < 1.9) px(x, y, x + y < 45 ? TP.redL : TP.red);
    }
    for (let x = 10; x < 28; x++) {
      px(x, 36, x & 1 ? TP.woodL : TP.straw);
      px(x, 37, x & 1 ? TP.woodD : TP.wood);
    }
    for (const [x, y, c] of [[11, 41, TP.straw], [12, 42, TP.strawL], [14, 41, TP.strawL], [15, 42, TP.straw], [23, 41, TP.straw], [24, 42, TP.strawL], [26, 41, TP.straw], [13, 43, TP.straw], [25, 43, TP.straw]]) px(x, y, c);
    sack(10, 1, 18, 16);
    for (const ex of [14, 23]) for (let d = -2; d <= 2; d++) {
      px(ex + d, 7 + d, TP.ink);
      px(ex - d, 7 + d, TP.ink);
    }
    for (let x = 14; x < 24; x++) px(x, 12, x & 1 ? TP.ink : TP.burlapD);
    for (const x of [15, 18, 21]) {
      px(x, 11, TP.ink);
      px(x, 13, TP.ink);
    }
    for (let x = 12; x < 26; x++) {
      px(x, 16, x & 1 ? TP.woodL : TP.straw);
      px(x, 17, x & 1 ? TP.wood : TP.woodD);
    }
    for (const [x, y, c] of [[13, 0, TP.straw], [15, 0, TP.strawL], [18, 0, TP.straw], [21, 0, TP.strawL], [24, 0, TP.straw], [9, 4, TP.straw], [28, 6, TP.straw], [8, 7, TP.strawL], [29, 3, TP.strawL]]) px(x, y, c);
  })();
  var SKINS = { flash: [TP.white, 1], char: [hex("#1a0c0e"), 0.72], ice: [hex("#a8e8ff"), 0.72], shadow: [hex("#3a1a70"), 0.5], holy: [hex("#fff4c0"), 0.5], red: [hex("#ff2040"), 0.45], shock: [hex("#8fd6ff"), 0.6], poison: [hex("#58c43a"), 0.5] };
  var STRAW = [TP.strawL, TP.straw, TP.straw, TP.burlapD, TP.burlapD];
  var REST_MASK = new Uint8Array(24 * 38);
  var REST_PX = new Uint32Array(24 * 38);
  HERO2.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch !== ".") {
      REST_MASK[r * 24 + c] = 1;
      REST_PX[r * 24 + c] = hex(DUMMY_PAL[ch]);
    }
  }));
  var NEAREST = new Int16Array(24 * 38).fill(-1);
  for (let r = 0; r < 38; r++)
    for (let c = 0; c < 24; c++) {
      let best = -1, bd = 1e9;
      for (let y = Math.max(0, r - 7); y < Math.min(38, r + 8); y++)
        for (let x = Math.max(0, c - 7); x < Math.min(24, c + 8); x++) {
          const d = (x - c) * (x - c) + (y - r) * (y - r);
          if (REST_MASK[y * 24 + x] && d < bd) {
            bd = d;
            best = y * 24 + x;
          }
        }
      NEAREST[r * 24 + c] = best;
    }

  // ../../../src/vendor/pixelfx/fx/water/pond-depth.js
  var pond_depth_exports = {};
  __export(pond_depth_exports, {
    create: () => create,
    meta: () => meta,
    shoreDistance: () => shoreDistance
  });
  var meta = {
    name: "Pond depth",
    desc: "Water with depth, from above: stones and weed on the bed, caustic light, fish rising and sinking over their own shadows, lily pads, bubbles and a leaping fish.",
    tags: ["water", "fish", "pond", "ambient", "game"],
    size: [200, 128],
    origin: [0, 0],
    duration: 8,
    loop: true,
    fps: 12,
    bg: "dark",
    options: {
      mask: null,
      // Uint8Array w*h, 1 = water to draw on; none = a demo pond
      dist: null,
      // Uint8Array w*h, pixels to the shore
      w: 200,
      h: 128,
      fish: 6,
      school: 6,
      lily: 5,
      weed: 12,
      stones: 16,
      flowers: true,
      jumps: true,
      threats: null,
      // [{ x, y }] in frame pixels that the fish flee from
      seed: 9
    }
  };
  var SPECIES = [
    { body: "#f28a34", patch: "#fff2dc", fin: "#ffc27a" },
    // koi cam
    { body: "#f3efe6", patch: "#d9442c", fin: "#ffffff" },
    // koi trắng đỏ
    { body: "#f4c53c", patch: "#e07c18", fin: "#ffe48a" },
    // cá vàng
    { body: "#5f7f58", patch: "#3a5846", fin: "#90ae74" },
    // chép
    { body: "#33506a", patch: "#1d3248", fin: "#52748c" }
    // trê sẫm
  ];
  var MINNOW = { body: "#cfe6e8", patch: "#8fb8c4", fin: "#eafcff" };
  var DEEP = hex("#1f6488");
  var SHADOW = hex("#07223c");
  var EYE = hex("#101820");
  var CAUSTIC = hex("#d4f8ff");
  var STONE_LO = hex("#17384c");
  var STONE = hex("#3f6a70");
  var STONE_HI = hex("#8fb4a4");
  var WEED = hex("#1d5c40");
  var WEED_HI = hex("#5ca862");
  var PAD_LO = hex("#1f5a34");
  var PAD = hex("#3f9244");
  var PAD_HI = hex("#8ccc58");
  var PETAL = hex("#ffd4e6");
  var PETAL_LO = hex("#f08ab4");
  var POLLEN = hex("#ffd84a");
  var FOAM = hex("#eafcff");
  var TILE = 48;
  var FRAMES = 12;
  var caustics = null;
  function causticTiles() {
    if (caustics) return caustics;
    caustics = [];
    for (let f = 0; f < FRAMES; f++) {
      const m = new Uint8Array(TILE * TILE), ph = f / FRAMES * TAU;
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
        const u = x / TILE * TAU, v = y / TILE * TAU;
        const a = Math.sin(2 * u + 1.3 * Math.sin(v + ph)) + Math.sin(2 * v + 1.3 * Math.sin(u - ph));
        const b = Math.sin(u + v + ph) * 0.35;
        m[y * TILE + x] = Math.abs(a + b) < 0.16 ? 1 : 0;
      }
      caustics.push(m);
    }
    return caustics;
  }
  function demoPond(w, h) {
    const mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const q = Math.hypot((x - w / 2) / (w / 2 - 6), (y - h / 2) / (h / 2 - 6)) + Math.sin(Math.atan2(y - h / 2, x - w / 2) * 5) * 0.04;
      mask[y * w + x] = q < 1 ? 1 : 0;
    }
    return mask;
  }
  function shoreDistance(mask, w, h) {
    const d = new Uint8Array(w * h);
    for (let i = 0; i < d.length; i++) d[i] = mask[i] ? 255 : 0;
    const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x]) d[y * w + x] = Math.min(d[y * w + x], at(x - 1, y) + 1, at(x, y - 1) + 1);
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) if (d[y * w + x]) d[y * w + x] = Math.min(d[y * w + x], at(x + 1, y) + 1, at(x, y + 1) + 1);
    return d;
  }
  function create(o) {
    const W = o.w, H = o.h, demo = !o.mask;
    const mask = o.mask ?? demoPond(W, H), dist = o.dist ?? shoreDistance(mask, W, H);
    const R = new Rng(o.seed), tiles = causticTiles();
    const cells = [];
    for (let i = 0; i < mask.length; i++) if (mask[i]) cells.push(i);
    const distAt = (x, y) => {
      x |= 0;
      y |= 0;
      return x < 0 || y < 0 || x >= W || y >= H ? 0 : dist[y * W + x];
    };
    const spot = (min, max = 255) => {
      for (let k = 0; k < 80; k++) {
        const i = cells[R.int(0, cells.length - 1)];
        if (dist[i] >= min && dist[i] <= max) return { x: i % W, y: i / W | 0 };
      }
      return null;
    };
    const wet = (x, y) => x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x];
    const bed = [];
    for (let i = 0; i < o.stones; i++) {
      const s = spot(4, 14);
      if (!s) continue;
      const n = R.int(1, 3);
      for (let k = 0; k < n; k++) {
        const x = s.x + R.int(-4, 4), y = s.y + R.int(-2, 2), big = R.next() < 0.45;
        const px = [[0, 0, STONE_HI], [1, 0, STONE], [0, 1, STONE], [1, 1, STONE_LO], ...big ? [[2, 0, STONE], [2, 1, STONE_LO], [1, -1, STONE_HI], [0, 2, STONE_LO], [1, 2, STONE_LO]] : []];
        for (const [dx, dy, c] of px) bed.push([x + dx, y + dy, c, 0.55]);
      }
    }
    const weeds = [];
    for (let i = 0; i < o.weed; i++) {
      const s = spot(5, 16);
      if (!s) continue;
      for (let k = -1; k <= 1; k++) weeds.push({ x: s.x + k * 2, y: s.y + Math.abs(k), n: R.int(4, 9) - Math.abs(k) * 2, ph: R.range(0, TAU) });
    }
    const makeFish = (sp, len2, speed) => {
      const s = spot(8) ?? spot(2) ?? { x: W / 2, y: H / 2 };
      return {
        x: s.x,
        y: s.y,
        a: R.range(0, TAU),
        turn: 0,
        len: len2,
        speed,
        z: R.range(0.15, 0.7),
        zp: R.range(0, TAU),
        ph: R.range(0, TAU),
        flee: 0,
        jump: -1,
        k: R.range(0, TAU),
        col: { body: hex(sp.body), patch: hex(sp.patch), fin: hex(sp.fin) }
      };
    };
    const fish = [];
    for (let i = 0; i < o.fish; i++) fish.push(makeFish(SPECIES[(i + R.int(0, 1)) % SPECIES.length], R.range(12, 18), R.range(9, 16)));
    const lead = o.school ? makeFish(MINNOW, 7, 17) : null;
    const school = [];
    for (let i = 0; i < o.school; i++) {
      const f = makeFish(MINNOW, R.range(5, 7), 17);
      f.off = { x: R.range(-13, 13), y: R.range(-10, 10) };
      f.x = lead.x + f.off.x;
      f.y = lead.y + f.off.y;
      school.push(f);
    }
    const lilies = [];
    for (let i = 0; i < o.lily * 3 && lilies.length < o.lily; i++) {
      const s = spot(8, 18);
      if (!s || lilies.some((l) => Math.hypot(l.x - s.x, l.y - s.y) < 13)) continue;
      lilies.push({ ...s, r: R.range(3.4, 6), notch: R.range(0, TAU), flower: R.next() < 0.4, ph: R.range(0, TAU) });
    }
    const bubbles = [], rings = [], drops = [];
    let t = 0, nextBubble = 0.4, nextJump = R.range(2, 5);
    const splash = (x, y) => {
      rings.push({ x, y, t: 0, life: 0.9, r: 10 });
      rings.push({ x, y, t: -0.18, life: 0.9, r: 7 });
      for (let i = 0; i < 9; i++) drops.push({ x, y, vx: R.range(-26, 26), vy: R.range(-50, -18), t: 0, life: R.range(0.25, 0.5), y0: y });
    };
    const steer = (f, want, rate, dt) => {
      let d = ((want - f.a + Math.PI) % TAU + TAU) % TAU - Math.PI;
      f.a += clamp(d, -rate * dt, rate * dt);
    };
    const swim = (f, dt, goal) => {
      f.ph += dt * (4 + f.speed * (f.flee > 0 ? 0.9 : 0.28));
      if (f.jump >= 0) {
        f.jump += dt / 0.75;
        f.x += Math.cos(f.a) * 26 * dt;
        f.y += Math.sin(f.a) * 26 * dt;
        if (f.jump >= 1) {
          f.jump = -1;
          f.z = 0.3;
          splash(f.x, f.y);
        }
        return;
      }
      for (const th of o.threats ?? []) {
        if (Math.hypot(f.x - th.x, f.y - th.y) < 52) {
          f.flee = 1.3;
          f.from = th;
        }
      }
      f.flee -= dt;
      f.turn += R.range(-1, 1) * dt * 6;
      f.turn *= 1 - dt * 1.6;
      f.a += f.turn * dt;
      if (f.flee > 0) steer(f, Math.atan2(f.y - f.from.y, f.x - f.from.x), 8, dt);
      else if (goal) steer(f, Math.atan2(goal.y - f.y, goal.x - f.x), 3, dt);
      const look = f.len * 0.5 + 6;
      if (distAt(f.x + Math.cos(f.a) * look, f.y + Math.sin(f.a) * look) < 6) {
        const gx = distAt(f.x + 6, f.y) - distAt(f.x - 6, f.y), gy = distAt(f.x, f.y + 6) - distAt(f.x, f.y - 6);
        steer(f, gx || gy ? Math.atan2(gy, gx) : f.a + Math.PI, 6, dt);
      }
      const v = f.speed * (f.flee > 0 ? 3 : 1);
      const nx = f.x + Math.cos(f.a) * v * dt, ny = f.y + Math.sin(f.a) * v * dt;
      if (distAt(nx, ny) >= 3 || distAt(nx, ny) >= distAt(f.x, f.y)) {
        f.x = nx;
        f.y = ny;
      } else f.a += Math.PI * dt * 5;
      const target = f.flee > 0 ? 0.85 : 0.42 + 0.38 * Math.sin(t * 0.45 + f.zp);
      f.z += (target - f.z) * Math.min(1, dt * 1.4);
    };
    const update = (dt) => {
      t += dt;
      for (const f of fish) swim(f, dt);
      if (lead) {
        swim(lead, dt);
        for (const f of school) {
          const goal = { x: lead.x + f.off.x, y: lead.y + f.off.y };
          f.speed = 12 + Math.min(14, Math.hypot(goal.x - f.x, goal.y - f.y) * 0.8);
          swim(f, dt, goal);
        }
      }
      if ((nextBubble -= dt) <= 0) {
        nextBubble = R.range(0.3, 1.1);
        const s = spot(7);
        if (s) bubbles.push({ ...s, t: 0, life: R.range(1, 1.8) });
      }
      if (o.jumps && (nextJump -= dt) <= 0) {
        nextJump = R.range(4, 10);
        const f = fish.find((c) => c.jump < 0 && c.flee <= 0 && distAt(c.x, c.y) > 12 && distAt(c.x + Math.cos(c.a) * 22, c.y + Math.sin(c.a) * 22) > 8);
        if (f) {
          f.jump = 0;
          splash(f.x, f.y);
          fish.push(fish.splice(fish.indexOf(f), 1)[0]);
        }
      }
      for (const list of [bubbles, rings, drops]) {
        for (let i = list.length - 1; i >= 0; i--) if ((list[i].t += dt) >= list[i].life) list.splice(i, 1);
      }
      for (const d of drops) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 190 * dt;
      }
    };
    const shape = (f, len2, wid) => {
      const cells2 = /* @__PURE__ */ new Map(), ca = Math.cos(f.a), sa = Math.sin(f.a), amp = len2 * 0.13;
      const set = (x, y, c) => cells2.set((Math.round(x) + 512) * 1024 + (Math.round(y) + 512), c);
      const at = (s) => {
        const bend = Math.sin(f.ph - s * 3.4) * amp * s * s, back = (s - 0.45) * len2;
        return [f.x - ca * back - sa * bend, f.y - sa * back + ca * bend];
      };
      const radius = (s) => wid * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(1, s * 0.86 + 0.09)))) * (s > 0.6 ? 1 - (s - 0.6) * 1.7 : 1);
      const [ex, ey] = at(1), [mx, my] = at(0.86), tl = Math.max(2, Math.round(len2 * 0.24));
      const tx = ex - mx, ty = ey - my, tn = Math.hypot(tx, ty) || 1, ux = tx / tn, uy = ty / tn;
      for (let k = 0; k <= tl; k++) {
        const spread = k / tl * wid * 1.15;
        for (let j = -spread; j <= spread; j += 0.7) if (Math.abs(j) >= spread * 0.3 || k < tl * 0.5) set(ex + ux * k - uy * j, ey + uy * k + ux * j, 2);
      }
      const [fx, fy] = at(0.34), rf = radius(0.34);
      for (const side of [-1, 1]) for (let k = 0; k < Math.max(2, len2 * 0.18); k++) set(fx - ca * k * 0.8 - sa * side * (rf + k * 0.7), fy - sa * k * 0.8 + ca * side * (rf + k * 0.7), 2);
      for (let s = 0; s <= 1.0001; s += 0.6 / len2) {
        const [cx, cy] = at(s), r = radius(s);
        for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy > r * r + 0.25) continue;
          const side = (dx + dy) / 1.41;
          let c = side < -r * 0.35 ? 3 : side > r * 0.4 ? 4 : 0;
          if (len2 >= 9 && Math.sin(s * 10 + f.k) + Math.sin(s * 4.3 + f.k * 2) > 0.55 && s > 0.12 && s < 0.85) c = c === 4 ? 6 : 1;
          set(x, y, c);
        }
      }
      if (len2 >= 11) {
        const [hx, hy] = at(0.11), r = radius(0.11);
        for (const side of [-1, 1]) set(hx - sa * side * (r - 0.4), hy + ca * side * (r - 0.4), 5);
      }
      return cells2;
    };
    const unkey = (k) => [(k / 1024 | 0) - 512, k % 1024 - 512];
    const sizeOf = (f) => {
      const len2 = f.len * (1.08 - f.z * 0.28);
      return [len2, len2 * (f.len < 9 ? 0.17 : 0.2)];
    };
    const drawFish = (p, f, alpha, fog, lift = 0) => {
      const [len2, wid] = sizeOf(f), C = f.col;
      const tone = [C.body, C.patch, C.fin, mix(C.body, FOAM, 0.35), mix(C.body, SHADOW, 0.3), EYE, mix(C.patch, SHADOW, 0.25)].map((c) => mix(c, DEEP, fog));
      for (const [k, code] of shape(f, len2, wid)) {
        const [x, y] = unkey(k);
        if (lift || wet(x, y)) p.blendPx(x, y - lift, tone[code], code === 2 ? alpha * 0.8 : alpha);
      }
    };
    const ink = (p, x, y, c, a) => {
      x = Math.round(x);
      y = Math.round(y);
      if (wet(x, y)) p.blendPx(x, y, c, a);
    };
    const draw2 = (p) => {
      if (demo) {
        for (let i = 0; i < W * H; i++) {
          const d = dist[i];
          const c = !d ? hex("#6fae54") : d <= 2 ? hex("#9adcf0") : d <= 6 ? hex("#42acc8") : d <= 15 ? hex("#2f93b8") : hex("#226e92");
          p.put(i % W, i / W | 0, c);
        }
      }
      for (const [x, y, c, a] of bed) ink(p, x, y, c, a);
      for (const w of weeds) {
        for (let j = 0; j < w.n; j++) {
          const x = w.x + Math.sin(t * 1.4 + w.ph + j * 0.45) * (j / w.n) * 2.6;
          ink(p, x, w.y - j, j > w.n - 3 ? WEED_HI : WEED, 0.72);
          if (j % 3 === 1) ink(p, x + (j % 2 ? 1 : -1), w.y - j, WEED, 0.55);
        }
      }
      const tile = tiles[Math.floor(t * 7) % FRAMES];
      for (const i of cells) {
        const d = dist[i];
        if (d < 3) continue;
        const x = i % W, y = i / W | 0;
        if (tile[y % TILE * TILE + x % TILE]) p.blendPx(x, y, CAUSTIC, d < 10 ? 0.26 : d < 18 ? 0.15 : 0.08);
      }
      const all = [...fish, ...school].filter((f) => f.jump < 0).sort((a, b) => b.z - a.z);
      for (const f of all) {
        const [len2, wid] = sizeOf(f), h = 1 - f.z, ox = 2 + 5 * h, oy = 3 + 8 * h;
        for (const [k] of shape(f, len2, wid)) {
          const [x, y] = unkey(k);
          ink(p, x + ox, y + oy, SHADOW, 0.2 + f.z * 0.16);
        }
      }
      for (const f of all) {
        const k = f.len < 9 ? 0.5 : 1;
        drawFish(p, f, 1 - f.z * 0.3 * k, f.z * 0.48 * k);
      }
      for (const l of lilies) {
        const bob = Math.round(Math.sin(t * 0.9 + l.ph) * 0.8), x = l.x + bob, y = l.y, r = l.r;
        const inPad = (dx, dy) => {
          if (dx * dx / (r * r) + dy * dy / (r * r * 0.5) > 1) return false;
          const d = ((Math.atan2(dy, dx) - l.notch) % TAU + TAU) % TAU;
          return !(d < 0.7 && dx * dx + dy * dy > 1);
        };
        for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) if (inPad(dx, dy)) ink(p, x + dx + 4, y + dy + 7, SHADOW, 0.34);
        for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
          if (!inPad(dx, dy)) continue;
          let c = dx + dy * 1.4 < -r * 0.45 ? PAD_HI : PAD;
          if (!inPad(dx, dy + 1) || !inPad(dx + 1, dy)) c = PAD_LO;
          ink(p, x + dx, y + dy, c, 1);
        }
        if (l.flower && o.flowers) {
          for (const [dx, dy, c] of [[-2, -1, PETAL_LO], [2, -1, PETAL_LO], [-1, -2, PETAL], [1, -2, PETAL], [0, -3, PETAL], [-1, -1, PETAL], [1, -1, PETAL], [0, -1, POLLEN], [0, -2, POLLEN], [-1, 0, PETAL_LO], [0, 0, PETAL], [1, 0, PETAL_LO]]) ink(p, x + dx, y + dy, c, 1);
        }
      }
      for (const b of bubbles) {
        const k = b.t / b.life;
        if (k < 0.8) {
          const x = b.x + Math.sin(b.t * 6) * 0.8, y = b.y - k * 7;
          ink(p, x, y, FOAM, 0.25 + k * 0.7);
          if (k > 0.45) ink(p, x + 1, y + 1, SHADOW, 0.3);
        } else {
          const r = 1 + (k - 0.8) * 14;
          for (let a = 0; a < TAU; a += 0.7) ink(p, b.x + Math.cos(a) * r, b.y - 6 + Math.sin(a) * r * 0.6, FOAM, (1 - k) * 4);
        }
      }
      for (const g of rings) {
        if (g.t < 0) continue;
        const k = g.t / g.life, r = 2 + g.r * k;
        for (let a = 0; a < TAU; a += 1 / r) ink(p, g.x + Math.cos(a) * r, g.y + Math.sin(a) * r * 0.6, FOAM, (1 - k) * 0.85);
      }
      for (const f of fish) {
        if (f.jump < 0) continue;
        const lift = Math.round(Math.sin(f.jump * Math.PI) * 13);
        for (const [k] of shape(f, f.len, f.len * 0.2)) {
          const [x, y] = unkey(k);
          ink(p, x, y, SHADOW, 0.3);
        }
        const z = f.z;
        f.z = 0;
        drawFish(p, f, 1, 0, lift);
        f.z = z;
      }
      for (const d of drops) p.blendPx(Math.round(d.x), Math.round(d.y), FOAM, 1 - d.t / d.life);
    };
    return { update, draw: draw2, fish, school };
  }

  // ../../pixelfx_weather/leaf.js
  var leaf_exports = {};
  __export(leaf_exports, {
    draw: () => draw,
    meta: () => meta2
  });
  var meta2 = {
    name: "Weather leaf",
    desc: "A leaf tumbling over: it tilts, turns edge-on and shows its pale back, with a midrib and a stem. Last frame lies flat on the ground.",
    tags: ["weather", "leaves", "wind", "game"],
    size: [13, 13],
    origin: [6, 6],
    duration: 0.9,
    loop: true,
    fps: 10,
    bg: "dark",
    options: { palette: ["#5a240c", "#a8481a", "#de7a26", "#ffb850", "#ffe29a"], variant: 0, seed: 1 }
  };
  var RAMPS = [null, ["#4a0e18", "#8e2222", "#c83c2a", "#f07044", "#ffb08a"], ["#54400a", "#96741a", "#d4aa24", "#f8d640", "#fff6a6"], ["#10331e", "#24642a", "#46982e", "#7cc43c", "#c4ec78"], ["#1a3a1c", "#3a6e26", "#68a02c", "#a2c83c", "#e2ee80"]];
  function draw(p, t, o) {
    const C = fit(RAMPS[o.variant] || o.palette, 5), n = Math.round(t * meta2.fps), flat = n >= 8, ph = n / 8;
    const ang = flat ? 0.35 + o.variant : Math.sin(ph * TAU) * 0.9 + 0.5, turn = flat ? 1 : Math.cos(ph * TAU);
    const sq = Math.max(0.22, Math.abs(turn)) * (flat ? 0.72 : 1), back = turn < 0, ca = Math.cos(ang), sa = Math.sin(ang);
    const inside = (x, y) => {
      const u = x * ca + y * sa, v = (-x * sa + y * ca) / sq, k = u / 4.6;
      return Math.abs(k) <= 1 && Math.abs(v) <= 2.9 * Math.pow(1 - k * k, 0.7) + 0.15 ? [u, v] : null;
    };
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      const h = inside(x, y);
      if (!h) continue;
      const [u, v] = h;
      let c = v < 0 ? C[3] : C[2];
      if (back) c = v < 0 ? C[4] : C[3];
      if (Math.abs(v) < 0.55 && u < 3) c = back ? C[2] : C[1];
      if (!inside(x, y + 1) || !inside(x + 1, y)) c = C[0];
      else if (!inside(x, y - 1) && v < 0) c = C[4];
      p.px(x, y, c);
    }
    p.px(Math.round(-5.2 * ca), Math.round(-5.2 * sa), C[0]);
  }

  // ../../../src/maps/terrain.js
  var hex2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  var mix2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  var shade = (c, t) => t < 0 ? mix2(c, [0, 0, 0], -t) : mix2(c, [255, 255, 255], t);
  var BAYER2 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function noiseField(w, h, cell, seed) {
    const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = new Float32Array(gw * gh);
    let s = seed;
    for (let i = 0; i < g.length; i++) {
      s = s * 16807 % 2147483647;
      g[i] = s / 2147483647;
    }
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const fy = y / cell, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < w; x++) {
        const fx = x / cell, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx);
        const a = g[y0 * gw + x0], b = g[y0 * gw + x0 + 1], c = g[(y0 + 1) * gw + x0], d = g[(y0 + 1) * gw + x0 + 1];
        out[y * w + x] = a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
      }
    }
    return out;
  }
  function chamfer(mask, w, h, inside) {
    const d = new Uint8Array(w * h), BIG2 = 255;
    for (let i = 0; i < d.length; i++) d[i] = (mask[i] ? 1 : 0) === inside ? BIG2 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (d[i] === 0) continue;
      let v = d[i];
      if (x > 0 && d[i - 1] + 1 < v) v = d[i - 1] + 1;
      if (y > 0 && d[i - w] + 1 < v) v = d[i - w] + 1;
      d[i] = v;
    }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (d[i] === 0) continue;
      let v = d[i];
      if (x < w - 1 && d[i + 1] + 1 < v) v = d[i + 1] + 1;
      if (y < h - 1 && d[i + w] + 1 < v) v = d[i + w] + 1;
      d[i] = v;
    }
    return d;
  }
  var WATER_PAL = [[0, 153, 219], [9, 159, 224], [17, 163, 227], [35, 170, 229]];
  var WATER_TILE_B64 = "VUAAAAAAAABVAAAAAAAAAAAABVVVQAAAAAAAAFUAAAAAAAAAAAAFVVVAAAAAAAAAVQAAAAAAAAAAAAVVVVAAAAAAAABVQAAAAAAAAAAAFVVVVAAAAAAAAVVAAAAAAAAAAAAVVVVVAAAAAAAFVVUAAAAAAAAAAFWqqVVQAAAAAFVAVVUAAAAAAAAFVqpVVVQAAAAFVAAVVUAAAAAAABVVVVVVVVVVVVVQAABVVAAAAAABVVVVAABVVVVVVVAAAFWVQAAAAFVVQAAAAAABVVa+VAAVVaVVVVVVVVQAAAAAAAAVVapVVVVVZVVVVVVVUAAAAAAAABVVVVVVVVVVQAAAAVVQAAAAAAAAVVVVVVAVVVVAAAAABVAAAAAAAAFVVVVVQAAAFVAAAAABVAAAAAAABVVUAFVAAAABVUAAAAFVUAAAAAFVVQAABVAAAAAVVAAAFVVVVVVVVVVAAAAAVAAAAAFVQABVVVVVVVVVVUAAAABUAAAAAVVAAFVVVVVVVVVVQAAAAFQAAAABVUAAVVVVVVVVWlUAAAAAFUAAAABaVVVVAAAVVVVaVQAAAAAVQAAAAFpVVVUAABVVVVpVAAAAABVAAAAAWlVVVQAAFQBWqVQAAAAABVUAAAAalVVAAAAAABWlQAAAAAABVQAAABaVVAAAAAAABVUAAAAAAABVVAAABVUAAAAAAAABVAAAAAAAAFVUAAAFQAAAAAAAAAFUAAAAAAAAFVUAAAUAAAAAAAAAAFQAAAAAAAAAVUAABQAAAAAAAAAAFAAAAAAAAABVUAAEAAAAAAAAAAAUAAAAAAAAAFVVABUAAAAAAAAAABUAAAAAAAAAVVVVVQAAAAAAAAAAVUAAAAAAAABVVVVVQAAAAAAAAABVVAAAAAAAFVVqlVVAAAAAAAAAAVVVQAAAAABVVVqVVVUAAAAAAAAFWlVVVAAAAVVVVlUAVVUAAAAAAFValVVVVAAFVQAVVAAVVVAAAABVVVlVVVVVVVUAAAVQAABVVQAAFVVVWVVVVVVVVQAABVAAAFVVAAAVVVVZVVVVVVVVAAAFUAAAVVUAABVVVVVVVVVVVVQAAAVUABVVVVVVVVVVVVVVVVVVVAAABVQAFVVVVVVVVVVVVVVVVVVUAAAFVAAVVVVVVVVVVVVVVVVValQAAFVVVVVVpVVVVVVVUAAAVVVqlVVVVVVVVVVlQAFVVVUAAAAAFVaVVVUAAAAVVVVAAABVUAAAAAABVVVVAAAAAAAAVUAAAFVAAAAAAAAVVQAAAAAAAAABUAAVVUAAAAAAAAVUAAAAAAAAAABUAVVVAAAAAAAABVAAAAAAAAAAAAVVVVUAAAAAAAAFQAAAAAAAAAAAAVWqVUAAAAAAAAUAAAAAAAAAAAABaqpVUAAAAAAAFQAAAAAAAAAAAABaqqlVAAAAAAFVQAAAAAAAAAAAAFqqVVVVAAABVVVAAAAAAAAAAAABVVVVVpVVVVVVVVAAAAAAAAAAAAFVVVVVqqVVVVVVVAAAAAAAAAAABVAAABVqlVUAAAFVQAAAAAAAAAAVAAAAFWqVVQAAAVVAAAAAAAAAABUAAAAVapVVAAABVUAAAAAAAAAAFQAAAAFqlAAAAAAFVVVAAAAAAAFQAAAAAWqUAAAAAAVVVUAAAAAAAVAAAAABapQAAAAABVVVQAAAAAABUAAAAABaUAAAAAAAFVVVUAAAAFVQAAAAAFpUAAAAAAAAAVVVVVVVVUAAAAAAWVUAAAAAAAAAAVVVVVVpQAAAAAFVVVVUAAAAAAABVVVVqqlAAAAABVVVVVVUAAAAAAVVVaqqqlAAAABVVQAAABVUAAABVVVVVVVaVAAAVVVAAAAAABVVVVVVVVVVVVVVQABVVAAAAAAAAVVqqVVUAAAAFVVVVapQAAAAAAAAWqqpVAAAAAAABVVVqlAAAAAAAAAWqlVQAAAAAAABWqqpQAAAAAAAABaVVQAAAAAAAAAWqlVAAAAAAAAAFVVUAAAAAAAAABWqVUAAAAAAAAAVVQAAAAAAAAAAFapVQAAAAAAAABVAAAAAAAAAAAAFqlVAAAAAAAAAVQAAAAAAAAAAAAVqVUAAAAAAAABVAAAAAAAAAAAABWpVQAAAAAAAAFUAAAAAAAAAAAAFag==";
  var WATER_TILE_W = 80;
  var WATER_TILE_H = 80;
  var WATER_TILE = (() => {
    const bin = atob(WATER_TILE_B64);
    const out = new Uint8Array(WATER_TILE_W * WATER_TILE_H);
    for (let i = 0; i < bin.length; i++) {
      const b = bin.charCodeAt(i);
      const o = i * 4;
      out[o] = b >> 6 & 3;
      out[o + 1] = b >> 4 & 3;
      out[o + 2] = b >> 2 & 3;
      out[o + 3] = b & 3;
    }
    return out;
  })();
  var GRASS_TILE_W = 64;
  var GRASS_TILE_H = 40;
  var GRASS_TILE_B64 = "AAYAABgWEEMADwACHJcSAwAZAAc2MwADADiED4IAGAPAIEAdgAA8AsIACFBBAGYA9wAM4DIAhgQ3ANz4IAAgBg8R5TAQBOAOC3HgEQAJ+A/IeqAHABs4GdDmEg6IOgEQwcAEDJh8AcBgAEAEOGwD4GQA4AAqJENADgHwAAaAIwY+A8IABcAADi+CBQELoCALYwAPAcmAFAgAARwBwACyABwGAiiAADIAPgICPCgAgABzAC88OCHAYyAEHTA8Y0BjAAAYYGTyIMYBiZAAAPABEBHCwAEByYEQEeYGAwUDwAA5tAwHTALCBjmCEA/GBiIMNQEByAAABw5AAAPAAAQNFgCJA2AQRggCAIeGEhjvAACCB8YHPO2AAYgCQA8U4MwD3CAASYEIHAI+cADAgRgWAH5xgKAALLYYZHOAIAAAgFs=";
  var GRASS_TILE = (() => {
    const bin = atob(GRASS_TILE_B64);
    const out = new Uint8Array(GRASS_TILE_W * GRASS_TILE_H);
    for (let i = 0; i < bin.length; i++) {
      const b = bin.charCodeAt(i);
      const o = i * 8;
      for (let k = 0; k < 8; k++) out[o + k] = b >> 7 - k & 1;
    }
    return out;
  })();
  var SEASON_PAL = {
    spring: { base: "#84bd68", d: "#75ad5a", hi: "#9cd47f", speck: ["#f7c2d2", "#ffe88c", "#f5fff0"], pond: "#5ba8cc", pondR: "#79c2e0", pondE: "#3a7591", pondH: "#b8ecff", path: "#d4b282", pathD: "#b99464", pathH: "#e6c89c", pathE: "#7a593a", farmTrim: "#6ea352" },
    summer: { base: "#6eb352", d: "#5ea042", hi: "#86c968", speck: ["#f5ffe8", "#bfe88b", "#ffe97a"], pond: "#4595c4", pondR: "#68b4de", pondE: "#2b668a", pondH: "#aee2ff", path: "#d9b784", pathD: "#bf9966", pathH: "#edd0a2", pathE: "#7d5a3b", farmTrim: "#5c9642" },
    autumn: { base: "#c9a661", d: "#b89350", hi: "#dbbc79", speck: ["#db7939", "#f2bf52", "#ad572b"], pond: "#5e8ea6", pondR: "#82b0c7", pondE: "#3e6275", pondH: "#b8dae8", path: "#b88e5f", pathD: "#9c7348", pathH: "#cca678", pathE: "#63442a", farmTrim: "#ab8748" },
    winter: { base: "#dce8f2", d: "#cfdeeb", hi: "#eff6fc", speck: ["#c1d4e6", "#ffffff", "#e6f0f8"], pond: "#7ab8d9", pondR: "#9ad0eb", pondE: "#4b7e99", pondH: "#e3f6ff", path: "#c9a882", pathD: "#b08c66", pathH: "#dec19e", pathE: "#6e523a", farmTrim: "#c5d7e6" }
  };
  function makeTerrain({ W, H, MW, MH, path, ponds, plazas = [], sea = null }) {
    const big = noiseField(W, H, 22, 1301), mid = noiseField(W, H, 7, 77), nx = noiseField(W, H, 9, 5), ny = noiseField(W, H, 9, 911);
    const pond = new Uint8Array(W * H);
    const isSea = new Uint8Array(W * H);
    for (const p of ponds) {
      const x0 = Math.max(0, p.cx - p.rx - 12 | 0), x1 = Math.min(W - 1, p.cx + p.rx + 12 | 0);
      const y0 = Math.max(0, p.cy - p.ry - 12 | 0), y1 = Math.min(H - 1, p.cy + p.ry + 12 | 0);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const e = ((x - p.cx) / p.rx) ** 2 + ((y - p.cy) / p.ry) ** 2 + (big[y * W + x] - 0.5) * 0.34;
        if (e <= 1) pond[y * W + x] = 1;
      }
    }
    if (sea && sea.side === "left") {
      const sx1 = sea.x1;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x <= Math.min(W - 1, sx1 + 40); x++) {
          const i = y * W + x;
          const wave = Math.sin(y * 0.011) * 18 + Math.sin(y * 0.027) * 9;
          const coastX = sx1 + wave + (big[i] - 0.5) * 30 + (mid[i] - 0.5) * 10;
          if (x <= coastX) {
            pond[i] = 1;
            isSea[i] = 1;
          }
        }
      }
    } else if (sea) {
      const sx0 = sea.x0, sy1 = sea.y1, spanX = W - sx0;
      for (let y = 0; y <= Math.min(H - 1, sy1 + 28); y++) {
        for (let x = Math.max(0, sx0 - 20); x < W; x++) {
          const i = y * W + x;
          const t = Math.max(0, (x - sx0) / spanX);
          const coastY = sy1 * Math.pow(t, 0.65) + (big[i] - 0.5) * 34 + (mid[i] - 0.5) * 12;
          if (y <= coastY && x >= sx0 - 6) {
            pond[i] = 1;
            isSea[i] = 1;
          }
        }
      }
    }
    const road = new Uint8Array(W * H);
    const trail = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, sx = x + ((nx[i] - 0.5) * 5 | 0), sy = y + ((ny[i] - 0.5) * 5 | 0);
      const tx = sx >> 4, ty = sy >> 4;
      if (tx >= 0 && ty >= 0 && tx < MW && ty < MH) {
        const v = path[ty][tx];
        if (v === 1) road[i] = 1;
        else if (v === 2) trail[i] = 1;
      }
    }
    for (const pl of plazas) {
      if (pl.rect) {
        const x02 = Math.max(0, Math.floor(pl.x0)), x12 = Math.min(W - 1, Math.ceil(pl.x1));
        const y02 = Math.max(0, Math.floor(pl.y0)), y12 = Math.min(H - 1, Math.ceil(pl.y1));
        for (let y = y02; y <= y12; y++) for (let x = x02; x <= x12; x++) {
          road[y * W + x] = 1;
          trail[y * W + x] = 0;
        }
        continue;
      }
      const x0 = Math.max(0, Math.floor(pl.cx - pl.rx - 2)), x1 = Math.min(W - 1, Math.ceil(pl.cx + pl.rx + 2));
      const y0 = Math.max(0, Math.floor(pl.cy - pl.ry - 2)), y1 = Math.min(H - 1, Math.ceil(pl.cy + pl.ry + 2));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (((x - pl.cx) / pl.rx) ** 2 + ((y - pl.cy) / pl.ry) ** 2 <= 1) {
          road[y * W + x] = 1;
          trail[y * W + x] = 0;
        }
      }
    }
    for (let i = 0; i < road.length; i++) if (road[i] || trail[i]) pond[i] = 0;
    const pIn = chamfer(pond, W, H, 1), pOut = chamfer(pond, W, H, 0), rIn = chamfer(road, W, H, 1), tIn = chamfer(trail, W, H, 1);
    const pondTile = Array.from({ length: MH }, () => new Uint8Array(MW));
    const pondCover = Array.from({ length: MH }, () => new Float32Array(MW));
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
      let n = 0;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) n += pond[(ty * 16 + y) * W + tx * 16 + x];
      pondCover[ty][tx] = n / 256;
      pondTile[ty][tx] = n > 0 ? 1 : 0;
    }
    function paint(pal, season) {
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const cx = cv.getContext("2d");
      cx.imageSmoothingEnabled = false;
      const img = cx.createImageData(W, H), px = img.data;
      const base = hex2(pal.base), d1 = hex2(pal.d), h1 = hex2(pal.hi);
      const T = [shade(d1, -0.1), d1, base, h1, shade(h1, 0.12)];
      const gBase = season === "spring" || season === "summer" ? [100, 164, 44] : base;
      const gHi = season === "spring" || season === "summer" ? [137, 188, 38] : h1;
      const path0 = hex2(pal.path), pathD = hex2(pal.pathD), pathE = hex2(pal.pathE), pathH = hex2(pal.pathH);
      const soilC = season === "winter" ? hex2("#7e90a1") : season === "autumn" ? hex2("#6b5a42") : hex2("#525e42");
      const soilD = shade(soilC, -0.18);
      const pebblePals = season === "winter" ? [hex2("#9fb0bf"), hex2("#b7c6d4"), hex2("#8a9cad"), hex2("#cdd9e3")] : [hex2("#8c9298"), hex2("#a4a8ab"), hex2("#757c82"), hex2("#9aa097")];
      const dWaterBorder = hex2("#1e6dd5"), dWaterEdge = hex2("#11a3e3");
      const dSandBase = hex2("#ede26c"), dSandHi = hex2("#efed69"), dSandMid = hex2("#e7d35f"), dSandSh = hex2("#e3c654"), dSandWet = hex2("#d4b22b"), dSandEdge = hex2("#b79543");
      const stone = [path0, shade(path0, 0.07), shade(path0, -0.07), shade(path0, -0.12)];
      const put = (i, c) => {
        const o = i * 4;
        px[o] = c[0];
        px[o + 1] = c[1];
        px[o + 2] = c[2];
        px[o + 3] = 255;
      };
      const dDeepSea = hex2("#007ec7"), dFoam = hex2("#dff6ff");
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, bay = BAYER2[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
        const waveOff = (big[i] - 0.5) * 7 + (mid[i] - 0.5) * 4.5;
        const nearSea = sea && (sea.side === "left" ? x < sea.x1 + 92 : x > sea.x0 - 46 && y < sea.y1 + 52);
        const sandReach = (nearSea ? 36 : 13) + waveOff;
        if (pond[i]) {
          const d = pIn[i];
          const texIdx = WATER_TILE[y % WATER_TILE_H * WATER_TILE_W + x % WATER_TILE_W];
          let c;
          if (d === 1) c = dWaterBorder;
          else if (d === 2) c = isSea[i] ? dFoam : dWaterEdge;
          else if (isSea[i] && d > 18 && d % 14 === 0 && mid[i] > 0.52) c = dFoam;
          else if (isSea[i] && d > 44 && texIdx === 0) c = dDeepSea;
          else c = WATER_PAL[texIdx];
          put(i, c);
        } else if (pOut[i] <= sandReach && !road[i] && !trail[i]) {
          const do_ = pOut[i];
          const row = y / 6 | 0, off = (row & 1) * 7;
          const rx = (x + off + (big[i] - 0.5) * 6) % 14 / 14 - 0.5;
          const ry = (y + (mid[i] - 0.5) * 2.5) % 6 / 6 - 0.5;
          const oval = rx * rx * 1.1 + ry * ry * 2.6;
          let c;
          if (do_ === 1) c = dSandEdge;
          else if (do_ <= 3.5 + (mid[i] - 0.5) * 2.2) c = dSandWet;
          else if (do_ >= sandReach - 3.2) c = do_ >= sandReach - 1.1 ? mid[i] > 0.45 ? dSandWet : dSandEdge : dSandWet;
          else {
            if (oval > 0.42 && mid[i] > 0.48) c = dSandSh;
            else if (oval < 0.16 && big[i] > 0.42) c = dSandHi;
            else if (mid[i] > 0.62) c = dSandMid;
            else c = dSandBase;
          }
          put(i, c);
        } else if (pOut[i] <= sandReach + 3.5 && !road[i] && !trail[i] && mid[i] > 0.82 && (x * 7 + y * 13) % 5 === 0) {
          put(i, (x + y) % 2 ? dSandWet : dSandEdge);
        } else if (road[i]) {
          let c;
          if (rIn[i] === 1) c = pathE;
          else if (rIn[i] === 2) c = !road[i - W * 2] || !road[i - 2] ? pathH : pathD;
          else {
            const row = y / 7 | 0, off = (row & 1) * 5, col = (x + off) / 10 | 0;
            const lx = x + off - col * 10, ly = y - row * 7;
            const hs = (col * 73856093 ^ row * 19349663) >>> 0;
            const isCorner = (lx === 0 || lx === 9) && (ly === 0 || ly === 6);
            const isMortar = lx === 0 || ly === 0 || isCorner || (hs & 3) === 0 && lx === 9 && ly === 5;
            if (isMortar) c = shade(pathD, -0.12);
            else {
              c = stone[hs % 4];
              const jitter = ((hs >> 4 & 7) - 3) * 0.02;
              c = shade(c, jitter + 0.06);
              if (ly === 1 || lx === 1 && ly <= 3) c = shade(c, 0.18);
              else if (lx === 9 || ly === 6 || lx === 8 && ly >= 4) c = shade(c, -0.14);
            }
          }
          put(i, c);
        } else {
          const gx = x % GRASS_TILE_W, gy = y % GRASS_TILE_H;
          put(i, GRASS_TILE[gy * GRASS_TILE_W + gx] ? gHi : gBase);
        }
      }
      cx.putImageData(img, 0, 0);
      let s = season === "spring" ? 31 : season === "summer" ? 47 : season === "autumn" ? 59 : 71;
      const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      const R_ = (c, x, y, w, h) => {
        cx.fillStyle = c;
        cx.fillRect(x, y, w, h);
      };
      const free = (x, y) => x > 3 && y > 3 && x < W - 8 && y < H - 8 && !pond[y * W + x] && !road[y * W + x] && !trail[y * W + x] && pOut[y * W + x] > 4 && rIn[y * W + x] === 0 && tIn[y * W + x] === 0 && !road[y * W + x + 6] && !road[y * W + x - 4];
      const darkC = "#" + T[0].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
      const midC = pal.d, lightC = pal.hi;
      for (let n = 0, k = 0; n < 2200 && k < 9e3; k++) {
        const x = rnd() * W | 0, y = rnd() * H | 0;
        if (!free(x, y)) continue;
        n++;
        if (season === "winter") {
          R_(darkC, x, y + 1, 5, 1);
          R_(pal.hi, x + 1, y, 3, 1);
          R_("#ffffff", x + 1, y, 2, 1);
        } else {
          R_(darkC, x, y + 2, 1, 2);
          R_(midC, x + 1, y, 1, 4);
          R_(darkC, x + 2, y + 1, 1, 3);
          R_(lightC, x + 1, y, 1, 1);
        }
      }
      const nFl = season === "spring" ? 260 : season === "summer" ? 170 : season === "autumn" ? 50 : 0;
      for (let n = 0, k = 0; n < nFl && k < 4e3; k++) {
        const x = rnd() * W | 0, y = rnd() * H | 0;
        if (!free(x, y)) continue;
        n++;
        const c = pal.speck[n % pal.speck.length];
        R_("#3f7a3f", x, y + 2, 1, 2);
        R_(c, x - 1, y, 3, 1);
        R_(c, x, y - 1, 1, 3);
        R_("#ffe88c", x, y, 1, 1);
      }
      if (season === "autumn") for (let n = 0, k = 0; n < 420 && k < 6e3; k++) {
        const x = rnd() * W | 0, y = rnd() * H | 0;
        if (!free(x, y)) continue;
        n++;
        R_(pal.speck[n % pal.speck.length], x, y, 2, 1);
        R_(pal.speck[(n + 1) % pal.speck.length], x + 1, y + 1, 1, 1);
      }
      if (season === "winter") for (let n = 0, k = 0; n < 260 && k < 4e3; k++) {
        const x = rnd() * W | 0, y = rnd() * H | 0;
        if (!free(x, y)) continue;
        n++;
        R_(n % 3 ? "#ffffff" : "#cfe8ff", x, y, 1, 1);
      }
      for (const p of ponds) {
        for (let n = 0, k = 0; n < 9 && k < 200; k++) {
          const x = p.cx + (rnd() - 0.5) * p.rx * 1.5 | 0, y = p.cy + (rnd() - 0.5) * p.ry * 1.4 | 0;
          if (!pond[y * W + x] || pIn[y * W + x] < 8) continue;
          n++;
          if (season === "winter") continue;
          cx.fillStyle = "#4e8a5a";
          cx.beginPath();
          cx.ellipse(x, y, 5, 2.6, 0, 0, 7);
          cx.fill();
          R_("#6fb06a", x - 3, y - 1, 5, 1);
          R_("#3a6e45", x - 5, y + 1, 4, 1);
          if (n % 3 === 0 && season !== "autumn") {
            R_("#f4a6b8", x - 1, y - 2, 3, 2);
            R_("#fff0f4", x, y - 2, 1, 1);
          }
        }
        for (let n = 0, k = 0; n < 7 && k < 300; k++) {
          const a = rnd() * 6.283, x = p.cx + Math.cos(a) * p.rx * 0.95 | 0, y = p.cy + Math.sin(a) * p.ry * 0.95 | 0;
          if (pond[y * W + x] || pOut[y * W + x] > 3) continue;
          n++;
          const stem = season === "winter" ? "#9aa88c" : season === "autumn" ? "#8a7b3c" : "#4e8a3a";
          R_(stem, x, y - 8, 1, 9);
          R_(stem, x + 2, y - 6, 1, 7);
          R_(season === "winter" ? "#cdb89a" : "#6b4a2a", x, y - 10, 1, 3);
        }
      }
      return cv;
    }
    const roadMask = new Uint8Array(W * H);
    for (let i = 0; i < roadMask.length; i++) if (road[i] || trail[i]) roadMask[i] = 1;
    return { paint, pondTile, pondCover, pondMask: pond, roadMask, trailMask: trail };
  }
  return __toCommonJS(fxlib_exports);
})();
