// WorldScene: đồ trang trí ngoài sân và dọn chướng ngại. Gộp vào prototype ở ../world.js.
import { clamp } from '../../core/data.js';
import { Economy } from '../../systems/economy.js';
import { OutdoorDecor, OUTDOOR_MAP } from '../../systems/outdoorDecor.js';
import { say, setDecorBar } from '../../ui/ui.js';
import { SFX } from '../../systems/sfx.js';
import { playFx } from '../../systems/pixelfx.js';
import { MapData } from '../../maps/cache.js';
import { PB } from '../../maps/bounds.js';
import { ClearedProps, CLEAR_META } from '../../systems/clearedProps.js';

export const decorMethods = {
  getWorldSolids() {
    return this._worldSolids && this._worldSolids.length ? this._worldSolids : MapData.world.solids;
  },
  rebuildWorldSolids() {
    const cleared = this._clearedSolids;
    const base = cleared && cleared.size ? MapData.world.solids.filter(s => !cleared.has(s)) : MapData.world.solids;
    this._worldSolids = this.outdoorSolids && this.outdoorSolids.length ? [...base, ...this.outdoorSolids] : base;
  },
  decorTargetTile() {
    const minTx = Math.ceil(PB.x0 / 16), maxTx = Math.floor((PB.x1 - 8) / 16);
    const minTy = Math.ceil(PB.y0 / 16), maxTy = Math.floor((PB.y1 - 8) / 16);
    if (this._decorUseMouse && this._decorMouseTile) {
      return { tx: clamp(this._decorMouseTile.tx, minTx, maxTx), ty: clamp(this._decorMouseTile.ty, minTy, maxTy) };
    }
    const d = this.me.dir;
    const dx = d === 'left' ? -16 : d === 'right' ? 16 : 0;
    const dy = d === 'up' ? -14 : d === 'down' ? 14 : 0;
    return {
      tx: clamp(Math.floor((this.me.x + dx) / 16), minTx, maxTx),
      ty: clamp(Math.floor((this.me.y + dy) / 16), minTy, maxTy),
    };
  },
  outdoorFootprint(def, gx, gy) {
    const rw = def?.w || 16, rh = def?.h || 10;
    return { x: gx - rw / 2, y: gy - rh, w: rw, h: rh };
  },
  canPlaceOutdoorAt(def, tx, ty) {
    if (!def) return false;
    const gx = tx * 16 + 8, gy = ty * 16 + 16;
    const fp = this.outdoorFootprint(def, gx, gy);
    if (fp.x < PB.x0 - 8 || fp.x + fp.w > PB.x1 + 8 || fp.y < PB.y0 - 8 || fp.y + fp.h > PB.y1 + 8) return false;
    for (const it of OutdoorDecor.placed()) {
      const odef = OUTDOOR_MAP[it.id];
      if (!odef) continue;
      // Cùng ô luôn chặn nếu cùng tầng (tránh xếp chồng đúng 1 chỗ)
      if (!!odef.walkable === !!def.walkable) {
        if (Math.floor(it.x / 16) === tx && Math.floor((it.y - 4) / 16) === ty) return false;
        const ofp = this.outdoorFootprint(odef, it.x, it.y);
        if (fp.x < ofp.x + ofp.w && fp.x + fp.w > ofp.x && fp.y < ofp.y + ofp.h && fp.y + fp.h > ofp.y) return false;
      }
    }
    if (!def.walkable) {
      for (const s of this.getWorldSolids()) {
        if (fp.x < s.x + s.w && fp.x + fp.w > s.x && fp.y < s.y + s.h && fp.y + fp.h > s.y) return false;
      }
      // bụi rậm không chặn đường nhưng vẫn không đặt đồ đè lên được
      for (const b of this.wildlife?.bushes || []) {
        if (!b.petals && fp.x < b.x + 8 && fp.x + fp.w > b.x - 8 && fp.y < b.y && fp.y + fp.h > b.y - 8) return false;
      }
    }
    return true;
  },
  placeOutdoorAt(tx, ty) {
    const def = OUTDOOR_MAP[this.placingOutId];
    if (!def) return this.cancelOutdoorDecor();
    if (!this.canPlaceOutdoorAt(def, tx, ty)) {
      SFX.play('bad');
      return say('Ô này bị chặn hoặc đã có đồ rồi! Chọn ô khác nhé.', 1800);
    }
    const gx = tx * 16 + 8, gy = ty * 16 + 16;
    const placed = OutdoorDecor.place(this.placingOutId, gx, gy, this.placingOutFlip);
    if (!placed) {
      say('Hết món này trong kho ngoài trời rồi!');
      return this.cancelOutdoorDecor();
    }
    this.renderOutdoorDecor();
    SFX.play('plant');
    this.burst(gx, gy - 8, 3);
    const rem = OutdoorDecor.availableCount(this.placingOutId);
    if (rem <= 0) {
      say(`Đã đặt ${def.name} ra bản đồ!`, 2400);
      this.cancelOutdoorDecor();
    } else {
      say(`Đã đặt ${def.name}! Còn ${rem} món`, 2000);
      setDecorBar(`Đang đặt: ${def.name} (còn ${rem}) • Hướng: ${this.placingOutFlip ? 'Trái' : 'Phải'} • R xoay • Chuột phải thu hồi`, () => this.cancelOutdoorDecor(), [{ label: 'Xoay (R)', onClick: () => this.rotateOutdoorDecor() }, { label: 'Thu hồi', onClick: () => this.startRemoveOutdoor() }]);
    }
  },
  findOutdoorAt(wx, wy, maxd = 26) {
    const list = OutdoorDecor.placed();
    for (let i = list.length - 1; i >= 0; i--) {
      const it = list[i], def = OUTDOOR_MAP[it.id];
      if (!def) continue;
      const hw = def.cat === 'tree' ? 34 : Math.max(18, (def.w || 16) / 2 + 10);
      const hh = def.cat === 'tree' ? 84 : def.cat === 'lamp' ? 48 : Math.max(28, (def.h || 16) + 16);
      if (Math.abs(wx - it.x) <= Math.max(hw, maxd * 0.65) && wy <= it.y + 8 && wy >= it.y - hh) return it;
    }
    let best = null, bd = maxd;
    for (const it of list) {
      const d = Math.hypot(wx - it.x, wy - (it.y - 6));
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  },
  removeOutdoorNear(wx, wy, maxd = 26) {
    const hitItem = this.findOutdoorAt(wx, wy, maxd);
    if (!hitItem) return say('Không có đồ bạn đặt ở ô này!', 1500);
    if (!this._removingOutUids) this._removingOutUids = new Set();
    if (this._removingOutUids.has(hitItem.uid)) return;
    this._removingOutUids.add(hitItem.uid);
    const dx = hitItem.x - this.me.x, dy = hitItem.y - this.me.y;
    if (Math.abs(dx) > Math.abs(dy)) this.me.dir = dx < 0 ? 'left' : 'right';
    else this.me.dir = dy < 0 ? 'up' : 'down';
    this.me.hoeT = this.me.hoeDur;
    SFX.play('hoe');
    const def = OUTDOOR_MAP[hitItem.id];
    const finishRemove = () => {
      this._removingOutUids.delete(hitItem.uid);
      OutdoorDecor.removePlaced(hitItem.uid);
      this.renderOutdoorDecor();
      this.burst(hitItem.x, hitItem.y - 6, 2);
      if (!OutdoorDecor.placed().length) {
        say(`Đã thu hồi ${def ? def.name : 'vật trang trí'}! Không còn món nào đặt ngoài map.`, 2600);
        this.cancelOutdoorDecor();
      } else {
        say(`Đã thu hồi ${def ? def.name : 'vật trang trí'} về kho!`, 2000);
      }
    };
    this.time.delayedCall(220, finishRemove);
  },
  buildFenceMap() {
    const map = new Map();
    for (const it of OutdoorDecor.placed()) {
      const def = OUTDOOR_MAP[it.id];
      if (!def || (!def.autoFence && !def.fenceGroup)) continue;
      const tx = Math.floor(it.x / 16);
      const ty = Math.floor((it.y - 4) / 16);
      map.set(`${tx},${ty}`, def.autoFence || def.fenceGroup);
    }
    return map;
  },
  fenceMaskAt(map, tx, ty) {
    let m = 0;
    if (map.has(`${tx},${ty - 1}`)) m |= 1; // N
    if (map.has(`${tx + 1},${ty}`)) m |= 2; // E
    if (map.has(`${tx},${ty + 1}`)) m |= 4; // S
    if (map.has(`${tx - 1},${ty}`)) m |= 8; // W
    return m;
  },
  // nền đất chỉ nối với ô cùng loại
  tileMaskAt(id, tx, ty) {
    const has = (x, y) => OutdoorDecor.placed().some(it => it.id === id && Math.floor(it.x / 16) === x && Math.floor((it.y - 4) / 16) === y);
    return (has(tx, ty - 1) ? 1 : 0) | (has(tx + 1, ty) ? 2 : 0) | (has(tx, ty + 1) ? 4 : 0) | (has(tx - 1, ty) ? 8 : 0);
  },
  renderOutdoorDecor() {
    for (const s of this.outdoorSprites || []) s.destroy();
    for (const g of this.outdoorGlows || []) g.destroy();
    this.outdoorSprites = [];
    this.outdoorGlows = [];
    this.outdoorSolids = [];
    const curAlpha = this._lastGlowAlpha >= 0 ? this._lastGlowAlpha : 0;
    const fenceMap = this.buildFenceMap();
    for (const it of OutdoorDecor.placed()) {
      const def = OUTDOOR_MAP[it.id];
      if (!def) continue;
      let texKeyName = def.tex;
      let drawX = Math.round(it.x);
      let drawY = Math.round(it.y);
      let drawScale = def.scale || 1;
      let flipX = !!it.flip;
      if (def.autoFence) {
        const tx = Math.floor(it.x / 16);
        const ty = Math.floor((it.y - 4) / 16);
        const mask = this.fenceMaskAt(fenceMap, tx, ty);
        const autoTex = `ff_at_${def.autoFence}_${mask}`;
        if (this.textures.exists(autoTex)) texKeyName = autoTex;
        drawX = tx * 16 + 8;
        drawY = ty * 16 + 16;
        drawScale = 1;
        flipX = false;
      }
      if (def.autoTile) texKeyName = `${def.autoTile}_${this.tileMaskAt(def.id, Math.floor(it.x / 16), Math.floor((it.y - 4) / 16))}`;
      if (!this.textures.exists(texKeyName)) continue;
      const im = this.add.image(drawX, drawY, texKeyName)
        .setOrigin(0.5, 1)
        .setScale(drawScale)
        .setFlipX(flipX)
        .setDepth(def.autoTile ? -1500 : def.walkable ? drawY - 1200 : drawY);
      this.outdoorSprites.push(im);
      if (!def.walkable) {
        this.outdoorSolids.push({ x: Math.round(drawX - def.w / 2), y: Math.round(drawY - def.h), w: def.w, h: def.h });
      }
      if (def.glow && this.glowKeys) {
        const gm = this.add.image(drawX, Math.round(drawY + def.glow.dy), this.glowKeys[def.glow.c || 0])
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(9.1e5)
          .setAlpha(curAlpha)
          .setDisplaySize(def.glow.r * 2, def.glow.r * 2);
        this.outdoorGlows.push(gm);
      }
    }
    this.rebuildWorldSolids();
  },
  startPlacingOutdoor(id) {
    this.builder?.stop();
    this.cancelOutdoorDecor();
    const def = OUTDOOR_MAP[id];
    const rem = OutdoorDecor.availableCount(id);
    if (!def || rem <= 0) return say('Bạn chưa có món này trong kho ngoài trời!');
    if (!this.textures.exists(def.tex)) return say('Không tìm thấy hình ảnh cho món này!');
    this.placingOutId = id;
    this.placingOutFlip = false;
    this.removingOut = false;
    this._decorUseMouse = false;
    const { tx, ty } = this.decorTargetTile();
    this.ghostOut = this.add.image(tx * 16 + 8, ty * 16 + 16, def.tex)
      .setOrigin(0.5, 1)
      .setScale(def.scale || 1)
      .setFlipX(this.placingOutFlip)
      .setAlpha(0.78)
      .setDepth(1e5);
    if (this.decorCursor) this.decorCursor.setVisible(true);
    try { document.body.classList.add('mode-place'); document.body.classList.remove('mode-remove'); } catch {}
    setDecorBar(`Đang đặt: ${def.name} (còn ${rem}) • Hướng: Phải • R xoay • Chuột phải thu hồi`, () => this.cancelOutdoorDecor(), [{ label: 'Xoay (R)', onClick: () => this.rotateOutdoorDecor() }, { label: 'Thu hồi', onClick: () => this.startRemoveOutdoor() }]);
  },
  rotateOutdoorDecor() {
    if (!this.placingOutId) return false;
    this.placingOutFlip = !this.placingOutFlip;
    if (this.ghostOut) this.ghostOut.setFlipX(this.placingOutFlip);
    const def = OUTDOOR_MAP[this.placingOutId];
    const rem = OutdoorDecor.availableCount(this.placingOutId);
    if (def) {
      setDecorBar(
        `Đang đặt: ${def.name} (còn ${rem}) • Hướng: ${this.placingOutFlip ? 'Trái' : 'Phải'} • R xoay • Chuột phải thu hồi`,
        () => this.cancelOutdoorDecor(),
        [{ label: 'Xoay (R)', onClick: () => this.rotateOutdoorDecor() }, { label: 'Thu hồi', onClick: () => this.startRemoveOutdoor() }]
      );
    }
    SFX.play('click');
    return true;
  },
  startRemoveOutdoor() {
    this.cancelOutdoorDecor();
    if (!OutdoorDecor.placed().length) return say('Ngoài map chưa có cây/đèn nào do bạn đặt để thu hồi!');
    this.removingOut = true;
    this.placingOutId = null;
    this._decorUseMouse = false;
    if (this.decorCursor) this.decorCursor.setVisible(true);
    try { document.body.classList.add('mode-remove'); document.body.classList.remove('mode-place'); } catch {}
    setDecorBar('Lại gần & bấm E (hoặc click) để thu hồi • Esc xong', () => this.cancelOutdoorDecor());
  },
  cancelOutdoorDecor() {
    const active = !!(this.placingOutId || this.removingOut);
    if (this.ghostOut) { this.ghostOut.destroy(); this.ghostOut = null; }
    if (this.decorCursor) this.decorCursor.setVisible(false);
    this.placingOutId = null;
    this.placingOutFlip = false;
    this.removingOut = false;
    this._decorUseMouse = false;
    this._decorMouseTile = null;
    try { document.body.classList.remove('mode-place', 'mode-remove'); } catch {}
    setDecorBar('');
    return active;
  },
  nearClearableProp() {
    if (!this.clearableProps || !this.clearableProps.length || this._chopping) return null;
    let best = null, bd = 1e9;
    const fx = this.me.dir === 'left' ? -8 : this.me.dir === 'right' ? 8 : 0;
    const fy = this.me.dir === 'up' ? -8 : this.me.dir === 'down' ? 8 : 0;
    for (const cp of this.clearableProps) {
      const meta = CLEAR_META[cp.kind];
      if (!meta) continue;
      const d = Math.hypot(cp.x - (this.me.x + fx), (cp.y - 6) - (this.me.y + fy));
      if (d <= meta.dist && d < bd) { bd = d; best = { ...cp, label: meta.label }; }
    }
    return best;
  },
  chopProp(cp) {
    if (this._chopping || !cp || !cp.sprite || !cp.sprite.active) return;
    const meta = CLEAR_META[cp.kind];
    if (!meta) return;
    this._chopping = true;
    const dx = cp.x - this.me.x, dy = cp.y - this.me.y;
    if (Math.abs(dx) > Math.abs(dy)) this.me.dir = dx < 0 ? 'left' : 'right';
    else this.me.dir = dy < 0 ? 'up' : 'down';
    this.me.hoeT = this.me.hoeDur;
    this.me.tool = ['tree', 'stump', 'log'].includes(cp.kind) ? 'chop' : 'hoe';
    SFX.play(meta.sfx || 'hoe');
    const ox = cp.sprite.x;
    const isTree = cp.kind === 'tree';
    const fallDir = this.me.x <= cp.x ? 1 : -1;
    // Rung thân cây lúc vung rìu
    this.tweens.add({
      targets: cp.sprite,
      x: ox + 3 * fallDir,
      duration: 45,
      yoyo: true,
      repeat: 3,
      onComplete: () => { if (cp.sprite && cp.sprite.active) cp.sprite.x = ox; },
    });
    const dropWoodLogs = (bx, by, count) => {
      for (let i = 0; i < count; i++) {
        const g = this.add.graphics().setPosition(bx, by).setDepth(9.1e4);
        // Khúc gỗ pixel nhỏ màu nâu viền đậm
        g.fillStyle(0x4a2a12, 1); g.fillRect(-5, -3, 10, 6);
        g.fillStyle(0x8a5a35, 1); g.fillRect(-4, -2, 8, 4);
        g.fillStyle(0xc58a52, 1); g.fillRect(-4, -2, 7, 1);
        g.fillStyle(0xe0b583, 1); g.fillRect(2, -1, 2, 2);
        const side = (i - (count - 1) / 2) * 14 + (Math.random() - 0.5) * 6;
        const tx = bx + side, ty = by + 6 + (Math.random() - 0.5) * 6;
        this.tweens.add({
          targets: g,
          x: tx,
          y: ty - 16,
          rotation: (Math.random() - 0.5) * 1.2,
          duration: 210 + i * 35,
          ease: 'Quad.out',
          onComplete: () => {
            this.tweens.add({
              targets: g,
              y: ty,
              duration: 220,
              ease: 'Bounce.out',
              onComplete: () => {
                this.time.delayedCall(180 + i * 60, () => {
                  if (!g.active || !this.me) { g.destroy(); return; }
                  const sx = g.x, sy = g.y;
                  this.tweens.add({
                    targets: { u: 0 },
                    u: 1,
                    duration: 240,
                    ease: 'Quad.in',
                    onUpdate: tw => {
                      if (!g.active || !this.me) return;
                      const u = tw.getValue();
                      g.setPosition(sx + (this.me.x - sx) * u, sy + (this.me.y - 12 - sy) * u);
                      g.setScale(1 - u * 0.35);
                    },
                    onComplete: () => g.destroy(),
                  });
                });
              },
            });
          },
        });
      }
    };
    const finishClear = () => {
      this._clearedPropIds.add(cp.id);
      ClearedProps.save(this._clearedPropIds);
      if (cp.solid) this._clearedSolids.add(cp.solid);
      this.clearableProps = this.clearableProps.filter(item => item.id !== cp.id);
      this.rebuildWorldSolids();
      if (meta.reward > 0) { Economy.earn(meta.reward); playFx(this, 'coin', cp.x, cp.y - 12); }
      let woodMsg = '';
      if (meta.wood > 0) {
        Economy.addItem('wood', meta.wood);
        dropWoodLogs(isTree ? cp.x + fallDir * 24 : cp.x, cp.y - 6, meta.wood);
        woodMsg = ` +${meta.wood} Gỗ`;
      }
      this._chopping = false;
      const rewMsg = meta.reward > 0 ? ` +${meta.reward} Xu` : '';
      say(`${meta.done}${woodMsg || rewMsg ? ` (${[woodMsg.trim(), rewMsg.trim()].filter(Boolean).join(', ')})` : ''}`, 2400);
    };
    const burstBits = (bx, by, count, cols, spreadX = 28, rise = 16) => {
      for (let i = 0; i < count; i++) {
        const px = bx + (Math.random() - 0.5) * 18;
        const py = by - 6 - Math.random() * 14;
        const col = cols[i % cols.length];
        const sz = Math.random() < 0.5 ? 2 : 3;
        const bit = this.add.rectangle(px, py, sz, sz, col, 1).setDepth(cp.y + 40);
        this.tweens.add({
          targets: bit,
          x: px + (Math.random() - 0.5) * spreadX,
          y: py - Math.random() * rise + 20,
          alpha: 0,
          rotation: (Math.random() - 0.5) * 3,
          duration: 420 + Math.random() * 240,
          ease: 'Quad.out',
          onComplete: () => bit.destroy(),
        });
      }
    };
    this.time.delayedCall(220, () => {
      const cols = meta.cols || [0x8a5a35, 0x4ea84f];
      if (!isTree) {
        burstBits(cp.x, cp.y, 12, cols);
        if (cp.sprite && cp.sprite.active) {
          this.tweens.add({
            targets: cp.sprite,
            alpha: 0,
            scaleX: cp.sprite.scaleX * 0.65,
            scaleY: cp.sprite.scaleY * 0.65,
            duration: 240,
            onComplete: () => cp.sprite.destroy(),
          });
        }
        finishClear();
        return;
      }
      // Vài dăm gỗ bắn ra ở gốc khi mới đốn
      burstBits(cp.x, cp.y - 4, 6, [0x9c6b3f, 0xc79a63, 0x6b4226], 22, 14);
      const sp = cp.sprite;
      if (!sp || !sp.active) { finishClear(); return; }
      const targetAngle = fallDir * 1.52; // ~87° nằm sát mặt đất
      const impactX = cp.x + fallDir * 36;
      const impactY = cp.y - 6;
      // Cây bắt đầu đổ chậm rồi tăng tốc theo trọng lực
      this.tweens.add({
        targets: sp,
        rotation: targetAngle,
        duration: 560,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          // Chạm đất: rung camera nhẹ + tung lá + bụi đất
          this.cameras.main.shake(140, 0.004);
          playFx(this, 'thud', impactX, impactY);
          burstBits(impactX, impactY, 16, cols, 48, 22);
          burstBits(impactX, impactY + 4, 8, [0xd8c9a8, 0xb8a37e, 0x998463], 36, 10);
          // Nảy nhẹ 1 nhịp rồi mờ dần biến mất
          this.tweens.add({
            targets: sp,
            rotation: fallDir * 1.43,
            duration: 65,
            yoyo: true,
            ease: 'Quad.out',
            onComplete: () => {
              this.tweens.add({
                targets: sp,
                alpha: 0,
                duration: 260,
                ease: 'Linear',
                onComplete: () => sp.destroy(),
              });
            },
          });
          finishClear();
        },
      });
    });
  },
};
