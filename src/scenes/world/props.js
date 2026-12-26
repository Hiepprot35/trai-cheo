// WorldScene: nền theo mùa và dựng đạo cụ của bản đồ. Gộp vào prototype ở ../world.js.
import { G, texKey } from '../../core/data.js';
import { addLogHouse } from '../../maps/farm/logHouses.js';
import { MapData } from '../../maps/cache.js';

export const propMethods = {
  initGround() {
    this.groundImg = this.add.image(0, 0, texKey(this, (MapData.world.grounds && MapData.world.grounds[G.season]) || MapData.world.ground)).setOrigin(0).setDepth(-1e4);
    this.applySeasonGround = sk => {
      // nền mùa này chưa tải (hè, thu): tải rồi vẽ lại, trong lúc chờ giữ nền xuân
      if (!HILL_GROUNDS[sk]) loadGround(sk).then(() => { if (this.groundImg.active && G.season === sk) this.applySeasonGround(sk); });
      if (MapData.world.grounds && MapData.world.grounds[sk] && this.groundImg) {
        this.groundImg.setTexture(texKey(this, MapData.world.grounds[sk]));
      }
      this.layer.setSeason(sk);
    };
    if (G.season !== 'spring') this.applySeasonGround(G.season);
  },
  // dựng một đạo cụ của bản đồ (cả công trình người chơi vừa đặt)
  renderProp(p) {
    const signCache = this._signCache || (this._signCache = {});
    const plaqueCanvas = text => signCache[text] || (signCache[text] = (() => {
      const t = pixText(text, '#fff6dc', 6, true);
      const w = t.width + 8, h = 11, [c, g] = mk(w, h);
      R(g, '#2b1d14', 0, 0, w, h);
      R(g, '#7c4c29', 1, 1, w - 2, h - 2);
      R(g, '#a8703f', 1, 1, w - 2, 1);
      g.drawImage(t, 4, 2);
      return c;
    })());
    const isBuildingProp = p => !!(p.isBuildingSign || (p.tex && (p.tex.startsWith('house_'))));
    const inferClearKind = p => {
      if (p.fixed) return null;
      if (p.clearable) return p.clearable;
      if (isBuildingProp(p) || p.isGround) return null;
      const t = p.tex || '';
      if (t.startsWith('ff_at_fence') || t === 'ff_fence_gate') return 'fence';
      if (t === 'lamp_post' || t === 'prop_stone_lantern') return 'lamp';
      if (t === 'fr_bench') return 'bench';
      return 'prop';
    };
    const hasTex = p.tex && this.textures.exists(p.tex);
    const cx = hasTex ? (p.cx ?? Math.round(p.x + p.img.width / 2)) : Math.round(p.x + (p.img ? p.img.width / 2 : 0));
    if (p.gone) return null;
    const clearKind = p.mapFence ? null : inferClearKind(p);
    const kind = p.mapFence ? 'fence' : isBuildingProp(p) ? 'house' : clearKind || 'prop';
    // mọi thứ đứng trên mặt đất đều gỡ được (nhà mua có sổ riêng ở BuildingStore)
    const pid = !p.isGround && p.placed === undefined && p.cafeOf === undefined ? `wp_${p.tex || kind}_${Math.round(cx)}_${Math.round(p.sy)}` : null;
    if (pid && this._clearedPropIds.has(pid)) { this.disableProp(p); return null; }
    const extras = [];
    let im, bodyH = 0;
    const house = p.isBuildingSign ? addLogHouse(this, p.cx ?? cx, p.sy, p.tex) : null;
    if (house) {
      ({ im, bodyH } = house);
      if (p.label) extras.push(this.add.image(cx, p.sy + 4, texKey(this, plaqueCanvas(p.label))).setOrigin(0.5, 0.5).setDepth(p.sy + 2));
    } else if (p.animTree !== undefined && this.textures.exists('cp_trees')) {
      const ak = `cp_tree_${p.animTree}`;
      if (!this.anims.exists(ak)) {
        const frames = [];
        for (let fr = 0; fr < 13; fr++) frames.push({ key: 'cp_trees', frame: fr * 9 + p.animTree });
        this.anims.create({ key: ak, frames, frameRate: 5.5, repeat: -1 });
      }
      im = this.add.sprite(cx, p.sy, 'cp_trees', p.animTree).setOrigin(0.5, 1).setScale(p.scale || 1.08).setDepth(p.sy);
      im.play({ key: ak, startFrame: Math.floor(Math.random() * 13) });
    } else if (hasTex) {
      const initTex = (p.seasonTreeIdx !== undefined && this.textures.exists(`${p.seasonPrefix || 's38'}_${G.season}_${p.seasonTreeIdx}`))
        ? `${p.seasonPrefix || 's38'}_${G.season}_${p.seasonTreeIdx}`
        : p.tex;
      im = this.add.image(cx, p.sy, initTex).setOrigin(0.5, 1).setScale(p.scale || 1).setDepth(p.depth !== undefined ? p.depth : p.sy);
      if (p.label) {
        if (p.isBuildingSign) {
          extras.push(this.add.image(cx, p.sy + 4, texKey(this, plaqueCanvas(p.label))).setOrigin(0.5, 0.5).setDepth(p.sy + 2));
        } else {
          extras.push(this.add.text(cx, p.sy - (p.labelDy || 52), p.label, {
            fontFamily: 'ui-monospace, Menlo, monospace',
            fontSize: '7px',
            fontStyle: 'bold',
            color: '#fff6dc',
            stroke: '#3a2318',
            strokeThickness: 2,
          }).setOrigin(0.5, 0.5).setDepth(p.sy + 1));
        }
      }
    } else {
      im = this.add.image(p.x, p.y, texKey(this, p.img)).setOrigin(0).setDepth(p.sy);
      if (p.sign) extras.push(this.add.text(cx, p.sy - 20, p.sign, { fontFamily: 'ui-monospace, Menlo, monospace', fontSize: '8px', fontStyle: 'bold', color: '#fff6dc', stroke: '#231a14', strokeThickness: 2 }).setOrigin(.5).setDepth(p.sy + 1));
    }
    const tall = !p.isGround && im.displayHeight >= 30 && !/^(ff_at_fence|ranch_|ff_fence_gate$)/.test(p.tex || '');
    const isTree = p.seasonTreeIdx !== undefined || p.animTree !== undefined;
    return (p.thing = this.layer.add({
      sprite: im, p, kind, id: pid, x: cx, y: p.sy, solid: p.solid || null, extras, dispose: house?.dispose,
      // đồ cố định (nhà, rào, công trình) chỉ gỡ bằng búa, để không lỡ tay bấm E
      choppable: !!pid && !!clearKind,
      gate: !!p.gate,
      occlude: tall ? { hw: (house ? house.bodyW : im.displayWidth) * (isTree ? 0.36 : 0.46), h: bodyH || im.displayHeight } : null,
      season: hasTex && p.seasonTreeIdx !== undefined ? { prefix: p.seasonPrefix || 's38', idx: p.seasonTreeIdx } : null,
    }));
  },
};
