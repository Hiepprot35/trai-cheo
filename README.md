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
  characters/chibi/    nhân vật chính, NPC, avatar (sinh từ scripts/chibi/)
  ui/icons  backgrounds  audio  brand
src/
  main.js              điểm vào, nạp ảnh rồi tạo Phaser.Game
  core/data.js         hằng số, trạng thái chung, bản đồ sân và nhà
  scenes/scenes.js     các cảnh (World, House, Cafe, Office, Yep, Shop)
  maps/                bản vẽ từng khu: cafe, office, yep, station, spiritedTown;
                       terrain (nền, đường, hồ vẽ điểm ảnh theo mùa), shops (nội thất cửa hàng)
  systems/             economy, quest, weather, sfx, path, garden (nông trại theo ô), furniture
  ui/ui.js             giao diện HTML phủ lên game
  globals/             art.js (hàm vẽ pixel) và dogdata.js (ảnh chó), nạp như script thường
  index.template.html  khung HTML và CSS
scripts/               build.mjs, check.mjs, chibi/ (vẽ nhân vật)
archive/               code và ảnh không còn dùng, build không đọc
docs/ specs/           ý tưởng và đặc tả (quy trình SDD)
```

## Thêm ảnh mới

Bỏ file PNG vào đúng thư mục trong `assets/images/` (buildings, props, npcs, animals) hoặc `assets/ui/icons`. Build tự quét thư mục, **tên file (không đuôi) là khóa** dùng trong code và phải duy nhất.
