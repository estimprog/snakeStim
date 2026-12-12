/* SnakeStim · tests del motor (sin dependencias)
 * Ejecutar: node --test tests/game.test.js
 */
'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var fs = require('node:fs');
var path = require('node:path');
var vm = require('node:vm');

var GAME_SOURCE = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');

function createHarness() {
  var fakeCtx = {};
  var fakeCanvas = { getContext: function () { return fakeCtx; }, parentElement: null, ownerDocument: null };
  var fakeDocument = { documentElement: {} };

  var fakeWindow = {
    requestAnimationFrame: function () { return 1; },
    cancelAnimationFrame: function () {},
    devicePixelRatio: 1,
    getComputedStyle: function () { return { getPropertyValue: function () { return ''; } }; },
    performance: { now: function () { return 0; } },
    I18n: { t: function (key) { return key; } },
    document: fakeDocument
  };

  var sandbox = {
    window: fakeWindow,
    document: fakeDocument,
    console: console,
    performance: fakeWindow.performance
  };

  vm.createContext(sandbox);
  vm.runInContext(GAME_SOURCE, sandbox, { filename: 'game.js' });

  return { SnakeGame: sandbox.window.SnakeGame, canvas: fakeCanvas };
}

function makeGame() {
  var harness = createHarness();
  var events = [];
  var game = new harness.SnakeGame(harness.canvas, {
    onEvent: function (name) { events.push(name); }
  });
  return { game: game, events: events, SnakeGame: harness.SnakeGame };
}

test('RNG es determinista con la misma semilla', function () {
  var h = createHarness();
  var a = h.SnakeGame.createRng(12345);
  var b = h.SnakeGame.createRng(12345);
  for (var i = 0; i < 20; i++) {
    assert.equal(a.int(1000), b.int(1000));
  }
});

test('el reto diario es reproducible con la misma fecha', function () {
  var first = makeGame();
  var second = makeGame();
  var config = { mode: 'daily', dailyKey: '2026-12-11', mazeIndex: 2, countdown: false };

  first.game.start(config);
  second.game.start(config);

  assert.equal(first.game.food.x, second.game.food.x);
  assert.equal(first.game.food.y, second.game.food.y);
  assert.equal(first.game.snake.length, second.game.snake.length);
  first.game.snake.forEach(function (segment, index) {
    assert.equal(segment.x, second.game.snake[index].x);
    assert.equal(segment.y, second.game.snake[index].y);
  });
  assert.equal(first.game.walls.size, second.game.walls.size);
});

test('la serpiente y la comida nunca aparecen sobre un muro', function () {
  var h = makeGame();
  h.game.start({ mode: 'campaign', speedLevel: 7, countdown: false, seed: 99 });

  h.game.snake.forEach(function (segment) {
    assert.equal(h.game.isWall(segment.x, segment.y), false);
  });
  assert.ok(h.game.food);
  assert.equal(h.game.isWall(h.game.food.x, h.game.food.y), false);
  assert.ok(h.game.region.has(h.game.food.x + ',' + h.game.food.y));
});

test('un choque sin escudo termina la partida', function () {
  var h = makeGame();
  h.game.start({ mode: 'campaign', speedLevel: 5, countdown: false, seed: 5 });
  var head = h.game.snake[0];
  var nx = head.x + h.game.dir.x;
  var ny = head.y + h.game.dir.y;
  if (nx >= 0 && nx < 21 && ny >= 0 && ny < 21) h.game.walls.add(nx + ',' + ny);

  h.game.step();

  assert.equal(h.game.state, 'gameover');
});

test('el escudo absorbe un choque y concede invulnerabilidad', function () {
  var h = makeGame();
  h.game.start({ mode: 'campaign', speedLevel: 5, countdown: false, seed: 6 });
  h.game.shield = true;
  var head = h.game.snake[0];
  var hx = head.x;
  var hy = head.y;
  var nx = hx + h.game.dir.x;
  var ny = hy + h.game.dir.y;
  if (nx >= 0 && nx < 21 && ny >= 0 && ny < 21) h.game.walls.add(nx + ',' + ny);

  h.game.step();

  assert.equal(h.game.shield, false);
  assert.equal(h.game.state, 'running');
  assert.ok(h.game.invuln > 0);
  assert.ok(h.game.effects.ghost > 0);
  assert.equal(h.game.snake[0].x, hx);
  assert.equal(h.game.snake[0].y, hy);
});

