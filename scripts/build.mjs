// Build game ra dist/:
// - Mặc định (`npm run build`): tách file chuẩn web cho Netlify / mở rộng sau này (không đội +33% base64).
// - `--single` (`npm run build:single`): gom 1 file dist/index.html duy nhất để gửi/chạy offline.
import {
  readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync, cpSync, rmSync,
} from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extname, basename, dirname } from 'node:path';
import { build, transformSync } from 'esbuild';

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
for (const cand of ['assets/images/special/office_player_avt.webp', 'assets/images/special/office_player_avt.png']) {
  if (existsSync(root + cand)) { houses.office_player_avt = toAssetUrl(cand); break; }
}

const out = await build({ entryPoints: [root + 'src/main.js'], bundle: true, write: false, format: 'iife', minify: true, target: 'es2020' });
const sheet = k => toAssetUrl(existsSync(root + `assets/images/sheets/${k}.webp`) ? `assets/images/sheets/${k}.webp` : `assets/images/sheets/${k}.png`);
const logoRel = existsSync(root + 'assets/brand/logo.webp') ? 'assets/brand/logo.webp' : 'assets/brand/logo.png';
const crownRel = 'assets/images/special/yep_crown_shot.jpg';

const assetValues = {
  CALL: toAssetUrl('assets/audio/call.wav'),
  LOGO: toAssetUrl(logoRel),
  FLOWERS: sheet('flowers_sheet'),
  CROPS: sheet('crops_sheet'),
  PLOWED_SOIL: sheet('plowed_soil'),
  WHEAT: sheet('wheat'),
  YOUNG_WHEAT: sheet('youngwheat'),
  CP_TREES: sheet('cp_trees'),
  CP_BIRD_JUMP: sheet('cp_bird_jump'),
  CP_CROW_FLY: sheet('cp_crow_fly'),
  CP_SMOKE: sheet('cp_smoke'),
  CP_DOOR: sheet('cp_door'),
  CP_WIN_STONE: sheet('cp_win_stone'),
  CP_WIN_WOOD: sheet('cp_win_wood'),
  FARMER_HERO: toAssetUrl('assets/characters/chibi/hero.png'),
  HERO_ANIM: JSON.parse(read('assets/characters/chibi/hero.json')),
  PROPS_SHEET: sheet('props_sheet'),
  HOUSES: houses,
  UI_ICONS: dir('assets/ui/icons'),
  BGS: dir('assets/backgrounds', f => basename(f, extname(f)).replace(/^bg_/, '')),
  NPC_CAST: dir('assets/characters/chibi/npc'),
  NPC_AVATARS: dir('assets/characters/chibi/avatars'),
};
const yepCrownUrl = existsSync(root + crownRel) ? toAssetUrl(crownRel) : '';
const favicon32Url = existsSync(root + 'assets/brand/favicon-32.png') ? toAssetUrl('assets/brand/favicon-32.png') : '';
const faviconUrl = existsSync(root + 'assets/brand/favicon.png') ? toAssetUrl('assets/brand/favicon.png') : '';

let html = read('src/index.template.html');

if (SINGLE) {
  const parts = {
    ...Object.fromEntries(Object.entries(assetValues).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])),
    YEP_CROWN: yepCrownUrl,
    FAVICON32: favicon32Url,
    FAVICON: faviconUrl,
    DOGDATA: read('src/globals/dogdata.js'),
    ART: minified('src/globals/art.js'),
    PHASER: read('node_modules/phaser/dist/phaser.min.js'),
    GAME: out.outputFiles[0].text,
  };
  for (const [k, v] of Object.entries(parts)) html = html.replace(`/*${k}*/`, () => v);
  writeFileSync(distDir + '/index.html', html);
  console.log('ok (single)', (html.length / 1024 / 1024).toFixed(2) + ' MB');
} else {
  // Xuất JS tách file để trình duyệt & Netlify cache riêng từng phần
  mkdirSync(distDir + '/vendor', { recursive: true });
  cpSync(root + 'node_modules/phaser/dist/phaser.min.js', distDir + '/vendor/phaser.min.js');
  cpSync(root + 'src/globals/dogdata.js', distDir + '/dogdata.js');
  writeFileSync(distDir + '/art.js', minified('src/globals/art.js'));
  writeFileSync(distDir + '/game.js', out.outputFiles[0].text);

  const manifestJs = Object.entries(assetValues)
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
  console.log(`ok (split) index.html ${(html.length / 1024).toFixed(1)} KB, game.js ${gameKb} KB, manifest ${(manifestJs.length / 1024).toFixed(1)} KB`);
}
