/* SnakeStim · aplicación v2
 * UI, temas, idioma, sonido/música, controles, logros, récords, guardado,
 * reto diario, consentimiento de anuncios, contador Abacus y PWA.
 */
(function (global) {
  'use strict';

  var K = {
    theme: 'snakestim.theme',
    sfx: 'snakestim.sound',
    music: 'snakestim.music',
    best: 'snakestim.best',
    mode: 'snakestim.mode',
    speed: 'snakestim.speed',
    consent: 'snakestim.consent',
    tutorial: 'snakestim.tutorial',
    save: 'snakestim.save',
    achievements: 'snakestim.achievements',
    skin: 'snakestim.skin',
    leaderboard: 'snakestim.leaderboard',
    daily: 'snakestim.daily',
    keymap: 'snakestim.keymap',
    vibration: 'snakestim.vibration',
    motion: 'snakestim.motion',
    colorblind: 'snakestim.colorblind'
  };

  var THEME_CYCLE = ['day', 'night', 'auto'];
  var ABACUS_URL = 'https://abacus.jasoncameron.dev/hit/estimprog-del.github.io/snakestim'; // namespace antiguo: conserva el histórico

  /* Configura aquí tu cliente de AdSense para activar anuncios y consentimiento.
     Ejemplo: { client: 'ca-pub-1234567890123456', topSlot: '1234567890', bottomSlot: '0987654321' } */
  var ADS_CONFIG = { client: '', topSlot: '', bottomSlot: '' };

  var SKINS = [
    { id: 'classic', nameKey: 'skinClassic', unlock: null },
    { id: 'stripe', nameKey: 'skinStripe', unlock: 'score-100' },
    { id: 'dots', nameKey: 'skinDots', unlock: 'combo-5' },
    { id: 'outline', nameKey: 'skinOutline', unlock: 'score-500' }
  ];

  var DEFAULT_KEYMAP = {
    up: ['ArrowUp', 'w'],
    down: ['ArrowDown', 's'],
    left: ['ArrowLeft', 'a'],
    right: ['ArrowRight', 'd'],
    pause: [' ', 'p', 'Escape']
  };
  var ACTIONS = ['up', 'down', 'left', 'right', 'pause'];

  var ACHIEVEMENTS = [
    { id: 'first-bite', icon: '●', nameKey: 'achFirstBite', descKey: 'achFirstBiteDesc', test: function (c) { return c.foods >= 1; } },
    { id: 'score-100', icon: '◈', nameKey: 'achScore100', descKey: 'achScore100Desc', test: function (c) { return c.score >= 100; } },
    { id: 'score-500', icon: '◆', nameKey: 'achScore500', descKey: 'achScore500Desc', test: function (c) { return c.score >= 500; } },
    { id: 'level-5', icon: '▲', nameKey: 'achLevel5', descKey: 'achLevel5Desc', test: function (c) { return c.level >= 5; } },
    { id: 'combo-5', icon: '⚡', nameKey: 'achCombo5', descKey: 'achCombo5Desc', test: function (c) { return c.combo >= 5; } },
    { id: 'bonus-50', icon: '★', nameKey: 'achBonus50', descKey: 'achBonus50Desc', test: function (c) { return c.bonusMax >= 50; } },
    { id: 'phase-3', icon: '▦', nameKey: 'achPhase3', descKey: 'achPhase3Desc', test: function (c) { return c.mode === 'campaign' && c.phase >= 2; } },
    { id: 'survivor', icon: '⏱', nameKey: 'achSurvivor', descKey: 'achSurvivorDesc', test: function (c) { return c.timeMs >= 300000; } },
    { id: 'collector', icon: '◈', nameKey: 'achCollector', descKey: 'achCollectorDesc', test: function (c) { return c.powerups >= 5; } },
    { id: 'daily', icon: '☼', nameKey: 'achDaily', descKey: 'achDailyDesc', test: function (c) { return c.dailyDone; } }
  ];

  function $(selector, root) { return (root || document).querySelector(selector); }
  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }
  function storageGet(key, fallback) {
    try {
      var value = global.localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) { return fallback; }
  }
  function storageSet(key, value) {
    try { global.localStorage.setItem(key, value); } catch (error) { /* sin almacenamiento */ }
  }
  function readJSON(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) { return fallback; }
  }
  function writeJSON(key, value) {
    try { global.localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* sin almacenamiento */ }
  }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function formatTime(ms) {
    var total = Math.max(0, Math.floor(ms / 1000));
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  }
  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleDateString(I18n.locale(), { day: '2-digit', month: 'short' });
    } catch (error) { return ''; }
  }
  function todayKey() {
    var d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }
  function normalizeKey(keyValue) {
    if (keyValue === ' ') return ' ';
    return keyValue.length === 1 ? keyValue.toLowerCase() : keyValue;
  }
  function keyLabel(value) {
    var map = { ' ': '␣', Escape: 'Esc', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
    return map[value] || (value.length === 1 ? value.toUpperCase() : value);
  }

  function init() {
    I18n.init();

    var app = $('#app');
    var canvas = $('#game');
    var overlay = $('#overlay');
    var metaDialog = $('#metaDialog');

    var sfxOn = storageGet(K.sfx, 'on') !== 'off';
    var musicOn = storageGet(K.music, 'off') === 'on';
    var vibrationOn = storageGet(K.vibration, 'on') !== 'off';
    var motionQuery = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var motionStored = storageGet(K.motion, null);
    var reducedMotion = motionStored === null ? Boolean(motionQuery && motionQuery.matches) : motionStored === '1';
    var colorblindOn = storageGet(K.colorblind, 'off') === 'on';

    var best = parseInt(storageGet(K.best, '0'), 10);
    if (!isFinite(best) || best < 0) best = 0;
    var bestBeforeRun = best;

    var selectedMode = storageGet(K.mode, 'classic');
    if (['classic', 'campaign', 'daily'].indexOf(selectedMode) === -1) selectedMode = 'classic';
    var selectedSpeed = clamp(parseInt(storageGet(K.speed, '5'), 10) || 5, 1, 9);
    var selectedSkin = storageGet(K.skin, 'classic');
    var lastConfig = { mode: selectedMode, speedLevel: selectedSpeed };

    var themePref = storageGet(K.theme, 'auto');
    if (THEME_CYCLE.indexOf(themePref) === -1) themePref = 'auto';
    var mediaQuery = global.matchMedia ? global.matchMedia('(prefers-color-scheme: dark)') : null;

    var audio = new RetroAudio();
    audio.setMuted(!sfxOn);
    audio.setMusicEnabled(musicOn);

    var unlocked = readJSON(K.achievements, {}) || {};
    var leaderboard = readJSON(K.leaderboard, {}) || {};
    var keymap = loadKeymap();
    var savedRun = readJSON(K.save, null);
    var consent = storageGet(K.consent, '');
    var tutorialSeen = storageGet(K.tutorial, '0') === '1';

    var lastHud = null;
    var lastEffects = null;
    var statusSig = '';
    var visitTotal = null;
    var resizeFrame = 0;
    var captureAction = null;
    var toastQueue = [];
    var toastTimer = 0;
    var gamepadConnected = false;
    var adsLoaded = false;
    var runStats = { powerups: 0, bonusMax: 0, maxCombo: 0, dailyDone: false };

    var game = new SnakeGame(canvas, {
      onHud: updateHud,
      onState: handleState,
      onGameOver: showGameOver,
      onEffects: handleEffects,
      onEvent: handleGameEvent
    });

    /* ------------------------------------------------------------- HUD */

    function updateHud(hud) {
      lastHud = hud;
      $('#hudScore').textContent = hud.score;
      if (hud.score > best) {
        best = hud.score;
        storageSet(K.best, String(best));
      }
      $('#hudBest').textContent = best;
      $('#hudLevel').textContent = hud.level;
      $('#hudTime').textContent = formatTime(hud.timeMs);
      if (hud.combo > runStats.maxCombo) runStats.maxCombo = hud.combo;
      evaluateAchievements();
      renderStatusChips();
    }

    function handleEffects(effects) {
      lastEffects = effects;
      renderStatusChips();
    }

    function renderStatusChips() {
      var items = [];

      if (lastEffects) {
        if (lastEffects.shield) {
          items.push({ key: 'shield', icon: '◈', text: I18n.t('shieldShort') });
        }
        if (lastEffects.combo > 1) {
          items.push({ key: 'combo', icon: '⚡', text: I18n.t('comboChip', { n: Math.min(lastEffects.combo, 5) }) });
        }
        [
          ['slow', 'slowShort', '◔'],
          ['x2', 'x2Short', '×2'],
          ['ghost', 'ghostShort', '◌'],
          ['magnet', 'magnetShort', '∩'],
          ['freeze', 'freezeShort', '❄']
        ].forEach(function (def) {
          var ms = lastEffects[def[0]];
          if (ms > 0) items.push({ key: def[0], icon: def[2], text: I18n.t(def[1]) + ' ' + Math.ceil(ms / 1000) + 's' });
        });
      }

      if (lastHud && lastHud.mode === 'campaign' && lastHud.target) {
        items.push({
          key: 'objective',
          icon: '▦',
          text: I18n.t('objectiveChip', { n: lastHud.phase + 1, current: lastHud.score, target: lastHud.target })
        });
      }

      var signature = items.map(function (item) { return item.key + ':' + item.text; }).join('|');
      if (signature === statusSig) return;
      statusSig = signature;

      var el = $('#effects');
      el.textContent = '';
      if (!items.length) {
        el.hidden = true;
        return;
      }
      el.hidden = false;
      items.forEach(function (item) {
        var chip = document.createElement('span');
        chip.className = 'effect-chip';
        var icon = document.createElement('span');
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = item.icon;
        var label = document.createElement('span');
        label.textContent = item.text;
        chip.appendChild(icon);
        chip.appendChild(label);
        el.appendChild(chip);
      });
    }

    /* ----------------------------------------------------------- states */

    function handleState(state) {
      app.dataset.state = state;
      updatePauseButton(state);

      if (state === 'running' || state === 'countdown') {
        hideScreens();
      } else if (state === 'paused') {
        showScreen('screenPause');
        saveSnapshot();
      } else if (state === 'menu') {
        showScreen('screenStart');
        updateResumeUI();
      }
      scheduleResize();
    }

    function updatePauseButton(state) {
      var button = $('#pauseBtn');
      var active = state === 'running' || state === 'paused';
      button.disabled = !active;
      var icon = state === 'paused' ? '▶' : '❚❚';
      button.querySelector('.icon').textContent = icon;
      var label = state === 'paused' ? I18n.t('resume') : I18n.t('pause');
      button.setAttribute('title', label);
      button.setAttribute('aria-label', label);

      var touch = $('#touchPause');
      if (touch) {
        touch.textContent = icon;
        touch.setAttribute('aria-label', label);
      }
    }

    function showScreen(id) {
      ['screenStart', 'screenTutorial', 'screenPause', 'screenOver'].forEach(function (screenId) {
        var screen = document.getElementById(screenId);
        if (screen) screen.hidden = screenId !== id;
      });
      overlay.hidden = false;
    }

    function hideScreens() {
      overlay.hidden = true;
      ['screenStart', 'screenTutorial', 'screenPause', 'screenOver'].forEach(function (screenId) {
        var screen = document.getElementById(screenId);
        if (screen) screen.hidden = true;
      });
    }

    /* -------------------------------------------------------- game flow */

    function buildConfig() {
      var config = { mode: selectedMode, speedLevel: selectedMode === 'daily' ? 6 : selectedSpeed };
      if (selectedMode === 'daily') {
        config.dailyKey = todayKey();
        var dayIndex = SnakeGame.dayIndexFromKey(config.dailyKey);
        config.mazeIndex = ((dayIndex % SnakeGame.MAZE_COUNT) + SnakeGame.MAZE_COUNT) % SnakeGame.MAZE_COUNT;
      }
      return config;
    }

    function resetRunStats() {
      runStats = { powerups: 0, bonusMax: 0, maxCombo: 0, dailyDone: false };
    }

    function beginRun() {
      audio.unlock();
      clearSnapshot();
      bestBeforeRun = best;
      resetRunStats();
      lastConfig = buildConfig();
      storageSet(K.mode, selectedMode);
      storageSet(K.speed, String(selectedSpeed));
      game.start(lastConfig);
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }

    function requestStart() {
      if (!tutorialSeen) {
        tutorialSeen = true;
        storageSet(K.tutorial, '1');
        showScreen('screenTutorial');
        return;
      }
      beginRun();
    }

    function restartGame() {
      audio.unlock();
      clearSnapshot();
      bestBeforeRun = best;
      resetRunStats();
      if (lastConfig.mode === 'daily') {
        var dailyKey = todayKey();
        var dayIndex = SnakeGame.dayIndexFromKey(dailyKey);
        lastConfig = {
          mode: 'daily',
          speedLevel: 6,
          dailyKey: dailyKey,
          mazeIndex: ((dayIndex % SnakeGame.MAZE_COUNT) + SnakeGame.MAZE_COUNT) % SnakeGame.MAZE_COUNT
        };
      }
      game.start(lastConfig);
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }

    function resumeRun() {
      if (!savedRun) return;
      audio.unlock();
      bestBeforeRun = best;
      resetRunStats();
      if (game.load(savedRun)) {
        selectedMode = savedRun.mode;
        selectedSpeed = savedRun.speedLevel;
        lastConfig = game.lastConfig;
        syncMode();
        syncSpeed();
      } else {
        clearSnapshot();
      }
    }

    function goMenu() {
      selectedMode = lastConfig.mode;
      selectedSpeed = lastConfig.speedLevel;
      syncMode();
      syncSpeed();
      game.toMenu();
    }

    function showGameOver(result) {
      clearSnapshot();
      if (result.mode === 'daily') runStats.dailyDone = true;
      recordRun(result);
      evaluateAchievements();

      $('#finalScore').textContent = result.score;
      $('#finalLevel').textContent = result.level;
      $('#finalTime').textContent = formatTime(result.timeMs);
      $('#finalBest').textContent = best;
      $('#newRecord').hidden = !(result.score > bestBeforeRun && result.score > 0);
      showScreen('screenOver');
      renderRecords();
      scheduleResize();
    }

    /* ------------------------------------------------------- menu config */

    function syncMode() {
      $$('.mode-option').forEach(function (button) {
        var active = button.dataset.mode === selectedMode;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      $('#speedOptions').closest('.field').classList.toggle('is-daily', selectedMode === 'daily');
    }

    function syncSpeed() {
      var daily = selectedMode === 'daily';
      $$('#speedOptions button').forEach(function (button) {
        var active = !daily && Number(button.dataset.speed) === selectedSpeed;
        button.classList.toggle('is-active', active);
        button.disabled = daily;
        button.setAttribute('aria-pressed', String(active));
        button.setAttribute('aria-label', I18n.t('speedAria', { n: button.dataset.speed }));
      });
      $('#speedValue').textContent = daily ? '6' : selectedSpeed;
      $('#dailySpeedNote').hidden = !daily;
    }

    $$('.mode-option').forEach(function (button) {
      button.addEventListener('click', function () {
        selectedMode = button.dataset.mode;
        syncMode();
        syncSpeed();
        storageSet(K.mode, selectedMode);
      });
    });

    $$('#speedOptions button').forEach(function (button) {
      button.addEventListener('click', function () {
        if (button.disabled) return;
        selectedSpeed = clamp(Number(button.dataset.speed) || 5, 1, 9);
        syncSpeed();
        storageSet(K.speed, String(selectedSpeed));
      });
    });

    /* ----------------------------------------------------------- i18n */

    function applyLang(lang, persist) {
      I18n.setLang(lang, { persist: persist !== false });
      game.setLanguage(lang);
      $('#langEs').classList.toggle('is-active', lang === 'es');
      $('#langEn').classList.toggle('is-active', lang === 'en');
      $('#langEs').setAttribute('aria-pressed', String(lang === 'es'));
      $('#langEn').setAttribute('aria-pressed', String(lang === 'en'));
      $$('[data-lang-option]').forEach(function (button) {
        button.classList.toggle('is-active', button.dataset.langOption === lang);
      });

      statusSig = '';
      updateThemeLabel();
      updateSoundLabel();
      updatePauseButton(game.state);
      syncSpeed();
      renderStatusChips();
      renderKeymap();
      refreshSkinOptions();
      refreshAchievementList();
      renderRecords();
      renderVisits();
      updateGamepadStatus();
      renderConsentStatus();
      updateAdsStatus();
    }

    $('#langEs').addEventListener('click', function () { applyLang('es'); });
    $('#langEn').addEventListener('click', function () { applyLang('en'); });
    $$('[data-lang-option]').forEach(function (button) {
      button.addEventListener('click', function () { applyLang(button.dataset.langOption); });
    });

    /* ---------------------------------------------------------- themes */

    function resolvedTheme() {
      return themePref === 'auto' ? (mediaQuery && mediaQuery.matches ? 'night' : 'day') : themePref;
    }

    function updateThemeLabel() {
      var name = themePref === 'auto' ? 'themeAuto' : themePref === 'day' ? 'themeDay' : 'themeNight';
      var label = I18n.t('theme') + ': ' + I18n.t(name);
      var button = $('#themeToggle');
      button.setAttribute('title', label);
      button.setAttribute('aria-label', label);
      $$('[data-theme-option]').forEach(function (option) {
        option.classList.toggle('is-active', option.dataset.themeOption === themePref);
      });
    }

    function applyTheme() {
      var resolved = resolvedTheme();
      document.documentElement.dataset.theme = resolved;

      var icon = $('#themeToggle .icon');
      icon.textContent = themePref === 'auto' ? '◐' : themePref === 'day' ? '☀' : '☾';
      updateThemeLabel();

      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', resolved === 'night' ? '#070a07' : '#dfe8c4');

      game.refreshPalette();
      game.render(global.performance.now());
    }

    $('#themeToggle').addEventListener('click', function () {
      themePref = THEME_CYCLE[(THEME_CYCLE.indexOf(themePref) + 1) % THEME_CYCLE.length];
      storageSet(K.theme, themePref);
      applyTheme();
    });

    $$('[data-theme-option]').forEach(function (button) {
      button.addEventListener('click', function () {
        themePref = button.dataset.themeOption;
        storageSet(K.theme, themePref);
        applyTheme();
      });
    });

    if (mediaQuery) {
      var onSchemeChange = function () {
        if (themePref === 'auto') applyTheme();
      };
      if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', onSchemeChange);
      else if (mediaQuery.addListener) mediaQuery.addListener(onSchemeChange);
    }

    /* ------------------------------------------------------------ audio */

    function updateSoundLabel() {
      var label = sfxOn ? I18n.t('soundOn') : I18n.t('soundOff');
      var button = $('#soundToggle');
      button.setAttribute('title', label);
      button.setAttribute('aria-label', label);
      button.querySelector('.icon').textContent = sfxOn ? '🔊' : '🔇';
    }

    function applySfx() {
      audio.setMuted(!sfxOn);
      $('#optSfx').checked = sfxOn;
      updateSoundLabel();
    }

    function setSfx(value) {
      sfxOn = Boolean(value);
      storageSet(K.sfx, sfxOn ? 'on' : 'off');
      applySfx();
      if (sfxOn) {
        audio.unlock();
        audio.play('click');
      }
    }

    function applyMusic() {
      $('#optMusic').checked = musicOn;
      audio.setMusicEnabled(musicOn);
    }

    function setMusic(value) {
      musicOn = Boolean(value);
      storageSet(K.music, musicOn ? 'on' : 'off');
      if (musicOn) audio.unlock();
      applyMusic();
    }

    $('#soundToggle').addEventListener('click', function () { setSfx(!sfxOn); });
    $('#optSfx').addEventListener('change', function () { setSfx($('#optSfx').checked); });
    $('#optMusic').addEventListener('change', function () { setMusic($('#optMusic').checked); });

    /* ------------------------------------------------------- feedback */

    function applyFeedback() {
      document.documentElement.classList.toggle('reduced-motion', reducedMotion);
      document.documentElement.classList.toggle('colorblind', colorblindOn);
      game.setReducedMotion(reducedMotion);
      game.setColorblind(colorblindOn);
      $('#optVibration').checked = vibrationOn;
      $('#optMotion').checked = reducedMotion;
      $('#optColorblind').checked = colorblindOn;
    }

    function vibrate(pattern) {
      if (!vibrationOn || !global.navigator.vibrate) return;
      try { global.navigator.vibrate(pattern); } catch (error) { /* no soportado */ }
    }

    $('#optVibration').addEventListener('change', function () {
      vibrationOn = $('#optVibration').checked;
      storageSet(K.vibration, vibrationOn ? 'on' : 'off');
      if (vibrationOn) vibrate(12);
    });
    $('#optMotion').addEventListener('change', function () {
      reducedMotion = $('#optMotion').checked;
      storageSet(K.motion, reducedMotion ? '1' : '0');
      applyFeedback();
    });
    $('#optColorblind').addEventListener('change', function () {
      colorblindOn = $('#optColorblind').checked;
      storageSet(K.colorblind, colorblindOn ? 'on' : 'off');
      applyFeedback();
    });

    /* ----------------------------------------------------------- skins */

    function isSkinUnlocked(skin) {
      return !skin.unlock || Boolean(unlocked[skin.unlock]);
    }

    function refreshSkinOptions() {
      var select = $('#optSkin');
      if (!select) return;
      select.textContent = '';
      SKINS.forEach(function (skin) {
        var locked = !isSkinUnlocked(skin);
        var option = document.createElement('option');
        option.value = skin.id;
        option.textContent = I18n.t(skin.nameKey) + (locked ? ' · ' + I18n.t('locked') : '');
        option.disabled = locked;
        if (locked) {
          var achievement = ACHIEVEMENTS.find(function (a) { return a.id === skin.unlock; });
          if (achievement) option.title = I18n.t('skinUnlock', { name: I18n.t(achievement.nameKey) });
        }
        select.appendChild(option);
      });
      var selected = SKINS.find(function (skin) { return skin.id === selectedSkin; });
      if (!selected || !isSkinUnlocked(selected)) {
        selectedSkin = 'classic';
        storageSet(K.skin, selectedSkin);
      }
      select.value = selectedSkin;
      game.setSkin(selectedSkin);
    }

    $('#optSkin').addEventListener('change', function () {
      selectedSkin = $('#optSkin').value;
      storageSet(K.skin, selectedSkin);
      game.setSkin(selectedSkin);
    });

    /* ------------------------------------------------------ achievements */

    function achievementContext() {
      var h = lastHud || {};
      return {
        score: h.score || 0,
        level: h.level || 1,
        combo: h.combo || 0,
        timeMs: h.timeMs || 0,
        mode: h.mode || 'classic',
        phase: h.phase || 0,
        foods: h.foods || 0,
        powerups: runStats.powerups,
        bonusMax: runStats.bonusMax,
        dailyDone: runStats.dailyDone
      };
    }

    function evaluateAchievements() {
      var context = achievementContext();
      var changed = false;
      ACHIEVEMENTS.forEach(function (achievement) {
        if (unlocked[achievement.id]) return;
        var passed = false;
        try { passed = achievement.test(context); } catch (error) { passed = false; }
        if (passed) {
          unlocked[achievement.id] = true;
          changed = true;
          queueToast(achievement);
        }
      });
      if (changed) {
        writeJSON(K.achievements, unlocked);
        refreshAchievementList();
        refreshSkinOptions();
      }
    }

    function refreshAchievementList() {
      var list = $('#achievementList');
      if (!list) return;
      list.textContent = '';
      ACHIEVEMENTS.forEach(function (achievement) {
        var done = Boolean(unlocked[achievement.id]);
        var item = document.createElement('li');
        item.className = 'achievement-item' + (done ? '' : ' is-locked');
        var icon = document.createElement('span');
        icon.className = 'achievement-icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = done ? achievement.icon : '·';
        var text = document.createElement('div');
        var title = document.createElement('strong');
        title.textContent = I18n.t(achievement.nameKey);
        var desc = document.createElement('small');
        desc.textContent = I18n.t(achievement.descKey);
        text.appendChild(title);
        text.appendChild(desc);
        item.appendChild(icon);
        item.appendChild(text);
        list.appendChild(item);
      });
    }

    function queueToast(achievement) {
      toastQueue.push(achievement);
      showNextToast();
    }

    function showNextToast() {
      if (toastTimer || !toastQueue.length) return;
      var achievement = toastQueue.shift();
      var toast = $('#achievementToast');
      $('#toastIcon').textContent = achievement.icon;
      $('#toastName').textContent = I18n.t(achievement.nameKey);
      toast.hidden = false;
      audio.play('achievement');
      toastTimer = global.setTimeout(function () {
        toast.hidden = true;
        toastTimer = 0;
        showNextToast();
      }, 3200);
    }

    /* ---------------------------------------------------------- records */

    function recordKey(mode, speed, dailyKey) {
      return mode === 'daily' ? 'daily:' + (dailyKey || todayKey()) : mode + ':' + speed;
    }

    function recordRun(result) {
      if (!result.score) return;
      var rk = recordKey(result.mode, result.speedLevel, result.dailyKey);
      var list = leaderboard[rk] || [];
      list.push({ score: result.score, level: result.level, timeMs: result.timeMs, date: Date.now() });
      list.sort(function (a, b) { return b.score - a.score; });
      leaderboard[rk] = list.slice(0, 5);
      writeJSON(K.leaderboard, leaderboard);

      if (result.mode === 'daily') {
        var daily = readJSON(K.daily, {}) || {};
        daily[result.dailyKey] = Math.max(daily[result.dailyKey] || 0, result.score);
        writeJSON(K.daily, daily);
      }
    }

    function renderRecords() {
      var modeSelect = $('#recordsMode');
      var speedSelect = $('#recordsSpeed');
      if (!modeSelect || !speedSelect) return;
      var mode = modeSelect.value || 'classic';
      var speed = speedSelect.value || '5';
      $('#recordsSpeedWrap').hidden = mode === 'daily';

      var list = leaderboard[recordKey(mode, speed, todayKey())] || [];
      var listEl = $('#recordList');
      listEl.textContent = '';

      if (!list.length) {
        var empty = document.createElement('li');
        empty.className = 'record-empty';
        empty.textContent = I18n.t('recordsEmpty');
        listEl.appendChild(empty);
      } else {
        list.forEach(function (entry, index) {
          var item = document.createElement('li');
          item.className = 'record-item';
          var pos = document.createElement('span');
          pos.className = 'record-pos';
          pos.textContent = '#' + (index + 1);
          var main = document.createElement('div');
          main.className = 'record-main';
          var score = document.createElement('strong');
          score.textContent = entry.score + ' pts';
          var meta = document.createElement('small');
          meta.textContent = I18n.t('level') + ' ' + entry.level + ' · ' + formatDate(entry.date);
          main.appendChild(score);
          main.appendChild(meta);
          var time = document.createElement('span');
          time.className = 'record-time';
          time.textContent = formatTime(entry.timeMs);
          item.appendChild(pos);
          item.appendChild(main);
          item.appendChild(time);
          listEl.appendChild(item);
        });
      }

      var daily = readJSON(K.daily, {}) || {};
      var dailyLine = $('#dailyBestLine');
      dailyLine.hidden = mode !== 'daily';
      dailyLine.textContent = I18n.t('dailyBest', { n: daily[todayKey()] || 0 });
    }

    $('#recordsMode').addEventListener('change', renderRecords);
    $('#recordsSpeed').addEventListener('change', renderRecords);

    /* ------------------------------------------------------- keymap */

    function loadKeymap() {
      var stored = readJSON(K.keymap, null);
      var map = {};
      ACTIONS.forEach(function (action) {
        var list = stored && Array.isArray(stored[action])
          ? stored[action].filter(function (value) { return typeof value === 'string' && value; })
          : DEFAULT_KEYMAP[action].slice();
        map[action] = list.length ? list : DEFAULT_KEYMAP[action].slice();
      });
      return map;
    }

    function saveKeymap() {
      writeJSON(K.keymap, keymap);
    }

    function actionForKey(value) {
      for (var i = 0; i < ACTIONS.length; i++) {
        if (keymap[ACTIONS[i]].indexOf(value) !== -1) return ACTIONS[i];
      }
      return null;
    }

    function renderKeymap() {
      var container = $('#keymap');
      if (!container) return;
      container.textContent = '';
      ACTIONS.forEach(function (action) {
        var row = document.createElement('div');
        row.className = 'keymap-row';
        var label = document.createElement('span');
        label.className = 'keymap-label';
        label.textContent = I18n.t(action === 'pause' ? 'keyPause' : action);
        var keys = document.createElement('div');
        keys.className = 'keymap-keys';

        keymap[action].forEach(function (value) {
          var chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'key-chip';
          chip.textContent = keyLabel(value);
          chip.title = value;
          chip.addEventListener('click', function () {
            if (keymap[action].length <= 1) return;
            keymap[action] = keymap[action].filter(function (item) { return item !== value; });
            saveKeymap();
            renderKeymap();
          });
          keys.appendChild(chip);
        });

        var add = document.createElement('button');
        add.type = 'button';
        add.className = 'key-chip add';
        add.textContent = '+';
        add.setAttribute('aria-label', I18n.t('keyAdd'));
        add.addEventListener('click', function () { startCapture(action); });
        keys.appendChild(add);

        row.appendChild(label);
        row.appendChild(keys);
        container.appendChild(row);
      });
    }

    function startCapture(action) {
      captureAction = action;
      $('#keyCaptureHint').hidden = false;
    }

    function stopCapture() {
      captureAction = null;
      $('#keyCaptureHint').hidden = true;
    }

    $('#btnResetKeys').addEventListener('click', function () {
      keymap = JSON.parse(JSON.stringify(DEFAULT_KEYMAP));
      saveKeymap();
      stopCapture();
      renderKeymap();
    });

    $('#btnClearSave').addEventListener('click', function () {
      clearSnapshot();
    });

    $('#btnResetProgress').addEventListener('click', function () {
      if (!global.confirm(I18n.t('resetConfirm'))) return;
      try {
        for (var i = global.localStorage.length - 1; i >= 0; i--) {
          var storageKey = global.localStorage.key(i);
          if (storageKey && storageKey.indexOf('snakestim.') === 0) global.localStorage.removeItem(storageKey);
        }
      } catch (error) { /* sin almacenamiento */ }
      global.location.reload();
    });

    /* ---------------------------------------------------------- gamepad */

    function updateGamepadStatus() {
      var el = $('#gamepadStatus');
      if (el) el.textContent = I18n.t(gamepadConnected ? 'gamepadConnected' : 'gamepadDisconnected');
    }

    function setGamepadConnected(value) {
      if (gamepadConnected === value) return;
      gamepadConnected = value;
      updateGamepadStatus();
    }

    var padPrev = { start: false, a: false, dir: null, lastMove: 0 };

    function pollGamepads(ts) {
      global.requestAnimationFrame(pollGamepads);
      if (!global.navigator.getGamepads) return;
      var pads = global.navigator.getGamepads();
      var pad = null;
      for (var i = 0; i < pads.length; i++) {
        if (pads[i]) { pad = pads[i]; break; }
      }
      if (!pad) { setGamepadConnected(false); return; }
      setGamepadConnected(true);

      var buttons = pad.buttons || [];
      var pressed = function (index) { return Boolean(buttons[index] && buttons[index].pressed); };

      var dir = null;
      if (pressed(12)) dir = 'up';
      else if (pressed(13)) dir = 'down';
      else if (pressed(14)) dir = 'left';
      else if (pressed(15)) dir = 'right';

      if (!dir) {
        var ax = pad.axes[0] || 0;
        var ay = pad.axes[1] || 0;
        if (ay < -0.55) dir = 'up';
        else if (ay > 0.55) dir = 'down';
        else if (ax < -0.55) dir = 'left';
        else if (ax > 0.55) dir = 'right';
      }

      if (dir && (game.state === 'running' || game.state === 'countdown')) {
        if (dir !== padPrev.dir || ts - padPrev.lastMove > 130) {
          game.setDirection(dir);
          padPrev.dir = dir;
          padPrev.lastMove = ts;
        }
      } else if (!dir) {
        padPrev.dir = null;
      }

      var startPressed = pressed(9);
      if (startPressed && !padPrev.start && (game.state === 'running' || game.state === 'paused')) {
        game.togglePause();
      }
      padPrev.start = startPressed;

      var aPressed = pressed(0);
      if (aPressed && !padPrev.a) {
        if (game.state === 'paused') game.resume();
        else if (game.state === 'gameover') restartGame();
        else if (game.state === 'menu' && !overlay.hidden && !$('#screenStart').hidden) requestStart();
      }
      padPrev.a = aPressed;
    }

    if (global.navigator.getGamepads) global.requestAnimationFrame(pollGamepads);

    /* ---------------------------------------------------------- saving */

    function saveSnapshot() {
      if (!game) return;
      if (['running', 'countdown', 'paused'].indexOf(game.state) === -1) return;
      savedRun = game.serialize();
      writeJSON(K.save, savedRun);
      updateResumeUI();
    }

    function clearSnapshot() {
      savedRun = null;
      try { global.localStorage.removeItem(K.save); } catch (error) { /* sin almacenamiento */ }
      updateResumeUI();
    }

    function updateResumeUI() {
      var wrap = $('#resumeWrap');
      if (wrap) wrap.hidden = !savedRun;
    }

    $('#btnResumeRun').addEventListener('click', resumeRun);
    $('#btnDiscardRun').addEventListener('click', function () {
      clearSnapshot();
      updateResumeUI();
    });

    global.setInterval(function () {
      if (game.state === 'running') saveSnapshot();
    }, 8000);

    global.addEventListener('beforeunload', saveSnapshot);

    /* -------------------------------------------------------- controls */

    function togglePause() {
      if (game.state === 'running' || game.state === 'paused') game.togglePause();
    }

    $('#pauseBtn').addEventListener('click', togglePause);
    $('#touchPause').addEventListener('click', togglePause);

    $('#btnStart').addEventListener('click', requestStart);
    $('#btnTutorial').addEventListener('click', function () {
      tutorialSeen = true;
      storageSet(K.tutorial, '1');
      showScreen('screenTutorial');
    });
    $('#btnTutorialStart').addEventListener('click', beginRun);
    $('#btnTutorialBack').addEventListener('click', function () { showScreen('screenStart'); });
    $('#btnResume').addEventListener('click', function () { game.resume(); });
    $('#btnPauseRestart').addEventListener('click', restartGame);
    $('#btnPauseMenu').addEventListener('click', goMenu);
    $('#btnAgain').addEventListener('click', restartGame);
    $('#btnBackMenu').addEventListener('click', goMenu);

    $$('.dpad-btn[data-dir]').forEach(function (button) {
      button.addEventListener('pointerdown', function (event) {
        event.preventDefault();
        if (game.state !== 'running' && game.state !== 'countdown') return;
        game.setDirection(button.dataset.dir);
        vibrate(8);
      });
    });

    var pointerStart = null;
    canvas.addEventListener('pointerdown', function (event) {
      pointerStart = { x: event.clientX, y: event.clientY };
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointerup', function (event) {
      if (!pointerStart) return;
      var dx = event.clientX - pointerStart.x;
      var dy = event.clientY - pointerStart.y;
      pointerStart = null;
      if (Math.sqrt(dx * dx + dy * dy) < 24) return;
      if (game.state !== 'running' && game.state !== 'countdown') return;
      if (Math.abs(dx) > Math.abs(dy)) game.setDirection(dx > 0 ? 'right' : 'left');
      else game.setDirection(dy > 0 ? 'down' : 'up');
    });
    canvas.addEventListener('pointercancel', function () { pointerStart = null; });

    function isBindableKey(value) {
      return ['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].indexOf(value) === -1;
    }

    document.addEventListener('keydown', function (event) {
      var value = normalizeKey(event.key);

      if (captureAction) {
        event.preventDefault();
        event.stopPropagation();
        if (value === 'Escape') { stopCapture(); return; }
        if (!isBindableKey(value)) return;
        Object.keys(keymap).forEach(function (action) {
          keymap[action] = keymap[action].filter(function (item) { return item !== value; });
        });
        keymap[captureAction].push(value);
        if (!keymap[captureAction].length) keymap[captureAction].push(value);
        saveKeymap();
        stopCapture();
        renderKeymap();
        return;
      }

      if (metaDialog.open) return;

      var target = event.target;
      var interactive = target && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(target.tagName);
      if (interactive && (value === ' ' || value === 'Enter')) return;

      if (game.state === 'running' || game.state === 'paused' || game.state === 'countdown') {
        var action = actionForKey(value);
        if (action === 'pause') {
          event.preventDefault();
          if (game.state !== 'countdown') game.togglePause();
          return;
        }
        if (action && (game.state === 'running' || game.state === 'countdown')) {
          event.preventDefault();
          game.setDirection(action);
          return;
        }
        if (value === 'r') {
          event.preventDefault();
          restartGame();
        }
        return;
      }

      if ((game.state === 'menu' || game.state === 'gameover') && (value === 'Enter' || value === ' ')) {
        event.preventDefault();
        if (game.state === 'gameover') restartGame();
        else if (!overlay.hidden && !$('#screenStart').hidden) requestStart();
      }
    });

    document.addEventListener('click', function (event) {
      var button = event.target && event.target.closest ? event.target.closest('button') : null;
      if (!button || button.disabled) return;
      audio.unlock();
      if (!button.classList.contains('dpad-btn')) audio.play('click');
    }, true);

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        saveSnapshot();
        if (game.state === 'running') game.pause();
        audio.suspend();
      } else {
        audio.resume();
      }
    });

    global.addEventListener('blur', function () {
      if (game.state === 'running') game.pause();
    });

    /* ------------------------------------------------------ meta dialog */

    function syncMetaTab(tab) {
      $$('.meta-tab').forEach(function (button) {
        var active = button.dataset.tab === tab;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', String(active));
      });
      $$('.meta-panel').forEach(function (panel) {
        panel.hidden = panel.dataset.panel !== tab;
      });
      if (tab === 'records') renderRecords();
      if (tab === 'achievements') refreshAchievementList();
    }

    function openMeta(tab) {
      if (game.state === 'running') game.pause();
      syncMetaTab(tab || 'options');
      renderKeymap();
      renderRecords();
      refreshAchievementList();
      refreshSkinOptions();
      renderConsentStatus();
      updateAdsStatus();
      updateGamepadStatus();
      if (!metaDialog.open) {
        if (metaDialog.showModal) metaDialog.showModal();
        else metaDialog.setAttribute('open', '');
      }
    }

    function closeMeta() {
      stopCapture();
      if (metaDialog.open) metaDialog.close();
      else metaDialog.removeAttribute('open');
    }

    $('#optionsBtn').addEventListener('click', function () { openMeta('options'); });
    $('#metaClose').addEventListener('click', closeMeta);
    $$('.meta-tab').forEach(function (button) {
      button.addEventListener('click', function () { syncMetaTab(button.dataset.tab); });
    });
    metaDialog.addEventListener('cancel', function (event) {
      if (captureAction) {
        event.preventDefault();
        stopCapture();
      }
    });
    metaDialog.addEventListener('close', stopCapture);

    /* ----------------------------------------------------- game events */

    function handleGameEvent(name, data) {
      audio.play(name);

      if (['powerup', 'shield', 'ghost', 'magnet', 'shrink', 'freeze'].indexOf(name) !== -1) {
        runStats.powerups += 1;
      }
      if (name === 'bonus' && data) runStats.bonusMax = Math.max(runStats.bonusMax, data.value || 0);
      if (name === 'hurt') vibrate(35);
      if (name === 'eat') vibrate(5);
      evaluateAchievements();
    }

    /* ------------------------------------------------------ consent/ads */

    function consentLabel() {
      return I18n.t(consent === 'granted' ? 'consentGranted' : consent === 'denied' ? 'consentDenied' : 'consentPending');
    }

    function renderConsentStatus() {
      var el = $('#consentStatus');
      if (el) el.textContent = consentLabel();
    }

    function updateAdsStatus() {
      var el = $('#adsStatus');
      if (!el) return;
      el.textContent = ADS_CONFIG.client ? I18n.t('consentLabel') + ': ' + consentLabel() : I18n.t('adsNotConfigured');
    }

    function maybeShowConsent() {
      $('#consentBanner').hidden = !(ADS_CONFIG.client && !consent);
    }

    function loadAds() {
      if (!ADS_CONFIG.client || consent !== 'granted' || adsLoaded) return;
      adsLoaded = true;
      var script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(ADS_CONFIG.client);
      document.head.appendChild(script);

      [['adTop', ADS_CONFIG.topSlot], ['adBottom', ADS_CONFIG.bottomSlot]].forEach(function (pair) {
        var slot = document.getElementById(pair[0]);
        if (!slot || !pair[1]) return;
        var ins = document.createElement('ins');
        ins.className = 'adsbygoogle';
        ins.style.display = 'block';
        ins.setAttribute('data-ad-client', ADS_CONFIG.client);
        ins.setAttribute('data-ad-slot', pair[1]);
        ins.setAttribute('data-ad-format', 'auto');
        ins.setAttribute('data-full-width-responsive', 'true');
        slot.appendChild(ins);
      });

      script.addEventListener('load', function () {
        $$('.ad-slot ins.adsbygoogle').forEach(function (ins) {
          try { (global.adsbygoogle = global.adsbygoogle || []).push({}); } catch (error) { /* ads bloqueados */ }
        });
      });
    }

    function setConsent(value) {
      consent = value;
      storageSet(K.consent, consent);
      renderConsentStatus();
      updateAdsStatus();
      maybeShowConsent();
      if (consent === 'granted') loadAds();
      if (consent === 'denied') {
        $$('.ad-slot').forEach(function (slot) { slot.classList.remove('is-filled'); });
      }
    }

    $$('[data-consent]').forEach(function (button) {
      button.addEventListener('click', function () { setConsent(button.dataset.consent); });
    });

    /* ------------------------------------------------------------- ads */

    function setupAdSlot(slot) {
      if (!slot || !('MutationObserver' in global)) return;
      var update = function () {
        var ins = slot.querySelector('ins.adsbygoogle, .adsbygoogle');
        var iframe = slot.querySelector('iframe');
        var status = (ins && ins.getAttribute('data-ad-status')) ||
          (iframe && iframe.getAttribute('data-ad-status')) ||
          slot.getAttribute('data-ad-status');
        var iframeHeight = iframe ? iframe.getBoundingClientRect().height : 0;
        var declaredHeight = iframe ? (parseFloat(iframe.style.height) || parseFloat(iframe.getAttribute('height')) || 0) : 0;
        var filled = status === 'filled' || iframeHeight > 8 || declaredHeight > 8;
        if (status === 'unfilled') filled = false;
        slot.classList.toggle('is-filled', filled);
        slot.setAttribute('aria-hidden', filled ? 'false' : 'true');
      };
      var adObserver = new MutationObserver(update);
      adObserver.observe(slot, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-ad-status', 'style', 'class']
      });
      update();
    }

    setupAdSlot($('#adTop'));
    setupAdSlot($('#adBottom'));

    /* ---------------------------------------------------------- visits */

    function renderVisits() {
      var el = $('#visitCount');
      if (!el) return;
      if (visitTotal === null) {
        el.textContent = '–';
        return;
      }
      try {
        el.textContent = new Intl.NumberFormat(I18n.locale()).format(visitTotal);
      } catch (error) {
        el.textContent = String(visitTotal);
      }
    }

    function loadVisits() {
      if (!global.fetch) return;
      var controller = 'AbortController' in global ? new AbortController() : null;
      var timer = controller ? global.setTimeout(function () { controller.abort(); }, 4000) : 0;

      global.fetch(ABACUS_URL, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined,
        cache: 'no-store'
      })
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.json();
        })
        .then(function (data) {
          var candidates = [data && data.value, data && data.count, data && data.visits, data && data.hits, data && data.total];
          if (typeof data === 'number') candidates.unshift(data);
          var numeric = null;
          for (var i = 0; i < candidates.length; i++) {
            var candidate = candidates[i];
            if (typeof candidate === 'number' && isFinite(candidate)) { numeric = candidate; break; }
            if (typeof candidate === 'string' && candidate.trim() !== '' && isFinite(Number(candidate))) { numeric = Number(candidate); break; }
          }
          if (numeric === null) throw new Error('No counter value');
          visitTotal = numeric;
          renderVisits();
        })
        .catch(function () {
          visitTotal = null;
          renderVisits();
        })
        .then(function () { if (timer) global.clearTimeout(timer); });
    }

    /* ------------------------------------------------------------ PWA */

    if ('serviceWorker' in global.navigator && global.location.protocol.indexOf('http') === 0) {
      global.addEventListener('load', function () {
        global.navigator.serviceWorker.register('sw.js').catch(function () { /* offline no disponible */ });
      });
    }

    /* ---------------------------------------------------------- resize */

    function scheduleResize() {
      if (resizeFrame) global.cancelAnimationFrame(resizeFrame);
      resizeFrame = global.requestAnimationFrame(function () {
        resizeFrame = 0;
        game.resize();
      });
    }

    var boardArea = $('.board-area');
    if ('ResizeObserver' in global) {
      var observer = new ResizeObserver(scheduleResize);
      observer.observe(boardArea);
    }
    global.addEventListener('resize', scheduleResize);
    global.addEventListener('orientationchange', scheduleResize);

    /* ------------------------------------------------------------ boot */

    $('#year').textContent = String(new Date().getFullYear());
    $('#recordsMode').value = selectedMode;
    $('#recordsSpeed').value = String(selectedSpeed);

    syncMode();
    syncSpeed();
    applyFeedback();
    applyLang(I18n.lang, false);
    applyTheme();
    applySfx();
    applyMusic();
    refreshSkinOptions();
    renderAchievementsInitial();
    renderKeymap();
    renderConsentStatus();
    updateAdsStatus();
    maybeShowConsent();
    updateGamepadStatus();
    updatePauseButton('menu');
    showScreen('screenStart');
    updateHud({ score: 0, level: 1, timeMs: 0, foods: 0, mode: 'classic', phase: 0, target: null, combo: 0, comboMs: 0 });
    updateResumeUI();
    renderRecords();
    loadVisits();
    scheduleResize();

    function renderAchievementsInitial() {
      refreshAchievementList();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
