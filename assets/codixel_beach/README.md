# Map bãi biển 1152×720

Bãi 512×320 nằm ở gốc `OX, OY` trong thế giới rộng (để phóng cùng mức với Trại Chẻo). Toạ độ trong `scene.cjs` và `beach.js` là toạ độ bãi cộng gốc đó. Bờ và nước lặp ngang mỗi 384 px.

`scene.cjs` là nguồn duy nhất. Không sửa tay `export/` hay `beach.html`.

```bash
node assets/codixel_beach/export.cjs    # tách asset + manifest, tự ghép lại để đối chiếu
node assets/codixel_beach/build.cjs     # dựng beach.html
node assets/codixel_beach/preview.cjs --gif
```

## export/

| Thư mục | Nội dung |
|---|---|
| `ground/` | nền biển, cát, cỏ (một ảnh 1152×720) |
| `structures/` | cầu tàu, thuyền đánh cá, dây neo, thuyền buồm |
| `props/` | dừa, đá, bụi cây, rào, khu ô che, đảo, vỏ sò, sao biển, thùng, xô |
| `chars/` | người câu, người ngồi, người đi dạo, mòng biển |
| `fx/` | nước động (96 khung), bọt, vệt rẽ nước, gợn quanh phao |
| `shadows/` | bóng đổ, tách riêng khỏi vật |
| `layers/` | 5 ảnh trọn lớp ở khung đầu, để tham khảo |

Sheet xếp khung từ trái sang phải, trên xuống dưới. Tốc độ 12 khung/giây, một vòng 96 khung.

## manifest.json

- `assets[tên]`: `file`, rồi `width`/`height` (ảnh đơn) hoặc `frameWidth`/`frameHeight`/`frames`/`columns` (sheet).
- `layers[]`: xếp từ dưới lên. `need` là các công tắc phải bật. `items` vẽ theo đúng thứ tự.
- Mỗi item: `x`, `y` là góc trên-trái (Phaser: `setOrigin(0, 0)`), `footY` là chân vật để xếp độ sâu.
  - `frame`: khung cố định. `seq`: khung theo thời gian, `seq[t % seq.length]`.
  - `track`: vật di chuyển, mỗi khung `[x, y, khung, lật]`.
  - `flip`: lật ngang. `shadow`: là bóng.

Chưa có hộp va chạm.

## Trong game

Map "Bãi biển" (`src/scenes/beach.js`), đi tới bằng tàu (E ở đầu lối đất, hoặc phím T).

- `scripts/build.mjs` đọc `export/manifest.json` thành biến `BEACH`; ảnh chỉ tải khi vào map.
- Va chạm, chỗ đứng của dân làng và ga nằm trong `beach.js`, không có trong manifest. Đổi bờ biển hay cầu tàu ở `scene.cjs` thì sửa cả `shoreY`, `PIER` trong `beach.js`.
- Game không dùng `beach_fisher`, `beach_sitter`, `beach_walker`: người trong map là dân làng của game.
- Sửa cảnh: chạy lại `export.cjs` rồi `npm run build`.
