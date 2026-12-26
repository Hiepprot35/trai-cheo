// Nút đánh, kỹ năng, đổi vũ khí (bấm được trên điện thoại). Chỉ hiện ở map có đánh nhau.
let root = null, weaponBtn, skillBtns, handlers;

function button(cls, key, run) {
  const b = document.createElement('button');
  b.className = `cbBtn ${cls}`;
  b.innerHTML = `<span></span><i>${key}</i><em></em>`;
  b.addEventListener('pointerdown', e => { e.preventDefault(); run(); });
  return b;
}

function build() {
  root = document.createElement('div');
  root.id = 'combat';
  const pad = document.createElement('div');
  pad.id = 'cbPad';
  weaponBtn = button('cbWeapon', 'Q', () => handlers.nextWeapon());
  skillBtns = ['K', 'L', 'U'].map((k, i) => button('cbSkill', k, () => handlers.skill(i)));
  const attack = button('cbAttack', 'J', () => handlers.attack());
  attack.firstChild.textContent = '⚔️';
  pad.append(weaponBtn, ...skillBtns, attack);
  root.append(pad);
  document.body.appendChild(root);
}

export function createCombatHud(h) {
  let shownCd = '';
  return {
    show(on) {
      if (!root) build();
      if (on) handlers = h;                 // nút bấm thuộc về map đang đứng
      root.style.display = on ? '' : 'none';
    },
    weapon(name, skills) {
      weaponBtn.firstChild.textContent = name;
      skills.forEach((s, i) => { skillBtns[i].firstChild.textContent = s.icon; skillBtns[i].title = `${s.name} (hồi ${s.cd}s)`; });
      shownCd = '';
    },
    // waits: phần hồi chiêu còn lại của từng kỹ năng 0..1. Chỉ đụng DOM khi giá trị đổi.
    update(waits) {
      const cd = waits.map(w => Math.ceil(w * 40)).join();
      if (cd === shownCd) return;
      shownCd = cd;
      waits.forEach((w, i) => { skillBtns[i].lastChild.style.height = `${w * 100}%`; });
    },
  };
}
