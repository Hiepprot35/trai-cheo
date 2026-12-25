// Build game ra dist/:
// - Mặc định (`npm run build`): tách file chuẩn web cho Netlify / mở rộng sau này (không đội +33% base64).
// - `--single` (`npm run build:single`): gom 1 file dist/index.html duy nhất để gửi/chạy offline.
import {
  readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync, cpSync, rmSync,
} from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extname, basename, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { build, transformSync } from 'esbuild';
import { inWorld } from '../src/content/worldImages.js';

const SINGLE = process.argv.includes('--single');
const root = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(root + f, 'utf8');
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wav': 'audio/wav' };

const distDir = root + 'dist';
rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

// Chuyển đường dẫn asset nguồn -> data URL (single) hoặc copy sang dist/ và trả URL tương đối (split)
// art.js là script thường: nén mà không đổi tên biến cấp ngoài cùng (game.js gọi chúng như biến toàn cục)
const minified = f => transformSync(read(f), { minify: true, target: 'es2020' }).code;

const toAssetUrl = rel => {
  if (SINGLE) {
    return `data:${MIME[extname(rel)]};base64,` + readFileSync(root + rel).toString('base64');
  }
  const dest = distDir + '/' + rel;
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(root + rel, dest);
  return './' + rel;
};

