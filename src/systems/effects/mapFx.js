// Hiệu ứng riêng của từng map nằm ở ../fx/maps/<tên>.js, không nằm trong game.js: vào map mới tải.
// Bản tách file tải dist/fx/<tên>-<hash>.js (địa chỉ trong MAP_FX do build ghi); bản một file nhúng sẵn.
const pending = {};

export function loadMapFx(name) {
  const ready = () => window.MAPFX?.[name];
  if (ready()) return Promise.resolve(ready());
  return (pending[name] ||= new Promise((done, fail) => {
    const url = typeof MAP_FX !== 'undefined' ? MAP_FX[name] : null;
    const bad = why => { delete pending[name]; fail(new Error(why)); };
    if (!url) return bad(`không có hiệu ứng map "${name}"`);
    const tag = document.createElement('script');
    tag.src = url;
    tag.onload = () => (ready() ? done(ready()) : bad(`${url} không đăng ký "${name}"`));
    tag.onerror = () => { tag.remove(); bad(`không tải được ${url}`); };
    document.head.appendChild(tag);
  }));
}

// Gắn hiệu ứng map vào cảnh: create(scene, ctx) trả { update(dt), destroy() }.
// Trả hàm lấy đối tượng đó (null khi chưa tải xong). Tải lỗi thì map vẫn chạy, chỉ thiếu hiệu ứng.
export function attachMapFx(scene, name, ctx) {
  let fx = null, gone = false;
  const tick = (_, ms) => fx.update(Math.min(.05, ms / 1000));
  scene.events.once('shutdown', () => {
    gone = true;
    if (!fx) return;
    scene.events.off('update', tick);
    fx.destroy();
  });
  loadMapFx(name).then(create => {
    if (gone) return;
    fx = create(scene, ctx);
    scene.events.on('update', tick);
  }).catch(err => console.warn('[MapFx]', err.message));
  return () => fx;
}
