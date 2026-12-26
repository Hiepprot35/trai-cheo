---
name: game-dev
description: Chuẩn dự án Trại Chẻo (Phaser 3 + esbuild) - cấu trúc folder, object dùng chung, cách viết code, lưu dữ liệu, hiệu năng, kiểm tra. Đọc trước khi viết, sửa hoặc tái cấu trúc code trong src/ và scripts/; dùng khi thêm map, cảnh, món đồ, hệ thống lưu, hoặc khi game giật, file phình to, code lặp.
---

# Chuẩn dự án Trại Chẻo

Làm như dev game senior: ít code nhất giải quyết đúng việc, đặt đúng tầng, sửa được mà không vỡ chỗ khác.
Đây là chuẩn chính của dự án. Vẽ đồ vật: skill `game-art`. Hiệu ứng: skill `game-fx` (dùng lại), viết mới: skill `pixelfx`.

## Lệnh

| Lệnh | Việc |
|---|---|
| `npm run build` | ra `dist/` tách file (web) |
| `npm run build:single` | một file HTML chạy offline, mở thẳng từ đĩa được |
| `npm run check` | cú pháp + khóa ảnh trùng |
| `npm run test:ranch` | test luật chuồng trại |

Chưa có lint. `dist/` là đầu ra, không sửa tay.

## Cấu trúc folder

```
assets/            ảnh, âm thanh, công cụ sinh asset (codixel_*)
src/
  main.js
  app/             khởi động, màn tiêu đề, màn tải
  engine/          dùng cho mọi cảnh: PackScene, nạp gói, Actor, Hearts, Footprints
  core/            data.js (trạng thái chung), storage.js, Store.js
  content/         khai báo: cảnh, gói ảnh, ga tàu, người nói
  things/          vật đứng trên map (Thing, ThingLayer, Effects)
  features/        tính năng trọn gói (fishing)
  fx/              hiệu ứng riêng từng map (bundle tách)
  maps/
    farm/          nền, địa hình, sông, ga, nhà gỗ, chuyển đổi bản lưu
    interiors/     nhà, quán, cửa hàng, nhà kính, office/, yep/
    streets/       phố Nhật, phố Hà Nội, chợ, phiêu lưu, layoutMap
    cache.js       dựng sẵn và giữ map
  systems/
    audio/         sfx + sfx/{context, ambient, sounds}
    effects/       pixelfx, mapFx, sóng bờ, dưới nước, bụi
    farm/          garden + garden/{seeds, art}, chuồng trại, nhà kính, đồ đã dọn
    placement/     công trình, nội thất, đồ sân vườn, PlaceableStore
    progress/      economy, quest, story
    weather/  nav/  fishing/
    tools.js
  scenes/          mỗi cảnh một file; base/ phần chung, world/ các mảng của sân
  ui/              giao diện HTML
  globals/         art.js, dogdata.js (script thường, biến toàn cục)
  vendor/          thư viện chép về, không sửa
```

File mới đặt vào đúng mảng. Mảng chưa có và đã từ 2 file trở lên mới mở folder mới.

## Chiều phụ thuộc

`scenes` → `features`, `things`, `ui` → `systems` → `maps`, `content` → `engine`, `core`. Không import ngược lên.
`scenes` không chứa luật kinh tế hay bảng dữ liệu dài; `systems` không biết `scene.key`; `maps` không chứa luật chơi.
Code đang có chỗ lệch: đừng nhân thêm, sửa khi đang làm đúng file đó.

## Object giống nhau thì không viết lại

Trước khi viết, tìm xem đã có lớp/bảng cho loại đó chưa.

| Cần | Dùng | Chỉ phải viết |
|---|---|---|
| Hệ thống có bản lưu | `extends Store` (`core/Store.js`) | `defaultData()`, `parse(raw)` |
| Đồ mua rồi đem đặt | `extends PlaceableStore` | danh mục, `buy` (lời nhắn), `place` |
| Vật đứng trên map | `things/Thing.js` | phần khác biệt (`fall`, `step`...) |
| Map phố | `scenes/base/StreetScene.js` | `cfg.build`, `cfg.pins`, `decorate()` |
| Vật đứng kèm hoạt ảnh | map phố `this.place(khoá, x, y)`; sân trại `this.layer.add` | đặt tên ảnh đúng; loại cử động mới thì một dòng trong `things/behaviors.js` |
| Tiếng động | một mục trong `systems/audio/sfx/sounds.js` | công thức |
| Cửa ở sân | một dòng trong `scenes/world/doors.js` | nhãn, `run`, `walkIn` |

