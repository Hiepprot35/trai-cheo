// Nạp tài nguyên theo gói. Cảnh gọi loadPack() trong preload(): chỉ file chưa có mới được tải,
// tải xong Phaser mới gọi create(). Texture được giữ lại nên vào lại map là hiện ngay.
//
// Một gói (xem ../content/packs.js):
//   title        tên map hiện trên màn chờ
//   images()     [[khóa, url], ...]
//   sheets()     [{ key, url, frameWidth, frameHeight }, ...]
//   backgrounds  { khóaTexture: tên trong BGS }
//   painted      { khóaTexture: hàm(ảnh) } cho ảnh mà bản vẽ canvas cần trước khi dựng map
import { showMapLoading } from '../ui/mapLoading.js';

export function loadPack(scene, pack) {
  if (!pack) return;
  const { textures, load } = scene;
  const image = (key, url) => { if (url && !textures.exists(key)) load.image(key, assetUrl(url)); };
  for (const [key, url] of pack.images?.() ?? []) image(key, url);
  for (const { key, url, ...frame } of pack.sheets?.() ?? []) if (url && !textures.exists(key)) load.spritesheet(key, assetUrl(url), frame);
  for (const [key, name] of Object.entries(pack.backgrounds ?? {})) image(key, typeof BGS !== 'undefined' ? BGS[name] : null);
  const paint = () => {
    for (const [key, use] of Object.entries(pack.painted ?? {})) if (textures.exists(key)) use(textures.get(key).getSourceImage());
  };
  if (!load.list.size) return paint();
  load.on('loaderror', warn);
  load.once('complete', () => { load.off('loaderror', warn); paint(); });
  showMapLoading(load, pack.title);
}

const warn = file => console.warn(`[Load] không tải được ảnh "${file.key}"`);
