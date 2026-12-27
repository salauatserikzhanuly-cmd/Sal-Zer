// ===== ДИЗАЙН: вечерний свет, портреты в диалогах. Меняйте цвета и размеры здесь =====
const NIGHT = ['#14245a80', '#0a2a3a8c', '#10306470', '#2a123f85', '#2b0a3085']; // тьма по уровням
const shade = document.createElement('canvas');
shade.width = W;
shade.height = H;
const sg = shade.getContext('2d');

// круг света: стирает темноту и добавляет цветное свечение
function glow(wx, wy, radius, color) {
  const a = wx - cam.x, b = wy - cam.y;
  if (a < -radius || a > W + radius || b < -radius || b > H + radius) return;
  for (const [c, col] of [[sg, '#000'], [x, color]]) {
    const g = c.createRadialGradient(a, b, 2, a, b, radius);
    g.addColorStop(0, col);
    g.addColorStop(1, col === '#000' ? '#0000' : color.slice(0, 7) + '00');
    c.globalCompositeOperation = c === sg ? 'destination-out' : 'source-over';
    c.fillStyle = g;
    c.fillRect(a - radius, b - radius, radius * 2, radius * 2);
  }
}

function lights() {
  if (!OPT.hq) return;
  sg.globalCompositeOperation = 'source-over';
  sg.clearRect(0, 0, W, H);
  sg.fillStyle = NIGHT[level - 1];
  sg.fillRect(0, 0, W, H);
  const flicker = Math.sin(t * 4) * 2;
  glow(hero.x, hero.y, 58, '#fff2c020');
  for (const [a, b] of LAMPS) glow(a, b - 20, 46 + flicker, '#ffb84a55');
  if (level === 1 || level === 4) for (const p of props) glow(p.x, p.y - 14, 40, '#ffa03a38');
  if (level < 5) glow(TREE.x, TREE.y - 14, 56 + flicker, '#ffd84a40');
  for (const g of gifts) glow(g.x, g.y, 18, '#ff6a8a45');
  if (fight) glow(boss.x, boss.y, 60, '#8ad0ff45');
  x.drawImage(shade, 0, 0);
}

// рамка диалога и крупный портрет того, кто говорит
const FACE = {
  Зере: 'zere', Салауат: 'sala', Субтикс: 'hero', Санта: 'santa', Хмур: 'hmur', Шип: 'elf',
  Джек: 'jack', Король: 'king', 'Дед Макар': 'makar', Искра: 'iskra', Пуговка: 'button',
  Тимур: 'timur', 'Ажеке Айсулу': 'aisulu',
};
const drawWorld = draw;
draw = function () {
  drawWorld();
  if (!['story', 'talk', 'end'].includes(st)) return;
  const pages = st === 'end' ? ENDING : st === 'talk' ? dlg.p : STORY[level - 1];
  x.strokeStyle = '#f6dfad';
  x.lineWidth = 2;
  x.strokeRect(3, 93, W - 6, 134);
  const name = FACE[pages[pg] && pages[pg][0]];
  if (!name) return;
  const [rows, pal] = LOOK[name];
  const face = bake(name + 0, [...rows, ...LEGS[0]], { ...base, ...pal });
  x.fillStyle = '#1b2a55';
  x.fillRect(66, 40, 48, 54);
  x.strokeRect(66, 40, 48, 54);
  x.imageSmoothingEnabled = false;
  x.drawImage(face, 69, 42, face.width * 3, face.height * 3);
};
