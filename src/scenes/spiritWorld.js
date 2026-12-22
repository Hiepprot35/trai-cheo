import { clamp, G, tickClock, texKey } from '../core/data.js';
import { Story, buildSpiritWorldIntroScript, buildSpiritWorldWinScript } from '../systems/story.js';
import { Economy } from '../systems/economy.js';
import { UI, say, setUse, fade, hideComic, openDialogue, openMenu, setWeatherLabel } from '../ui/ui.js';
import { SFX } from '../systems/sfx.js';

// Cảnh Vùng Đất Linh Hồn (Nhà Tắm Dầu - Aburaya) & mini-game đoán đàn lợn bị giam trong chuồng
// Responsive đầy đủ cho cả màn ngang desktop lẫn màn dọc mobile
export class SpiritWorldScene extends Phaser.Scene {
  constructor() {
    super('SpiritWorld');
  }

  preload() {
    if (typeof BGS !== 'undefined' && BGS.bathhouse && !this.textures.exists('bg_bathhouse')) {
      this.load.image('bg_bathhouse', BGS.bathhouse);
    }
    if (typeof HOUSES !== 'undefined') {
      for (let i = 0; i < 4; i++) {
        const k = `animal_pig_f${i}`;
        if (HOUSES[k] && !this.textures.exists(k)) this.load.image(k, HOUSES[k]);
      }
      for (const k of [
        'sa_heads', 'sa_foreman', 'sa_boh', 'sa_radish',
        'sa_noface', 'sa_worker', 'sa_kamaji', 'sa_mouse',
        'sa_lin', 'sa_soot', 'yubaba_full',
      ]) {
        if (HOUSES[k] && !this.textures.exists(k)) this.load.image(k, HOUSES[k]);
      }
    }
  }

