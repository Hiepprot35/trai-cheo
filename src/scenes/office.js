import { OW, OH, OSTATION, ORAIL, OSHOPS, WorkLog, WORK_TASKS, SALE_PROMPTS, officePins } from '../maps/interiors/office.js';
import { MapData } from '../maps/cache.js';
import { G } from '../core/data.js';
import { Economy, SHOP_CATALOGS } from '../systems/progress/economy.js';
import { Quests } from '../systems/progress/quest.js';
import { SFX } from '../systems/audio/sfx.js';
import { say, fade, openDeskView } from '../ui/ui.js';
import { StationScene } from './base/StationScene.js';

export class OfficeScene extends StationScene {
  constructor() {
    super('Office', {
      key: 'Office', name: 'Văn phòng', stationName: 'Văn phòng',
      w: OW, h: OH, bg: '#dcebfa', rail: ORAIL, station: OSTATION,
      bounds: { x0: 22, x1: OW - 22, y0: 128, y1: ORAIL - 4 },
      shops: OSHOPS.map(s => {
        if (s.id === 'checkin') return {
          ...s,
          getLabel: () => {
            const w = WorkLog.load();
            if (!w.checkedIn) return 'Chấm công vào ca (E)';
            if (!w.checkedOut) return 'Chấm công ra / Tan ca (E)';
            return 'Xem bảng công hôm nay (E)';
          },
        };
        if (s.id === 'workdesk') return {
          ...s,
          getLabel: () => {
            const w = WorkLog.load();
            if (!w.checkedIn) return 'Ngồi vào bàn ngắm máy tính (E)';
            if (!w.worked) return 'Ngồi ghế làm việc (E)';
            return 'Ngồi lại bàn máy tính (E)';
          },
        };
        return s;
      }),
      fashionTitle: 'Văn phòng',
      shopCatalogs: {
        pantry: { title: 'Pantry cà phê Văn phòng', items: SHOP_CATALOGS.cafe },
      },
      welcome: 'Văn phòng trong toà Golden Palace! Quẹt thẻ chấm công cạnh cửa rồi vào bàn làm việc nhé.',
      getMap: () => MapData.office,
    });
  }
  mapDetail() { return { bg: this.map.bg, props: this.map.props, pins: officePins() }; }
  useShop(sh) {
    if (sh.id === 'exit') {
      SFX.play('door');
      G.from = 'office';           // phố Golden Palace đặt người trước cửa sảnh
      fade(() => this.scene.switch('HanoiStreet'));
      return true;
    }
    if (sh.id === 'yep') {
      SFX.play('door');
      fade(() => this.scene.switch('Yep'));
      return true;
    }
    if (sh.id === 'checkin') {
      const w = WorkLog.load();
      if (!w.checkedIn) {
        const res = WorkLog.checkIn();
        Economy.earn(15); SFX.play('coin');
        Quests.progress('office_checkin', 1);
        this.fx.love(sh.x, sh.y - 10, 4);
        say(`Chấm công vào lúc ${res.state.inTime}! (+15 Xu) Giờ vào bàn làm việc nhé.`, 3400);
      } else if (!w.checkedOut) {
        const res = WorkLog.checkOut();
        const bonus = res.state.worked ? 25 : 10;
        Economy.earn(bonus); SFX.play('coin');
        Quests.progress('office_checkout', 1);
        this.fx.love(sh.x, sh.y - 10, 4);
        say(res.state.worked
          ? `Tan ca lúc ${res.state.outTime}! Hoàn thành ngày công thứ ${res.state.totalDays} (+${bonus} Xu).`
          : `Đã chấm công ra lúc ${res.state.outTime} (+${bonus} Xu). Nhớ lần sau làm việc ở bàn trước nhé!`, 3600);
      } else {
        say(`Hôm nay đã chấm công đủ! Vào: ${w.inTime} • Ra: ${w.outTime} (Tổng ${w.totalDays} ngày đi làm)`, 3600);
      }
      return true;
    }
    if (sh.id === 'workdesk') {
      this.me.x = sh.x;
      this.me.y = sh.y + 4;
      this.me.dir = 'up';
      this.me.f = 0;
      this.drawMe();
      openDeskView({
        getState: () => WorkLog.load(),
        salePrompts: SALE_PROMPTS,
        onFinishWork: () => {
          const res = WorkLog.doWork();
          if (!res.ok) {
            if (res.reason === 'not_in') return { msg: 'Bạn chưa chấm công! Ra máy chấm công cạnh cửa trước nhé.' };
            return { msg: 'Hôm nay đã hoàn thành việc tại bàn rồi!' };
          }
          const taskMsg = WORK_TASKS[Math.floor(Math.random() * WORK_TASKS.length)];
          Economy.earn(30); SFX.play('coin');
          Quests.progress('office_work', 1);
          this.fx.love(this.me.x, this.me.y - 10, 5);
          say(`${taskMsg} (+30 Xu)`, 3600);
          return { msg: `${taskMsg} (+30 Xu)` };
        },
        onFinishSale: (words) => {
          const res = WorkLog.completeSale(words);
          if (!res.ok) return { msg: 'Ticket SEO cần đủ ít nhất 10 từ nhé!' };
          if (!res.firstToday) return { msg: 'Bạn đã đóng ticket SEO hôm nay rồi!' };
          Quests.progress('office_sale', 1);
          this.fx.love(this.me.x, this.me.y - 10, 4);
          const msg = `Đã hoàn thành ticket SEO hôm nay do Lead giao (${words} từ)!`;
          say(msg, 3400);
          return { msg };
        },
        onClose: () => {
          this.me.y = sh.y + 16;
          this.me.dir = 'down';
          this.drawMe();
        },
      });
      return true;
    }
    return false;
  }
  nearStation() { return false; }   // không có ga trong toà nhà: ra bằng thang máy
  arrive() {
    super.arrive();
    Quests.progress('office_visit', 1);
  }
  talkNpc(n) {
    Quests.progress('office_talk', 1);
    super.talkNpc(n);
  }
}
