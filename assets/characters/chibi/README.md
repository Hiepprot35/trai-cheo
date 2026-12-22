# Style nhân vật chibi

Game nhúng thẳng ảnh trong thư mục này. Đừng sửa tay: sửa nguồn ở `scripts/chibi/` rồi chạy
`python3 scripts/chibi/export.py` và `npm run build`.

- `hero.png`: nhân vật chính, ô 56x53. Hàng: đứng (2), đi (4), cuốc (6), chặt (6).
  Cột = hướng * 6 + khung, hướng theo thứ tự xuống, trái, phải, lên.
- `npc/<tên>.png`: ô 32x47, 4 khung đi; hàng xuống, trái, phải, lên.
- `avatars/avt_<tên>.png`: 48x48 cho khung hội thoại. Avatar nhân vật chính vẫn là `office_player_avt`.
- `extra/`: dáng bê đồ và đồ vật, game chưa dùng.

Gán kiểu NPC trong game cho sheet: `NPC_CAST_OF` trong `src/globals/art.js`.