  create() {
    this.cameras.main.setBackgroundColor('#00bcd4');
    this.t = 0;
    this.introShown = false;
    this.solved = false;
    this.leaving = false;
    this.pendingIntro = null;
    this.pendingWin = null;
    this.pigs = [];
    this.audience = [];
    this.sparkles = [];
    this.cheoImg = null;
    this.yubaba = null;
    this.isPortrait = false;

    this.bgImg = null;
    if (this.textures.exists('bg_bathhouse')) {
      this.bgImg = this.add.image(0, 0, 'bg_bathhouse').setOrigin(0.5, 0.5).setDepth(0);
    }

    // Lớp chuồng gỗ giam đàn lợn (hàng rào sau nằm dưới lợn, hàng rào trước đè lên lợn)
    this.penBackG = this.add.graphics().setDepth(15);
    this.penFrontG = this.add.graphics().setDepth(900);
    this.fxG = this.add.graphics().setDepth(950);

    this.hintText = this.add.text(0, 0, 'Chạm vào chú lợn trong chuồng để kiểm tra • Bấm E để đoán đáp án', {
      fontFamily: 'ui-monospace, Menlo, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#fff8dc',
      backgroundColor: '#2a1a12cc',
      padding: { x: 10, y: 5 },
      align: 'center',
    }).setOrigin(0.5, 0.5).setDepth(1000);

    // Yubaba toàn thân đứng oai nghiêm sau chuồng lợn
    if (this.textures.exists('yubaba_full')) {
      this.yubaba = this.add.image(0, 0, 'yubaba_full')
        .setOrigin(0.5, 1)
        .setDepth(12)
        .setInteractive({ useHandCursor: true });
      this.yubaba.on('pointerdown', () => {
        if (this.leaving || G.modal) return;
        SFX.play('pet');
        if (this.solved) {
          say('Yubaba: "Hừ! Đồ ranh con may mắn lắm đấy! Mau đưa con chó ham ăn đó biến đi!"', 3600);
        } else {
          say('Yubaba: "Khà khà! Chọn đúng đi Cheehiroo! Không có lượt đoán thứ hai đâu!"', 3600);
        }
      });
    }

    // Khán giả cổ vũ Spirited Away (tỉ lệ chuẩn theo phim trên nền sprite 24–50px)
    const crowdSpec = [
      // Bên trái
      { key: 'sa_heads', name: 'Ba đầu xanh (Kashira)', rx: 0.06, ry: 0.85, mx: 0.09, my: 0.67, sc: 1.00, msc: 0.95, flip: false, quote: 'Ba đầu xanh: "Ò ó! Nhanh đoán đi nào!"' },
      { key: 'sa_boh', name: 'Em bé Boh', rx: 0.14, ry: 0.83, mx: 0.21, my: 0.69, sc: 1.18, msc: 1.10, flip: false, quote: 'Boh: "Oa oa! Cố lên Cheehiroo!"' },
      { key: 'sa_foreman', name: 'Nhân viên áo trắng', rx: 0.22, ry: 0.80, mx: 0.33, my: 0.67, sc: 0.98, msc: 0.92, flip: false, quote: 'Nhân viên: "Nhìn kỹ từng con lợn nhé!"' },
      { key: 'sa_noface', name: 'Vô Diện (Kaonashi)', rx: 0.25, ry: 0.90, mx: 0.12, my: 0.94, sc: 1.18, msc: 1.12, flip: false, quote: 'Vô Diện: "…À… à…" (vỗ tay lặng lẽ)' },
      { key: 'sa_worker', name: 'Chichiyaku', rx: 0.15, ry: 0.95, mx: 0.28, my: 0.95, sc: 0.94, msc: 0.90, flip: false, quote: 'Chichiyaku: "Đừng để bị lừa nha cô bé!"' },
      { key: 'sa_soot', name: 'Bồ Hóng', rx: 0.25, ry: 0.97, mx: 0.42, my: 0.95, sc: 0.68, msc: 0.65, flip: false, quote: 'Bồ Hóng: "Chút chút! ★" (cổ vũ bằng kẹo sao)' },

      // Bên phải
      { key: 'sa_radish', name: 'Thần Củ Cải (Oshira-sama)', rx: 0.77, ry: 0.81, mx: 0.68, my: 0.68, sc: 1.35, msc: 1.25, flip: false, quote: 'Thần Củ Cải: (mỉm cười hiền hậu cổ vũ Cheehiroo)' },
      { key: 'sa_lin', name: 'Lin', rx: 0.88, ry: 0.85, mx: 0.82, my: 0.69, sc: 0.96, msc: 0.92, flip: false, quote: 'Lin: "Nhìn kỹ vào nhé Cheehiroo, đừng để mụ Yubaba lừa!"' },
      { key: 'sa_mouse', name: 'Chuột Boh & chim nhỏ', rx: 0.74, ry: 0.91, mx: 0.92, my: 0.67, sc: 0.72, msc: 0.70, flip: false, quote: 'Chuột Boh: "Chít chít! Tin vào trực giác đi!"' },
      { key: 'sa_kamaji', name: 'Ông Kamaji', rx: 0.86, ry: 0.96, mx: 0.74, my: 0.96, sc: 1.08, msc: 1.02, flip: false, quote: 'Kamaji: "Cố lên cháu gái! 6 cánh tay ông đều ủng hộ cháu!"' },
      { key: 'sa_soot', name: 'Bồ Hóng', rx: 0.74, ry: 0.97, mx: 0.55, my: 0.95, sc: 0.68, msc: 0.65, flip: true, quote: 'Bồ Hóng: "Cố lên nào!"' },
    ];
    this.audience = crowdSpec.map((c, idx) => {
      if (!this.textures.exists(c.key)) return null;
      const im = this.add.image(0, 0, c.key)
        .setOrigin(0.5, 1)
        .setFlipX(c.flip)
        .setInteractive({ useHandCursor: true });
      const entry = { ...c, im, phase: idx * 0.8, hop: 0 };
      im.on('pointerdown', () => {
        if (this.leaving || G.modal) return;
        entry.hop = 0.4;
        SFX.play('pet');
        say(c.quote, 3200);
      });
      return entry;
    }).filter(Boolean);

    // 6 chú lợn bị giam trong chuồng gỗ (uOff: -0.44..+0.44 theo chiều rộng chuồng, vOff: 0.25..0.90 theo chiều cao chuồng)
    const initPigs = [
      { id: 1, name: 'Lợn #1 (Béo ú)', u: -0.34, v: 0.42, sp: 0.22, dir: 1 },
      { id: 2, name: 'Lợn #2 (Ham ngủ)', u: -0.10, v: 0.62, sp: 0.16, dir: -1 },
      { id: 3, name: 'Lợn #3 (Đuôi xoắn)', u: 0.16, v: 0.38, sp: 0.24, dir: 1 },
      { id: 4, name: 'Lợn #4 (Mũi hồng)', u: 0.32, v: 0.68, sp: 0.18, dir: -1 },
      { id: 5, name: 'Lợn #5 (Chân ngắn)', u: -0.24, v: 0.82, sp: 0.17, dir: 1 },
      { id: 6, name: 'Lợn #6 (Ủn ỉn)', u: 0.08, v: 0.86, sp: 0.20, dir: -1 },
    ];
    const hasPigTex = this.textures.exists('animal_pig_f0');
    this.pigs = initPigs.map((p, idx) => {
      const im = this.add.image(0, 0, hasPigTex ? 'animal_pig_f0' : '__DEFAULT')
        .setOrigin(0.5, 1)
        .setInteractive({ useHandCursor: true });
      im.on('pointerdown', () => this.onPickPig(p));
      return {
        ...p,
        im,
        uOff: p.u,
        hop: 0,
        ft: idx * 0.7,
        lastFrame: -1,
        timer: 1.2 + idx * 0.5,
      };
    });

    // Bé Chẻo thật sẽ chạy ra từ cổng Nhà Tắm Dầu khi Cheehiroo đoán đúng!
    const dogSpr = dogSprite('walk', 'down', 0, 1, true, true, 0);
    this.cheoImg = this.add.image(0, 0, texKey(this, dogSpr.c))
      .setOrigin(0.5, 1)
      .setVisible(false)
      .setDepth(920);
    this.cheoProg = 0;

    this.layout();
    this.scale.on('resize', () => {
      if (!this.scene.isActive('SpiritWorld')) return;
      this.layout();
    });

    this.events.on('wake', () => this.onEnter());
    this.onEnter();
  }

