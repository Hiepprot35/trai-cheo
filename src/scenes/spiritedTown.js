import { clamp, hit, G, input, tickClock, texKey } from '../core/data.js';
import { STW, STH, buildSpiritedTown } from '../maps/spiritedTown.js';
import { Economy } from '../systems/economy.js';
import { UI, say, setUse, fade, hideComic, openDialogue, openMenu, setWeatherLabel } from '../ui/ui.js';
import { SFX } from '../systems/sfx.js';

const SA_AREAS = {
  town: {
    key: 'town',
    title: 'Nhà Tắm Dầu (Aburaya)',
    weather: 'Đêm linh hồn',
    bgKey: 'bg_spirited_town',
    bgsName: 'spirited_town',
    spawn: { x: 480, y: 446, dir: 'up' },
    bounds: { x0: 24, x1: STW - 24, y0: 226, y1: 478 },
    station: { x: 120, y: 458 },
    bathDoor: { x: 480, y: 238 },
  },
  market: {
    key: 'market',
    title: 'Phố Chợ Linh Hồn',
    weather: 'Chạng vạng đèn lồng',
    bgKey: 'bg_spirit_market',
    bgsName: 'spirit_market',
    spawn: { x: 480, y: 344, dir: 'up' },
    bounds: { x0: 24, x1: STW - 24, y0: 278, y1: 418 },
    station: { x: 160, y: 380 },
    bathDoor: null,
    solids: [],
    npcFilter: ['Lin', 'Vô Diện (Kaonashi)', 'Ếch Quản Gia (Aogaeru)', 'Thần Củ Cải (Oshira-sama)', 'Khách Mặt Nạ Cáo', 'Thần Sông', 'Ếch Đầu Bếp', 'Thần Đèn Lồng', 'Khách Mặt Nạ Đỏ', 'Thần Bùn (Ô Uế)'],
    npcPos: {
      'Lin': [266, 290],
      'Vô Diện (Kaonashi)': [648, 304],
      'Ếch Quản Gia (Aogaeru)': [410, 292],
      'Thần Củ Cải (Oshira-sama)': [806, 300],
      'Khách Mặt Nạ Cáo': [524, 344],
      'Thần Sông': [198, 346],
      'Ếch Đầu Bếp': [338, 296],
      'Thần Đèn Lồng': [724, 356],
      'Khách Mặt Nạ Đỏ': [456, 368],
      'Thần Bùn (Ô Uế)': [120, 326],
    },
  },
  railway: {
    key: 'railway',
    title: 'Ga Tàu Trên Nước',
    weather: 'Biển chiều yên ả',
    bgKey: 'bg_sea_railway',
    bgsName: 'sea_railway',
    spawn: { x: 108, y: 392, dir: 'right' },
    bounds: { x0: 16, x1: STW - 16, y0: 360, y1: 448 },
    station: { x: 94, y: 384 },
    bathDoor: null,
    solids: [],
    npcFilter: ['Chihiro (Sen)', 'Vô Diện (Kaonashi)', 'Nhân Viên Nhà Tắm', 'Zeniba', 'Haku (Rồng Nhỏ)', 'Chim Yu-bird', 'Soát Vé Tàu Biển', 'Thần Đèn Lồng'],
    npcPos: {
      'Chihiro (Sen)': [148, 396],
      'Vô Diện (Kaonashi)': [196, 404],
      'Nhân Viên Nhà Tắm': [58, 396],
      'Zeniba': [290, 396],
      'Haku (Rồng Nhỏ)': [420, 390],
      'Chim Yu-bird': [242, 400],
      'Soát Vé Tàu Biển': [346, 394],
      'Thần Đèn Lồng': [510, 398],
    },
  },
  boiler: {
    key: 'boiler',
    title: 'Phòng Lò Hơi Kamaji',
    weather: 'Ấm lửa than hồng',
    bgKey: 'bg_boiler_room',
    bgsName: 'boiler_room',
    spawn: { x: 480, y: 454, dir: 'up' },
    bounds: { x0: 44, x1: STW - 44, y0: 256, y1: 468 },
    station: { x: 480, y: 464 },
    bathDoor: null,
    solids: [{ x: 86, y: 170, w: 138, h: 156 }],
    npcFilter: ['Kamaji', 'Chihiro (Sen)', 'Lin', 'Boh (Bé khổng lồ)', 'Chuột Boh', 'Chim Yu-bird', 'Zeniba', 'Cô Hầu Nhà Tắm', 'Khách Mai Rùa'],
    npcPos: {
      'Kamaji': [500, 312],
      'Chihiro (Sen)': [412, 344],
      'Lin': [606, 336],
      'Boh (Bé khổng lồ)': [734, 378],
      'Chuột Boh': [694, 384],
      'Chim Yu-bird': [776, 384],
      'Zeniba': [826, 338],
      'Cô Hầu Nhà Tắm': [546, 366],
      'Khách Mai Rùa': [348, 368],
    },
  },
};

