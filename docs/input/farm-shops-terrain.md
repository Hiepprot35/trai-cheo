# Nông trại tự do, cửa hàng vào được, nền và hồ vẽ lại

## Vấn đề
- Nền đất và đường nhìn quá hoạt hình, lệch so với tranh nhà `house_*.png`.
- Hồ vuông bậc thang, đè lên chuồng gia súc và mái ga tàu; người và vật đứng lên được mặt nước.
- Vườn chỉ có 20 ô cố định, chuồng nhỏ, các cửa hàng trong phố chỉ là mặt tiền.

## Mục tiêu
- Nền cỏ/tuyết, đường cuội, hồ vẽ từng điểm ảnh theo mùa, viền bờ rõ như tranh nhà.
- Hồ có hình cong mượt, nước chặn đường đi, không chồng lên chuồng hay ga. Đứng cạnh ao bấm E để múc nước.
- Cuốc đất được ở bất cứ đâu cho phép (như Stardew), mỗi ô gieo, tưới, thu hoạch.
- Dãy chuồng bò, lợn, gà rộng gấp đôi, nuôi nhiều con hơn.
- 6 cửa hàng vào được: Hoa Tươi, Trà Sữa, Tạp Hoá, Siêu Thị, Nhà Thuốc, Tiệm Bánh. Hạt giống mua ở đây.

## Phạm vi đã làm
`src/maps/terrain.js` (nền, hồ), `src/maps/shops.js` (nội thất cửa hàng), `src/systems/garden.js` (nông trại theo ô, lưu khóa `trai-cheo-garden-v2`, tự chuyển từ bản cũ), thêm hạt giống và đồ bán vào `economy.js`, `ShopScene` trong `scenes.js`.

## Ràng buộc
- Hạt giống phải mua (tặng gói khởi đầu một lần). Cây vẫn lớn theo giờ thật, chưa có chu kỳ ngày.
- Biển hiệu viết không dấu vì font pixel thiếu dấu hỏi chữ hoa.

## Chưa làm
- Chu kỳ ngày, mùa vụ riêng cho cây, công cụ chọn được (cuốc, bình tưới, rìu).
- Hoạt ảnh bán hàng, quầy riêng cho từng loại hạt.