  onEnter() {
    this.t = 0;
    this.introShown = false;
    this.solved = false;
    this.leaving = false;
    this.pendingIntro = null;
    this.pendingWin = null;
    this.cheoProg = 0;
    this.sparkles = [];
    if (this.cheoImg) this.cheoImg.setVisible(false);
    for (const p of this.pigs) {
      p.im.setVisible(true).setAlpha(1);
      p.hop = 0;
    }

    hideComic();
    UI.sceneName = 'Vùng Đất Linh Hồn • Nhà Tắm Dầu';
    setWeatherLabel('Nắng trong xanh');
    SFX.setAmbient('breeze');

    UI.act = k => {
      if (k === 'use') {
        if (this.solved) this.returnToWorld();
        else this.openGuessMenu();
      }
    };
    UI.nextWeather = () => say('Ở Vùng Đất Linh Hồn trời lúc nào cũng trong veo!', 2400);
    UI.openTrain = () => {
      if (this.leaving) return;
      openMenu([
        { name: 'Trại Chẻo (Nhà)', desc: 'Quay về nông trại & chuồng các bé Chẻo', scene: 'World' },
        { name: 'Vùng Đất Linh Hồn (Thị trấn)', desc: 'Quay lại Nhà Tắm Dầu, Phố Chợ & Ga Trên Nước', scene: 'SpiritedTown' },
      ], it => {
        if (this.leaving) return;
        this.leaving = true;
        SFX.play('door');
        G.from = it.scene === 'World' ? 'flight' : null;
        fade(() => this.scene.switch(it.scene), 400);
      }, 'Rời Nhà Tắm Dầu (Aburaya)', 'Đi tới');
    };
    UI.openDogShop = () => say('Cứu bé Chẻo trước đã rồi mới nhận nuôi thêm!', 2600);
    UI.openFurnitureShop = () => say('Về Trại Chẻo rồi mới mở Showroom nội thất nhé!', 2600);
    UI.cancelDecor = () => false;
    UI.goScene = key => {
      if (!key || key === 'SpiritWorld' || this.leaving) return;
      this.leaving = true;
      G.from = key === 'World' ? 'flight' : null;
      fade(() => this.scene.switch(key));
    };

    setUse('Đoán bé Chẻo (E)');
    this.hintText.setVisible(true);
    this.layout();
    say('Tới Nhà Tắm Dầu rồi! Quan sát đàn lợn trong chuồng gỗ nhé!', 3800);
  }

