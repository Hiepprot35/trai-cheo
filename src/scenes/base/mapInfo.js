// dữ liệu cho bản đồ nhỏ (phím M), trộn vào BaseScene. Cảnh khai phần riêng ở mapDetail(): { bg, props, pins, w, h }.
import { mapProps } from '../../maps/farm/logHouses.js';
import { UI } from '../../ui/ui.js';

export const mapInfoMethods = {
  mapDetail() { return {}; },
  getMapInfo() {
    const key = this.scene.key;
    const info = { key, title: UI.sceneName || key, w: this.mw, h: this.mh, player: { x: this.me.x, y: this.me.y }, bg: null, props: [], pins: [], ...this.mapDetail() };
    info.props = mapProps(this, info.props);
    return info;
  },
};
