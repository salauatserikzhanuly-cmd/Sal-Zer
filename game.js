// ===== ЛОГИКА ИГРЫ: движение, враги, рисование, меню =====
const x = document.getElementById('c').getContext('2d'),
  cv = x.canvas;

const OPT = { mode: 'normal', music: 1, sfx: 1, song: 0, hq: true };

try {
  Object.assign(OPT, JSON.parse(localStorage.getItem('subtix-opt')));
} catch (e) {}

let wp = 0;

const snap = (v) => Math.round(v * 3) / 3;

const W = 180,
  H = 320,
  WW = 360,
  WH = 640,
  TREE = { x: 180, y: 560 };

const COL = {
  r: '#d83a3a',
  w: '#f4f8ff',
  s: '#f2b98f',
  g: '#2f9e5b',
  y: '#ffd84a',
  b: '#35508f',
  o: '#ff8a2a',
  k: '#1a1a2e',
};

const HERO = [
  '..rrrr..',
  '.rrrrrrw',
  '..ssss..',
  '..sksk..',
  '.gggggg.',
  'sggggggs',
  '..bbbb..',
  '..k..k..',
];

const GIFT = [
  '.y....y.',
  '..y..y..',
  'rrryyrrr',
  'rrryyrrr',
  'yyyyyyyy',
  'rrryyrrr',
  'rrryyrrr',
  'rrryyrrr',
];

const SNOW = [
  '..kkkk..',
  '..wwww..',
  '..wkwk..',
  '..wwow..',
  '.wwwwww.',
  'wwwkwwww',
  'wwwwwwww',
  '.wwwwww.',
];

const SANTA = [
  '...rr...',
  '..rrrrw.',
  '.wwwwww.',
  '.skssks.',
  'wwwwwwww',
  'rwwwwwwr',
  'rrkyykrr',
  '.kk..kk.',
];

const ZERE = [
  '..kkkk..',
  '.kkkkkk.',
  '.kssssk.',
  '.ksksks.',
  'k.oooo.k',
  'ksoooosk',
  '..oooo..',
  '..k..k..',
];

const SALA = [
  '..bbbb..',
  '.bbbbbb.',
  '..ssss..',
  '..sksk..',
  '.yyyyyy.',
  'syyyyyys',
  '..kkkk..',
  '..k..k..',
];

const ZP = { x: 140, y: 540 },
  SP = { x: 222, y: 540 };

let pg = 0,
  zUsed,
  sUsed,
  msg = '',
  msgT = 0;

let st = 'title',
  level = 1,
  hp,
  got,
  need,
  boss,
  bossHp,
  hero,
  vel,
  cam = { x: 0, y: 0 },
  inv,
  fire,
  thr,
  t = 0,
  gifts,
  foes,
  balls,
  coal,
  start = null,
  stick = { x: 0, y: 0 },
  keys = {};

const rnd = (n) => Math.random() * n,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const toward = (a, b, s) => {
  const d = dist(a, b) || 1;
  return { x: ((b.x - a.x) / d) * s, y: ((b.y - a.y) / d) * s };
};

const snow = Array.from({ length: 60 }, () => ({ x: rnd(W), y: rnd(H) }));

let ac,
  note = 0;

function beep(f, d = 0.12, v = 0.05, type = 'square', when = 0) {
  const vol = type === 'triangle' ? OPT.music : OPT.sfx;
  if (!ac || !vol) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    a = ac.currentTime + when;
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(v * vol, a);
  g.gain.exponentialRampToValueAtTime(0.001, a + d);
  o.connect(g).connect(ac.destination);
  o.start(a);
  o.stop(a + d);
}

function au() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
  } catch (e) {}
}

// Мелодии: числа это частоты нот, 0 это пауза
const SONGS = [
  [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659, 0, 0, 0],
  [392, 0, 523, 523, 659, 0, 587, 0, 523, 0, 440, 440, 392, 0, 0, 0],
];

setInterval(() => {
  if (st === 'play') {
    const s = SONGS[OPT.song],
      f = s[note++ % s.length];
    if (f) beep(f, 0.22, 0.025, 'triangle');
  }
}, 230);

function save(n) {
  try {
    localStorage.setItem('subtix-level', Math.max(n, saved()));
  } catch (e) {}
}

function saved() {
  try {
    return clamp(parseInt(localStorage.getItem('subtix-level')) || 1, 1, 5);
  } catch (e) {
    return 1;
  }
}

const cache = {};

function bake(key, rows, pal) {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas');
  c.width = rows[0].length + 2;
  c.height = rows.length + 2;
  const g = c.getContext('2d'),
    on = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== '.';
  for (let j = -1; j <= rows.length; j++)
    for (let i = -1; i <= rows[0].length; i++) {
      let col;
      if (on(i, j)) col = pal[rows[j][i]];
      else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))
        col = '#141427';
      if (col) {
        g.fillStyle = col;
        g.fillRect(i + 1, j + 1, 1, 1);
      }
    }
  return (cache[key] = c);
}

function stamp(im, p, k) {
  x.imageSmoothingEnabled = false;
  x.fillStyle = '#1a2a4a40';
  x.fillRect(
    snap(p.x - cam.x - (im.width * k) / 3),
    snap(p.y - cam.y + (im.height * k) / 2 - 2),
    (im.width * k * 2) / 3,
    3,
  );
  x.drawImage(
    im,
    snap(p.x - cam.x - (im.width * k) / 2),
    snap(p.y - cam.y - (im.height * k) / 2),
    im.width * k,
    im.height * k,
  );
}

