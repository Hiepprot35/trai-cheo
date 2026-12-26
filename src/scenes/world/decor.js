// WorldScene: đồ trang trí ngoài sân và dọn chướng ngại. Gộp vào prototype ở ../world.js.
import { G, clamp } from '../../core/data.js';
import { Economy } from '../../systems/progress/economy.js';
import { OutdoorDecor, OUTDOOR_MAP } from '../../systems/placement/outdoorDecor.js';
import { say, setDecorBar } from '../../ui/ui.js';
import { SFX } from '../../systems/audio/sfx.js';
import { MapData } from '../../maps/cache.js';
import { PB } from '../../maps/farm/bounds.js';
import { ClearedProps, CLEAR_META } from '../../systems/farm/clearedProps.js';

// cây mua ở cửa hàng thuộc loại nào; chậu cây khu chợ là đồ bày, không chặt
const plantKind = def => def.cat !== 'tree' || def.id.startsWith('srw_') ? null : def.id.includes('bush') ? 'bush' : def.id.includes('stump') ? 'stump' : 'tree';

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
    this.fx.love(gx, gy - 8, 3);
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
      this.fx.love(hitItem.x, hitItem.y - 6, 2);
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
  // cùng nhóm (mọi loại gạch lát) thì nối liền, không để khe giữa hai loại
  tileMaskAt(id, tx, ty) {
    const group = d => OUTDOOR_MAP[d].group || d;
    const has = (x, y) => OutdoorDecor.placed().some(it => group(it.id) === group(id) && Math.floor(it.x / 16) === x && Math.floor((it.y - 4) / 16) === y);
    return (has(tx, ty - 1) ? 1 : 0) | (has(tx + 1, ty) ? 2 : 0) | (has(tx, ty + 1) ? 4 : 0) | (has(tx - 1, ty) ? 8 : 0);
  },
  renderOutdoorDecor() {
    for (const s of this.outdoorSprites || []) s.destroy();
    for (const g of this.outdoorGlows || []) g.destroy();
    this.outdoorSprites = [];
    this.outdoorGlows = [];
    this.outdoorSolids = [];
    this.layer?.remove(t => t.outdoor !== undefined);
    const curAlpha = this._lastGlowAlpha >= 0 ? this._lastGlowAlpha : 0;
    const fenceMap = this.buildFenceMap(), paved = [];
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
      if (def.autoTile) {
        const tx = Math.floor(it.x / 16), ty = Math.floor((it.y - 4) / 16);
        const key = `${def.autoTile}_${this.tileMaskAt(def.id, tx, ty)}`;
        if (this.textures.exists(key)) paved.push({ img: this.textures.get(key).getSourceImage(), x: tx * 16, y: ty * 16 });
        continue;
      }
      const plant = plantKind(def);
      // bụi đổi lá theo mùa như bụi ngoài rừng; cây mua theo mùa nào thì giữ mùa đó
      const seasonal = /^cx_bush_/.test(def.id) && def.tex.match(/_(\d)$/);
      if (seasonal && this.textures.exists(`cx_bush_${G.season}_${seasonal[1]}`)) texKeyName = `cx_bush_${G.season}_${seasonal[1]}`;
      if (!this.textures.exists(texKeyName)) continue;
      const im = this.add.image(drawX, drawY, texKeyName)
        .setOrigin(0.5, 1)
        .setScale(drawScale)
        .setFlipX(flipX)
        .setDepth(def.walkable ? drawY - 1200 : drawY);
      this.outdoorSprites.push(im);
      // cây mua ở cửa hàng vào chung sổ với cây có sẵn: chặt, rung, mờ, đổi mùa
      if (plant) this.layer.add({
        sprite: im, p: { tex: def.tex }, kind: plant, id: `od_${it.uid}`, x: im.x, y: im.y, choppable: true, outdoor: it.uid,
        occlude: plant !== 'bush' && im.displayHeight >= 30 ? { hw: im.displayWidth * 0.36, h: im.displayHeight } : null,
        season: seasonal ? { prefix: 'cx_bush', idx: +seasonal[1] } : null,
      });
      // bụi đi xuyên được như bụi có sẵn
      if (!def.walkable && plant !== 'bush') {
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
    const paving = this.bakeTiles('od_paving', paved, -1500);
    if (paving) this.outdoorSprites.push(paving);
    this.rebuildWorldSolids();
  },
  // ô nền (gạch lát, đất cuốc) gộp thành một ảnh: để từng ô rời thì ở mức phóng lẻ hở 1 px giữa các ô.
  // tiles: [{ img, x, y }]; trả ảnh đã đặt, hoặc null nếu không có ô nào
  bakeTiles(key, tiles, depth) {
    if (this.textures.exists(key)) this.textures.remove(key);
    if (!tiles.length) return null;
    const xs = tiles.map(t => t.x), ys = tiles.map(t => t.y), x0 = Math.min(...xs), y0 = Math.min(...ys);
    const tex = this.textures.createCanvas(key, Math.max(...xs) - x0 + 16, Math.max(...ys) - y0 + 16);
    for (const t of tiles) tex.context.drawImage(t.img, t.x - x0, t.y - y0);
    tex.refresh();
    return this.add.image(x0, y0, key).setOrigin(0).setDepth(depth);
  },
  startPlacingOutdoor(id) {
    this.builder?.stop();
    this.cancelDemolish();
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
    this.cancelDemolish();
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
    if (this._chopping) return null;
    let best = null, bd = 1e9;
    const fx = this.me.dir === 'left' ? -8 : this.me.dir === 'right' ? 8 : 0;
    const fy = this.me.dir === 'up' ? -8 : this.me.dir === 'down' ? 8 : 0;
    for (const cp of this.layer.list) {
      const meta = cp.choppable && CLEAR_META[cp.kind];
      if (!meta) continue;
      const d = Math.hypot(cp.x - (this.me.x + fx), (cp.y - 6) - (this.me.y + fy));
      if (d <= meta.dist && d < bd) { bd = d; best = { id: cp.id, kind: cp.kind, sprite: cp.sprite, x: cp.x, y: cp.y, solid: cp.solid, outdoor: cp.outdoor, label: meta.label }; }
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
    const isTree = cp.kind === 'tree';
    const fallDir = this.me.x <= cp.x ? 1 : -1;
    const finishClear = () => {
      const thing = this.layer.find(t => t.id === cp.id);
      if (thing?.p) thing.p.gone = true;   // dọn trong phiên này cũng mở đất ngay, như lúc nạp lại
      this.layer.remove(t => t.id === cp.id);
      if (cp.outdoor) {
        // giữ lại ảnh đang đổ, vẽ lại phần còn lại; cây đã chặt thì mất hẳn, không về kho
        this.outdoorSprites = this.outdoorSprites.filter(s => s !== cp.sprite);
        OutdoorDecor.consume(cp.outdoor);
        this.renderOutdoorDecor();
      } else {
        this._clearedPropIds.add(cp.id);
        ClearedProps.save(this._clearedPropIds);
        this.dropSolid(cp.solid);
        this.rebuildWorldSolids();
      }
      if (meta.reward > 0) { Economy.earn(meta.reward); this.fx.coin(cp.x, cp.y - 12); }
      let woodMsg = '';
      if (meta.wood > 0) {
        Economy.addItem('wood', meta.wood);
        this.fx.logs(isTree ? cp.x + fallDir * 24 : cp.x, cp.y - 6, meta.wood);
        woodMsg = ` +${meta.wood} Gỗ`;
      }
      this._chopping = false;
      const rewMsg = meta.reward > 0 ? ` +${meta.reward} Xu` : '';
      say(`${meta.done}${woodMsg || rewMsg ? ` (${[woodMsg.trim(), rewMsg.trim()].filter(Boolean).join(', ')})` : ''}`, 2400);
    };
    this.layer.find(t => t.id === cp.id).clear(this.me.x, meta.cols, finishClear);
  },
  initDecorState() {
    this.outdoorSprites = [];
    this.outdoorGlows = [];
    this.outdoorSolids = [];
    this._worldSolids = MapData.world.solids;
    this.placingOutId = null;
    this.placingOutFlip = false;
    this.removingOut = false;
    this.ghostOut = null;
    this._decorUseMouse = false;
    this._decorMouseTile = null;
    this.decorCursor = this.add.rectangle(0, 0, 16, 16, 0x4ade80, 0.25)
      .setOrigin(0, 0)
      .setStrokeStyle(1, 0x4ade80, 0.95)
      .setDepth(9.5e4)
      .setVisible(false);
  },
};
