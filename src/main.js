import { ensureAssets, WorldScene, HouseScene, CafeScene, JapanScene, FranceScene, KoreaScene, OfficeScene } from './scenes.js';
import { setLogo } from './cafe.js';
import { initUI } from './ui.js';

(async () => {
  await initDogs();
  setLogo(await loadImg(LOGO)); // logo quán, đọc từ logo.png lúc build
  ensureAssets();
  initUI();
  window.__game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', pixelArt: true, backgroundColor: '#e9f1f8',
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    input: { keyboard: false },
    scene: [WorldScene, HouseScene, CafeScene, JapanScene, FranceScene, KoreaScene, OfficeScene],
  });
})();
