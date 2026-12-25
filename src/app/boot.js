// Khởi động: tải gói lõi (dùng ở mọi map), dựng sân trại rồi tạo Phaser.Game.
// Ảnh riêng của từng map không tải ở đây: cảnh tự tải khi vào lần đầu (content/packs.js).
import { loadUI } from './loadingScreen.js';
import { SCENES } from '../content/scenes.js';
import { ensureWorldMap } from '../maps/cache.js';
import { setLogo } from '../maps/cafe.js';
import { setFlowerSheet, setCropSheet, setPlantsSheet, setSuppliesSheet, setSoilSheet, setTreeSoilSheet, setWheatSheets } from '../systems/garden.js';
import { initUI } from '../ui/ui.js';
import { G } from '../core/data.js';
import { loadBootPack } from '../engine/bootPack.js';

let loadingVisible = false;
const preloadState = {
  promise: null,
  t0: 0,
  tImgs: 0,
  packGot: 0,
  packTotal: 0,
  dogDone: 0,
  dogTotal: 1,
  mainDone: 0,
  mainTotal: 2,
  label: 'Đang chuẩn bị tải ảnh Trại Chẻo...',
  finished: false,
};

function syncPreloadUI() {
  if (!loadingVisible) return;
  const s = preloadState;
  const time = `${((performance.now() - s.t0) / 1000).toFixed(1)}s`;
  const done = s.dogDone + s.mainDone;
  // đang tải gói ảnh: 5-60%, sau đó giải mã từng ảnh: 60-80%
  if (s.packTotal && !done) {
    loadUI.set(5 + (s.packGot / s.packTotal) * 55, `Đang tải gói ảnh (${Math.round(s.packGot / 1024)}/${Math.round(s.packTotal / 1024)} KB · ${time})`);
    return;
  }
  const total = Math.max(1, s.dogTotal + s.mainTotal);
  const from = s.packTotal ? 60 : 5;
  loadUI.set(from + (done / total) * (80 - from), `${s.label} (${done}/${total} ảnh · ${time})`);
}

// gói lõi: tải ngay từ màn menu để lúc bấm vào game nhanh hơn
export function preloadCore() {
  if (preloadState.promise) return preloadState.promise;
  preloadState.t0 = performance.now();

  const sheets = [
    [typeof LOGO !== 'undefined' && LOGO, setLogo, 'Đã tải logo'],
    [typeof FLOWERS !== 'undefined' && FLOWERS, setFlowerSheet, 'Đã tải hoa nông trại'],
    [typeof CROPS !== 'undefined' && CROPS, setCropSheet, 'Đã tải cây trồng'],
    [typeof PLANTS !== 'undefined' && PLANTS, setPlantsSheet, 'Đã tải bộ cây quả mới'],
    [typeof SUPPLIES !== 'undefined' && SUPPLIES, setSuppliesSheet, 'Đã tải icon nông sản'],
    [typeof SOIL_TILES !== 'undefined' && SOIL_TILES, setSoilSheet, 'Đã tải đất vườn'],
    [typeof SOIL_TREES !== 'undefined' && SOIL_TREES, setTreeSoilSheet, 'Đã tải đất gốc cây'],
  ].filter(([url]) => url);
  const wheat = typeof YOUNG_WHEAT !== 'undefined' && typeof WHEAT !== 'undefined' && YOUNG_WHEAT && WHEAT ? [YOUNG_WHEAT, WHEAT] : [];
  preloadState.mainTotal = sheets.length + wheat.length;

  const track = (url, label) => loadImg(url).then(img => {
    preloadState.mainDone++;
    preloadState.label = label;
    syncPreloadUI();
    return img;
  });

  const packProgress = (got, total) => {
    preloadState.packGot = got;
    preloadState.packTotal = total;
    syncPreloadUI();
  };
  preloadState.promise = loadBootPack(packProgress).then(() => Promise.all([
    initDogs((done, total) => {
      preloadState.dogDone = done;
      preloadState.dogTotal = total;
      preloadState.label = 'Đang tải đàn Chẻo & cư dân';
      syncPreloadUI();
    }),
    ...sheets.map(([url, use, label]) => track(url, label).then(use)),
    wheat.length ? Promise.all([track(wheat[0], 'Đã tải lúa non'), track(wheat[1], 'Đã tải lúa chín')]).then(([young, ripe]) => setWheatSheets(young, ripe)) : null,
  ])).then(() => {
    preloadState.tImgs = performance.now();
    preloadState.finished = true;
  });
  return preloadState.promise;
}

