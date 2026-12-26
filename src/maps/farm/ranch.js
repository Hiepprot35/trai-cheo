// Khu chăn nuôi: năm sân rào gỗ liền nhau, chuồng bò cừu, chuồng gà, máng, rơm, ổ đẻ.
// Ảnh ranch_* và house_* do assets/codixel_farm/bake.cjs sinh.
import { FARM_HOUSES } from './farmHousesData.js';
import { LOG_HOUSES } from './logHousesData.js';

const T = 16;
const TY1 = 68;

// cột ô đầu và cuối của từng sân (rào nằm trên hai cột đó); hai sân cạnh nhau có thể chung cột
const YARDS = [
  { kind: 'dog', label: 'CHẺO', tx0: 27, tx1: 34, ty0: 61 },
  { kind: 'chicken', label: 'GÀ', tx0: 36, tx1: 43, ty0: 59 },
  { kind: 'cow', label: 'BÒ CỪU', tx0: 45, tx1: 56, ty0: 59 },
  { kind: 'pig', label: 'LỢN', tx0: 56, tx1: 62, ty0: 59 },
  { kind: 'capy', label: 'CAPI', tx0: 62, tx1: 68, ty0: 59 },
].map(q => {
  const gtx = q.tx0 + ((q.tx1 - q.tx0 + 1) >> 1);
  return { ...q, ty1: TY1, gtx, gate: { x: gtx * T + 8, y: (TY1 + 1) * T - 1 } };
});

export const RANCH = {
  yards: YARDS,
  // chỗ không cuốc đất được
  area: { x: 27 * T, y: 59 * T, w: (69 - 27) * T, h: (TY1 + 1 - 59) * T },
  // chỗ không để đồ rải ngẫu nhiên
  lot: { x: 420, y: 936, w: 696, h: 180 },
  // vùng đi lại của gia súc trong sân (không lẹm vào chuồng và máng trên)
  pens: [
    { kind: 'cow', x0: 776, x1: 872, y0: 1036, y1: 1080 },
    { kind: 'pig', x0: 920, x1: 984, y0: 1030, y1: 1080 },
    { kind: 'chicken', x0: 600, x1: 660, y0: 1024, y1: 1080 },
    { kind: 'capy', x0: 1016, x1: 1080, y0: 1030, y1: 1080 },
  ],
  // hai chuồng có sẵn (systems/ranchStore.js): máng, ổ đẻ, biển sĩ số; game tự vẽ theo trạng thái
  sites: {
    ranch_coop: { cx: 628, base: 1004, halfW: 36, pen: 'chicken', trough: { x: 674, y: 1046 }, nest: { x: 606, y: 1088 } },
    ranch_barn: { cx: 804, base: 1017, halfW: 52, pen: 'cow', trough: { x: 758, y: 1048 } },
  },
  troughs: [
    { kind: 'cow', name: 'chuồng Bò Cừu', x: 758, y: 1048, tex: 'ranch_hayrack', w: 34 },
    { kind: 'pig', name: 'chuồng Lợn', x: 952, y: 1012, tex: 'prop_trough', w: 36 },
    { kind: 'chicken', name: 'chuồng Gà', x: 674, y: 1046, tex: 'ranch_feeder', w: 24 },
    { kind: 'capy', name: 'chuồng Capi', x: 1048, y: 1012, tex: 'prop_trough', w: 36 },
  ],
};

// công trình có sheet hoạt ảnh (nhà nông trại hoặc nhà làng): cx là giữa, sy là đáy ảnh (chân tường nằm trên đó 5px)
export function addBuilding(props, tex, cx, sy, label) {
  const h = FARM_HOUSES[tex] || LOG_HOUSES[tex];
  const o = { img: { width: h.bodyW, height: h.bodyH }, tex, x: Math.round(cx - h.bodyW / 2), y: sy - h.bodyH, sy, cx, label, isBuildingSign: true };
  props.push(o);
  return o;
}

const PIECE = { ew: 'h', ns: 'v', es: 'nw', sw: 'ne', ne: 'sw', nw: 'se', esw: 'tn', new: 'ts', w: 'post_l', e: 'post_r' };