function person(name, p, walk, k = 1) {
  const f = walk ? Math.floor(t * 7) % 2 : 0,
    [b, pal] = LOOK[name];
  stamp(bake(name + f, [...b, ...LEGS[f]], { ...base, ...pal }), p, k);
}

let ground,
  props = [],
  solids = [];

function art(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  fn((col, a, b, cw, ch) => {
    g.fillStyle = col;
    g.fillRect(a, b, cw, ch);
  });
  return c;
}

const pine = () =>
  art(32, 44, (r) => {
    r('#5a3820', 13, 35, 6, 9);
    for (let n = 0; n < 3; n++) {
      const top = 2 + n * 10;
      for (let j = 0; j < 15; j++) {
        const half = 2 + Math.floor(j * (0.6 + n * 0.2));
        r(j % 4 === 3 ? '#14503f' : '#1f6b4f', 16 - half, top + j, half * 2, 1);
        if (j < 5) r('#eef6ff', 16 - half, top + j, half * 2, 1);
      }
      r('#c5d8f0', 9 - n * 2, top + 5, 4, 2);
      r('#c5d8f0', 19 + n, top + 5, 4, 2);
    }
  });

const house = (wall, roof) =>
  art(60, 58, (r) => {
    r('#5b4636', 40, 4, 8, 16);
    r('#eef6ff', 39, 2, 10, 4);
    r(wall, 8, 28, 44, 28);
    r('#6b4126', 8, 28, 3, 28);
    r('#6b4126', 49, 28, 3, 28);
    r('#6b4126', 8, 40, 44, 2);
    r('#8c8fa8', 7, 53, 46, 5);
    for (let j = 0; j < 22; j++) {
      const half = 8 + Math.floor(j * 1.05);
      r(j % 4 === 3 ? '#00000055' : roof, 30 - half, 8 + j, half * 2, 1);
      if (j % 4 === 3) r(roof, 30 - half, 8 + j, half * 2, 1);
      if (j < 7) r('#eef6ff', 30 - half, 8 + j, half * 2, 1);
    }
    r('#eef6ff', 1, 29, 58, 3);
    for (let i = 3; i < 58; i += 5)
      r(['#ff4a4a', '#ffd84a', '#4ad17a', '#4ab8ff'][i % 4], i, 33, 2, 3);
    r('#1f7a4a', 27, 44, 7, 6);
    r('#ff4a4a', 29, 46, 3, 2);
    for (let i = 4; i < 56; i += 7) r('#bfe3ff', i, 32, 2, 3 + (i % 3));
    r('#3d2415', 25, 43, 11, 13);
    r('#ffd84a', 33, 49, 2, 2);
    for (const a of [13, 39]) {
      r('#3d2415', a, 35, 10, 11);
      r('#ffd36b', a + 1, 36, 8, 9);
      r('#3d2415', a + 4, 36, 2, 9);
      r('#eef6ff', a - 1, 45, 12, 2);
    }
  });

const pillar = () =>
  art(20, 46, (r) => {
    r('#7fc4ee', 4, 8, 12, 36);
    r('#d6f1ff', 6, 8, 3, 36);
    r('#4d8fc4', 13, 8, 3, 36);
    r('#eef6ff', 2, 4, 16, 6);
    r('#eef6ff', 1, 42, 18, 4);
  });

const crate = () =>
  art(18, 18, (r) => {
    r('#5a3820', 0, 3, 18, 15);
    r('#b5793d', 2, 5, 14, 11);
    for (let i = 0; i < 11; i++) r('#5a3820', 3 + i, 5 + i, 2, 2);
    r('#eef6ff', 0, 0, 18, 5);
  });

const LAMPS = [
  [120, 200],
  [240, 330],
  [125, 450],
  [245, 500],
];

function deco(r) {
  for (const [a, b] of LAMPS) {
    r('#2b3350', a - 1, b - 18, 2, 18);
    r('#2b3350', a - 4, b - 24, 8, 7);
    r('#ffd36b', a - 3, b - 23, 6, 5);
    r('#eef6ff', a - 5, b - 26, 10, 3);
  }
  for (const [a, b] of [
    [105, 120],
    [260, 150],
    [100, 330],
    [270, 420],
    [110, 600],
    [255, 610],
  ]) {
    r('#f4f8ff', a, b, 3, 14);
    for (let i = 0; i < 14; i += 4) r('#d83a3a', a, b + i, 3, 2);
    r('#d83a3a', a, b - 2, 7, 3);
  }
  for (const y of [175, 480])
    for (let a = 8; a < 100; a += 10) {
      r('#8a5a32', a, y, 3, 10);
      r('#8a5a32', a, y + 3, 10, 2);
      r('#eef6ff', a - 1, y - 1, 5, 2);
    }
  for (const [a, b] of [
    [275, 95],
    [85, 290],
    [280, 345],
    [90, 510],
    [230, 90],
  ]) {
    for (let j = 0; j < 18; j++) {
      const h = 1 + (j >> 1);
      r('#1f7a4a', a - h, b + j, h * 2, 1);
    }
    r('#ffd84a', a - 2, b - 3, 4, 4);
    r('#ff4a4a', a - 3, b + 8, 2, 2);
    r('#4ab8ff', a + 2, b + 12, 2, 2);
    r('#ffd84a', a - 5, b + 15, 2, 2);
    r('#5a3820', a - 2, b + 18, 4, 4);
  }
}

