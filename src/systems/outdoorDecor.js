// Hệ thống mua & đặt cây cối, đèn sân vườn và tiểu cảnh ngoài trời trên bản đồ Trại Chẻo (lưu localStorage)
const OUTDOOR_KEY = 'trai-cheo-outdoor-decor-v1';

export const OUTDOOR_CATS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'tree', label: 'Cây cối' },
  { id: 'market', label: 'Khu chợ' },
  { id: 'lamp', label: 'Đèn' },
  { id: 'fence', label: 'Hàng rào' },
  { id: 'prop', label: 'Tiểu cảnh' },
  { id: 'placed', label: 'Đang bày' },
];

export const OUTDOOR_ITEMS = [
  // Đèn sáng mạnh
  { id: 'cx_lamp_post', tex: 'cx_lamp_post', name: 'Đèn cột sáng', desc: 'Sáng rõ, tỏa rộng khi trời tối', price: 90, cat: 'lamp', catLabel: 'Đèn', w: 8, h: 6, scale: 1, walkable: false, glow: { dy: -34, r: 84, c: 1 } },
  { id: 'cx_lamp_double', tex: 'cx_lamp_double', name: 'Đèn hai bóng', desc: 'Sáng rõ, tỏa rộng khi trời tối', price: 140, cat: 'lamp', catLabel: 'Đèn', w: 8, h: 6, scale: 1, walkable: false, glow: { dy: -26, r: 110, c: 1 } },
  { id: 'cx_lamp_red', tex: 'cx_lamp_red', name: 'Đèn lồng đỏ', desc: 'Sáng rõ, tỏa rộng khi trời tối', price: 100, cat: 'lamp', catLabel: 'Đèn', w: 8, h: 6, scale: 1, walkable: false, glow: { dy: -24, r: 80, c: 2 } },
  { id: 'cx_lamp_torch', tex: 'cx_lamp_torch', name: 'Đuốc lửa', desc: 'Sáng rõ, tỏa rộng khi trời tối', price: 60, cat: 'lamp', catLabel: 'Đèn', w: 8, h: 6, scale: 1, walkable: false, glow: { dy: -30, r: 72, c: 2 } },
  { id: 'cx_bush_0', tex: 'cx_bush_spring_0', name: 'Bụi rậm nhỏ', desc: 'Bụi lá xanh đậm', price: 12, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 8, scale: 1, walkable: false },
  { id: 'cx_bush_1', tex: 'cx_bush_spring_1', name: 'Bụi rậm lớn', desc: 'Bụi lá xanh đậm', price: 20, cat: 'tree', catLabel: 'Cây cối', w: 24, h: 8, scale: 1, walkable: false },
  // Đèn sân vườn & phố (có ánh sáng tự bật khi trời tối)
  { id: 'prop_stone_lantern', tex: 'prop_stone_lantern', name: 'Đèn đá vườn', desc: 'Tự sáng ánh vàng ấm khi trời tối', price: 65, cat: 'lamp', catLabel: 'Đèn', w: 14, h: 8, scale: 0.95, walkable: false, glow: { dy: -16, r: 44, c: 0 } },
  { id: 'lamp_post', tex: 'lamp_post', name: 'Đèn đường cổ điển', desc: 'Cột đèn sân trại tỏa sáng dịu ban đêm', price: 80, cat: 'lamp', catLabel: 'Đèn', w: 8, h: 6, scale: 1, walkable: false, glow: { dy: -31, r: 58, c: 1 } },
  { id: 'jp_lantern', tex: 'jp_lantern', name: 'Đèn lồng Nhật', desc: 'Ánh cam ấm áp mang vibe phố Shōtengai', price: 55, cat: 'lamp', catLabel: 'Đèn', w: 12, h: 8, scale: 1, walkable: false, glow: { dy: -18, r: 42, c: 2 } },
  { id: 'fr_lamp', tex: 'fr_lamp', name: 'Đèn phố Paris', desc: 'Đèn đường kiểu Pháp sang xịn', price: 85, cat: 'lamp', catLabel: 'Đèn', w: 8, h: 6, scale: 1, walkable: false, glow: { dy: -31, r: 58, c: 1 } },
  { id: 'kr_lamp', tex: 'kr_lamp', name: 'Đèn phố Seoul', desc: 'Đèn đường tối giản phong cách Hàn Quốc', price: 75, cat: 'lamp', catLabel: 'Đèn', w: 8, h: 6, scale: 1, walkable: false, glow: { dy: -28, r: 54, c: 0 } },

  // Tiểu cảnh & ghế ngồi
  { id: 'bench_wood', tex: 'bench_wood', name: 'Ghế gỗ công viên', desc: 'Ghế dài nghỉ chân dưới tán cây', price: 45, cat: 'prop', catLabel: 'Tiểu cảnh', w: 32, h: 10, scale: 1, walkable: false },
  { id: 'prop_birdhouse', tex: 'prop_birdhouse', name: 'Nhà chim gỗ', desc: 'Chuồng chim nhỏ xinh đặt cạnh vườn hoa', price: 55, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 8, scale: 1, walkable: false },
  { id: 'prop_stump', tex: 'prop_stump', name: 'Gốc cây gỗ', desc: 'Gốc cây mộc mạc trang trí bãi cỏ', price: 25, cat: 'prop', catLabel: 'Tiểu cảnh', w: 26, h: 12, scale: 1, walkable: false },
  { id: 'prop_log', tex: 'prop_log', name: 'Khúc gỗ nằm', desc: 'Khúc gỗ rừng tự nhiên ven lối đi', price: 30, cat: 'prop', catLabel: 'Tiểu cảnh', w: 28, h: 10, scale: 1, walkable: false },
  { id: 'prop_flowers_daisy', tex: 'prop_flowers_daisy', name: 'Khóm cúc trắng', desc: 'Đi qua được, rải quanh vườn rất xinh', price: 25, cat: 'prop', catLabel: 'Tiểu cảnh', w: 24, h: 10, scale: 1, walkable: true },
  { id: 'prop_flowers_lavender', tex: 'prop_flowers_lavender', name: 'Khóm oải hương', desc: 'Đi qua được, sắc tím dịu mắt', price: 30, cat: 'prop', catLabel: 'Tiểu cảnh', w: 20, h: 10, scale: 1, walkable: true },
  { id: 'prop_mushrooms', tex: 'prop_mushrooms', name: 'Cụm nấm rừng', desc: 'Đi qua được, đặt dưới gốc cây cực hợp', price: 20, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 10, scale: 1, walkable: true },
  { id: 'prop_reeds', tex: 'prop_reeds', name: 'Bụi lau ven ao', desc: 'Đi qua được, trang trí bờ nước tự nhiên', price: 20, cat: 'prop', catLabel: 'Tiểu cảnh', w: 20, h: 10, scale: 1, walkable: true },
  // Đá lát lối đi (tách từ assets/source/tilesets/road_copiar.webp)
  { id: 'road_stone_1', tex: 'road_stone_1', name: 'Phiến đá lát 1', desc: 'Đi qua được, lát lối đi sân vườn tự nhiên', price: 10, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'road_stone_2', tex: 'road_stone_2', name: 'Phiến đá lát 2', desc: 'Đi qua được, lát lối đi xen kẽ cho đỡ đơn điệu', price: 10, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'road_stone_pair_1', tex: 'road_stone_pair_1', name: 'Cặp đá lát chéo', desc: 'Đi qua được, rải ven lối đi rất xinh', price: 8, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'road_stone_pair_2', tex: 'road_stone_pair_2', name: 'Cặp đá lát ngang', desc: 'Đi qua được, đá nhỏ nối bước chân', price: 8, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'road_stone_pair_3', tex: 'road_stone_pair_3', name: 'Cặp đá lát lệch', desc: 'Đi qua được, phối cùng phiến đá tròn rất hợp', price: 8, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'road_stone_small', tex: 'road_stone_small', name: 'Đá cuội lát lối', desc: 'Đi qua được, điểm xuyết dọc đường đất', price: 6, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'road_stone_ring', tex: 'road_stone_ring', name: 'Vòng đá lát sân', desc: 'Đi qua được, cụm đá tròn 2×2 làm điểm nhấn sân', price: 25, cat: 'prop', catLabel: 'Tiểu cảnh', w: 32, h: 32, scale: 1, walkable: true },

  // Tiểu cảnh nông trại & bến cá (LPC)
  { id: 'ff_firewood_pile', tex: 'ff_firewood_pile', name: 'Đống củi lớn', desc: 'Đống củi khô mộc mạc cạnh nhà gỗ', price: 35, cat: 'prop', catLabel: 'Tiểu cảnh', w: 34, h: 16, scale: 0.72, walkable: false },
  { id: 'ff_anvil', tex: 'ff_anvil', name: 'Đe thợ rèn', desc: 'Đe sắt đặt trên gốc gỗ nhỏ', price: 45, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 12, scale: 0.85, walkable: false },
  { id: 'ff_sack_grain', tex: 'ff_sack_grain', name: 'Bao tải lúa', desc: 'Bao bố đựng đầy thóc lúa thu hoạch', price: 25, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 12, scale: 0.78, walkable: false },
  { id: 'ff_sacks_stack', tex: 'ff_sacks_stack', name: 'Chồng bao lúa mì', desc: 'Nhiều bao lúa xếp chồng kiểu nông trại', price: 50, cat: 'prop', catLabel: 'Tiểu cảnh', w: 40, h: 18, scale: 0.68, walkable: false },
  { id: 'ff_sacks_flour', tex: 'ff_sacks_flour', name: 'Bộ bao ngô vàng', desc: 'Ba bao mở đựng hạt ngô vàng tươi', price: 45, cat: 'prop', catLabel: 'Tiểu cảnh', w: 38, h: 16, scale: 0.68, walkable: false },
  { id: 'ff_sacks_veg', tex: 'ff_sacks_veg', name: 'Bộ bao rau xanh', desc: 'Ba bao đựng thảo mộc & rau tươi', price: 45, cat: 'prop', catLabel: 'Tiểu cảnh', w: 38, h: 16, scale: 0.68, walkable: false },
  { id: 'ff_crate_1', tex: 'ff_crate_1', name: 'Sạp ớt chuông đỏ', desc: 'Thùng gỗ bày ớt chuông đỏ rực', price: 30, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 12, scale: 0.78, walkable: false },
  { id: 'ff_crate_2', tex: 'ff_crate_2', name: 'Sạp cà rốt', desc: 'Thùng gỗ đầy cà rốt tươi cam rực', price: 30, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 12, scale: 0.78, walkable: false },
  { id: 'ff_crate_3', tex: 'ff_crate_3', name: 'Sạp bắp cải', desc: 'Thùng gỗ đựng bắp cải xanh mát', price: 30, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 12, scale: 0.78, walkable: false },
  { id: 'ff_crate_4', tex: 'ff_crate_4', name: 'Sạp dưa chuột', desc: 'Thùng gỗ đầy dưa chuột xanh giòn', price: 30, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 12, scale: 0.78, walkable: false },
  { id: 'ff_crate_5', tex: 'ff_crate_5', name: 'Sạp khoai tây', desc: 'Thùng gỗ bày khoai tây chắc củ', price: 30, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 12, scale: 0.78, walkable: false },
  { id: 'ff_crate_6', tex: 'ff_crate_6', name: 'Sạp cà chua', desc: 'Thùng gỗ đầy cà chua đỏ mọng', price: 30, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 12, scale: 0.78, walkable: false },
  { id: 'ff_crate_7', tex: 'ff_crate_7', name: 'Sạp rau quả vàng', desc: 'Thùng gỗ bày quả vàng tươi rói', price: 30, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 12, scale: 0.78, walkable: false },
  { id: 'ff_pier', tex: 'ff_pier', name: 'Cầu gỗ bến cá', desc: 'Đi qua được, lát cầu gỗ ven ao nước', price: 65, cat: 'prop', catLabel: 'Tiểu cảnh', w: 44, h: 44, scale: 0.65, walkable: true },
  { id: 'ff_boat', tex: 'ff_boat', name: 'Thuyền gỗ', desc: 'Thuyền chèo gỗ mộc mạc đặt ven bờ', price: 95, cat: 'prop', catLabel: 'Tiểu cảnh', w: 62, h: 24, scale: 0.56, walkable: false },
  { id: 'ff_boat_water', tex: 'ff_boat_water', name: 'Thuyền gỗ neo nước', desc: 'Thuyền chèo có gợn sóng nước quanh thân', price: 100, cat: 'prop', catLabel: 'Tiểu cảnh', w: 64, h: 24, scale: 0.56, walkable: false },

  // Hàng rào & cổng gỗ tự động nối liền theo ô 16×16 (từ bộ submission_daneeklu)
  { id: 'ff_fence_h', tex: 'ff_at_fence_10', autoFence: 'fence', name: 'Hàng rào gỗ', desc: 'Tự động nối liền ngang/dọc/góc/chữ T/+ khi đặt sát nhau', price: 10, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: false },
  { id: 'ff_fence_gate', tex: 'ff_fence_gate', fenceGroup: 'fence', name: 'Cổng gỗ', desc: 'Đi xuyên qua được, tự nối với hàng rào gỗ hai bên', price: 25, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: true },
  { id: 'ff_picket_h', tex: 'ff_at_picket_10', autoFence: 'picket', name: 'Rào trắng', desc: 'Tự động nối liền ngang/dọc/góc/chữ T/+ khi đặt sát nhau', price: 12, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: false },
  { id: 'ff_picket_gate', tex: 'ff_picket_gate', fenceGroup: 'picket', name: 'Cổng rào trắng', desc: 'Đi xuyên qua được, tự nối với rào trắng hai bên', price: 28, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: true },
  { id: 'ff_stone_h', tex: 'ff_at_stone_10', autoFence: 'stone', name: 'Tường rào đá', desc: 'Tường đá thấp, tự nối liền khi đặt sát nhau', price: 16, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: false },
  { id: 'ff_bamboo_h', tex: 'ff_at_bamboo_10', autoFence: 'bamboo', name: 'Rào tre', desc: 'Rào tre xanh, tự nối liền khi đặt sát nhau', price: 11, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: false },
  // Mảng nền đất 3×3 ô, đi qua được
  { id: 'nen_cam', tex: 'nen_cam_0', autoTile: 'nen_cam', name: 'Nền đất cam', desc: 'Đi qua được, lát từng ô, đặt sát nhau tự liền', price: 2, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'nen_cay', tex: 'nen_cay_0', autoTile: 'nen_cay', name: 'Nền đất cày', desc: 'Đi qua được, lát từng ô, đặt sát nhau tự liền', price: 2, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'nen_am', tex: 'nen_am_0', autoTile: 'nen_am', name: 'Nền đất ẩm', desc: 'Đi qua được, lát từng ô, đặt sát nhau tự liền', price: 2, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'nen_nut', tex: 'nen_nut_0', autoTile: 'nen_nut', name: 'Nền đất nứt', desc: 'Đi qua được, lát từng ô, đặt sát nhau tự liền', price: 2, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'nen_soi', tex: 'nen_soi_0', autoTile: 'nen_soi', name: 'Nền đất sỏi', desc: 'Đi qua được, lát từng ô, đặt sát nhau tự liền', price: 3, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  { id: 'nen_rom', tex: 'nen_rom_0', autoTile: 'nen_rom', name: 'Nền rơm', desc: 'Đi qua được, lát từng ô, đặt sát nhau tự liền', price: 2, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 16, scale: 1, walkable: true },
  // Giữ tương thích cho đồ rào cũ đã mua/đặt (tự nối liền luôn)
  { id: 'ff_fence_h_short', tex: 'ff_at_fence_10', autoFence: 'fence', name: 'Rào gỗ (cũ - nối tự động)', desc: 'Tự động nối liền khi đặt cạnh nhau', price: 10, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: false },
  { id: 'ff_fence_v', tex: 'ff_at_fence_5', autoFence: 'fence', name: 'Rào gỗ dọc (cũ - nối tự động)', desc: 'Tự động nối liền khi đặt cạnh nhau', price: 10, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: false },
  { id: 'ff_fence_post', tex: 'ff_at_fence_0', autoFence: 'fence', name: 'Cọc gỗ (cũ - nối tự động)', desc: 'Tự động nối liền khi đặt cạnh nhau', price: 6, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: false },
  { id: 'ff_picket_h_short', tex: 'ff_at_picket_10', autoFence: 'picket', name: 'Rào nhọn (cũ - nối tự động)', desc: 'Tự động nối liền khi đặt cạnh nhau', price: 12, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: false },
  { id: 'ff_picket_v', tex: 'ff_at_picket_5', autoFence: 'picket', name: 'Rào nhọn dọc (cũ - nối tự động)', desc: 'Tự động nối liền khi đặt cạnh nhau', price: 12, cat: 'fence', catLabel: 'Hàng rào', w: 16, h: 8, scale: 1, walkable: false },

  // Cây cối 4 mùa & cây cảnh quan (đủ hết trong shop Nội thất)
  { id: 's38_spring_0', tex: 's38_spring_0', name: 'Cây Xuân (Tán lớn A)', desc: 'Cây mùa xuân lá xanh tươi có quả nhẹ', price: 45, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 's38_spring_1', tex: 's38_spring_1', name: 'Cây Xuân (Tán lớn B)', desc: 'Cây mùa xuân dáng xòe mềm mại', price: 45, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 's38_spring_2', tex: 's38_spring_2', name: 'Cây Xuân (Không quả)', desc: 'Cây mùa xuân xanh mướt không quả', price: 40, cat: 'tree', catLabel: 'Cây cối', w: 14, h: 10, scale: 0.96, walkable: false },
  { id: 's38_spring_3', tex: 's38_spring_3', name: 'Cây Xuân (Cây nhỏ)', desc: 'Cây con mùa xuân đặt cạnh lối đi', price: 30, cat: 'tree', catLabel: 'Cây cối', w: 12, h: 8, scale: 0.96, walkable: false },
  { id: 's38_summer_0', tex: 's38_summer_0', name: 'Cây Hạ (Tán lớn A)', desc: 'Cây mùa hè xanh thẫm mát rượi', price: 45, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 's38_summer_1', tex: 's38_summer_1', name: 'Cây Hạ (Tán lớn B)', desc: 'Cây mùa hè che bóng sân vườn', price: 45, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 's38_summer_2', tex: 's38_summer_2', name: 'Cây Hạ (Không quả)', desc: 'Cây mùa hè tán gọn không quả', price: 40, cat: 'tree', catLabel: 'Cây cối', w: 14, h: 10, scale: 0.96, walkable: false },
  { id: 's38_summer_3', tex: 's38_summer_3', name: 'Cây Hạ (Cây nhỏ)', desc: 'Cây non mùa hè tươi tắn', price: 30, cat: 'tree', catLabel: 'Cây cối', w: 12, h: 8, scale: 0.96, walkable: false },
  { id: 's38_autumn_0', tex: 's38_autumn_0', name: 'Cây Thu (Tán lớn A)', desc: 'Cây mùa thu lá vàng cam rực rỡ', price: 45, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 's38_autumn_1', tex: 's38_autumn_1', name: 'Cây Thu (Tán lớn B)', desc: 'Cây mùa thu ấm áp tạo điểm nhấn', price: 45, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 's38_autumn_2', tex: 's38_autumn_2', name: 'Cây Thu (Không quả)', desc: 'Cây mùa thu lá vàng không quả', price: 40, cat: 'tree', catLabel: 'Cây cối', w: 14, h: 10, scale: 0.96, walkable: false },
  { id: 's38_autumn_3', tex: 's38_autumn_3', name: 'Cây Thu (Cây nhỏ)', desc: 'Cây thu nhỏ xinh đặt gần ghế gỗ', price: 30, cat: 'tree', catLabel: 'Cây cối', w: 12, h: 8, scale: 0.96, walkable: false },
  { id: 's38_winter_0', tex: 's38_winter_0', name: 'Cây Đông (Tán lớn A)', desc: 'Cây mùa đông phủ tuyết trắng', price: 45, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 's38_winter_1', tex: 's38_winter_1', name: 'Cây Đông (Tán lớn B)', desc: 'Cây mùa đông dáng rủ dịu nhẹ', price: 45, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 's38_winter_2', tex: 's38_winter_2', name: 'Cây Đông (Không quả)', desc: 'Cây mùa đông phủ tuyết gọn gàng', price: 40, cat: 'tree', catLabel: 'Cây cối', w: 14, h: 10, scale: 0.96, walkable: false },
  { id: 's38_winter_3', tex: 's38_winter_3', name: 'Cây Đông (Cây nhỏ)', desc: 'Cây thông/non mùa đông xinh xắn', price: 30, cat: 'tree', catLabel: 'Cây cối', w: 12, h: 8, scale: 0.96, walkable: false },
  { id: 'prop_pine_tree', tex: 'prop_pine_tree', name: 'Cây thông nhỏ', desc: 'Thông xanh trang trí sân vườn quanh năm', price: 50, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'prop_giant_pine', tex: 'prop_giant_pine', name: 'Cây thông Noel lớn', desc: 'Cây thông Noel khổng lồ tỏa sáng lễ hội', price: 180, cat: 'tree', catLabel: 'Cây cối', w: 34, h: 16, scale: 1, walkable: false, glow: { dy: -56, r: 78, c: 1 } },
  { id: 'tree_sakura', tex: 'tree_sakura', name: 'Cây hoa anh đào', desc: 'Tán hoa hồng phấn nhẹ nhàng', price: 75, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'tree_maple', tex: 'tree_maple', name: 'Cây phong đỏ', desc: 'Lá phong đỏ rực đậm chất mùa thu', price: 75, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'tree_ginkgo', tex: 'tree_ginkgo', name: 'Cây ngân hạnh', desc: 'Tán lá vàng óng sang trọng', price: 75, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'tree_birch', tex: 'tree_birch', name: 'Cây bạch dương', desc: 'Thân trắng thanh thoát hiện đại', price: 65, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'tree_cypress', tex: 'tree_cypress', name: 'Cây bách xanh', desc: 'Dáng thon cao trồng dọc lối đi rất đẹp', price: 60, cat: 'tree', catLabel: 'Cây cối', w: 14, h: 10, scale: 1, walkable: false },
  { id: 'tree_jade', tex: 'tree_jade', name: 'Cây ngọc bích', desc: 'Tán lá xanh ngọc dịu mắt', price: 65, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'tree_oak', tex: 'tree_oak', name: 'Cây sồi già', desc: 'Tán tròn rộng mát mẻ cho bãi cỏ', price: 65, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'tree_orange', tex: 'tree_orange', name: 'Cây cam trái', desc: 'Cây sai quả cam tươi nổi bật', price: 70, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'tree_plum', tex: 'tree_plum', name: 'Cây mận hoa', desc: 'Sắc tím hồng nổi bật góc vườn', price: 70, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'tree_willow', tex: 'tree_willow', name: 'Cây liễu rủ', desc: 'Cực hợp đặt bên hồ nước hoặc bãi biển', price: 75, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'tree_autumn', tex: 'tree_autumn', name: 'Cây lá thu', desc: 'Sắc lá cam nâu ấm áp', price: 60, cat: 'tree', catLabel: 'Cây cối', w: 16, h: 10, scale: 1, walkable: false },
  { id: 'cp_bush_1', tex: 'cp_bush_1', name: 'Bụi cây lớn', desc: 'Bụi lá xanh dày viền sân vườn', price: 20, cat: 'tree', catLabel: 'Cây cối', w: 28, h: 14, scale: 1, walkable: false },
  { id: 'cp_bush_2', tex: 'cp_bush_2', name: 'Bụi cây nhỏ', desc: 'Bụi lá nhỏ phối cạnh hàng rào', price: 15, cat: 'tree', catLabel: 'Cây cối', w: 22, h: 12, scale: 1, walkable: false },
  { id: 'cp_stump_1', tex: 'cp_stump_1', name: 'Gốc cây Craftpix A', desc: 'Gốc gỗ tròn trang trí rừng', price: 20, cat: 'tree', catLabel: 'Cây cối', w: 24, h: 12, scale: 1, walkable: false },
  { id: 'cp_stump_2', tex: 'cp_stump_2', name: 'Gốc cây Craftpix B', desc: 'Gốc cây lớn rêu phong', price: 22, cat: 'tree', catLabel: 'Cây cối', w: 28, h: 14, scale: 1, walkable: false },

  // Trọn bộ Khu Chợ SRW Marketplace (quầy bạt, bàn trưng bày, sọt quả, ghế, đèn lồng, cây chậu, pha lê, biển treo)
  { id: 'srw_mkt_stall_orange', tex: 'srw_mkt_stall_orange', name: 'Sạp chợ bạt Cam', desc: 'Quầy bạt SRW màu cam nổi bật có khung gỗ & quầy', price: 120, cat: 'market', catLabel: 'Khu chợ', w: 62, h: 32, scale: 0.88, walkable: false },
  { id: 'srw_mkt_stall_red', tex: 'srw_mkt_stall_red', name: 'Sạp chợ bạt Đỏ', desc: 'Quầy bạt SRW màu đỏ rực rỡ có khung gỗ & quầy', price: 120, cat: 'market', catLabel: 'Khu chợ', w: 62, h: 32, scale: 0.88, walkable: false },
  { id: 'srw_mkt_stall_pink', tex: 'srw_mkt_stall_pink', name: 'Sạp chợ bạt Hồng', desc: 'Quầy bạt SRW màu hồng pastel dễ thương', price: 120, cat: 'market', catLabel: 'Khu chợ', w: 62, h: 32, scale: 0.88, walkable: false },
  { id: 'srw_mkt_stall_blue', tex: 'srw_mkt_stall_blue', name: 'Sạp chợ bạt Xanh dương', desc: 'Quầy bạt SRW màu xanh dương mát mắt', price: 120, cat: 'market', catLabel: 'Khu chợ', w: 62, h: 32, scale: 0.88, walkable: false },
  { id: 'srw_mkt_stall_green', tex: 'srw_mkt_stall_green', name: 'Sạp chợ bạt Xanh lá', desc: 'Quầy bạt SRW màu xanh lá tươi mát', price: 120, cat: 'market', catLabel: 'Khu chợ', w: 62, h: 32, scale: 0.88, walkable: false },
  { id: 'srw_mkt_table_flower', tex: 'srw_mkt_table_flower', name: 'Bàn bán hoa SRW', desc: 'Bàn gỗ bày đầy chậu hoa rực rỡ', price: 55, cat: 'market', catLabel: 'Khu chợ', w: 36, h: 14, scale: 0.88, walkable: false },
  { id: 'srw_mkt_shelf_potion', tex: 'srw_mkt_shelf_potion', name: 'Kệ lọ thảo dược SRW', desc: 'Kệ gỗ bày các lọ pha chế lung linh', price: 60, cat: 'market', catLabel: 'Khu chợ', w: 36, h: 14, scale: 0.88, walkable: false },
  { id: 'srw_mkt_table_gem', tex: 'srw_mkt_table_gem', name: 'Bàn đá quý SRW', desc: 'Bàn gỗ trưng bày pha lê & đá quý', price: 65, cat: 'market', catLabel: 'Khu chợ', w: 36, h: 14, scale: 0.88, walkable: false },
  { id: 'srw_mkt_table_book', tex: 'srw_mkt_table_book', name: 'Bàn sách cũ SRW', desc: 'Bàn gỗ bày sách cổ và sổ tay', price: 55, cat: 'market', catLabel: 'Khu chợ', w: 36, h: 14, scale: 0.88, walkable: false },
  { id: 'srw_mkt_table_wood', tex: 'srw_mkt_table_wood', name: 'Bàn gỗ trống SRW', desc: 'Bàn gỗ mộc gọn gàng đa dụng', price: 40, cat: 'market', catLabel: 'Khu chợ', w: 36, h: 14, scale: 0.88, walkable: false },
  { id: 'srw_mkt_bench', tex: 'srw_mkt_bench', name: 'Ghế dài chợ SRW', desc: 'Ghế gỗ dài ngồi nghỉ chân khu chợ', price: 35, cat: 'market', catLabel: 'Khu chợ', w: 36, h: 12, scale: 0.95, walkable: false },
  { id: 'srw_mkt_board_note', tex: 'srw_mkt_board_note', name: 'Bảng thông báo SRW', desc: 'Bảng gỗ dán giấy thông báo kiểu khu chợ', price: 45, cat: 'market', catLabel: 'Khu chợ', w: 34, h: 14, scale: 0.88, walkable: false },
  { id: 'srw_mkt_board_red', tex: 'srw_mkt_board_red', name: 'Bảng hiệu đỏ SRW', desc: 'Bảng thông báo viền đỏ nổi bật', price: 45, cat: 'market', catLabel: 'Khu chợ', w: 28, h: 14, scale: 0.88, walkable: false },
  { id: 'srw_mkt_crate_apple', tex: 'srw_mkt_crate_apple', name: 'Sọt táo đỏ SRW', desc: 'Thùng gỗ đầy táo đỏ căng mọng', price: 25, cat: 'market', catLabel: 'Khu chợ', w: 18, h: 12, scale: 0.9, walkable: false },
  { id: 'srw_mkt_crate_orange', tex: 'srw_mkt_crate_orange', name: 'Sọt cam ngọt SRW', desc: 'Thùng gỗ đầy cam vàng tươi', price: 25, cat: 'market', catLabel: 'Khu chợ', w: 18, h: 12, scale: 0.9, walkable: false },
  { id: 'srw_mkt_crate_carrot', tex: 'srw_mkt_crate_carrot', name: 'Sọt cà rốt SRW', desc: 'Thùng gỗ đầy cà rốt tươi giòn', price: 25, cat: 'market', catLabel: 'Khu chợ', w: 18, h: 12, scale: 0.9, walkable: false },
  { id: 'srw_mkt_crate_blue', tex: 'srw_mkt_crate_blue', name: 'Sọt quả xanh lam SRW', desc: 'Thùng gỗ trái cây màu xanh lam', price: 25, cat: 'market', catLabel: 'Khu chợ', w: 18, h: 12, scale: 0.9, walkable: false },
  { id: 'srw_mkt_crate_green', tex: 'srw_mkt_crate_green', name: 'Sọt táo xanh SRW', desc: 'Thùng gỗ quả xanh mát mắt', price: 25, cat: 'market', catLabel: 'Khu chợ', w: 18, h: 12, scale: 0.9, walkable: false },
  { id: 'srw_mkt_crate_plum', tex: 'srw_mkt_crate_plum', name: 'Sọt mận tím SRW', desc: 'Thùng gỗ mận tím chín mọng', price: 25, cat: 'market', catLabel: 'Khu chợ', w: 18, h: 12, scale: 0.9, walkable: false },
  { id: 'srw_mkt_crate_cabbage', tex: 'srw_mkt_crate_cabbage', name: 'Sọt bắp cải SRW', desc: 'Thùng rau bắp cải xanh tươi', price: 28, cat: 'market', catLabel: 'Khu chợ', w: 18, h: 14, scale: 0.88, walkable: false },
  { id: 'srw_mkt_crate_leek', tex: 'srw_mkt_crate_leek', name: 'Sọt hành boa-rô SRW', desc: 'Thùng gỗ đựng bó hành tươi', price: 28, cat: 'market', catLabel: 'Khu chợ', w: 18, h: 14, scale: 0.88, walkable: false },
  { id: 'srw_mkt_barrel', tex: 'srw_mkt_barrel', name: 'Thùng gỗ SRW', desc: 'Thùng rượu/đồ gỗ cổ điển', price: 28, cat: 'market', catLabel: 'Khu chợ', w: 16, h: 14, scale: 0.92, walkable: false },
  { id: 'srw_mkt_bucket_water', tex: 'srw_mkt_bucket_water', name: 'Xô nước gỗ SRW', desc: 'Xô gỗ múc nước đặt cạnh sạp hoa', price: 22, cat: 'market', catLabel: 'Khu chợ', w: 14, h: 10, scale: 0.92, walkable: false },
  { id: 'srw_mkt_pot_1', tex: 'srw_mkt_pot_1', name: 'Chậu hoa gốm SRW', desc: 'Chậu đất nung trang trí trước cửa sạp', price: 22, cat: 'market', catLabel: 'Khu chợ', w: 16, h: 12, scale: 0.92, walkable: false },
  { id: 'srw_mkt_tree_apple', tex: 'srw_mkt_tree_apple', name: 'Cây táo chậu SRW', desc: 'Cây táo nhỏ trồng chậu xinh xắn', price: 45, cat: 'tree', catLabel: 'Cây cối', w: 14, h: 10, scale: 0.92, walkable: false },
  { id: 'srw_mkt_plant_tall', tex: 'srw_mkt_plant_tall', name: 'Chậu cây cao SRW', desc: 'Chậu lá xanh cao trang trí góc phố', price: 32, cat: 'tree', catLabel: 'Cây cối', w: 14, h: 10, scale: 0.92, walkable: false },
  { id: 'srw_mkt_crystal_gold', tex: 'srw_mkt_crystal_gold', name: 'Pha lê vàng SRW', desc: 'Tượng/khối pha lê vàng lấp lánh', price: 95, cat: 'market', catLabel: 'Khu chợ', w: 14, h: 10, scale: 0.56, walkable: false },
  { id: 'srw_mkt_crystal_blue', tex: 'srw_mkt_crystal_blue', name: 'Pha lê xanh SRW', desc: 'Tượng/khối pha lê xanh băng giá', price: 95, cat: 'market', catLabel: 'Khu chợ', w: 14, h: 10, scale: 0.56, walkable: false },
  { id: 'srw_mkt_lamp_l', tex: 'srw_mkt_lamp_l', name: 'Đèn lồng chợ (trái)', desc: 'Cột đèn lồng SRW tự sáng ánh vàng ban đêm', price: 65, cat: 'lamp', catLabel: 'Đèn', w: 10, h: 8, scale: 0.85, walkable: false, glow: { dy: -22, r: 44, c: 1 } },
  { id: 'srw_mkt_lamp_r', tex: 'srw_mkt_lamp_r', name: 'Đèn lồng chợ (phải)', desc: 'Cột đèn lồng SRW tự sáng ánh vàng ban đêm', price: 65, cat: 'lamp', catLabel: 'Đèn', w: 10, h: 8, scale: 0.85, walkable: false, glow: { dy: -22, r: 44, c: 1 } },
  { id: 'srw_mkt_sign_apple', tex: 'srw_mkt_sign_apple', name: 'Biển treo Táo SRW', desc: 'Biển gỗ treo hình táo đỏ', price: 28, cat: 'market', catLabel: 'Khu chợ', w: 16, h: 10, scale: 0.9, walkable: true },
  { id: 'srw_mkt_sign_potion', tex: 'srw_mkt_sign_potion', name: 'Biển treo Thuốc SRW', desc: 'Biển gỗ treo hình lọ thảo dược', price: 28, cat: 'market', catLabel: 'Khu chợ', w: 16, h: 10, scale: 0.9, walkable: true },
  { id: 'srw_mkt_sign_inn', tex: 'srw_mkt_sign_inn', name: 'Biển treo Nhà nghỉ SRW', desc: 'Biển gỗ treo phong cách cổ điển', price: 28, cat: 'market', catLabel: 'Khu chợ', w: 16, h: 10, scale: 0.9, walkable: true },
  { id: 'srw_mkt_sign_sword', tex: 'srw_mkt_sign_sword', name: 'Biển treo Kiếm SRW', desc: 'Biển gỗ treo hình kiếm Hiệp sĩ', price: 28, cat: 'market', catLabel: 'Khu chợ', w: 16, h: 10, scale: 0.9, walkable: true },

  // Tiểu cảnh làng quê & phố xá còn thiếu
  { id: 'cp_well', tex: 'cp_well', name: 'Giếng nước đá', desc: 'Giếng đá cổ điển trang trí nông trại', price: 90, cat: 'prop', catLabel: 'Tiểu cảnh', w: 30, h: 20, scale: 0.88, walkable: false },
  { id: 'cp_scarecrow', tex: 'cp_scarecrow', name: 'Bù nhìn rơm', desc: 'Bù nhìn gác vườn kiểu Stardew Valley', price: 45, cat: 'prop', catLabel: 'Tiểu cảnh', w: 20, h: 12, scale: 0.88, walkable: false },
  { id: 'cp_barrel', tex: 'cp_barrel', name: 'Thùng gỗ tròn', desc: 'Thùng gỗ nhỏ đặt góc sân', price: 22, cat: 'prop', catLabel: 'Tiểu cảnh', w: 14, h: 12, scale: 1, walkable: false },
  { id: 'cp_crates', tex: 'cp_crates', name: 'Cặp thùng gỗ', desc: 'Hai thùng gỗ xếp cạnh nhà kho', price: 28, cat: 'prop', catLabel: 'Tiểu cảnh', w: 22, h: 14, scale: 1, walkable: false },
  { id: 'cp_rock_1', tex: 'cp_rock_1', name: 'Đá cảnh lớn', desc: 'Tảng đá rêu trang trí sân vườn', price: 20, cat: 'prop', catLabel: 'Tiểu cảnh', w: 28, h: 18, scale: 0.95, walkable: false },
  { id: 'cp_rock_2', tex: 'cp_rock_2', name: 'Đá cảnh vừa', desc: 'Tảng đá xám phối cạnh lối đi', price: 18, cat: 'prop', catLabel: 'Tiểu cảnh', w: 24, h: 16, scale: 0.95, walkable: false },
  { id: 'cp_rock_blue', tex: 'cp_rock_blue', name: 'Đá xanh rêu', desc: 'Tảng đá ánh xanh hợp cạnh ao nước', price: 20, cat: 'prop', catLabel: 'Tiểu cảnh', w: 24, h: 16, scale: 0.95, walkable: false },
  { id: 'cp_mushroom_lg', tex: 'cp_mushroom_lg', name: 'Nấm rừng lớn', desc: 'Đi qua được, đặt dưới tán cây cực hợp', price: 15, cat: 'prop', catLabel: 'Tiểu cảnh', w: 16, h: 10, scale: 1, walkable: true },
  { id: 'cp_mushroom_sm', tex: 'cp_mushroom_sm', name: 'Nấm rừng nhỏ', desc: 'Đi qua được, rải quanh bãi cỏ tự nhiên', price: 12, cat: 'prop', catLabel: 'Tiểu cảnh', w: 12, h: 8, scale: 1, walkable: true },
  { id: 'prop_flower_cart', tex: 'prop_flower_cart', name: 'Xe đẩy hoa tươi', desc: 'Xe gỗ chở đầy hoa rực rỡ dạo phố', price: 85, cat: 'prop', catLabel: 'Tiểu cảnh', w: 26, h: 14, scale: 0.85, walkable: false },
  { id: 'prop_mailbox', tex: 'prop_mailbox', name: 'Hòm thư gỗ', desc: 'Hòm thư nhỏ xinh đặt trước cổng nhà', price: 35, cat: 'prop', catLabel: 'Tiểu cảnh', w: 12, h: 8, scale: 1, walkable: false },
  { id: 'prop_trash_bin', tex: 'prop_trash_bin', name: 'Thùng rác công viên', desc: 'Thùng rác gọn gàng giữ phố sạch đẹp', price: 25, cat: 'prop', catLabel: 'Tiểu cảnh', w: 12, h: 10, scale: 1, walkable: false },
  { id: 'prop_gifts', tex: 'prop_gifts', name: 'Hộp quà Noel', desc: 'Cụm hộp quà màu sắc đặt gốc cây thông', price: 40, cat: 'prop', catLabel: 'Tiểu cảnh', w: 24, h: 10, scale: 1, walkable: false },
  { id: 'prop_notice_board', tex: 'prop_notice_board', name: 'Bảng note gỗ', desc: 'Bảng ghi chú gỗ kiểu đầu làng', price: 50, cat: 'prop', catLabel: 'Tiểu cảnh', w: 30, h: 10, scale: 1, walkable: false },
];

export const OUTDOOR_MAP = Object.fromEntries(OUTDOOR_ITEMS.map(x => [x.id, x]));

class OutdoorDecorStore {
  constructor() {
    this.data = this.load();
    this.listeners = new Set();
  }
  defaultData() {
    return { owned: {}, placed: [], seq: 1 };
  }
  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(OUTDOOR_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return this.defaultData();
      const placed = Array.isArray(raw.placed)
        ? raw.placed.filter(p => p && OUTDOOR_MAP[p.id] && Number.isFinite(p.x) && Number.isFinite(p.y))
        : [];
      return {
        owned: raw.owned && typeof raw.owned === 'object' ? { ...raw.owned } : {},
        placed,
        seq: Number.isFinite(raw.seq) ? Math.max(1, raw.seq) : placed.length + 1,
      };
    } catch {
      return this.defaultData();
    }
  }
  save() {
    try { localStorage.setItem(OUTDOOR_KEY, JSON.stringify(this.data)); } catch { /* bỏ qua */ }
    for (const fn of this.listeners) fn(this.data);
  }
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  ownedCount(id) { return Math.max(0, this.data.owned[id] || 0); }
  placedCount(id) { return this.data.placed.filter(p => p.id === id).length; }
  placed() { return this.data.placed; }
  availableCount(id) { return Math.max(0, this.ownedCount(id) - this.placedCount(id)); }

  buy(id, Economy) {
    const it = OUTDOOR_MAP[id];
    if (!it) return { ok: false, msg: 'Không tìm thấy món trang trí này.' };
    if (Economy.coins < it.price) return { ok: false, msg: `Chưa đủ Xu! Cần ${it.price} Xu để mua ${it.name}.` };
    Economy.data.coins -= it.price;
    Economy.data.spent = (Economy.data.spent || 0) + it.price;
    Economy.save();
    this.data.owned[id] = this.ownedCount(id) + 1;
    this.save();
    return { ok: true, msg: `Đã mua ${it.name} (−${it.price} Xu)! Bấm "Đặt ra map" để trang trí.` };
  }
  place(id, x, y, flip = false) {
    if (!OUTDOOR_MAP[id] || this.availableCount(id) <= 0) return null;
    const item = { uid: this.data.seq++, id, x: Math.round(x), y: Math.round(y), flip: !!flip };
    this.data.placed.push(item);
    this.save();
    return item;
  }
  removePlaced(uid) {
    const idx = this.data.placed.findIndex(p => p.uid === uid);
    if (idx < 0) return false;
    this.data.placed.splice(idx, 1);
    this.save();
    return true;
  }
  clearAllPlaced() {
    if (!this.data.placed.length) return 0;
    const n = this.data.placed.length;
    this.data.placed = [];
    this.save();
    return n;
  }
}

export const OutdoorDecor = new OutdoorDecorStore();