test('la serpiente sigue creciendo sin límite', function () {
  var h = makeGame();
  h.game.start({ mode: 'classic', speedLevel: 5, countdown: false, seed: 31 });
  for (var i = 0; i < 40; i++) h.game.eatFood();
  assert.ok(h.game.snake.length + h.game.growth > 16);
  assert.ok(h.game.score > 0);
});

test('el modo clásico atraviesa los bordes', function () {
  var h = makeGame();
  h.game.start({ mode: 'classic', speedLevel: 5, countdown: false, seed: 1 });
  h.game.walls.clear();
  h.game.snake = [
    { x: 20, y: 10 }, { x: 19, y: 10 }, { x: 18, y: 10 }, { x: 17, y: 10 }
  ];
  h.game.dir = { x: 1, y: 0 };
  h.game.queue = [];

  h.game.step();

  assert.equal(h.game.snake[0].x, 0);
  assert.equal(h.game.snake[0].y, 10);
});

test('el combo sube al comer seguido y multiplica la puntuación', function () {
  var h = makeGame();
  h.game.start({ mode: 'classic', speedLevel: 5, countdown: false, seed: 2 });

  h.game.eatFood();
  var firstScore = h.game.score;
  assert.equal(h.game.combo, 1);

  h.game.eatFood();
  assert.equal(h.game.combo, 2);
  assert.ok(h.game.score - firstScore > 10);
});

test('los power-ups aplican sus efectos', function () {
  var h = makeGame();
  h.game.start({ mode: 'classic', speedLevel: 5, countdown: false, seed: 3 });
  var head = h.game.snake[0];

  h.game.powerup = { x: head.x, y: head.y, type: 'ghost', ttl: 9000, max: 9000 };
  h.game.eatPowerup();
  assert.ok(h.game.effects.ghost > 0);

  h.game.powerup = { x: head.x, y: head.y, type: 'freeze', ttl: 9000, max: 9000 };
  h.game.eatPowerup();
  assert.ok(h.game.effects.freeze > 0);

  h.game.powerup = { x: head.x, y: head.y, type: 'magnet', ttl: 9000, max: 9000 };
  h.game.eatPowerup();
  assert.ok(h.game.effects.magnet > 0);

  h.game.powerup = { x: head.x, y: head.y, type: 'x2', ttl: 9000, max: 9000 };
  h.game.eatPowerup();
  assert.ok(h.game.effects.x2 > 0);

  h.game.powerup = { x: head.x, y: head.y, type: 'slow', ttl: 9000, max: 9000 };
  h.game.eatPowerup();
  assert.ok(h.game.effects.slow > 0);

  h.game.shield = false;
  h.game.powerup = { x: head.x, y: head.y, type: 'shield', ttl: 9000, max: 9000 };
  h.game.eatPowerup();
  assert.equal(h.game.shield, true);

  h.game.snake.push({ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 });
  var before = h.game.snake.length;
  h.game.powerup = { x: head.x, y: head.y, type: 'shrink', ttl: 9000, max: 9000 };
  h.game.eatPowerup();
  assert.ok(h.game.snake.length < before);
});

test('la partida se serializa y se recupera', function () {
  var first = makeGame();
  first.game.start({ mode: 'campaign', speedLevel: 4, countdown: false, seed: 77 });
  first.game.eatFood();
  first.game.score = 321;
  first.game.shield = true;
  var snapshot = first.game.serialize();

  var second = makeGame();
  var loaded = second.game.load(snapshot);

  assert.equal(loaded, true);
  assert.equal(second.game.score, 321);
  assert.equal(second.game.foodsEaten, first.game.foodsEaten);
  assert.equal(second.game.snake.length, first.game.snake.length);
  assert.equal(second.game.shield, true);
  assert.equal(second.game.state, 'countdown');
});

test('la campaña sube de fase al superar el umbral', function () {
  var h = makeGame();
  h.game.start({ mode: 'campaign', speedLevel: 5, countdown: false, seed: 8 });
  h.game.score = 120;

  h.game.eatFood();

  assert.ok(h.game.phase >= 1);
  assert.ok(h.game.level >= 2);
});

test('los peligros aparecen en fases avanzadas', function () {
  var h = makeGame();
  h.game.start({ mode: 'campaign', speedLevel: 5, countdown: false, seed: 11 });
  h.game.phase = 2;
  h.game.spawnHazards();

  assert.ok(h.game.hazards.length > 0);
  h.game.hazards.forEach(function (hazard) {
    assert.equal(h.game.isWall(hazard.x, hazard.y), false);
  });
});
