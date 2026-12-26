// Cửa duy nhất vào localStorage: trình duyệt chặn lưu hoặc dữ liệu hỏng thì trả null / false, không ném lỗi.
export const readText = key => { try { return localStorage.getItem(key); } catch { return null; } };
export const writeText = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
export const readJSON = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };
export const writeJSON = (key, value) => writeText(key, JSON.stringify(value));