  getPenRect() {
    const w = this.vw || this.scale.width;
    const h = this.vh || this.scale.height;
    if (this.isPortrait) {
      const left = Math.round(w * 0.06);
      const right = Math.round(w * 0.94);
      const top = Math.round(h * 0.72);
      const bottom = Math.round(h * 0.865);
      return { left, right, top, bottom, w: right - left, h: bottom - top };
    }
    const left = Math.round(this.bgLeft + this.bgW * 0.30);
    const right = Math.round(this.bgLeft + this.bgW * 0.70);
    const top = Math.round(this.bgTop + this.bgH * 0.79);
    const bottom = Math.round(this.bgTop + this.bgH * 0.955);
    return { left, right, top, bottom, w: right - left, h: bottom - top };
  }

  drawFence() {
    const back = this.penBackG;
    const front = this.penFrontG;
    back.clear();
    front.clear();

    const { left, right, top, bottom, w, h } = this.getPenRect();
    const postW = clamp(Math.round(w * 0.022), 5, 10);
    const railH = clamp(Math.round(h * 0.06), 4, 8);

    // Nền rơm + bóng bên trong chuồng gỗ
    back.fillStyle(0x3a2414, 0.30);
    back.fillRect(left + 4, top + 4, w - 8, h - 6);
    back.fillStyle(0xd9b35b, 0.68);
    back.fillRect(left + 6, top + 8, w - 12, h - 10);
    back.fillStyle(0xc59a42, 0.65);
    for (let i = 0; i < 16; i++) {
      const sx = left + 12 + ((i * 73) % Math.max(10, Math.round(w - 28)));
      const sy = top + 12 + ((i * 41) % Math.max(10, Math.round(h - 22)));
      back.fillRect(sx, sy, 12, 3);
    }

    // Máng ăn gỗ phía sau chuồng
    const trW = Math.round(w * 0.24);
    const trX = Math.round(left + (w - trW) / 2);
    const trY = Math.round(top + h * 0.07);
    back.fillStyle(0x4a2f1a, 1);
    back.fillRect(trX, trY, trW, 12);
    back.fillStyle(0x805533, 1);
    back.fillRect(trX + 3, trY + 2, trW - 6, 8);
    back.fillStyle(0xe6c36e, 1);
    back.fillRect(trX + 5, trY + 4, trW - 10, 4);

    // Hàng rào gỗ phía sau
    const backPostH = Math.round(h * 0.34);
    back.fillStyle(0x5a361d, 1);
    back.fillRect(left, top - backPostH + 12, w, railH);
    back.fillRect(left, top - backPostH + 12 + Math.round(backPostH * 0.42), w, railH);
    back.fillStyle(0x7c4c28, 1);
    back.fillRect(left, top - backPostH + 12, w, 2);
    back.fillRect(left, top - backPostH + 12 + Math.round(backPostH * 0.42), w, 2);

    const numBackPosts = this.isPortrait ? 5 : 7;
    for (let i = 0; i < numBackPosts; i++) {
      const px = Math.round(left + (w - postW) * (i / (numBackPosts - 1)));
      back.fillStyle(0x462814, 1);
      back.fillRect(px, top - backPostH + 5, postW, backPostH + 4);
      back.fillStyle(0x704322, 1);
      back.fillRect(px + 2, top - backPostH + 7, Math.max(2, postW - 4), backPostH - 2);
    }

    // Hai cạnh trái / phải chuồng
    front.lineStyle(postW, 0x5c361c, 1);
    front.strokeRect(left + postW / 2, top, 1, h);
    front.strokeRect(right - postW / 2, top, 1, h);

    // Hàng rào gỗ phía trước (mở cổng khi solved === true)
    const frontPostH = Math.round(h * 0.42);
    const gateW = Math.round(w * 0.24);
    const gateL = Math.round(left + (w - gateW) / 2);
    const gateR = gateL + gateW;
    const drawRailSeg = (x1, x2) => {
      if (x2 <= x1) return;
      front.fillStyle(0x6e4120, 1);
      front.fillRect(x1, bottom - frontPostH + 6, x2 - x1, railH + 1);
      front.fillRect(x1, bottom - Math.round(frontPostH * 0.46), x2 - x1, railH + 1);
      front.fillStyle(0x9a6437, 1);
      front.fillRect(x1, bottom - frontPostH + 6, x2 - x1, 2);
      front.fillRect(x1, bottom - Math.round(frontPostH * 0.46), x2 - x1, 2);
    };

    if (this.solved) {
      drawRailSeg(left, gateL);
      drawRailSeg(gateR, right);
    } else {
      drawRailSeg(left, right);
      front.fillStyle(0x3a2010, 1);
      front.fillRect(gateL - 2, bottom - frontPostH + 2, 5, frontPostH);
      front.fillRect(gateR - 3, bottom - frontPostH + 2, 5, frontPostH);
      front.fillStyle(0xf5c84c, 1);
      front.fillRect(Math.round((gateL + gateR) / 2) - 4, bottom - Math.round(frontPostH * 0.65), 8, 5);
    }

    const numFrontPosts = this.isPortrait ? 5 : 7;
    for (let i = 0; i < numFrontPosts; i++) {
      const px = Math.round(left + (w - postW) * (i / (numFrontPosts - 1)));
      if (this.solved && px > gateL + 4 && px < gateR - 4) continue;
      front.fillStyle(0x462814, 1);
      front.fillRect(px, bottom - frontPostH, postW, frontPostH + 4);
      front.fillStyle(0x88532a, 1);
      front.fillRect(px + 2, bottom - frontPostH + 2, Math.max(2, postW - 4), frontPostH - 2);
      front.fillStyle(0xb57b46, 1);
      front.fillRect(px + 1, bottom - frontPostH, postW - 2, 3);
    }
  }