// mỗi ô rào ghi lại nó nối sang những phía nào, rồi mới chọn mảnh: cột chung hai sân tự ra mảnh ba nhánh
function fenceCells() {
  const cells = new Map();
  const at = (tx, ty) => cells.get(`${tx},${ty}`) || cells.set(`${tx},${ty}`, { tx, ty, dirs: new Set() }).get(`${tx},${ty}`);
  for (const q of YARDS) {
    for (let tx = q.tx0; tx < q.tx1; tx++) for (const ty of [q.ty0, q.ty1]) {
      if (ty === q.ty1 && tx >= q.gtx - 2 && tx <= q.gtx + 1) continue;   // chừa cổng rộng 3 ô
      at(tx, ty).dirs.add('e'); at(tx + 1, ty).dirs.add('w');
    }
    for (let ty = q.ty0; ty < q.ty1; ty++) for (const tx of [q.tx0, q.tx1]) { at(tx, ty).dirs.add('s'); at(tx, ty + 1).dirs.add('n'); }
  }
  return [...cells.values()];
}

// dựng cả khu; trả về máng và vùng đi của gia súc
export function addRanch({ addTex, put, solid, props }) {
  const fixed = o => { o.fixed = true; return o; };
  const ground = (tex, x, y, depth) => { const o = fixed(put(tex, x, y)); o.isGround = true; o.depth = depth; return o; };

  ground('ranch_ground_coop', 640, 1094, -1500);
  ground('ranch_ground_barn', 816, 1094, -1500);
  ground('ranch_ground_pen', 952, 1096, -1500);
  ground('ranch_ground_pen', 1048, 1096, -1500);
  for (const [i, x, y] of [[0, 848, 1076], [1, 656, 1072], [2, 610, 1054], [1, 786, 1090], [0, 968, 1066], [2, 1032, 1074]]) ground(`ranch_straw_${i}`, x, y, -1490);

  for (const { tx, ty, dirs } of fenceCells()) {
    const key = ['n', 'e', 's', 'w'].filter(d => dirs.has(d)).join('');
    const piece = fixed(addTex(`ranch_fence_${PIECE[key]}`, tx * T + 8, ty * T + T));
    piece.mapFence = true;
    piece.solids = [];
    const x = tx * T, y = ty * T, w = dirs.has('w'), e = dirs.has('e'), n = dirs.has('n'), s = dirs.has('s');
    // hộp chặn sát phần gỗ; cọc cổng chặn trọn ô vì cọc nằm sát mép cổng
    if (w || e) { const post = dirs.size === 1; piece.solids.push(solid(post || w ? x : x + 6, y + 6, post || (w && e) ? T : 10, 8)); }
    if (n || s) piece.solids.push(solid(x + 6, n ? y : y + 6, 4, n && s ? T : n ? 14 : 10));
  }
  for (const q of YARDS) { const o = fixed(addTex('ranch_gate_closed', q.gate.x, q.gate.y)); o.gate = true; o.mapFence = true; o.solids = []; o.depth = q.gate.y - 4; }

  // chuồng bò cừu
  addBuilding(props, 'house_barn', 804, 1017).solid = solid(752, 985, 104, 28);
  ground('ranch_shadow_barn', 808, 1020, -1400);
  put('ranch_haystack', 884, 1018, 28, 12);
  put('ranch_bucket', 866, 1032, 10, 8);
  put('ranch_bale', 758, 1020, 20, 10);

  // chuồng gà
  addBuilding(props, 'house_coop', 628, 1004).solid = solid(596, 978, 70, 22);
  ground('ranch_shadow_coop', 632, 1007, -1400);
  put('ranch_waterer', 598, 1070, 10, 8);

  // máng bò và máng gà đổi hình theo lượng thóc nên scenes/world/ranchCare.js vẽ, ở đây chỉ chặn đường
  for (const t of RANCH.troughs) {
    if (t.kind === 'cow' || t.kind === 'chicken') t.solid = solid(Math.round(t.x - t.w / 2), t.y - 8, t.w, 8);
    else put(t.tex, t.x, t.y, t.w, 8);
  }
  return { troughs: RANCH.troughs, pens: RANCH.pens };
}
