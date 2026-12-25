# Trại Chẻo (Phaser 3)

Game pixel 2D: nuôi bé Chẻo, cuốc đất trồng trọt, nuôi gia súc, mua sắm trong cửa hàng, kiếm xu, nhận nhiệm vụ, đi tàu tới Nhật Bản, văn phòng và tiệc YEP.

## Chạy

```bash
npm install        # lần đầu
npm run build         # dist/ tách file, cho web
npm run build:single  # dist/index.html một file, chạy offline
```

Sửa code hoặc ảnh xong phải build lại. Deploy: đưa thư mục `dist/` lên Netlify.

## Cấu trúc

```
assets/                ảnh, âm thanh, logo (nguồn gốc, được nhúng lúc build)
  images/{buildings,props,npcs,animals,tilesets,sheets,special}
  codixel_*/           script và ảnh sinh ra cho nhân vật, từng map (xem export.cjs)
  ui/icons  backgrounds  audio  brand
src/
  main.js              điểm vào, chỉ mở màn hình tiêu đề
  app/                 khởi động: titleScreen, loadingScreen, boot (tạo Phaser.Game)
  engine/              phần dùng lại được: assets (nạp theo gói), PackScene, Actor, Hearts, Footprints
  content/             khai báo nội dung: scenes (danh sách cảnh), packs (ảnh của từng map),
                       destinations (ga tàu), speakers (người nói trong hội thoại)
  core/data.js         hằng số, trạng thái chung
  scenes/              mỗi cảnh một file (world, house, cafe, shop, office, yep, japan...)
    base/              BaseScene và các phần chung: người chơi, menu, bản đồ nhỏ, dẫn đường
                       nhiệm vụ, StationScene (map đi tàu tới), StreetScene (map phố)
    world/             các mảng của sân: nông trại, vật nuôi, chó, dân làng, khách...
  maps/                bản vẽ từng khu; cache.js dựng bản đồ khi cần
  systems/             luật chơi: economy, quest, weather, sfx, path, garden, furniture...
  ui/                  giao diện HTML phủ lên game
  globals/             art.js (hàm vẽ pixel) và dogdata.js (ảnh chó), nạp như script thường
  vendor/pixelfx/      thư viện hiệu ứng pixel
  index.template.html  khung HTML và CSS
scripts/               build.mjs, check.mjs
archive/               code và ảnh không còn dùng, build không đọc
docs/ specs/           ý tưởng và đặc tả (quy trình SDD)
```

## Nạp theo map

Vào map nào mới tải ảnh của map đó, lần sau vào lại dùng ngay. Trong lúc chờ có màn "Đang vào …". Nền sân theo mùa cũng chỉ tải mùa đang chơi (và mùa đông, tải ngầm).

Ở bản tách file, ảnh cần lúc mở game được build gộp thành một file `assets/boot-*.bin` (xem `src/engine/bootPack.js`), nên server chậm hay điện thoại chỉ phải tải vài chục request thay vì vài trăm. Dòng `[Load]` trong console cho biết từng bước mất bao lâu.

Thêm map mới:

1. Viết cảnh trong `src/scenes/`, kế thừa `BaseScene` (map đi tàu: `StationScene`; phố dựng từ bố cục: `StreetScene`; `PackScene` nếu cảnh tự lo camera và điều khiển).
2. Khai gói ảnh trong `src/content/packs.js`.
3. Thêm một dòng trong `src/content/scenes.js`. Nếu đi bằng tàu thì thêm ga trong `src/content/destinations.js`.

## Thêm ảnh mới

Bỏ file PNG vào đúng thư mục trong `assets/images/` (buildings, props, npcs, animals) hoặc `assets/ui/icons`. Build tự quét thư mục, **tên file (không đuôi) là khóa** dùng trong code và phải duy nhất.

Ảnh mới mặc định được tải cùng sân trại. Ảnh chỉ dùng cho map khác: đặt tên theo tiền tố riêng (ví dụ `cpi_` cho trong nhà), rồi thêm tiền tố đó vào `NOT_IN_WORLD` trong `src/content/worldImages.js` và khai gói của map trong `src/content/packs.js`.
