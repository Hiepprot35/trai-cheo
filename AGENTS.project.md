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
- `src/core` dữ liệu chung, `src/scenes` các cảnh, `src/maps` bản vẽ từng khu, `src/systems` kinh tế/nhiệm vụ/thời tiết/âm thanh/vườn/nội thất, `src/ui` giao diện HTML.
- `src/globals/art.js` và `dogdata.js` là script thường (không phải module), các hàm `mk`, `R`, `E_`, `pixText`... là biến toàn cục. `dogdata.js` do công cụ sinh, không sửa tay.
- Hồ và đường là mặt nạ điểm ảnh trong `src/maps/terrain.js`; va chạm nước sinh từ mặt nạ đó. Muốn đổi hồ, sửa `PONDS` trong `buildWorld`, đừng vẽ tay lên canvas nền.
- Nông trại lưu theo ô 16×16 (`Garden.tiles`, khóa `trai-cheo-garden-v2`). Chỗ nào cuốc được do `world.canTill` quyết định.
- Thêm cửa hàng: khai báo trong `SHOPS` (`src/maps/shops.js`, `tex` là ảnh mặt tiền) và danh mục trong `SHOP_CATALOGS` (`economy.js`).
- `dist/` là đầu ra, không sửa tay, đã nằm trong .gitignore.
- Hiệu ứng pixel: gọi `playFx(scene, tên, x, y)` trong `src/systems/pixelfx.js`. Thư viện chép ở `src/vendor/pixelfx` (xem README ở đó); skill làm hiệu ứng mới ở `.claude/skills/pixelfx`.
- Nhân vật ghép từ bộ phận: sửa `assets/characters/chibi/{characters.json,parts/}` (xem README ở đó), chạy `python3 scripts/chibi/export.py` rồi build.
- `art.js` được nén lúc build (tên cấp ngoài cùng giữ nguyên). `archive/` là kho lưu, không import từ đó.

## Conventions

- Mỗi hệ thống tách file riêng, lưu localStorage bằng một khóa có hậu tố phiên bản (`trai-cheo-<tên>-v1`).
- Chữ trên canvas dùng `pixText`; font pixel không có đủ dấu hỏi chữ hoa nên biển hiệu viết không dấu.

## Gotchas

- Sửa code hoặc ảnh phải `npm run build` rồi mới thấy trong `dist/index.html`; mở `src/index.template.html` trực tiếp sẽ ra màn đen (placeholder chưa được thay).
- Trình duyệt hay giữ cache bản cũ khi thử qua server cục bộ, thêm `?v=...` vào URL để tải lại.
