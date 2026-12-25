# Project Rules

Project-specific rules, architecture notes, and conventions for this repo.

**You own this file — em never overwrites it, not even with `em init --force`.**
`AGENTS.md` beside it is em-managed and is rewritten on every `em init`, so
anything you want to survive an upgrade belongs here.

Rules here take precedence over `AGENTS.md` when the two disagree.

## Stack

JavaScript (ES modules) + Phaser 3.90, bundle bằng esbuild. Build: `npm run build` (ra `dist/` tách file), `npm run build:single` (một file chạy offline). `npm run check` kiểm cú pháp và khóa ảnh trùng; chưa có test hay lint.

## Repo layout

- `assets/` nguồn ảnh/âm thanh. Thêm PNG vào `assets/images/{buildings,props,npcs,animals}` hoặc `assets/ui/icons` thì build tự nhúng; tên file (không đuôi) là khóa, phải duy nhất.
- `src/app` khởi động, `src/engine` phần dùng lại (nạp theo gói, PackScene, Actor, Hearts, Footprints, onSceneUpdate), `src/content` khai báo cảnh/gói ảnh/ga tàu/người nói, `src/core` dữ liệu chung, `src/scenes` mỗi cảnh một file (`base/` phần chung, `world/` các mảng của sân, `shop/` sự kiện quán bia), `src/maps` bản vẽ từng khu, `src/systems` kinh tế/nhiệm vụ/thời tiết/âm thanh/vườn/nội thất, `src/ui` giao diện HTML.
- Ảnh nạp theo map: cảnh kế thừa `PackScene`, gói khai trong `src/content/packs.js`, không viết `preload()` riêng để nạp cả kho. Ảnh mới mặc định vào gói sân; ảnh của map khác phải khớp tiền tố trong `NOT_IN_WORLD` (`src/content/worldImages.js`, build cũng đọc file này nên nó không được import gì). Cảnh mới đăng ký trong `src/content/scenes.js`.
- Bản tách file gộp ảnh khởi động vào `assets/boot-*.bin`. Code nạp ảnh sân phải đi qua `loadImg` hoặc `loadPack` (cả hai đổi URL bằng `assetUrl`), `new Image()` hay `this.load.image` tự viết sẽ tải lại file lẻ.
- esbuild không báo lỗi khi dùng tên chưa `import` (nó thành biến toàn cục), nên build qua chưa đủ: chuyển code giữa các file xong phải mở đúng map đó chạy thử.
- `src/globals/art.js` và `dogdata.js` là script thường (không phải module), các hàm `mk`, `R`, `E_`, `pixText`... là biến toàn cục. `dogdata.js` do công cụ sinh, không sửa tay.
- Hồ và đường là mặt nạ điểm ảnh trong `src/maps/terrain.js`; va chạm nước sinh từ mặt nạ đó. Muốn đổi hồ, sửa `PONDS` trong `buildWorld`, đừng vẽ tay lên canvas nền.
- Nông trại lưu theo ô 16×16 (`Garden.tiles`, khóa `trai-cheo-garden-v2`). Chỗ nào cuốc được do `world.canTill` quyết định.
- Thêm cửa hàng: khai báo trong `SHOPS` (`src/maps/shops.js`, `tex` là ảnh mặt tiền) và danh mục trong `SHOP_CATALOGS` (`economy.js`).
- `dist/` là đầu ra, không sửa tay, đã nằm trong .gitignore.
- Hiệu ứng pixel: gọi `playFx(scene, tên, x, y)` trong `src/systems/pixelfx.js`. Thư viện chép ở `src/vendor/pixelfx` (xem README ở đó); skill làm hiệu ứng mới ở `.claude/skills/pixelfx`.
- Hiệu ứng riêng của một map (gió trên cây, sóng lúa, lá rơi...): viết `src/fx/maps/<tên>.js`, gọi `attachMapFx(scene, '<tên>', ctx)` trong cảnh. Build ra file riêng, vào map mới tải; không import mã game trong đó (đưa qua `ctx`). Mảnh dùng lại ở `src/fx/plants/`, bụi chui được ở `src/systems/bushes.js`.
- Câu cá: luật chơi ở `src/features/fishing/` (đi cùng file map, hiện là bãi biển), loài cá ở `src/systems/fishData.js`, hình cá ở `fishIcons.js`. Map khác muốn câu được thì tạo file map gọi `createFishing` và đưa `ctx.open(x, y)` cho biết đâu là nước.
- Nhân vật chính và dân làng lấy từ `assets/codixel_villagers/export/` (hero.png, npc/*.png).
- Map phố dựng từ bố cục: cảnh kế thừa `scenes/base/StreetScene.js` (khai `cfg.build`, `cfg.pins`, viết `decorate()`, tuỳ chọn `onSeason`/`animate`); phần dựng nền, va chạm, thời tiết dùng `maps/layoutMap.js`.
- Cảnh tự khai phần của mình thay vì thêm `if (scene.key === ...)`: `mapDetail()` (bản đồ nhỏ), `questNav()` (lưới dẫn đường), `useShop(cửa)` (cửa có xử lý riêng), `placeName`. Đích nhiệm vụ mới thêm vào bảng `TARGETS` trong `scenes/base/QuestGuide.js`.
- Người đứng trong map dùng chung cử động ở `scenes/base/npcMotion.js`.
- `art.js` được nén lúc build (tên cấp ngoài cùng giữ nguyên). `archive/` là kho lưu, không import từ đó.

## Conventions

- Vẽ hoặc thêm đồ vật, cây, công trình: theo `.claude/skills/game-art/SKILL.md` (góc nhìn, cỡ, màu, va chạm, tối ưu) và chạy `python3 scripts/art_check.py <ảnh>`.

- Mỗi hệ thống tách file riêng, lưu localStorage bằng một khóa có hậu tố phiên bản (`trai-cheo-<tên>-v1`).
- Chữ trên canvas dùng `pixText`; font pixel không có đủ dấu hỏi chữ hoa nên biển hiệu viết không dấu.

## Gotchas

- Sửa code hoặc ảnh phải `npm run build` rồi mới thấy trong `dist/index.html`; mở `src/index.template.html` trực tiếp sẽ ra màn đen (placeholder chưa được thay).
- Trình duyệt hay giữ cache bản cũ khi thử qua server cục bộ, thêm `?v=...` vào URL để tải lại.
- Sinh lại `dogdata.js` xong thì chạy `python3 scripts/dogs_webp.py` để build dùng ảnh WebP (quên thì build cảnh báo và giữ PNG).
