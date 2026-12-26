// Đánh nhau trên một map: đòn thường theo chuỗi, kỹ năng có hồi chiêu, đổi vũ khí, máu người chơi.
// J / Space / chuột trái: đánh. K, L, U: kỹ năng. Q: đổi vũ khí.
//   const combat = createCombat(scene, { foes: floor.foes, monsters, spawn });  rồi gọi combat.update(dt)
import { G, keys, hit, clamp } from '../../core/data.js';
import { readText, writeText } from '../../core/storage.js';
import { Economy } from '../../systems/progress/economy.js';
import { SFX } from '../../systems/audio/sfx.js';
import { say, fade } from '../../ui/ui.js';
import { createCombatHud } from '../../ui/combatHud.js';
import { setLevelButton } from '../../ui/vitalsHud.js';
import { Life } from '../../systems/progress/life.js';
import { CHAR_SCALE } from '../../engine/Actor.js';
import { WEAPONS, SKILLS } from './weapons.js';
import { swingFrame, swingFoot } from './weaponSprite.js';
import { combatFx } from './fx.js';
import { Foes } from './foes.js';
import { LEVELS, LEVEL_KEY } from './difficulty.js';

const WEAPON_KEY = 'trai-cheo-weapon-v1';
const INVULN = .7, COMBO_GAP = .5;
const UNIT = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] };
const ATTACK_KEYS = ['j', ' '], SKILL_KEYS = ['k', 'l', 'u'];
const GOLD = ['#1a1005', '#4a3008', '#8c6410', '#d4a22a', '#ffd24a', '#ffe68a', '#fff6cf', '#ffffff'];

