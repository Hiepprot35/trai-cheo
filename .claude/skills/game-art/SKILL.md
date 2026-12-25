---
name: game-art
description: Chuẩn góc nhìn (kiểu Stardew Valley, nhìn chếch từ trên), cấu trúc, màu, va chạm và tối ưu cho đồ vật trong game Trại Chẻo. Đọc trước khi vẽ, sinh, sửa hoặc thêm vào game bất kỳ đồ vật, nội thất, cây, hàng rào, công trình, con vật hay ảnh đạo cụ nào.
---

# Chuẩn đồ vật Trại Chẻo

Hình và asset đều tự làm. "Kiểu Stardew" chỉ nói về góc nhìn và cách dựng khối, không chép ảnh, không dò nét theo asset của game khác.

## 1. Góc nhìn: nhìn chếch từ phía nam (front top-down)

Camera đứng ở phía nam, chúi xuống. Không có điểm tụ.

- Trục X màn hình = trục X thế giới.
- Trục Y màn hình = chiều sâu (bắc-nam) **trừ** chiều cao.
- Mỗi khối chỉ lộ **mặt trên** và **mặt trước**. Không vẽ mặt bên.
- Cạnh ngang thì nằm ngang, cạnh đứng thì thẳng đứng. Không có đường chéo 2:1 (đó là isometric).
- Mặt tròn (miệng thùng, bàn tròn, giếng) là elip cao ≈ 0.6 × rộng.

```
     ┌────────┐ ┐
     │ mặt    │ │ D = chiều sâu (bằng chiều cao hộp va chạm)
     │ trên   │ ┘      sáng hơn
     ├────────┤ ┐
     │ mặt    │ │ H = chiều cao vật
     │ trước  │ ┘      tối hơn 1 nấc
     └───●────┘   ● điểm chân (giữa đáy) = toạ độ đặt và độ sâu vẽ
```

Vật đặc: **rộng ảnh = W, cao ảnh = D + H**.

Thử nhanh: lật ngang ảnh mà thấy hướng nhìn đổi (lộ hông trái thành hông phải) là sai góc.

## 2. Đơn vị và tỉ lệ

- 1 ô = **16×16 px thế giới**. 1 px ảnh = 1 px thế giới.
- Vẽ đúng cỡ sẽ hiện trong game. Ảnh mới đặt `scale = 1`. Không thu/phóng 0.6, 0.78, 1.08: pixel sẽ to nhỏ không đều.
- Không phóng to ảnh trước khi lưu, không để hai cỡ pixel trong một ảnh.
- Mốc so sánh: **nhân vật cao 26 px** trong game.

| Loại | Chân đế W×D (px) | Cao ảnh (px) |
|---|---|---|
| Đồ nhỏ (chậu, cuốc đá, nấm) | 16×8 | 12–24 |
| Thùng, rương, sọt | 16×12 | 18–24 |
| Ghế đẩu / ghế dài | 16×10 / 32×10 | 16 / 20 |
| Bàn | 32×16 đến 48×24 | 24–36 |
| Tủ, kệ | 32×12 | 36–44 (cao hơn đầu người) |
| Đèn đường | 8×6 | 44–50 |
| Rào | 16×8 một mảnh | 24 |
| Cây | gốc 16×10 | 60–90, tán rộng 44–72 |
| Nhà | rộng 80–224, va chạm sâu 28 | 96–165 |

Cửa đi được phải cao ≥ 25 px và rộng ≥ 14 px (mặc định của bộ dựng nhà gỗ). Mặt bàn, quầy cao 10–14 px (ngang hông nhân vật).

## 3. Cấu trúc một đồ vật

Dựng theo thứ tự, từ dưới lên:

1. **Chân đế**: hình chữ nhật W×D. Chốt trước khi vẽ, vì va chạm lấy từ đây.
2. **Khối**: ghép từ hộp, trụ, mái. Mỗi khối có mặt trên và mặt trước.
3. **Vật liệu**: vân gỗ, mạch đá, ván lợp. Cụm ≥ 2 px, không rắc pixel lẻ.
4. **Ánh sáng** từ **trên-trái**: mép trên-trái có 1 px sáng, phải và dưới tối đi. Khe dưới mặt bàn/mái tối thêm 1 nấc.
5. **Viền** 1 px bằng màu tối nhất của chính vật liệu (hoặc `#2e1a28`). Không dùng đen `#000`.
6. **Bóng tiếp đất**: elip bán trong suốt (alpha 80, `rgb(30,40,80)`), rộng ≈ 0.9 W, không lệch sang một bên quá 2 px.

Đáy ảnh phải chạm pixel thấp nhất của vật hoặc bóng: **0 px trống bên dưới**. Ảnh động thì mọi khung cùng kích thước, cùng điểm chân.

### Theo loại