function foeAI(dt) {
  const hard = OPT.mode === 'hard' ? 1.25 : OPT.mode === 'easy' ? 0.75 : 1;
  for (const f of foes) {
    const d = dist(f, hero);
    let v = { x: Math.cos(f.a) * 10, y: Math.sin(f.a) * 10 };
    f.cd -= dt;
    if (rnd(1) < dt * 0.5) f.a = rnd(6.28);
    if (f.type === 'wolf') {
      // волк: замирает, потом делает рывок
      if (f.cd <= 0 && d < 110) {
        f.dash = toward(f, hero, 110 * hard);
        f.cd = 2.4;
      }
      if (f.cd > 1.9 && f.dash) v = f.dash;
      else if (d < 110) v = { x: 0, y: 0 };
    } else if (d < 120) {
      // снеговик: держит дистанцию и бросает ледышки
      const to = toward(f, hero, (14 + level * 4) * hard);
      v = d > 55 ? to : { x: -to.y, y: to.x };
      if (f.cd <= 0) {
        const a = toward(f, hero, 60 * hard);
        coal.push({ x: f.x, y: f.y, vx: a.x, vy: a.y, snow: true });
        f.cd = 2.5 + rnd(1.5);
      }
    }
    for (const o of foes)
      if (o !== f && dist(o, f) < 22) {
        const p = toward(o, f, 20);
        v = { x: v.x + p.x, y: v.y + p.y };
      }
    const nx = clamp(f.x + v.x * dt, 8, WW - 8),
      ny = clamp(f.y + v.y * dt, 8, WH - 8);
    if (!blocked(nx, f.y)) f.x = nx;
    else f.a += 2;
    if (!blocked(f.x, ny)) f.y = ny;
    if (d < 9) hurt();
  }
}

function shoot(dt) {
  const w = CFG.weapons[wp];
  fire -= dt;
  if (fire > 0) return;
  const all = fight ? [boss] : foes;
  let best,
    bd = fight ? 150 : 100;
  for (const f of all) {
    const d = dist(f, hero);
    if (d < bd) {
      bd = d;
      best = f;
    }
  }
  if (!best) return;
  fire = w.rate * (sUsed ? 0.75 : 1);
  const a = toward(hero, best, w.speed),
    n = w.spread || 1;
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * 0.3,
      c = Math.cos(o),
      s = Math.sin(o);
    balls.push({
      x: hero.x,
      y: hero.y,
      vx: a.x * c - a.y * s,
      vy: a.x * s + a.y * c,
      d: w.dmg,
      r: w.r,
      c: w.color,
      pierce: w.pierce,
      l: 1.5,
    });
  }
  beep(520, 0.04, 0.02);
}

const MEET = { x: 225, y: 470 };

let fight = false,
  met = false,
  dlg,
  dash,
  volley = 0,
  sway = 0;