  layout() {
    const w = this.scale.width;
    const h = this.scale.height;
    this.vw = w;
    this.vh = h;
    this.isPortrait = h > w || w < 680;

    if (this.bgImg) {
      const src = this.bgImg.texture.getSourceImage();
      const fitScale = Math.max(w / src.width, h / src.height);
      this.bgImg.setPosition(w / 2, h / 2).setScale(fitScale);
      this.bgW = src.width * fitScale;
      this.bgH = src.height * fitScale;
      this.bgLeft = w / 2 - this.bgW / 2;
      this.bgTop = h / 2 - this.bgH / 2;
    } else {
      this.bgW = w;
      this.bgH = h;
      this.bgLeft = 0;
      this.bgTop = 0;
    }

    const pen = this.getPenRect();
    this.pigScale = this.isPortrait
      ? clamp(pen.w / 235, 1.35, 2.2)
      : clamp(this.bgW / 540, 1.5, 2.7);

    // Gợi ý tự xuống dòng gọn trên mobile
    this.hintText.setFontSize(this.isPortrait ? '10px' : '12px');
    this.hintText.setWordWrapWidth(Math.max(200, w - 32), true);
    this.hintText.setPosition(w / 2, this.isPortrait ? Math.max(72, Math.round(h * 0.11)) : Math.max(66, this.bgTop + 38));

    if (this.yubaba) {
      this.yubabaBaseScale = this.isPortrait
        ? clamp(w / 390 * 1.55, 1.35, 2.10)
        : clamp(this.bgH / 280, 1.90, 2.90);
      this.yubabaBaseX = this.isPortrait ? w * 0.50 : this.bgLeft + this.bgW * 0.50;
      this.yubabaBaseY = this.isPortrait ? pen.top - Math.round(pen.h * 0.18) : this.bgTop + this.bgH * 0.77;
      this.yubaba.setScale(this.yubabaBaseScale);
      this.yubaba.setPosition(Math.round(this.yubabaBaseX), Math.round(this.yubabaBaseY));
    }

    this.drawFence();
  }