const SA_DESTS = [
  { name: 'Nhà Tắm Dầu (Aburaya)', desc: 'Sảnh chính, cầu đỏ, Yubaba & Haku', saArea: 'town', iconKey: 'area_spirited_town' },
  { name: 'Phố Chợ Linh Hồn', desc: 'Quầy bánh bao nóng hổi & đèn lồng đỏ', saArea: 'market', iconKey: 'area_spirit_market' },
  { name: 'Ga Tàu Trên Nước', desc: 'Đường ray ngập nước & tàu đỏ phía chân trời', saArea: 'railway', iconKey: 'area_sea_railway' },
  { name: 'Phòng Lò Hơi Kamaji', desc: 'Tủ thuốc thảo mộc, lò than & lũ Bồ Hóng', saArea: 'boiler', iconKey: 'area_boiler_room' },
];

const WORLD_DESTS = [
  { name: 'Trại Chẻo (Nhà)', desc: 'Quay về nông trại & chuồng các bé Chẻo', scene: 'World' },
  { name: 'Văn phòng (Office)', desc: 'Chủ tịch, Trưởng phòng, HRM & bàn làm việc', scene: 'Office' },
];

export class SpiritedTownScene extends Phaser.Scene {
  constructor() {
    super('SpiritedTown');
    this.curArea = 'town';
  }

  preload() {
    if (typeof HOUSES !== 'undefined') {
      for (const k of [
        'sa_chihiro', 'npc_haku', 'sa_noface', 'yubaba_full', 'sa_lin',
        'sa_kamaji', 'sa_boh', 'sa_mouse', 'sa_radish', 'sa_otori',
        'sa_frogman', 'sa_foreman', 'sa_heads', 'sa_worker', 'sa_soot',
        'sa_zeniba', 'sa_river_spirit', 'sa_mask_spirit', 'sa_haku_mini', 'sa_bird',
        'sa_stink', 'sa_train_conductor', 'sa_bath_maid', 'sa_frog_worker',
        'sa_slug_guest', 'sa_daruma_spirit', 'sa_konpeito_spirit',
      ]) {
        if (HOUSES[k] && !this.textures.exists(k)) this.load.image(k, HOUSES[k]);
      }
    }
    if (typeof BGS !== 'undefined') {
      for (const a of Object.values(SA_AREAS)) {
        if (BGS[a.bgsName] && !this.textures.exists(a.bgKey)) {
          this.load.image(a.bgKey, BGS[a.bgsName]);
        }
      }
    }
  }