function talk(p, done) {
  dlg = { p, done };
  pg = 0;
  st = 'talk';
  keys = {};
  end();
}
function startFight() {
  fight = true;
  foes = [];
  coal = [];
  balls = [];
  hp = Math.max(hp, CFG.hp[OPT.mode]);
  boss = { x: 180, y: 380 };
  thr = 1.5;
  dash = null;
  sway = 0;
  talk(BOSS[level - 1].intro, () => (inv = 2));
}
function bossDown() {
  fight = false;
  coal = [];
  [523, 659, 784, 1047].forEach((n, i) => beep(n, 0.4, 0.06, 'square', i * 0.15));
  if (level === 5) {
    st = 'end';
    pg = 0;
    save(1);
  } else
    talk(BOSS[level - 1].outro, () => {
      st = 'clear';
    });
}
function bossAI(dt) {
  const B = BOSS[level - 1],
    p = bossHp > B.hp * 0.66 ? 1 : bossHp > B.hp * 0.33 ? 2 : 3,
    ice = B.type === 'ring' || B.type === 'both';
  const shot = (vx, vy) => coal.push({ x: boss.x, y: boss.y, vx, vy, snow: ice });
  thr -= dt;
  if (B.type === 'dash') {
    if (dash && thr > 1.3) {
      boss.x = clamp(boss.x + dash.x * dt, 20, WW - 20);
      boss.y = clamp(boss.y + dash.y * dt, 250, 500);
    }
  } else boss.x = 180 + Math.sin((sway += dt * p * 0.7)) * 65;
  if (thr <= 0) {
    thr = 2 - p * 0.3;
    volley++;
    if (B.type === 'ring' || (B.type === 'both' && volley % 2)) {
      const n = 5 + p * 2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.28 + volley * 0.4;
        shot(Math.cos(a) * 48, Math.sin(a) * 48);
      }
    } else {
      const a = toward(boss, hero, 55 + p * 14);
      if (B.type === 'dash') dash = toward(boss, hero, 70 + p * 15);
      for (let i = 1 - p; i < p; i++) shot(a.x + i * 22, a.y);
    }
  }
  if (dist(hero, boss) < 16) hurt();
}
function build() {
  const SPOTS = [
    [46, 96],
    [312, 92],
    [66, 236],
    [298, 250],
    [42, 392],
    [318, 400],
    [54, 556],
    [312, 564],
    [182, 130],
  ];
  const walls = ['#e8d3a8', '#c98f62', '#b8c4d8'],
    roofs = ['#b8423a', '#3f6fb0', '#6a4a9c', '#3d8a5a'];
  props = SPOTS.map(([a, b], i) => {
    let im, w, h;
    if (level === 1 || (level === 4 && i % 2 === 0)) {
      im = house(
        level === 4 ? '#a8503c' : walls[i % 3],
        level === 4 ? '#4a4e6a' : roofs[i % 4],
      );
      w = 46;
      h = 44;
    } else if (level === 4) {
      im = crate();
      w = 18;
      h = 12;
    } else if (level === 5) {
      im = pillar();
      w = 16;
      h = 10;
    } else {
      im = pine();
      w = 18;
      h = 30;
    }
    return { im, x: a, y: b, w, h };
  });
  solids = props.map((p) => ({ x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h }));
  // преграды из декора: фонари, трости, заборы, ёлочки и главная ёлка
  const wall = (x, y, w, h) => solids.push({ x, y, w, h });
  for (const [a, b] of LAMPS) wall(a - 3, b - 24, 6, 24);
  for (const [a, b] of [
    [105, 120],
    [260, 150],
    [100, 330],
    [270, 420],
    [110, 600],
    [255, 610],
  ])
    wall(a - 1, b - 2, 7, 16);
  for (const y of [175, 480]) wall(8, y - 1, 95, 11);
  for (const [a, b] of [
    [275, 95],
    [85, 290],
    [280, 345],
    [90, 510],
    [230, 90],
  ])
    wall(a - 7, b, 14, 22);
  if (level < 5) wall(166, 526, 28, 42);
  ground = art(WW, WH, (r) => {
    // базовый цвет снега для каждого уровня
    r(['#dbe8f8', '#c9dcef', '#d3e6f7', '#cfd6e8', '#b9c3e6'][level - 1], 0, 0, WW, WH);

      // ===== DETAIL SNOW TEXTURE REMASTER =====

      // Мелкая зернистость снега
      for (let i = 0; i < 1800; i++) {
          const a = rnd(WW) | 0;
          const b = rnd(WH) | 0;

          const col = [
              '#eef6ff',
              '#dceafa',
              '#c5d9ee',
              '#f8fbff',
              '#b8cde5',
          ][i % 5];

          r(col, a, b, i % 4 === 0 ? 3 : 1, 1);
      }

      // Мягкие голубые тени и ледяные пятна
      for (let i = 0; i < 130; i++) {
          const a = rnd(WW) | 0;
          const b = rnd(WH) | 0;
          const w = 8 + (rnd(12) | 0);
          const h = 2 + (rnd(3) | 0);

          r('#b7cce5', a, b, w, h);
          r('#dceafa', a + 2, b - 1, w - 4, 1);
      }

      // Маленькие снежные кристаллы
      for (let i = 0; i < 70; i++) {
          const a = rnd(WW) | 0;
          const b = rnd(WH) | 0;

          r('#ffffff', a, b, 3, 1);
          r('#ffffff', a + 1, b - 1, 1, 3);
          r('#c5d9ee', a + 2, b + 1, 1, 1);
      }

      // Снежные холмики и мягкие сугробы
      for (let i = 0; i < 45; i++) {
          const a = rnd(WW) | 0;
          const b = rnd(WH) | 0;
          const w = 12 + (rnd(22) | 0);

          r('#c5d9ee', a, b, w, 2);
          r('#eaf4ff', a + 2, b - 1, w - 4, 2);
          r('#ffffff', a + 4, b - 2, w - 8, 1);
      }
    if (level === 3)
      for (let j = -190; j < 190; j++) {
        const half = Math.sqrt(1 - (j / 190) ** 2) * 135;
        r('#7fbfe6', 180 - half, 300 + j, half * 2, 1);
        if (j % 23 === 0) r('#cdeeff', 180 - half * 0.6, 300 + j, half * 0.7, 1);
      }
    else
      for (let b = 20; b < 580; b += 6) {
        const a = 180 + Math.sin(b / 60) * 22;
        r('#a9bfde', a - 14, b, 28, 6);
        r('#bdd0ea', a - 10 + (b % 12), b + 2, 4, 2);
      }
    for (let i = 0; i < 60; i++) {
      const a = rnd(WW) | 0,
        b = rnd(WH) | 0;
      r('#9fb6da', a, b + 3, 10, 2);
      r('#f4f9ff', a + 1, b, 8, 3);
    }
    deco(r);
  });
}

const blocked = (a, b) =>
  solids.some(
    (s) => a > s.x - 5 && a < s.x + s.w + 5 && b > s.y - 5 && b < s.y + s.h + 5,
  );