Danh mục đồ: mỗi dòng chỉ ghi phần riêng, mặc định điền ở một hàm `item()`:

```js
const item = d => ({ tex: d.id, scale: 1, walkable: false, catLabel: CAT_LABEL[d.cat], ...d });
export const ITEMS = [ { id: 'lamp', name: 'Đèn', price: 80, cat: 'lamp', w: 8, h: 6 } ].map(item);
```

- Một loại, một lớp. Không chép lớp cho từng map; hiệu ứng gọi theo tên.
- Khác nhau ở **dữ liệu** thì thêm dòng vào bảng; khác ở **hành vi** thì kế thừa và ghi đè đúng phần đó.
- Kế thừa tối đa 2 tầng. Lặp lần thứ ba mới tách; không dựng lớp cho một chỗ dùng.

## Cấu trúc file

- Một file một trách nhiệm. Logic quá ~300 dòng hoặc hàm quá ~60 dòng thì tách. Bảng dữ liệu và hàm vẽ được phép dài.
- Tách module: file gốc làm mặt tiền `export { ... } from './<tên>/<phần>.js'`, nơi import không phải đổi (xem `garden.js`, `office.js`).
- Cảnh lớn chia mảng trong `scenes/<cảnh>/`: `export const xxxMethods = {...}` rồi `Object.assign(Scene.prototype, ...)`. Tên method không trùng giữa các mảng (cái sau đè cái trước, không báo lỗi). Method cần `super` phải để trong class.
- `update()` chỉ là danh sách lời gọi theo thứ tự: input → luật → thực thể → camera/thời tiết → HUD.
- Rẽ nhánh theo loại thì dùng bảng tra, không chồng `if`.
- Cảnh tự khai khả năng của mình (`mapDetail()`, `questNav()`, `useShop()`, `placeName`), không `if (scene.key === ...)`.

## Script sinh asset (`assets/codixel_*`)

Cũng là code của dự án, áp cùng chuẩn: không lặp, một việc một chỗ.

- Phần hai map trở lên cùng cần để ở `assets/codixel_shared/`: `kit.cjs` (codixel: dải màu, nét, mái, ô nước), `mapkit.py` (ghép map, xuất `export/` + JSON), `boats.py`, `pix.py`. Không chép sang folder map, không `require` / `import` chéo từ folder map này sang map khác.
- Cần dữ liệu trong `src/` (màu mùa, ô nước) thì `export` ra rồi import; không dò chuỗi mã nguồn bằng regex.
- Bảng theo món (chân đế, độ sâu) khai một chỗ, không viết lại trong từng bộ xuất.

## Trước khi báo xong

- [ ] `npm run check`, `npm run build`, và `test:ranch` nếu chạm chuồng trại
- [ ] Ảnh mới: `art_check.py` và dung lượng (skill `game-art` bước 6)
- [ ] Soát đoạn lặp với code đã có; còn lặp thì gộp hoặc nói rõ
- [ ] Đã mở đúng cảnh chạy thử; điều gì chưa thử thì ghi trong báo cáo

## Thêm nội dung

