Chép từ https://github.com/patch-gg/pixelfx (v0.3.1, commit 5294518ce7c72e48b6100a744596e0acf57f2826), MIT.
Giữ nguyên, không sửa tay. Thêm hiệu ứng: chép src/fx/<nhóm>/<tên>.js và _lib.js của nhóm, rồi khai báo trong src/systems/effects/pixelfx.js.

fx/nature/bush-rustle.js (lá bung khi chui vào bụi), fx/water/pond-depth.js (dưới nước có chiều sâu, cá) và fx/water/plip.js (phao chạm nước) không có ở bản gốc: viết riêng cho game, nguồn ở ../pixelfx/src/fx/.

fx/spawn/house-build.js, house-demolish.js (xây, phá nhà) và fence-break.js (dỡ rào) cũng viết riêng cho game, nguồn ở ../pixelfx/src/fx/spawn/.