let started = false;
export async function startGame() {
  if (started) return;
  started = true;
  // đo từ lúc bắt đầu vào game, không tính thời gian ngồi ở menu
  const tStart = performance.now();
  loadingVisible = true;
  loadUI.show();

  const pImgs = preloadCore();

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
  const tBuild = performance.now();
  ensureWorldMap();
  const tMap = performance.now();

  loadUI.set(92, 'Đang mở giao diện & khởi động Phaser...');
  initUI();

  let dismissed = false, stall = 0, tWorldImgs = 0;
  const finishBoot = stalled => {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(stall);
    loadUI.hide();
    G.modal = false;
    const tDone = performance.now();
    const tImgsEnd = tWorldImgs || tDone;
    console.log(`[Load] ảnh: ${Math.round(tImgs - t0)}ms · dựng map: ${Math.round(tMap - tBuild)}ms · ảnh sân: ${Math.round(tImgsEnd - tMap)}ms · dựng World: ${Math.round(tDone - tImgsEnd)}ms · tổng chờ: ${Math.round(tDone - tStart)}ms${stalled === true ? ' · QUÁ HẠN: sân chưa sẵn sàng' : ''}`);

    // Tải ngầm dogdata.js nếu chưa được nhúng sẵn (bản split Netlify)
    if (typeof DOG_SIT === 'undefined' && typeof hydrateDogData === 'function') {
      const s = document.createElement('script');
      s.src = './dogdata.js';
      s.async = true;
      s.onload = () => {
        hydrateDogData().then(() => console.log(`[Load] dogdata.js tải ngầm xong (+${Math.round(performance.now() - tDone)}ms)`));
      };
      document.head.appendChild(s);
    }
  };
  window.__onWorldReady = () => {
    loadUI.set(99, 'Đang vẽ khung hình đầu tiên...');
    requestAnimationFrame(() => requestAnimationFrame(finishBoot));
    setTimeout(finishBoot, 1000); // tab đang ẩn thì không có khung hình nào để chờ
  };
  // chỉ bỏ màn chờ khi đứng yên hẳn 30 giây (lỗi): còn ảnh đang về thì chờ tiếp
  const watchStall = () => {
    clearTimeout(stall);
    stall = setTimeout(() => finishBoot(true), 30000);
  };
  watchStall();

  window.__game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', pixelArt: true, backgroundColor: '#182032',
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    input: { keyboard: false },
    // game không dùng preFX/postFX: bỏ để khỏi biên dịch hàng loạt shader lúc khởi động
    disablePreFX: true, disablePostFX: true,
    scene: SCENES,
  });
  // World bắt đầu tải ảnh ngay khi Phaser sẵn sàng: đưa tiến độ lên màn chờ
  window.__game.events.once(Phaser.Core.Events.READY, () => {
    const { load } = window.__game.scene.getScene('World');
    load.on('progress', p => {
      if (dismissed) return;
      loadUI.set(92 + p * 6, 'Đang tải ảnh sân trại...');
      watchStall();
    });
    load.once('complete', () => {
      if (dismissed) return;
      tWorldImgs = performance.now();
      loadUI.set(98, 'Đang dựng sân trại...');
      watchStall();
    });
  });
}
