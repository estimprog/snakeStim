/* SnakeStim · i18n (Español / English)
 * Diccionario plano + aplicación en tiempo real sobre el DOM.
 * Se guarda la preferencia en localStorage y se detecta el idioma del navegador.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'snakestim.lang';

  var DICT = {
    es: {
      tagline: 'La serpiente clásica, recargada',
      langLabel: 'Idioma',
      theme: 'Tema',
      themeDay: 'Día',
      themeNight: 'Noche',
      themeAuto: 'Automático',
      soundOn: 'Silenciar sonido',
      soundOff: 'Activar sonido',
      pause: 'Pausa',
      resume: 'Continuar',
      score: 'Puntos',
      best: 'Récord',
      level: 'Nivel',
      time: 'Tiempo',
      readyTitle: '¿Listo para reptar?',
      mode: 'Modo',
      modeClassic: 'Clásico',
      modeClassicDesc: 'Sin paredes: cruza los bordes',
      modeCampaign: 'Campaña',
      modeCampaignDesc: 'Laberintos y fases',
      modeDaily: 'Diario',
      modeDailyDesc: 'Misma partida para todos',
      speed: 'Velocidad inicial',
      speedAria: 'Velocidad {n}',
      dailySpeedNote: 'El reto diario usa velocidad 6 y el laberinto del día.',
      start: 'Jugar',
      startHint: 'Flechas / WASD / D-Pad / Swipe · 1 vida · ESPACIO para pausar',
      paused: 'En pausa',
      restart: 'Reiniciar',
      menu: 'Menú',
      gameOverKicker: 'GAME OVER',
      gameOver: 'Fin del juego',
      newRecord: '¡Nuevo récord!',
      playAgain: 'Jugar otra vez',
      backToMenu: 'Volver al menú',
      howTo: 'Cómo jugar',
      howMove: 'Muévete con las flechas, WASD, el D-Pad o deslizando el dedo.',
      howPause: 'Pausa con ESPACIO o P.',
      howOneLife: 'Tienes una vida: un choque termina la partida. El escudo absorbe un golpe y te da 2 s de invulnerabilidad.',
      items: 'Objetos',
      food: 'Comida',
      foodDesc: '+10 puntos y crece',
      bonus: 'Bonus',
      bonusDesc: '+50 según tu rapidez',
      powerups: 'Power-ups',
      puShield: 'Escudo',
      puSlow: 'Cámara lenta',
      puX2: 'Multiplicador x2',
      puGhost: 'Fantasma',
      puMagnet: 'Imán',
      puShrink: 'Encoger',
      puFreeze: 'Congelar',
      about: 'Acerca de',
      developer: 'Desarrollador',
      builtWith: 'HTML5 · CSS3 · Canvas · Web Audio. Sin frameworks.',
      visits: 'visitas',
      madeBy: 'Hecho por',
      adLabel: 'Publicidad',
      up: 'Arriba',
      down: 'Abajo',
      left: 'Izquierda',
      right: 'Derecha',
      canvasLevel: 'NIVEL {n}',
      canvasStage: 'FASE {n}',
      slowShort: 'LENTO',
      x2Short: 'x2',
      shieldShort: 'ESCUDO',
      ghostShort: 'FANTASMA',
      magnetShort: 'IMÁN',
      shrinkShort: 'ENCOGER',
      freezeShort: 'CONGELAR',
      perfectBonus: '¡PERFECTO! +50',
      comboChip: 'COMBO x{n}',
      objectiveChip: 'FASE {n} · {current}/{target}',

      options: 'Opciones',
      resumeRun: 'Continuar partida',
      discardRun: 'Descartar',
      tutorialLink: '¿Cómo jugar?',
      tutorialTitle: 'Cómo jugar',
      tutorialMoveTitle: 'Muévete',
      tutorialMoveDesc: 'Flechas, WASD, D-Pad o swipe sobre el tablero.',
      tutorialFoodTitle: 'Come y crece',
      tutorialFoodDesc: 'Cada comida suma puntos y alarga la serpiente.',
      tutorialShieldTitle: 'Una vida y un escudo',
      tutorialShieldDesc: 'Un choque termina la partida, salvo que lleves escudo.',
      tutorialItemsTitle: 'Busca extras',
      tutorialItemsDesc: 'Bonus, escudos, cámara lenta, x2, fantasma, imán, congelar y más.',
      tutorialStart: '¡Entendido, jugar!',
      tutorialBack: 'Volver',

      tabOptions: 'Opciones',
      tabAchievements: 'Logros',
      tabRecords: 'Récords',
      tabAbout: 'Acerca de',
      close: 'Cerrar',
      groupAudio: 'Audio',
      sfx: 'Efectos de sonido',
      music: 'Música',
      groupFeedback: 'Respuesta y accesibilidad',
      vibration: 'Vibración',
      reduceMotion: 'Reducir movimiento',
      colorblind: 'Modo daltónico',
      groupAppearance: 'Apariencia',
      skin: 'Aspecto de la serpiente',
      skinClassic: 'Clásica',
      skinStripe: 'Rayas',
      skinDots: 'Puntos',
      skinOutline: 'Contorno',
      locked: 'Bloqueado',
      skinUnlock: 'Se desbloquea con «{name}»',
      groupControls: 'Controles',
      keyPause: 'Pausa',
      keyAdd: 'Añadir tecla',
      keyPress: 'Pulsa una tecla…',
      keyReset: 'Restablecer controles',
      gamepad: 'Mando',
      gamepadConnected: 'Conectado',
      gamepadDisconnected: 'No detectado',
      groupPrivacy: 'Privacidad y anuncios',
      consentLabel: 'Consentimiento de anuncios',
      consentGranted: 'Aceptado',
      consentDenied: 'Rechazado',
      consentPending: 'Pendiente',
      consentAccept: 'Aceptar',
      consentReject: 'Rechazar',
      privacyPolicy: 'Política de privacidad',
      groupData: 'Datos',
      resetProgress: 'Borrar progreso',
      resetConfirm: '¿Borrar récords, logros y ajustes? Esta acción no se puede deshacer.',
      savedRun: 'Partida guardada',
      clearSaved: 'Borrar partida guardada',
      adsNotConfigured: 'Anuncios no configurados',

      achievementUnlocked: '¡Logro desbloqueado!',
      achFirstBite: 'Primer bocado',
      achFirstBiteDesc: 'Come tu primera comida.',
      achScore100: 'Centenario',
      achScore100Desc: 'Consigue 100 puntos.',
      achScore500: 'Serpiente veterana',
      achScore500Desc: 'Consigue 500 puntos.',
      achLevel5: 'Nivel 5',
      achLevel5Desc: 'Alcanza el nivel 5.',
      achCombo5: 'En racha',
      achCombo5Desc: 'Alcanza un combo x5.',
      achBonus50: 'Bonus perfecto',
      achBonus50Desc: 'Recoge un bonus de 50 puntos.',
      achPhase3: 'Explorador',
      achPhase3Desc: 'Alcanza la fase 3 en campaña.',
      achSurvivor: 'Superviviente',
      achSurvivorDesc: 'Juega 5 minutos en una partida.',
      achCollector: 'Coleccionista',
      achCollectorDesc: 'Recoge 5 power-ups en una partida.',
      achDaily: 'Rutina diaria',
      achDailyDesc: 'Completa un reto diario.',

      recordsHint: 'Top 5 por modo y velocidad.',
      recordsEmpty: 'Aún no hay partidas.',
      recordsMode: 'Modo',
      recordsSpeed: 'Velocidad',
      recordsDaily: 'Reto diario',
      dailyBest: 'Mejor de hoy: {n}',

      aboutText: 'SnakeStim es un Snake moderno con escudo, combos, power-ups, laberintos, reto diario y estética LCD retro.',
      version: 'Versión',
      contact: 'Contacto',
      viewSite: 'Web del desarrollador',

      consentText: 'Usamos almacenamiento local para tu progreso y un contador anónimo de visitas. Si se muestran anuncios, pueden usar cookies. ¿Aceptas?',
      consentMore: 'Más información'
    },

    en: {
      tagline: 'Classic snake, reloaded',
      langLabel: 'Language',
      theme: 'Theme',
      themeDay: 'Day',
      themeNight: 'Night',
      themeAuto: 'Auto',
      soundOn: 'Mute sound',
      soundOff: 'Unmute sound',
      pause: 'Pause',
      resume: 'Resume',
      score: 'Score',
      best: 'Best',
      level: 'Level',
      time: 'Time',
      readyTitle: 'Ready to slither?',
      mode: 'Mode',
      modeClassic: 'Classic',
      modeClassicDesc: 'No walls: wrap around',
      modeCampaign: 'Campaign',
      modeCampaignDesc: 'Mazes and stages',
      modeDaily: 'Daily',
      modeDailyDesc: 'Same run for everyone',
      speed: 'Starting speed',
      speedAria: 'Speed {n}',
      dailySpeedNote: 'The daily challenge uses speed 6 and the maze of the day.',
      start: 'Play',
      startHint: 'Arrows / WASD / D-Pad / Swipe · 1 life · SPACE to pause',
      paused: 'Paused',
      restart: 'Restart',
      menu: 'Menu',
      gameOverKicker: 'GAME OVER',
      gameOver: 'Game over',
      newRecord: 'New record!',
      playAgain: 'Play again',
      backToMenu: 'Back to menu',
      howTo: 'How to play',
      howMove: 'Move with the arrow keys, WASD, the D-Pad or a swipe.',
      howPause: 'Pause with SPACE or P.',
      howOneLife: 'One life: a crash ends the run. A shield absorbs one hit and grants 2 s of invulnerability.',
      items: 'Items',
      food: 'Food',
      foodDesc: '+10 points and grow',
      bonus: 'Bonus',
      bonusDesc: 'Up to +50 for speed',
      powerups: 'Power-ups',
      puShield: 'Shield',
      puSlow: 'Slow motion',
      puX2: 'x2 multiplier',
      puGhost: 'Ghost',
      puMagnet: 'Magnet',
      puShrink: 'Shrink',
      puFreeze: 'Freeze',
      about: 'About',
      developer: 'Developer',
      builtWith: 'HTML5 · CSS3 · Canvas · Web Audio. No frameworks.',
      visits: 'visits',
      madeBy: 'Made by',
      adLabel: 'Advertising',
      up: 'Up',
      down: 'Down',
      left: 'Left',
      right: 'Right',
      canvasLevel: 'LEVEL {n}',
      canvasStage: 'STAGE {n}',
      slowShort: 'SLOW',
      x2Short: 'x2',
      shieldShort: 'SHIELD',
      ghostShort: 'GHOST',
      magnetShort: 'MAGNET',
      shrinkShort: 'SHRINK',
      freezeShort: 'FREEZE',
      perfectBonus: 'PERFECT! +50',
      comboChip: 'COMBO x{n}',
      objectiveChip: 'STAGE {n} · {current}/{target}',

      options: 'Options',
      resumeRun: 'Resume run',
      discardRun: 'Discard',
      tutorialLink: 'How to play?',
      tutorialTitle: 'How to play',
      tutorialMoveTitle: 'Move',
      tutorialMoveDesc: 'Arrows, WASD, D-Pad or swipe on the board.',
      tutorialFoodTitle: 'Eat and grow',
      tutorialFoodDesc: 'Each food scores points and makes the snake longer.',
      tutorialShieldTitle: 'One life and a shield',
      tutorialShieldDesc: 'A crash ends the run unless you are carrying a shield.',
      tutorialItemsTitle: 'Grab the extras',
      tutorialItemsDesc: 'Bonus, shields, slow motion, x2, ghost, magnet, freeze and more.',
      tutorialStart: 'Got it, play!',
      tutorialBack: 'Back',

      tabOptions: 'Options',
      tabAchievements: 'Achievements',
      tabRecords: 'Records',
      tabAbout: 'About',
      close: 'Close',
      groupAudio: 'Audio',
      sfx: 'Sound effects',
      music: 'Music',
      groupFeedback: 'Feedback & accessibility',
      vibration: 'Vibration',
      reduceMotion: 'Reduce motion',
      colorblind: 'Colorblind mode',
      groupAppearance: 'Appearance',
      skin: 'Snake skin',
      skinClassic: 'Classic',
      skinStripe: 'Stripes',
      skinDots: 'Dots',
      skinOutline: 'Outline',
      locked: 'Locked',
      skinUnlock: 'Unlocks with “{name}”',
      groupControls: 'Controls',
      keyPause: 'Pause',
      keyAdd: 'Add key',
      keyPress: 'Press a key…',
      keyReset: 'Reset controls',
      gamepad: 'Gamepad',
      gamepadConnected: 'Connected',
      gamepadDisconnected: 'Not detected',
      groupPrivacy: 'Privacy & ads',
      consentLabel: 'Ad consent',
      consentGranted: 'Granted',
      consentDenied: 'Denied',
      consentPending: 'Pending',
      consentAccept: 'Accept',
      consentReject: 'Reject',
      privacyPolicy: 'Privacy policy',
      groupData: 'Data',
      resetProgress: 'Reset progress',
      resetConfirm: 'Delete records, achievements and settings? This cannot be undone.',
      savedRun: 'Saved run',
      clearSaved: 'Delete saved run',
      adsNotConfigured: 'Ads not configured',

      achievementUnlocked: 'Achievement unlocked!',
      achFirstBite: 'First bite',
      achFirstBiteDesc: 'Eat your first food.',
      achScore100: 'Century',
      achScore100Desc: 'Score 100 points.',
      achScore500: 'Veteran snake',
      achScore500Desc: 'Score 500 points.',
      achLevel5: 'Level 5',
      achLevel5Desc: 'Reach level 5.',
      achCombo5: 'On a roll',
      achCombo5Desc: 'Reach a x5 combo.',
      achBonus50: 'Perfect bonus',
      achBonus50Desc: 'Collect a 50-point bonus.',
      achPhase3: 'Explorer',
      achPhase3Desc: 'Reach stage 3 in campaign.',
      achSurvivor: 'Survivor',
      achSurvivorDesc: 'Play for 5 minutes in one run.',
      achCollector: 'Collector',
      achCollectorDesc: 'Collect 5 power-ups in one run.',
      achDaily: 'Daily routine',
      achDailyDesc: 'Complete a daily challenge.',

      recordsHint: 'Top 5 by mode and speed.',
      recordsEmpty: 'No runs yet.',
      recordsMode: 'Mode',
      recordsSpeed: 'Speed',
      recordsDaily: 'Daily challenge',
      dailyBest: "Today's best: {n}",

      aboutText: 'SnakeStim is a modern Snake with a shield, combos, power-ups, mazes, a daily challenge and a retro LCD look.',
      version: 'Version',
      contact: 'Contact',
      viewSite: 'Developer website',

      consentText: 'We use local storage for your progress and an anonymous visit counter. Ads, if shown, may use cookies. Do you accept?',
      consentMore: 'More information'
    }
  };

  var current = 'es';

  function safeGet(key) {
    try { return global.localStorage.getItem(key); } catch (error) { return null; }
  }

  function safeSet(key, value) {
    try { global.localStorage.setItem(key, value); } catch (error) { /* almacenamiento no disponible */ }
  }

  function detect() {
    var saved = safeGet(STORAGE_KEY);
    if (saved === 'es' || saved === 'en') return saved;
    var nav = (global.navigator && global.navigator.language ? global.navigator.language : 'en').toLowerCase();
    return nav.indexOf('es') === 0 ? 'es' : 'en';
  }

  function t(key, vars) {
    var primary = DICT[current] || DICT.en;
    var value = primary[key];
    if (value === undefined) value = DICT.en[key];
    if (value === undefined) value = key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        value = value.split('{' + name + '}').join(String(vars[name]));
      });
    }
    return value;
  }

  function apply(root) {
    root = root || document;
    var nodes = root.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }
    nodes = root.querySelectorAll('[data-i18n-aria]');
    for (var j = 0; j < nodes.length; j++) {
      nodes[j].setAttribute('aria-label', t(nodes[j].getAttribute('data-i18n-aria')));
    }
    nodes = root.querySelectorAll('[data-i18n-title]');
    for (var k = 0; k < nodes.length; k++) {
      nodes[k].setAttribute('title', t(nodes[k].getAttribute('data-i18n-title')));
    }
    document.documentElement.lang = current;
    document.title = 'SnakeStim · ' + t('tagline');
  }

  function setLang(lang, options) {
    current = lang === 'en' ? 'en' : 'es';
    if (!options || options.persist !== false) safeSet(STORAGE_KEY, current);
    apply();
    document.dispatchEvent(new CustomEvent('snakestim:lang', { detail: { lang: current } }));
    return current;
  }

  function init() {
    current = detect();
    apply();
    return current;
  }

  function locale() {
    return current === 'es' ? 'es-ES' : 'en-US';
  }

  global.I18n = {
    t: t,
    apply: apply,
    setLang: setLang,
    init: init,
    detect: detect,
    locale: locale,
    get lang() { return current; },
    dictionary: DICT
  };
})(window);
