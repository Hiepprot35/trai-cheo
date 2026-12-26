// WorldScene: sự kiện cốt truyện nổ ra ngoài sân. Gộp vào prototype ở ../world.js.
import { G } from '../../core/data.js';
import { Story } from '../../systems/progress/story.js';
import { say, openDialogue } from '../../ui/ui.js';
import { SFX } from '../../systems/audio/sfx.js';

export const storyMethods = {
  checkTrollCall() {
    const _nearKennelZone = Math.hypot(this.me.x - 488, this.me.y - 1036) < 140 || (this.me.x >= 432 && this.me.x <= 560 && this.me.y >= 956 && this.me.y <= 1114);
    if (!this._trollCallDone && !Story.hasSeen('beer_friends_done') && !G.modal && !this.beggarSeq && _nearKennelZone) {
      this._trollCallDone = true;
      G.modal = true;
      this.me.moving = false;
      this.me.f = 0;
      SFX.play('ring');
      say('📱 Reng reng… Troll đang gọi điện cho bạn!', 2800);
      this.time.delayedCall(600, () => {
        G.modal = false;
        openDialogue([
          { speaker: '📞 Troll (đang gọi)', sprite: 'lang_troll', text: 'Alo alo!! Bạn đang ở gần chuồng Chẻo hả? Qua QUÁN BIA gấp đi!!' },
          { speaker: '📞 Troll (đang gọi)', sprite: 'lang_troll', text: 'Tao với ông Người dân làng gốm Bát Tràng đang ngồi bàn nhậu giữa quán rồi, làm mấy cốc rồi mà thiếu bạn buồn quá!' },
          {
            speaker: '📞 Troll (đang gọi)', sprite: 'lang_troll',
            text: 'Quán ở dãy ba nhà liền nhau trên đồi, ngay phía trên quán cà phê ấy! Leo thang gỗ lên là thấy biển “QUÁN BIA”. Qua uống giải sầu ngay nhé?',
            choices: [
              {
                label: 'Chốt! Mình qua Quán Bia ngay!',
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Ok luôn! Đợi mình 1 phút, mình phi qua Quán Bia ngay!' },
                  { speaker: '📞 Troll (đang gọi)', sprite: 'lang_troll', text: 'Ngon lành! Tụi tao giữ chỗ sẵn ở bàn nhậu giữa quán rồi nha! *Tút… tút…*' },
                ],
              },
              {
                label: 'Đang ngắm Chẻo xíu rồi qua',
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Đợi mình ngắm mấy bé Chẻo một tí rồi qua liền!' },
                  { speaker: '📞 Troll (đang gọi)', sprite: 'lang_troll', text: 'Nhanh nha, đến muộn là phạt uống bù đấy! Lên đồi phía trên quán cà phê là thấy nha! *Tút… tút…*' },
                ],
              },
            ],
          },
        ], () => {
          say('🍺 Nhiệm vụ: Ghé Quán Bia (trên đồi, phía trên quán cà phê) gặp Troll & Bát Tràng!', 5200);
        });
      });
    }
  },
};