- **Đồ có hoạt ảnh:** hoạt ảnh đi theo object, không nối tay ở từng map (skill `game-fx` mục 0).
- **Cảnh:** viết trong `scenes/`, gói ảnh trong `content/packs.js`, một dòng trong `content/scenes.js`; đi tàu thì thêm `content/destinations.js`. Không viết `preload()` riêng.
- **Ảnh:** bỏ vào `assets/images/{buildings,props,npcs,animals}` hoặc `assets/ui/icons`; tên file là khóa, phải duy nhất. Ảnh mới vào gói sân; ảnh map khác khớp tiền tố trong `NOT_IN_WORLD` (`content/worldImages.js`, file này không được import gì).
- Nạp ảnh sân qua `loadImg`/`loadPack` (đổi URL bằng `assetUrl`); tự `new Image()` hay `this.load.image` sẽ tải lại file lẻ.
- **Cửa hàng:** `SHOPS` (`maps/interiors/shops.js`) + `SHOP_CATALOGS` (`systems/progress/economy.js`).
- **Đích nhiệm vụ:** bảng `TARGETS` trong `scenes/base/QuestGuide.js`.
- **Hiệu ứng:** xem `game-fx`, dùng lại trước; gọi `this.fx.<tên>(x, y)`. Riêng một map: `fx/maps/<tên>.js` + `attachMapFx(scene, '<tên>', ctx)`; không import mã game trong đó, đưa qua `ctx`. Mảnh dùng lại ở `fx/plants/`.
- **Câu cá:** luật ở `features/fishing/`, loài và hình cá ở `systems/fishing/`. Map khác gọi `createFishing`, đưa `ctx.open(x, y)`.
- **Đánh nhau:** `features/combat/`. Vũ khí, chuỗi đòn, kỹ năng là bảng trong `weapons.js` (vũ khí mới = một mục, hình khai bằng đa giác, không vẽ lại nhân vật); chỉ số quái ở `foes.js`, mức độ khó ở `difficulty.js`. Map khác muốn đánh: gọi `createCombat` như `scenes/adventure.js`.
- **Thời gian:** mọi thứ tính theo ngày game (`core/data.js`: `tickClock`, `skipTo`, `gameNow`, `clockHooks`), không dùng `Date.now()` cho luật chơi (ghi chú là ngoại lệ). Máu, độ no chung mọi map ở `systems/progress/life.js`; đồ ăn khai trong bảng `FOOD` (`economy.js`).
- **Người:** chỉ một bộ nhân vật ở `assets/codixel_villagers/export/` (skill `game-art` mục 3b), không vẽ thêm; cử động chung `scenes/base/npcMotion.js`.

## Riêng của game này

- `globals/art.js`, `dogdata.js` là script thường: `mk`, `R`, `E_`, `pixText`... là biến toàn cục. `dogdata.js` do công cụ sinh; sinh lại thì chạy `python3 scripts/dogs_webp.py`.
- Hồ và đường là mặt nạ điểm ảnh trong `maps/farm/terrain.js`, va chạm nước sinh từ đó. Đổi hồ thì sửa `PONDS`.
- Vườn lưu theo ô 16×16 (`Garden.tiles`); chỗ cuốc được do `world.canTill` quyết định.
- File `*Data.js` trong `maps/` do công cụ trong `assets/` sinh, không sửa tay. Một số công cụ đọc thẳng mã nguồn (`codixel_soil` đọc `systems/farm/garden/seeds.js`): dời file thì grep trong `assets/`.
- Chữ trên canvas dùng `pixText`; font thiếu dấu hỏi chữ hoa nên biển hiệu viết không dấu.
- `archive/` là kho lưu, không import.

## Lưu dữ liệu

- Chỉ qua `core/storage.js` hoặc `Store`; không tự `try/catch` quanh `localStorage` (ngoại lệ: `maps/farm/migrate.js`, `app/titleScreen.js`).
- Khóa `trai-cheo-<tên>-v<n>`. Đổi hình dạng dữ liệu thì tăng phiên bản và viết chuyển đổi trong `maps/farm/migrate.js`.
- Dữ liệu đọc lên coi là có thể hỏng: kiểm kiểu, có mặc định.

## Hiệu năng (máy yếu, điện thoại)

- Trong `update()`: không tạo texture, `Text`, listener; tránh cấp phát mảng/object mỗi khung.
- Việc đắt (tìm đường, DOM, HUD) giãn nhịp bằng bộ đếm; chỉ `setText/setTexture/setFillStyle` khi giá trị đổi.
- Chuyển động nhân `dt` (đã chặn 0.05).
- `Graphics` vẽ lại mỗi khung là đắt: hình tĩnh thì nướng ra texture.
- Cảnh được dùng lại: listener trên `scale`/`window` gỡ ở `shutdown`; trạng thái khởi tạo trong `create()`.
- Ảnh nạp theo gói, hiệu ứng riêng map tách bundle.

## Tái cấu trúc an toàn

1. Lấy mốc trước khi sửa: `check`, `test:ranch`, `build`.
2. Không đổi hành vi. Thấy bug thì ghi lại, sửa riêng.
3. Chuyển code: chép nguyên khối. esbuild **không** báo tên thiếu `import` (thành biến toàn cục), phải soát.
4. So cũ/mới khi làm được: dữ liệu và hàm thuần thì chạy cả hai rồi `deepStrictEqual`; hàm vẽ thì so `toDataURL()`.
5. Mở đúng cảnh chạy thử đường code đã chuyển, console không lỗi.

## Trả lời

Báo ngắn: đổi gì, kiểm bằng gì, còn gì chưa làm. Không kể quá trình.
