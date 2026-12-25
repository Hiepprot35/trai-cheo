// tra cứu kho ảnh HOUSES (build nhúng): dùng cho các gói ảnh theo map
export const houseKeys = () => (typeof HOUSES === 'undefined' ? [] : Object.keys(HOUSES));
export const houseKeysWhere = test => houseKeys().filter(test);
export const weatherKeys = () => houseKeysWhere(k => /^wx_/.test(k));
// [[khóa, url]] cho những khóa thật sự có ảnh
export const imageEntries = keys => keys.filter(k => typeof HOUSES !== 'undefined' && HOUSES[k]).map(k => [k, HOUSES[k]]);
