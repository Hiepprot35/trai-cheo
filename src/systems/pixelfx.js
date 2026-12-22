// Phát hiệu ứng pixelfx (src/vendor/pixelfx) trong scene Phaser: mỗi lần phát vẽ vào một canvas texture riêng.
import { createFrame, clearFrame, createFx, composite } from '../vendor/pixelfx/core/index.js';
import { PAL } from '../vendor/pixelfx/core/color.js';
import * as collectBurst from '../vendor/pixelfx/fx/pickups/collect-burst.js';
import * as bluntHit from '../vendor/pixelfx/fx/impacts/blunt-hit.js';
import * as poof from '../vendor/pixelfx/fx/spawn/poof.js';
import * as questComplete from '../vendor/pixelfx/fx/ui/quest-complete.js';
import * as confetti from '../vendor/pixelfx/fx/ui/confetti.js';

// lift: tâm hiệu ứng nằm cao hơn gốc bao nhiêu px, để (x, y) truyền vào luôn là tâm nhìn thấy
const FX = {
  harvest: { mod: collectBurst, lift: 30, opts: { palette: PAL.gold } },
  thud: { mod: bluntHit, lift: 0, opts: { height: 8 } },
  poof: { mod: poof, lift: 16 },
  confetti: { mod: confetti, lift: 0 },
  // chữ pixel thiếu dấu tiếng Việt nên viết không dấu
  quest: { mod: questComplete, lift: 0, opts: { text: 'HOAN THANH' }, screen: true },
};

let seq = 0;

export function playFx(scene, name, x = 0, y = 0) {
  const def = FX[name];
  const [w, h] = def.mod.meta.size;
  const [ox, oy] = def.mod.meta.origin;
  const fx = createFx(def.mod, { ...def.opts, x: ox, y: oy, seed: ++seq });
  const frame = createFrame(w, h);
  const key = `pixelfx_${seq}`;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  const pixels = ctx.createImageData(w, h);
  const im = scene.add.image(x, y + def.lift, key).setOrigin(ox / w, oy / h).setDepth(def.screen ? 9e5 : y + 40);

  const follow = () => {
    const cam = scene.cameras.main;
    im.setPosition(Math.round(cam.midPoint.x), Math.round(cam.midPoint.y - cam.displayHeight * 0.22))
      .setScale(Math.min(1, cam.displayWidth / w));
  };
  const draw = () => {
    if (def.screen) follow();
    clearFrame(frame);
    fx.draw(frame);
    composite(frame, pixels.data);
    ctx.putImageData(pixels, 0, 0);
    tex.refresh();
  };
  const stop = () => {
    scene.events.off('update', tick);
    scene.events.off('sleep', stop);
    scene.events.off('shutdown', stop);
    im.destroy();
    scene.textures.remove(key);
  };
  const tick = (_, ms) => {
    fx.update(Math.min(0.05, ms / 1000));
    if (fx.done()) return stop();
    draw();
  };
  draw();
  scene.events.on('update', tick);
  scene.events.once('sleep', stop);
  scene.events.once('shutdown', stop);
}
