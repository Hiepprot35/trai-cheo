// Gốc của mọi cảnh: tự nạp gói ảnh được gán ở ../content/scenes.js trước khi create().
import { loadPack } from './assets.js';

export class PackScene extends Phaser.Scene {
  preload() { loadPack(this, this.constructor.pack); }
}