  create() {
    this.map = buildSpiritedTown();
    this.cameras.main.setBackgroundColor('#121536');
    this.bgImg = this.add.image(0, 0, texKey(this, this.map.bg)).setOrigin(0, 0).setDepth(0);

    this.me = { x: 480, y: 446, dir: 'up', f: 0, ft: 0 };
    this.pSh = this.add.image(this.me.x, this.me.y - 1, 'shadow').setOrigin(0.5, 0.5).setDisplaySize(16, 6).setAlpha(0.35).setDepth(this.me.y - 1);
    this.pIm = this.add.image(this.me.x, this.me.y, 'shadow').setOrigin(0.5, 1).setDepth(this.me.y);
    this.lastPKey = '';

    // Warm lantern glow circles (shown in town)
    this.glows = this.map.glows.map((gl, i) => {
      const col = gl.c === 2 ? 0xff623b : 0xffca6b;
      const gObj = this.add.circle(gl.x, gl.y, gl.r, col, 0.16).setDepth(600).setBlendMode(Phaser.BlendModes.ADD);
      return { gObj, baseR: gl.r, phase: i * 1.1 };
    });

    // Floating golden fireflies / spirits
    this.fireflies = Array.from({ length: 24 }, (_, i) => ({
      im: this.add.rectangle(
        (i * 113 + 31) % STW,
        140 + ((i * 67) % 330),
        2, 2,
        i % 3 === 0 ? 0xfff3b0 : 0xffb36b
      ).setDepth(610).setAlpha(0.8),
      bx: (i * 113 + 31) % STW,
      by: 140 + ((i * 67) % 330),
      sp: 0.6 + (i % 5) * 0.18,
      ph: i * 0.9,
    }));

    // Render all 26 Spirited Away pixel NPCs (repositioned/filtered per area)
    this.npcs = this.map.npcs.map((n, i) => {
      const hasTex = this.textures.exists(n.tex);
      const im = hasTex
        ? this.add.image(n.x, n.y, n.tex).setOrigin(0.5, 1).setScale(n.scale || 1).setDepth(n.y)
        : this.add.rectangle(n.x, n.y - 16, 16, 32, 0xffd070).setDepth(n.y);
      const sh = this.add.image(n.x, n.y - 1, 'shadow').setOrigin(0.5, 0.5).setDisplaySize(n.tex === 'yubaba_full' ? 26 : 16, 5).setAlpha(0.32).setDepth(n.y - 0.5);
      return { ...n, baseX: n.x, baseY: n.y, im, sh, phase: i * 1.13, hop: 0, lineIdx: 0, active: true };
    });

    // Bouncing Susuwatari soot sprites
    this.soots = this.map.soots.map(s => {
      const im = this.textures.exists('sa_soot')
        ? this.add.image(s.x, s.y, 'sa_soot').setOrigin(0.5, 1).setScale(1).setDepth(s.y)
        : this.add.circle(s.x, s.y - 6, 5, 0x1a1414).setDepth(s.y);
      return { ...s, baseX: s.x, baseY: s.y, im };
    });

    this.doorLock = 0.5;
    this.events.on('wake', () => this.arrive());
    this.applyArea(this.curArea || 'town', true);
    this.arrive(true);
  }

  applyArea(areaKey, first = false) {
    const a = SA_AREAS[areaKey] || SA_AREAS.town;
    this.curArea = a.key;
    if (this.textures.exists(a.bgKey)) {
      this.bgImg.setTexture(a.bgKey).setDisplaySize(STW, STH);
    } else {
      this.bgImg.setTexture(texKey(this, this.map.bg)).setDisplaySize(STW, STH);
    }
    this.activeSolids = a.key === 'town' ? this.map.solids : (a.solids || []);
    this.activeBounds = a.bounds;
    this.activeStation = a.station;
    this.activeBathDoor = a.bathDoor;

    this.me.x = a.spawn.x;
    this.me.y = a.spawn.y;
    this.me.dir = a.spawn.dir || 'up';

    const showGlow = a.key === 'town';
    for (const gl of this.glows) gl.gObj.setVisible(showGlow);

    for (const n of this.npcs) {
      const show = a.key === 'town' || (a.npcFilter && a.npcFilter.includes(n.name));
      n.active = !!show;
      n.im.setVisible(n.active);
      n.sh.setVisible(n.active);
      if (n.active) {
        const pos = (a.npcPos && a.npcPos[n.name]) || [n.baseX, n.baseY];
        n.x = pos[0];
        n.y = pos[1];
        n.im.setPosition(n.x, n.y).setDepth(n.y);
        n.sh.setPosition(n.x, n.y - 1).setDepth(n.y - 0.5);
      }
    }

    const boilerSpots = [[256, 372], [312, 396], [286, 434], [358, 382]];
    this.soots.forEach((s, i) => {
      const showSoot = a.key === 'town' || a.key === 'boiler';
      s.im.setVisible(showSoot);
      if (a.key === 'boiler') {
        s.x = boilerSpots[i][0];
        s.y = boilerSpots[i][1];
      } else {
        s.x = s.baseX;
        s.y = s.baseY;
      }
      s.im.setPosition(s.x, s.y).setDepth(s.y);
    });

    UI.sceneName = a.title;
    setWeatherLabel(a.weather);
    const cam = this.cameras.main;
    cam.centerOn(this.me.x, this.me.y);
    if (!first) say(`Đã tới ${a.title}! Bấm E ở cửa/bến hoặc phím T để di chuyển tiếp.`, 3200);
  }

