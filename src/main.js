import { ensureAssets, WorldScene, HouseScene, CafeScene, OfficeScene, YepScene, ShopScene, JapanScene } from './scenes/scenes.js';
import { NightFlightScene } from './scenes/nightFlight.js';
import { SpiritWorldScene } from './scenes/spiritWorld.js';
import { SpiritedTownScene } from './scenes/spiritedTown.js';
import { setLogo, setCafeBg } from './maps/cafe.js';
import { setShopBg } from './maps/shops.js';
import { setFlowerSheet, setCropSheet, setSoilSheet, setWheatSheets } from './systems/garden.js';
import { initUI } from './ui/ui.js';
import { G } from './core/data.js';
import { Quests } from './systems/quest.js';
import { playFx } from './systems/pixelfx.js';

const loadUI = (() => {
  const el = document.getElementById('loadingScreen');
  const fill = document.getElementById('loadBarFill');
  const pct = document.getElementById('loadPct');
  const txt = document.getElementById('loadStatus');
  return {
    show() {
      if (el) el.classList.add('on');
    },
    set(p, msg) {
      const v = Math.max(0, Math.min(100, Math.round(p)));
      if (fill) fill.style.width = v + '%';
      if (pct) pct.textContent = v + '%';
      if (txt && msg) txt.textContent = msg;
    },
    hide() {
      if (!el) return;
      this.set(100, 'Sẵn sàng vào Trại Chẻo!');
      el.classList.remove('on');
    },
  };
})();

const SAVE_PREF_KEYS = new Set([
  'trai-cheo-music-v1',
  'trai-cheo-music-vol-v1',
  'trai-cheo-sfx-v1',
  'trai-cheo-ui-scale-v1',
]);
const hasSavedGame = () => {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('trai-cheo-') && !SAVE_PREF_KEYS.has(k)) return true;
    }
  } catch {}
  return false;
};

// Tải trước ảnh nền ngay khi ở màn chờ (menu Continue / New Game) để lúc bấm vào game nhanh hơn
let loadingVisible = false;
const preloadState = {
  promise: null,
  t0: 0,
  tImgs: 0,
  dogDone: 0,
  dogTotal: 1,
  mainDone: 0,
  mainTotal: 2,
  label: 'Đang chuẩn bị tải ảnh Trại Chẻo...',
  finished: false,
};

function syncPreloadUI() {
  if (!loadingVisible) return;
  const done = preloadState.dogDone + preloadState.mainDone;
  const total = Math.max(1, preloadState.dogTotal + preloadState.mainTotal);
  const p = 5 + (done / total) * 75;
  loadUI.set(p, `${preloadState.label} (${done}/${total} ảnh · ${((performance.now() - preloadState.t0) / 1000).toFixed(1)}s)`);
}

function startPreloadImages() {
  if (preloadState.promise) return preloadState.promise;
  preloadState.t0 = performance.now();

  const hasCrops = typeof CROPS !== 'undefined' && CROPS;
  const hasSoil = typeof PLOWED_SOIL !== 'undefined' && PLOWED_SOIL;
  const hasWheat = typeof YOUNG_WHEAT !== 'undefined' && typeof WHEAT !== 'undefined' && YOUNG_WHEAT && WHEAT;
  preloadState.mainTotal = 2 + (hasCrops ? 1 : 0) + (hasSoil ? 1 : 0) + (hasWheat ? 2 : 0);

  const trackMain = (promise, label) => promise.then(res => {
    preloadState.mainDone++;
    preloadState.label = label;
    syncPreloadUI();
    return res;
  });

  const pDogs = initDogs((done, total) => {
    preloadState.dogDone = done;
    preloadState.dogTotal = total;
    preloadState.label = 'Đang tải đàn Chẻo & cư dân';
    syncPreloadUI();
  });
  const pLogo = trackMain(loadImg(LOGO), 'Đã tải logo');
  const pFlowers = trackMain(loadImg(FLOWERS), 'Đã tải hoa nông trại');
  const pCrops = hasCrops ? trackMain(loadImg(CROPS), 'Đã tải cây trồng') : Promise.resolve(null);
  const pSoil = hasSoil ? trackMain(loadImg(PLOWED_SOIL), 'Đã tải đất vườn') : Promise.resolve(null);
  const pYoungWheat = hasWheat ? trackMain(loadImg(YOUNG_WHEAT), 'Đã tải lúa non') : Promise.resolve(null);
  const pWheat = hasWheat ? trackMain(loadImg(WHEAT), 'Đã tải lúa chín') : Promise.resolve(null);

  preloadState.promise = Promise.all([
    pDogs, pLogo, pFlowers, pCrops, pSoil, pYoungWheat, pWheat,
  ]).then(([, logo, flowers, crops, soil, yw, wh]) => {
    preloadState.tImgs = performance.now();
    preloadState.finished = true;
    setLogo(logo);
    setFlowerSheet(flowers);
    if (crops) setCropSheet(crops);
    if (soil) setSoilSheet(soil);
    if (yw && wh) setWheatSheets(yw, wh);
  });
  return preloadState.promise;
}

