// nối nút HUD với cảnh đang chạy, danh mục nội thất / công trình và đi tàu nhanh (trộn vào BaseScene)

import { MapData } from '../../maps/cache.js';
import { RAIL_DESTS } from '../../content/destinations.js';
import { G } from '../../core/data.js';
import { Furniture } from '../../systems/placement/furniture.js';
import { OutdoorDecor } from '../../systems/placement/outdoorDecor.js';
import { SFX } from '../../systems/audio/sfx.js';
import { houseThumb } from '../../maps/farm/logHouses.js';
import { BUILDING_MAP } from '../../systems/placement/buildings.js';
import { UI, say, setCapyStackBtn, fade, openMenu, setDecorBar, rideTransition, openDogShop, openFurnitureShop, setWeatherLabel, hideComic } from '../../ui/ui.js';
import { ambientFromWeather } from '../../systems/weather/weather.js';

export const menuMethods = {
  syncSceneUI(name) {
    hideComic();
    UI.sceneName = name;
    UI.nextWeather = () => {
      if (!this.weather || this.weather.type === 'none') return say('Ở trong nhà không đổi thời tiết được đâu!');
      this.weather.next(true);
    };
    UI.openDogShop = () => openDogShop(() => {
      say('Đã nhận nuôi thêm Chẻo! Về Trại Chẻo gặp bé nhé', 3000);
    });
    UI.openTrain = () => this.openQuickTrain();
    UI.openFurnitureShop = () => this.openFurniture();
    // nút mua & đặt nội thất chỉ hiện khi đang ở trong nhà hoặc nhà kính
    const inHouse = this.scene.key === 'House' || this.scene.key === 'Greenhouse';
    // ngoài sân nút này mở cửa hàng nhà, khỏi phải đi tới thợ mộc
    const outside = this.scene.key === 'World';
    for (const id of ['furnBtn', 'hubFurn']) { const b = document.getElementById(id); if (b) b.style.display = inHouse || outside ? '' : 'none'; }
    const label = document.querySelector('#furnBtn span:last-child');
    if (label) label.textContent = outside ? 'Cửa hàng' : 'Mua & đặt nội thất';
    // đồ trong túi: nội thất đặt trong nhà, đồ sân vườn đặt ngoài sân
    UI.placeFurniture = inHouse ? id => this.startPlacing(id, 'inventory') : null;
    UI.placeDecor = this.scene.key === 'World' ? id => this.startPlacingOutdoor(id) : null;
    UI.getMapInfo = () => this.getMapInfo();
    UI.goScene = key => {
      if (!key || key === this.scene.key) return;
      this.doorLock = 2;
      fade(() => this.scene.switch(key));
    };
    UI.cancelDecor = () => false;
    UI.rotateDecor = () => false;
    UI.toggleCapyStack = () => {};
    setCapyStackBtn(false, false);
    setDecorBar('');
    setWeatherLabel(this.weather && this.weather.stateLabel ? this.weather.stateLabel : 'Trong nhà');
    SFX.setAmbient(ambientFromWeather(this.weather));
  },
  // ngữ cảnh mở bảng do nơi đang đứng quyết định: xưởng mộc, tiệm nội thất hoặc trong nhà
  openFurniture(ctx) {
    if (G.modal) return;
    const key = this.scene.key;
    const where = ctx || (key === 'World' ? 'builder' : key === 'House' ? 'home' : key === 'Greenhouse' ? 'greenhouse' : null);
    if (!where) return say('Nội thất mua ở tiệm Nội Thất trong khu phố, hoặc khi đang ở trong nhà.', 3000);
    openFurnitureShop({
      ctx: where,
      thumb: tex => houseThumb(this, tex),
      onBuild: id => this.builder.start(BUILDING_MAP[id]),
      standing: tex => MapData.world.props.some(p => p.tex === tex && p.isBuildingSign && p.placed === undefined && !p.gone),
      onPlace: id => this.startPlacing(id, 'inventory'),
      onFloor: () => this.applyFloor?.(),
      onBuyPlace: id => this.startPlacing(id, 'buy'),
      onRemoveMode: () => this.startRemoveDecor(),
      onClearAll: () => {
        const n = this.clearAllDecor ? this.clearAllDecor() : Furniture.clearAllPlaced();
        this.renderFurniture?.();
        return n;
      },
      onPlaceOutdoor: id => this.startPlacingOutdoor(id),
      onRemoveOutdoor: () => this.startRemoveOutdoor(),
      onClearOutdoor: () => {
        const n = OutdoorDecor.clearAllPlaced();
        this.renderOutdoorDecor?.();
        return n;
      },
    });
  },
  openQuickTrain() {
    if (G.modal) return;
    const key = this.scene.key;
    const fromName = this.placeName || UI.sceneName || 'Ga tàu';
    const dests = [
      ...MapData.world.stations.map(o => ({ ...o, reply: '' })),
      ...RAIL_DESTS.filter(d => d.scene !== key),
    ];
    openMenu(dests, it => {
      this.doorLock = 2;
      if (it.scene) return rideTransition(fromName, it.label, () => this.scene.switch(it.scene));
      if (key === 'World') {
        return rideTransition(fromName, it.name, () => {
          this.me.x = it.x; this.me.y = it.y; this.me.dir = 'down'; this.cam(true);
          say(`Tàu đã đến ${it.name}. Hẹn gặp lại!`, 3200);
        });
      }
      rideTransition(fromName, it.name, () => {
        G.from = 'rail'; G.railTo = it; this.scene.switch('World');
      });
    }, `Lên tàu nhanh từ ${fromName}`, 'Lên tàu');
  },
};