  arrive(first = false) {
    hideComic();
    this.doorLock = 0.6;
    const a = SA_AREAS[this.curArea] || SA_AREAS.town;
    UI.sceneName = a.title;
    setWeatherLabel(a.weather);
    UI.act = k => { if (k === 'use') this.interact(); };
    UI.nextWeather = () => say('Bầu trời Vùng Đất Linh Hồn lúc nào cũng mang màu cổ tích của Ghibli!', 2600);
    UI.openTrain = () => this.openStationMenu();
    UI.getMapInfo = () => ({
      key: 'SpiritedTown',
      title: a.title,
      w: STW,
      h: STH,
      player: { x: this.me.x, y: this.me.y },
      bg: this.textures.exists(a.bgKey) ? this.textures.get(a.bgKey).getSourceImage() : this.map.bg,
      props: [],
      pins: [
        { x: a.station.x, y: a.station.y, label: 'Chuyển khu / Ga Tàu (T)', color: '#2563eb' },
        ...(a.bathDoor ? [{ x: a.bathDoor.x, y: a.bathDoor.y, label: 'Nhà Tắm Dầu (Aburaya)', color: '#dc2626' }] : []),
      ],
    });
    UI.goScene = key => {
      if (!key || key === 'SpiritedTown') return;
      G.from = key === 'World' ? 'flight' : null;
      fade(() => this.scene.switch(key));
    };

    const cam = this.cameras.main;
    cam.setBounds(0, 0, STW, STH);
    const z = clamp(Math.min(this.scale.width / 580, this.scale.height / 330), 1.0, 2.2);
    cam.setZoom(z);
    cam.centerOn(this.me.x, this.me.y);
    if (first) say('Chào mừng đến Vùng Đất Linh Hồn! Bấm phím T (hoặc ra bến tàu bấm E) để sang Phố Chợ, Ga Trên Nước & Phòng Lò Hơi nhé!', 4800);
  }

