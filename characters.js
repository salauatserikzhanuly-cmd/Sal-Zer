// ===== ПЕРСОНАЖИ: пиксели и цвета. Одна буква = один цвет, точка = пусто =====
const BODY = [
  '....HHHH....',
  '...HHHHHH...',
  '..wwwwwwww..',
  '..hssssssh..',
  '..hskssksh..',
  '..hssssssh..',
  '...ssssss...',
  '..ccwwwwcc..',
  '.ccccwwcccc.',
  '.sccccccccs.',
  '..cccccccc..',
  '..cccccccc..',
];

const LEGS = [
  ['...pp..pp...', '..bbb..bbb..'],
  ['....pppp....', '...bbbbbb...'],
];

const GIRL = BODY.map((r, i) =>
  i > 5 && i < 11 ? r.slice(0, 1) + 'h' + r.slice(2, 10) + 'h' + r.slice(11) : r,
);

const BEARD = BODY.map((r, i) =>
  i > 5 && i < 10 ? r.slice(0, 3) + 'wwwwww' + r.slice(9) : r,
);

const base = { s: '#f2b98f', k: '#1a1a2e', w: '#f4f8ff', b: '#3a2418', p: '#2c3566' };

const LOOK = {
  hero: [BODY, { H: '#d83a3a', h: '#6b3f22', c: '#2f9e5b' }],
  zere: [GIRL, { H: '#c9408f', h: '#24161a', c: '#e0567a' }],
  sala: [BODY, { H: '#2b62b8', h: '#1d1512', c: '#e89a2c' }],
  santa: [BEARD, { H: '#c92a2a', h: '#f4f8ff', c: '#c92a2a', p: '#8f1d1d' }],
};

const SNOWMAN = [
  '...kkkk...',
  '...kkkk...',
  '..kkkkkk..',
  '..wwwwww..',
  '..wkwwkw..',
  '..wwooww..',
  '...rrrr...',
  '.wwwwrwww.',
  'wwwwkwwwww',
  'wwwwwwwwww',
  'wwwwkwwwww',
  '.wwwwwwww.',
];

const PRESENT = [
  '.yy....yy.',
  '..yy..yy..',
  'rrrryyrrrr',
  'yyyyyyyyyy',
  '.rrryyrrr.',
  '.rrryyrrr.',
  '.rrryyrrr.',
  '.rrryyrrr.',
];

const WOLF = [
  '.........aa.',
  '.a......aaaa',
  'aa.....aakaa',
  '.aaaaaaaaaaw',
  '..aaaaaaaa..',
  '..awwwwwaa..',
  '..a.a..a.a..',
  '..a.a..a.a..',
];

// ===== БОССЫ И ЖИТЕЛИ: имя, жизни, тип атаки, диалоги [кто, строки...] =====
const ELF = [
  '.......HH...',
  '.....HHHH...',
  '..HHHHHHHH..',
  ...BODY.slice(3, 4),
  '.shskssksh s.'.replace(' ', ''),
  ...BODY.slice(5),
];

const KING = ['..y..yy..y..', '..yy.yy.yy..', '..yyyyyyyy..', ...BEARD.slice(3)];

Object.assign(LOOK, {
  hmur: [BEARD, { H: '#3d3148', h: '#8d8794', c: '#66546e', s: '#d9b7a0' }],
  elf: [ELF, { H: '#5a1f6e', h: '#202020', c: '#35204a', s: '#cfd8b0' }],
  jack: [BODY, { H: '#e8fbff', h: '#e8fbff', c: '#2f8fc4', s: '#cfe6ff' }],
  king: [KING, { h: '#bfe3ff', c: '#3b4f9e', s: '#cfe0f5', p: '#1f2a5c' }],
  makar: [BEARD, { H: '#5a3820', h: '#d0d0d0', c: '#7a5a3a' }],
  iskra: [GIRL, { H: '#2f9e5b', h: '#c8641e', c: '#ffd84a' }],
  button: [
    BODY,
    { H: '#1a1a2e', h: '#eef6ff', c: '#eef6ff', s: '#eef6ff', p: '#c5d8f0' },
  ],
  timur: [BODY, { H: '#8a5a32', h: '#1d1512', c: '#4a7a8a' }],
  aisulu: [GIRL, { H: '#8a2f3a', h: '#c9c9d4', c: '#7a4a8a' }],
});
