---
name: game-art
description: Chuẩn góc nhìn (kiểu Stardew Valley, nhìn chếch từ trên), cấu trúc, màu, va chạm và tối ưu cho đồ vật trong game Trại Chẻo. Đọc trước khi vẽ, sinh, sửa hoặc thêm vào game bất kỳ đồ vật, nội thất, cây, hàng rào, công trình, con vật hay ảnh đạo cụ nào.
---

# Chuẩn đồ vật Trại Chẻo

Hình và asset đều tự làm, **trừ nhân vật**: cả game chỉ dùng một bộ (mục 3b). "Kiểu Stardew" chỉ nói về góc nhìn và cách dựng khối, không chép ảnh, không dò nét theo asset của game khác.

## 0. Quy trình bắt buộc (vẽ map hay đồ mới)

Làm đúng thứ tự, không nhảy sang vẽ ngay:

1. **Xem đồ cũ.** `python3 scripts/art_catalog.py`, rồi Read `.claude/skills/game-art/kho-chung.png`. Đối chiếu góc nhìn, cỡ, độ dày chi tiết, hướng sáng.
2. **Liệt kê thứ map cần**, mỗi món ghi: `dùng lại <khoá>` / `đổi màu <khoá>` / `vẽ mới`. Gửi bảng này cho người dùng duyệt trước khi vẽ.
3. **Chỉ vẽ món ghi "vẽ mới"**, và vẽ để map khác dùng lại được (mục 0b).
4. **Vẽ bằng codixel** (mục 8). Không vẽ công trình, cây, núi bằng `ImageDraw` hình khối (polygon, ellipse, đường sin): map Kyoto bản đầu làm vậy và bị chê xấu.
5. **So trước khi gửi:** ghép món mới cạnh một nhà và một cây trong `kho-chung.png`, cùng tỉ lệ. Lệch nét thì sửa rồi mới gửi.
6. **Cửa chặn:** chạy `python3 scripts/art_check.py <ảnh mới>` và đo dung lượng (`du -k`) **trước khi gửi duyệt và trước khi đưa vào game**. Còn lỗi thì sửa; ngoại lệ (mục 7) phải nêu tên trong báo cáo. `npm run check` và build không bắt được các lỗi này.

## 0b. Một bộ đồ chung cho mọi map

Tìm ở đây trước. Khoá ảnh nào cũng nạp được ở map khác: thêm khoá vào hàm `...Images()` của map (`imageEntries([...])`).

| Cần | Dùng lại |
|---|---|
| Cây 4 mùa | `s38_<mùa>_<1|2>` (hàm `treeKey` trong `maps/streets/layoutMap.js`) |
| Cây riêng | `tree_sakura`, `tree_willow`, `tree_maple`, `tree_ginkgo`, `prop_pine_tree`, `jps_momiji_*`, `jps_bamboo_*`, `jps_bonsai_*` |
| Bụi, hoa | `cp_bush_*`, `cx_bush_<mùa>_*`, `cx_flower_<mùa>_*`, `jps_shrub_*` |
| Đèn | `lamp_post`, `cx_lamp_*`, `fr_lamp`, `kr_lamp`, `jp_lantern`, `prop_stone_lantern`, `jps_toro`, `jps_andon` |
| Ghế | `bench_wood`, `fr_bench`, `jps_bench`, `jps_stool` |
| Đá, đồ vặt | `cp_rock_*`, `cp_barrel`, `cp_crates`, `cp_well`, `prop_signpost`, `prop_mailbox`, `prop_flower_cart`, `ff_at_<fence|bamboo|stone|picket>_*` |
| Nhật | `jp_torii`, `jps_bridge`, `jps_wagasa`, `jps_tea`, `jps_board_*` |
| Trên nước | `ff_boat`, `ff_boat_water`, `ff_pier`, `prop_reeds`, `prop_boat_small` (+ `prop_boat_front`), `prop_boat_roofed`, `prop_sail_ship`, `prop_red_bridge` |
| Địa Trung Hải, di tích, chợ | `prop_olive_tree_<0..2>`, `prop_cypress_<0|1>`, `prop_marble_column(_broken)`, `prop_marble_drum`, `prop_marble_statue`, `prop_marble_fountain`, `prop_amphora_<0..2>`, `prop_market_stall` |
| Rừng núi | `prop_tall_fir`, `prop_birch_tree`, `prop_broad_tree`, `prop_giant_tree`, `prop_world_tree`, `prop_fern_<0|1>`, `prop_red_mushrooms`, `prop_boulder_<0|1>`, `prop_fallen_log`, `prop_tent`, `prop_campfire`, `prop_wood_bridge(_rail)`, `prop_rope_bridge(_rail)`, `prop_mountain_shrine` |
| **Nước** | màu nước theo mùa `SEASON_PAL` và ô gợn `WATER_TILE` trong `maps/farm/terrain.js` (`WATER_TILE` chưa export, map mới cần thì export ra, không chép); vệt nắng `addRiverGlints` (`maps/farm/river.js`); thác `props/waterfall/thac_*`, `song_thac_*` |
| Hiệu ứng | `playFx(scene, 'pond' | 'fireflies' | 'sparkle' | 'rustle' | 'poof'...)`; mưa, tuyết, lá, hoa rơi: weather chung, không tự vẽ |
| Người | bộ chung, mục 3b |