  nearStation() { return Math.hypot(this.me.x - this.activeStation.x, this.me.y - this.activeStation.y) < 42; }
  nearBathDoor() { return this.activeBathDoor && Math.hypot(this.me.x - this.activeBathDoor.x, this.me.y - this.activeBathDoor.y) < 38; }
  nearNpc() {
    let best = null, bd = 38;
    for (const n of this.npcs) {
      if (!n.active) continue;
      const d = Math.hypot(this.me.x - n.x, this.me.y - n.y);
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }

  openStationMenu() {
    const items = [
      ...SA_DESTS.filter(d => d.saArea !== this.curArea).map(d => ({ name: `Spirited Away: ${d.name}`, desc: d.desc, saArea: d.saArea, iconKey: d.iconKey })),
      ...WORLD_DESTS.map(d => ({ name: d.name, desc: d.desc, scene: d.scene })),
    ];
    openMenu(items, it => {
      SFX.play('door');
      if (it.saArea) return fade(() => this.applyArea(it.saArea));
      G.from = it.scene === 'World' ? 'flight' : null;
      fade(() => this.scene.switch(it.scene));
    }, 'Chuyển khu vực (Spirited Away & Tàu)', 'Đi tới');
  }

  openBathMenu() {
    openMenu([
      { name: 'Xuống Phòng Lò Hơi Kamaji', desc: 'Gặp ông Kamaji 6 tay & lũ Bồ Hóng', saArea: 'boiler', iconKey: 'area_boiler_room' },
      { name: 'Dạo Phố Chợ Linh Hồn', desc: 'Phố đèn lồng đỏ & quầy bánh bao', saArea: 'market', iconKey: 'area_spirit_market' },
      { name: 'Ra Ga Tàu Trên Nước', desc: 'Ngắm biển chiều cùng Chihiro & Zeniba', saArea: 'railway', iconKey: 'area_sea_railway' },
      { name: 'Thử thách Yubaba (Đoán lợn cứu Chẻo)', desc: 'Vào minigame Nhà Tắm Dầu đối đầu với Yubaba', act: 'pig', iconKey: 'area_spirited_town' },
      { name: 'Mua Bánh Bao Linh Hồn (25 Xu)', desc: 'Thơm nóng hổi, hồi tinh thần ở phố đèn lồng', act: 'bun' },
      { name: 'Mua Kẹo Sao Konpeitō (15 Xu)', desc: 'Lũ Bồ Hóng mê tít món này lắm!', act: 'candy' },
    ], it => {
      if (it.saArea) {
        SFX.play('door');
        return fade(() => this.applyArea(it.saArea));
      }
      if (it.act === 'pig') {
        SFX.play('door');
        return fade(() => this.scene.switch('SpiritWorld'));
      }
      const price = it.act === 'bun' ? 25 : 15;
      if (!Economy.spend(price)) return say(`Cần ${price} Xu để mua món này nhé!`, 2400);
      SFX.play('coin');
      say(it.act === 'bun' ? 'Mlem! Bánh bao linh hồn nóng hổi mềm tan trong miệng!' : 'Lũ Bồ Hóng reo hò chạy lại chia nhau kẹo sao Konpeitō!', 3200);
    }, 'Cửa Nhà Tắm Dầu (Aburaya)', 'Chọn');
  }

  interact() {
    if (this.doorLock > 0) return;
    if (this.nearBathDoor()) return this.openBathMenu();
    if (this.nearStation()) return this.openStationMenu();
    const n = this.nearNpc();
    if (!n) return;
    n.hop = 0.4;
    if (n.giftKey && !Economy.hasGift(n.giftKey)) {
      Economy.claimGift(n.giftKey);
      Economy.earn(50);
      SFX.play('coin');
      return openDialogue([
        { speaker: n.name, sprite: n.tex, text: '…À… à… (Vô Diện lặng lẽ tặng bạn một thỏi vàng thật óng ánh! +50 Xu)' },
      ]);
    }
    if (n.isYubaba) {
      return openDialogue([
        {
          speaker: 'Yubaba',
          sprite: n.tex,
          text: n.lines[0],
          choices: [
            { label: 'Thử thách đoán lợn ngay!', onPick: () => fade(() => this.scene.switch('SpiritWorld')) },
            { label: 'Xuống Phòng Lò Hơi Kamaji', onPick: () => fade(() => this.applyArea('boiler')) },
            { label: 'Để lúc khác nhé bà chủ!' },
          ],
        },
      ]);
    }
    const line = n.lines[n.lineIdx % n.lines.length];
    n.lineIdx++;
    SFX.play('pet');
    openDialogue([
      { speaker: n.name, sprite: n.tex, text: line },
    ]);
  }

  update(_t, delta) {
    const dt = Math.min(0.05, delta / 1000);
    G.t += dt;
    tickClock(dt);
    this.doorLock = Math.max(0, this.doorLock - dt);

    const [ix, iy] = input();
    const spd = 84;
    const moving = Math.abs(ix) > 0.05 || Math.abs(iy) > 0.05;
    if (moving) {
      const b = this.activeBounds;
      const nx = clamp(this.me.x + ix * spd * dt, b.x0, b.x1);
      const ny = clamp(this.me.y + iy * spd * dt, b.y0, b.y1);
      if (!hit(this.activeSolids, nx, this.me.y, 6, 4)) this.me.x = nx;
      if (!hit(this.activeSolids, this.me.x, ny, 6, 4)) this.me.y = ny;
      this.me.dir = Math.abs(ix) > Math.abs(iy) ? (ix < 0 ? 'left' : 'right') : (iy < 0 ? 'up' : 'down');
      this.me.ft += dt * 9;
      this.me.f = Math.floor(this.me.ft) % 4;
    } else {
      this.me.f = 0;
    }

    const flip = this.me.dir === 'left';
    const d = (flip || this.me.dir === 'right') ? 'side' : this.me.dir;
    const pKey = `${d}_${this.me.f}_${G.outfit}`;
    if (typeof hero === 'function' && pKey !== this.lastPKey) {
      const ps = hero(d, this.me.f, G.outfit);
      const tk = texKey(this, ps);
      this.pIm.setTexture(tk);
      this.pIm.setScale(ps._s || 1);
      this.lastPKey = pKey;
    }
    this.pIm.setFlipX(flip).setPosition(Math.round(this.me.x), Math.round(this.me.y)).setDepth(this.me.y);
    this.pSh.setPosition(Math.round(this.me.x), Math.round(this.me.y) - 1).setDepth(this.me.y - 0.5);

    const cam = this.cameras.main;
    const z = clamp(Math.min(this.scale.width / 580, this.scale.height / 330), 1.0, 2.2);
    cam.setZoom(z);
    cam.centerOn(
      cam.midPoint.x + (this.me.x - cam.midPoint.x) * Math.min(1, dt * 6),
      cam.midPoint.y + (this.me.y - cam.midPoint.y) * Math.min(1, dt * 6)
    );

    for (const n of this.npcs) {
      if (!n.active) continue;
      n.hop = Math.max(0, n.hop - dt);
      const bob = Math.sin(G.t * 2.2 + n.phase) * 0.8;
      const hopY = n.hop > 0 ? -Math.sin((n.hop / 0.4) * Math.PI) * 5 : 0;
      n.im.setPosition(Math.round(n.x), Math.round(n.y + bob + hopY)).setDepth(n.y);
    }
    for (const s of this.soots) {
      if (!s.im.visible) continue;
      const bounce = Math.abs(Math.sin(G.t * 4.5 + s.phase)) * 4;
      s.im.setPosition(Math.round(s.x), Math.round(s.y - bounce)).setDepth(s.y);
    }
    for (const gl of this.glows) {
      if (!gl.gObj.visible) continue;
      const pulse = 0.92 + Math.sin(G.t * 3.1 + gl.phase) * 0.08;
      gl.gObj.setRadius(gl.baseR * pulse).setAlpha(0.14 + Math.sin(G.t * 2.7 + gl.phase) * 0.04);
    }
    for (const f of this.fireflies) {
      const fx = f.bx + Math.sin(G.t * f.sp + f.ph) * 14;
      const fy = f.by + Math.cos(G.t * f.sp * 0.8 + f.ph) * 8;
      f.im.setPosition(fx, fy).setAlpha(0.35 + Math.abs(Math.sin(G.t * 2 + f.ph)) * 0.5);
    }

    const nNear = this.nearNpc();
    setUse(
      this.nearBathDoor() ? 'Cửa Nhà Tắm Dầu (E)' :
      this.nearStation() ? 'Chuyển khu vực / Ga Tàu (E)' :
      nNear ? `Nói chuyện với ${nNear.name} (E)` :
      null
    );
  }
}