let started = false;
async function startLoading() {
  if (started) return;
  started = true;
  loadingVisible = true;
  loadUI.show();

  const hasBgs = typeof BGS !== 'undefined';
  const pImgs = startPreloadImages();

  if (preloadState.finished) {
    loadUI.set(80, 'Ảnh đã tải sẵn!');
  } else {
    loadUI.set(5, preloadState.label);
    syncPreloadUI();
    await pImgs;
  }

  const t0 = preloadState.t0;
  const tImgs = preloadState.tImgs;

  loadUI.set(84, 'Đang dựng bản đồ Trại Chẻo...');
  await new Promise(r => requestAnimationFrame(r));
  ensureAssets();
  const tMap = performance.now();

  loadUI.set(92, 'Đang mở giao diện & khởi động Phaser...');
  initUI();

  let dismissed = false;
  const finishBoot = () => {
    if (dismissed) return;
    dismissed = true;
    loadUI.hide();
    G.modal = false;
    const tDone = performance.now();
    console.log(`[Load] ảnh: ${Math.round(tImgs - t0)}ms · dựng map: ${Math.round(tMap - tImgs)}ms · Phaser & World: ${Math.round(tDone - tMap)}ms · tổng: ${Math.round(tDone - t0)}ms`);

    // Tải ngầm dogdata.js (1.07 MB) nếu chưa được nhúng sẵn (bản split Netlify)
    if (typeof DOG_SIT === 'undefined' && typeof hydrateDogData === 'function') {
      const s = document.createElement('script');
      s.src = './dogdata.js';
      s.async = true;
      s.onload = () => {
        hydrateDogData().then(() => console.log(`[Load] dogdata.js tải ngầm xong (+${Math.round(performance.now() - tDone)}ms)`));
      };
      document.head.appendChild(s);
    }

    // Tải ngầm nền Nhật/Pháp/Hàn/Cafe/Tạp hoá sau khi người chơi đã vào Trại Chẻo
    if (hasBgs) {
      const bgJobs = [
        [BGS.cafe, setCafeBg],
        [BGS.shop_grocery, img => setShopBg('grocery', img)],
      ].filter(([url]) => !!url);
      Promise.all(bgJobs.map(([url, setter]) => loadImg(url).then(setter).catch(() => {})));
    }
  };
  window.__onWorldReady = () => {
    loadUI.set(98, 'Đang vẽ khung hình đầu tiên...');
    requestAnimationFrame(() => requestAnimationFrame(finishBoot));
  };
  setTimeout(finishBoot, 15000);

  window.__game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', pixelArt: true, backgroundColor: '#182032',
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    input: { keyboard: false },
    scene: [WorldScene, HouseScene, CafeScene, OfficeScene, YepScene, ShopScene, JapanScene, NightFlightScene, SpiritWorldScene, SpiritedTownScene],
  });
  Quests.onComplete(() => {
    const scene = window.__game.scene.getScenes(true)[0];
    if (scene) playFx(scene, 'quest');
  });
}

(() => {
  const titleWrap = document.getElementById('titleMenu');
  const btnCont = document.getElementById('btnContinue');
  const btnNew = document.getElementById('btnNewGame');
  const info = document.getElementById('titleSaveInfo');
  const saved = hasSavedGame();
  let skipTitle = false;
  try {
    skipTitle = sessionStorage.getItem('tc_skip_title') === '1';
    if (skipTitle) sessionStorage.removeItem('tc_skip_title');
  } catch {}

  const closeTitleAndLoad = () => {
    if (titleWrap) {
      titleWrap.classList.add('hide');
      setTimeout(() => titleWrap.remove(), 340);
    }
    startLoading();
  };

  if (skipTitle || !titleWrap) {
    if (titleWrap) titleWrap.remove();
    startLoading();
    return;
  }

  // Màn 1: hiện menu Continue / New Game, đồng thời tải trước ảnh ngầm ngay từ lúc này
  G.modal = true;
  startPreloadImages();

  if (btnCont) {
    btnCont.style.display = saved ? 'block' : 'none';
    btnCont.onclick = closeTitleAndLoad;
  }
  if (info) {
    if (saved) {
      try {
        const eco = JSON.parse(localStorage.getItem('trai-cheo-economy-v1') || 'null');
        const coins = Number.isFinite(eco?.coins) ? eco.coins.toLocaleString('vi-VN') : '—';
        const dogs = Array.isArray(eco?.dogs) ? eco.dogs.length : 1;
        info.textContent = `Bản lưu: ${coins} Xu · ${dogs} bé Chẻo`;
        info.style.display = 'block';
      } catch {
        info.style.display = 'none';
      }
    } else {
      info.style.display = 'none';
    }
  }
  if (btnNew) {
    btnNew.onclick = () => {
      if (saved && !confirm('Bắt đầu lại từ đầu? Toàn bộ tiến trình đã lưu (Xu, vườn, đồ nội thất, đàn Chẻo...) sẽ được đặt lại.')) return;
      try {
        const del = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith('trai-cheo-') && !SAVE_PREF_KEYS.has(k)) del.push(k);
        }
        for (const k of del) localStorage.removeItem(k);
        sessionStorage.setItem('tc_skip_title', '1');
      } catch {}
      if (saved) { location.reload(); return; }
      closeTitleAndLoad();
    };
  }
})();