// Tên file (bỏ đuôi) là khóa tra cứu trong game. Quét đệ quy để cho phép chia thư mục con mà không đổi khóa.
const dir = (folder, keyOf = f => basename(f, extname(f))) => {
  const out = {};
  const walk = rel => {
    for (const entry of readdirSync(root + rel, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = rel + '/' + entry.name;
      if (entry.isDirectory()) { walk(full); continue; }
      if (!MIME[extname(entry.name)]) continue;
      const k = keyOf(entry.name);
      if (k in out) throw new Error(`Trùng khóa "${k}" trong ${folder}`);
      out[k] = toAssetUrl(full);
    }
  };
  walk(folder);
  return out;
};

// Kho đồ họa chung (nhà, cửa hàng, cây, đạo cụ, NPC, vật nuôi, tileset) gộp một bảng HOUSES
const houses = {};
for (const sub of ['buildings', 'props', 'npcs', 'animals', 'tilesets']) {
  for (const [k, v] of Object.entries(dir('assets/images/' + sub))) {
    if (k in houses) throw new Error(`Trùng khóa "${k}" giữa các thư mục assets/images`);
    houses[k] = v;
  }
}
// phố cổ Nhật: ảnh jps_* do assets/codixel_jp_street/export.cjs sinh, chỉ tải khi vào map đó (xem content/packs.js)
for (const [k, v] of Object.entries(dir('assets/codixel_jp_street/export'))) {
  if (k in houses) throw new Error(`Trùng khóa "${k}" giữa assets/images và codixel_jp_street`);
  houses[k] = v;
}
// chợ làng: ảnh mktw_* do assets/codixel_market/wide/export.cjs sinh, chỉ tải khi vào map đó
for (const [k, v] of Object.entries(dir('assets/codixel_market/wide/export'))) {
  if (k in houses) throw new Error(`Trùng khóa "${k}" giữa assets/images và codixel_market`);
  houses[k] = v;
}
// trong nhà kính: ảnh gh_* do assets/codixel_greenhouse/export.cjs sinh, chỉ tải khi vào cảnh đó
for (const [k, v] of Object.entries(dir('assets/codixel_greenhouse/export'))) {
  if (k in houses) throw new Error(`Trùng khóa "${k}" giữa assets/images và codixel_greenhouse`);
  houses[k] = v;
}
// phố Golden Palace: ảnh hns_* do assets/codixel_hn_street/export.cjs sinh, chỉ tải khi vào map đó
for (const [k, v] of Object.entries(dir('assets/codixel_hn_street/export'))) {
  if (k in houses) throw new Error(`Trùng khóa "${k}" giữa assets/images và codixel_hn_street`);
  houses[k] = v;
}
for (const cand of ['assets/images/special/office_player_avt.webp', 'assets/images/special/office_player_avt.png']) {
  if (existsSync(root + cand)) { houses.office_player_avt = toAssetUrl(cand); break; }
}

// bãi biển: ảnh beach_* và toạ độ do assets/codixel_beach/export.cjs sinh, chỉ tải khi vào map đó
const beachMap = JSON.parse(read('assets/codixel_beach/export/manifest.json'));
const beach = {
  map: beachMap,
  urls: Object.fromEntries(Object.entries(beachMap.assets).map(([k, a]) => [k, toAssetUrl('assets/codixel_beach/export/' + a.file)])),
};

const bundle = { bundle: true, write: false, format: 'iife', minify: true, target: 'es2020' };
const out = await build({ ...bundle, entryPoints: [root + 'src/main.js'] });

// Hiệu ứng riêng từng map (src/fx/maps/<tên>.js): mỗi map một file, game chỉ tải khi vào map (systems/mapFx.js).
// File này chỉ được dùng src/fx, src/features và thư viện pixelfx: kéo mã game vào là thành bản thứ hai (G, UI... riêng).
const mapFx = {};
for (const file of readdirSync(root + 'src/fx/maps').filter(f => f.endsWith('.js'))) {
  const res = await build({ ...bundle, absWorkingDir: root, entryPoints: ['src/fx/maps/' + file], metafile: true });
  const leaked = Object.keys(res.metafile.inputs).filter(f => !/^src\/(fx|features|vendor\/pixelfx)\//.test(f));
  if (leaked.length) throw new Error(`src/fx/maps/${file} kéo mã game vào: ${leaked.join(', ')} (truyền qua ctx)`);
  mapFx[basename(file, '.js')] = res.outputFiles[0].text;
}
const sheet = k => toAssetUrl(existsSync(root + `assets/images/sheets/${k}.webp`) ? `assets/images/sheets/${k}.webp` : `assets/images/sheets/${k}.png`);
const logoRel = existsSync(root + 'assets/brand/logo.webp') ? 'assets/brand/logo.webp' : 'assets/brand/logo.png';
const crownRel = 'assets/images/special/yep_crown_shot.jpg';

const assetValues = {
  CALL: toAssetUrl('assets/audio/call.wav'),
  LOGO: toAssetUrl(logoRel),
  FLOWERS: sheet('flowers_sheet'),
  CROPS: sheet('crops_sheet'),
  PLANTS: sheet('Plants'),
  SUPPLIES: sheet('Supplies'),
  SOIL_TILES: sheet('soil_tiles'),
  SOIL_TREES: sheet('soil_trees'),
  WHEAT: sheet('wheat'),
  YOUNG_WHEAT: sheet('youngwheat'),
  CP_TREES: sheet('cp_trees'),
  CP_BIRD_JUMP: sheet('cp_bird_jump'),
  CP_CROW_FLY: sheet('cp_crow_fly'),
  FARMER_HERO: toAssetUrl('assets/codixel_villagers/export/hero.png'),
  HERO_ANIM: JSON.parse(read('assets/codixel_villagers/export/hero.json')),
  PROPS_SHEET: sheet('props_sheet'),
  HOUSES: houses,
  BEACH: beach,
  UI_ICONS: { ...dir('assets/ui/icons'), ...dir('assets/codixel_tools/export') },
  BGS: dir('assets/backgrounds', f => basename(f, extname(f)).replace(/^bg_/, '')),
  NPC_CAST: dir('assets/codixel_villagers/export/npc'),
};
const yepCrownUrl = existsSync(root + crownRel) ? toAssetUrl(crownRel) : '';
const favicon32Url = existsSync(root + 'assets/brand/favicon-32.png') ? toAssetUrl('assets/brand/favicon-32.png') : '';
const faviconUrl = existsSync(root + 'assets/brand/favicon.png') ? toAssetUrl('assets/brand/favicon.png') : '';

// dogdata.js do công cụ khác sinh (PNG nhúng base64): lúc build thay bằng bản WebP của scripts/dogs_webp.py
const dogData = read('src/globals/dogdata.js').replace(
  /const (\w+) *= *"data:image\/png;base64,([^"]+)"/g,
  (line, name, data) => {
    const hash = createHash('sha1').update(Buffer.from(data, 'base64')).digest('hex').slice(0, 8);
    const rel = `assets/dogs/${name.toLowerCase()}-${hash}.webp`;
    if (existsSync(root + rel)) return `const ${name} = ${JSON.stringify(toAssetUrl(rel))}`;
    console.warn(`Thiếu ${rel}, giữ PNG gốc (chạy: python3 scripts/dogs_webp.py)`);
    return line;
  },
);

let html = read('src/index.template.html');