- **Hộp** (rương, quầy): mặt trên sáng, gờ 1 px ở cạnh trước, mặt trước có chi tiết.
- **Bàn, ghế**: thấy rõ mặt trên; chân trước vẽ đủ, chân sau chỉ ló phần dưới mặt. Ghế quay ngang dùng ảnh riêng rồi lật.
- **Trụ** (thùng, giếng): elip trên, thân thẳng, đáy cong cùng elip, đai tối ôm theo elip.
- **Cây**: gốc loe 16 px, thân thấy được, tán sáng ở đỉnh trái, đáy tán tối. Bốn mùa dùng chung dáng, chỉ đổi màu.
- **Rào, đường, đất**: autotile theo 4 hướng (mask bit), như `ff_at_fence_*`.
- **Đi xuyên qua được** (cổng, sạp, mái hiên): tách ảnh `sau` và `trước/mái`, mỗi ảnh một độ sâu, như `srw_mkt_back/counter/roof`.
- **Nhà**: **bắt buộc** dùng `render(spec, state)` trong `assets/codixel_log_houses/house.cjs`: mái chữ A mặt trước, hai dốc mái đi thẳng lên, tường khúc gỗ, không tường hông. Thêm spec, không vẽ tay. Các ảnh tĩnh cũ trong `buildings/home`, `buildings/japan` có tường hông chéo: **không lấy làm mẫu**.
- **Cây mới**: ưu tiên sinh bằng `assets/codixel_oak/`.

## 4. Màu

- Mỗi vật liệu một dải 5–6 nấc: tối ngả tím lạnh, sáng ngả vàng ấm.
- Dùng lại dải `WOOD`, `ROOF`, `STONE`, `MOSS`, `GLOW` trong `assets/codixel_log_houses/parts.cjs`. Chỉ thêm dải mới khi không dải nào hợp.
- Số màu một khung: đồ nhỏ ≤ 24, cây và đồ lớn ≤ 48, nhà ≤ 160.
- Alpha chỉ 0 hoặc 255, trừ bóng (80) và ánh đèn.
- Dither chỉ ở ranh giới giữa hai nấc, không phủ cả mặt.

Ảnh do AI sinh hoặc thu nhỏ từ ảnh lớn thường có vài trăm màu và viền nhoè: phải lượng tử hoá (`P.quantize`), dọn pixel lẻ (`P.cleanup`) rồi mới đưa vào.

## 5. Đưa vào game

- Đặt theo điểm chân: `setOrigin(0.5, 1)`, `setDepth(footY)`.
- Va chạm = chân đế: `{x: footX - W/2, y: footY - D, w: W, h: D}`. Hàm `put(tex, x, y, w, h)` trong `src/maps/outdoor.js` và `FURNITURE` (`w`, `h`) đã theo cách này.
- Thảm, đồ dẫm lên được: `walkable`, độ sâu âm.
- Vật cao che người: để hệ `occluders` làm mờ (tự áp cho ảnh cao ≥ 30 px).
- Tên: `<nhóm>_<vật>[_<biến thể>][_<mùa>][_fN]`, duy nhất toàn bộ `assets/images`.

## 6. Tối ưu

- Lưu **WebP lossless**: `python3 scripts/to_webp.py <ảnh.png>`.
- Sinh bằng code thì để script sinh trong `assets/codixel_*/`, không sửa tay đầu ra.
- Ảnh động gộp thành **một sheet**, không tách từng khung thành file. Không chép khung `_f0` thành file tĩnh trùng.
- Trái/phải đối xứng thì dùng `setFlipX`, không lưu hai ảnh (vật đối xứng sáng tối chấp nhận được khi nhỏ hơn 24 px).
- Đổi mùa: chỉ vẽ lại phần đổi; nền lớn thì nạp mùa hiện tại trước, mùa khác nạp sau.
- Cắt sát ảnh. Ảnh tĩnh nhỏ ≤ 4 KB, sheet ≤ 64 KB.
- Vật vẽ lặp nhiều (cỏ, hoa, sỏi): tạo texture một lần rồi dùng lại, hoặc bake vào nền; không `Graphics` vẽ lại mỗi khung hình.

## 7. Làm xong phải kiểm

```bash
python3 scripts/art_check.py assets/images/props/farm/prop_moi.webp
npm run check && npm run build
```

Rồi **nhìn tận mắt**: chạy `dist/`, đặt vật cạnh nhân vật và một nhà gỗ, chụp màn hình. So cỡ, góc nhìn, hướng sáng, đi vòng trước và sau để xem độ sâu và va chạm.

- [ ] Chỉ thấy mặt trên và mặt trước
- [ ] Sáng từ trên-trái, không viền đen
- [ ] `scale = 1`, đáy không trống
- [ ] Va chạm đúng chân đế, người đi ra sau được che đúng
