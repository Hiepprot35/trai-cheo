# Nhân vật chibi (ghép bộ phận)

Sửa `characters.json`, `animations.json` hoặc ảnh trong `parts/`, rồi chạy:

```bash
python3 scripts/chibi/export.py && npm run build
```

`hero.png`, `hero.json`, `npc/`, `avatars/`, `extra/hero_carry.png` là đầu ra, đừng sửa tay. Xem mọi bộ phận ở `docs/output/parts_catalog.png`.

## Công thức (`characters.json`)

```json
"mai": {"name": "Mai", "skin": "fair", "hair": "braid", "color": "brown", "face": "wink",
        "outfit": "sundress", "shirt": "fbd6b6", "outer": "7ab0e0", "eye": "43202c",
        "hat": "ribbon", "hatc": "d8485c", "extra": ["glasses"]}
```

- `hair`, `face`, `outfit`, `hat`, `extra`: tên file trong `parts/`.
- `skin`, `color` (màu tóc): tên màu trong `scripts/chibi/compose.py`. `shirt`, `outer`, `hatc`, `eye`: mã hex.
- Tuỳ chọn: `accent` (nơ, đai), `gloves`, `cuffs`. Áo hở vai thì đặt `shirt` bằng màu da.
- `hero` là nhân vật chính. Khoá khác là NPC; gán cho kiểu NPC trong game ở `NPC_CAST_OF` (`src/globals/art.js`).

## Khung bộ phận (`parts/<loại>/<tên>.png`)

Ô 32x44, ba cột: nhìn xuống, nhìn phải, nhìn sau (nhìn trái là bản lật). Tóc có hai hàng: lớp sau lưng và lớp trước.
Không vẽ viền (lúc ghép tự viền). Thứ tự ghép: tóc sau, đồ, mặt, tóc trước, phụ kiện, mũ.

Tô bằng màu khoá để công thức đổi được màu (`REF` trong `compose.py`):

| Vùng | Màu khoá (tối → sáng) |
|---|---|
| Tóc | `211c2e` `39324a` `584d72` `8c7fb0` |
| Da, bóng da, má | `fbd6b6` `e5a98c` `f09d94` |
| Mắt, đốm sáng | `43202c` `ffffff` |
| Áo trong, bóng | `f8f1e6` `d5c5ba` |
| Đồ ngoài, bóng | `54465e` `382e42` |
| Điểm nhấn | `b9495c` |
| Mũ (tối, chính, sáng) | `753222` `a84838` `c66c5c` |
| Gọng kính | `b08a4a` |

## Chuyển động (`animations.json`)

Mỗi động tác có `fps`, `loop`, `game` (đưa vào sheet của game) và danh sách khung cho ba hướng `down`, `right`, `up`
(nhìn trái là bản lật). Mỗi khung một dòng:

```json
{"step": 0, "bob": 1, "layers": ["body", {"tool": "hoe_down", "at": [10, 22]}, {"arm": "grip_low", "at": [7, 20]}]}
```

- `fps`: game chỉ dùng cho `idle`; nhịp đi theo tốc độ chạy, cuốc và chặt trải đều trong 0,42 giây.
- `step`: thế chân 0-3. `bob`: thân trên lệch mấy px (âm là nhún lên).
- `layers`: vẽ theo thứ tự. `body` là chân và thân; `arm`, `tool`, `fx` là ảnh trong `parts/arms`, `parts/tools`, `parts/fx`.
- `at`: góc trên trái của ảnh, tính từ góc trên trái thân (ô bộ phận lệch thêm 2, 6 px).
- Ảnh tay tô màu khoá (`W`, `G`, `Y`) và được tự viền; ảnh dụng cụ, bụi giữ nguyên màu.

Thêm khung: chép một dòng rồi sửa, cả ba hướng phải cùng số khung. Số khung `walk` phải là 4 vì NPC đọc cố định.
Thêm động tác mới vào đây thì sheet có thêm hàng, nhưng muốn game dùng vẫn phải gọi nó trong code.

## Chân dung

Bỏ ảnh vuông vào `source/<tên>.png` (hoặc webp, jpg). Chưa có ảnh thì dùng bản vẽ tạm từ `portrait.py`.
Avatar nhân vật chính là `assets/images/special/office_player_avt.webp`.