function load() {
  hero = { x: 180, y: 520 };
  vel = { x: 0, y: 0 };
  hp = CFG.hp[OPT.mode];
  if (CFG.weapons[wp].from > level) wp = 0;
  got = 0;
  inv = 2;
  fire = 0;
  thr = 1.5;
  bossHp = BOSS[level - 1].hp;
  boss = { x: 180, y: 380 };
  fight = level === 5;
  met = false;
  need = level < 5 ? 3 + level * 2 : 0;
  pg = 0;
  zUsed = false;
  sUsed = false;
  msgT = 0;
  balls = [];
  coal = [];
  start = null;
  stick = { x: 0, y: 0 };
  gifts = Array.from({ length: need }, () => ({ x: 30 + rnd(300), y: 30 + rnd(440) }));
  const mk = (type) => ({
    type,
    x: 20 + rnd(320),
    y: 20 + rnd(400),
    hp: 2,
    cd: 1 + rnd(2),
    ph: rnd(6),
    a: rnd(6),
  });
  foes =
    level < 5
      ? [
          ...Array.from({ length: CFG.snowmen[level - 1] }, () => mk('snow')),
          ...Array.from({ length: CFG.wolves[level - 1] }, () => mk('wolf')),
        ]
      : [];
  build();
  for (const g of gifts)
    while (blocked(g.x, g.y)) {
      g.x = 30 + rnd(300);
      g.y = 30 + rnd(440);
    }
  for (const e of foes)
    while (blocked(e.x, e.y)) {
      e.x = 20 + rnd(320);
      e.y = 20 + rnd(400);
    }
}

function hurt() {
  if (inv > 0) return;
  inv = 1.5;
  beep(140, 0.3, 0.08, 'sawtooth');
  if (--hp <= 0) st = 'lose';
}

function update(dt) {
  t += dt;
  for (const s of snow) {
    s.y += 20 * dt;
    if (s.y > H) {
      s.y = 0;
      s.x = rnd(W);
    }
  }
  if (st !== 'play') return;
  let ix = stick.x,
    iy = stick.y;
  if (keys.ArrowLeft || keys.KeyA) ix = -1;
  if (keys.ArrowRight || keys.KeyD) ix = 1;
  if (keys.ArrowUp || keys.KeyW) iy = -1;
  if (keys.ArrowDown || keys.KeyS) iy = 1;
  const l = Math.hypot(ix, iy);
  if (l > 1) {
    ix /= l;
    iy /= l;
  }
  const grip = Math.min(1, (level === 3 ? 1.8 : 14) * dt);
  const sp = sUsed ? CFG.fastSpeed : CFG.heroSpeed;
  msgT -= dt;
  if (!zUsed && dist(hero, ZP) < 14) {
    zUsed = true;
    hp++;
    msg = 'Зере: держи какао! +1 ♥';
    msgT = 3;
  }
  if (!sUsed && dist(hero, SP) < 14) {
    sUsed = true;
    msg = 'Салауат: вот быстрые коньки!';
    msgT = 3;
  }
  vel.x += (ix * sp - vel.x) * grip;
  vel.y += (iy * sp - vel.y) * grip;
  const nx = clamp(hero.x + vel.x * dt, 8, WW - 8),
    ny = clamp(hero.y + vel.y * dt, 8, WH - 8);
  if (!blocked(nx, hero.y)) hero.x = nx;
  if (!blocked(hero.x, ny)) hero.y = ny;
  inv -= dt;
  gifts = gifts.filter((g) => {
    if (dist(g, hero) < 10) {
      got++;
      beep(988);
      beep(1319, 0.15, 0.05, 'square', 0.08);
      return false;
    }
    return true;
  });
  foeAI(dt);
  shoot(dt);
  if (!fight) {
    if (level < 5 && got === need && dist(hero, TREE) < 42) startFight();
  } else bossAI(dt);
  if (st === 'play' && !met && dist(hero, MEET) < 16) {
    met = true;
    talk(NPC[level - 1][2]);
  }
  for (const s of [...coal, ...balls]) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
  }
  coal = coal.filter((s) => {
    if (blocked(s.x, s.y)) return false;
    if (dist(s, hero) < 6) {
      hurt();
      return false;
    }
    return s.x > 0 && s.x < WW && s.y > 0 && s.y < WH;
  });
  balls = balls.filter((s) => {
    s.l -= dt;
    if (s.l < 0) return false;
    const f = foes.find((f) => dist(s, f) < 7 + s.r);
    if (f) {
      f.hp -= s.d;
      beep(260, 0.05, 0.04);
      if (f.hp <= 0) foes.splice(foes.indexOf(f), 1);
      return !!s.pierce;
    }
    if (fight && dist(s, boss) < 14) {
      beep(330, 0.06, 0.04);
      if ((bossHp -= s.d) <= 0) bossDown();
      return false;
    }
    return s.x > 0 && s.x < WW && s.y > 0 && s.y < WH;
  });
}

function box(c, a, b, w, h) {
  x.fillStyle = c;
  x.fillRect(snap(a), snap(b), w, h);
}

function sprite(s, p, k) {
  s.forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c !== '.')
        box(COL[c], p.x - cam.x + (i - 4) * k, p.y - cam.y + (j - 4) * k, k, k);
    }),
  );
}

function text(s, y, size = 10, c = COL.w) {
  x.font = `bold ${size}px monospace`;
  x.textAlign = 'center';
  x.fillStyle = COL.k;
  x.fillText(s, W / 2 + 1, y + 1, W - 8);
  x.fillStyle = c;
  x.fillText(s, W / 2, y, W - 8);
}

