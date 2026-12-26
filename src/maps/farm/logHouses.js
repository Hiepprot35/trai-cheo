// Nhà gỗ hoạt ảnh: sheet 8 cột do assets/codixel_log_houses/bake.cjs bake ra.
import { LOG_HOUSES as VILLAGE_HOUSES } from './logHousesData.js';
import { FARM_HOUSES } from './farmHousesData.js';
import { onSceneUpdate } from '../../engine/sceneHooks.js';

const LOG_HOUSES = { ...VILLAGE_HOUSES, ...FARM_HOUSES };

const COLS = 8, DOOR_ROW = 3, LIVE_ROW = 4, LIVE_FPS = 7, DOOR_FPS = 12, NEAR = 36;

// độ lệch ngang của giữa cửa so với giữa nhà
export function doorDx(tex) {
  const h = LOG_HOUSES[tex];
  return h && h.door ? Math.round(h.door.x + h.door.w / 2 - h.fw / 2) : 0;
}

// bản đồ nhỏ vẽ bằng canvas: thay ảnh nhà cũ bằng khung đầu của hàng live
const thumbs = {};
export function mapProps(scene, props) {
  return props.map(p => {
    const h = LOG_HOUSES[p.tex], key = `${p.tex}_sheet`;
    if (!h || !scene.textures.exists(key)) return p;
    if (!thumbs[key]) {
      const c = document.createElement('canvas');
      c.width = h.fw; c.height = h.fh;
      c.getContext('2d').drawImage(scene.textures.get(key).getSourceImage(), 0, LIVE_ROW * h.fh, h.fw, h.fh, 0, 0, h.fw, h.fh);
      thumbs[key] = c;
    }
    return { ...p, img: thumbs[key], x: Math.round(p.x + p.img.width / 2 - h.fw / 2), y: p.sy - h.fh };
  });
}

// cắt sheet thành khung một lần cho mỗi ảnh
function cutFrames(scene, tex) {
  const h = LOG_HOUSES[tex], sheet = scene.textures.get(`${tex}_sheet`);
  if (sheet.has('0')) return;
  for (let i = 0; i < COLS * 5; i++) sheet.add(String(i), 0, (i % COLS) * h.fw, Math.floor(i / COLS) * h.fh, h.fw, h.fh);
  if (h.door) for (let f = 0; f < 4; f++) sheet.add(`door${f}`, 0, f * h.fw + h.door.x, DOOR_ROW * h.fh + h.door.y, h.door.w, h.door.h);
}

// một khung tĩnh của nhà, dùng cho bóng mờ lúc đặt công trình
export function houseFrame(scene, tex) {
  cutFrames(scene, tex);
  return { key: `${tex}_sheet`, frame: String(LIVE_ROW * COLS) };
}

// khung tĩnh vẽ ra canvas, dùng cho danh mục ở xưởng mộc
export function houseThumb(scene, tex) {
  const h = LOG_HOUSES[tex], c = document.createElement('canvas');
  c.width = h.fw; c.height = h.fh;
  c.getContext('2d').drawImage(scene.textures.get(`${tex}_sheet`).getSourceImage(), 0, LIVE_ROW * h.fh, h.fw, h.fh, 0, 0, h.fw, h.fh);
  return c;
}

// đặt nhà theo điểm chân (giữa đáy), trả về null nếu không có nhà gỗ cho tex này
export function addLogHouse(scene, cx, sy, tex) {
  const h = LOG_HOUSES[tex], key = `${tex}_sheet`;
  if (!h || !scene.textures.exists(key)) return null;
  cutFrames(scene, tex);
  const live = `${tex}_live`;
  if (!scene.anims.exists(live)) {
    const frames = Array.from({ length: COLS }, (_, f) => ({ key, frame: String(LIVE_ROW * COLS + f) }));
    scene.anims.create({ key: live, frames, frameRate: LIVE_FPS, repeat: -1 });
  }
  const im = scene.add.sprite(cx, sy, key, String(LIVE_ROW * COLS)).setOrigin(0.5, 1).setDepth(sy);
  im.play({ key: live, startFrame: Math.floor(Math.random() * COLS) });
  const dispose = h.door ? addDoor(scene, im, h, key) : null;
  return { im, bodyH: h.bodyH, bodyW: h.bodyW, dispose };
}

// cửa là một mảnh nhỏ đè lên hàng live, để khói và đèn không khựng khi cửa mở
function addDoor(scene, im, h, key) {
  const x = Math.round(im.x - h.fw / 2) + h.door.x, y = im.y - h.fh + h.door.y;
  const leaf = scene.add.image(x, y, key, 'door0').setOrigin(0).setDepth(im.depth + 0.4).setVisible(false);
  const footX = x + h.door.w / 2, footY = y + h.door.h;
  let level = 0;
  const tick = (time, delta) => {
    const me = scene.me, near = me && Math.hypot(me.x - footX, me.y - footY) < NEAR;
    level = Math.max(0, Math.min(3, level + (near ? 1 : -1) * DOOR_FPS * Math.min(delta, 50) / 1000));
    const f = Math.round(level), col = Number(im.frame.name) % COLS;
    // hàng live lún 1px ở khung 3..6, cửa lún theo
    leaf.setVisible(f > 0 && im.visible && !im.isCropped).setAlpha(im.alpha).setY(y + (col >= 3 && col <= 6 ? 1 : 0));
    if (f > 0 && leaf.frame.name !== `door${f}`) leaf.setFrame(`door${f}`);
  };
  const off = onSceneUpdate(scene, tick);
  const dispose = () => { off(); leaf.destroy(); };
  im.once('destroy', dispose);
  return () => { im.off('destroy', dispose); dispose(); };
}