- Không dựng bản riêng của cùng một thứ cho từng map (đèn Kyoto, đá Kyoto, ghế London...). Cần khác màu thì đổi bảng màu của ảnh có sẵn.
- Món vẽ mới dùng được nhiều nơi thì đặt tên theo đồ vật, không theo map (`prop_stone_bridge`, không phải `kyo_bridge`), lưu vào `assets/images/props/<nhóm>/` và thêm một dòng vào bảng này và vào `KHO` trong `scripts/art_catalog.py`. Chỉ công trình độc nhất của map (Big Ben, Gác Vàng) mới mang tiền tố map.

Sửa map đã có ("làm lại theo skill") cũng đi đủ 6 bước, cho cả map, không chỉ món người dùng vừa chê.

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

**Thuyền, xe và vật nằm ngang** cũng theo luật này: thuyền phải thấy lòng thuyền (mặt trên) rồi mới tới mạn trước, không vẽ hình cắt ngang.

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
- **Nhà và công trình**: bắt buộc đúng **điểm nhìn**, không bắt buộc dáng mái. Kiến trúc theo phong cách của map (mái chữ A, mái ngang, mái bằng có lan can, mái ngói cong, chóp...), tường và vật liệu tự chọn.
  - Camera cao, chúi xuống: mỗi khối thấy **mặt trước và mặt trên** (mái), không thấy tường hông.
  - Mặt mái phải lộ sâu: ≥ 1/2 chiều cao tường, tối thiểu 40 px. Mái bằng thì thấy rõ sàn mái, lan can bốn phía, đồ trên mái.
  - **Cấm** mặt tiền phẳng đội một dải mái mỏng (nhà nhìn chính diện). Công trình lớn (cung điện, ga, tháp) cũng vậy.
  - Trước khi gửi ảnh map mới: ghép cạnh một nhà trong `buildings/log/` và so độ lộ mái.
  - Riêng nhà gỗ của làng thì dùng `render(spec, state)` trong `assets/codixel_log_houses/house.cjs`, thêm spec chứ không vẽ tay. Mẫu nhà kiểu khác: `terrace`, `pub`, `station` trong `assets/codixel_london/london_art.py`.
  - Các ảnh tĩnh cũ trong `buildings/home`, `buildings/japan` có tường hông chéo: **không lấy làm mẫu**.
- **Cây mới**: ưu tiên sinh bằng `assets/codixel_oak/`.

## 3b. Nhân vật: một bộ duy nhất

- Người chơi: `assets/codixel_villagers/export/hero.png`. NPC và người đi đường: `assets/codixel_villagers/export/npc/*.png`, gọi trong game bằng `guestSprite(sprite)` (bảng `NPC_CAST_OF`, hoặc `lang_*`).
- **Không vẽ nhân vật mới** dưới mọi dạng: không hàm vẽ người trong script map, không người đứng làm cảnh nướng vào ảnh, không lính gác hay du khách tự vẽ. Ảnh xem trước cũng ghép từ bộ này (ô 48×48, hàng 0 nhìn xuống).
- Cần người đứng trong map thì thêm dòng vào bảng NPC của map (`PEOPLE`), chọn sprite có sẵn. Chỉ thêm bộ mới khi người dùng yêu cầu đích danh.

## 4. Màu