export function createCombat(scene, { foes, monsters, spawn }) {
  const me = scene.me;
  let weaponId = WEAPONS[readText(WEAPON_KEY)] ? readText(WEAPON_KEY) : 'sword';
  let invuln = 1.5, step = 0, gap = 0, queued = false, dying = false, swing = null;
  const cooldown = {};
  const weapon = () => WEAPONS[weaponId];
  const savedLevel = () => (LEVELS[readText(LEVEL_KEY)] ? readText(LEVEL_KEY) : 'normal');
  let levelId = savedLevel();

  const foeList = new Foes(scene, foes, monsters, hurt, LEVELS[levelId]);
  const hud = createCombatHud({
    attack: () => attack(),
    skill: i => skill(i),
    nextWeapon,
  });
  const syncHud = () => hud.weapon(weapon().name, weapon().skills.map(id => SKILLS[id]));

  function nextWeapon() {
    if (swing || G.modal) return;
    const ids = Object.keys(WEAPONS);
    weaponId = ids[(ids.indexOf(weaponId) + 1) % ids.length];
    writeText(WEAPON_KEY, weaponId);
    step = 0;
    syncHud();
    say(`Cầm ${weapon().name}`, 1400);
    SFX.play('click');
  }

  function useLevel(id) {
    levelId = id;
    foeList.setLevel(LEVELS[id]);
    showLevel();
  }
  function showLevel() {
    Life.regen = LEVELS[levelId].regen;
    setLevelButton(LEVELS[levelId].name, nextLevel);
  }
  function nextLevel() {
    if (G.modal || dying) return;
    const ids = Object.keys(LEVELS), id = ids[(ids.indexOf(levelId) + 1) % ids.length];
    writeText(LEVEL_KEY, id);
    useLevel(id);
    say(`Độ khó: ${LEVELS[id].name}. Quái trở về chỗ cũ.`, 2000);
    SFX.play('click');
  }

  // quay về phía quái gần nhất trong tầm, khỏi phải canh hướng từng li
  function aim(reach) {
    let best = null, bd = reach * 1.5;
    for (const f of foeList.alive) { const d = Math.hypot(f.x - me.x, f.y - me.y); if (d < bd) { bd = d; best = f; } }
    if (!best) return;
    const dx = best.x - me.x, dy = best.y - me.y;
    me.dir = Math.abs(dx) >= Math.abs(dy) * .8 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
  }

  function start(move, power) {
    aim(move.reach);
    const dir = me.dir || 'down';
    swing = {
      move, dir, t: 0, landed: false, power,
      canvas() {
        const count = HERO_ANIM.rows[move.pose].count;
        return swingFrame(weaponId, move.pose, dir, Math.min(count - 1, Math.floor(this.t / move.time * count)));
      },
      foot: swingFoot(dir),
      scale: CHAR_SCALE * heroScale(),
    };
    me.swing = swing;
    SFX.play('swing');
  }

  const ready = () => !G.modal && !dying && !swing && !me.mounted && !me.sitting && !(me.hoeT > 0);

  function attack() {
    if (swing) { queued = true; return; }
    if (!ready()) return;
    const combo = weapon().combo;
    if (gap <= 0) step = 0;
    const move = combo[step % combo.length];
    step++;
    start(move, move.power);
  }

  function skill(i) {
    const id = weapon().skills[i];
    if (!id || !ready() || cooldown[id] > 0) return;
    cooldown[id] = SKILLS[id].cd;
    step = 0;
    start(SKILLS[id], SKILLS[id].power);
  }

  // khoảng trúng của đòn so với quái; trả hướng đẩy, null nếu trượt
  function reaches(move, dir, f) {
    const dx = f.x - me.x, dy = f.y - me.y, d = Math.hypot(dx, dy) || 1, [ux, uy] = UNIT[dir];
    if (move.shape === 'circle') return d < move.reach + f.half ? [dx / d, dy / d] : null;
    const along = dx * ux + dy * uy, across = Math.abs(dx * uy - dy * ux);
    if (move.shape === 'line') return along > -6 && along < move.reach + f.half && across < move.width + f.half * .5 ? [ux, uy] : null;
    if (d > move.reach + f.half) return null;
    const angle = Math.acos(clamp(along / d, -1, 1)) * 180 / Math.PI;
    return d < 14 || angle <= move.arc / 2 ? [dx / d, dy / d] : null;
  }

  function land() {
    const { move, dir, power } = swing, [ux, uy] = UNIT[dir];
    // gốc hiệu ứng của pixelfx là chân người đánh; đòn theo hướng thì xoay quanh ngực
    const turns = move.shape !== 'circle';
    combatFx(scene, move.fx, me.x, me.y - (turns ? 17 : 0), { dir, depth: dir === 'up' ? me.y - 1 : me.y + 2 });
    let struck = 0;
    for (const f of foeList.alive) {
      const push = reaches(move, dir, f);
      if (!push) continue;
      struck++;
      const amount = Math.round(weapon().damage * power * (.9 + Math.random() * .2));
      const mid = f.y - f.tall / 2;
      combatFx(scene, move.big ? 'crit' : 'spark', f.x, mid, { dir: ux < 0 || push[0] < 0 ? 'left' : 'right', depth: f.y + 20 });
      combatFx(scene, 'number', f.x, f.y - f.tall, { text: String(amount), palette: GOLD, depth: 8.6e5 });
      if (foeList.damage(f, amount, push[0], push[1], move.push, move.stun)) reward(f);
    }
    if (struck) SFX.play('hit');
    if (move.big) scene.cameras.main.shake(160, struck ? .006 : .003);
  }

  function reward(f) {
    Economy.earn(f.stat.coin, 'combat');
    scene.fx.coin(f.x, f.y - f.tall);
  }

  function hurt(amount, fromX) {
    if (invuln > 0 || dying || G.modal) return;
    Life.hurt(amount);
    invuln = INVULN;
    combatFx(scene, 'number', me.x, me.y - 30, { text: `-${amount}`, depth: 8.6e5 });
    combatFx(scene, 'spark', me.x, me.y - 17, { dir: fromX > me.x ? 'left' : 'right', depth: me.y + 20 });
    scene.cameras.main.shake(100, .004);
    SFX.play('hurt');
    if (Life.hp <= 0) die();
  }

  function die() {
    dying = true; cancel();
    say('Kiệt sức rồi! Quay lại cửa vào nghỉ một chút.', 3500);
    fade(() => {
      me.x = spawn.x; me.y = spawn.y; me.dir = spawn.dir || 'up';
      scene.cam(true);
      foeList.resetAll();
      Life.collapse(); invuln = 2; dying = false;
    });
  }

  function cancel() { swing = null; me.swing = null; queued = false; }

  function advance(dt) {
    const { move, dir } = swing;
    swing.t += dt;
    const u = swing.t / move.time;
    if (move.lunge && u > .3 && u < move.hit + .1) {
      const [ux, uy] = UNIT[dir], v = move.lunge / (move.time * (move.hit - .2)) * dt, b = scene.cfg.bounds;
      const nx = me.x + ux * v, ny = me.y + uy * v;
      if (nx > b.x0 && nx < b.x1 && ny > b.y0 && ny < b.y1 && !hit(scene.map.solids, nx, ny, 4, 5)) { me.x = nx; me.y = ny; }
    }
    if (!swing.landed && u >= move.hit) { swing.landed = true; land(); }
    if (u < 1) return;
    const again = queued || ATTACK_KEYS.some(k => keys.has(k));
    cancel();
    gap = COMBO_GAP;
    if (again) attack();
  }

  const onKey = e => {
    if (e.repeat || G.modal || e.target?.closest?.('input, textarea')) return;
    const k = e.key.toLowerCase();
    if (ATTACK_KEYS.includes(k)) attack();
    else if (SKILL_KEYS.includes(k)) skill(SKILL_KEYS.indexOf(k));
    else if (k === 'q') nextWeapon();
  };
  const onPointer = p => { if (p.leftButtonDown() && !G.free) attack(); };
  const enter = () => {
    addEventListener('keydown', onKey);
    invuln = 1.5;
    hud.show(true);
    syncHud();
    // có thể đã đổi mức ở tầng khác
    if (savedLevel() !== levelId) useLevel(savedLevel());
    else showLevel();
  };
  // gỡ phím, bỏ đòn đang dở, ẩn thanh: dùng cả khi cảnh bị tắt hẳn (lúc đó quái đã bị huỷ, không đụng tới)
  const detach = () => {
    removeEventListener('keydown', onKey);
    cancel();
    hud.show(false);
    setLevelButton(null);
    Life.regen = 6;
  };
  // tạm rời map: quái về chỗ
  const leave = () => {
    detach();
    foeList.resetAll();
  };
  scene.input.on('pointerdown', onPointer);
  scene.events.on('wake', enter);
  scene.events.on('sleep', leave);
  scene.events.once('shutdown', () => {
    detach();
    scene.input.off('pointerdown', onPointer);
    scene.events.off('wake', enter);
    scene.events.off('sleep', leave);
  });
  enter();

  return {
    attack, skill, nextWeapon,
    foes: foeList,
    update(dt) {
      if (!dying) {
        if (swing) advance(dt); else gap -= dt;
        foeList.update(dt);
      }
      invuln = Math.max(0, invuln - dt);
      for (const id in cooldown) cooldown[id] = Math.max(0, cooldown[id] - dt);
      scene.meA.im.setAlpha(invuln > 0 && !dying ? .55 + .45 * Math.abs(Math.sin(invuln * 18)) : 1);
      hud.update(weapon().skills.map(id => (cooldown[id] || 0) / SKILLS[id].cd));
    },
  };
}
