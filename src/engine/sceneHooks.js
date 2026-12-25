// Móc một hàm vào vòng cập nhật của cảnh và tự gỡ khi cảnh đóng. Trả hàm gỡ sớm.
export function onSceneUpdate(scene, tick) {
  const off = () => scene.events.off('update', tick);
  scene.events.on('update', tick);
  scene.events.once('shutdown', off);
  return off;
}