- Mỗi vật liệu một dải 5–6 nấc: tối ngả tím lạnh, sáng ngả vàng ấm.
- Dùng lại dải `WOOD`, `ROOF`, `STONE`, `MOSS`, `GLOW` trong `assets/codixel_log_houses/parts.cjs`. Chỉ thêm dải mới khi không dải nào hợp.
- Số màu một khung: đồ nhỏ ≤ 24, cây và đồ lớn ≤ 48, nhà ≤ 160.
- Alpha chỉ 0 hoặc 255, trừ bóng (80) và ánh đèn.
- Dither chỉ ở ranh giới giữa hai nấc, không phủ cả mặt.

Ảnh do AI sinh hoặc thu nhỏ từ ảnh lớn thường có vài trăm màu và viền nhoè: phải lượng tử hoá (`P.quantize`), dọn pixel lẻ (`P.cleanup`) rồi mới đưa vào.

## 5. Đưa vào game

- Đặt theo điểm chân: `setOrigin(0.5, 1)`, `setDepth(footY)`.
- Va chạm = chân đế: `{x: footX - W/2, y: footY - D, w: W, h: D}`. Hàm `put(tex, x, y, w, h)` trong `src/maps/farm/outdoor.js` và `FURNITURE` (`w`, `h`) đã theo cách này.
- Thảm, đồ dẫm lên được: `walkable`, độ sâu âm.
- Vật cao che người: để hệ `occluders` làm mờ (tự áp cho ảnh cao ≥ 30 px).
- Tên: `<nhóm>_<vật>[_<biến thể>][_<mùa>][_fN]`, duy nhất toàn bộ `assets/images`.

## 6. Tối ưu

- Lưu **WebP lossless**: `python3 scripts/to_webp.py <ảnh.png>`.
- Sinh bằng code thì để script sinh trong `assets/codixel_*/`, không sửa tay đầu ra.
- Ảnh động gộp thành **một sheet**, không tách từng khung thành file. Không chép khung `_f0` thành file tĩnh trùng.
- Trái/phải đối xứng thì dùng `setFlipX`, không lưu hai ảnh (vật đối xứng sáng tối chấp nhận được khi nhỏ hơn 24 px).
- Đổi mùa: chỉ vẽ lại phần đổi; nền lớn thì nạp mùa hiện tại trước, mùa khác nạp sau.
- Cắt sát ảnh, kể cả sau khi thêm viền (`P.selout` nới ảnh ra, phải `P.trim` lại đáy). Ảnh tĩnh nhỏ ≤ 4 KB, công trình ≤ 10 KB, sheet ≤ 64 KB, nền một map ≤ 200 KB.
- Vật dùng được ở map khác (cây, cột, bình, sạp, đá, thuyền) thì xuất vào `assets/images/props/<nhóm>/` với tên theo đồ vật (mục 0b), không mang tiền tố map, không nằm trong `codixel_<map>/export`.
- Vật vẽ lặp nhiều (cỏ, hoa, sỏi): tạo texture một lần rồi dùng lại, hoặc bake vào nền; không `Graphics` vẽ lại mỗi khung hình.

## 7. Làm xong phải kiểm

```bash
python3 scripts/art_check.py assets/images/props/farm/prop_moi.webp
npm run check && npm run build
```

Ngoại lệ được chấp nhận, ghi rõ khi báo: ảnh nền và lớp bóng của map (nhiều màu, không có điểm chân); hiệu ứng trong suốt (sương, vệt sóng) có alpha lửng.

Rồi **nhìn tận mắt**: chạy `dist/`, đặt vật cạnh nhân vật và một nhà gỗ, chụp màn hình. So cỡ, góc nhìn, hướng sáng, đi vòng trước và sau để xem độ sâu và va chạm.

- [ ] Chỉ thấy mặt trên và mặt trước
- [ ] Nhà lộ mặt mái sâu (dáng mái nào cũng được), không phải mặt tiền phẳng
- [ ] Không có nhân vật tự vẽ
- [ ] Sáng từ trên-trái, không viền đen
- [ ] `scale = 1`, đáy không trống
- [ ] Va chạm đúng chân đế, người đi ra sau được che đúng

## 8. Vẽ bằng codixel

