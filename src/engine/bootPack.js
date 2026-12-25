// Gói ảnh khởi động: build gộp mọi ảnh sân trại vào một file (BOOT_PACK trong assets-manifest.js).
// Tải một lần rồi tách thành blob URL ghi vào PACKED (art.js), từ đó assetUrl() trả bản đã có sẵn.
// Không tải được (chạy bằng file://, bản một file) thì game tải từng ảnh như thường.
export async function loadBootPack(onProgress) {
  if (typeof BOOT_PACK === 'undefined') return;
  const total = BOOT_PACK.files.reduce((n, f) => n + f[1], 0);
  try {
    const res = await fetch(BOOT_PACK.file);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const bytes = new Uint8Array(total);
    const reader = res.body.getReader();
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes.set(value, got);
      got += value.length;
      onProgress?.(got, total);
    }
    if (got !== total) throw new Error(`thiếu dữ liệu (${got}/${total} byte)`);
    let at = 0;
    for (const [url, size, type] of BOOT_PACK.files) {
      PACKED.set(url, URL.createObjectURL(new Blob([bytes.subarray(at, at + size)], { type })));
      at += size;
    }
  } catch (err) {
    console.warn('[Load] không dùng được gói ảnh, tải từng ảnh:', err.message);
  }
}