  spawnGoldBurst(x, y, n = 14) {
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 64;
      this.sparkles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: Math.random() < 0.5 ? 4 : 3,
        col: i % 2 === 0 ? 0xffe066 : 0xffffff,
        life: 0.7 + Math.random() * 0.7,
      });
    }
  }

  getPigPos(pig) {
    const pen = this.getPenRect();
    const px = pen.left + pen.w * (0.5 + pig.uOff);
    const py = pen.top + pen.h * pig.v;
    return { x: px, y: py };
  }

  onPickPig(pig) {
    if (this.solved || this.leaving || G.modal) return;
    pig.hop = 0.45;
    SFX.play('pet');
    const pos = this.getPigPos(pig);
    this.spawnGoldBurst(pos.x, pos.y - 18, 6);
    say(`Ủn ỉn! ${pig.name} chỉ là lợn thật thôi, không phải bé Chẻo đâu! Thử bấm E để chốt đáp án nhé.`, 3200);
  }

  openGuessMenu() {
    if (this.solved || this.leaving || G.modal) return;
    const opts = [
      { name: 'Không có bé Chẻo nào trong đàn lợn này cả!', desc: 'Tin vào trực giác của Cheehiroo như trong Spirited Away', act: 'correct' },
      ...this.pigs.map(p => ({ name: p.name, desc: 'Thử chỉ vào chú lợn này', act: 'pig', pig: p })),
    ];
    openMenu(opts, it => {
      if (it.act === 'correct') {
        this.solvePuzzle();
      } else if (it.pig) {
        this.onPickPig(it.pig);
      }
    }, 'Bé Chẻo đang ở đâu trong đàn lợn?', 'Chọn');
  }

  solvePuzzle() {
    if (this.solved) return;
    this.solved = true;
    this.hintText.setVisible(false);
    setUse('Về Trại Chẻo (E)');
    Story.mark('rescued_cheo_spirited_away', 'rescued');
    Economy.earn(200);
    SFX.play('confetti');
    this.drawFence();

    for (const p of this.pigs) {
      const pos = this.getPigPos(p);
      this.spawnGoldBurst(pos.x, pos.y - 14, 14);
      this.tweens.add({
        targets: p.im,
        alpha: 0,
        y: pos.y - 24,
        duration: 600,
        onComplete: () => p.im.setVisible(false),
      });
    }

    if (this.cheoImg) {
      this.cheoProg = 0;
      this.cheoImg.setVisible(true).setScale(this.pigScale * 1.15);
    }

    this.time.delayedCall(900, () => {
      if (this.leaving) return;
      openDialogue(buildSpiritWorldWinScript(choice => {
        this.pendingWin = choice;
      }), () => {
        if (this.pendingWin === 'return') {
          this.pendingWin = null;
          this.returnToWorld();
        } else {
          this.pendingWin = null;
          say('Bé Chẻo đã an toàn rồi! Bấm E khi muốn quay về Trại Chẻo nhé.', 3800);
        }
      });
    });
  }

  returnToWorld() {
    if (this.leaving) return;
    this.leaving = true;
    G.from = 'flight';
    fade(() => this.scene.switch('World'), 400);
  }

  update(_, ms) {
    const dt = Math.min(0.05, ms / 1000);
    this.t += dt;
    tickClock(dt);

    const w = this.vw || this.scale.width;
    const h = this.vh || this.scale.height;

    if (this.yubaba) {
      const sy = this.yubabaBaseScale * (1 + Math.sin(this.t * 2.4) * 0.02);
      const sx = this.yubabaBaseScale * (1 - Math.sin(this.t * 2.4) * 0.012);
      this.yubaba.setScale(sx, sy);
    }

    // Khán giả Spirited Away tự động đổi layout giữa desktop ngang và mobile dọc
    const audBaseScale = this.isPortrait
      ? clamp(w / 390 * 1.32, 1.10, 1.70)
      : clamp(this.bgH / 320, 1.75, 2.60);
    for (const a of this.audience) {
      a.hop = Math.max(0, a.hop - dt);
      const bob = Math.abs(Math.sin(this.t * 3.0 + a.phase)) * -4;
      const hopY = a.hop > 0 ? -Math.sin((a.hop / 0.4) * Math.PI) * 14 : 0;
      const ax = this.isPortrait ? w * a.mx : this.bgLeft + this.bgW * a.rx;
      const ay = (this.isPortrait ? h * a.my : this.bgTop + this.bgH * a.ry) + bob + hopY;
      const s = this.isPortrait ? a.msc : a.sc;
      a.im.setPosition(Math.round(ax), Math.round(ay))
        .setScale(audBaseScale * s)
        .setDepth(20 + Math.round(ay));
    }

    const hasPigTex = this.textures.exists('animal_pig_f0');
    const pen = this.getPenRect();
    if (!this.solved) {
      for (const p of this.pigs) {
        p.hop = Math.max(0, p.hop - dt);
        p.timer -= dt;
        if (p.timer <= 0) {
          p.timer = 1.4 + Math.random() * 2.2;
          p.dir *= -1;
        }
        p.uOff += p.dir * p.sp * dt;
        if (p.uOff < -0.41) { p.uOff = -0.41; p.dir = 1; }
        if (p.uOff > 0.41) { p.uOff = 0.41; p.dir = -1; }

        p.ft += dt * 7;
        const fi = Math.floor(p.ft) % 4;
        if (hasPigTex && fi !== p.lastFrame) {
          p.lastFrame = fi;
          p.im.setTexture(`animal_pig_f${fi}`);
        }
        const hopY = p.hop > 0 ? -Math.sin((p.hop / 0.45) * Math.PI) * 18 : 0;
        const px = pen.left + pen.w * (0.5 + p.uOff);
        const py = pen.top + pen.h * p.v + hopY;
        p.im.setPosition(Math.round(px), Math.round(py))
          .setScale(this.pigScale)
          .setFlipX(p.dir < 0)
          .setDepth(20 + Math.round(py));
      }
    } else if (this.cheoImg && this.cheoImg.visible) {
      this.cheoProg = Math.min(1, this.cheoProg + dt * 0.9);
      const ease = 1 - Math.pow(1 - this.cheoProg, 3);
      const startY = pen.top - 10;
      const endY = pen.bottom - 4;
      const cy = startY + (endY - startY) * ease - Math.abs(Math.sin(this.t * 8)) * (this.cheoProg < 1 ? 6 : 3);
      const cx = pen.left + pen.w * 0.50;
      const f = Math.floor(this.t * 8) % 4;
      const spr = dogSprite(this.cheoProg < 1 ? 'walk' : 'sit', 'down', this.cheoProg < 1 ? f : 0, 1, true, true, 0);
      this.cheoImg.setTexture(texKey(this, spr.c))
        .setPosition(Math.round(cx), Math.round(cy))
        .setScale(this.pigScale * (0.8 + 0.35 * ease));
    }

    if (Math.random() < 0.14) {
      this.sparkles.push({
        x: Math.random() * w,
        y: h * (0.12 + Math.random() * 0.50),
        vx: (Math.random() - 0.5) * 14,
        vy: -14 - Math.random() * 18,
        size: 3,
        col: Math.random() < 0.5 ? 0xfff8b3 : 0xffffff,
        life: 1.4,
      });
    }
    const fg = this.fxG;
    fg.clear();
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life -= dt;
      if (s.life <= 0) { this.sparkles.splice(i, 1); continue; }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      fg.fillStyle(s.col, Math.min(1, s.life / 0.6));
      fg.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }

    if (!this.introShown && this.t >= 0.8 && !G.modal && !this.leaving) {
      this.introShown = true;
      openDialogue(buildSpiritWorldIntroScript(choice => {
        this.pendingIntro = choice;
      }), () => {
        if (this.pendingIntro === 'correct') {
          this.pendingIntro = null;
          this.solvePuzzle();
        } else {
          this.pendingIntro = null;
        }
      });
    }
  }
}
