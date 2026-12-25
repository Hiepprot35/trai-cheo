// điểm vào: hiện menu (tải trước gói lõi), bấm Tiếp tục / Chơi mới thì khởi động game
import { showTitle } from './app/titleScreen.js';
import { preloadCore, startGame } from './app/boot.js';

showTitle({ onMenu: preloadCore, onStart: startGame });
