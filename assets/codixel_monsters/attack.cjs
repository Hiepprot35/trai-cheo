"use strict";
// Đòn đánh của 5 quái: mỗi khung là một tư thế đè lên khung Idle đầu tiên + vệt chém / hiệu ứng.
// Nhịp: lấy đà -> giữ (báo đòn) -> ra đòn thật nhanh -> thu thế.
(function (root) {
  const M = typeof module !== "undefined" ? require("./monsters.cjs") : root.Monsters;
  const { P, setView, hex } = M.internals;
  const TAU = Math.PI * 2, RAD = Math.PI / 180;

  // ---------- vũ khí vẽ theo góc (0 = sang phải, dương = chúc xuống) ----------
  const aim = (deg, hx, hy) => {
    const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
    return (d, n = 0) => [hx + c * d - s * n, hy + s * d + c * n];
  };
  // nét phụ lệch 1px để lưỡi dày 2px ở mọi góc
  const side = (deg) => (Math.abs(Math.cos(deg * RAD)) > Math.abs(Math.sin(deg * RAD)) ? [0, -1] : [-1, 0]);
  const shift = (pts, [dx, dy]) => pts.map(([x, y]) => [x + dx, y + dy]);

  const rustSword = (deg) => (p, hx, hy) => {
    const at = aim(deg, hx, hy);
    p.line_([at(-3), at(0)], "c");
    const core = [at(1), at(11)];
    p.line_(core, "B");
    p.line_(shift([at(2), at(10)], side(deg)), "D");
    p.line_([at(1, -2), at(1, 2)], "T");
    p.set(...at(3), "T");
    p.set(...at(6), "S");
    p.set(...at(9), "T");
  };

  const katana = (deg, bow = 1.5) => (p, hx, hy) => {
    const at = aim(deg, hx, hy);
    const pts = [0, 0.34, 0.67, 1].map((t) => at(2 + t * 15, bow * Math.sin(t * Math.PI * 0.8)));
    p.line_(pts, "C");
    p.line_(shift(pts, side(deg)), "D");
    p.set(...at(18, bow * 0.6), "O");
    p.line_([at(1.5, -2), at(1.5, 2)], "T");
    p.line_([at(-4), at(0)], "g");
    p.set(...at(-2), "b");
  };

  // ---------- hiệu ứng (vẽ sau khi ghép hình) ----------
  // vệt chém lưỡi liềm: quét từ a0 (đuôi, mảnh và mờ) tới a1 (đầu, dày và sáng)
  function crescent(put, cx, cy, r0, r1, a0, a1, cols, { fade = 1, floor = 999, thin = 0 } = {}) {
    const dir = Math.sign(a1 - a0), span = Math.abs(a1 - a0) * RAD;
    for (let y = Math.floor(cy - r1); y <= Math.min(cy + r1, floor); y++)
      for (let x = Math.floor(cx - r1); x <= cx + r1; x++) {
        const r = Math.hypot(x - cx, y - cy);
        if (r > r1 + 0.4) continue;
        let t = (Math.atan2(y - cy, x - cx) - a0 * RAD) * dir;
        t = ((t % TAU) + TAU) % TAU;
        if (t > span) continue;
        const u = t / span;
        const thick = thin || (r1 - r0) * Math.pow(u, 0.9) * (u > 0.92 ? 0.7 : 1);
        if (r < r1 - thick) continue;
        const col = r > r1 - 1 && u > 0.3 ? cols[2] : u > 0.6 ? cols[1] : cols[0];
        put(x, y, col, (u < 0.34 ? 0.45 : u < 0.67 ? 0.72 : 1) * fade);
      }
  }
  // chớp mắt báo đòn
  const glint = (put, x, y, col, core) => {
    for (const [d, a] of [[2, 0.85], [3, 0.4]]) put(x - d, y, col, a), put(x + d, y, col, a);
    for (const [d, a] of [[2, 0.6]]) put(x, y - d, col, a), put(x, y + d, col, a);
    put(x, y - 1, core, 0.9);
  };
  const dust = (put, x, ground, k) => {
    const pts = [[[0, 0], [1, 0], [-2, 0], [3, -1], [-1, -1]], [[2, 0], [3, 0], [-4, 0], [-3, -1], [5, -2], [1, -2]], [[4, -1], [-6, -1], [6, -3], [-4, -3]]][k];
    pts.forEach(([dx, dy], i) => put(x + dx, ground + dy, i % 2 ? "#ada28c" : "#75718a", 0.9 - k * 0.22));
  };
  const streak = (put, x0, x1, y, col, a = 0.8) => {
    for (let x = x0; x <= x1; x++) put(x, y, col, a * (0.35 + (0.65 * (x - x0)) / Math.max(1, x1 - x0)));
  };

  // ---------- lửa ma ----------
  const FIRE = { e: "#14878f", E: "#2fdccb", F: "#bdffe3", "=": "#56279a", "+": "#9458e6", k: "#141831" };
  const stampFx = (put, x, y, rows, a = 1) =>
    rows.forEach((row, j) => [...row].forEach((ch, i) => ch !== "." && put(x + i, y + j, FIRE[ch], a)));
  // ngọn lửa tụ lớn dần trên đầu trượng (vẽ như một bộ phận để có quầng sáng)
  const bigFlame = (r, k) => (part, tx, ty) => {
    const cy = ty - 3 - r;
    for (let y = -Math.round(r * 2.1); y <= r; y++)
      for (let x = -r - 1; x <= r + 1; x++) {
        const up = y < 0 ? -y / (r * 2.1) : 0;
        const sway = Math.round(Math.sin(k * 1.9 - y * 0.8) * up * 1.6);
        const w = y >= 0 ? Math.sqrt(Math.max(0, r * r - y * y)) : r * (1 - up);
        if (Math.abs(x - sway) > w + 0.2) continue;
        const d = Math.hypot(x - sway, y > 0 ? y : y * 0.55) / r;
        part.set(tx + x, cy + y, d < 0.42 ? "F" : d < 0.8 ? "E" : "e");
      }
  };
  const charge = (put, cx, cy, radius, k) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + k * 0.55, r = radius + (i % 2) * 2;
      put(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), i % 2 ? "#9458e6" : "#2fdccb", 1);
      put(Math.round(cx + Math.cos(a) * (r + 1.6)), Math.round(cy + Math.sin(a) * (r + 1.6)), "#56279a", 0.6);
    }
  };
  // đạn lửa ma hình sọ (vào game sẽ tách thành sprite riêng)
  const BOLT = [
    ["....+.......", "..e..eEEEe..", "=..eeEFFFFe.", ".eEEFFkFFkE.", "..+eEFFFFFE.", ".=..eeEFkFe.", "......eEEe.."],
    ["..=.........", ".....eEEEe..", ".e.eeEFFFFe.", "+.eEEFFkFFkE", "...eEFFFFFE.", "..=.eeEFkFe.", "....+.eEEe.."],
  ];

  // ---------- kịch bản từng con ----------
  const ATK = {
    skeleton: {
      title: "Bổ kiếm",
      pad: [4, 14, 6],
      ms: [120, 110, 130, 260, 45, 80, 140, 130, 110, 100],
      hit: [4, 5],
      dx: [0, 0, 0, 0, 2, 4, 4, 4, 2, 0],
      pose: [
        {},
        { lean: -1, bob: 1, hd: 0, jaw: 0, sh: [15, 15], el: [19, 14], hand: [22, 11], weapon: rustSword(-55), legB: [-3, 0] },
        { lean: -2, bob: 1, hd: 0, jaw: 1, sh: [14, 15], el: [10, 11], hand: [10, 6], weapon: rustSword(-148), behind: true, be: [18, 19], bh: [21, 22], legA: [3, 0], legB: [-3, 0] },
        { lean: -3, bob: 2, hd: 0, jaw: 1, sh: [13, 16], el: [8, 12], hand: [8, 8], weapon: rustSword(-145), behind: true, be: [17, 20], bh: [21, 22], legA: [3, 0], legB: [-3, 0] },
        { lean: 1, bob: 0, hd: 0, jaw: 0, sh: [18, 14], el: [21, 11], hand: [22, 8], weapon: rustSword(-58), legA: [4, -1], legB: [-3, 0], be: [10, 18], bh: [7, 21] },
        { lean: 3, bob: 2, hd: 1, jaw: 1, sh: [20, 16], el: [23, 18], hand: [25, 20], weapon: rustSword(32), legA: [5, 0], legB: [-4, 0], be: [9, 16], bh: [5, 19] },
        { lean: 3, bob: 3, hd: 1, jaw: 0, sh: [20, 17], el: [22, 21], hand: [24, 23], weapon: rustSword(40), legA: [5, 0], legB: [-4, 0], be: [9, 18], bh: [6, 23] },
        { lean: 2, bob: 2, hd: 1, jaw: 1, sh: [19, 16], el: [22, 19], hand: [23, 22], weapon: rustSword(45), legA: [5, 0], legB: [-3, 0] },
        { lean: 1, bob: 1, hd: 0, jaw: 0, sh: [18, 15], el: [21, 19], hand: [22, 21], weapon: rustSword(45), legA: [3, 0] },
        {},
      ],
      fx(f, { behind, front }) {
        const steel = ["#57688c", "#8b9eb0", "#e3edd5"];
        if (f === 3) glint(front, 17, 10, "#14878f", "#bdffe3");
        if (f === 4) crescent(behind, 18, 14, 9, 17, -165, -56, steel);
        if (f === 5) crescent(behind, 19, 15, 9, 18, -120, 42, steel);
        if (f === 6) crescent(behind, 19, 16, 13, 18, -50, 44, steel, { fade: 0.6 }), dust(front, 33, 30, 0);
        if (f === 7) dust(front, 33, 30, 1);
        if (f === 8) dust(front, 33, 30, 2);
      },
    },
    ghoul: {
      title: "Chồm vồ, cào",
      pad: [2, 22, 5],
      ms: [120, 100, 130, 240, 80, 60, 150, 110, 110, 100],
      hit: [5],
      dx: [0, 0, 0, 0, 8, 13, 14, 10, 4, 0],
      dy: [0, 0, 0, 0, -5, -2, 0, -2, 0, 0],
      pose: [
        {},
        { by: 1, bx: -1, hd: 0, jaw: 0, front: { sh: [14, 15], el: [10, 14], hand: [15, 9], claw: -35 }, back: { sh: [19, 18], el: [22, 23], hand: [24, 28] } },
        { by: 2, bx: -2, hd: 0, jaw: 1, front: { sh: [13, 15], el: [8, 10], hand: [14, 5], claw: -5 }, back: { sh: [18, 18], el: [22, 24], hand: [25, 28] } },
        { by: 2, bx: -3, hd: 0, jaw: 2, front: { sh: [12, 15], el: [7, 9], hand: [13, 4], claw: 10 }, back: { sh: [17, 18], el: [22, 24], hand: [25, 28] } },
        { by: 0, bx: 2, hd: -1, jaw: 3, front: { sh: [17, 14], el: [23, 10], hand: [30, 10], claw: 15 }, armFront: true, back: { sh: [21, 16], el: [25, 19], hand: [29, 17], claw: 0 }, legF: [-3, -1], legB: [-5, -2] },
        { by: 0, bx: 2, hd: 0, jaw: 3, front: { sh: [17, 14], el: [26, 16], hand: [33, 22], claw: 55 }, armFront: true, back: { sh: [21, 17], el: [26, 21], hand: [29, 25], claw: 45 }, legF: [-3, 0], legB: [-4, -1] },
        { by: 2, bx: 1, hd: 1, jaw: 1, front: { sh: [16, 16], el: [24, 21], hand: [32, 26], claw: 22 }, armFront: true, back: { sh: [20, 19], el: [25, 22], hand: [28, 26], claw: 30 } },
        { by: 1, bx: 0, hd: 0, jaw: 0, legF: [0, -1], legB: [0, -1] },
        { by: 1, bx: 0, hd: 0, jaw: 0 },
        {},
      ],
      fx(f, { behind, front }) {
        const claw = ["#649620", "#abe52f", "#f0ff9e"];
        if (f === 3) glint(front, 23, 20, "#649620", "#f0ff9e");
        if (f === 4) for (let i = 0; i < 3; i++) streak(behind, -1 - i * 2, 8 - i, 14 + i * 5, "#8f9b6c", 0.6);
        if (f === 5) for (const r of [8, 11.5, 15]) crescent(behind, 24, 16, 0, r, -85, 45, claw, { thin: 1.4 });
        if (f === 6) {
          for (const r of [8, 11.5, 15]) crescent(behind, 24, 17, 0, r, -40, 55, claw, { thin: 1.4, fade: 0.5 });
          dust(front, 10, 30, 0);
        }
        if (f === 7) dust(front, 10, 30, 1);
      },
    },
    shaman: {
      title: "Phóng lửa ma",
      pad: [2, 28, 10],
      ms: [120, 130, 160, 320, 80, 90, 100, 110, 130, 100],
      hit: [4],
      pose: [
        {},
        { bob: 0, hd: 0, jaw: 0, staff: { top: [27, 10], bot: [26, 35], hand: [26, 20] }, flut: 1, wind: 1 },
        { bob: 0, hd: -1, jaw: 0, staff: { top: [27, 8], bot: [26, 33], hand: [26, 19] }, flame: bigFlame(3, 2), flut: 1.5, wind: 3 },
        { bob: 1, hd: -1, jaw: 1, staff: { top: [27, 7], bot: [26, 32], hand: [26, 19] }, flame: bigFlame(4, 3), flut: 2, wind: 5 },
        { bob: 1, hd: 1, jaw: 1, staff: { top: [31, 14], bot: [22, 33], hand: [27, 22] }, flame: bigFlame(2, 4), flut: 2, wind: 7 },
        { bob: 1, hd: 1, jaw: 1, staff: { top: [32, 16], bot: [22, 33], hand: [28, 23] }, flame: () => {}, flut: 1.5, wind: 1 },
        { bob: 1, hd: 0, jaw: 0, staff: { top: [32, 16], bot: [22, 33], hand: [28, 23] }, flame: () => {}, flut: 1, wind: 2 },
        { bob: 0, hd: 0, jaw: 0, staff: { top: [29, 13], bot: [24, 36], hand: [27, 22] }, flame: bigFlame(1, 5), flut: 0.7, wind: 3 },
        { bob: 0, hd: 0, jaw: 0, staff: { top: [26, 12], bot: [25, 37], hand: [25, 22] }, flame: bigFlame(2, 6) },
        {},
      ],
      fx(f, { front, shot }) {
        if (f === 2) charge(front, 27, 2, 8, f);
        if (f === 3) charge(front, 27, 0, 6, f), glint(front, 19, 17, "#14878f", "#bdffe3");
        if (f === 4) charge(front, 35, 9, 4, f);
        if (!shot) return;
        if (f === 4) stampFx(front, 31, 6, BOLT[0]);
        if (f === 5) stampFx(front, 38, 9, BOLT[1]);
        if (f === 6) stampFx(front, 44, 10, BOLT[0]);
        if (f === 7) stampFx(front, 49, 10, BOLT[1], 0.75), streak(front, 40, 48, 13, "#56279a", 0.6);
        if (f === 8) for (const [x, y, c] of [[54, 11, "E"], [57, 14, "+"], [52, 15, "e"], [59, 10, "="]]) front(x, y, FIRE[c], 0.7);
      },
    },
    hound: {
      title: "Phóng tới đớp",
      pad: [5, 23, 7],
      ms: [120, 100, 130, 240, 80, 80, 90, 170, 90, 80, 100],
      hit: [6],
      dx: [0, 0, 0, 0, 7, 13, 17, 18, 10, 3, 0],
      dy: [0, 0, 0, 0, -6, -6, -2, 0, -4, -1, 0],
      pose: [
        {},
        { bob: 1, hd: 1, jaw: 0, bx: -1, tilt: 1, tail: [[6, 9], [3, 7], [2, 4], [4, 2], [6, 2]] },
        { bob: 2, hd: 1, jaw: 1, bx: -2, tilt: 2, tail: [[6, 9], [3, 7], [1, 4], [1, 1], [3, -1]] },
        { bob: 2, hd: 1, jaw: 2, bx: -3, tilt: 2, tail: [[6, 9], [4, 7], [2, 3], [3, 0], [6, -1]] },
        { bob: 0, hd: -1, jaw: 2, tilt: -1, tail: [[6, 10], [3, 9], [1, 8], [-1, 7], [-3, 5]], feet: { farHind: [3, 17], nearHind: [0, 18], farFore: [28, 18, 21, 17], nearFore: [32, 19, 24, 17] } },
        { bob: 0, hd: 0, jaw: 3, tilt: 0, tail: [[6, 9], [3, 8], [1, 7], [-2, 7], [-4, 6]], feet: { farHind: [1, 15], nearHind: [-1, 16], farFore: [28, 20, 21, 18], nearFore: [32, 21, 24, 18] } },
        { bob: 0, hd: 1, jaw: 0, tilt: 2, bx: 1, tail: [[6, 7], [3, 5], [1, 3], [-1, 2], [-3, 2]], feet: { farHind: [4, 16], nearHind: [2, 17], farFore: [24, 21], nearFore: [27, 21] } },
        { bob: 2, hd: 1, jaw: 1, tilt: 1, feet: { farHind: [10, 21], nearHind: [5, 21], farFore: [22, 21], nearFore: [26, 21] } },
        { bob: 0, hd: 0, jaw: 0, tilt: 0, feet: { farHind: [11, 19], nearHind: [6, 19], farFore: [19, 19], nearFore: [23, 19] } },
        { bob: 1, hd: 0, jaw: 0, tilt: 1 },
        {},
      ],
      fx(f, { behind, front }) {
        if (f === 3) glint(front, 19, 17, "#93123a", "#ffa070");
        if (f === 4 || f === 5) for (let i = 0; i < 3; i++) streak(behind, -12 + f - i, -3, 9 + i * 5, "#ada28c", 0.55);
        if (f === 6) {
          // hai hàm sập lại: tia chớp quanh mõm
          for (const [x, y, dx, dy] of [[33, 12, 1, -1], [34, 16, 1, 0], [33, 19, 1, 1], [28, 21, 0, 1]])
            for (let i = 0; i < 3; i++) front(x + dx * i, y + dy * i, i ? "#f23246" : "#f4e7b0", 1 - i * 0.25);
        }
        if (f === 7) dust(front, 6, 22, 0), dust(front, 27, 22, 0);
        if (f === 8) dust(front, 14, 26, 1);
      },
    },
    ronin: {
      title: "Lướt chém vòng",
      pad: [8, 28, 5],
      ms: [120, 100, 150, 340, 55, 60, 170, 160, 90, 80, 100],
      hit: [5],
      dx: [0, 0, 0, 0, 9, 14, 15, 15, 8, 3, 0],
      dy: [0, 0, 0, 0, 0, 0, 0, 0, -2, -1, 0],
      pose: [
        {},
        { bob: 1, lean: 0, hd: 0, el: [20, 24], hand: [22, 27], weapon: katana(30), front: true, wind: 1 },
        { bob: 3, lean: 1, hd: 0, el: [14, 24], hand: [13, 28], weapon: katana(168, -1.2), legA: [5, 0], legB: [-5, 0], drop: 2, amp: 1, wind: 2 },
        { bob: 3, lean: 1, hd: 0, hat: 1, el: [13, 24], hand: [12, 28], weapon: katana(171, -1.2), legA: [5, 0], legB: [-5, 0], drop: -1, amp: 2, wind: 4 },
        { bob: 2, lean: 4, hd: 1, hat: 1, el: [16, 24], hand: [13, 26], weapon: katana(174, -1.2), legA: [6, 0], legB: [-7, -1], drop: -1, amp: 2, wind: 6 },
        { bob: 1, lean: 4, hd: 0, el: [24, 23], hand: [27, 20], weapon: katana(-26), front: true, legA: [7, 0], legB: [-6, 0], drop: 0, amp: 2, wind: 0 },
        { bob: 1, lean: 3, hd: 0, el: [24, 19], hand: [27, 16], weapon: katana(-66), front: true, legA: [7, 0], legB: [-5, 0], drop: 2, wind: 1 },
        { bob: 2, lean: 2, hd: 1, el: [23, 23], hand: [26, 26], weapon: katana(36), front: true, legA: [6, 0], legB: [-4, 0], drop: 6, amp: 1, wind: 2 },
        { bob: 1, lean: 0, hd: 0, el: [20, 23], hand: [23, 25], weapon: katana(-40), front: true, legA: [3, -1], legB: [-3, -1], wind: 3 },
        { bob: 1, lean: 0, hd: 0 },
        {},
      ],
      fx(f, { behind, front }) {
        const blood = ["#731b35", "#ce4d3f", "#f4e7b0"];
        if (f === 3) {
          glint(front, 20, 14, "#93123a", "#ffa070");
          for (const [x, y] of [[9, 26], [8, 25], [10, 25], [9, 24], [9, 28]]) front(x, y, "#e3edd5", x === 9 && y === 26 ? 1 : 0.75);
        }
        if (f === 4) for (let i = 0; i < 4; i++) streak(behind, -16 + i, 2 + i * 2, 15 + i * 6, i % 2 ? "#a22e39" : "#8d9aa6", 0.7);
        if (f === 5) crescent(behind, 21, 21, 15, 22, 170, -22, blood, { floor: 38 });
        if (f === 6) crescent(behind, 21, 20, 18, 22, 60, -52, blood, { fade: 0.6, floor: 38 });
        if (f === 7) crescent(behind, 21, 23, 17, 20, -40, 40, blood, { fade: 0.5 }), dust(front, 24, 38, 0);
        if (f === 8) dust(front, 24, 40, 1);
      },
    },
  };

  // ---------- dựng khung ----------
  // inPlace: không nướng quãng lao tới vào khung · noShot: không vẽ viên lửa · margin: nới thêm khung (dùng khi xuất)
  function render(m, f, { inPlace = false, noShot = false, margin = 0 } = {}) {
    const A = ATK[m.id], [padL, padR, padT] = A.pad, dy = A.dy?.[f] || 0;
    const ox = padL + margin + (inPlace ? 0 : A.dx?.[f] || 0), oy = padT + margin + (inPlace ? 0 : dy);
    setView({ w: m.w + padL + padR + margin * 2, h: m.h + padT + margin * 2, ox, oy });
    let buf;
    try {
      buf = m.draw("idle", 0, A.pose[f]);
    } finally {
      setView(null);
    }
    // behind: chỉ vẽ vào chỗ trống (nằm sau thân); front: phủ lên trên
    const put = (behind) => (x, y, col, a = 1) => {
      const cx = Math.round(x) + ox, cy = Math.round(y) + oy;
      if (cx < 0 || cy < 0 || cx >= buf.w || cy >= buf.h) return;
      const i = cy * buf.w + cx, p = buf.px[i], pa = p >>> 24, c = hex(col);
      if (behind && pa === 255) return;
      if (pa === 255) buf.px[i] = P.col(P.mix([p & 255, (p >> 8) & 255, (p >> 16) & 255], c, a));
      else buf.px[i] = (((Math.max(pa / 255, a) * 255) << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    A.fx?.(f, { behind: put(true), front: put(false), shot: !noShot });
    return buf;
  }
  const frames = (m) => ({ bufs: ATK[m.id].pose.map((_, f) => render(m, f)), ms: ATK[m.id].ms });

  // sân khấu đòn đánh: mỗi con một ô rộng đúng bằng tầm vung của nó
  function layout() {
    let x = 1;
    const cells = M.LIST.map((m) => {
      const [padL, padR] = ATK[m.id].pad;
      const cell = { x, w: padL + m.w + padR, x0: x + padL };
      x += cell.w + 2;
      return cell;
    });
    return { width: x - 1, cells };
  }
  const stageBg = (id) => {
    const { width, cells } = layout();
    return M.background(id, width, [cells[1].x - 1, cells[3].x - 1]);
  };
  function place(scene, i, sprite, f) {
    const m = M.LIST[i], A = ATK[m.id];
    M.placeAt(scene, m, layout().cells[i].x0, sprite, { padL: A.pad[0], padT: A.pad[2], dx: A.dx?.[f], dy: A.dy?.[f] });
  }

  // lịch phát lặp: các con ra đòn so le, chờ ở thế đứng giữa hai lượt
  const PERIOD = Math.max(...Object.values(ATK).map((a) => a.ms.reduce((x, y) => x + y, 0))) + 700;
  function frameAt(i, t) {
    const ms = ATK[M.LIST[i].id].ms;
    let left = (((t - i * 330) % PERIOD) + PERIOD) % PERIOD;
    for (let f = 0; f < ms.length; f++) if ((left -= ms[f]) < 0) return f;
    return 0;
  }

  M.attack = { ATK, render, frames, layout, stageBg, place, frameAt, PERIOD, BOLT, FIRE, hex };
  if (typeof module !== "undefined") module.exports = M;
})(typeof window !== "undefined" ? window : globalThis);
