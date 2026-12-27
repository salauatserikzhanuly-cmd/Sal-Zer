// ===== ГЛАВНОЕ МЕНЮ: картинка и расположение =====
function menuScene() {
  const c = art(180, 100, (r) => {
    r('#0c1a3d', 0, 0, 180, 100);
    for (let i = 0; i < 60; i++) r('#dceaff', (i * 67) % 180, (i * 29) % 62, 1, 1);
    for (let j = -9; j <= 9; j++) {
      const half = Math.round(Math.sqrt(81 - j * j)); // луна
      r('#ffeeb0', 150 - half, 18 + j, half * 2, 1);
    }
    for (let a = 0; a < 180; a++) {
      const top = 74 + Math.round(Math.sin(a / 23) * 5); // холмы
      r('#8fa9d6', a, top, 1, 100 - top);
    }
    r('#dbe8f8', 0, 86, 180, 14);
  });
  const g = c.getContext('2d');
  g.drawImage(house('#e8d3a8', '#b8423a'), 6, 30);
  g.drawImage(pine(), 62, 38);
  g.drawImage(pine(), 146, 42);
  [['zere', 92], ['hero', 110], ['sala', 128]].forEach(([name, a]) => {
    const [rows, pal] = LOOK[name];
    g.drawImage(bake(name + 0, [...rows, ...LEGS[0]], { ...base, ...pal }), a, 72);
  });
  c.id = 'scene';
  return c;
}

const plainMenu = menu;
menu = function (page) {
  plainMenu(page);
  ui.dataset.page = page || '';
  if (page !== 'main') return;
  const play = ui.querySelector('button');
  play.textContent = `▶ Играть · уровень ${saved()}`;
  ui.insertBefore(menuScene(), play);
};
shown = null;
menu('main');
