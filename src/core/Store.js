// Sổ lưu một khóa localStorage: đọc (dữ liệu hỏng thì về mặc định), ghi và báo cho người nghe.
// Lớp con chỉ khai defaultData() và parse(raw) (lọc lại dữ liệu đã lưu).
import { readJSON, writeJSON } from './storage.js';

export class Store {
  // fields: thứ parse() cần có sẵn trước khi đọc bản lưu
  constructor(key, fields) {
    this.key = key;
    Object.assign(this, fields);
    this.listeners = new Set();
    this.data = this.load();
  }
  load() {
    const raw = readJSON(this.key);
    if (!raw || typeof raw !== 'object') return this.defaultData();
    try { return this.parse(raw); } catch { return this.defaultData(); }
  }
  save() {
    writeJSON(this.key, this.data);
    for (const fn of this.listeners) fn(this.data);
  }
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
}