function draw() {
  x.setTransform(3, 0, 0, 3, 0, 0);
  cam = {
    x: snap(clamp(hero.x - W / 2, 0, WW - W)),
    y: snap(clamp(hero.y - H / 2, 0, WH - H)),
  };
  x.fillStyle = '#dbe8f8';
  x.fillRect(0, 0, W, H);
  x.drawImage(ground, -cam.x, -cam.y);
  const items = props.map((p) => ({
    y: p.y,
    d: () =>
      x.drawImage(
        p.im,
        snap(p.x - p.im.width / 2 - cam.x),
        snap(p.y - p.im.height - cam.y),
      ),
  }));
  const add = (y, d) => items.push({ y, d });
  if (level < 5)
    add(TREE.y, () => {
      const a = TREE.x - cam.x,
        b = TREE.y - cam.y;
      box('#5a3820', a - 4, b, 8, 8);
      for (let j = 0; j < 34; j++) {
        const half = 2 + j * 0.45 + (j % 11) * 0.5;
        box('#1f7a4a', a - half, b - 34 + j, half * 2, 1);
        if (j % 11 < 2) box('#eef6ff', a - half, b - 34 + j, half * 2, 1);
      }
      for (let i = 0; i < 12; i++)
        box(
          ['#ffd84a', '#ff5a5a', '#6ad1ff'][(i + Math.floor(t * 3)) % 3],
          a - 9 + ((i * 7) % 18),
          b - 24 + ((i * 5) % 22),
          2,
          2,
        );
      box(COL.y, a - 3, b - 39, 6, 6);
    });
  [
    ['zere', ZP, 'Зере', zUsed],
    ['sala', SP, 'Салауат', sUsed],
  ].forEach(([s, p, n, u]) =>
    add(p.y + 9, () => {
      person(s, p, false);
      x.font = 'bold 8px monospace';
      x.textAlign = 'center';
      x.fillStyle = COL.k;
      x.fillText(u ? n : n + ' !', p.x - cam.x, p.y - cam.y - 12);
    }),
  );
  gifts.forEach((g) =>
    add(g.y, () =>
      stamp(
        bake('gift', PRESENT, COL),
        { x: g.x, y: g.y + Math.sin(t * 4 + g.x) * 1.5 },
        1,
      ),
    ),
  );
  foes.forEach((f) =>
    add(f.y + 7, () =>
      stamp(
        f.type === 'wolf'
          ? bake('wolf', WOLF, { a: '#6f86b8', k: '#ff4a4a', w: '#eef6ff' })
          : bake('snowman', SNOWMAN, COL),
        { x: f.x, y: f.y + (Math.sin(t * 6 + f.ph) > 0 ? 1 : 0) },
        1,
      ),
    ),
  );
  if (fight) add(boss.y + 16, () => person(BOSS[level - 1].look, boss, true, 2));
  add(MEET.y + 9, () => {
    const [look, name] = NPC[level - 1];
    person(look, MEET, false);
    x.font = 'bold 8px monospace';
    x.textAlign = 'center';
    x.fillStyle = COL.k;
    x.fillText(met ? name : name + ' !', MEET.x - cam.x, MEET.y - cam.y - 12);
  });
  add(hero.y + 9, () => {
    if (inv <= 0 || Math.floor(t * 10) % 2)
      person('hero', hero, Math.hypot(vel.x, vel.y) > 12);
  });
  items.sort((a, b) => a.y - b.y).forEach((i) => i.d());
  if (typeof lights === 'function') lights(); // js/design.js
  coal.forEach((s) =>
    box(s.snow ? '#5fa8e8' : COL.k, s.x - cam.x - 2, s.y - cam.y - 2, 5, 5),
  );
  balls.forEach((s) => {
    box(COL.b, s.x - cam.x - s.r - 1, s.y - cam.y - s.r - 1, s.r * 2 + 2, s.r * 2 + 2);
    box(s.c, s.x - cam.x - s.r, s.y - cam.y - s.r, s.r * 2, s.r * 2);
  });
  if (OPT.hq)
    for (const [a, b] of LAMPS) {
      x.fillStyle = '#ffd36b30';
      x.beginPath();
      x.arc(a - cam.x, b - cam.y - 18, 14 + Math.sin(t * 3 + a), 0, 7);
      x.fill();
    }
  snow.forEach(
    (s, i) =>
      (OPT.hq || i % 3 === 0) &&
      box(COL.w, s.x + Math.sin(t + i) * 3, s.y, i % 5 ? 1 : 2, i % 5 ? 1 : 2),
  );
  if (st !== 'title') {
    text(
      !fight
        ? `Уровень ${level} · Подарки ${got}/${need}`
        : `${BOSS[level - 1].name}: ${Math.max(0, bossHp)}/${BOSS[level - 1].hp}`,
      14,
    );
    text('♥'.repeat(Math.max(hp, 0)), 28, 12, COL.r);
  }
  if (st === 'play' && level < 5 && !fight && got === need)
    text('Неси подарки к ёлке! ↓', 44, 10, COL.y);
  if (st === 'play' && msgT > 0) text(msg, 300, 9, COL.y);
  if (st !== 'play') {
    box('#0d1526cc', 0, 90, W, 140);
    if (st === 'title') {
      text('СУБТИКС', 125, 22, COL.y);
      text('Сердце Зимы', 145, 12);
      text('Веди пальцем, чтобы идти', 185, 9);
      text(saved() > 1 ? `Продолжить: уровень ${saved()}` : 'Нажми, чтобы начать', 210);
    }
    if (st === 'story' || st === 'end' || st === 'talk') {
      const [who, ...lines] = (
        st === 'end' ? ENDING : st === 'talk' ? dlg.p : STORY[level - 1]
      )[pg];
      text(who, 120, 14, COL.y);
      lines.forEach((s, i) => text(s, 150 + i * 14, 9));
      text('Нажми дальше ▶', 214, 9);
    }
    if (st === 'clear') {
      text('Уровень пройден!', 155, 13, COL.y);
      text('Нажми дальше', 190);
    }
    if (st === 'lose') {
      text('Снег победил…', 155, 13);
      text('Нажми, чтобы повторить', 190);
    }
    if (st === 'win') {
      text('С Новым годом!', 120, 16, COL.y);
      text('Лёд растаял, Санта спасён.', 145, 9);
      text('★', 185, 34, COL.y);
      text('Приз: Звезда Зимы', 210);
    }
  }
}

