/* SnakeStim · motor de juego v2 (Canvas 2D)
 * Serpiente clásica + escudo, combos, bonus, power-ups, laberintos, peligros,
 * RNG determinista (reto diario), guardado y efectos visuales.
 */
(function (global) {
  'use strict';

  var COLS = 21;
  var ROWS = 21;

  var BASE_STEP = 172;
  var SPEED_STEP = 12;
  var MIN_STEP = 58;
  var INVULN_MS = 2000;
  var BONUS_MS = 8000;
  var POWERUP_MS = 9000;
  var SLOW_MS = 7000;
  var X2_MS = 8000;
  var GHOST_MS = 6000;
  var MAGNET_MS = 7000;
  var FREEZE_MS = 5000;
  var COMBO_MS = 4000;
  var LEVEL_SCORES = [0, 120, 300, 540, 840, 1200];
  var COUNTDOWN_START = 2100;
  var COUNTDOWN_RESUME = 1500;

  var MONO = 'ui-monospace, "Cascadia Mono", "SFMono-Regular", Consolas, "Courier New", monospace';

  var DIR = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  var MAZES = [
    [
      { x: 3, y: 3, w: 3, h: 3 }, { x: 15, y: 3, w: 3, h: 3 },
      { x: 3, y: 15, w: 3, h: 3 }, { x: 15, y: 15, w: 3, h: 3 },
      { x: 9, y: 6, w: 3, h: 1 }, { x: 9, y: 14, w: 3, h: 1 }
    ],
    [
      { x: 6, y: 2, w: 1, h: 6 }, { x: 6, y: 13, w: 1, h: 6 },
      { x: 14, y: 2, w: 1, h: 6 }, { x: 14, y: 13, w: 1, h: 6 },
      { x: 2, y: 6, w: 4, h: 1 }, { x: 15, y: 6, w: 4, h: 1 },
      { x: 2, y: 14, w: 4, h: 1 }, { x: 15, y: 14, w: 4, h: 1 },
      { x: 10, y: 7, w: 1, h: 2 }, { x: 10, y: 12, w: 1, h: 2 }
    ],
    [
      { x: 4, y: 5, w: 5, h: 1 }, { x: 12, y: 5, w: 5, h: 1 },
      { x: 4, y: 15, w: 5, h: 1 }, { x: 12, y: 15, w: 5, h: 1 },
      { x: 2, y: 9, w: 2, h: 3 }, { x: 17, y: 9, w: 2, h: 3 },
      { x: 9, y: 9, w: 3, h: 3 }
    ],
    [
      { x: 4, y: 4, w: 1, h: 6 }, { x: 16, y: 4, w: 1, h: 6 },
      { x: 4, y: 4, w: 6, h: 1 }, { x: 11, y: 4, w: 6, h: 1 },
      { x: 4, y: 11, w: 1, h: 6 }, { x: 16, y: 11, w: 1, h: 6 },
      { x: 4, y: 16, w: 6, h: 1 }, { x: 11, y: 16, w: 6, h: 1 }
    ],
    [
      { x: 2, y: 2, w: 2, h: 2 }, { x: 6, y: 2, w: 2, h: 2 },
      { x: 14, y: 2, w: 2, h: 2 }, { x: 18, y: 2, w: 2, h: 2 },
      { x: 2, y: 6, w: 2, h: 2 }, { x: 10, y: 6, w: 2, h: 2 },
      { x: 18, y: 6, w: 2, h: 2 }, { x: 6, y: 10, w: 2, h: 2 },
      { x: 14, y: 10, w: 2, h: 2 }, { x: 2, y: 14, w: 2, h: 2 },
      { x: 10, y: 14, w: 2, h: 2 }, { x: 18, y: 14, w: 2, h: 2 },
      { x: 2, y: 18, w: 2, h: 2 }, { x: 6, y: 18, w: 2, h: 2 },
      { x: 14, y: 18, w: 2, h: 2 }, { x: 18, y: 18, w: 2, h: 2 }
    ],
    [
      { x: 3, y: 5, w: 4, h: 2 }, { x: 14, y: 5, w: 4, h: 2 },
      { x: 3, y: 14, w: 4, h: 2 }, { x: 14, y: 14, w: 4, h: 2 },
      { x: 9, y: 8, w: 3, h: 1 }, { x: 9, y: 12, w: 3, h: 1 },
      { x: 8, y: 9, w: 1, h: 1 }, { x: 12, y: 11, w: 1, h: 1 },
      { x: 8, y: 11, w: 1, h: 1 }, { x: 12, y: 9, w: 1, h: 1 }
    ]
  ];

  var SPRITES = {
    food: ['0001000', '0011100', '0111110', '1111111', '1111111', '0111110', '0011100'],
    star: ['0001000', '0011100', '0111110', '1111111', '0111110', '0011100', '0101010'],
    heart: ['0110110', '1111111', '1111111', '1111111', '0111110', '0011100', '0001000'],
    shield: ['1111111', '1111111', '1111111', '0111110', '0111110', '0011100', '0001000'],
    slow: ['1111111', '0111110', '0011100', '0001000', '0011100', '0111110', '1111111'],
    bolt: ['0000110', '0001100', '0011000', '0111110', '0001100', '0011000', '0110000'],
    ghost: ['0111110', '1111111', '1111111', '1111111', '1111111', '1111111', '1010101'],
    magnet: ['0110110', '1111111', '1110111', '1110111', '1110111', '1100011', '1100011'],
    shrink: ['1000001', '0100010', '0010100', '0001000', '0010100', '0100010', '1000001'],
    snow: ['0010100', '1011101', '0111110', '1111111', '0111110', '1011101', '0010100'],
    fly: ['0001000', '0101010', '0011100', '1111111', '0011100', '0101010', '0001000']
  };

  var POWERUP_TYPES = [
    { type: 'shield', weight: 10 },
    { type: 'slow', weight: 14 },
    { type: 'x2', weight: 16 },
    { type: 'ghost', weight: 14 },
    { type: 'magnet', weight: 14 },
    { type: 'shrink', weight: 10 },
    { type: 'freeze', weight: 12 }
  ];

  var POWERUP_META = {
    shield: { sprite: 'shield', label: 'D' },
    slow: { sprite: 'slow', label: 'S' },
    x2: { sprite: 'bolt', label: '2' },
    ghost: { sprite: 'ghost', label: 'G' },
    magnet: { sprite: 'magnet', label: 'M' },
    shrink: { sprite: 'shrink', label: '-' },
    freeze: { sprite: 'snow', label: 'Z' }
  };

  var POWERUP_SCORE = 25;

  function key(x, y) { return x + ',' + y; }
  function parseKey(value) { return value.split(',').map(Number); }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

  function translate(name, vars) {
    if (global.I18n && typeof global.I18n.t === 'function') return global.I18n.t(name, vars);
    return name;
  }

  /* ----------------------------------------------------------- RNG */

  function createRng(seed) {
    var state = (seed >>> 0) || 1;
    return {
      next: function () {
        state |= 0;
        state = (state + 0x6D2B79F5) | 0;
        var t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      },
      int: function (max) {
        return Math.floor(this.next() * max);
      },
      pick: function (array) {
        return array[this.int(array.length)];
      },
      get state() { return state >>> 0; },
      set state(value) { state = value >>> 0; }
    };
  }

  function hashString(text) {
    var hash = 2166136261;
    for (var i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function dayIndexFromKey(dateKey) {
    var parts = String(dateKey || '').split('-').map(Number);
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return 0;
    return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000);
  }

  function dirName(dir) {
    if (dir === DIR.up) return 'up';
    if (dir === DIR.down) return 'down';
    if (dir === DIR.left) return 'left';
    return 'right';
  }

  function pickPowerupType(rng) {
    var total = POWERUP_TYPES.reduce(function (sum, item) { return sum + item.weight; }, 0);
    var roll = rng.next() * total;
    for (var i = 0; i < POWERUP_TYPES.length; i++) {
      roll -= POWERUP_TYPES[i].weight;
      if (roll <= 0) return POWERUP_TYPES[i].type;
    }
    return POWERUP_TYPES[POWERUP_TYPES.length - 1].type;
  }

  /* --------------------------------------------------------- game */

  function SnakeGame(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.options = options || {};

    this.state = 'menu';
    this.mode = 'classic';
    this.speedLevel = 5;
    this.size = 0;
    this.cell = 0;
    this.dpr = 1;
    this.staticCanvas = null;
    this.staticDirty = true;

    this.score = 0;
    this.level = 1;
    this.phase = 0;
    this.mazeIndex = 0;
    this.shield = false;
    this.elapsed = 0;
    this.foodsEaten = 0;
    this.hitsThisPhase = 0;

    this.snake = [];
    this.dir = DIR.right;
    this.queue = [];
    this.growth = 0;
    this.food = null;
    this.bonus = null;
    this.powerup = null;
    this.hazards = [];
    this.hazardAcc = 0;

    this.walls = new Set();
    this.region = new Set();
    this.effects = { slow: 0, x2: 0, ghost: 0, magnet: 0, freeze: 0 };
    this.invuln = 0;
    this.shake = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.floaters = [];
    this.particles = [];

    this.stepAcc = 0;
    this.hudAcc = 0;
    this.effectAcc = 0;
    this.lastTs = 0;
    this.countdownMs = 0;

    this.seed = (Date.now() ^ Math.floor(Math.random() * 0xFFFFFFFF)) >>> 0;
    this.rng = createRng(this.seed);
    this.dailyKey = null;

    this.skin = 'classic';
    this.colorblind = false;
    this.reducedMotion = false;
    this.lang = 'es';

    this.lastConfig = { mode: 'classic', speedLevel: 5 };

    this.palette = {
      bg: '#9bbc0f',
      pixel: '#0f380f',
      soft: '#306230',
      dim: 'rgba(15,56,15,.16)',
      accent: '#6b2d0e',
      danger: '#631818'
    };
    this.refreshPalette();

    this.resetPreview();

    this.loop = this.loop.bind(this);
    this.raf = global.requestAnimationFrame(this.loop);
  }

  /* ---------------------------------------------------------- setup */

  SnakeGame.prototype.refreshPalette = function () {
    var styles = global.getComputedStyle(document.documentElement);
    var read = function (name, fallback) {
      var value = (styles.getPropertyValue(name) || '').trim();
      return value || fallback;
    };
    this.palette = {
      bg: read('--lcd-bg', '#9bbc0f'),
      pixel: read('--lcd-pixel', '#0f380f'),
      soft: read('--lcd-soft', '#306230'),
      dim: read('--lcd-dim', 'rgba(15,56,15,.16)'),
      accent: read('--lcd-accent', '#6b2d0e'),
      danger: read('--lcd-danger', '#631818')
    };
    this.staticDirty = true;
  };

  SnakeGame.prototype.setLanguage = function (lang) { this.lang = lang === 'en' ? 'en' : 'es'; };
  SnakeGame.prototype.setSkin = function (skin) { this.skin = skin || 'classic'; };
  SnakeGame.prototype.setColorblind = function (value) { this.colorblind = Boolean(value); };
  SnakeGame.prototype.setReducedMotion = function (value) { this.reducedMotion = Boolean(value); };

  SnakeGame.prototype.resize = function () {
    var wrap = this.canvas.parentElement;
    if (!wrap) return;
    var area = wrap.closest('.board-area') || wrap;
    var rect = area.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return;

    var side = Math.max(80, Math.floor(Math.min(rect.width, rect.height)));
    var dpr = Math.min(global.devicePixelRatio || 1, 2);

    wrap.style.width = side + 'px';
    wrap.style.height = side + 'px';

    this.canvas.width = Math.round(side * dpr);
    this.canvas.height = Math.round(side * dpr);
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.size = side;
    this.cell = side / COLS;
    this.dpr = dpr;
    this.staticDirty = true;

    this.render(global.performance.now());
  };

  /* ------------------------------------------------------ game flow */

  SnakeGame.prototype.start = function (config) {
    var incoming = config || {};
    this.mode = incoming.mode === 'campaign' ? 'campaign' : incoming.mode === 'daily' ? 'daily' : 'classic';
    this.speedLevel = clamp(Number(incoming.speedLevel) || 5, 1, 9);
    this.dailyKey = incoming.dailyKey || null;
    this.mazeIndex = incoming.mazeIndex != null ? Number(incoming.mazeIndex) : 0;

    if (this.mode === 'daily') {
      this.speedLevel = 6;
      if (!this.dailyKey) this.dailyKey = new Date().toISOString().slice(0, 10);
      var dayIndex = dayIndexFromKey(this.dailyKey);
      this.mazeIndex = incoming.mazeIndex != null ? Number(incoming.mazeIndex) : ((dayIndex % MAZES.length) + MAZES.length) % MAZES.length;
      this.seed = incoming.seed != null ? incoming.seed >>> 0 : hashString('snakestim-daily-' + this.dailyKey);
    } else {
      this.seed = incoming.seed != null ? incoming.seed >>> 0 : ((Date.now() ^ Math.floor(Math.random() * 0xFFFFFFFF)) >>> 0);
    }
    this.rng = createRng(this.seed);

    this.score = 0;
    this.level = 1;
    this.phase = 0;
    this.shield = false;
    this.elapsed = 0;
    this.foodsEaten = 0;
    this.hitsThisPhase = 0;

    this.snake = [];
    this.food = null;
    this.bonus = null;
    this.powerup = null;
    this.hazards = [];
    this.hazardAcc = 0;
    this.growth = 0;
    this.queue = [];
    this.effects = { slow: 0, x2: 0, ghost: 0, magnet: 0, freeze: 0 };
    this.invuln = 0;
    this.shake = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.floaters = [];
    this.particles = [];

    this.stepAcc = 0;
    this.hudAcc = 0;
    this.effectAcc = 0;

    this.walls.clear();
    if (this.mode === 'campaign') this.setMaze(0);
    else if (this.mode === 'daily') this.setMaze(this.mazeIndex);

    this.placeInitialSnake();
    this.computeRegion();
    this.spawnFood();
    if (this.mode === 'campaign') this.spawnHazards();

    this.countdownMs = incoming.countdown === false ? 0 : COUNTDOWN_START;
    this.state = incoming.countdown === false ? 'running' : 'countdown';

    this.lastConfig = {
      mode: this.mode,
      speedLevel: this.speedLevel,
      dailyKey: this.dailyKey,
      mazeIndex: this.mazeIndex,
      seed: this.seed
    };

    this.emitState();
    this.emitHud();
    this.emitEffects();
    this.emitEvent('start');
  };

  SnakeGame.prototype.restart = function () { this.start(this.lastConfig); };

  SnakeGame.prototype.pause = function () {
    if (this.state !== 'running') return;
    this.state = 'paused';
    this.emitState();
    this.emitEvent('pause');
  };

  SnakeGame.prototype.resume = function () {
    if (this.state !== 'paused') return;
    this.state = 'countdown';
    this.countdownMs = COUNTDOWN_RESUME;
    this.emitState();
    this.emitEvent('click');
  };

  SnakeGame.prototype.togglePause = function () {
    if (this.state === 'running') this.pause();
    else if (this.state === 'paused') this.resume();
  };

  SnakeGame.prototype.toMenu = function () {
    this.resetPreview();
    this.emitState();
    this.emitHud();
    this.emitEffects();
  };

  SnakeGame.prototype.gameOver = function () {
    this.combo = 0;
    this.comboTimer = 0;
    this.state = 'gameover';
    this.emitEvent('gameover');
    this.emitHud();
    this.emitEffects();
    this.emitState();
    if (this.options.onGameOver) {
      this.options.onGameOver({
        score: this.score,
        level: this.level,
        timeMs: Math.floor(this.elapsed),
        foods: this.foodsEaten,
        mode: this.mode,
        phase: this.phase,
        dailyKey: this.dailyKey,
        speedLevel: this.speedLevel
      });
    }
  };

  SnakeGame.prototype.resetPreview = function () {
    this.state = 'menu';
    this.mode = 'classic';
    this.walls.clear();
    this.snake = [];
    this.food = null;
    this.bonus = null;
    this.powerup = null;
    this.hazards = [];
    this.hazardAcc = 0;
    this.score = 0;
    this.level = 1;
    this.phase = 0;
    this.mazeIndex = 0;
    this.shield = false;
    this.elapsed = 0;
    this.foodsEaten = 0;
    this.hitsThisPhase = 0;
    this.growth = 0;
    this.queue = [];
    this.effects = { slow: 0, x2: 0, ghost: 0, magnet: 0, freeze: 0 };
    this.invuln = 0;
    this.shake = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.floaters = [];
    this.particles = [];
    this.countdownMs = 0;
    this.seed = (Date.now() ^ Math.floor(Math.random() * 0xFFFFFFFF)) >>> 0;
    this.rng = createRng(this.seed);
    this.placeInitialSnake();
    this.computeRegion();
    this.spawnFood();
  };

  /* ------------------------------------------------------- emitters */

  SnakeGame.prototype.emitHud = function () {
    if (!this.options.onHud) return;
    this.options.onHud({
      score: this.score,
      level: this.level,
      timeMs: Math.floor(this.elapsed),
      foods: this.foodsEaten,
      mode: this.mode,
      phase: this.phase,
      target: this.mode === 'campaign' ? this.thresholdFor(this.phase + 1) : null,
      combo: this.combo,
      comboMs: this.comboTimer
    });
  };

  SnakeGame.prototype.emitState = function () {
    if (this.options.onState) this.options.onState(this.state);
  };

  SnakeGame.prototype.emitEffects = function () {
    if (!this.options.onEffects) return;
    this.options.onEffects({
      slow: this.effects.slow,
      x2: this.effects.x2,
      ghost: this.effects.ghost,
      magnet: this.effects.magnet,
      freeze: this.effects.freeze,
      shield: this.shield,
      combo: this.combo,
      comboMs: this.comboTimer
    });
  };

  SnakeGame.prototype.emitEvent = function (name, data) {
    if (this.options.onEvent) this.options.onEvent(name, data || null);
  };

  SnakeGame.prototype.thresholdFor = function (phase) {
    if (phase < LEVEL_SCORES.length) return LEVEL_SCORES[phase];
    var last = LEVEL_SCORES[LEVEL_SCORES.length - 1];
    return last + (phase - (LEVEL_SCORES.length - 1)) * 400;
  };

  SnakeGame.prototype.stepInterval = function () {
    var ms = BASE_STEP - (this.speedLevel - 1) * SPEED_STEP - (this.level - 1) * 4;
    if (this.effects.slow > 0) ms *= 1.7;
    return clamp(Math.round(ms), MIN_STEP, 400);
  };

  SnakeGame.prototype.isWall = function (x, y) { return this.walls.has(key(x, y)); };
  SnakeGame.prototype.isWrapMode = function () { return this.mode === 'classic'; };

  /* ------------------------------------------------------ board setup */

  SnakeGame.prototype.setMaze = function (index) {
    this.walls.clear();
    this.mazeIndex = ((index % MAZES.length) + MAZES.length) % MAZES.length;
    var rects = MAZES[this.mazeIndex];
    for (var r = 0; r < rects.length; r++) {
      var rect = rects[r];
      for (var y = rect.y; y < rect.y + rect.h; y++) {
        for (var x = rect.x; x < rect.x + rect.w; x++) {
          if (x >= 0 && x < COLS && y >= 0 && y < ROWS) this.walls.add(key(x, y));
        }
      }
    }
    this.staticDirty = true;
  };

  SnakeGame.prototype.applyMaze = function (index) {
    this.setMaze(index);
    /* Si el nuevo mapa cae sobre la serpiente, se abre paso en los muros
       en lugar de recolocarla (evita reinicios y líneas completas). */
    var carved = false;
    this.snake.forEach(function (segment) {
      var k = key(segment.x, segment.y);
      if (this.walls.has(k)) { this.walls.delete(k); carved = true; }
    }, this);
    if (carved) this.staticDirty = true;
    this.computeRegion();

    this.bonus = null;
    this.powerup = null;

    if (this.food && (this.isWall(this.food.x, this.food.y) || !this.region.has(key(this.food.x, this.food.y)))) {
      this.food = null;
    }
    if (!this.food) this.spawnFood();
    this.spawnHazards();
  };

  SnakeGame.prototype.computeRegion = function () {
    this.region = new Set();
    if (!this.snake.length) return;

    var start = this.snake[0];
    var stack = [];
    var seen = new Set();
    var directions = [DIR.up, DIR.down, DIR.left, DIR.right];

    /* Durante el power-up fantasma la cabeza puede estar sobre un muro:
       no lo añadimos a la región para no generar comida en celdas inválidas. */
    if (!this.isWall(start.x, start.y)) {
      stack.push(start);
      seen.add(key(start.x, start.y));
    } else {
      directions.forEach(function (dir) {
        var nx = start.x + dir.x;
        var ny = start.y + dir.y;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return;
        if (this.isWall(nx, ny)) return;
        var k = key(nx, ny);
        if (!seen.has(k)) { seen.add(k); stack.push({ x: nx, y: ny }); }
      }, this);
    }

    while (stack.length) {
      var cell = stack.pop();
      this.region.add(key(cell.x, cell.y));
      for (var i = 0; i < directions.length; i++) {
        var nx = cell.x + directions[i].x;
        var ny = cell.y + directions[i].y;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
        var k = key(nx, ny);
        if (seen.has(k) || this.walls.has(k)) continue;
        seen.add(k);
        stack.push({ x: nx, y: ny });
      }
    }
  };

  SnakeGame.prototype.canHeadTowards = function (x, y, dir) {
    var nx = x + dir.x;
    var ny = y + dir.y;
    if (this.isWrapMode()) {
      nx = (nx + COLS) % COLS;
      ny = (ny + ROWS) % ROWS;
    } else if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
      return false;
    }
    return !this.isWall(nx, ny);
  };

  SnakeGame.prototype.findSpawnRun = function (len) {
    var self = this;
    var candidates = [];
    var centerX = (COLS - 1) / 2;
    var centerY = (ROWS - 1) / 2;

    function free(x, y) {
      if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
      if (self.isWall(x, y)) return false;
      var k = key(x, y);
      if (self.food && key(self.food.x, self.food.y) === k) return false;
      if (self.bonus && key(self.bonus.x, self.bonus.y) === k) return false;
      if (self.powerup && key(self.powerup.x, self.powerup.y) === k) return false;
      if (self.hazards.some(function (h) { return h.x === x && h.y === y; })) return false;
      return true;
    }

    function addRun(x, y, dir) {
      var midX = x + (dir.x ? (len - 1) / 2 : 0);
      var midY = y + (dir.y ? (len - 1) / 2 : 0);
      candidates.push({
        x: x,
        y: y,
        len: len,
        dir: dir,
        score: Math.abs(midX - centerX) + Math.abs(midY - centerY)
      });
    }

    var x, y, i, ok;
    for (y = 0; y < ROWS; y++) {
      for (x = 0; x <= COLS - len; x++) {
        ok = true;
        for (i = 0; i < len; i++) {
          if (!free(x + i, y)) { ok = false; break; }
        }
        if (!ok) continue;
        if (this.canHeadTowards(x + len - 1, y, DIR.right)) addRun(x, y, DIR.right);
        if (this.canHeadTowards(x, y, DIR.left)) addRun(x, y, DIR.left);
      }
    }

    for (x = 0; x < COLS; x++) {
      for (y = 0; y <= ROWS - len; y++) {
        ok = true;
        for (i = 0; i < len; i++) {
          if (!free(x, y + i)) { ok = false; break; }
        }
        if (!ok) continue;
        if (this.canHeadTowards(x, y + len - 1, DIR.down)) addRun(x, y, DIR.down);
        if (this.canHeadTowards(x, y, DIR.up)) addRun(x, y, DIR.up);
      }
    }

    candidates.sort(function (a, b) { return a.score - b.score; });
    return candidates[0] || null;
  };

  SnakeGame.prototype.buildSnakeFromRun = function (run) {
    var snake = [];
    for (var i = 0; i < run.len; i++) {
      if (run.dir === DIR.right) snake.push({ x: run.x + run.len - 1 - i, y: run.y });
      else if (run.dir === DIR.left) snake.push({ x: run.x + i, y: run.y });
      else if (run.dir === DIR.down) snake.push({ x: run.x, y: run.y + run.len - 1 - i });
      else snake.push({ x: run.x, y: run.y + i });
    }
    return snake;
  };

  SnakeGame.prototype.placeInitialSnake = function () {
    var run = this.findSpawnRun(4);
    if (!run) run = { x: 2, y: 2, len: 4, dir: DIR.right };
    this.snake = this.buildSnakeFromRun(run);
    this.dir = run.dir;
    this.queue = [];
  };

  SnakeGame.prototype.repositionSnake = function () {
    var wanted = Math.max(4, this.snake.length);
    var run = null;
    for (var len = wanted; len >= 4 && !run; len--) {
      run = this.findSpawnRun(len);
    }

    if (!run) {
      var savedFood = this.food;
      var savedBonus = this.bonus;
      var savedPowerup = this.powerup;
      var savedHazards = this.hazards;
      this.food = null;
      this.bonus = null;
      this.powerup = null;
      this.hazards = [];
      run = this.findSpawnRun(4);
      this.food = savedFood;
      this.bonus = savedBonus;
      this.powerup = savedPowerup;
      this.hazards = savedHazards;
    }
    if (!run) {
      for (var fx = 1; fx <= 4; fx++) this.walls.delete(key(fx, 1));
      run = { x: 1, y: 1, len: 4, dir: DIR.right };
    }

    this.snake = this.buildSnakeFromRun(run);
    this.dir = run.dir;
    this.queue = [];
    this.growth = 0;
    this.stepAcc = 0;
    this.computeRegion();

    var occupied = new Set(this.snake.map(function (segment) { return key(segment.x, segment.y); }));
    if (this.food && occupied.has(key(this.food.x, this.food.y))) {
      this.food = null;
      this.spawnFood();
    }
    if (this.bonus && occupied.has(key(this.bonus.x, this.bonus.y))) this.bonus = null;
    if (this.powerup && occupied.has(key(this.powerup.x, this.powerup.y))) this.powerup = null;
    this.hazards.forEach(function (hazard) {
      if (occupied.has(key(hazard.x, hazard.y))) {
        var cell = this.randomEmptyCell();
        if (cell) { hazard.x = cell.x; hazard.y = cell.y; }
      }
    }, this);
  };

  SnakeGame.prototype.randomEmptyCell = function () {
    var occupied = new Set();
    this.snake.forEach(function (segment) { occupied.add(key(segment.x, segment.y)); });
    if (this.food) occupied.add(key(this.food.x, this.food.y));
    if (this.bonus) occupied.add(key(this.bonus.x, this.bonus.y));
    if (this.powerup) occupied.add(key(this.powerup.x, this.powerup.y));
    this.hazards.forEach(function (hazard) { occupied.add(key(hazard.x, hazard.y)); });

    var candidates = [];
    this.region.forEach(function (k) {
      if (!occupied.has(k)) candidates.push(k);
    });

    if (!candidates.length) {
      for (var y = 0; y < ROWS; y++) {
        for (var x = 0; x < COLS; x++) {
          var k = key(x, y);
          if (!this.isWall(x, y) && !occupied.has(k)) candidates.push(k);
        }
      }
    }
    if (!candidates.length) return null;

    var chosen = candidates[this.rng.int(candidates.length)];
    var parts = parseKey(chosen);
    return { x: parts[0], y: parts[1] };
  };

  SnakeGame.prototype.spawnFood = function () {
    var cell = this.randomEmptyCell();
    if (cell) this.food = cell;
  };

  SnakeGame.prototype.spawnBonus = function () {
    if (this.bonus) return;
    var cell = this.randomEmptyCell();
    if (!cell) return;
    this.bonus = { x: cell.x, y: cell.y, ttl: BONUS_MS, max: BONUS_MS };
  };

  SnakeGame.prototype.spawnPowerup = function () {
    if (this.powerup) return;
    var cell = this.randomEmptyCell();
    if (!cell) return;
    this.powerup = { x: cell.x, y: cell.y, type: pickPowerupType(this.rng), ttl: POWERUP_MS, max: POWERUP_MS };
  };

  SnakeGame.prototype.spawnHazards = function () {
    this.hazards = [];
    this.hazardAcc = 0;
    if (this.mode !== 'campaign') return;
    var count = this.phase === 0 ? 0 : Math.min(1 + Math.floor(this.phase / 2), 3);
    for (var i = 0; i < count; i++) {
      var cell = this.randomEmptyCell();
      if (cell) this.hazards.push({ x: cell.x, y: cell.y });
    }
  };

  SnakeGame.prototype.moveHazards = function () {
    if (!this.hazards.length) return;
    var head = this.snake[0];
    var self = this;

    this.hazards.forEach(function (hazard) {
      var options = [];
      [DIR.up, DIR.down, DIR.left, DIR.right].forEach(function (dir) {
        var nx = hazard.x + dir.x;
        var ny = hazard.y + dir.y;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return;
        if (self.isWall(nx, ny)) return;
        if (self.snake.some(function (s) { return s.x === nx && s.y === ny; })) return;
        if (self.hazards.some(function (other) { return other !== hazard && other.x === nx && other.y === ny; })) return;
        if (self.food && self.food.x === nx && self.food.y === ny) return;
        if (self.bonus && self.bonus.x === nx && self.bonus.y === ny) return;
        if (self.powerup && self.powerup.x === nx && self.powerup.y === ny) return;
        options.push({ x: nx, y: ny });
      });

      if (!options.length) return;
      var choice = options[self.rng.int(options.length)];
      if (self.rng.next() < 0.3 && head) {
        options.sort(function (a, b) {
          return (Math.abs(a.x - head.x) + Math.abs(a.y - head.y)) -
            (Math.abs(b.x - head.x) + Math.abs(b.y - head.y));
        });
        choice = options[0];
      }
      hazard.x = choice.x;
      hazard.y = choice.y;
    });
  };

  /* ------------------------------------------------------------ input */

  SnakeGame.prototype.setDirection = function (name) {
    var next = DIR[name];
    if (!next) return;
    var last = this.queue.length ? this.queue[this.queue.length - 1] : this.dir;
    if (next.x === -last.x && next.y === -last.y) return;
    if (next.x === last.x && next.y === last.y) return;
    if (this.queue.length >= 2) return;
    this.queue.push(next);
  };

  /* ------------------------------------------------------------- loop */

  SnakeGame.prototype.loop = function (ts) {
    this.raf = global.requestAnimationFrame(this.loop);

    if (!this.lastTs) this.lastTs = ts;
    var dt = ts - this.lastTs;
    this.lastTs = ts;
    dt = Math.min(dt, 120);

    if (this.state === 'countdown') {
      this.countdownMs -= dt;
      if (this.countdownMs <= 0) {
        this.countdownMs = 0;
        this.state = 'running';
        this.emitState();
      }
    } else if (this.state === 'running') {
      this.elapsed += dt;
      this.updateTimers(dt);
      this.stepAcc += dt;

      var guard = 0;
      while (this.stepAcc >= this.stepInterval() && this.state === 'running' && guard < 6) {
        this.stepAcc -= this.stepInterval();
        this.step();
        guard++;
      }

      this.hudAcc += dt;
      if (this.hudAcc >= 250) {
        this.hudAcc = 0;
        this.emitHud();
      }
    }

    this.render(ts);
  };

  SnakeGame.prototype.updateTimers = function (dt) {
    var frozen = this.effects.freeze > 0;
    var hadGhost = this.effects.ghost > 0;

    if (this.invuln > 0) this.invuln = Math.max(0, this.invuln - dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 0.03);

    if (this.bonus && !frozen) {
      this.bonus.ttl -= dt;
      if (this.bonus.ttl <= 0) this.bonus = null;
    }
    if (this.powerup && !frozen) {
      this.powerup.ttl -= dt;
      if (this.powerup.ttl <= 0) this.powerup = null;
    }

    if (!frozen) {
      this.hazardAcc += dt;
      while (this.hazardAcc >= 700) {
        this.hazardAcc -= 700;
        this.moveHazards();
      }
    }

    if (this.effects.slow > 0) this.effects.slow = Math.max(0, this.effects.slow - dt);
    if (this.effects.x2 > 0) this.effects.x2 = Math.max(0, this.effects.x2 - dt);
    if (this.effects.ghost > 0) this.effects.ghost = Math.max(0, this.effects.ghost - dt);
    if (this.effects.magnet > 0) this.effects.magnet = Math.max(0, this.effects.magnet - dt);
    if (this.effects.freeze > 0) this.effects.freeze = Math.max(0, this.effects.freeze - dt);

    if (hadGhost && this.effects.ghost === 0) {
      var head = this.snake[0];
      if (head && this.isWall(head.x, head.y)) {
        this.walls.delete(key(head.x, head.y));
        this.staticDirty = true;
      }
      this.computeRegion();
      if (this.food && !this.region.has(key(this.food.x, this.food.y))) {
        this.food = null;
        this.spawnFood();
      }
      if (this.bonus && !this.region.has(key(this.bonus.x, this.bonus.y))) this.bonus = null;
      if (this.powerup && !this.region.has(key(this.powerup.x, this.powerup.y))) this.powerup = null;
      this.hazards = this.hazards.filter(function (hazard) {
        return this.region.has(key(hazard.x, hazard.y));
      }, this);
    }

    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) this.combo = 0;
    }

    this.floaters = this.floaters.filter(function (floater) {
      floater.life -= dt;
      return floater.life > 0;
    });

    if (!this.reducedMotion) {
      this.particles = this.particles.filter(function (particle) {
        particle.life -= dt;
        particle.x += particle.vx * dt / 1000;
        particle.y += particle.vy * dt / 1000;
        return particle.life > 0;
      });
    } else {
      this.particles = [];
    }

    this.effectAcc += dt;
    if (this.effectAcc >= 250) {
      this.effectAcc = 0;
      this.emitEffects();
    }
  };

  SnakeGame.prototype.hasBodyOverlap = function () {
    var seen = new Set();
    for (var i = 0; i < this.snake.length; i++) {
      var k = key(this.snake[i].x, this.snake[i].y);
      if (seen.has(k)) return true;
      seen.add(k);
    }
    return false;
  };

  SnakeGame.prototype.step = function () {
    if (this.queue.length) {
      var nextDir = this.queue.shift();
      if (!(nextDir.x === -this.dir.x && nextDir.y === -this.dir.y)) this.dir = nextDir;
    }

    var head = this.snake[0];
    if (!head) return;

    var nx = head.x + this.dir.x;
    var ny = head.y + this.dir.y;
    var ghost = this.effects.ghost > 0;

    if (this.isWrapMode()) {
      nx = (nx + COLS) % COLS;
      ny = (ny + ROWS) % ROWS;
    } else if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
      this.handleCollision(head);
      return;
    }

    if (!ghost && this.isWall(nx, ny)) {
      this.handleCollision(head);
      return;
    }

    var willGrow = this.growth > 0;
    var tailIndex = this.snake.length - 1;
    var hitSelf = this.snake.some(function (segment, index) {
      if (!willGrow && index === tailIndex) return false;
      return segment.x === nx && segment.y === ny;
    });

    if (hitSelf && !ghost) {
      this.handleCollision(head);
      return;
    }

    this.snake.unshift({ x: nx, y: ny });
    if (willGrow) this.growth -= 1;
    else this.snake.pop();

    var newHead = this.snake[0];
    if (this.hazards.some(function (h) { return h.x === newHead.x && h.y === newHead.y; })) {
      this.handleCollision(newHead);
      return;
    }

    if (this.food && nx === this.food.x && ny === this.food.y) this.eatFood();
    else if (this.bonus && nx === this.bonus.x && ny === this.bonus.y) this.eatBonus();
    else if (this.powerup && nx === this.powerup.x && ny === this.powerup.y) this.eatPowerup();
    else if (this.effects.magnet > 0) this.magnetCollect();
  };

  SnakeGame.prototype.magnetCollect = function () {
    var head = this.snake[0];
    if (!head) return;
    var target = null;

    if (this.food && Math.max(Math.abs(this.food.x - head.x), Math.abs(this.food.y - head.y)) <= 2) {
      target = 'food';
    } else if (this.bonus && Math.max(Math.abs(this.bonus.x - head.x), Math.abs(this.bonus.y - head.y)) <= 2) {
      target = 'bonus';
    } else if (this.powerup && Math.max(Math.abs(this.powerup.x - head.x), Math.abs(this.powerup.y - head.y)) <= 2) {
      target = 'powerup';
    }

    if (target === 'food') this.eatFood();
    else if (target === 'bonus') this.eatBonus();
    else if (target === 'powerup') this.eatPowerup();
  };

  SnakeGame.prototype.handleCollision = function (head) {
    if (this.invuln > 0) return;

    if (this.shield) {
      this.shield = false;
      this.invuln = INVULN_MS;
      /* Breve fase fantasma para poder salir del muro o de la propia cola. */
      this.effects.ghost = Math.max(this.effects.ghost, 800);
      this.combo = 0;
      this.comboTimer = 0;
      if (!this.reducedMotion) this.shake = 12;
      this.addFloating(translate('shieldShort'), head.x, head.y, 'pixel', 1100);
      this.burst(head.x, head.y, 'accent');
      this.emitEvent('shieldHit');
      this.emitHud();
      this.emitEffects();
      return;
    }

    if (this.mode === 'campaign') this.hitsThisPhase += 1;
    this.addFloating('-1 ♥', head.x, head.y, 'danger', 900);
    this.burst(head.x, head.y, 'danger');
    this.emitEvent('hurt');
    this.gameOver();
  };

  /* ----------------------------------------------------------- scoring */

  SnakeGame.prototype.scoreMultiplier = function (useCombo) {
    var multiplier = this.effects.x2 > 0 ? 2 : 1;
    if (useCombo) multiplier *= clamp(this.combo, 1, 5);
    return multiplier;
  };

  SnakeGame.prototype.addScore = function (points, x, y, useCombo) {
    var multiplier = this.scoreMultiplier(useCombo !== false);
    var gain = Math.round(points * multiplier);
    this.score += gain;
    this.addFloating('+' + gain, x, y, 'accent', 850);
  };

  SnakeGame.prototype.eatFood = function () {
    var head = this.snake[0];
    if (!head) return;
    this.food = null;
    this.growth += 1;
    this.foodsEaten += 1;

    this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
    this.comboTimer = COMBO_MS;
    this.addScore(10, head.x, head.y, true);
    this.burst(head.x, head.y, 'pixel');
    this.emitEvent('eat');
    if (this.combo >= 3 && this.combo % 2 === 1) this.emitEvent('combo', { combo: this.combo });

    this.checkLevel();
    this.spawnFood();

    if (this.foodsEaten % 5 === 0) this.spawnBonus();
    if (!this.powerup && this.rng.next() < 0.18) this.spawnPowerup();
    this.emitHud();
    this.emitEffects();
  };

  SnakeGame.prototype.eatBonus = function () {
    var bonus = this.bonus;
    if (!bonus) return;
    this.bonus = null;
    var value = Math.max(10, Math.round(50 * (bonus.ttl / bonus.max)));
    this.addScore(value, bonus.x, bonus.y, false);
    this.burst(bonus.x, bonus.y, 'accent');
    this.emitEvent('bonus', { value: value });
    this.emitHud();
  };

  SnakeGame.prototype.eatPowerup = function () {
    var powerup = this.powerup;
    if (!powerup) return;
    this.powerup = null;

    if (powerup.type === 'shield') {
      this.shield = true;
      this.addFloating(translate('shieldShort'), powerup.x, powerup.y, 'pixel', 1100);
      this.emitEvent('shield');
    } else if (powerup.type === 'slow') {
      this.effects.slow = SLOW_MS;
      this.addFloating(translate('slowShort'), powerup.x, powerup.y, 'pixel', 1100);
      this.emitEvent('powerup', { type: 'slow' });
    } else if (powerup.type === 'x2') {
      this.effects.x2 = X2_MS;
      this.addFloating(translate('x2Short'), powerup.x, powerup.y, 'accent', 1100);
      this.emitEvent('powerup', { type: 'x2' });
    } else if (powerup.type === 'ghost') {
      this.effects.ghost = GHOST_MS;
      this.addFloating(translate('ghostShort'), powerup.x, powerup.y, 'pixel', 1100);
      this.emitEvent('ghost');
    } else if (powerup.type === 'magnet') {
      this.effects.magnet = MAGNET_MS;
      this.addFloating(translate('magnetShort'), powerup.x, powerup.y, 'accent', 1100);
      this.emitEvent('magnet');
    } else if (powerup.type === 'shrink') {
      var removed = 0;
      while (this.snake.length > 4 && removed < 3) {
        this.snake.pop();
        removed += 1;
      }
      this.addScore(POWERUP_SCORE, powerup.x, powerup.y, false);
      this.addFloating(translate('shrinkShort'), powerup.x, powerup.y, 'danger', 1100);
      this.emitEvent('shrink');
    } else if (powerup.type === 'freeze') {
      this.effects.freeze = FREEZE_MS;
      this.addFloating(translate('freezeShort'), powerup.x, powerup.y, 'pixel', 1100);
      this.emitEvent('freeze');
    }

    this.burst(powerup.x, powerup.y, 'accent');
    this.emitHud();
    this.emitEffects();
  };

  SnakeGame.prototype.checkLevel = function () {
    var leveled = false;

    if (this.mode === 'campaign') {
      while (this.score >= this.thresholdFor(this.phase + 1)) {
        this.phase += 1;
        leveled = true;
      }
      if (leveled) {
        this.level = this.phase + 1;
        this.applyMaze(this.phase);
        if (this.hitsThisPhase === 0) {
          this.score += 50;
          this.addBanner(translate('perfectBonus'));
        }
        this.hitsThisPhase = 0;
        this.addBanner(translate('canvasStage', { n: this.level }));
        this.emitEvent('level', { level: this.level, phase: this.phase });
        this.emitHud();
      }
    } else if (this.foodsEaten % 5 === 0) {
      this.level += 1;
      this.addBanner(translate('canvasLevel', { n: this.level }));
      this.emitEvent('level', { level: this.level, phase: this.phase });
      this.emitHud();
    }
  };

  /* ----------------------------------------------------------- effects */

  SnakeGame.prototype.addFloating = function (text, x, y, kind, life) {
    var duration = life || 900;
    this.floaters.push({ text: text, x: x, y: y, kind: kind, life: duration, max: duration, big: false });
  };

  SnakeGame.prototype.addBanner = function (text) {
    this.floaters.push({
      text: text,
      x: COLS / 2 - 0.5,
      y: ROWS / 2 - 0.5,
      kind: 'pixel',
      life: 1500,
      max: 1500,
      big: true
    });
  };

  SnakeGame.prototype.burst = function (x, y, kind) {
    if (this.reducedMotion) return;
    for (var i = 0; i < 7; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 1.2 + Math.random() * 2.4;
      this.particles.push({
        x: x + 0.5,
        y: y + 0.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 300 + Math.random() * 260,
        max: 560,
        kind: kind
      });
    }
  };

  /* --------------------------------------------------------- snapshot */

  SnakeGame.prototype.serialize = function () {
    return {
      v: 1,
      mode: this.mode,
      speedLevel: this.speedLevel,
      seed: this.seed,
      rng: this.rng.state,
      dailyKey: this.dailyKey,
      mazeIndex: this.mazeIndex,
      score: this.score,
      level: this.level,
      phase: this.phase,
      shield: this.shield,
      elapsed: Math.floor(this.elapsed),
      foodsEaten: this.foodsEaten,
      hitsThisPhase: this.hitsThisPhase,
      snake: this.snake.map(function (s) { return { x: s.x, y: s.y }; }),
      dir: dirName(this.dir),
      queue: this.queue.map(dirName),
      growth: this.growth,
      food: this.food,
      bonus: this.bonus,
      powerup: this.powerup,
      hazards: this.hazards.map(function (h) { return { x: h.x, y: h.y }; }),
      effects: { slow: this.effects.slow, x2: this.effects.x2, ghost: this.effects.ghost, magnet: this.effects.magnet, freeze: this.effects.freeze },
      invuln: this.invuln,
      combo: this.combo,
      comboTimer: this.comboTimer,
      savedAt: Date.now()
    };
  };

  SnakeGame.prototype.load = function (data) {
    if (!data || data.v !== 1 || !Array.isArray(data.snake) || !data.snake.length) return false;
    try {
      this.mode = data.mode === 'campaign' ? 'campaign' : data.mode === 'daily' ? 'daily' : 'classic';
      this.speedLevel = clamp(Number(data.speedLevel) || 5, 1, 9);
      this.seed = (data.seed >>> 0) || 1;
      this.rng = createRng(this.seed);
      this.rng.state = data.rng >>> 0;
      this.dailyKey = data.dailyKey || null;
      this.mazeIndex = Number(data.mazeIndex) || 0;

      this.score = Number(data.score) || 0;
      this.level = Math.max(1, Number(data.level) || 1);
      this.phase = Math.max(0, Number(data.phase) || 0);
      this.shield = Boolean(data.shield);
      this.elapsed = Number(data.elapsed) || 0;
      this.foodsEaten = Number(data.foodsEaten) || 0;
      this.hitsThisPhase = Number(data.hitsThisPhase) || 0;
      this.growth = Number(data.growth) || 0;
      this.food = data.food || null;
      this.bonus = data.bonus || null;
      this.powerup = data.powerup || null;
      this.hazards = Array.isArray(data.hazards) ? data.hazards.map(function (h) { return { x: h.x, y: h.y }; }) : [];
      this.effects = {
        slow: Number(data.effects && data.effects.slow) || 0,
        x2: Number(data.effects && data.effects.x2) || 0,
        ghost: Number(data.effects && data.effects.ghost) || 0,
        magnet: Number(data.effects && data.effects.magnet) || 0,
        freeze: Number(data.effects && data.effects.freeze) || 0
      };
      this.invuln = Number(data.invuln) || 0;
      this.combo = Number(data.combo) || 0;
      this.comboTimer = Number(data.comboTimer) || 0;

      this.snake = data.snake.map(function (s) { return { x: Number(s.x), y: Number(s.y) }; });
      this.dir = DIR[data.dir] || DIR.right;
      this.queue = Array.isArray(data.queue) ? data.queue.map(function (name) { return DIR[name]; }).filter(Boolean) : [];

      this.walls.clear();
      if (this.mode === 'campaign' || this.mode === 'daily') this.setMaze(this.mazeIndex);

      var invalid = this.snake.some(function (s) {
        return s.x < 0 || s.x >= COLS || s.y < 0 || s.y >= ROWS || this.isWall(s.x, s.y);
      }, this);
      if (invalid || this.hasBodyOverlap()) this.repositionSnake();
      else this.computeRegion();

      if (!this.food || this.isWall(this.food.x, this.food.y) || !this.region.has(key(this.food.x, this.food.y))) this.spawnFood();
      if (this.bonus && (this.isWall(this.bonus.x, this.bonus.y) || !this.region.has(key(this.bonus.x, this.bonus.y)))) this.bonus = null;
      if (this.powerup && (this.isWall(this.powerup.x, this.powerup.y) || !this.region.has(key(this.powerup.x, this.powerup.y)))) this.powerup = null;
      this.hazards = this.hazards.filter(function (hazard) {
        return this.region.has(key(hazard.x, hazard.y));
      }, this);

      this.lastConfig = { mode: this.mode, speedLevel: this.speedLevel, dailyKey: this.dailyKey, mazeIndex: this.mazeIndex, seed: this.seed };
      this.countdownMs = COUNTDOWN_RESUME;
      this.state = 'countdown';
      this.emitState();
      this.emitHud();
      this.emitEffects();
      return true;
    } catch (error) {
      return false;
    }
  };

  /* ------------------------------------------------------------- render */

  SnakeGame.prototype.buildStatic = function () {
    if (!this.size || !this.canvas || !this.canvas.ownerDocument) return;
    var doc = this.canvas.ownerDocument;
    if (!this.staticCanvas) this.staticCanvas = doc.createElement('canvas');
    this.staticCanvas.width = this.canvas.width;
    this.staticCanvas.height = this.canvas.height;
    var ctx = this.staticCanvas.getContext('2d');
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = this.palette.bg;
    ctx.fillRect(0, 0, this.size, this.size);
    this.drawGrid(ctx);
    this.drawWalls(ctx);
    this.staticDirty = false;
  };

  SnakeGame.prototype.render = function (ts) {
    if (!this.size || !this.cell) return;
    var ctx = this.ctx;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.size, this.size);
    ctx.fillStyle = this.palette.bg;
    ctx.fillRect(0, 0, this.size, this.size);

    ctx.save();
    if (this.shake > 0 && !this.reducedMotion) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    if (this.staticDirty) this.buildStatic();
    if (this.staticCanvas) ctx.drawImage(this.staticCanvas, 0, 0, this.size, this.size);
    else { this.drawGrid(ctx); this.drawWalls(ctx); }

    this.drawItems(ts);
    this.drawHazards(ts);
    this.drawSnake(ts);
    this.drawWrapMarkers(ts);
    this.drawParticles();
    this.drawFloaters();
    this.drawCountdown();

    ctx.restore();
  };

  SnakeGame.prototype.drawGrid = function (ctx) {
    var dot = Math.max(1, Math.round(this.cell * 0.06));
    ctx.save();
    ctx.fillStyle = this.palette.dim;
    for (var y = 1; y < ROWS; y++) {
      for (var x = 1; x < COLS; x++) {
        ctx.fillRect(x * this.cell, y * this.cell, dot, dot);
      }
    }
    ctx.restore();
  };

  SnakeGame.prototype.drawWalls = function (ctx) {
    var cell = this.cell;
    ctx.save();
    this.walls.forEach(function (k) {
      var parts = parseKey(k);
      var x = parts[0] * cell;
      var y = parts[1] * cell;
      ctx.fillStyle = this.palette.pixel;
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      ctx.fillStyle = this.palette.soft;
      ctx.fillRect(x + 3, y + 3, Math.max(1, cell - 6), Math.max(1, cell - 6));
    }, this);
    ctx.restore();
  };

  SnakeGame.prototype.drawSprite = function (matrix, cellX, cellY, color, alpha) {
    var ctx = this.ctx;
    var rows = matrix.length;
    var cols = matrix[0].length;
    var size = this.cell * 0.82;
    var px = size / Math.max(rows, cols);
    var originX = cellX * this.cell + (this.cell - px * cols) / 2;
    var originY = cellY * this.cell + (this.cell - px * rows) / 2;

    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.fillStyle = color;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        if (matrix[r][c] === '1') {
          ctx.fillRect(originX + c * px, originY + r * px, px + 0.35, px + 0.35);
        }
      }
    }
    ctx.restore();
  };

  SnakeGame.prototype.drawItemLabel = function (label, cellX, cellY) {
    if (!this.colorblind || this.cell < 12) return;
    var ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = this.palette.bg;
    ctx.font = '700 ' + Math.max(8, this.cell * 0.42) + 'px ' + MONO;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, (cellX + 0.5) * this.cell, (cellY + 0.52) * this.cell);
    ctx.restore();
  };

  SnakeGame.prototype.drawTimerRing = function (item, color) {
    var ctx = this.ctx;
    var progress = clamp(item.ttl / item.max, 0, 1);
    var cx = (item.x + 0.5) * this.cell;
    var cy = (item.y + 0.5) * this.cell;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, this.cell * 0.09);
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(cx, cy, this.cell * 0.45, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  SnakeGame.prototype.drawItems = function (ts) {
    if (this.food) {
      this.drawSprite(SPRITES.food, this.food.x, this.food.y, this.palette.accent, 1);
      this.drawItemLabel('F', this.food.x, this.food.y);
    }

    if (this.bonus) {
      var bonusBlink = !this.reducedMotion && this.bonus.ttl < 2500 && Math.floor(ts / 140) % 2 === 0;
      if (!bonusBlink) {
        this.drawTimerRing(this.bonus, this.palette.accent);
        this.drawSprite(SPRITES.star, this.bonus.x, this.bonus.y, this.palette.accent, 1);
        this.drawItemLabel('B', this.bonus.x, this.bonus.y);
      }
    }

    if (this.powerup) {
      var powerBlink = !this.reducedMotion && this.powerup.ttl < 2500 && Math.floor(ts / 140) % 2 === 0;
      if (!powerBlink) {
        var meta = POWERUP_META[this.powerup.type] || POWERUP_META.shield;
        var color = this.powerup.type === 'shield' ? this.palette.danger
          : this.powerup.type === 'freeze' || this.powerup.type === 'ghost' || this.powerup.type === 'slow' ? this.palette.pixel
            : this.palette.accent;
        this.drawTimerRing(this.powerup, this.palette.soft);
        this.drawSprite(SPRITES[meta.sprite], this.powerup.x, this.powerup.y, color, 1);
        this.drawItemLabel(meta.label, this.powerup.x, this.powerup.y);
      }
    }
  };

  SnakeGame.prototype.drawHazards = function (ts) {
    if (!this.hazards.length) return;
    var pulse = this.reducedMotion ? 1 : 0.85 + Math.sin(ts / 180) * 0.15;
    this.hazards.forEach(function (hazard) {
      this.drawSprite(SPRITES.fly, hazard.x, hazard.y, this.palette.danger, pulse);
      this.drawItemLabel('!', hazard.x, hazard.y);
    }, this);
  };

  SnakeGame.prototype.drawSnake = function (ts) {
    var ctx = this.ctx;
    var cell = this.cell;
    var blink = this.invuln > 0 && !this.reducedMotion && Math.floor(ts / 110) % 2 === 0;
    var alpha = blink ? 0.28 : this.effects.ghost > 0 ? 0.68 : 1;
    var total = Math.max(1, this.snake.length - 1);

    this.snake.forEach(function (segment, index) {
      var isHead = index === 0;
      var pad = isHead ? Math.max(0.5, cell * 0.04) : Math.max(1, cell * 0.08);
      var x = segment.x * cell + pad;
      var y = segment.y * cell + pad;
      var size = cell - pad * 2;
      var fade = isHead ? 1 : 1 - 0.42 * (index / total);

      ctx.globalAlpha = alpha * (isHead ? 1 : Math.max(0.45, fade));
      ctx.fillStyle = this.palette.pixel;

      if (!isHead && this.skin === 'outline') {
        ctx.lineWidth = Math.max(1, cell * 0.12);
        ctx.strokeStyle = this.palette.pixel;
        ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
      } else if (isHead) {
        ctx.save();
        ctx.shadowColor = this.palette.pixel;
        ctx.shadowBlur = Math.max(3, cell * 0.7);
        ctx.fillRect(x, y, size, size);
        ctx.restore();
      } else {
        ctx.fillRect(x, y, size, size);
        if (this.skin === 'stripe') {
          ctx.fillStyle = this.palette.bg;
          ctx.fillRect(x, y + size * 0.38, size, Math.max(1, size * 0.24));
        } else if (this.skin === 'dots') {
          ctx.fillStyle = this.palette.bg;
          var dot = Math.max(1, size * 0.24);
          ctx.fillRect(x + size / 2 - dot / 2, y + size / 2 - dot / 2, dot, dot);
        }
      }

      if (isHead) {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = this.palette.bg;
        ctx.lineWidth = Math.max(1, cell * 0.07);
        ctx.strokeRect(x + cell * 0.01, y + cell * 0.01, size - cell * 0.02, size - cell * 0.02);

        ctx.fillStyle = this.palette.bg;
        var eye = Math.max(1.4, cell * 0.13);
        var ex1, ey1, ex2, ey2;
        if (this.dir.x === 1) {
          ex1 = x + size * 0.62; ey1 = y + size * 0.2;
          ex2 = x + size * 0.62; ey2 = y + size * 0.64;
        } else if (this.dir.x === -1) {
          ex1 = x + size * 0.24; ey1 = y + size * 0.2;
          ex2 = x + size * 0.24; ey2 = y + size * 0.64;
        } else if (this.dir.y === 1) {
          ex1 = x + size * 0.2; ey1 = y + size * 0.62;
          ex2 = x + size * 0.64; ey2 = y + size * 0.62;
        } else {
          ex1 = x + size * 0.2; ey1 = y + size * 0.24;
          ex2 = x + size * 0.64; ey2 = y + size * 0.24;
        }
        ctx.fillRect(ex1, ey1, eye, eye);
        ctx.fillRect(ex2, ey2, eye, eye);

        if (this.shield) {
          ctx.save();
          ctx.globalAlpha = this.reducedMotion ? 0.7 : 0.55 + Math.sin(ts / 180) * 0.2;
          ctx.strokeStyle = this.palette.accent;
          ctx.lineWidth = Math.max(1.5, cell * 0.11);
          ctx.beginPath();
          ctx.arc(x + size / 2, y + size / 2, cell * 0.62, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }, this);

    ctx.globalAlpha = 1;
  };

  SnakeGame.prototype.drawWrapMarkers = function (ts) {
    if (!this.isWrapMode() || this.snake.length < 2) return;
    var ctx = this.ctx;
    var cell = this.cell;
    var seen = new Set();
    var pulse = this.reducedMotion ? 0.7 : 0.5 + Math.sin(ts / 220) * 0.18;
    var self = this;

    function marker(edge, line) {
      var k = edge + ':' + line;
      if (seen.has(k)) return;
      seen.add(k);

      var cx, cy, dir;
      if (edge === 'left') { cx = cell * 0.5; cy = (line + 0.5) * cell; dir = { x: -1, y: 0 }; }
      else if (edge === 'right') { cx = (COLS - 0.5) * cell; cy = (line + 0.5) * cell; dir = { x: 1, y: 0 }; }
      else if (edge === 'top') { cx = (line + 0.5) * cell; cy = cell * 0.5; dir = { x: 0, y: -1 }; }
      else { cx = (line + 0.5) * cell; cy = (ROWS - 0.5) * cell; dir = { x: 0, y: 1 }; }

      var s = Math.max(2, cell * 0.2);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = self.palette.accent;
      ctx.beginPath();
      if (dir.x === -1) { ctx.moveTo(cx - s, cy); ctx.lineTo(cx + s * 0.5, cy - s); ctx.lineTo(cx + s * 0.5, cy + s); }
      else if (dir.x === 1) { ctx.moveTo(cx + s, cy); ctx.lineTo(cx - s * 0.5, cy - s); ctx.lineTo(cx - s * 0.5, cy + s); }
      else if (dir.y === -1) { ctx.moveTo(cx, cy - s); ctx.lineTo(cx - s, cy + s * 0.5); ctx.lineTo(cx + s, cy + s * 0.5); }
      else { ctx.moveTo(cx, cy + s); ctx.lineTo(cx - s, cy - s * 0.5); ctx.lineTo(cx + s, cy - s * 0.5); }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (var i = 0; i < this.snake.length - 1; i++) {
      var a = this.snake[i];
      var b = this.snake[i + 1];
      if (Math.abs(a.x - b.x) > 1) { marker('left', a.y); marker('right', a.y); }
      if (Math.abs(a.y - b.y) > 1) { marker('top', a.x); marker('bottom', a.x); }
    }
  };

  SnakeGame.prototype.drawParticles = function () {
    var ctx = this.ctx;
    var size = Math.max(1, this.cell * 0.15);
    this.particles.forEach(function (particle) {
      ctx.save();
      ctx.globalAlpha = clamp(particle.life / particle.max, 0, 1);
      ctx.fillStyle = particle.kind === 'danger' ? this.palette.danger : this.palette.accent;
      ctx.fillRect(particle.x * this.cell - size / 2, particle.y * this.cell - size / 2, size, size);
      ctx.restore();
    }, this);
  };

  SnakeGame.prototype.drawFloaters = function () {
    var ctx = this.ctx;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    this.floaters.forEach(function (floater) {
      var progress = 1 - floater.life / floater.max;
      var alpha = Math.min(1, (1 - progress) * 1.6);
      var x = (floater.x + 0.5) * this.cell;
      var y = (floater.y + 0.5) * this.cell - progress * this.cell * (floater.big ? 1.1 : 2);
      var color = floater.kind === 'danger' ? this.palette.danger : floater.kind === 'accent' ? this.palette.accent : this.palette.pixel;

      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = color;
      ctx.font = '700 ' + (floater.big ? Math.max(14, this.cell * 1.2) : Math.max(10, this.cell * 0.78)) + 'px ' + MONO;
      ctx.fillText(floater.text, x, y);
    }, this);

    ctx.globalAlpha = 1;
    ctx.restore();
  };

  SnakeGame.prototype.drawCountdown = function () {
    if (this.state !== 'countdown') return;
    var ctx = this.ctx;
    var number = Math.max(1, Math.ceil(this.countdownMs / 700));
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = this.palette.bg;
    ctx.fillRect(0, 0, this.size, this.size);
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = this.palette.pixel;
    ctx.font = '700 ' + Math.max(28, this.cell * 4) + 'px ' + MONO;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(number), this.size / 2, this.size / 2);
    ctx.restore();
  };

  SnakeGame.prototype.destroy = function () {
    if (this.raf) global.cancelAnimationFrame(this.raf);
  };

  SnakeGame.createRng = createRng;
  SnakeGame.hashString = hashString;
  SnakeGame.dayIndexFromKey = dayIndexFromKey;
  SnakeGame.MAZE_COUNT = MAZES.length;

  global.SnakeGame = SnakeGame;
  global.SnakeStimBoard = { COLS: COLS, ROWS: ROWS, hashString: hashString, createRng: createRng };
})(window);
