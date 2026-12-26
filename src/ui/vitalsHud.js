// Máu và độ no, nằm trong khung giờ góc phải nên hiện ở mọi map. Map đánh nhau gắn thêm nút đổi độ khó.
import { G } from '../core/data.js';
import { Life } from '../systems/progress/life.js';
import { say } from './core.js';

let levelBtn = null, onLevel = null;

export function initVitalsHud() {
  const root = document.createElement('div');
  root.id = 'vitals';
  root.className = 'vBars';
  root.innerHTML = '<div><i>Máu</i><span><s class="vHp"></s></span><small></small></div>'
    + '<div><i>No</i><span><s class="vFood"></s></span><small></small></div><button id="cbLevel" title="Đổi độ khó" hidden></button>';
  document.getElementById('clockBody').before(root);
  levelBtn = root.querySelector('button');
  levelBtn.addEventListener('pointerdown', e => { e.preventDefault(); onLevel?.(); });

  const bars = root.querySelectorAll('s'), nums = root.querySelectorAll('small');
  const shown = [-1, -1];
  let food = Life.food;
  Life.onChange(() => {
    // chỉ đụng DOM khi số đổi
    [Life.hp, Life.food].forEach((v, i) => {
      const n = Math.ceil(v);
      if (n === shown[i]) return;
      shown[i] = n;
      bars[i].style.width = `${n}%`;
      nums[i].textContent = n;
    });
    if (food > 20 && Life.food <= 20) say('Bụng bắt đầu đói rồi: mở túi (I) ăn gì đi.', 3500);
    if (food > 0 && Life.starving) say('Đói lả! Không chạy nổi và đang mất máu, ăn ngay thôi.', 4000);
    food = Life.food;
  });
  Life.onDay(produced => say(`Sang ngày ${G.day + 1}${produced ? ', chuồng trại có sản phẩm chờ thu hoạch!' : '.'}`, 3500));
}

// name: null thì giấu nút
export function setLevelButton(name, run = null) {
  if (!levelBtn) return;
  onLevel = run;
  levelBtn.hidden = !name;
  levelBtn.textContent = name || '';
}