function tap() {
  au();
  if (st === 'play') return false;
  if (st === 'title' || st === 'pause') return true;
  if (false) {
  } else if (st === 'talk') {
    if (++pg >= dlg.p.length) {
      st = 'play';
      if (dlg.done) dlg.done();
    }
  } else if (st === 'story') {
    if (++pg >= STORY[level - 1].length) {
      load();
      st = 'play';
    }
  } else if (st === 'end') {
    if (++pg >= ENDING.length) st = 'win';
  } else if (st === 'clear') {
    level++;
    save(level);
    load();
    st = 'story';
  } else if (st === 'lose') {
    load();
    st = 'play';
  } else {
    level = 1;
    load();
    st = 'title';
    menu('main');
  }
  return true;
}

const end = () => {
  start = null;
  stick = { x: 0, y: 0 };
};

cv.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (!tap()) {
    start = { x: e.clientX, y: e.clientY };
    cv.setPointerCapture(e.pointerId);
  }
});

cv.addEventListener('pointermove', (e) => {
  if (start) stick = { x: (e.clientX - start.x) / 40, y: (e.clientY - start.y) / 40 };
});

cv.addEventListener('pointerup', end);
addEventListener('pointerup', () => {
  if (ac) ac.resume();
});
cv.addEventListener('pointercancel', end);

addEventListener('keydown', (e) => {
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  keys[e.code] = true;
  if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) tap();
});

addEventListener('keyup', (e) => (keys[e.code] = false));

addEventListener('blur', () => {
  keys = {};
  end();
});

let last = performance.now();

function loop(now) {
  update(Math.min((now - last) / 1000, 0.05));
  last = now;
  if (ui.hidden) draw();
  requestAnimationFrame(loop);
}

const ui = document.getElementById('ui'),
  hud = document.getElementById('hud'),
  wb = document.getElementById('wb');

function saveOpt() {
  try {
    localStorage.setItem('subtix-opt', JSON.stringify(OPT));
  } catch (e) {}
}

function start_(n) {
  au();
  level = n;
  load();
  st = 'story';
  menu();
}

function nextWeapon() {
  do {
    wp = (wp + 1) % CFG.weapons.length;
  } while (CFG.weapons[wp].from > level);
  wb.textContent = CFG.weapons[wp].name;
}

function pause() {
  if (st === 'play') {
    st = 'pause';
    end();
    menu('pause');
  }
}

let shown;

function menu(page) {
  ui.classList.toggle('enter', page !== shown);
  shown = page;
  ui.innerHTML = '';
  ui.hidden = !page;
  hud.hidden = !!page;
  wb.textContent = CFG.weapons[wp].name;
  if (!page) return;
  const add = (tag, text, fn) => {
    const e = document.createElement(tag);
    e.textContent = text;
    if (fn) e.onclick = fn;
    ui.append(e);
    return e;
  };
  const names = { easy: 'Лёгкий', normal: 'Обычный', hard: 'Сложный' };
  if (page === 'main') {
    add('h1', 'СУБТИКС');
    add('p', 'Сердце Зимы');
    add('button', '▶ Играть', () => start_(saved()));
    add('button', 'Выбор уровня', () => menu('levels'));
    add('button', 'Настройки', () => menu('opts'));
  }
  if (page === 'pause') {
    add('h1', 'Пауза');
    add('button', 'Продолжить', () => {
      st = 'play';
      menu();
    });
    add('button', 'Настройки', () => menu('opts'));
    add('button', 'В меню', () => {
      st = 'title';
      menu('main');
    });
  }
  if (page === 'levels') {
    add('h1', 'Уровни');
    ['Деревня', 'Лес', 'Озеро', 'Фабрика', 'Дворец Санты'].forEach((n, i) => {
      add('button', `${i + 1}. ${n}`, () => start_(i + 1)).disabled = i + 1 > saved();
    });
    add('button', 'Назад', () => menu('main'));
  }
  if (page === 'opts') {
    add('h1', 'Настройки');
    const tog = (label, fn) =>
      add('button', label, () => {
        au();
        fn();
        saveOpt();
        menu('opts');
      });
    tog(
      'Режим: ' + names[OPT.mode],
      () => (OPT.mode = { easy: 'normal', normal: 'hard', hard: 'easy' }[OPT.mode]),
    );
    tog(
      'Музыка: ' + Math.round(OPT.music * 100) + '%',
      () => (OPT.music = OPT.music >= 2 ? 0 : OPT.music + 0.5),
    );
    tog(
      'Звуки: ' + Math.round(OPT.sfx * 100) + '%',
      () => (OPT.sfx = OPT.sfx >= 2 ? 0 : OPT.sfx + 0.5),
    );
    tog(
      'Песня: ' + ['Jingle Bells', 'Снежная'][OPT.song],
      () => (OPT.song = 1 - OPT.song),
    );
    tog('Графика: ' + (OPT.hq ? 'высокая' : 'простая'), () => (OPT.hq = !OPT.hq));
    add('button', 'Назад', () => menu(st === 'pause' ? 'pause' : 'main'));
  }
}

