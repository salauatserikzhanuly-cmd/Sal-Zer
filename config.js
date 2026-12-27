// ===== НАСТРОЙКИ: скорость, жизни, враги, оружие =====
// ===== НАСТРОЙКИ ИГРЫ: меняйте числа, сохраните файл и обновите страницу =====
const CFG = {
  heroSpeed: 65,
  fastSpeed: 85, // скорость героя и на коньках
  hp: { easy: 5, normal: 3, hard: 2 }, // жизни по режимам
  snowmen: [3, 5, 7, 9], // снеговики на уровнях 1-4
  wolves: [0, 1, 3, 4], // ледяные волки на уровнях 1-4
  weapons: [
    // name название, rate пауза, speed скорость, dmg урон, r размер, from с какого уровня
    { name: 'Снежок', rate: 0.5, speed: 130, dmg: 1, r: 2, from: 1, color: '#ffffff' },
    {
      name: 'Хлопушка',
      rate: 0.8,
      speed: 120,
      dmg: 1,
      r: 2,
      from: 2,
      color: '#ffd84a',
      spread: 3,
    },
    {
      name: 'Фейерверк',
      rate: 1,
      speed: 100,
      dmg: 2,
      r: 4,
      from: 4,
      color: '#ff6ad5',
      pierce: true,
    },
  ],
};
