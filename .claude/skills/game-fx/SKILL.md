---
name: game-fx
description: Danh mục hiệu ứng có sẵn của game Trại Chẻo (pixelfx đã gắn, hiệu ứng riêng của game, kho pixelfx chép thêm được) và cách gọi. Đọc TRƯỚC khi viết bất kỳ hiệu ứng, hạt, tia sáng, nước, lửa, khói, nổ, lấp lánh, thời tiết hay phản hồi hành động nào; ưu tiên dùng lại, không tự vẽ mới.
---

# Hiệu ứng: dùng lại trước, viết mới sau

## 0. Đặt object thì hoạt ảnh đi theo

Mọi vật vào sổ `ThingLayer` là tự có cử động, tra theo tên ảnh trong `things/behaviors.js`. Map phố đặt vật bằng `this.place(khoá, x, y, opts)` hoặc `this.placeObjects(danh sách)`; sân trại (đạo cụ map, đồ người chơi đặt) gọi thẳng `this.layer.add({ sprite, x, y })`:

| Tên ảnh | Tự có |
|---|---|
| `cx_bush_*`, `cx_flower_*`, `cp_bush_*`, `jps_shrub_*`, `jps_tea` | đi qua thì rung, bung lá |
| `jps_bamboo_*`, `jps_momiji_*` | đung đưa theo gió, rụng lá (tre xa chỉ đung đưa) |

- Cảnh mới: chỉ đặt object, **không** gọi `makeBush`, `createSway`, `createLeafFall` trong cảnh.
- Cây, đồ mới cần cử động: thêm một dòng vào `BEHAVIORS`. Cử động kiểu mới (ví dụ đom đóm quanh đèn): thêm trường vào bảng và xử lý trong `ThingLayer.animateByName`, không viết ở cảnh.
- Vật phải là ảnh riêng; vẽ chết vào ảnh nền thì không cử động được.
- `opts`: `name` (tên tra cử động khi ảnh mang khoá khác), `depth`, `flip`, `scale`, `w`, `h`, `minimap`, `coverFrom`.
- Vẫn khai theo map vì không phải object: vùng nước (`addUnderwater`), lấp lánh sông, ruộng lúa.

Thứ tự chọn, dừng ở bước đầu tiên làm được:

1. Hiệu ứng **đã gắn trong game** (bảng 1 và 2), đổi `palette` / tuỳ chọn nếu cần khác màu.
2. Hiệu ứng **có sẵn trong kho pixelfx** `../pixelfx` (bảng 3): chép vào `src/vendor/pixelfx`.
3. Viết mới bằng skill `pixelfx` (làm ở `../pixelfx`, rồi chép sang).

Không tự `add.rectangle` + tween hay `setInterval` để giả hạt. Thời tiết, nước, ánh sáng dùng đúng bộ của sân, không làm bản riêng cho map.

## 1. Pixelfx đã gắn: `this.fx.<tên>(x, y, opts)`

Có sẵn trong mọi cảnh kế thừa `BaseScene`; `Thing` dùng `this.fx`. `(x, y)` là gốc trong thế giới.

| Tên | Dùng khi | Kiểu | Cỡ khung | Ghi chú |
|---|---|---|---|---|
| `harvest` | thu hoạch, nhặt được đồ, khoe cá | một lần | 112×108 | vàng |
| `coin` | được tiền | một lần | 48×56 | |
| `thud` | cây đổ, vật nặng chạm đất | một lần | 128×88 | |
| `poof` | hiện ra, biến mất | một lần | 112×92 | |
| `hearts` | vuốt ve chó (chùm to) | một lần | 56×56 | tim nhỏ thường ngày: `fx.love(x, y, n)` |
| `rustle` | chui qua bụi | một lần | 64×52 | gọi qua `bushes.js`; `palette` = `LEAVES[mùa]` |
| `fenceBreak` | dỡ rào, phá đồ gỗ | một lần | 80×64 | |
| `houseBuild` / `houseDemolish` | xây, phá nhà | một lần | ~280×220 | `width`, `height`; mốc `RISE`, `CRACK`, `FALL` import từ module |
| `pond` | mặt ao, hồ cá | lặp | 144×76 | |
| `fireflies` | đom đóm | lặp | 140×100 | |
| `sparkle` | cây chín, đồ đáng chú ý | lặp | 28×32 | |
| `guide` | mũi tên chỉ đích | lặp | 36×42 | |