wb.onclick = () => {
  nextWeapon();
  wb.blur();
};
document.getElementById('pb').onclick = pause;

addEventListener('keydown', (e) => {
  if (e.code === 'KeyQ' && st === 'play') nextWeapon();
  if (e.code === 'Escape' || e.code === 'KeyP') pause();
});

addEventListener('blur', pause);

// ===== Снег в меню и джойстик на экране =====
const fx = document.createElement('canvas');
fx.id = 'fx';
document.body.append(fx);

const f = fx.getContext('2d'),
  piles = new Map(),
  flakes = [],
  BIN = 6;

let mouse = null;

function brush(e) {
  const m = { x: e.clientX, y: e.clientY },
    dx = mouse ? clamp(m.x - mouse.x, -30, 30) : 0;
  mouse = m;
  if (ui.hidden) return;
  for (const b of ui.querySelectorAll('button')) {
    const p = piles.get(b.textContent.split(':')[0]),
      r = b.getBoundingClientRect();
    if (!p) continue;
    p.forEach((h, i) => {
      const px = r.left + i * BIN;
      if (h > 0 && Math.abs(px - m.x) < 22 && m.y > r.top - 24 && m.y < r.bottom) {
        for (let n = 0; n < Math.min(h / 2, 3); n++)
          flakes.push({
            x: px,
            y: r.top - rnd(h),
            vx: dx * 5 + rnd(60) - 30,
            vy: -rnd(90),
            s: 2 + rnd(2),
            loose: true,
          });
        p[i] = 0;
      }
    });
  }
}

addEventListener('pointermove', brush);
addEventListener('pointerdown', (e) => {
  mouse = null;
  brush(e);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    keys = {};
    end();
    pause();
  }
});

addEventListener('contextmenu', (e) => e.preventDefault());

let before = performance.now();

function fxLoop(now) {
  const dt = Math.min((now - before) / 1000, 0.05);
  before = now;
  const w = innerWidth,
    h = innerHeight,
    d = Math.min(devicePixelRatio || 1, 2);
  if (fx.width !== Math.round(w * d) || fx.height !== Math.round(h * d)) {
    fx.width = Math.round(w * d);
    fx.height = Math.round(h * d);
  }
  f.setTransform(d, 0, 0, d, 0, 0);
  f.clearRect(0, 0, w, h);
  f.fillStyle = '#fff';
  if (!ui.hidden) {
    const max = OPT.hq ? 160 : 60;
    if (flakes.length < max && rnd(1) < (dt * max) / 4)
      flakes.push({
        x: rnd(w),
        y: -5,
        vx: rnd(20) - 10,
        vy: 35 + rnd(45),
        s: 2 + rnd(3),
      });
    const btns = [...ui.querySelectorAll('button')].map((b) => {
      const key = b.textContent.split(':')[0],
        r = b.getBoundingClientRect(),
        n = Math.floor(r.width / BIN);
      if (!piles.has(key)) piles.set(key, Array(n).fill(0));
      return { r, p: piles.get(key) };
    });
    for (let i = flakes.length - 1; i >= 0; i--) {
      const s = flakes[i],
        oy = s.y;
      if (s.loose) s.vy += 300 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      let landed = false;
      if (!s.loose)
        for (const { r, p } of btns) {
          const c = Math.floor((s.x - r.left) / BIN);
          if (c >= 0 && c < p.length) {
            const top = r.top - p[c];
            if (oy <= top && s.y > top) {
              p[c] = Math.min(p[c] + 1.5, 11);
              landed = true;
              break;
            }
          }
        }
      if (landed || s.y > h) flakes.splice(i, 1);
      else f.fillRect(s.x, s.y, s.s, s.s);
    }
    for (const { r, p } of btns)
      p.forEach((v, i) => {
        if (v > 0) f.fillRect(r.left + i * BIN, r.top - v, BIN, v + 2);
      });
  } else {
    flakes.length = 0;
    if (start && st === 'play') {
      const l = Math.max(1, Math.hypot(stick.x, stick.y));
      f.globalAlpha = 0.3;
      f.beginPath();
      f.arc(start.x, start.y, 44, 0, 7);
      f.fill();
      f.globalAlpha = 0.7;
      f.beginPath();
      f.arc(start.x + (stick.x / l) * 40, start.y + (stick.y / l) * 40, 18, 0, 7);
      f.fill();
      f.globalAlpha = 1;
    }
  }
  requestAnimationFrame(fxLoop);
}

load();
menu('main');
requestAnimationFrame(loop);
requestAnimationFrame(fxLoop);