Docs gốc: https://github.com/mankidev/codixel. Bản đầy đủ trên máy: `~/.claude/skills/codixel/SKILL.md` (đọc trước khi vẽ). Thư viện: `~/.claude/skills/codixel/core/pixel.js`. Chưa cài thì: `git clone https://github.com/mankidev/codixel ~/.claude/skills/codixel`.

Ý chính của docs: AI không phải hoạ sĩ, nó chỉ viết code. Muốn đẹp thì bắt đầu từ **ảnh thật** người dùng đưa (hoặc ảnh có giấy phép), làm **từng bước và duyệt từng bước**, nói rõ phong cách; không giao "làm cái này đi" rồi bỏ đó. Sửa thì chỉ đúng chỗ sai.

**Ai gọi:** `/codixel` chỉ chạy khi người dùng tự gõ, Claude không tự gọi được. Đồ quan trọng (công trình, cây, con vật, xe) thì đưa người dùng prompt mẫu bên dưới, đã điền sẵn, để họ gõ. Người dùng không gõ thì Claude vẫn viết script Node trong `assets/codixel_*/` dùng `core/pixel.js` theo đúng các luật dưới, và nói rõ là chưa chạy `/codixel`.

**Luật codixel áp dụng ở đây:**

- Vật phức tạp (công trình nhiều chi tiết, con vật, xe): hỏi người dùng **ảnh tham khảo** trước; không tự tìm ảnh trên mạng. Không có thì vẽ nhỏ, đơn giản.
- Có ảnh: `P.removeBg` → `P.resize` → `P.quantize(dither)` → `P.cleanup` → `P.smoothEdge`. Ảnh tham khảo chỉ để lấy dáng và màu, góc nhìn vẫn theo mục 1.
- Dải màu bằng `P.hueRamp`; mảng phẳng, chỉ dither một dải hẹp ở ranh giới (`P.band`). Không rắc hạt ngẫu nhiên.
- Khối tròn chiếu sáng từ trên-trái; đá, gỗ, đất dùng `P.surface`; cây dùng `P.branchTree` / `P.conifer` (hoặc `assets/codixel_oak/`); nước dùng nước chung (mục 0b).
- Viền `P.selout` lấy màu từ dải của chính vật, có thể `P.rimLight` trước.
- Có cử động thì gắn xương (`P.Rig`, `P.bend`), đọc khớp bằng `P.ruler`, kiểm `rig.ownerMap()` rồi mới làm khung; xem bảng khung đánh số, không chỉ xem GIF.
- Tốc độ cử động lấy theo vật thật, đổi ra px mỗi khung; vùng tĩnh đổi quá 20% điểm ảnh mỗi khung là nhanh quá.
- Đo trước khi gửi: `P.edgeCheck` không còn nub/strip/hole, `P.colorCount` không màu nào quá nửa, nhìn ở 1x.
- **Duyệt từng món:** xem trước một tấm (PNG, thêm GIF nếu cử động) bằng `P.sheet`; người dùng đồng ý mới xuất file game và vẽ món kế.

### Prompt mẫu khi vẽ đồ vật mới

```text
/codixel Vẽ <tên đồ vật> cho game Trại Chẻo (Phaser, pixel art 16px/ô).

Dùng ở: <map / cảnh>, đứng cạnh <đồ cũ nào>.
Cỡ: <rộng x cao px>, chân đế <W x D>, nhân vật cao 26 px để so.
Góc nhìn: nhìn chếch từ trên, thấy mặt trước và mặt trên, mái lộ sâu, không thấy tường hông
          (xem .claude/skills/game-art/kho-chung.png, lấy <house_bakery / tree_sakura / ...> làm mẫu nét).
Phong cách: <đặc điểm chính của vật, 3-5 ý: vật liệu, màu, chi tiết nhận dạng>.
Ảnh tham khảo: <đường dẫn, hoặc "không có, vẽ đơn giản">.
Ánh sáng trên-trái, viền theo màu vật (không đen), không dither cả mảng.
Cử động: <đứng yên / mô tả, số khung, ms mỗi khung>.
Trạng thái: <4 mùa / đêm / mở cửa ... hoặc một bộ>.

Trước khi vẽ: kiểm kho chung trong skill game-art, món nào có sẵn thì dùng lại, chỉ vẽ phần thiếu.
Vẽ xong: ghép cạnh <đồ cũ> cùng tỉ lệ cho tôi duyệt, chưa đưa vào game.
```