Tuỳ chọn chung: `depth`, `skip` (bỏ qua mấy giây lấy đà), `loop`, `seed`, `palette`, `flip`, `angle`, `light`. Kết quả trả về `{ stop(), image }`: hiệu ứng lặp phải giữ lại và `stop()` khi không cần.

Chỉ một map dùng: không thêm vào bảng `FX`, import module ngay trong `fx/maps/<tên>.js` và gọi `ctx.playFx({ mod, lift: 0 }, x, y, opts)`. Đang có: `water/waterfall` (thác, `fx/maps/wilds.js`, dựng sẵn khung một lần), `water/plip` (phao chạm nước), `water/splash` (`stone: false`), `ui/exclamation` (dấu "!"), đều ở `fx/maps/beach.js`.

Đòn đánh (`melee/*`, `impacts/{hit-spark,crit-hit,ground-slam}`, `ui/damage-number`, `status/stunned`) gắn ở `features/combat/fx.js`: gọi `combatFx(scene, tên, x, y, { dir })`, không thêm vào bảng `FX`.

## 2. Hiệu ứng riêng của game (không qua pixelfx)

| Cần | Dùng |
|---|---|
| Tim bay | `fx.love(x, y, n)` |
| Lá, dăm gỗ, bụi đất văng | `fx.bits(x, y, [màu], { count, spread, rise, depth })` |
| Nước bắn khi tưới, múc, cuốc | `fx.splash(x, y)` |
| Gỗ rơi rồi bay vào người | `fx.logs(x, y, số khúc)` |
| Mưa, tuyết, lá, sét, mây, nắng | `systems/weather/weather.js` |
| Đáy nước, cá, lá súng | `addUnderwater` (`systems/effects/underwater.js`) |
| Sóng bờ biển | `addShoreWave` (`systems/effects/shoreWave.js`) |
| Lấp lánh trên sông | `addRiverGlints` (`maps/farm/river.js`) |
| Bụi cây lội qua được | `makeBush` / `stepBush` (`systems/effects/bushes.js`) |
| Cây đung đưa, lá rụng, ruộng lúa | `fx/plants/{sway,leaves,paddy}.js` |

## 3. Kho `../pixelfx/src/fx` chép thêm được

| Tình huống | Hiệu ứng |
|---|---|
| Mở rương, xong nhiệm vụ, lên cấp | `pickups/chest-open`, `ui/quest-complete`, `ui/level-up`, `ui/achievement`, `ui/confetti` |
| Nhận đồ, tiền | `ui/coin-collect`, `spawn/coin-drop`, `pickups/heart-pickup`, `pickups/xp-orb` |
| Lửa, đèn | `fire/campfire`, `fire/torch`, `fire/candle` |
| Nước | `water/fountain`, `water/waterfall`, `water/ripples`, `water/drip`, `water/bubbles`, `water/rain-splash` |
| Con vật trang trí | `critters/{butterfly,bird,frog,fish-school,bat,slime}` |
| Cảm xúc nhân vật | `status/{sleep,charmed,stunned}` |
| Đánh quái | `melee/{sword-slash,hammer-smash}`, `impacts/{hit-spark,hit-flash,crit-hit}`, `ui/damage-number` |
| Trứng nở, cổng dịch chuyển | `spawn/egg-hatch`, `spawn/spawn-portal` |
| Chuyển cảnh | `transitions/{iris,pixel-dissolve}` (khung 320×180) |

Danh sách đầy đủ: `../pixelfx/docs/CATALOG.md`; tìm bằng `node tools/list.mjs <từ>` trong `../pixelfx`.

Cách gắn:

1. Chép `src/fx/<nhóm>/<tên>.js` và `_lib.js` của nhóm (nếu file có import) vào `src/vendor/pixelfx/fx/<nhóm>/`. Không sửa tay.
2. Thêm một dòng vào bảng `FX` trong `systems/effects/pixelfx.js` (`mod`, `lift`, `loop`, `opts`). `fx.<tên>()` tự có.
3. Thêm dòng vào bảng 1 ở đây.

Chỉ chép hiệu ứng khi thật sự dùng: mỗi file làm `game.js` to thêm.

## Hiệu năng (đã lo trong `playFx`, đừng làm lại)

- Canvas texture dùng lại theo cỡ; chỉ vẽ khi sang khung mới theo `meta.fps`; ngoài màn hình thì chỉ chạy thời gian.
- Chi phí còn lại tỉ lệ với diện tích khung: hiệu ứng lặp nhiều bản nên chọn khung nhỏ; khung từ 200×150 trở lên chỉ dùng cho khoảnh khắc một lần.
