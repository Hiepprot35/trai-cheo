# Nhân vật chibi (ghép bộ phận)

Sửa `characters.json` hoặc ảnh trong `parts/`, rồi chạy:

```bash
python3 scripts/chibi/export.py && npm run build
```

`hero.png`, `npc/`, `avatars/`, `extra/hero_carry.png` là đầu ra, đừng sửa tay. Xem mọi bộ phận ở `docs/output/parts_catalog.png`.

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

## Chân dung

Bỏ ảnh vuông vào `source/<tên>.png` (hoặc webp, jpg). Chưa có ảnh thì dùng bản vẽ tạm từ `portrait.py`.
Avatar nhân vật chính là `assets/images/special/office_player_avt.webp`.