if (SINGLE) {
  const parts = {
    ...Object.fromEntries(Object.entries(assetValues).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])),
    YEP_CROWN: yepCrownUrl,
    FAVICON32: favicon32Url,
    FAVICON: faviconUrl,
    DOGDATA: dogData,
    ART: minified('src/globals/art.js'),
    PHASER: read('node_modules/phaser/dist/phaser.min.js'),
    GAME: Object.values(mapFx).join('') + out.outputFiles[0].text,
  };
  for (const [k, v] of Object.entries(parts)) {
    // thiếu chỗ nhúng thì game vẫn chạy nhưng lặng lẽ dùng hình thay thế: báo lỗi ngay lúc build
    if (!html.includes(`/*${k}*/`)) throw new Error(`src/index.template.html thiếu chỗ nhúng /*${k}*/`);
    html = html.replace(`/*${k}*/`, () => v);
  }
  writeFileSync(distDir + '/index.html', html);
  console.log('ok (single)', (html.length / 1024 / 1024).toFixed(2) + ' MB');
} else {
  // Xuất JS tách file để trình duyệt & Netlify cache riêng từng phần
  mkdirSync(distDir + '/vendor', { recursive: true });
  cpSync(root + 'node_modules/phaser/dist/phaser.min.js', distDir + '/vendor/phaser.min.js');
  writeFileSync(distDir + '/dogdata.js', dogData);
  writeFileSync(distDir + '/art.js', minified('src/globals/art.js'));
  writeFileSync(distDir + '/game.js', out.outputFiles[0].text);
  mkdirSync(distDir + '/fx', { recursive: true });
  const mapFxUrls = Object.fromEntries(Object.entries(mapFx).map(([name, code]) => {
    const rel = `fx/${name}-${createHash('sha1').update(code).digest('hex').slice(0, 8)}.js`;
    writeFileSync(distDir + '/' + rel, code);
    return [name, './' + rel];
  }));

  // Gộp ảnh tải lúc khởi động vào một file: hàng trăm ảnh lẻ là hàng trăm request, rất lâu trên server
  // chậm hoặc điện thoại. Ảnh lẻ vẫn nằm trong dist/ cho thẻ <img> và làm phương án dự phòng.
  const bootUrls = [...new Set([
    ...['LOGO', 'FLOWERS', 'CROPS', 'PLANTS', 'SUPPLIES', 'SOIL_TILES', 'SOIL_TREES', 'WHEAT', 'YOUNG_WHEAT',
      'CP_TREES', 'CP_BIRD_JUMP', 'CP_CROW_FLY', 'FARMER_HERO', 'PROPS_SHEET'].map(k => assetValues[k]),
    ...Object.values(assetValues.NPC_CAST),
    houses.hill_ground_spring,
    ...Object.entries(houses).filter(([k]) => inWorld(k)).map(([, url]) => url),
  ].filter(Boolean))];
  const bootFiles = bootUrls.map(url => readFileSync(distDir + '/' + url));
  const bootData = Buffer.concat(bootFiles);
  const bootRel = `assets/boot-${createHash('sha1').update(bootData).digest('hex').slice(0, 8)}.bin`;
  writeFileSync(distDir + '/' + bootRel, bootData);
  const bootPack = { file: './' + bootRel, files: bootUrls.map((url, i) => [url, bootFiles[i].length, MIME[extname(url)]]) };

  const manifestJs = Object.entries({ ...assetValues, BOOT_PACK: bootPack, MAP_FX: mapFxUrls })
    .map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`)
    .join('\n') + '\n';
  writeFileSync(distDir + '/assets-manifest.js', manifestJs);

  // Thay 3 thẻ <script> nhúng lớn trong template bằng thẻ nạp file rời
  const scriptBlock = /<script>\s*const CALL = "[^"]*";[\s\S]*?<\/script>\s*<script>\/\*PHASER\*\/<\/script>\s*<script>\/\*GAME\*\/<\/script>/;
  const loaderTags = [
    '<script src="./assets-manifest.js"></script>',
    '<script src="./art.js"></script>',
    '<script src="./vendor/phaser.min.js"></script>',
    '<script src="./game.js"></script>',
  ].join('\n');
  if (!scriptBlock.test(html)) throw new Error('Không tìm thấy cụm <script> placeholder trong src/index.template.html');
  html = html.replace(scriptBlock, loaderTags)
    .replace('/*YEP_CROWN*/', () => yepCrownUrl)
    .replace('/*FAVICON32*/', () => favicon32Url)
    .replace('/*FAVICON*/', () => faviconUrl);
  writeFileSync(distDir + '/index.html', html);

  const gameKb = (out.outputFiles[0].text.length / 1024).toFixed(1);
  for (const [name, code] of Object.entries(mapFx)) console.log(`fx map ${name}: ${(code.length / 1024).toFixed(1)} KB (tải khi vào map)`);
  console.log(`ok (split) index.html ${(html.length / 1024).toFixed(1)} KB, game.js ${gameKb} KB, manifest ${(manifestJs.length / 1024).toFixed(1)} KB, gói khởi động ${bootUrls.length} ảnh ${(bootData.length / 1024).toFixed(0)} KB`);
}
