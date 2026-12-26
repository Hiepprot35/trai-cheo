// Sự kiện quán bia: hai người bạn nhờ chụp ảnh, anh phục vụ mang hoá đơn, chia ba tiền.
// ShopScene giữ một đối tượng này suốt ván; reset() mỗi lần vào quán.
import { G } from '../../core/data.js';
import { Economy } from '../../systems/progress/economy.js';
import { Quests } from '../../systems/progress/quest.js';
import { Story } from '../../systems/progress/story.js';
import { SFX } from '../../systems/audio/sfx.js';
import { say, setUse, openMenu, openDialogue } from '../../ui/ui.js';
import { Actor, CHAR_SCALE } from '../../engine/Actor.js';

export class BeerEvent {
  constructor(scene) {
    this.scene = scene;
    this.billPaid = false;
    this.photoDone = false;
    this.stage = '';
    this.photoMode = false;
    this.photoWaitT = 0;
    this.photoFlashT = 0;
    this.waiter = null;
    this.camG = scene.add.graphics().setDepth(9.6e5);
    this.flashRect = scene.add.rectangle(0, 0, 1, 1, 0xffffff, 0).setScrollFactor(0).setDepth(9.8e5);
  }
  reset() {
    this.photoMode = false;
    if (this.waiter) { this.waiter.a.im.destroy(); this.waiter.a.sh.destroy(); this.waiter = null; }
    this.photoFlashT = 0;
    this.photoWaitT = 0;
    this.stage = this.billPaid ? 'done' : (this.photoDone ? 'order' : '');
    this.camG.clear();
    this.flashRect.setAlpha(0);
  }
  // đang chờ gọi bia ở quầy
  get ordering() { return this.scene.shop.id === 'beer' && this.stage === 'order'; }
  update(dt) {
    this.updateWaiter(dt);
    this.drawPhoto(dt);
  }
  startPhoto() {
    this.photoMode = true;
    this.photoWaitT = 0;
    const ev = (this.scene.npcs || []).filter(n => n.beerEvent);
    for (const n of ev) { n.flip = false; n.hop = 0.28; }
    say('📸 Căn khung rồi bấm E để chụp ảnh cho 2 người họ!', 4200);
  }
  takePhoto() {
    this.photoMode = false;
    this.photoFlashT = 0.42;
    this.photoWaitT = 0.58;
    if (this.camG) this.camG.clear();
    SFX.play('shutter');
    const ev = (this.scene.npcs || []).filter(n => n.beerEvent);
    for (const n of ev) { n.hop = 0.4; this.scene.fx.love(n.x, n.y - 10, 4); }
    setUse(null);
  }
  afterPhoto() {
    this.photoDone = true;
    this.stage = 'order';
    const bt = { speaker: 'Người dân làng gốm Bát Tràng', sprite: 'lang_potter' };
    const tr = { speaker: 'Troll', sprite: 'lang_troll' };
    const me = { speaker: 'Bạn', sprite: 'player' };
    openDialogue([
      { ...bt, text: 'Tách! Ôi cho xem nào… ĐẸP XUẤT SẮC!! Nhìn chẳng ai còn nét áp lực KPI luôn!' },
      { ...tr, text: 'Ê trông ổn áp phết ha! Quá đỉnh!' },
      { ...bt, text: 'Ôi vui quá đi mất… nay chúng ta chụp ảnh như một family nữa!' },
      { ...me, text: 'Chụp xong rồi đó, để mình ngồi thở xíu…' },
      { ...bt, text: 'Ơ kìa, anh phục vụ đang đi tới kìa!' },
    ], () => {
      this.startBill();
    });
  }
  startBill() {
    if (this.waiter) {
      this.waiter.a.im.destroy();
      this.waiter.a.sh.destroy();
    }
    const sx = 272, sy = 142;
    const inPath = [
      { x: 272, y: 166 },
      { x: 324, y: 166 },
      { x: 324, y: 222 },
      { x: 272, y: 222 },
    ];
    const outPath = [
      { x: 324, y: 222 },
      { x: 324, y: 166 },
      { x: 272, y: 166 },
      { x: sx, y: sy },
    ];
    const a = new Actor(this.scene);
    this.waiter = { a, x: sx, y: sy, sx, sy, path: inPath, outPath, wi: 0, state: 'in', hop: 0, phase: 0 };
    say('🧾 Nhân viên quán đang mang hóa đơn lại bàn…', 2600);
  }
  updateWaiter(dt) {
    const bq = this.waiter;
    if (!bq) return;
    bq.hop = Math.max(0, bq.hop - dt);
    const sp = 56 * dt;
    let dy = 0, flip = false, moving = false;
    if (bq.state === 'in' || bq.state === 'out') {
      const target = bq.path[bq.wi];
      if (target) {
        const dx = target.x - bq.x, ddy = target.y - bq.y, d = Math.hypot(dx, ddy);
        if (d > 2) {
          bq.x += (dx / d) * Math.min(d, sp);
          bq.y += (ddy / d) * Math.min(d, sp);
          if (Math.abs(dx) > 0.2) flip = dx < 0;
          moving = true;
          dy = -Math.abs(Math.sin(G.t * 9)) * 1.3;
        } else {
          bq.x = target.x;
          bq.y = target.y;
          bq.wi++;
        }
      } else if (bq.state === 'in') {
        bq.state = 'talk';
        bq.hop = 0.35;
        SFX.play('coin');
        this.scene.fx.love(bq.x, bq.y - 8, 2);
        const w = { speaker: 'Nhân viên quán bia', sprite: 'beer_waiter_i0' };
        const bt = { speaker: 'Người dân làng gốm Bát Tràng', sprite: 'lang_potter' };
        const tr = { speaker: 'Troll', sprite: 'lang_troll' };
        openDialogue([
          { ...w, text: 'Em gửi hóa đơn của bàn mình ạ! Tổng 36 cốc bia hơi với đĩa mồi là 585 Xu nha.' },
          { ...bt, text: 'Ôi nhanh thế! Thôi anh em chia 3 cho gọn nha!' },
          { ...tr, text: 'Chuẩn bài, mỗi người 195 Xu nhé!' },
        ], () => {
          this.openBill(false);
        });
      } else {
        bq.a.im.destroy();
        bq.a.sh.destroy();
        this.waiter = null;
        return;
      }
    }
    if (bq.hop > 0) dy -= Math.sin((bq.hop / 0.35) * Math.PI) * 3;
    const wKey = moving ? `beer_waiter_w${Math.floor(G.t * 8) % 4}` : `beer_waiter_i${Math.floor(G.t * 2) % 2}`;
    if (this.scene.textures.exists(wKey)) {
      if (bq.a.key !== wKey) { bq.a.key = wKey; bq.a.im.setTexture(wKey).setOrigin(0.5, 1); }
      bq.a.im.setFlipX(flip).setScale(CHAR_SCALE).setPosition(Math.round(bq.x), Math.round(bq.y + dy)).setDepth(bq.y);
      bq.a.sh.setPosition(Math.round(bq.x), Math.round(bq.y) - 1).setDisplaySize(14 * CHAR_SCALE, 5 * CHAR_SCALE).setDepth(bq.y - .5);
    } else {
      const frame = moving ? (Math.floor(G.t * 8) % 4) : (Math.floor(G.t * 1.6) % 2);
      const spr = guestSprite(this.scene.shop.keeper?.sprite || 'guy', frame, moving);
      bq.a.set(spr, bq.x, bq.y + dy, spr.width / 2, spr.height - 2, flip, 12);
    }
  }
  openBill(viewOnly = false) {
    const billItems = [
      { name: 'Bát Tràng: 16 cốc bia hơi', desc: '15 Xu × 16 cốc (uống như thuồng luồng!)', price: 240 },
      { name: 'Troll: 19 cốc bia hơi', desc: '15 Xu × 19 cốc (hơn cả Bát Tràng luôn!)', price: 285 },
      { name: 'Bạn: 1 cốc bia hơi', desc: '15 Xu × 1 cốc (mới nhấp môi đúng 1 ly...)', price: 15 },
      { name: 'Nem chua rán & lạc rang', desc: 'Mồi gọi chung cả bàn', price: 45 },
      { name: 'TỔNG BILL: 585 Xu (36 cốc!) → Chia 3', desc: viewOnly ? 'Đã thanh toán phần của bạn: 195 Xu' : 'Mỗi người trả đều 195 Xu (bấm để trả phần mình)', price: 195, pay: true },
    ];
    openMenu(billItems, () => {
      if (viewOnly || this.billPaid) {
        say('🧾 Tổng bill 585 Xu (36 cốc) — đã chia 3, mỗi người 195 Xu!', 4000);
        return;
      }
      const paid = Math.min(195, Economy.coins);
      if (paid > 0) {
        Economy.data.coins -= paid;
        Economy.data.spent = (Economy.data.spent || 0) + paid;
        Economy.save();
      }
      this.billPaid = true;
      this.stage = 'done';
      if (this.waiter) {
        this.waiter.path = this.waiter.outPath;
        this.waiter.wi = 0;
        this.waiter.state = 'out';
      }
      Story.mark('beer_friends_done');
      SFX.play('coin');
      Quests.progress('beer_friends', 1);
      const bt = { speaker: 'Người dân làng gốm Bát Tràng', sprite: 'lang_potter' };
      const tr = { speaker: 'Troll', sprite: 'lang_troll' };
      const me = { speaker: 'Bạn', sprite: 'player' };
      openDialogue([
        { ...me, text: 'Ơ khoan… bill 585 Xu, tận 36 cốc! Mình uống có đúng 1 cốc mà sao lại chia 3 mỗi người 195 Xu?!' },
        { ...bt, text: 'Bạn thân thì ai lại tính toán từng cốc hả bạn! Tình anh em chia đều mới đẹp!' },
        { ...tr, text: 'Chuẩn bài! Lần sau bạn uống 20 cốc đi rồi tụi này… cũng chia 3 tiếp!' },
        { ...me, text: 'Thôi được rồi… coi như đóng học phí tình bạn vậy (-' + paid + ' Xu).' },
      ], () => {
        say(`✅ Hoàn thành nhiệm vụ “Uống bia cùng 2 bạn thân”! Đã trả ${paid} Xu chia 3.`, 5200);
      });
    }, '🧾 HÓA ĐƠN QUÁN BIA — CHIA 3', viewOnly ? 'Xem xong' : 'Chia 3 & trả');
  }
  talk(n) {
    if (this.scene.shop.id === 'beer' && n.beerEvent) {
      n.hop = .35;
      n.flip = this.scene.me.x < n.x;
      n.saidAt = G.t;
      const bt = { speaker: 'Người dân làng gốm Bát Tràng', sprite: 'lang_potter' };
      const tr = { speaker: 'Troll', sprite: 'lang_troll' };
      if (this.stage === 'order') {
        openDialogue([
          { ...bt, text: 'Ơ chưa ra quầy gọi bia à? Cậu ra trước quầy bar bấm E gọi bia đi!' },
          { ...tr, text: 'Nhanh lên không nguội hết bọt giờ, tụi này khát khô cổ rồi!' },
        ]);
        return true;
      }
      if (this.photoDone) {
        let replay = false;
        let showBill = false;
        openDialogue([
          { ...tr, text: 'Lại ghé à? Lần này đừng tin lời ông làng gốm hứa thưởng nữa nha!' },
          {
            ...bt,
            text: 'Ơ hay, nãy là thưởng bằng tinh thần! Bạn muốn làm gì nào?',
            choices: [
              {
                label: 'Xem lại hóa đơn chia 3 (585 Xu)',
                onPick: () => { showBill = true; },
                reply: [{ ...tr, text: 'Cầm chắc tay nhé, đừng sốc trước số cốc nha!' }],
              },
              {
                label: 'Chụp lại cho vui (biết thừa +0 Xu)',
                onPick: () => { replay = true; },
                reply: [{ ...bt, text: 'Tốt lắm! Đứng ra kia giơ máy lên nào!' }],
              },
              {
                label: 'Thôi nghỉ, hết pin rồi!',
                reply: [{ ...tr, text: 'Chuẩn, tỉnh táo rồi đấy! Chúc vui vẻ nha!' }],
              },
            ],
          },
        ], () => {
          if (showBill) this.openBill(true);
          else if (replay) this.startPhoto();
        });
        return true;
      }
      this.scene.fx.love(n.x, n.y - 6, 3);
      openDialogue(n.script, () => {
        this.startPhoto();
      });
      return true;
    }
    return false;
  }
  drawPhoto(dt) {
    if (this.flashRect) {
      const c = this.scene.cameras.main, z = c.zoom || 1;
      this.flashRect.setPosition(c.width / 2, c.height / 2).setSize(c.width / z + 8, c.height / z + 8);
      if (this.photoFlashT > 0) {
        this.photoFlashT = Math.max(0, this.photoFlashT - dt);
        this.flashRect.setAlpha(Math.min(1, (this.photoFlashT / 0.42) * 1.1));
      } else {
        this.flashRect.setAlpha(0);
      }
    }
    if (this.photoWaitT > 0) {
      this.photoWaitT = Math.max(0, this.photoWaitT - dt);
      if (this.photoWaitT === 0) this.afterPhoto();
    }
    if (!this.camG) return;
    this.camG.clear();
    if (!this.photoMode) return;
    const x0 = 208, y0 = 152, x1 = 336, y1 = 216, len = 14;
    this.camG.lineStyle(2, 0xfff6dc, 0.95);
    this.camG.beginPath(); this.camG.moveTo(x0, y0 + len); this.camG.lineTo(x0, y0); this.camG.lineTo(x0 + len, y0); this.camG.strokePath();
    this.camG.beginPath(); this.camG.moveTo(x1 - len, y0); this.camG.lineTo(x1, y0); this.camG.lineTo(x1, y0 + len); this.camG.strokePath();
    this.camG.beginPath(); this.camG.moveTo(x0, y1 - len); this.camG.lineTo(x0, y1); this.camG.lineTo(x0 + len, y1); this.camG.strokePath();
    this.camG.beginPath(); this.camG.moveTo(x1 - len, y1); this.camG.lineTo(x1, y1); this.camG.lineTo(x1, y1 - len); this.camG.strokePath();
    this.camG.lineStyle(1, 0x5ce6a0, 0.85);
    this.camG.strokeRect(264, 178, 16, 16);
    if (Math.floor(G.t * 3) % 2 === 0) {
      this.camG.fillStyle(0xe84a5f, 1);
      this.camG.fillCircle(x0 + 8, y0 + 8, 3);
    }
  }
}
