"use strict";
// 5 yêu quái xương vẽ bằng code. Chạy được trong Node (require) và trình duyệt (window.Monsters).
(function (root) {
  const P = typeof module !== "undefined" ? require(process.env.HOME + "/.claude/skills/codixel/core/pixel.js") : root.P;

  // ---------- palette: nấc 0 là màu viền (tím than / xanh than), sáng dần ấm lên ----------
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const R = (...c) => c.map(hex);
  const RAMPS = {
    bone: R("#1b1331", "#4a4068", "#75718a", "#ada28c", "#d9ca97", "#f4e7b0"),
    skin: R("#15152c", "#2f3854", "#4a5e60", "#6a8065", "#93a06e", "#c0bd85"),
    hair: R("#0f0c21", "#1f1a3d", "#302a58", "#48407a", "#6b609c"),
    plum: R("#170d29", "#301c47", "#4b2a5e", "#6a3d6f", "#8e577f", "#b4778d"),
    moss: R("#0e1a23", "#193130", "#2a4a3a", "#426443", "#66824e"),
    leather: R("#1a1025", "#352331", "#503839", "#705345", "#967655"),
    wood: R("#1a1025", "#3c2631", "#5f3d37", "#895d3f", "#b28951"),
    rust: R("#1f1029", "#49212f", "#783533", "#a95a33", "#d48f48"),
    steel: R("#141831", "#303b5a", "#57688c", "#8b9eb0", "#bdccc5", "#e3edd5"),
    crimson: R("#1f0c25", "#46112f", "#731b35", "#a22e39", "#ce4d3f", "#ea7a52"),
    straw: R("#1c1229", "#3d2d35", "#604c3f", "#88724b", "#b09959", "#d2bf76"),
    indigo: R("#100e27", "#201e43", "#31345e", "#495177", "#6a7692", "#8d9aa6"),
  };
  const ACCENT = {
    cyan: R("#0f4f6e", "#14878f", "#2fdccb", "#bdffe3"),
    green: R("#2f5a2a", "#649620", "#abe52f", "#f0ff9e"),
    red: R("#57103a", "#93123a", "#f23246", "#ffa070"),
    violet: R("#2c1560", "#56279a", "#9458e6", "#dcb4ff"),
  };
  const LEGEND = {};
  const map = (chars, ramp, from = 1) => [...chars].forEach((c, i) => (LEGEND[c] = [ramp, i + from]));
  map("k12345", "bone", 0);
  map("uvwxy", "skin");
  map("hijl", "hair");
  map("pqrst", "plum");
  map("mnoM", "moss");
  map("abcd", "leather");
  map("WXYZ", "wood");
  map("RSTU", "rust");
  map("ABCDO", "steel");
  map("fgzQV", "crimson");
  map("HIJKN", "straw");
  map("6789", "indigo");
  map("eEF", "eye");
  map("=+*", "violet");

  // khung nhìn nới rộng (đòn đánh cần chỗ vung vũ khí): giữ nguyên toạ độ cũ, chỉ cộng lề + độ dời thân
  let VIEW = null;
  const setView = (v) => (VIEW = v);

  // ---------- lưới một bộ phận ----------
  class Part {
    constructor(w, h, opt = {}) {
      this.w = VIEW ? VIEW.w : w;
      this.h = VIEW ? VIEW.h : h;
      this.ox = VIEW ? VIEW.ox : 0;
      this.oy = VIEW ? VIEW.oy : 0;
      this.c = new Array(this.w * this.h).fill(null);
      this.sep = opt.sep !== false; // viền tối tách khỏi phần phía sau
      this.shade = opt.shade || 0; // chi phía xa tối hơn
      this.rim = opt.rim !== false;
      this.line = opt.line !== false; // có viền ngoài
    }
    set(x, y, ch) {
      x = Math.round(x) + this.ox;
      y = Math.round(y) + this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      if (ch === null) return void (this.c[y * this.w + x] = null);
      const [r, i] = LEGEND[ch];
      const fx = r === "eye" || r === "violet";
      this.c[y * this.w + x] = { r, i: fx || i === 0 ? i : Math.max(1, i + this.shade), rim: this.rim && !fx };
    }
    stamp(x, y, rows, off, colOff) {
      rows.forEach((row, j) => {
        const dx = off ? off(j) : 0;
        [...row].forEach((ch, i) => {
          if (ch !== "." && ch !== " ") this.set(x + i + dx, y + j + (colOff ? colOff(i) : 0), ch);
        });
      });
      return this;
    }
    poly(pts, ch) {
      for (let y = -this.oy; y < this.h - this.oy; y++)
        for (let x = -this.ox; x < this.w - this.ox; x++) {
          let inside = false;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, yi] = pts[i], [xj, yj] = pts[j];
            if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
          }
          if (inside) this.set(x, y, ch);
        }
      return this;
    }
    // đường 1px pixel-perfect (bỏ điểm góc chữ L)
    path(pts) {
      const out = [];
      for (let s = 0; s < pts.length - 1; s++) {
        let x = Math.round(pts[s][0]), y = Math.round(pts[s][1]);
        const x1 = Math.round(pts[s + 1][0]), y1 = Math.round(pts[s + 1][1]);
        const dx = Math.abs(x1 - x), dy = -Math.abs(y1 - y), sx = x < x1 ? 1 : -1, sy = y < y1 ? 1 : -1;
        let err = dx + dy;
        for (;;) {
          const last = out[out.length - 1];
          if (!last || last[0] !== x || last[1] !== y) out.push([x, y]);
          if (x === x1 && y === y1) break;
          const e2 = 2 * err;
          if (e2 >= dy) (err += dy), (x += sx);
          if (e2 <= dx) (err += dx), (y += sy);
        }
      }
      for (let i = out.length - 2; i > 0; i--) {
        const a = out[i - 1], b = out[i], c = out[i + 1];
        if (!c) continue;
        if ((a[0] === b[0] || a[1] === b[1]) && (c[0] === b[0] || c[1] === b[1]) && a[0] !== c[0] && a[1] !== c[1]) out.splice(i, 1);
      }
      return out;
    }
    line_(pts, ch, width = 1) {
      for (const [x, y] of this.path(pts)) for (let k = 0; k < width; k++) this.set(x + k, y, ch);
      return this;
    }
  }

  // khớp gối/khuỷu: dir 1 đẩy khớp về phía trước (phải), -1 về sau
  const joint = (a, c, l1, l2, dir) => {
    const dx = c[0] - a[0], dy = c[1] - a[1];
    const d = P.clamp(Math.hypot(dx, dy), 0.01, l1 + l2 - 0.01);
    const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
    const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
    return [a[0] + ux * k + uy * h * dir, a[1] + uy * k - ux * h * dir];
  };
  // bước chân: đứng trên đất phần "stance" của chu kỳ, còn lại nhấc lên đưa ra trước
  const gait = (p, stride, lift, stance = 0.6) => {
    p = ((p % 1) + 1) % 1;
    if (p < stance) return [stride * (1 - (2 * p) / stance), 0];
    const u = (p - stance) / (1 - stance);
    return [-stride + 2 * stride * P.ease.sine(u), -lift * Math.sin(Math.PI * u)];
  };

  // chân xương: đùi + ống + núm khớp + bàn chân 3px
  const boneLeg = (part, hip, foot, l1, l2, dir, toe = true) => {
    const k = joint(hip, foot, l1, l2, dir);
    part.line_([hip, k], "4").line_([k, foot], "3");
    const kx = Math.round(k[0]), ky = Math.round(k[1]);
    part.set(kx, ky, "5");
    part.set(kx + 1, ky, "4");
    if (toe) part.stamp(Math.round(foot[0]) - 1, Math.round(foot[1]) + 1, ["2343"]);
  };

  // ---------- ghép các bộ phận thành một khung hình ----------
  function compose(w, h, parts, accent) {
    if (VIEW) (w = VIEW.w), (h = VIEW.h);
    const cell = new Array(w * h).fill(null);
    const colOf = (r, i) => {
      const ramp = r === "eye" ? ACCENT[accent] : r === "violet" ? ACCENT.violet : RAMPS[r];
      return ramp[Math.min(i, ramp.length - 1)];
    };
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const part of parts) {
      if (part.sep) {
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const i = y * w + x;
            if (part.c[i] || !cell[i] || cell[i].fx || cell[i].r === "eye") continue;
            for (const [dx, dy] of near) {
              const X = x + dx, Y = y + dy;
              const n = X >= 0 && Y >= 0 && X < w && Y < h && part.c[Y * w + X];
              if (n && n.r !== "eye") {
                cell[i] = { r: n.r, i: 0 };
                break;
              }
            }
          }
      }
      for (let i = 0; i < w * h; i++) {
        const c = part.c[i];
        if (c) cell[i] = { r: c.r, i: c.i, rim: c.rim, line: part.line, fx: !part.line };
      }
    }
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : cell[y * w + x]);
    // rim light: sáng lên 1 nấc ở cạnh đón sáng (trên, trái) của mảng dày hơn 1px
    const lift = [];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const c = at(x, y);
        if (!c || !c.rim || !c.i) continue;
        const top = !at(x, y - 1) && at(x, y + 1) && at(x, y + 1).i > 0;
        const left = !at(x - 1, y) && at(x + 1, y) && at(x + 1, y).i > 0;
        if (top || left) lift.push(c);
      }
    for (const c of lift) c.i++;

    const buf = new P.Buf(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const c = at(x, y);
        if (c) buf.pset(x, y, colOf(c.r, c.i));
        else
          for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
            const n = at(x + dx, y + dy);
            if (n && n.line && n.r !== "eye") {
              buf.pset(x, y, colOf(n.r, 0));
              break;
            }
          }
      }
    // quầng sáng 1px quanh mắt / lửa ma
    const glow = new Map();
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const c = at(x, y);
        if (!c || (c.r !== "eye" && c.r !== "violet") || c.i < 2) continue;
        for (const [dx, dy] of near) {
          const X = x + dx, Y = y + dy, n = at(X, Y);
          if (X < 0 || Y < 0 || X >= w || Y >= h || (n && (n.r === "eye" || n.r === "violet"))) continue;
          glow.set(Y * w + X, colOf(c.r, 2));
        }
      }
    for (const [i, g] of glow) {
      const p = buf.px[i];
      if (p >>> 24) {
        const m = P.mix([p & 255, (p >> 8) & 255, (p >> 16) & 255], g, 0.3);
        buf.px[i] = P.col(m);
      } else buf.px[i] = ((80 << 24) | (g[2] << 16) | (g[1] << 8) | g[0]) >>> 0;
    }
    return buf;
  }

  // nhịp idle giật cục kiểu xương khớp
  const IDLE = {
    bob: [0, 0, 1, 1, 1, 0, 0, 0],
    head: [0, 0, 0, 1, 1, 1, 0, 0],
    jaw: [0, 1, 1, 0, 0, 1, 0, 1],
    ms: [240, 170, 120, 90, 240, 170, 90, 130],
  };
  const wave = (f, phase = 0) => Math.sin((f / 8 + phase) * Math.PI * 2);

  // =====================================================================
  // 1. XƯƠNG KHÔ LANG THANG
  // =====================================================================
  const SKULL = [
    "..5555...",
    ".5444444.",
    "544444443",
    "44kkk4kk3",
    "34kEk4kE3",
    ".34444k44",
    "..22k4k4.",
  ];
  const SKULL_JAW = ["k4k4k.", "23333."];
  const RIBS = [
    "..455554.",
    ".4k3kk3k4",
    ".3k444443",
    "43kkkkk.4",
    "3.3444443",
    "3.kkkkk..",
    "3..33333.",
    ".3.......",
  ];
  const PELVIS = [".344432", "34kk443", "22...22"];

  function skeleton(anim, f, o = {}) {
    const W = 32, H = 32, walk = anim === "walk";
    const bob = o.bob ?? (walk ? [1, 0, 0, 1, 2, 1, 0, 0][f] : IDLE.bob[f]);
    const hd = o.hd ?? (walk ? [0, 1, 0, 0, 0, 1, 1, 0][f] : IDLE.head[f] - IDLE.bob[f]);
    const jaw = o.jaw ?? (walk ? [0, 0, 1, 0, 1, 1, 0, 0][f] : IDLE.jaw[f]);
    const lean = o.lean ?? (walk ? [0, 0, 1, 1, 0, 0, 0, 0][f] : 0);

    const legA = o.legA ?? (walk ? gait(f / 8, 4, 2.5) : [2, 0]);
    const legB = o.legB ?? (walk ? gait(f / 8 + 0.5, 2.5, 1, 0.7) : [-2, 0]); // chân lê
    const backLeg = new Part(W, H, { shade: -1 });
    boneLeg(backLeg, [12, 22 + bob], [12 + legB[0], 29 + legB[1]], 4.4, 4.4, 1);
    const frontLeg = new Part(W, H);
    boneLeg(frontLeg, [15, 22 + bob], [15 + legA[0], 29 + legA[1]], 4.4, 4.4, 1);

    const sw = walk ? wave(f) : 0;
    const backArm = new Part(W, H, { shade: -1 });
    const be = o.be ?? [7 - sw, 18 + bob], bh = o.bh ?? [6 - sw * 2, 24 + bob];
    backArm.line_([[11, 14 + bob], be], "4").line_([be, bh], "3");
    backArm.set(be[0], be[1], "5");
    backArm.stamp(Math.round(bh[0]) - 1, Math.round(bh[1]) + 1, ["444", "3.3"]);

    const body = new Part(W, H);
    body.stamp(10 + lean, 13 + bob, RIBS);
    body.line_([[11 + lean, 20 + bob], [13, 22 + bob]], "3");
    body.stamp(10, 21 + bob, PELVIS);

    const head = new Part(W, H);
    head.line_([[14 + lean, 13 + bob], [16 + lean, 11 + bob]], "3", 2);
    head.stamp(13 + lean, 4 + bob + hd, SKULL, (j) => (j < 3 ? 1 : 0)); // đầu nghiêng
    const jawP = new Part(W, H);
    jawP.stamp(15 + lean, 11 + bob + hd + jaw, SKULL_JAW);

    // kiếm sứt mẻ cầm chúc xuống
    const [hx, hy] = o.hand ?? [Math.min(21, Math.round(21 + (walk ? sw * 0.6 : 0))), 20 + bob];
    const sword = new Part(W, H);
    if (o.weapon) o.weapon(sword, hx, hy);
    else {
    sword.line_([[hx - 2, hy - 2], [hx, hy]], "c");
    sword.stamp(hx - 1, hy - 2, ["..TT", ".TT.", "TT..", "T..."]);
    sword.line_([[hx + 1, hy + 1], [hx + 8, hy + 8]], "B", 2);
    sword.line_([[hx + 3, hy + 2], [hx + 8, hy + 7]], "D");
    sword.set(hx + 2, hy + 2, "T");
    sword.set(hx + 3, hy + 3, "S");
    sword.set(hx + 6, hy + 6, "T");
    sword.set(hx + 5, hy + 4, null); // mẻ lưỡi
    }

    const arm = new Part(W, H);
    const sh = o.sh ?? [17 + lean, 14 + bob], el = o.el ?? [20 + lean + (walk ? sw * 0.5 : 0), 18 + bob];
    arm.line_([sh, el], "4").line_([el, [hx, hy]], "4");
    arm.stamp(sh[0] - 1, sh[1] - 1, ["55", "44"]);
    arm.set(el[0], el[1], "5");
    arm.stamp(hx - 1, hy - 1, ["54", "33"]);

    const order = o.behind
      ? [backArm, backLeg, frontLeg, sword, arm, body, head, jawP] // vũ khí giơ ra sau đầu
      : [backArm, backLeg, frontLeg, body, head, jawP, sword, arm];
    return compose(W, H, order, "cyan");
  }

  // =====================================================================
  // 2. MA ĐÓI (YÊU GẦY)
  // =====================================================================
  const GTORSO = [
    "......5..5.....",
    "...5.yyxxyy5...",
    "..5yyxxxxxxxx..",
    ".5yxxwwxxwwxxw.",
    ".yxwvvxwvvxwvww",
    "yxxxwvvxwvvxwv.",
    "xxwwxwvvwwvww..",
    "xwwvvwwvvv.....",
    "wwvvvvv........",
    "wwvv...........",
    ".vv............",
  ];
  const GHEAD = [
    "...l...l....",
    "..ljl.ljl...",
    ".ljjjljjjl..",
    "ljijjjjijjl.",
    "jijjijjjijjl",
    "ij.jijwjijwj",
    "j.ijEFijEFij",
    "i..iwwiiwwij",
    "i..ivkikkkv.",
    "h...i5kik5..",
    "h....i......",
  ];
  const GCHIN = ["5k5k.", "vwwv."];

  function ghoul(anim, f, o = {}) {
    const W = 32, H = 32, walk = anim === "walk";
    const bob = o.by ?? (walk ? [0, 1, 1, 0, 0, 1, 1, 0][f] : IDLE.bob[f]);
    const hd = o.hd ?? (walk ? [1, 0, 0, 1, 1, 0, 0, 1][f] : IDLE.head[f] - IDLE.bob[f]);
    const jaw = o.jaw ?? (walk ? [0, 0, 1, 1, 0, 0, 1, 1][f] : IDLE.jaw[f]);
    const sway = o.sway ?? (walk ? [0, 0, 1, 1, 0, 0, -1, -1][f] : [0, 0, 0, 0, 1, 1, 0, 0][f]);
    const bx = o.bx ?? 0; // thân trên rướn tới / thu về, bàn chân vẫn bám đất

    const arm = (shade, sh, hand, el, claw) => {
      const p = new Part(W, H, { shade });
      p.line_([sh, el], "x", 2).line_([el, [hand[0], hand[1] - 1]], "w", 2);
      p.set(el[0], el[1], "5");
      p.set(el[0] + 1, el[1], "y");
      const x = Math.round(hand[0]), y = Math.round(hand[1]);
      if (claw == null) p.stamp(x - 1, y - 1, ["xx...", "wxx..", ".4.4.", ".4..4"]); // móng dài quặp
      else {
        // ba móng xoè theo hướng vung
        p.stamp(x - 1, y - 1, ["xx", "wx"]);
        for (const d of [-40, 0, 40]) {
          const a = ((claw + d) * Math.PI) / 180;
          p.line_([[x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5], [x + Math.cos(a) * 4, y + Math.sin(a) * 4]], "4");
        }
      }
      return p;
    };
    const leg = (shade, hip, foot) => {
      const p = new Part(W, H, { shade });
      const knee = [hip[0] + 5 + (foot[0] - hip[0]) * 0.3, (hip[1] + foot[1]) / 2 - 1];
      const hock = [foot[0] - 2, foot[1] - 2.5];
      p.line_([hip, knee], "x", 2).line_([knee, hock], "w", 2).line_([hock, foot], "w");
      p.set(knee[0] + 1, knee[1], "y");
      p.stamp(Math.round(foot[0]), Math.round(foot[1]) + 1, ["www4"]);
      return p;
    };

    const aF = walk ? gait(f / 8, 3, 4) : [0, 0];
    const aB = walk ? gait(f / 8 + 0.5, 2, 3) : [0, 0];
    const lF = o.legF ?? (walk ? gait(f / 8 + 0.5, 2.5, 2.5) : [0, 0]);
    const lB = o.legB ?? (walk ? gait(f / 8, 2.5, 2) : [0, 0]);

    const ba = o.back ?? { sh: [20, 17 + bob], el: [25 + aB[0] * 0.5, 22 + bob + aB[1] * 0.5], hand: [25 + aB[0], 28 + aB[1]] };
    const fa = o.front ?? { sh: [15, 14 + bob], el: [16 + aF[0] * 0.4, 23 + bob + aF[1] * 0.6], hand: [23 + aF[0], 28 + aF[1]] };
    const backArm = arm(-2, ba.sh, ba.hand, ba.el, ba.claw);
    const backLeg = leg(-2, [9 + bx, 19 + bob], [11 + lB[0], 29 + lB[1]]);
    const frontLeg = leg(0, [7 + bx, 19 + bob], [6 + lF[0], 29 + lF[1]]);

    const body = new Part(W, H);
    body.stamp(4 + bx, 9 + bob, GTORSO);
    body.stamp(5 + bx, 19 + bob, ["ddcc.", "c.bbc", "b..b.", "....a"]); // khố rách
    body.poly([[15, 12], [19, 12], [23, 15], [23, 20], [20, 20], [16, 17]].map(([x, y]) => [x + bx, y + bob]), "w"); // cổ gập
    body.line_([[16 + bx, 12 + bob], [21 + bx, 15 + bob]], "x");

    const head = new Part(W, H);
    head.ox += bx;
    head.stamp(18, 12 + bob + hd, GHEAD);
    // lọn tóc rối rủ xuống
    head.line_([[21, 12 + bob + hd], [19, 14 + bob + hd], [18 + sway, 17 + bob + hd]], "j");
    head.line_([[29, 20 + bob + hd], [29 + Math.min(sway, 0), 24 + bob + hd]], "i");
    head.line_([[26, 14 + bob + hd], [27, 17 + bob + hd], [28, 19 + bob + hd]], "l"); // lọn tóc che mặt
    const chin = new Part(W, H, { sep: false });
    chin.ox += bx;
    if (jaw > 1) chin.stamp(22, 22 + bob + hd, ["v..v", "v..v"].slice(0, jaw - 1)); // khớp hàm khi há rộng
    chin.stamp(22, 22 + bob + hd + jaw, GCHIN);

    // tay gần dài quá gối, vắt trước thân
    const frontArm = arm(0, fa.sh, fa.hand, fa.el, fa.claw);
    frontArm.stamp(fa.sh[0] - 2, fa.sh[1] - 2, [".55.", "5yyy", ".yy."]); // vai nhọn

    const order = o.armFront
      ? [backArm, backLeg, body, frontLeg, head, chin, frontArm] // tay vung ra trước mặt
      : [backArm, backLeg, body, frontLeg, frontArm, head, chin];
    return compose(W, H, order, "green");
  }

  // =====================================================================
  // 3. THẦY TẾ XƯƠNG
  // =====================================================================
  const ROBE = [
    ".......tsss.......",
    "....tssrrrrss.....",
    "..tssrrrrrrrrss...",
    ".tsrrrqrrrqkkrrs..",
    ".srrqrrrqk444kqr..",
    "tsrqrrrqkkk3kkqr..",
    "srrqrrrqk333kk.q..",
    "srrqrrqqkkk3k..q..",
    "srqrrrqqk222k.....",
    "srqrrrqrqkk2......",
    "rrqrrqrrqk2.......",
    "rqqrrqrrqq........",
    "rqrrqrrqqq........",
    "rqrrqr.rqq........",
    "qqrq.qr.qqp.......",
    "qp.q.qq..qp.......",
    "p..p..q...p.......",
    "...p..p...........",
  ];
  const GOAT = [
    "..444...........",
    ".43.34..........",
    ".3...34.....54..",
    ".3....34...543..",
    ".23....34.543...",
    "..22..45554.....",
    "......5444444...",
    ".....54kkk4444..",
    ".....44kkk444443",
    ".....34444444kk3",
    "......3k3k3kk332",
  ];
  const FACE = [".qkkkkkkk.", "qqkFEkkFE.", "qqkkkkkkk."];
  const FLAME = [
    ["...e...", "..eE...", "..EE.e.", ".eEFEe.", ".EFFFE.", ".eEFEe.", "..eEe.."],
    ["....e..", "...Ee..", "..eEE..", ".eEFE..", ".EFFFEe", ".eEFEe.", "..eEe.."],
    ["..e....", "..Ee...", "..EEe..", "..EFEe.", "eEFFFE.", ".eEFEe.", "..eEe.."],
    ["...e...", ".e.E...", "..eE...", ".eEFEe.", ".EFFFE.", ".eEFEe.", "..eEe.."],
  ];

  function shaman(anim, f, o = {}) {
    const W = 32, H = 40, walk = anim === "walk";
    const bob = o.bob ?? (walk ? [0, 0, 1, 1, 0, 0, 1, 1][f] : IDLE.bob[f]);
    const hd = o.hd ?? (walk ? [0, 1, 0, 0, 0, 1, 0, 0][f] : IDLE.head[f] - IDLE.bob[f]);
    const jaw = o.jaw ?? (walk ? [0, 0, 1, 0, 0, 1, 0, 0][f] : IDLE.jaw[f]);
    const flut = (j) => (j < 12 ? 0 : Math.round(wave(o.wind ?? f, -j * 0.09) * (o.flut ?? (walk ? 1.2 : 0.7))));

    const lA = walk ? gait(f / 8, 3, 2) : [1, 0];
    const lB = walk ? gait(f / 8 + 0.5, 3, 1.5) : [-2, 0];
    const backLeg = new Part(W, H, { shade: -1 });
    boneLeg(backLeg, [11, 30 + bob], [10 + lB[0], 37 + lB[1]], 4.2, 4.2, 1);
    const frontLeg = new Part(W, H);
    boneLeg(frontLeg, [15, 29 + bob], [16 + lA[0], 37 + lA[1]], 4.8, 4.8, 1);

    const robe = new Part(W, H);
    robe.stamp(5, 17 + bob, ROBE, flut);
    robe.stamp(6, 18 + bob, ["..ss", ".oo.", "oo.."]); // mảnh vá rêu

    const sx = 26 + (walk ? [0, 0, 1, 1, 0, 0, 0, 0][f] : 0);
    const lift = walk ? [0, 0, -1, -2, -1, 0, 0, 0][f] : 0;
    const staff = new Part(W, H);
    // đầu trượng và đuôi trượng; đòn đánh truyền vào vị trí riêng để nghiêng / giơ cao
    const top = o.staff ? o.staff.top : [sx, 12 + bob + lift];
    const bot = o.staff ? o.staff.bot : [sx - 1, 37 + lift];
    const tx = Math.round(top[0]), ty = Math.round(top[1]);
    if (o.staff) staff.line_([top, bot], "Y");
    else staff.line_([top, [sx, 25 + bob + lift], bot], "Y");
    staff.stamp(tx - 3, ty - 3, ["4.....4", "43...34", ".34443.", "..3k3..", "...3..."]);
    const knot = (t) => [Math.round(P.lerp(top[0], bot[0], t)), Math.round(P.lerp(top[1], bot[1], t))];
    const [kx, ky] = o.staff ? knot(0.2) : [sx, 17 + bob + lift];
    staff.set(kx, ky, "4");
    staff.set(kx - 1, ky, "3");
    staff.set(kx + 1, ky + 1, "R");
    staff.set(kx + 1, ky + 2, "R");

    const flame = new Part(W, H, { sep: false, line: false });
    if (o.flame) o.flame(flame, tx, ty);
    else {
      const fr = (f % 4 + 4) % 4;
      flame.stamp(tx - 3, ty - 9, FLAME[fr]);
      const ember = [[-3, 6], [3, 4], [-2, 3], [2, 1], [-4, 4], [4, 6], [-3, 2], [3, 2]][f];
      flame.set(tx + ember[0], ty - 9 + ember[1] - 2, "+");
      flame.set(tx - ember[0], ty - 9 + ((ember[1] + 3) % 6), "=");
    }

    const arm = new Part(W, H);
    arm.line_([[17, 20 + bob], [20, 24 + bob]], "r", 3);
    arm.stamp(19, 25 + bob, ["qqr", "q.q", "..p"], (j) => (j ? flut(12 + j) : 0));
    const grip = o.staff ? o.staff.hand : [sx - 1, 22 + bob];
    arm.line_([[21, 24 + bob], grip], "4");
    arm.stamp(Math.round(grip[0]), Math.round(grip[1]) - 1, ["55", "44", "33"]);
    arm.stamp(15, 17 + bob, [".55.", "544s", "4.s."]); // giáp vai xương

    const face = new Part(W, H, { sep: false });
    face.stamp(12, 15 + bob + hd, FACE);
    const chin = new Part(W, H);
    chin.stamp(16, 18 + bob + hd + jaw, ["4k4k", "233."]);
    const goat = new Part(W, H);
    goat.stamp(7, 4 + bob + hd, GOAT);

    return compose(W, H, [backLeg, frontLeg, robe, face, chin, goat, staff, arm, flame], "cyan");
  }

  // =====================================================================
  // 4. CHÓ SĂN XƯƠNG
  // =====================================================================
  const HBODY = [
    "..555..........",
    ".5444455445554.",
    "544kk44444444..",
    "443k.k4k4k4k444",
    "34....4k4k4k444",
    "......4k4k4k44.",
    "......3k3k3k3..",
  ];
  const HHEAD = [
    "..5.........",
    "..45..5.....",
    "..34.45.....",
    ".3444554....",
    "344444444...",
    "34kFE4444455",
    "23kk4444444k",
    ".234k4k4k4k.",
  ];
  const HJAW = ["k4k4k4.", "233332."];

  function hound(anim, f, o = {}) {
    const W = 32, H = 24, walk = anim === "walk";
    const bob = o.bob ?? (walk ? [0, 0, 1, 0, 0, 0, 1, 0][f] : IDLE.bob[f]);
    const hd = o.hd ?? (walk ? [0, 1, 1, 0, 0, 1, 1, 0][f] : IDLE.head[f] - IDLE.bob[f]);
    const jaw = o.jaw ?? (walk ? [0, 0, 1, 1, 0, 0, 0, 1][f] : IDLE.jaw[f]);
    const bx = o.bx ?? 0, tilt = o.tilt ?? 1, feet = o.feet ?? {};
    const tail = walk ? Math.round(wave(f)) : [0, 0, 1, 1, 0, -1, -1, 0][f];

    // chân sau: hông -> gối đưa ra trước -> khoeo gập sau -> bàn
    const hind = (shade, hip, foot) => {
      const p = new Part(W, H, { shade });
      const knee = [hip[0] + 4 + (foot[0] - hip[0]) * 0.3, hip[1] + 3.5];
      const hock = [foot[0] - 3, foot[1] - 3];
      p.line_([hip, knee], "4", 2).line_([knee, hock], "4").line_([hock, foot], "3");
      p.set(knee[0] + 1, knee[1], "5");
      p.set(hock[0], hock[1], "5");
      p.stamp(Math.round(foot[0]), Math.round(foot[1]) + 1, ["343"]);
      return p;
    };
    const fore = (shade, sh, foot) => {
      const p = new Part(W, H, { shade });
      const elbow = foot.length > 2 ? [foot[2], foot[3]] : [sh[0] - 2 + (foot[0] - sh[0]) * 0.25, sh[1] + 3.5];
      p.line_([sh, elbow], "4", 2).line_([elbow, foot], "3");
      p.set(elbow[0], elbow[1], "5");
      p.stamp(Math.round(foot[0]), Math.round(foot[1]) + 1, ["343"]);
      return p;
    };
    // bước rình: sau-trái, trước-trái, sau-phải, trước-phải
    const g = (ph) => (walk ? gait(f / 8 + ph, 2.5, 2, 0.7) : [0, 0]);
    const a = g(0.5), b = g(0.25), c = g(0), d = g(0.75);
    const farHind = hind(-2, [9 + bx, 11 - tilt + bob], feet.farHind ?? [11 + a[0], 21 + a[1]]);
    const farFore = fore(-2, [17 + bx, 13 + tilt + bob], feet.farFore ?? [(walk ? 18 : 21) + b[0], 21 + b[1]]);
    const nearHind = hind(0, [6 + bx, 10 - tilt + bob], feet.nearHind ?? [6 + c[0], 21 + c[1]]);
    const nearFore = fore(0, [18 + bx, 13 + tilt + bob], feet.nearFore ?? [(walk ? 20 : 25) + d[0], 21 + d[1]]);

    const tp = new Part(W, H);
    tp.ox += bx;
    if (o.tail) tp.line_(o.tail, "4");
    else {
      tp.line_([[6, 8 + bob], [3, 7 + bob], [1, 4 + bob], [2 + tail, 1 + bob], [5 + tail, 1 + bob]], "4");
      tp.set(3, 7 + bob, "5");
      tp.set(5 + tail, 2 + bob, "3");
    }

    const body = new Part(W, H);
    body.ox += bx;
    body.stamp(5, 7 + bob, HBODY, null, (i) => (i < 5 ? -tilt : i > 9 ? tilt : 0));
    body.stamp(10, 6 + bob, ["5..5..5"], null, (i) => (i > 4 ? tilt : i < 1 ? -tilt + 1 : 0)); // gai sống lưng

    const head = new Part(W, H);
    head.ox += bx;
    const nod = hd + (tilt - 1); // đầu nghiêng theo thân
    head.line_([[18, 10 + tilt + bob], [21, 13 + bob + nod]], "3", 3);
    head.stamp(19, 7 + bob + nod, HHEAD);
    const jp = new Part(W, H);
    jp.ox += bx;
    if (jaw > 1) jp.line_([[20, 13 + bob + nod], [23, 15 + bob + nod + jaw]], "2"); // khớp hàm khi há rộng
    jp.stamp(22, 15 + bob + nod + jaw, HJAW);

    return compose(W, H, [farHind, farFore, tp, body, nearHind, nearFore, head, jp], "red");
  }

  // =====================================================================
  // 5. KIẾM KHÁCH TÀ
  // =====================================================================
  const HAT = [
    ".........NN.........",
    ".......NNKKJ........",
    ".....NNKKKKJJ.......",
    "...NNKKJKKKJJJJ.....",
    ".NNKKKJKKKKJJJJJJ...",
    "NKKJJJIJJJJIJJJIIHH.",
    "..H.HHHHHHHHHHHH.H..",
  ];
  const MASK = [
    "kkkkkkkk",
    "4kFEk4FE",
    "44kk44kk",
    "344444k4",
    "3k4k4k4.",
    ".4kkk4..",
  ];
  const CHEST = [
    "..9988...",
    ".988k88..",
    ".87k44k8.",
    ".87k4kk8.",
    "..7kk33..",
    "..87k2k..",
    "..87kk7..",
    ".dcccccb.",
    ".cbbbbba.",
  ];

  function ronin(anim, f, o = {}) {
    const W = 32, H = 40, walk = anim === "walk";
    const bob = o.bob ?? (walk ? [1, 0, 0, 0, 1, 0, 0, 0][f] : IDLE.bob[f]);
    const hd = o.hd ?? (walk ? 0 : IDLE.head[f] - IDLE.bob[f]);
    const lean = o.lean ?? (walk ? 1 : 0);

    const lA = o.legA ?? (walk ? gait(f / 8, 5, 3) : [3, 0]);
    const lB = o.legB ?? (walk ? gait(f / 8 + 0.5, 5, 2.5) : [-3, 0]);
    const leg = (shade, hip, foot) => {
      const p = new Part(W, H, { shade });
      const k = joint(hip, foot, 6.6, 6.6, 1);
      // ống quần hakama rách, rộng dần xuống gối
      for (let t = 0; t <= 1.001; t += 0.1) {
        const x = P.lerp(hip[0], k[0], t), y = P.lerp(hip[1], k[1], t);
        const w = 3 + Math.round(t * 1.4);
        for (let i = 0; i < w; i++) p.set(x - w / 2 + i + 0.5, y, i === 0 ? "9" : i === w - 1 ? "7" : "8");
      }
      p.stamp(Math.round(k[0]) - 2, Math.round(k[1]) + 1, ["8.7.7", "7..."]);
      p.line_([[k[0], k[1] + 1], foot], "4");
      const ax = Math.round(foot[0]), ay = Math.round(foot[1]);
      p.set(ax, ay - 2, "c");
      p.set(ax, ay - 1, "b"); // vải quấn cổ chân
      p.stamp(ax - 1, ay + 1, ["cddc"]);
      return p;
    };
    const hipx = Math.round(lean / 2);
    const backLeg = leg(-1, [13 + (o.lean != null ? hipx : 0), 25 + bob], [13 + lB[0], 37 + lB[1]]);
    const frontLeg = leg(0, [16 + (o.lean != null ? hipx : 0), 25 + bob], [17 + lA[0], 37 + lA[1]]);

    // khăn choàng rách bay phía sau
    const scarf = new Part(W, H);
    const amp = o.amp ?? (walk ? 2 : 1.5);
    const flow = (len, y0, drop, th0, phase, hi, lo) => {
      const nx = 15 + (o.lean ?? 0);
      for (let x = nx; x >= nx - len; x--) {
        const u = (nx - x) / len;
        const y = y0 + bob + u * (o.drop ?? drop) + Math.sin(u * 6 - ((o.wind ?? f) / 8 + phase) * Math.PI * 2) * amp * u;
        const th = Math.max(1, Math.round(th0 * (1 - u * 0.7)));
        for (let i = 0; i < th; i++) scarf.set(x, y + i, i === 0 ? hi : lo);
      }
    };
    flow(9, 18, walk ? 3 : 8, 2, 0.3, "z", "g");
    flow(14, 15, walk ? -1 : 3, 3, 0, "Q", "z");

    // katana dài cong, giơ chéo ra trước
    const [hx, hy] = o.hand ?? [22 + lean, 24 + bob + (walk ? [0, 0, -1, -1, 0, 0, 1, 1][f] : 0)];
    const blade = new Part(W, H);
    if (o.weapon) o.weapon(blade, hx, hy);
    else {
    const edge = [[hx + 1, hy - 3], [hx + 4, hy - 8], [hx + 6, hy - 13], [hx + 6, hy - 18]];
    blade.line_(edge, "C", 2);
    blade.line_(edge.map(([x, y]) => [x + 1, y]), "D");
    blade.set(hx + 6, hy - 19, "O");
    blade.stamp(hx - 1, hy - 3, ["TT..", ".TT.", "..TT"]); // chắn kiếm
    blade.line_([[hx - 3, hy + 4], [hx, hy - 1]], "g");
    blade.set(hx - 2, hy + 2, "b");
    }

    const body = new Part(W, H);
    body.stamp(11 + lean, 17 + bob, CHEST);

    const sc = new Part(W, H);
    sc.stamp(12 + lean, 15 + bob, [".zQQQz.", "gzzzzzg", "..gg.g."]);

    const arm = new Part(W, H);
    if (o.el) {
      // tay vung: vai -> khuỷu (tay áo rộng) -> cẳng xương -> chuôi kiếm
      arm.line_([[17 + lean, 19 + bob], o.el], "8", 3);
      arm.stamp(Math.round(o.el[0]) - 1, Math.round(o.el[1]), ["988", "8.7"]);
      arm.line_([o.el, [hx - 1, hy]], "4");
    } else {
      arm.line_([[17 + lean, 19 + bob], [18 + lean, 23 + bob]], "8", 3);
      arm.stamp(17 + lean, 23 + bob, ["9887", ".8.7", "...6"]);
      arm.line_([[20 + lean, 24 + bob], [hx - 1, hy]], "4");
    }
    arm.stamp(hx - 1, hy - 1, ["54", "33"]);
    arm.stamp(16 + lean, 17 + bob, [".99", "998"]);

    const mask = new Part(W, H);
    mask.stamp(13 + lean, 10 + bob + hd, MASK);
    mask.stamp(21 + lean, 9 + bob + hd, ["..5", ".5.", "4.."]); // sừng quỷ
    const hat = new Part(W, H);
    hat.stamp(6 + lean, 3 + bob + hd + (o.hat ?? 0), HAT);

    const order = o.front
      ? [scarf, backLeg, frontLeg, body, sc, mask, hat, blade, arm] // lưỡi kiếm vung ra trước thân
      : [scarf, blade, backLeg, frontLeg, body, sc, mask, hat, arm];
    return compose(W, H, order, "red");
  }

  const LIST = [
    { id: "skeleton", name: "Xương khô lang thang", w: 32, h: 32, shadow: [15, 9], draw: skeleton, walkMs: 130 },
    { id: "ghoul", name: "Ma đói / Yêu gầy", w: 32, h: 32, shadow: [15, 13], draw: ghoul, walkMs: 120 },
    { id: "shaman", name: "Thầy tế xương", w: 32, h: 40, shadow: [15, 11], draw: shaman, walkMs: 140 },
    { id: "hound", name: "Chó săn xương", w: 32, h: 24, shadow: [15, 13], draw: hound, walkMs: 110 },
    { id: "ronin", name: "Kiếm khách tà", w: 32, h: 40, shadow: [15, 10], draw: ronin, walkMs: 110 },
  ];

  const frames = (m, anim) => ({
    bufs: Array.from({ length: 8 }, (_, f) => m.draw(anim, f)),
    ms: anim === "idle" ? IDLE.ms : new Array(8).fill(m.walkMs),
  });

  // ---------- nền ----------
  const CELL = 40, SW = CELL * 5, SH = 56, GROUND = 48;
  const BG = {
    cave: { name: "Hang đá tối" },
    forest: { name: "Rừng đêm" },
    ash: { name: "Đất tro xám" },
  };
  function background(id, width = SW, trees = [CELL - 1, CELL * 3 + 1]) {
    const b = new P.Buf(width, SH);
    const rnd = P.rng(7);
    const flat = (y0, y1, c) => b.rect(0, y0, width, y1, hex(c));
    const bandFill = (y0, y1, cols) => {
      for (let y = y0; y < y1; y++)
        for (let x = 0; x < width; x++) b.pset(x, y, hex(cols[P.band((y - y0) / (y1 - y0), cols.length, x, y, 0.2)]));
    };
    const stones = (cols, n, y0, y1) => {
      for (let i = 0; i < n; i++) {
        const x = (rnd() * width) | 0, y = (y0 + rnd() * (y1 - y0)) | 0, w = 1 + ((rnd() * 3) | 0);
        b.rect(x, y, x + w, y + 1, hex(cols[0]));
        b.rect(x, y + 1, x + w, y + 2, hex(cols[1]));
      }
    };
    if (id === "cave") {
      const pts = [];
      for (let y = -4; y < GROUND + 8; y += 11)
        for (let x = -6; x < width + 12; x += 17) pts.push([x + rnd() * 12, y + rnd() * 8, rnd()]);
      const cell = (x, y) => {
        let d1 = 1e9, d2 = 1e9, t = 0;
        for (const q of pts) {
          const d = Math.hypot((x - q[0]) * 0.75, y - q[1]);
          if (d < d1) (d2 = d1), (d1 = d), (t = q[2]);
          else if (d < d2) d2 = d;
        }
        return [d2 - d1 < 0.9, t];
      };
      for (let y = 0; y < GROUND; y++)
        for (let x = 0; x < width; x++) {
          const [crack, t] = cell(x, y);
          const top = !crack && cell(x, y - 1)[0];
          b.pset(x, y, hex(crack ? "#100e1d" : top ? "#27243f" : t < 0.45 ? "#17152a" : "#1c1a31"));
        }
      for (let x = 5; x < width; x += 17 + ((rnd() * 14) | 0)) {
        const len = 3 + ((rnd() * 8) | 0);
        for (let j = 0; j < len; j++) b.rect(x + ((j * 2) / len | 0), j, x + 4 - ((j * 2) / len | 0), j + 1, hex(j < len - 3 ? "#0c0a17" : "#131024"));
      }
      flat(GROUND - 2, SH, "#1f1c33");
      flat(GROUND - 2, GROUND - 1, "#3a3654");
      flat(GROUND + 4, SH, "#17152a");
      stones(["#3a3654", "#121022"], 40, GROUND, SH - 2);
    } else if (id === "forest") {
      bandFill(0, GROUND, ["#0b1026", "#101a34", "#162541", "#1d3149"]);
      for (let i = 0; i < 34; i++) b.pset((rnd() * width) | 0, (rnd() * 22) | 0, hex(i % 3 ? "#4a5c7a" : "#8ea0a8"));
      b.blob(width - 28, 11, 6.5, hex("#c9d3a8"));
      b.blob(width - 25, 9, 5.5, hex("#101a34"));
      for (const [step, lo, hi, needle, trunk] of [[9, 18, 30, ["#102130", "#152a39", "#1b3442"], ["#0e1624", "#13202d"]], [23, 8, 16, ["#0b1824", "#0e1f2b", "#122632"], ["#09101c", "#0d1724"]]])
        for (let x = -4; x < width + 6; x += step) {
          const h = lo + ((rnd() * (hi - lo)) | 0);
          P.conifer(b, { x: x + ((rnd() * 6) | 0), base: GROUND - 1, h, rx: 4 + h / 7, cols: needle.map(hex), bark: trunk.map(hex) });
        }
      flat(GROUND - 2, SH, "#15262b");
      flat(GROUND - 2, GROUND - 1, "#2e4a40");
      flat(GROUND + 4, SH, "#0f1c24");
      for (let i = 0; i < 90; i++) {
        const x = (rnd() * width) | 0, y = GROUND - 2 + ((rnd() * (SH - GROUND)) | 0);
        b.rect(x, y - 1, x + 1, y + 1, hex(i % 4 ? "#24403a" : "#3d5c46"));
      }
    } else {
      bandFill(0, GROUND, ["#4a4754", "#57535e", "#66616a", "#757076"]);
      for (let k = 0; k < 2; k++)
        for (let x = 0; x < width; x++) {
          const y = Math.round(GROUND - (k ? 8 : 18) + P.fbm(x * (k ? 0.07 : 0.04), k * 9, 3, 3) * (k ? 9 : 14) - 4);
          b.rect(x, y, x + 1, GROUND, hex(k ? "#4d4852" : "#5a555f"));
        }
      for (const x of trees) {
        b.line(x, GROUND, x + 1, GROUND - 17, hex("#3b3742"), 2);
        b.line(x + 1, GROUND - 11, x - 5, GROUND - 18, hex("#3b3742"));
        b.line(x + 1, GROUND - 14, x + 7, GROUND - 21, hex("#3b3742"));
      }
      flat(GROUND - 2, SH, "#6e6764");
      flat(GROUND - 2, GROUND - 1, "#918980");
      flat(GROUND + 4, SH, "#5c5558");
      stones(["#968e84", "#4b444c"], 60, GROUND, SH - 2);
    }
    return b;
  }

  // bóng elip dẹt dưới chân
  function shadow(b, cx, rx) {
    for (let y = GROUND - 2; y <= GROUND + 1; y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - GROUND) / 2.2) ** 2;
        if (d > 1) continue;
        const p = b.get(x, y);
        b.pset(x, y, P.mix([p & 255, (p >> 8) & 255, (p >> 16) & 255], [6, 4, 18], d > 0.55 ? 0.4 : 0.62));
      }
  }
  function over(dst, src, x0, y0) {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const s = src.px[y * src.w + x], a = (s >>> 24) / 255;
        if (!a) continue;
        const d = dst.get(x0 + x, y0 + y);
        dst.pset(x0 + x, y0 + y, a === 1 ? s : P.mix([d & 255, (d >> 8) & 255, (d >> 16) & 255], [s & 255, (s >> 8) & 255, (s >> 16) & 255], a));
      }
  }
  // đặt một khung vào ô thứ i của sân khấu: hàng chân (h-2) trùng mặt đất
  function place(scene, m, i, sprite) {
    shadow(scene, i * CELL + 4 + m.shadow[0] + 0.5, m.shadow[1]);
    over(scene, sprite, i * CELL + 4, GROUND - (m.h - 1));
  }

  // khung đòn đánh: x0 là mép trái thân (toạ độ 0 của khung gốc), dx/dy là độ dời thân trong khung
  function placeAt(scene, m, x0, sprite, { padL, padT, dx = 0, dy = 0 }) {
    const rx = m.shadow[1] * P.clamp(1 + dy / 14, 0.55, 1);
    shadow(scene, x0 + m.shadow[0] + 0.5 + dx, rx);
    over(scene, sprite, x0 - padL, GROUND - (m.h - 1) - padT);
  }

  const internals = { P, setView, RAMPS, ACCENT, hex };
  const api = { LIST, frames, background, place, placeAt, over, BG, SW, SH, CELL, GROUND, RAMPS, internals };
  if (typeof module !== "undefined") module.exports = api;
  else root.Monsters = api;
})(typeof window !== "undefined" ? window : globalThis);