Ví dụ đã điền:

```text
/codixel Vẽ chính điện đền kiểu Kyoto cho game Trại Chẻo (Phaser, pixel art 16px/ô).

Dùng ở: map Kyoto, sau cổng jp_torii, cạnh tree_sakura và jps_toro.
Cỡ: 224 x 165 px, chân đế 224 x 28, nhân vật cao 26 px để so.
Góc nhìn: nhìn chếch từ trên, mái ngói cong lộ sâu, không thấy tường hông
          (lấy house_bakery trong kho-chung.png làm mẫu độ dày chi tiết).
Phong cách: mái ngói xám xanh từng hàng ngói rõ, góc mái hếch; cột son; tường trắng khung gỗ;
            dây thừng shimenawa có giấy trắng; thềm đá ba bậc.
Ảnh tham khảo: không có, vẽ gọn.
Cử động: đứng yên. Trạng thái: một bộ.

Trước khi vẽ: torii, đèn đá, cây, đá, ghế dùng lại từ kho chung.
Vẽ xong: ghép cạnh house_bakery và tree_sakura cho tôi duyệt, chưa đưa vào game.
```

## 9. Hiệu ứng dùng pixelfx

**Mọi hiệu ứng** (nước bắn, khói, lửa, lấp lánh, lá rơi cục bộ, vệt sóng thuyền, xây/phá...) làm bằng pixelfx, không tự tween hay vẽ `Graphics` trong cảnh. Docs: `.claude/skills/pixelfx/SKILL.md` (đọc trước khi làm). Bản đầy đủ để xem và sửa: `../pixelfx/` (cạnh repo game).

Thứ tự:

1. **Đã có trong game chưa:** `FX` trong `src/systems/effects/pixelfx.js` (`harvest coin thud poof pond fireflies sparkle hearts guide rustle houseBuild houseDemolish fenceBreak`) thì chỉ gọi `playFx(scene, tên, x, y)`. Mưa, tuyết, sương, hoa và lá bay toàn map là weather chung, không làm lại.
2. **Có trong thư viện chưa:** `cd ../pixelfx && node tools/list.mjs <từ khoá>`, render vài ứng viên (`node tools/render.mjs <nhóm>/<tên>`) và Read `records/.../contact.png`. Phần lớn chỉ cần đổi `palette`, `seed`, cỡ.
3. **Mới viết:** theo `../pixelfx/docs/AUTHORING.md`: `node tools/new.mjs <nhóm>/<tên>` (`--loop` nếu lặp), render, nhìn, sửa ít nhất 3 vòng, `node tools/check.mjs <nhóm>/<tên>` sạch.
4. **Đưa vào game:** chép `src/fx/<nhóm>/<tên>.js` (kèm `_lib.js` của nhóm) sang `src/vendor/pixelfx/fx/`, thêm một dòng vào `FX`, cập nhật `src/vendor/pixelfx/NOTICE.md`. Không sửa tay file trong `vendor/`: sửa ở `../pixelfx` rồi chép lại. Hiệu ứng chỉ riêng một map thì ở `src/fx/maps/<tên>.js` + `attachMapFx`, cuối file đăng ký `(window.MAPFX ||= {}).<tên> = ...`.
5. **Duyệt:** đưa người dùng GIF (`--gif`) trước khi nối vào game.

### Prompt mẫu khi làm hiệu ứng

```text
/pixelfx Làm hiệu ứng <tên> cho game Trại Chẻo (Phaser, pixel art).

Dùng ở: <map, chỗ nào, lúc nào phát>.
Là gì: <hình dạng, cách chuyển động, 1-2 câu>.
Cỡ: <rộng x cao px>, nhân vật cao 26 px để so.
Màu: <dải màu, hoặc "lấy theo nước / đất của game">.
Nhịp: <một lần X giây / lặp vòng>, chậm như vật thật.

Trước khi viết: tìm trong FX của game và thư viện pixelfx, có sẵn thì dùng lại.
Cho tôi xem GIF trên nền của map để duyệt, chưa đưa vào game.
```

Ví dụ: `/pixelfx Làm vệt sóng sau đuôi thuyền trôi ngang trên sông map Kyoto, 64 x 20 px, hai nhánh chữ V loang dần, màu theo nước sông của game, lặp vòng 1 giây. Tìm trong nhóm water trước.`
