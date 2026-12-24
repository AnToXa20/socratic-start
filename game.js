(() => {
  'use strict';

  const GAME_TITLE = 'Сократический старт';
  const VERSION = '1.0.0';
  const STAGE_W = 1280;
  const STAGE_H = 720;
  const FIXED_DT = 1 / 120;
  const GRAVITY = 2200;
  const CAMERA_ANCHOR_X = 320;
  const PLAYER = {
    startX: 100,
    startFeetY: 560,
    speed: 300,
    jumpVelocity: -820,
    coyoteTime: 0.14,
    jumpBufferTime: 0.22,
    maxFall: 1300,
    catchDx: 46,
    catchDy: 80,
    fallY: 820,
  };
  const VICTIM = {
    startOffsetX: 60,
    speed: 300,
    airSpeedFactor: 0.95,
    complexSpeedFactor: 0.98,
    jumpLead: 12,
    jumpVelocity: -820,
    maxFall: 1300,
    escapeMargin: 24,
  };
  const PLATFORM_KINDS = {
    roof: { width: 380, artRefX: 0, artRefY: 560, complex: false },
    columns: { width: 175, artRefX: 445, artRefY: 520, complex: false },
    statue: { width: 185, artRefX: 700, artRefY: 540, complex: true },
    arches: { width: 470, artRefX: 970, artRefY: 530, complex: true },
  };
  const PLATFORM_ORDER = ['columns', 'statue', 'arches', 'roof'];
  const PLATFORM_TOPS = [500, 520, 540, 560];
  const PLATFORM_GAP_MIN = 75;
  const PLATFORM_GAP_MAX = 105;
  const JUMP_BASE = 10;
  const MISSION_REWARD = 50;
  const SPEED_TARGET = 70;
  const SPEED_BONUS_MAX = 60;
  const FAST_TIME = 60;

  const MISSIONS = [
    {
      id: 'doubt',
      name: 'Сомневайся',
      target: 3,
      badge: 'seeker',
      takeaway:
        'Хороший вопрос сильнее готового ответа. Начните с того, что вас удивляет, — и обучение превратится в исследование.',
    },
    {
      id: 'explore',
      name: 'Исследуй',
      target: 6,
      badge: 'explorer',
      takeaway:
        'Проверяйте идеи на прочность: смотрите на факты, контекст и альтернативы. Так знание становится вашим.',
    },
    {
      id: 'act',
      name: 'Действуй',
      target: null,
      badge: 'dialogue',
      takeaway:
        'Знание становится навыком, когда вы делаете маленький шаг. Первый шаг уже сделан — впереди вводный урок.',
    },
  ];

  const BADGES = {
    seeker: {
      title: 'Первый вопрос',
      description: 'Завершить миссию «Сомневайся»',
      icon: '?',
    },
    explorer: {
      title: 'Исследователь',
      description: 'Завершить миссию «Исследуй»',
      icon: '⌕',
    },
    dialogue: {
      title: 'Диалог состоялся',
      description: 'Догнать афинянина',
      icon: '↔',
    },
    streak5: {
      title: 'Серия 5',
      description: '5 прыжков подряд без падения',
      icon: '5',
    },
    streak10: {
      title: 'Серия 10',
      description: '10 прыжков подряд без падения',
      icon: '10',
    },
    fast: {
      title: 'На скорости',
      description: 'Пройти все миссии быстрее 60 секунд',
      icon: '↯',
    },
  };
  const BADGE_ORDER = [
    'seeker',
    'explorer',
    'dialogue',
    'streak5',
    'streak10',
    'fast',
  ];

  const BUBBLE_BASE = {
    duration: 2.6,
    maxTextWidth: 300,
    minWidth: 220,
    padX: 18,
    padTop: 14,
    padBottom: 12,
    labelHeight: 13,
    labelGap: 6,
    lineHeight: 21,
    tailHeight: 14,
    headOffset: 156,
    lineFontSize: 15,
    labelFontSize: 9,
    labelLetterSpacing: 1.2,
    topMin: 8,
    font: '600 15px Georgia, "Times New Roman", serif',
  };
  const BUBBLE_PORTRAIT = {
    ...BUBBLE_BASE,
    maxTextWidth: 340,
    minWidth: 270,
    padX: 20,
    padTop: 15,
    padBottom: 14,
    labelHeight: 15,
    labelGap: 7,
    lineHeight: 30,
    tailHeight: 16,
    lineFontSize: 23,
    labelFontSize: 12,
    labelLetterSpacing: 1.3,
    topMin: 14,
    font: '600 23px Georgia, "Times New Roman", serif',
  };
  let BUBBLE = { ...BUBBLE_BASE };
  const QUOTES = [
    { id: 'q1', text: 'Я знаю, что ничего не знаю.' },
    { id: 'q2', text: 'Познай самого себя.' },
    { id: 'q3', text: 'В споре рождается истина.' },
    { id: 'q4', text: 'Мудрость начинается с удивления.' },
    { id: 'q5', text: 'Неисследованная жизнь не стоит того, чтобы жить.' },
    { id: 'q6', text: 'Я ем, чтобы жить, а не живу, чтобы есть.' },
    { id: 'q7', text: 'Добродетель есть знание.' },
    { id: 'q8', text: 'Никто не делает зла по своей воле.' },
    { id: 'q9', text: 'Лучше терпеть несправедливость, чем совершать её.' },
    { id: 'q10', text: 'Не делай другим того, чего не желаешь себе.' },
    { id: 'q11', text: 'Кто хочет — ищет способ, кто не хочет — ищет причину.' },
    { id: 'q12', text: 'Я не афинянин, я гражданин мира.' },
    { id: 'q13', text: 'Одно благо — знание, одно зло — невежество.' },
    { id: 'q14', text: 'Не стыдно не знать, стыдно не учиться.' },
    { id: 'q15', text: 'Я не могу научить, я могу лишь заставить думать.' },
    { id: 'q16', text: 'Здоровье — не всё, но всё без здоровья — ничто.' },
    { id: 'q17', text: 'Не жизнь, а хорошая жизнь — вот что главное.' },
    { id: 'q18', text: 'Хороший человек не может потерпеть вреда.' },
    { id: 'q19', text: 'Сколько всего, без чего я могу обойтись!' },
    { id: 'q20', text: 'Понять вопрос — уже половина ответа.' },
    { id: 'q21', text: 'Чтобы найти себя, думай сам.' },
    { id: 'q22', text: 'Кто не доволен малым, не будет доволен и большим.' },
    { id: 'q23', text: 'Два уха и один язык: слушай больше, говори меньше.' },
    { id: 'q24', text: 'Красота — это кратковременная тирания.' },
    { id: 'q25', text: 'Будь тем, кем хочешь казаться.' },
    { id: 'q26', text: 'Лучше умереть, чем жить неправедно.' },
  ];
  const RECORD_KEY = 'socratic-start.record.v1';
  const SOUND_KEY = 'socratic-start.sound.v1';
  const EVENTS_KEY = 'socratic-start.events.v1';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';
  const params = new URLSearchParams(window.location.search);

  const dom = {
    body: document.body,
    stage: document.getElementById('stage'),
    scene: document.getElementById('scene'),
    layerBg: document.getElementById('layer-bg'),
    layerPlatforms: document.getElementById('layer-platforms'),
    layerCharacters: document.getElementById('layer-characters'),
    socrates: document.getElementById('socrates'),
    victim: document.getElementById('victim'),
    bubble: document.getElementById('quote-bubble'),
    hud: document.getElementById('hud'),
    hudScore: document.getElementById('hud-score'),
    hudStreak: document.getElementById('hud-streak'),
    hudTime: document.getElementById('hud-time'),
    btnPause: document.getElementById('btn-pause'),
    btnSound: document.getElementById('btn-sound'),
    missionBar: document.getElementById('mission-bar'),
    missionCaption: document.getElementById('mission-caption'),
    missionProgressLabel: document.getElementById('mission-progress-label'),
    missionProgress: document.getElementById('mission-progress'),
    missionProgressFill: document.getElementById('mission-progress-fill'),
    missionSteps: [...document.querySelectorAll('[data-mission-step]')],
    introSteps: [...document.querySelectorAll('[data-intro-step]')],
    coachTip: document.getElementById('coach-tip'),
    floatLayer: document.getElementById('float-layer'),
    toastLayer: document.getElementById('toast-layer'),
    confettiLayer: document.getElementById('confetti-layer'),
    modalStart: document.getElementById('modal-start'),
    modalPause: document.getElementById('modal-pause'),
    modalMission: document.getElementById('modal-mission'),
    modalResult: document.getElementById('modal-result'),
    btnStart: document.getElementById('btn-start'),
    startRecord: document.getElementById('start-record'),
    btnResume: document.getElementById('btn-resume'),
    btnRestartPause: document.getElementById('btn-restart-pause'),
    btnMenuPause: document.getElementById('btn-menu-pause'),
    missionCard: document.getElementById('mission-card'),
    missionModalEyebrow: document.getElementById('mission-modal-eyebrow'),
    missionModalTitle: document.getElementById('mission-modal-title'),
    missionModalTakeaway: document.getElementById('mission-modal-takeaway'),
    missionModalBadgeIcon: document.getElementById('mission-modal-badge-icon'),
    missionModalBadgeTitle: document.getElementById('mission-modal-badge-title'),
    missionModalThoughts: document.getElementById('mission-modal-thoughts'),
    missionModalBonus: document.getElementById('mission-modal-bonus'),
    missionModalScore: document.getElementById('mission-modal-score'),
    missionModalNextNote: document.getElementById('mission-modal-next-note'),
    btnNextMission: document.getElementById('btn-next-mission'),
    resultCard: document.getElementById('result-card'),
    resultEyebrow: document.getElementById('result-eyebrow'),
    resultTitle: document.getElementById('result-title'),
    resultMessage: document.getElementById('result-message'),
    resultScore: document.getElementById('result-score'),
    resultTime: document.getElementById('result-time'),
    resultStreak: document.getElementById('result-streak'),
    resultBest: document.getElementById('result-best'),
    resultBreakdown: document.getElementById('result-breakdown'),
    resultBadgesWrap: document.getElementById('result-badges-wrap'),
    resultBadgesTitle: document.querySelector('#result-badges-wrap .result-badges-title'),
    resultBadges: document.getElementById('result-badges'),
    resultWinExtra: document.getElementById('result-win-extra'),
    resultReward: document.getElementById('result-reward'),
    leadForm: document.getElementById('lead-form'),
    leadEmail: document.getElementById('lead-email'),
    leadSubmit: document.getElementById('lead-submit'),
    formNote: document.getElementById('form-note'),
    leadSuccess: document.getElementById('lead-success'),
    btnReplay: document.getElementById('btn-replay'),
    btnMenu: document.getElementById('btn-menu'),
    touchJump: document.getElementById('touch-jump'),
  };

  // Подключаем полуреалистичных персонажей из characters.js.
  if (window.GAME_CHARACTERS) {
    dom.victim.innerHTML = window.GAME_CHARACTERS.victim || '';
    dom.socrates.innerHTML = window.GAME_CHARACTERS.socrates || '';
  }

  const shadows = {
    victim: makeSvg('ellipse', {
      id: 'shadow-victim',
      cx: 0,
      cy: 0,
      rx: 26,
      ry: 7,
      fill: '#1b2a2d',
      opacity: 0,
    }),
    socrates: makeSvg('ellipse', {
      id: 'shadow-socrates',
      cx: 0,
      cy: 0,
      rx: 28,
      ry: 7,
      fill: '#1b2a2d',
      opacity: 0,
    }),
  };
  dom.layerCharacters.insertBefore(shadows.victim, dom.victim);
  dom.layerCharacters.insertBefore(shadows.socrates, dom.victim);

  const limbs = {
    socrates: {
      legBackHip: dom.socrates.querySelector('.leg-back.hip'),
      legBackKnee: dom.socrates.querySelector('.leg-back.knee'),
      legBackFoot: dom.socrates.querySelector('.leg-back.foot'),
      legFrontHip: dom.socrates.querySelector('.leg-front.hip'),
      legFrontKnee: dom.socrates.querySelector('.leg-front.knee'),
      legFrontFoot: dom.socrates.querySelector('.leg-front.foot'),
      armBackShoulder: dom.socrates.querySelector('.arm-back.shoulder'),
      armBackElbow: dom.socrates.querySelector('.arm-back.elbow'),
      armFrontShoulder: dom.socrates.querySelector('.arm-front.shoulder'),
      armFrontElbow: dom.socrates.querySelector('.arm-front.elbow'),
    },
    victim: {
      legBackHip: dom.victim.querySelector('.leg-back.hip'),
      legBackKnee: dom.victim.querySelector('.leg-back.knee'),
      legBackFoot: dom.victim.querySelector('.leg-back.foot'),
      legFrontHip: dom.victim.querySelector('.leg-front.hip'),
      legFrontKnee: dom.victim.querySelector('.leg-front.knee'),
      legFrontFoot: dom.victim.querySelector('.leg-front.foot'),
      armBackShoulder: dom.victim.querySelector('.arm-back.shoulder'),
      armBackElbow: dom.victim.querySelector('.arm-back.elbow'),
      armFrontShoulder: dom.victim.querySelector('.arm-front.shoulder'),
      armFrontElbow: dom.victim.querySelector('.arm-front.elbow'),
    },
  };

  preparePlatformArt();
  const bubbleNodes = buildBubbleNodes();
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');

  let phase = 'start';
  let time = 0;
  let jumps = 0;
  let missionJumps = 0;
  let quotesShown = 0;
  let attempts = 0;
  let score = 0;
  let streak = 0;
  let maxStreak = 0;
  let missionIndex = 0;
  let missionStartGap = 0;
  let missionStartedAt = 0;
  let missionScores = [];
  let earnedBadges = [];
  let scoreParts = { jumps: 0, missions: 0, speed: 0 };
  let bestRecord = readRecord();
  let soundOn = readSoundOn();
  let audioCtx = null;
  let newRecordRun = false;
  let cameraX = 0;
  let player = createPlayer();
  let victim = createVictim();
  let platforms = [];
  let platformRng;
  let nextPlatformId = 0;
  let nextTypeIndex = 1;
  let keys = new Set();
  let jumpBuffer = 0;
  let coyote = PLAYER.coyoteTime;
  let playerDir = 0;
  let walk = { socrates: 0, victim: 0 };
  let accumulator = 0;
  let lastFrame = performance.now();
  let lastQuoteIndex = -1;
  let quoteBag = [];
  let rngSeed = getInitialSeed();
  let rng = mulberry32(rngSeed);
  let platformSeed = platformSeedFor(0);
  let viewWidth = STAGE_W;
  let cameraAnchor = CAMERA_ANCHOR_X;
  let backgroundShift = 0;
  let portraitMode = false;
  let bubbleState = {
    visible: false,
    ttl: 0,
    quote: null,
    width: 0,
    height: 0,
    lines: [],
  };

  const analytics = {
    events: [],
    add(type, data = {}) {
      const event = {
        type,
        ts: new Date().toISOString(),
        ...data,
      };
      this.events.push(event);
      if (this.events.length > 500) this.events.shift();
      try {
        const raw = JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]');
        const stored = Array.isArray(raw) ? raw : [];
        stored.push(event);
        localStorage.setItem(EVENTS_KEY, JSON.stringify(stored.slice(-250)));
      } catch (_) {
        // localStorage может быть недоступен в приватном режиме или при file://.
      }
      window.dispatchEvent(new CustomEvent('socratic-start:event', { detail: event }));
    },
    clear() {
      this.events.length = 0;
      try {
        localStorage.removeItem(EVENTS_KEY);
      } catch (_) {
        // ignore
      }
    },
  };

  // ---------- Звук (Web Audio, без внешних файлов) ----------

  function ensureAudio() {
    if (!soundOn) return null;
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return null;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function tone(freq, duration = 0.12, type = 'sine', volume = 0.05, delay = 0) {
    if (!soundOn || !audioCtx) return;
    try {
      const start = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.025);
    } catch (_) {
      // звук — необязательная часть интерфейса
    }
  }

  function sfx(name) {
    if (!soundOn || !audioCtx) return;
    switch (name) {
      case 'jump':
        tone(520, 0.09, 'triangle', 0.045);
        tone(720, 0.11, 'triangle', 0.035, 0.055);
        break;
      case 'badge':
        tone(660, 0.1, 'sine', 0.045);
        tone(880, 0.12, 'sine', 0.045, 0.09);
        tone(1100, 0.19, 'sine', 0.04, 0.18);
        break;
      case 'mission':
        tone(523, 0.13, 'triangle', 0.05);
        tone(659, 0.14, 'triangle', 0.045, 0.11);
        tone(784, 0.22, 'triangle', 0.04, 0.23);
        break;
      case 'win':
        [523, 659, 784, 1047].forEach((f, i) =>
          tone(f, 0.25, 'triangle', 0.05, i * 0.13),
        );
        tone(1319, 0.45, 'sine', 0.035, 0.55);
        break;
      case 'lose':
        tone(330, 0.16, 'triangle', 0.045);
        tone(247, 0.18, 'triangle', 0.04, 0.14);
        tone(196, 0.32, 'triangle', 0.035, 0.3);
        break;
      case 'start':
        tone(392, 0.12, 'triangle', 0.045);
        tone(523, 0.18, 'triangle', 0.045, 0.11);
        break;
      case 'click':
        tone(380, 0.05, 'sine', 0.03);
        break;
      default:
        break;
    }
  }

  function updateSoundButton() {
    if (!dom.btnSound) return;
    dom.btnSound.setAttribute('aria-pressed', String(soundOn));
    dom.btnSound.setAttribute('aria-label', soundOn ? 'Выключить звук' : 'Включить звук');
    dom.btnSound.title = soundOn ? 'Звук включён' : 'Звук выключен';
  }

  function toggleSound() {
    soundOn = !soundOn;
    writeSoundOn();
    updateSoundButton();
    if (soundOn) {
      ensureAudio();
      sfx('click');
    }
    analytics.add('sound_toggle', { enabled: soundOn });
  }

  // ---------- Запись лучшего результата ----------

  function defaultRecord() {
    return { bestScore: 0, bestTime: null, bestStreak: 0, badges: [], runs: 0, wins: 0 };
  }

  function readRecord() {
    try {
      const raw = JSON.parse(localStorage.getItem(RECORD_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return defaultRecord();
      const record = defaultRecord();
      record.bestScore = Number.isFinite(raw.bestScore)
        ? Math.max(0, Math.floor(raw.bestScore))
        : 0;
      record.bestTime =
        Number.isFinite(raw.bestTime) && raw.bestTime > 0 ? Number(raw.bestTime) : null;
      record.bestStreak = Number.isFinite(raw.bestStreak)
        ? Math.max(0, Math.floor(raw.bestStreak))
        : 0;
      record.badges = Array.isArray(raw.badges)
        ? [...new Set(raw.badges.filter((id) => BADGES[id]))]
        : [];
      record.runs = Number.isFinite(raw.runs) ? Math.max(0, Math.floor(raw.runs)) : 0;
      record.wins = Number.isFinite(raw.wins) ? Math.max(0, Math.floor(raw.wins)) : 0;
      return record;
    } catch (_) {
      return defaultRecord();
    }
  }

  function writeRecord() {
    try {
      localStorage.setItem(RECORD_KEY, JSON.stringify(bestRecord));
    } catch (_) {
      // ignore
    }
  }

  function readSoundOn() {
    try {
      const raw = localStorage.getItem(SOUND_KEY);
      return raw === null ? true : raw === '1';
    } catch (_) {
      return true;
    }
  }

  function writeSoundOn() {
    try {
      localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0');
    } catch (_) {
      // ignore
    }
  }

  function formatTime(seconds) {
    const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    return `${safe.toFixed(1).replace('.', ',')} с`;
  }

  function updateRecordLabels() {
    if (dom.startRecord) {
      if (bestRecord.bestScore > 0) {
        dom.startRecord.innerHTML =
          `Ваш рекорд: <strong>${bestRecord.bestScore}</strong> очков · ` +
          `<strong>${formatTime(bestRecord.bestTime || 0)}</strong> · ` +
          `бейджи ${bestRecord.badges.length}/${BADGE_ORDER.length}`;
      } else {
        dom.startRecord.textContent = 'Первый запуск — установите свой рекорд.';
      }
    }
    if (dom.resultBest) {
      dom.resultBest.textContent = bestRecord.bestScore > 0 ? String(bestRecord.bestScore) : '—';
    }
  }

  // ---------- Вспомогательные функции ----------

  function createPlayer() {
    return {
      x: PLAYER.startX,
      feetY: PLAYER.startFeetY,
      vy: 0,
      onGround: true,
      platform: null,
      frozen: false,
    };
  }

  function createVictim() {
    return {
      x: 0,
      feetY: 520,
      vy: 0,
      onGround: true,
      platform: null,
      frozen: false,
    };
  }

  function getInitialSeed() {
    const fromUrl = params.get('seed');
    if (fromUrl !== null) {
      const parsed = Number.parseInt(fromUrl, 10);
      if (Number.isFinite(parsed)) return parsed >>> 0;
    }
    return Date.now() >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function random() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function platformSeedFor(index) {
    return (rngSeed ^ 0x9e3779b9 ^ Math.imul(index + 1, 0x85ebca6b)) >>> 0;
  }

  function round(value, digits = 3) {
    const k = 10 ** digits;
    return Math.round(value * k) / k;
  }

  function makeSvg(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) {
      node.setAttribute(key, String(value));
    }
    return node;
  }

  // ---------- Мир и платформы ----------

  function preparePlatformArt() {
    const artIds = [
      'platform-roof',
      'platform-columns',
      'platform-statue',
      'platform-arches',
    ];
    const platformDefs = document.createElementNS(SVG_NS, 'defs');
    platformDefs.id = 'platform-art-defs';
    for (const id of artIds) {
      const node = document.getElementById(id);
      if (node) platformDefs.appendChild(node);
    }
    dom.scene.appendChild(platformDefs);
    dom.layerPlatforms.replaceChildren();
  }

  function createPlatformElement(platform) {
    const kind = PLATFORM_KINDS[platform.type];
    const element = createSvgUse(platform.type);
    element.setAttribute(
      'transform',
      `translate(${(platform.x1 - kind.artRefX).toFixed(2)} ${(platform.top - kind.artRefY).toFixed(2)})`,
    );
    element.setAttribute('class', `platform-instance platform-${platform.type}`);
    return element;
  }

  function createSvgUse(type) {
    const element = document.createElementNS(SVG_NS, 'use');
    element.setAttribute('href', `#platform-${type}`);
    element.setAttributeNS(XLINK_NS, 'xlink:href', `#platform-${type}`);
    return element;
  }

  function addPlatform(type, x1, top) {
    const kind = PLATFORM_KINDS[type];
    const platform = {
      id: nextPlatformId++,
      type,
      x1,
      x2: x1 + kind.width,
      top,
      el: null,
    };
    platform.el = createPlatformElement(platform);
    dom.layerPlatforms.appendChild(platform.el);
    platforms.push(platform);
    return platform;
  }

  function nextGap() {
    return (
      PLATFORM_GAP_MIN + Math.floor(platformRng() * (PLATFORM_GAP_MAX - PLATFORM_GAP_MIN + 1))
    );
  }

  function addGeneratedPlatform() {
    const previous = platforms[platforms.length - 1];
    const type = PLATFORM_ORDER[nextTypeIndex % PLATFORM_ORDER.length];
    nextTypeIndex += 1;
    const top = PLATFORM_TOPS[Math.floor(platformRng() * PLATFORM_TOPS.length)];
    return addPlatform(type, previous.x2 + nextGap(), top);
  }

  function resetPlatforms() {
    dom.layerPlatforms.replaceChildren();
    platforms = [];
    nextPlatformId = 0;
    nextTypeIndex = 1;
    platformRng = mulberry32(platformSeed);
    addPlatform('roof', 0, 560);
    const firstExtra = addPlatform('columns', 380 + nextGap(), 520);
    ensurePlatformsAhead();
    return firstExtra;
  }

  function ensurePlatformsAhead() {
    const targetX = cameraX + STAGE_W + 900;
    let guard = 0;
    while (platforms.length === 0 || platforms[platforms.length - 1].x2 < targetX) {
      addGeneratedPlatform();
      guard += 1;
      if (guard > 10000) break;
    }
  }

  function prunePlatforms() {
    const cutoff = cameraX - 700;
    while (platforms.length > 2) {
      const first = platforms[0];
      if (first.x2 >= cutoff) break;
      if (first === player.platform || first === victim.platform) break;
      if (first.el && first.el.parentNode) first.el.remove();
      platforms.shift();
    }
  }

  function findPlatformBelow(x, feetY) {
    let best = null;
    for (const platform of platforms) {
      if (x < platform.x1 || x > platform.x2) continue;
      if (platform.top < feetY - 0.1) continue;
      if (!best || platform.top < best.top) best = platform;
    }
    return best;
  }

  // ---------- Облачко с мыслью ----------

  function buildBubbleNodes() {
    const group = dom.bubble;
    const tail = makeSvg('path', {
      fill: '#fff8e8',
      stroke: '#3a2d1e',
      'stroke-width': '2.5',
      'stroke-linejoin': 'round',
    });
    const rect = makeSvg('rect', {
      x: 0,
      y: 0,
      fill: '#fff8e8',
      stroke: '#3a2d1e',
      'stroke-width': '2.5',
    });
    const inner = makeSvg('rect', {
      x: 4,
      y: 4,
      fill: 'none',
      stroke: '#d6bd8d',
      'stroke-width': '1.2',
      opacity: '0.9',
    });
    const label = makeSvg('text', {
      x: BUBBLE.padX,
      y: BUBBLE.padTop + BUBBLE.labelFontSize,
      fill: '#a2653c',
      'font-family': '"Segoe UI", system-ui, sans-serif',
      'font-size': String(BUBBLE.labelFontSize),
      'font-weight': '800',
      'letter-spacing': String(BUBBLE.labelLetterSpacing),
    });
    label.textContent = 'СОКРАТ';
    const linesGroup = makeSvg('g');
    group.append(tail, rect, inner, label, linesGroup);
    return { group, tail, rect, inner, label, linesGroup };
  }

  function wrapText(text, maxWidth) {
    if (!measureCtx) return [text];
    measureCtx.font = BUBBLE.font;
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (!current || measureCtx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines.length ? lines : [''];
  }

  function buildBubble(quote) {
    const lines = wrapText(quote.text, BUBBLE.maxTextWidth);
    measureCtx.font = BUBBLE.font;
    const maxLineWidth = Math.max(
      BUBBLE.minWidth - BUBBLE.padX * 2,
      ...lines.map((line) => measureCtx.measureText(line).width),
    );
    const width = Math.max(BUBBLE.minWidth, Math.ceil(maxLineWidth + BUBBLE.padX * 2));
    const height =
      BUBBLE.padTop +
      BUBBLE.labelHeight +
      BUBBLE.labelGap +
      lines.length * BUBBLE.lineHeight +
      BUBBLE.padBottom;

    bubbleState.width = width;
    bubbleState.height = height;
    bubbleState.lines = lines;
    bubbleState.quote = quote;

    bubbleNodes.rect.setAttribute('width', width);
    bubbleNodes.rect.setAttribute('height', height);
    const corner = portraitMode ? 22 : 17;
    bubbleNodes.rect.setAttribute('rx', corner);
    bubbleNodes.rect.setAttribute('ry', corner);
    bubbleNodes.inner.setAttribute('width', width - 8);
    bubbleNodes.inner.setAttribute('height', height - 8);
    bubbleNodes.inner.setAttribute('rx', corner - 4);
    bubbleNodes.inner.setAttribute('ry', corner - 4);
    bubbleNodes.label.setAttribute('x', BUBBLE.padX);
    bubbleNodes.label.setAttribute('y', BUBBLE.padTop + BUBBLE.labelFontSize);
    bubbleNodes.label.setAttribute('font-size', String(BUBBLE.labelFontSize));
    bubbleNodes.label.setAttribute('letter-spacing', String(BUBBLE.labelLetterSpacing));
    bubbleNodes.linesGroup.replaceChildren();
    const firstBaseline =
      BUBBLE.padTop + BUBBLE.labelHeight + BUBBLE.labelGap + BUBBLE.lineFontSize;
    lines.forEach((line, index) => {
      const textNode = makeSvg('text', {
        x: BUBBLE.padX,
        y: firstBaseline + index * BUBBLE.lineHeight,
        fill: '#30281d',
        'font-family': 'Georgia, "Times New Roman", serif',
        'font-size': String(BUBBLE.lineFontSize),
        'font-weight': '600',
      });
      textNode.textContent = line;
      bubbleNodes.linesGroup.append(textNode);
    });
    bubbleNodes.group.setAttribute('visibility', 'visible');
    bubbleState.visible = true;
    bubbleState.ttl = BUBBLE.duration;
    positionBubble();
  }

  function hideBubble() {
    bubbleState.visible = false;
    bubbleState.ttl = 0;
    bubbleState.quote = null;
    bubbleState.lines = [];
    bubbleNodes.group.setAttribute('visibility', 'hidden');
  }

  function positionBubble() {
    if (!bubbleState.visible || !bubbleState.quote) return;
    const width = bubbleState.width;
    const height = bubbleState.height;
    const screenHeadX = player.x - cameraX;
    const screenLeft = Math.max(
      10,
      Math.min(viewWidth - width - 10, screenHeadX - width / 2),
    );
    const left = cameraX + screenLeft;
    const headTop = player.feetY - BUBBLE.headOffset;
    const top = Math.max(BUBBLE.topMin, headTop - (height + BUBBLE.tailHeight + 4));
    bubbleNodes.group.setAttribute(
      'transform',
      `translate(${left.toFixed(1)} ${top.toFixed(1)})`,
    );
    const tailX = Math.max(22, Math.min(width - 22, player.x - left));
    bubbleNodes.tail.setAttribute(
      'd',
      `M ${(tailX - 10).toFixed(1)} ${(height - 1).toFixed(1)} ` +
        `L ${(tailX + 10).toFixed(1)} ${(height - 1).toFixed(1)} ` +
        `L ${tailX.toFixed(1)} ${(height + BUBBLE.tailHeight).toFixed(1)} Z`,
    );
  }

  function applyBubbleVariant() {
    const wasVisible = bubbleState.visible;
    const activeQuote = bubbleState.quote;
    const remainingTtl = bubbleState.ttl;
    BUBBLE = portraitMode ? { ...BUBBLE_PORTRAIT } : { ...BUBBLE_BASE };
    bubbleNodes.label.setAttribute('font-size', String(BUBBLE.labelFontSize));
    bubbleNodes.label.setAttribute('letter-spacing', String(BUBBLE.labelLetterSpacing));
    if (wasVisible && activeQuote) {
      buildBubble(activeQuote);
      bubbleState.ttl = remainingTtl;
    }
  }

  function refreshViewport(options = {}) {
    const rect = dom.stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const aspect = rect.width / rect.height;
    const contentAspect = STAGE_W / STAGE_H;
    const nextPortrait = aspect < contentAspect - 0.02;
    const nextViewWidth = nextPortrait ? STAGE_H * aspect : STAGE_W;
    const nextAnchor = nextPortrait
      ? Math.max(90, Math.min(160, nextViewWidth * 0.2))
      : CAMERA_ANCHOR_X;
    const nextBackgroundShift = nextPortrait ? Math.max(0, 1100 - nextViewWidth) : 0;

    portraitMode = nextPortrait;
    viewWidth = nextViewWidth;
    cameraAnchor = nextAnchor;
    backgroundShift = nextBackgroundShift;
    dom.scene.setAttribute(
      'preserveAspectRatio',
      portraitMode ? 'xMinYMid slice' : 'xMidYMid meet',
    );
    applyBubbleVariant();

    if (phase !== 'start') {
      const gap = Math.max(0, victim.x - player.x);
      const maxPlayerLayer = viewWidth - gap - 48;
      if (player.x - cameraX > maxPlayerLayer) {
        cameraX = Math.max(cameraX, player.x - Math.max(40, maxPlayerLayer));
      }
      ensurePlatformsAhead();
    }
    if (options.render !== false) render();
  }

  // ---------- Цитаты ----------

  function refillQuoteBag() {
    const indices = QUOTES.map((_, index) => index);
    for (let index = indices.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(rng() * (index + 1));
      [indices[index], indices[swapIndex]] = [indices[swapIndex], indices[index]];
    }
    if (indices.length > 1 && indices[0] === lastQuoteIndex) {
      [indices[0], indices[1]] = [indices[1], indices[0]];
    }
    quoteBag = indices;
  }

  function pickQuoteIndex() {
    if (quoteBag.length === 0) refillQuoteBag();
    const index = quoteBag.shift();
    lastQuoteIndex = index;
    return index;
  }

  function triggerQuote() {
    const index = pickQuoteIndex();
    const quote = QUOTES[index];
    quotesShown += 1;
    buildBubble(quote);
    analytics.add('quote_shown', {
      quoteId: quote.id,
      text: quote.text,
      jumpNumber: jumps,
      mission: missionIndex + 1,
    });
  }

  // ---------- Очки, серия и бейджи ----------

  function addScore(points, part) {
    if (!points) return;
    score += points;
    scoreParts[part] = (scoreParts[part] || 0) + points;
  }

  function showToast(icon, kicker, title) {
    if (!dom.toastLayer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    const iconNode = document.createElement('span');
    iconNode.className = 'toast-icon';
    iconNode.textContent = icon;
    const copy = document.createElement('span');
    copy.className = 'toast-copy';
    const small = document.createElement('small');
    small.textContent = kicker;
    const strong = document.createElement('strong');
    strong.textContent = title;
    copy.append(small, strong);
    toast.append(iconNode, copy);
    dom.toastLayer.append(toast);
    window.requestAnimationFrame(() => toast.classList.add('is-in'));
    window.setTimeout(() => {
      toast.classList.remove('is-in');
      window.setTimeout(() => toast.remove(), 240);
    }, 2300);
  }

  function unlockBadge(id, options = {}) {
    const badge = BADGES[id];
    if (!badge || earnedBadges.includes(id)) return false;
    earnedBadges.push(id);
    analytics.add('badge_unlocked', {
      badge: id,
      title: badge.title,
      mission: missionIndex + 1,
    });
    if (!options.silent) {
      showToast(badge.icon, 'Бейдж открыт', badge.title);
      sfx('badge');
    }
    return true;
  }

  function spawnFloatPoints(text) {
    if (!dom.floatLayer) return;
    const el = document.createElement('span');
    el.className = 'float-points';
    const left = Math.max(10, Math.min(90, ((player.x - cameraX + 54) / viewWidth) * 100));
    const top = Math.max(12, Math.min(80, ((player.feetY - 120) / STAGE_H) * 100));
    el.style.left = `${left}%`;
    el.style.top = `${top}%`;
    el.textContent = text;
    dom.floatLayer.append(el);
    window.setTimeout(() => el.remove(), 1050);
  }

  function spawnConfetti() {
    if (!dom.confettiLayer) return;
    dom.confettiLayer.replaceChildren();
    const colors = ['#e8c67c', '#b25738', '#7f9b62', '#f1e6d1', '#d99a62', '#8cb4c2'];
    for (let i = 0; i < 64; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.65}s`;
      piece.style.animationDuration = `${2.2 + Math.random() * 1.1}s`;
      piece.style.setProperty('--drift', `${-80 + Math.random() * 160}px`);
      piece.style.setProperty('--spin', `${360 + Math.random() * 720}deg`);
      piece.style.width = `${6 + Math.random() * 6}px`;
      piece.style.height = `${10 + Math.random() * 8}px`;
      dom.confettiLayer.append(piece);
    }
    window.setTimeout(() => dom.confettiLayer.replaceChildren(), 3900);
  }

  // ---------- Запуск, миссии, состояния ----------

  function resetWorld() {
    cameraX = 0;
    const firstExtra = resetPlatforms();
    const startPlatform = platforms[0];
    player = createPlayer();
    player.x = PLAYER.startX;
    player.feetY = startPlatform.top;
    player.platform = startPlatform;
    victim = createVictim();
    victim.x = firstExtra.x1 + VICTIM.startOffsetX;
    victim.feetY = firstExtra.top;
    victim.platform = firstExtra;
    keys.clear();
    jumpBuffer = 0;
    coyote = PLAYER.coyoteTime;
    playerDir = 0;
    walk = { socrates: 0, victim: 0 };
    quoteBag = [];
    accumulator = 0;
    missionJumps = 0;
    hideBubble();
  }

  function resetRun() {
    time = 0;
    jumps = 0;
    quotesShown = 0;
    score = 0;
    streak = 0;
    maxStreak = 0;
    missionIndex = 0;
    missionStartedAt = 0;
    missionScores = [];
    earnedBadges = [];
    scoreParts = { jumps: 0, missions: 0, speed: 0 };
    newRecordRun = false;
    rng = mulberry32(rngSeed);
    lastQuoteIndex = -1;
    quoteBag = [];
    platformSeed = platformSeedFor(0);
    resetWorld();
    missionStartGap = victim.x - player.x;
  }

  function setPhase(nextPhase) {
    phase = nextPhase;
    dom.body.dataset.phase = phase;
  }

  function showOnlyModal(modalId) {
    for (const modal of [dom.modalStart, dom.modalPause, dom.modalMission, dom.modalResult]) {
      if (modal) modal.classList.toggle('hidden', modal.id !== modalId);
    }
    dom.body.classList.toggle('modal-open', Boolean(modalId));
    let target = null;
    if (modalId === 'modal-pause') target = dom.btnResume;
    else if (modalId === 'modal-mission') target = dom.btnNextMission;
    else if (modalId === 'modal-result') target = dom.btnReplay;
    if (target) {
      window.requestAnimationFrame(() => {
        if (document.activeElement !== target) target.focus({ preventScroll: true });
      });
    } else if (
      document.activeElement &&
      typeof document.activeElement.blur === 'function'
    ) {
      document.activeElement.blur();
    }
  }

  function getMissionProgress() {
    if (missionIndex < 2) {
      return Math.min(1, missionJumps / MISSIONS[missionIndex].target);
    }
    const gap = Math.max(PLAYER.catchDx, victim.x - player.x);
    const start = Math.max(missionStartGap, PLAYER.catchDx + 1);
    return Math.max(0, Math.min(1, 1 - (gap - PLAYER.catchDx) / (start - PLAYER.catchDx)));
  }

  function updateHud() {
    if (dom.hudScore) dom.hudScore.textContent = String(Math.round(score));
    if (dom.hudStreak) dom.hudStreak.textContent = `×${streak}`;
    if (dom.hudTime) dom.hudTime.textContent = formatTime(time);
    const mission = MISSIONS[missionIndex];
    const progress = getMissionProgress();
    const pct = Math.round(progress * 100);
    if (dom.missionCaption) {
      dom.missionCaption.textContent = `Миссия ${missionIndex + 1} из 3 · ${mission.name}`;
    }
    let progressLabel;
    if (missionIndex < 2) {
      progressLabel = `Мысли ${Math.min(missionJumps, mission.target)} / ${mission.target}`;
    } else {
      progressLabel = `Диалог ${pct}%`;
    }
    if (dom.missionProgressLabel) dom.missionProgressLabel.textContent = progressLabel;
    if (dom.missionProgressFill) dom.missionProgressFill.style.width = `${pct}%`;
    if (dom.missionProgress) {
      dom.missionProgress.setAttribute('aria-valuenow', String(pct));
      dom.missionProgress.setAttribute('aria-label', `${mission.name}: ${progressLabel}`);
    }
    dom.missionSteps.forEach((el, index) => {
      el.classList.toggle('is-current', index === missionIndex);
      el.classList.toggle('is-done', index < missionIndex);
    });
    dom.introSteps.forEach((el, index) => {
      el.classList.toggle('is-current', index === missionIndex);
      el.classList.toggle('is-done', index < missionIndex);
    });
  }

  function beginMission(index) {
    missionIndex = index;
    platformSeed = platformSeedFor(index);
    resetWorld();
    missionStartGap = victim.x - player.x;
    missionStartedAt = time;
    setPhase('playing');
    showOnlyModal(null);
    lastFrame = performance.now();
    accumulator = 0;
    if (dom.coachTip) dom.coachTip.classList.toggle('is-hidden', index !== 0 || jumps > 0);
    analytics.add('mission_start', {
      mission: index + 1,
      id: MISSIONS[index].id,
      target: MISSIONS[index].target,
    });
    updateHud();
    render();
  }

  function startGame(source = 'start') {
    attempts += 1;
    ensureAudio();
    sfx('start');
    resetLeadForm();
    resetRun();
    bestRecord.runs = (bestRecord.runs || 0) + 1;
    writeRecord();
    analytics.add('game_start', {
      attempt: attempts,
      source,
      seed: rngSeed,
      platformSeed,
      portrait: portraitMode,
    });
    beginMission(0);
  }

  function restartGame() {
    startGame('restart');
  }

  function nextMission() {
    if (phase !== 'mission') return;
    const next = missionIndex + 1;
    if (next >= MISSIONS.length) return;
    ensureAudio();
    sfx('click');
    beginMission(next);
  }

  function pauseGame() {
    if (phase !== 'playing') return;
    setPhase('paused');
    keys.clear();
    jumpBuffer = 0;
    accumulator = 0;
    analytics.add('pause', { mission: missionIndex + 1 });
    showOnlyModal('modal-pause');
    render();
  }

  function resumeGame() {
    if (phase !== 'paused') return;
    setPhase('playing');
    showOnlyModal(null);
    lastFrame = performance.now();
    accumulator = 0;
    analytics.add('resume', { mission: missionIndex + 1 });
  }

  function openMenu() {
    resetRun();
    setPhase('start');
    updateRecordLabels();
    resetLeadForm();
    showOnlyModal('modal-start');
    render();
  }

  function queueJump() {
    if (phase !== 'playing') return;
    jumpBuffer = PLAYER.jumpBufferTime;
  }

  function completeMission() {
    if (phase !== 'playing') return;
    if (missionIndex >= MISSIONS.length - 1) {
      finish('win');
      return;
    }
    const mission = MISSIONS[missionIndex];
    const missionTime = round(time - missionStartedAt);
    addScore(MISSION_REWARD, 'missions');
    missionScores.push({
      index: missionIndex,
      id: mission.id,
      time: missionTime,
      thoughts: missionJumps,
    });
    unlockBadge(mission.badge, { silent: true });
    analytics.add('mission_complete', {
      mission: missionIndex + 1,
      id: mission.id,
      time: missionTime,
      thoughts: missionJumps,
      bonus: MISSION_REWARD,
      score: Math.round(score),
    });
    keys.clear();
    jumpBuffer = 0;
    playerDir = 0;
    hideBubble();
    setPhase('mission');
    showMissionComplete(mission);
    showOnlyModal('modal-mission');
    sfx('mission');
    render();
  }

  function showMissionComplete(mission) {
    if (dom.missionCard) dom.missionCard.scrollTop = 0;
    dom.missionModalEyebrow.textContent = `Миссия ${missionIndex + 1} из ${MISSIONS.length}`;
    dom.missionModalTitle.textContent = `«${mission.name}» — пройдена!`;
    dom.missionModalTakeaway.textContent = mission.takeaway;
    const badge = BADGES[mission.badge];
    dom.missionModalBadgeIcon.textContent = badge.icon;
    dom.missionModalBadgeTitle.textContent = badge.title;
    dom.missionModalThoughts.textContent = String(missionJumps);
    dom.missionModalBonus.textContent = `+${MISSION_REWARD}`;
    dom.missionModalScore.textContent = String(Math.round(score));
    const next = MISSIONS[missionIndex + 1];
    dom.missionModalNextNote.textContent = next
      ? `Впереди — миссия «${next.name}».`
      : 'Остался последний шаг.';
  }

  function finish(outcome, reason = null) {
    if (phase !== 'playing') return;
    const finalTime = time;
    const finalJumps = jumps;
    const finalStreak = maxStreak;
    keys.clear();
    jumpBuffer = 0;
    playerDir = 0;
    if (outcome === 'win') {
      if (missionIndex === MISSIONS.length - 1) {
        addScore(MISSION_REWARD, 'missions');
        unlockBadge(MISSIONS[MISSIONS.length - 1].badge, { silent: true });
      }
      const speedBonus = Math.max(
        0,
        Math.min(SPEED_BONUS_MAX, Math.round((SPEED_TARGET - finalTime) * 2)),
      );
      if (speedBonus > 0) addScore(speedBonus, 'speed');
      if (finalTime <= FAST_TIME) unlockBadge('fast', { silent: true });
      const previousBest = bestRecord.bestScore || 0;
      newRecordRun = score > previousBest;
      bestRecord.bestScore = Math.max(previousBest, Math.round(score));
      if (bestRecord.bestTime === null || finalTime < bestRecord.bestTime) {
        bestRecord.bestTime = round(finalTime);
      }
      bestRecord.bestStreak = Math.max(bestRecord.bestStreak || 0, finalStreak);
      bestRecord.wins = (bestRecord.wins || 0) + 1;
      bestRecord.badges = [...new Set([...(bestRecord.badges || []), ...earnedBadges])];
      writeRecord();
      analytics.add('win', {
        time: round(finalTime),
        jumps: finalJumps,
        distance: round(player.x),
        score: Math.round(score),
        maxStreak: finalStreak,
        speedBonus,
        newBest: newRecordRun,
        badges: [...earnedBadges],
      });
    } else {
      streak = 0;
      bestRecord.bestStreak = Math.max(bestRecord.bestStreak || 0, finalStreak);
      bestRecord.badges = [...new Set([...(bestRecord.badges || []), ...earnedBadges])];
      writeRecord();
      analytics.add('lose', {
        reason: reason === 'escape' ? 'escape' : 'fall',
        time: round(finalTime),
        jumps: finalJumps,
        distance: round(player.x),
        score: Math.round(score),
        mission: missionIndex + 1,
      });
    }
    setPhase(outcome);
    hideBubble();
    if (dom.coachTip) dom.coachTip.classList.add('is-hidden');
    showResult(outcome, reason, { finalTime, finalJumps, finalStreak });
    showOnlyModal('modal-result');
    updateRecordLabels();
    if (outcome === 'win') spawnConfetti();
    render();
  }

  function resetLeadForm() {
    if (!dom.leadForm) return;
    dom.leadForm.classList.remove('hidden', 'has-error');
    dom.leadSuccess.classList.add('hidden');
    dom.leadSuccess.replaceChildren();
    dom.leadEmail.value = '';
    dom.formNote.textContent =
      'Демо-режим: email остаётся в браузере и никуда не отправляется.';
  }

  function renderResultBadges() {
    dom.resultBadges.replaceChildren();
    for (const id of BADGE_ORDER) {
      const badge = BADGES[id];
      const earned = earnedBadges.includes(id);
      const chip = document.createElement('span');
      chip.className = `badge-chip${earned ? '' : ' is-locked'}`;
      chip.title = badge.description;
      const icon = document.createElement('span');
      icon.className = 'badge-chip-icon';
      icon.textContent = earned ? badge.icon : '·';
      const label = document.createElement('span');
      label.textContent = badge.title;
      chip.append(icon, label);
      dom.resultBadges.append(chip);
    }
    dom.resultBadgesTitle.textContent = `Бейджи: ${earnedBadges.length} из ${BADGE_ORDER.length}`;
  }

  function showResult(outcome, reason, stats) {
    const isWin = outcome === 'win';
    dom.resultCard.classList.toggle('is-win', isWin);
    dom.resultCard.classList.toggle('is-lose', !isWin);
    if (dom.resultCard) dom.resultCard.scrollTop = 0;
    if (isWin) {
      dom.resultEyebrow.textContent = newRecordRun
        ? 'Новый рекорд · путь пройден'
        : 'Путь пройден · онбординг завершён';
      dom.resultTitle.textContent = 'Вы готовы к первому уроку!';
      dom.resultMessage.textContent =
        'Сократ догнал афинянина и собрал три печати. Вы попробовали формат «Сократиума» — самое время перейти к практике.';
    } else if (reason === 'escape') {
      dom.resultEyebrow.textContent = 'Попытка не засчитана';
      dom.resultTitle.textContent = 'Афинянин ускользнул';
      dom.resultMessage.textContent =
        'Афинянин успел скрыться за правым краем. Попробуйте ещё раз — и не отпускайте серию.';
    } else {
      dom.resultEyebrow.textContent = 'Попытка не засчитана';
      dom.resultTitle.textContent = 'Сократ сорвался';
      dom.resultMessage.textContent =
        'Сократ не удержался на платформе. Прыгайте чуть раньше края — и всё получится.';
    }
    dom.resultScore.textContent = String(Math.round(score));
    dom.resultTime.textContent = formatTime(stats.finalTime);
    dom.resultStreak.textContent = `×${stats.finalStreak}`;
    dom.resultBest.textContent =
      bestRecord.bestScore > 0 ? String(bestRecord.bestScore) : '—';
    dom.resultBreakdown.textContent = `Прыжки и серия: ${scoreParts.jumps} · Миссии: ${scoreParts.missions} · Скорость: +${scoreParts.speed}`;
    dom.resultWinExtra.classList.toggle('hidden', !isWin);
    dom.resultBadgesWrap.classList.remove('hidden');
    dom.btnReplay.textContent = isWin ? 'Пройти ещё раз' : 'Попробовать снова';
    renderResultBadges();
    resetLeadForm();
  }

  // ---------- Физика и игровой цикл ----------

  function updateVictim(dt) {
    if (victim.frozen) return;

    if (victim.onGround && victim.platform) {
      if (victim.x > victim.platform.x2 - VICTIM.jumpLead) {
        victim.vy = VICTIM.jumpVelocity;
        victim.onGround = false;
        victim.platform = null;
      }
    }

    let speed = VICTIM.speed;
    if (!victim.onGround) {
      speed *= VICTIM.airSpeedFactor;
    } else if (victim.platform && PLATFORM_KINDS[victim.platform.type].complex) {
      speed *= VICTIM.complexSpeedFactor;
    }
    victim.x += speed * dt;
    walk.victim += dt * 12;

    victim.vy = Math.min(VICTIM.maxFall, victim.vy + GRAVITY * dt);
    const previousFeetY = victim.feetY;
    victim.feetY += victim.vy * dt;
    victim.onGround = false;
    victim.platform = null;
    if (victim.vy >= 0) {
      for (const platform of platforms) {
        const above = previousFeetY <= platform.top + 0.01;
        const crossing = victim.feetY >= platform.top;
        const insideX = victim.x >= platform.x1 && victim.x <= platform.x2;
        if (above && crossing && insideX) {
          victim.feetY = platform.top;
          victim.vy = 0;
          victim.onGround = true;
          victim.platform = platform;
          break;
        }
      }
    }
  }

  function step(dt) {
    if (phase !== 'playing') return;
    time += dt;

    // Автобег: Сократ всегда движется вправо, игрок отвечает только за прыжки.
    const autoRunning = !player.frozen;
    playerDir = autoRunning ? 1 : 0;
    if (autoRunning) {
      player.x += PLAYER.speed * dt;
      walk.socrates += dt * 12;
    }
    const minX = Math.max(18, cameraX + 12);
    if (player.x < minX) player.x = minX;

    if (jumpBuffer > 0) jumpBuffer = Math.max(0, jumpBuffer - dt);
    if (player.onGround) coyote = PLAYER.coyoteTime;
    else coyote = Math.max(0, coyote - dt);

    if (jumpBuffer > 0 && (player.onGround || coyote > 0)) {
      player.vy = PLAYER.jumpVelocity;
      player.onGround = false;
      player.platform = null;
      coyote = 0;
      jumpBuffer = 0;
      jumps += 1;
      missionJumps += 1;
      streak += 1;
      maxStreak = Math.max(maxStreak, streak);
      const streakBonus = Math.min(20, (streak - 1) * 2);
      const gained = JUMP_BASE + streakBonus;
      addScore(gained, 'jumps');
      if (streak >= 5) unlockBadge('streak5');
      if (streak >= 10) unlockBadge('streak10');
      spawnFloatPoints(`+${gained}`);
      analytics.add('jump', {
        x: round(player.x),
        feetY: round(player.feetY),
        jumpNumber: jumps,
        mission: missionIndex + 1,
        points: gained,
        streak,
      });
      triggerQuote();
      sfx('jump');
      if (dom.coachTip) dom.coachTip.classList.add('is-hidden');
    }

    player.vy = Math.min(PLAYER.maxFall, player.vy + GRAVITY * dt);
    const previousFeetY = player.feetY;
    player.feetY += player.vy * dt;
    player.onGround = false;
    player.platform = null;
    if (player.vy >= 0) {
      for (const platform of platforms) {
        const above = previousFeetY <= platform.top + 0.01;
        const crossing = player.feetY >= platform.top;
        const insideX = player.x >= platform.x1 && player.x <= platform.x2;
        if (above && crossing && insideX) {
          player.feetY = platform.top;
          player.vy = 0;
          player.onGround = true;
          player.platform = platform;
          break;
        }
      }
    }

    if (bubbleState.visible) {
      bubbleState.ttl -= dt;
      if (bubbleState.ttl <= 0) hideBubble();
    }

    const targetCamera = Math.max(0, player.x - cameraAnchor);
    if (targetCamera > cameraX) cameraX = targetCamera;
    ensurePlatformsAhead();
    updateVictim(dt);
    prunePlatforms();

    // Миссии 1–2 завершаются, когда нужное число мыслей собрано и Сократ приземлился.
    if (
      missionIndex < MISSIONS.length - 1 &&
      missionJumps >= MISSIONS[missionIndex].target &&
      player.onGround
    ) {
      completeMission();
      return;
    }

    const caught =
      Math.abs(player.x - victim.x) <= PLAYER.catchDx &&
      Math.abs(player.feetY - victim.feetY) <= PLAYER.catchDy;
    if (caught && missionIndex === MISSIONS.length - 1) {
      finish('win');
      return;
    }
    if (player.feetY > PLAYER.fallY) {
      finish('lose', 'fall');
      return;
    }
    if (victim.x - cameraX > viewWidth + VICTIM.escapeMargin) {
      finish('lose', 'escape');
    }
  }

  // ---------- Отрисовка персонажей ----------

  function setLimbAngle(node, degrees) {
    if (!node) return;
    node.setAttribute('transform', `rotate(${degrees.toFixed(1)})`);
  }

  function setPose(character, angles) {
    const limb = limbs[character];
    setLimbAngle(limb.legBackHip, angles.legBackHip);
    setLimbAngle(limb.legBackKnee, angles.legBackKnee);
    setLimbAngle(limb.legBackFoot, angles.legBackFoot);
    setLimbAngle(limb.legFrontHip, angles.legFrontHip);
    setLimbAngle(limb.legFrontKnee, angles.legFrontKnee);
    setLimbAngle(limb.legFrontFoot, angles.legFrontFoot);
    setLimbAngle(limb.armBackShoulder, angles.armBackShoulder);
    setLimbAngle(limb.armBackElbow, angles.armBackElbow);
    setLimbAngle(limb.armFrontShoulder, angles.armFrontShoulder);
    setLimbAngle(limb.armFrontElbow, angles.armFrontElbow);
  }

  function idlePose() {
    return {
      legBackHip: 0,
      legBackKnee: 4,
      legBackFoot: 0,
      legFrontHip: 0,
      legFrontKnee: 4,
      legFrontFoot: 0,
      armBackShoulder: 0,
      armBackElbow: -18,
      armFrontShoulder: 0,
      armFrontElbow: -18,
    };
  }

  function runPose(phaseValue, options) {
    const s = Math.sin(phaseValue);
    const legSwing = options.legSwing;
    const hipBack = legSwing * s;
    const hipFront = -legSwing * s;
    const kneeBack = options.kneeBase + options.kneeSwing * Math.max(0, -s);
    const kneeFront = options.kneeBase + options.kneeSwing * Math.max(0, s);
    return {
      legBackHip: hipBack,
      legBackKnee: kneeBack,
      legBackFoot: -(hipBack + kneeBack) * options.footComp,
      legFrontHip: hipFront,
      legFrontKnee: kneeFront,
      legFrontFoot: -(hipFront + kneeFront) * options.footComp,
      armBackShoulder: -options.armSwing * s,
      armBackElbow: options.elbowBase - options.elbowSwing * s,
      armFrontShoulder: options.armSwing * s,
      armFrontElbow: options.elbowBase + options.elbowSwing * s,
    };
  }

  function jumpPose(kind) {
    if (kind === 'socrates') {
      return {
        legBackHip: 26,
        legBackKnee: 58,
        legBackFoot: -24,
        legFrontHip: -28,
        legFrontKnee: 54,
        legFrontFoot: 10,
        armBackShoulder: 34,
        armBackElbow: -78,
        armFrontShoulder: -34,
        armFrontElbow: -84,
      };
    }
    return {
      legBackHip: 31,
      legBackKnee: 64,
      legBackFoot: -28,
      legFrontHip: -33,
      legFrontKnee: 58,
      legFrontFoot: 12,
      armBackShoulder: 38,
      armBackElbow: -88,
      armFrontShoulder: -40,
      armFrontElbow: -92,
    };
  }

  function renderPoses() {
    const active = phase === 'playing' || phase === 'paused';
    const socratesAir = !player.onGround;
    const socratesRunning = active && playerDir !== 0;

    if (socratesAir) {
      setPose('socrates', jumpPose('socrates'));
    } else if (socratesRunning) {
      setPose(
        'socrates',
        runPose(walk.socrates, {
          legSwing: 30,
          kneeBase: 6,
          kneeSwing: 42,
          footComp: 0.5,
          armSwing: 26,
          elbowBase: -68,
          elbowSwing: 8,
        }),
      );
    } else {
      setPose('socrates', idlePose());
    }

    const victimRunning = active && !victim.frozen;
    const victimAir = !victim.onGround;
    if (victimAir) {
      setPose('victim', jumpPose('victim'));
    } else if (victimRunning) {
      setPose(
        'victim',
        runPose(walk.victim, {
          legSwing: 34,
          kneeBase: 6,
          kneeSwing: 48,
          footComp: 0.5,
          armSwing: 36,
          elbowBase: -78,
          elbowSwing: 9,
        }),
      );
    } else {
      setPose('victim', idlePose());
    }
  }

  function updateShadow(element, x, feetY, radius) {
    const platform = findPlatformBelow(x, feetY);
    if (!platform) {
      element.setAttribute('opacity', '0');
      return;
    }
    const distance = Math.max(0, platform.top - feetY);
    const factor = Math.max(0, 1 - distance / 320);
    element.setAttribute('cx', x.toFixed(1));
    element.setAttribute('cy', (platform.top + 2).toFixed(1));
    element.setAttribute('rx', (radius * (0.72 + 0.28 * factor)).toFixed(1));
    element.setAttribute('ry', (6.5 * (0.6 + 0.4 * factor)).toFixed(1));
    element.setAttribute('opacity', (0.2 * factor).toFixed(2));
  }

  function render() {
    if (backgroundShift > 0) {
      dom.layerBg.setAttribute('transform', `translate(${(-backgroundShift).toFixed(2)} 0)`);
    } else {
      dom.layerBg.removeAttribute('transform');
    }
    const cameraTransform = `translate(${(-cameraX).toFixed(2)} 0)`;
    dom.layerPlatforms.setAttribute('transform', cameraTransform);
    dom.layerCharacters.setAttribute('transform', cameraTransform);

    dom.socrates.setAttribute(
      'transform',
      `translate(${player.x.toFixed(2)} ${player.feetY.toFixed(2)})`,
    );
    dom.victim.setAttribute(
      'transform',
      `translate(${victim.x.toFixed(2)} ${victim.feetY.toFixed(2)})`,
    );
    renderPoses();
    updateShadow(shadows.socrates, player.x, player.feetY, 32);
    updateShadow(shadows.victim, victim.x, victim.feetY, 29);
    positionBubble();
    updateHud();
  }

  function frame(now) {
    const delta = Math.max(0, Math.min(0.05, (now - lastFrame) / 1000));
    lastFrame = now;
    if (phase === 'playing') {
      accumulator += delta;
      let guard = 0;
      while (accumulator >= FIXED_DT && guard < 12) {
        step(FIXED_DT);
        accumulator -= FIXED_DT;
        guard += 1;
        if (phase !== 'playing') {
          accumulator = 0;
          break;
        }
      }
      if (guard >= 12) accumulator = 0;
    } else {
      accumulator = 0;
    }
    render();
    window.requestAnimationFrame(frame);
  }

  // ---------- Ввод ----------

  function handleLeadSubmit(event) {
    event.preventDefault();
    const email = dom.leadEmail.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    if (!valid) {
      dom.leadForm.classList.add('has-error');
      dom.formNote.textContent = 'Проверьте адрес: например, name@example.com';
      dom.leadEmail.focus();
      analytics.add('lead_invalid', { demo: true });
      return;
    }
    dom.leadForm.classList.remove('has-error');
    dom.leadForm.classList.add('hidden');
    dom.leadSuccess.replaceChildren();
    const strong = document.createElement('strong');
    strong.textContent = 'Готово! ';
    const message = document.createElement('span');
    message.textContent = `Доступ к вводному уроку и гайду отправлен на ${email} (демо). Ваш промокод: `;
    const promo = document.createElement('span');
    promo.className = 'promo';
    promo.textContent = 'SOCRATES26';
    const tail = document.createTextNode(' — назовите его на первом уроке.');
    dom.leadSuccess.append(strong, message, promo, tail);
    dom.leadSuccess.classList.remove('hidden');
    analytics.add('lead_submit', { demo: true });
    sfx('badge');
  }

  function bindInput() {
    const jumpKeys = new Set(['Space', 'ArrowUp', 'KeyW']);

    window.addEventListener('keydown', (event) => {
      if (phase === 'start' && event.code === 'Enter' && !event.repeat) {
        event.preventDefault();
        startGame('keyboard');
        return;
      }
      if (
        phase === 'mission' &&
        (event.code === 'Enter' || event.code === 'Space') &&
        !event.repeat
      ) {
        event.preventDefault();
        nextMission();
        return;
      }
      if (event.code === 'Escape' || event.code === 'KeyP') {
        if (phase === 'playing') {
          event.preventDefault();
          pauseGame();
        } else if (phase === 'paused') {
          event.preventDefault();
          resumeGame();
        }
        return;
      }
      if (
        event.code === 'KeyR' &&
        (phase === 'paused' || phase === 'win' || phase === 'lose')
      ) {
        event.preventDefault();
        restartGame();
        return;
      }
      if (jumpKeys.has(event.code)) {
        if (phase === 'playing') {
          if (!event.repeat) queueJump();
          event.preventDefault();
        }
      }
    });

    window.addEventListener('blur', () => {
      keys.clear();
      jumpBuffer = 0;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && phase === 'playing') pauseGame();
    });

    window.addEventListener('resize', () => refreshViewport());
    window.addEventListener('orientationchange', () => {
      window.setTimeout(() => refreshViewport(), 180);
    });

    dom.btnStart.addEventListener('click', () => startGame('start'));
    dom.btnPause.addEventListener('click', () => pauseGame());
    dom.btnResume.addEventListener('click', () => resumeGame());
    dom.btnRestartPause.addEventListener('click', () => restartGame());
    dom.btnMenuPause.addEventListener('click', () => openMenu());
    dom.btnNextMission.addEventListener('click', () => nextMission());
    dom.btnReplay.addEventListener('click', () => restartGame());
    dom.btnMenu.addEventListener('click', () => openMenu());
    dom.btnSound.addEventListener('click', () => toggleSound());

    dom.stage.addEventListener('pointerdown', (event) => {
      if (phase !== 'playing') return;
      const target = event.target;
      if (
        target &&
        typeof target.closest === 'function' &&
        target.closest('button')
      ) {
        return;
      }
      event.preventDefault();
      ensureAudio();
      queueJump();
    });

    const jumpDown = (event) => {
      event.preventDefault();
      ensureAudio();
      if (phase === 'playing') {
        queueJump();
        dom.touchJump.classList.add('is-pressed');
      }
    };
    const jumpUp = () => dom.touchJump.classList.remove('is-pressed');
    dom.touchJump.addEventListener('pointerdown', jumpDown);
    dom.touchJump.addEventListener('pointerup', jumpUp);
    dom.touchJump.addEventListener('pointercancel', jumpUp);
    dom.touchJump.addEventListener('pointerleave', jumpUp);

    dom.leadForm.addEventListener('submit', handleLeadSubmit);
    dom.leadEmail.addEventListener('input', () => {
      dom.leadForm.classList.remove('has-error');
      dom.formNote.textContent =
        'Демо-режим: email остаётся в браузере и никуда не отправляется.';
    });

    window.addEventListener(
      'pointerdown',
      () => {
        ensureAudio();
      },
      { once: true, capture: true },
    );
    window.addEventListener(
      'keydown',
      () => {
        ensureAudio();
      },
      { once: true },
    );
  }

  // ---------- Снимок состояния и отладка ----------

  function platformInfo(platform) {
    if (!platform) return null;
    return {
      id: platform.id,
      type: platform.type,
      x1: platform.x1,
      x2: platform.x2,
      top: platform.top,
    };
  }

  function snapshotState() {
    const visibleModal = document.querySelector('.modal-layer:not(.hidden)');
    const victimEscaped = victim.x - cameraX > viewWidth + VICTIM.escapeMargin;
    const mission = MISSIONS[missionIndex];
    return {
      phase,
      version: VERSION,
      time: round(time),
      missionTime: round(Math.max(0, time - missionStartedAt)),
      jumps,
      missionJumps,
      missionIndex,
      missionId: mission.id,
      missionName: mission.name,
      missionTarget: mission.target,
      missionProgress: round(getMissionProgress()),
      missionStartGap: round(missionStartGap),
      quotesShown,
      score: Math.round(score),
      streak,
      maxStreak,
      scoreParts: { ...scoreParts },
      badges: [...earnedBadges],
      record: {
        ...bestRecord,
        badges: [...(bestRecord.badges || [])],
      },
      soundOn,
      attempts,
      cameraX: round(cameraX),
      distance: round(player.x),
      viewport: {
        width: round(viewWidth),
        anchor: round(cameraAnchor),
        portrait: portraitMode,
        backgroundShift: round(backgroundShift),
      },
      player: {
        x: round(player.x),
        feetY: round(player.feetY),
        vy: round(player.vy),
        onGround: player.onGround,
        frozen: player.frozen,
        platform: player.platform ? player.platform.id : null,
        platformType: player.platform ? player.platform.type : null,
        platformX2: player.platform ? round(player.platform.x2) : null,
      },
      victim: {
        x: round(victim.x),
        feetY: round(victim.feetY),
        vy: round(victim.vy),
        onGround: victim.onGround,
        air: !victim.onGround,
        platform: victim.platform ? victim.platform.id : null,
        platformType: victim.platform ? victim.platform.type : null,
        platformX2: victim.platform ? round(victim.platform.x2) : null,
        escaped: victimEscaped,
        frozen: victim.frozen,
      },
      platforms: {
        active: platforms.length,
        generated: nextPlatformId,
      },
      bubble: {
        visible: bubbleState.visible,
        quoteId: bubbleState.quote ? bubbleState.quote.id : null,
        quote: bubbleState.quote ? bubbleState.quote.text : null,
        ttl: round(bubbleState.ttl),
      },
      modal: visibleModal ? visibleModal.id : null,
      seed: rngSeed,
      platformSeed,
      keys: [...keys],
    };
  }

  function teleportPlayerToPlatform(platformId, x) {
    const platform = platforms.find((item) => item.id === platformId);
    if (!platform) throw new Error(`Неизвестная платформа: ${platformId}`);
    player.x = Math.max(platform.x1, Math.min(platform.x2, x));
    player.feetY = platform.top;
    player.vy = 0;
    player.onGround = true;
    player.platform = platform;
    coyote = PLAYER.coyoteTime;
    const targetCamera = Math.max(0, player.x - cameraAnchor);
    if (targetCamera > cameraX) cameraX = targetCamera;
    ensurePlatformsAhead();
    prunePlatforms();
    render();
    return snapshotState();
  }

  function teleportPlayer(x, feetY) {
    player.x = Math.max(18, Number(x));
    if (Number.isFinite(feetY)) player.feetY = Number(feetY);
    player.vy = 0;
    player.onGround = false;
    player.platform = null;
    coyote = 0;
    const targetCamera = Math.max(0, player.x - cameraAnchor);
    if (targetCamera > cameraX) cameraX = targetCamera;
    ensurePlatformsAhead();
    prunePlatforms();
    render();
    return snapshotState();
  }

  function teleportVictim(x, feetY) {
    const value = Number(x);
    victim.x = value;
    if (Number.isFinite(feetY)) {
      victim.feetY = Number(feetY);
    } else {
      const platform = platforms.find((item) => value >= item.x1 && value <= item.x2);
      if (platform) victim.feetY = platform.top;
    }
    victim.vy = 0;
    victim.onGround = false;
    victim.platform = null;
    render();
    return snapshotState();
  }

  function setSeed(seed) {
    const parsed = Number(seed);
    if (!Number.isFinite(parsed)) throw new Error('seed должен быть числом');
    rngSeed = parsed >>> 0;
    rng = mulberry32(rngSeed);
    platformSeed = platformSeedFor(0);
    lastQuoteIndex = -1;
    quoteBag = [];
    return rngSeed;
  }

  function debugStep(milliseconds) {
    if (phase !== 'playing') return snapshotState();
    let remaining = Math.max(0, Number(milliseconds) || 0) / 1000;
    while (remaining > 0 && phase === 'playing') {
      const dt = Math.min(FIXED_DT, remaining);
      step(dt);
      remaining -= dt;
    }
    render();
    return snapshotState();
  }

  function debugGeneratePlatforms(count = 1) {
    const amount = Math.max(0, Math.min(2000, Math.floor(Number(count) || 0)));
    for (let index = 0; index < amount; index += 1) addGeneratedPlatform();
    render();
    return { active: platforms.length, generated: nextPlatformId };
  }

  function debugSetMission(index) {
    const safeIndex = Math.max(0, Math.min(MISSIONS.length - 1, Math.floor(Number(index) || 0)));
    resetRun();
    beginMission(safeIndex);
    return snapshotState();
  }

  function init() {
    if (params.get('capture') === '1') dom.body.classList.add('capture-mode');
    refreshViewport({ render: false });
    resetRun();
    setPhase('start');
    updateRecordLabels();
    updateSoundButton();
    showOnlyModal('modal-start');
    bindInput();
    analytics.add('session_start', {
      seed: rngSeed,
      platformSeed,
      title: GAME_TITLE,
      version: VERSION,
      portrait: portraitMode,
      demo: true,
    });
    render();

    window.__game = {
      version: VERSION,
      title: GAME_TITLE,
      constants: {
        STAGE_W,
        STAGE_H,
        CAMERA_ANCHOR_X,
        PLAYER: { ...PLAYER },
        VICTIM: { ...VICTIM },
        BUBBLE_DURATION: BUBBLE.duration,
        MISSION_REWARD,
        SPEED_TARGET,
        SPEED_BONUS_MAX,
        FAST_TIME,
        JUMP_BASE,
        PLATFORM_KINDS: Object.fromEntries(
          Object.entries(PLATFORM_KINDS).map(([key, value]) => [key, { ...value }]),
        ),
        PLATFORM_TOPS: [...PLATFORM_TOPS],
        PLATFORM_GAP: { min: PLATFORM_GAP_MIN, max: PLATFORM_GAP_MAX },
        QUOTES: QUOTES.map((quote) => ({ ...quote })),
        MISSIONS: MISSIONS.map((mission) => ({ ...mission })),
      },
      platforms: () => platforms.map((platform) => platformInfo(platform)),
      quotes: QUOTES.map((quote) => ({ ...quote })),
      missions: MISSIONS.map((mission) => ({ ...mission })),
      badges: Object.fromEntries(
        Object.entries(BADGES).map(([key, value]) => [key, { ...value }]),
      ),
      viewport: () => ({
        width: round(viewWidth),
        anchor: round(cameraAnchor),
        portrait: portraitMode,
        backgroundShift: round(backgroundShift),
      }),
      state: snapshotState,
      start: () => startGame('api'),
      restart: () => startGame('api'),
      pause: pauseGame,
      resume: resumeGame,
      menu: openMenu,
      nextMission,
      setSeed,
      events: () => analytics.events.map((event) => ({ ...event })),
      storedEvents: () => {
        try {
          return JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]');
        } catch (_) {
          return [];
        }
      },
      clearEvents: () => analytics.clear(),
      debug: {
        freezePlayer(flag = true) {
          player.frozen = Boolean(flag);
        },
        freezeVictim(flag = true) {
          victim.frozen = Boolean(flag);
        },
        teleportPlayerToPlatform,
        teleportPlayer,
        teleportVictim,
        forceJump: queueJump,
        forceWin: () => finish('win'),
        forceLose: (reason = 'fall') => finish('lose', reason),
        completeMission: () => completeMission(),
        setMission: debugSetMission,
        showQuote(index = 0) {
          const safeIndex = Math.max(
            0,
            Math.min(QUOTES.length - 1, Math.floor(Number(index) || 0)),
          );
          buildBubble(QUOTES[safeIndex]);
          positionBubble();
          render();
          return snapshotState();
        },
        step: debugStep,
        generatePlatforms: debugGeneratePlatforms,
      },
    };

    window.requestAnimationFrame((now) => {
      lastFrame = now;
      window.requestAnimationFrame(frame);
    });
  }

  init();
})();
