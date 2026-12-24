/*
 * Автотесты «Сократического старта».
 *
 * Запуск:
 *   node tests/run-tests.cjs
 *   TEST_FILTER="TC-05" node tests/run-tests.cjs
 *   TEST_RESULT_FILE=last-run.json node tests/run-tests.cjs
 *   CHROME_PATH="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" node tests/run-tests.cjs
 *
 * Нужен playwright-core (npm install --save-dev playwright-core).
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

let chromium;
try {
  ({ chromium } = require('playwright-core'));
} catch (_) {
  if (process.env.PLAYWRIGHT_CORE_PATH) {
    ({ chromium } = require(process.env.PLAYWRIGHT_CORE_PATH));
  } else {
    throw new Error(
      'Не найден playwright-core. Установите его или задайте PLAYWRIGHT_CORE_PATH.',
    );
  }
}

const GAME_DIR = path.resolve(__dirname, '..');
const CHROME_PATH =
  process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TEST_SEED = 7;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
};

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const requestUrl = new URL(req.url, 'http://127.0.0.1');
        let relative = decodeURIComponent(requestUrl.pathname);
        if (relative === '/') relative = '/index.html';
        const filePath = path.resolve(GAME_DIR, '.' + relative);
        if (!filePath.startsWith(GAME_DIR + path.sep)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        fs.readFile(filePath, (error, data) => {
          if (error) {
            res.writeHead(404);
            res.end('Not found');
            return;
          }
          res.writeHead(200, {
            'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
            'Cache-Control': 'no-store',
          });
          res.end(data);
        });
      } catch (error) {
        res.writeHead(500);
        res.end(String(error));
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function formatDuration(ms) {
  return `${Math.round(ms)} мс`;
}

const tests = [];
function test(name, fn, options = {}) {
  tests.push({ name, fn, options });
}

function assertNoErrors(errors) {
  assert.deepEqual(errors, [], 'В консоли или на странице есть ошибки');
}

async function state(page) {
  return page.evaluate(() => window.__game.state());
}

async function start(page) {
  await page.click('#btn-start');
  await page.waitForFunction(() => window.__game.state().phase === 'playing');
}

async function freezeVictim(page) {
  await page.evaluate(() => window.__game.debug.freezeVictim(true));
}

async function freezePlayer(page) {
  await page.evaluate(() => window.__game.debug.freezePlayer(true));
}

async function runBotFor(page, limitMs) {
  let lastJumpAt = 0;
  const startedAt = Date.now();
  let current = await state(page);
  while (Date.now() - startedAt < limitMs) {
    current = await state(page);
    if (current.phase !== 'playing') break;
    const now = Date.now();
    if (
      current.player.onGround &&
      current.player.platformX2 !== null &&
      now - lastJumpAt > 170 &&
      current.player.x > current.player.platformX2 - 35
    ) {
      await page.keyboard.press('Space');
      lastJumpAt = now;
    }
    await page.waitForTimeout(25);
  }
  return current;
}

/**
 * Проходит игру ботом. Если stopAtMission задан — останавливается на экране
 * завершения указанной миссии (0-based). Иначе идёт до победы/поражения.
 */
async function playBot(page, options = {}) {
  const { stopAtMission = null, limitMs = 90000 } = options;
  let lastJumpAt = 0;
  const startedAt = Date.now();
  while (Date.now() - startedAt < limitMs) {
    const current = await state(page);
    if (current.phase === 'win' || current.phase === 'lose') return current;
    if (current.phase === 'mission') {
      if (stopAtMission !== null && current.missionIndex === stopAtMission) return current;
      await page.click('#btn-next-mission');
      await page.waitForFunction(() => window.__game.state().phase === 'playing');
      lastJumpAt = 0;
      continue;
    }
    if (current.phase === 'playing') {
      const now = Date.now();
      if (
        current.player.onGround &&
        current.player.platformX2 !== null &&
        now - lastJumpAt > 170 &&
        current.player.x > current.player.platformX2 - 35
      ) {
        await page.keyboard.press('Space');
        lastJumpAt = now;
      }
    }
    await page.waitForTimeout(25);
  }
  throw new Error(`Бот не завершил игру за ${limitMs} мс`);
}

async function winViaDebug(page) {
  await page.evaluate(() => window.__game.debug.setMission(2));
  await page.waitForFunction(() => window.__game.state().phase === 'playing');
  await page.waitForFunction(() => window.__game.state().time > 0.2, null, { timeout: 3000 });
  await page.evaluate(() => window.__game.debug.forceWin());
  await page.waitForFunction(() => window.__game.state().phase === 'win');
  await page.waitForTimeout(150);
}

function badgeIds() {
  return ['seeker', 'explorer', 'dialogue', 'streak5', 'streak10', 'fast'];
}

// ---------- Тест-кейсы ----------

test('TC-01. Загрузка, стартовый экран, 3 миссии, 26 мыслей и 6 бейджей', async ({ page, errors }) => {
  const current = await state(page);
  assert.equal(current.phase, 'start');
  assert.equal(current.modal, 'modal-start');
  assert.equal(current.quotesShown, 0);
  assert.equal((await page.evaluate(() => window.__game.quotes.length)), 26);
  assert.equal((await page.evaluate(() => window.__game.missions.length)), 3);
  assert.equal((await page.evaluate(() => Object.keys(window.__game.badges).length)), 6);
  assert.equal(await page.locator('.start-mission').count(), 3);
  assert.equal(await page.locator('.mission-step').count(), 3);
  assert.equal(await page.locator('#touch-jump').isVisible(), false);
  const startVisible = await page.locator('#btn-start').isVisible();
  assert.equal(startVisible, true);
  assert.match(await page.locator('#start-title').innerText(), /Сократический/);
  assertNoErrors(errors);
});

test('TC-02. Старт: автобег, таймер и первая миссия', async ({ page, errors }) => {
  const before = await state(page);
  await start(page);
  await page.waitForFunction(() => window.__game.state().time > 0.15, null, { timeout: 3000 });
  const current = await state(page);
  assert.equal(current.phase, 'playing');
  assert.equal(current.missionIndex, 0);
  assert.equal(current.modal, null);
  assert.ok(current.time > 0.15, 'Таймер должен идти');
  assert.ok(current.player.x > before.player.x + 30, 'Сократ должен бежать сам');
  assert.ok(current.victim.x > before.victim.x, 'Афинянин должен убегать');
  assert.equal(current.score, 0);
  assert.equal(current.streak, 0);
  assert.equal(current.jumps, 0);
  assert.equal(await page.locator('#hud-score').innerText(), '0');
  assert.match(await page.locator('#mission-caption').innerText(), /Миссия 1 из 3/i);
  assertNoErrors(errors);
});

test('TC-03. Управление только прыжком: A/← не двигают Сократа', async ({ page, errors }) => {
  await start(page);
  await freezeVictim(page);
  const before = await state(page);
  await page.waitForFunction(() => window.__game.state().player.x > 125, null, { timeout: 3000 });
  const afterRun = await state(page);
  assert.ok(afterRun.player.x > before.player.x, 'Автобег должен продолжать движение');
  await page.keyboard.down('KeyA');
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(220);
  await page.keyboard.up('KeyA');
  await page.keyboard.up('ArrowLeft');
  const afterKeys = await state(page);
  assert.ok(afterKeys.player.x > afterRun.player.x, 'A и ← не должны останавливать или разворачивать Сократа');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.__game.state().jumps === 1);
  const jumped = await state(page);
  assert.equal(jumped.jumps, 1);
  assert.equal(jumped.missionJumps, 1);
  assert.equal(jumped.score, 10);
  assert.equal(jumped.streak, 1);
  assert.equal(jumped.bubble.visible, true);
  assert.equal(jumped.player.onGround, false, 'Игрок должен быть в прыжке');
  assertNoErrors(errors);
});

test('TC-04. Первый прыжок: очки, серия, мысль и прогресс', async ({ page, errors }) => {
  await start(page);
  await freezeVictim(page);
  assert.equal((await state(page)).missionProgress, 0);
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.__game.state().jumps === 1);
  await page.waitForFunction(() => window.__game.state().bubble.visible === true);
  const current = await state(page);
  assert.equal(current.score, 10);
  assert.equal(current.streak, 1);
  assert.equal(current.maxStreak, 1);
  assert.equal(current.missionJumps, 1);
  assert.ok(current.missionProgress > 0.3 && current.missionProgress <= 0.34, 'Прогресс миссии 1/3');
  assert.ok(current.bubble.quote, 'Должна появиться мысль Сократа');
  assert.ok(current.bubble.quote.length > 5);
  assert.match(await page.locator('#hud-score').innerText(), /10/);
  assert.match(await page.locator('#hud-streak').innerText(), /1/);
  assert.match(await page.locator('#mission-progress-label').innerText(), /Мысли 1 \/ 3/);
  assert.ok(Number(await page.locator('#mission-progress').getAttribute('aria-valuenow')) >= 33);
  assertNoErrors(errors);
});

test('TC-05. Миссия 1: три мысли, бонус и бейдж «Первый вопрос»', async ({ page, errors }) => {
  await start(page);
  await freezeVictim(page);
  const finished = await playBot(page, { stopAtMission: 0, limitMs: 20000 });
  assert.equal(finished.phase, 'mission');
  assert.equal(finished.missionIndex, 0);
  assert.equal(finished.modal, 'modal-mission');
  assert.equal(finished.missionJumps, 3);
  assert.equal(finished.jumps, 3);
  assert.equal(finished.score, 86);
  assert.deepEqual(finished.badges, ['seeker']);
  assert.equal(finished.scoreParts.jumps, 36);
  assert.equal(finished.scoreParts.missions, 50);
  assert.equal(finished.missionProgress, 1);
  assert.match(await page.locator('#mission-modal-title').innerText(), /Сомневайся/);
  assert.match(await page.locator('#mission-modal-badge-title').innerText(), /Первый вопрос/);
  assert.equal(await page.locator('#mission-modal-bonus').innerText(), '+50');
  assert.equal(await page.locator('#mission-modal-score').innerText(), '86');
  assert.equal(await page.locator('#btn-next-mission').isVisible(), true);
  assertNoErrors(errors);
});

test('TC-06. Миссия 2: шесть мыслей, бейджи серии и переход к финалу', async ({ page, errors }) => {
  await start(page);
  await freezeVictim(page);
  const first = await playBot(page, { stopAtMission: 0, limitMs: 20000 });
  assert.equal(first.phase, 'mission');
  await page.click('#btn-next-mission');
  await page.waitForFunction(() => window.__game.state().phase === 'playing');
  await freezeVictim(page);
  const secondStart = await state(page);
  assert.equal(secondStart.missionIndex, 1);
  assert.equal(secondStart.missionJumps, 0);
  assert.equal(secondStart.score, 86);
  assert.ok(secondStart.time >= first.time, 'Общий таймер продолжается между миссиями');
  const second = await playBot(page, { stopAtMission: 1, limitMs: 20000 });
  assert.equal(second.phase, 'mission');
  assert.equal(second.missionIndex, 1);
  assert.equal(second.modal, 'modal-mission');
  assert.equal(second.missionJumps, 6);
  assert.equal(second.jumps, 9);
  assert.equal(second.score, 262);
  assert.equal(second.scoreParts.jumps, 162);
  assert.ok(second.badges.includes('seeker'));
  assert.ok(second.badges.includes('explorer'));
  assert.ok(second.badges.includes('streak5'));
  assert.match(await page.locator('#mission-modal-title').innerText(), /Исследуй/);
  assert.match(await page.locator('#mission-modal-badge-title').innerText(), /Исследователь/);
  assertNoErrors(errors);
});

test('TC-07. Полный цикл: три миссии, победа, приз и CTA', async ({ page, errors }) => {
  await start(page);
  const finished = await playBot(page, { limitMs: 90000 });
  assert.equal(finished.phase, 'win');
  assert.equal(finished.modal, 'modal-result');
  assert.equal(finished.missionIndex, 2);
  assert.ok(finished.time >= 35 && finished.time <= 75, `Время победы вне ожидаемого диапазона: ${finished.time}`);
  assert.ok(finished.jumps >= 25, 'На пути к диалогу должно быть достаточно прыжков');
  assert.ok(finished.score > 500, 'Счёт должен включать прыжки, серии, миссии и бонус');
  assert.equal(finished.score, finished.scoreParts.jumps + finished.scoreParts.missions + finished.scoreParts.speed);
  assert.equal(finished.scoreParts.missions, 150);
  assert.ok(finished.scoreParts.speed > 0);
  for (const id of badgeIds()) assert.ok(finished.badges.includes(id), `Нет бейджа ${id}`);
  assert.equal(finished.badges.length, 6);
  assert.equal(finished.record.bestScore, finished.score);
  assert.equal(finished.record.wins, 1);
  assert.equal(finished.record.bestTime, finished.time);
  assert.match(await page.locator('#result-title').innerText(), /первому уроку/);
  assert.match(await page.locator('#result-card').innerText(), /Бесплатный вводный урок/);
  assert.match(await page.locator('#result-card').innerText(), /7 вопросов для учёбы/);
  assert.equal(await page.locator('#result-win-extra').isVisible(), true);
  assert.equal(await page.locator('#lead-email').isVisible(), true);
  assert.equal(await page.locator('#lead-submit').isVisible(), true);
  assert.equal(await page.locator('#btn-replay').isVisible(), true);
  assert.match(await page.locator('#btn-replay').innerText(), /Пройти ещё раз/);
  assert.equal(await page.locator('#result-badges .badge-chip.is-locked').count(), 0);
  assertNoErrors(errors);
});

test('TC-08. Поражение при падении и повторная попытка', async ({ page, errors }) => {
  await start(page);
  await page.waitForFunction(() => window.__game.state().phase === 'lose', null, { timeout: 5000 });
  const lost = await state(page);
  assert.equal(lost.phase, 'lose');
  assert.equal(lost.modal, 'modal-result');
  assert.equal(lost.score, 0);
  assert.equal(lost.jumps, 0);
  assert.match(await page.locator('#result-title').innerText(), /Сократ сорвался/);
  assert.match(await page.locator('#result-card').innerText(), /Попробовать снова/);
  assert.equal(await page.locator('#result-win-extra').isVisible(), false);
  const loseEvent = await page.evaluate(() => window.__game.events().filter((e) => e.type === 'lose').pop());
  assert.equal(loseEvent.reason, 'fall');
  await page.click('#btn-replay');
  await page.waitForFunction(() => window.__game.state().phase === 'playing');
  const after = await state(page);
  assert.equal(after.missionIndex, 0);
  assert.equal(after.score, 0);
  assert.equal(after.jumps, 0);
  assert.equal(after.streak, 0);
  assert.ok(after.time < 1, 'Новая попытка должна начинаться с нулевого таймера');
  assert.equal(after.modal, null);
  assertNoErrors(errors);
});

test('TC-09. Поражение при побеге афинянина', async ({ page, errors }) => {
  await start(page);
  await freezePlayer(page);
  await page.waitForFunction(() => window.__game.state().phase === 'lose', null, { timeout: 9000 });
  const lost = await state(page);
  assert.equal(lost.phase, 'lose');
  assert.equal(lost.jumps, 0);
  assert.match(await page.locator('#result-title').innerText(), /Афинянин ускользнул/);
  const loseEvent = await page.evaluate(() => window.__game.events().filter((e) => e.type === 'lose').pop());
  assert.equal(loseEvent.reason, 'escape');
  assertNoErrors(errors);
});

test('TC-10. Пауза останавливает таймер, продолжение возвращает игру', async ({ page, errors }) => {
  await start(page);
  await freezeVictim(page);
  await freezePlayer(page);
  await page.waitForFunction(() => window.__game.state().time > 0.2);
  await page.keyboard.press('KeyP');
  await page.waitForFunction(() => window.__game.state().phase === 'paused');
  const paused = await state(page);
  assert.equal(paused.modal, 'modal-pause');
  await page.waitForTimeout(350);
  const stillPaused = await state(page);
  assert.equal(stillPaused.time, paused.time, 'На паузе таймер должен стоять');
  await page.click('#btn-resume');
  await page.waitForFunction(() => window.__game.state().phase === 'playing');
  await page.waitForFunction((t) => window.__game.state().time > t + 0.15, paused.time, { timeout: 3000 });
  const resumed = await state(page);
  assert.equal(resumed.modal, null);
  assert.ok(resumed.time > paused.time);
  assertNoErrors(errors);
});

test('TC-11. Перезапуск из паузы сбрасывает очки, серию и миссию', async ({ page, errors }) => {
  await start(page);
  await freezeVictim(page);
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.__game.state().jumps === 1);
  await page.waitForTimeout(200);
  await page.keyboard.press('KeyP');
  await page.waitForFunction(() => window.__game.state().phase === 'paused');
  const paused = await state(page);
  assert.ok(paused.score >= 10);
  assert.equal(paused.streak, 1);
  await page.click('#btn-restart-pause');
  await page.waitForFunction(() => window.__game.state().phase === 'playing');
  const restarted = await state(page);
  assert.equal(restarted.missionIndex, 0);
  assert.equal(restarted.jumps, 0);
  assert.equal(restarted.score, 0);
  assert.equal(restarted.streak, 0);
  assert.equal(restarted.maxStreak, 0);
  assert.equal(restarted.missionJumps, 0);
  assert.deepEqual(restarted.badges, []);
  assert.ok(restarted.time < 1, 'После перезапуска таймер должен идти с начала');
  assert.equal(restarted.modal, null);
  assertNoErrors(errors);
});

test('TC-12. Возврат в главное меню из паузы', async ({ page, errors }) => {
  await start(page);
  await freezeVictim(page);
  await page.keyboard.press('KeyP');
  await page.waitForFunction(() => window.__game.state().phase === 'paused');
  await page.click('#btn-menu-pause');
  await page.waitForFunction(() => window.__game.state().phase === 'start');
  const current = await state(page);
  assert.equal(current.modal, 'modal-start');
  assert.equal(current.score, 0);
  assert.equal(current.missionIndex, 0);
  assert.equal(await page.locator('#btn-start').isVisible(), true);
  assertNoErrors(errors);
});

test('TC-13. Рекорд и бейджи сохраняются после перезагрузки', async ({ page, errors }) => {
  await winViaDebug(page);
  const win = await state(page);
  assert.ok(win.record.bestScore > 0, 'После победы должен сохраниться рекорд');
  assert.ok(win.record.bestTime !== null);
  assert.ok(win.record.badges.length >= 1);
  const bestScore = win.record.bestScore;
  const bestTime = win.record.bestTime;
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__game && window.__game.state);
  const reloaded = await state(page);
  assert.equal(reloaded.phase, 'start');
  assert.equal(reloaded.record.bestScore, bestScore);
  assert.equal(reloaded.record.bestTime, bestTime);
  assert.ok(reloaded.record.wins >= 1);
  assert.match(await page.locator('#start-record').innerText(), new RegExp(String(bestScore)));
  assert.match(await page.locator('#start-record').innerText(), /рекорд/i);
  assertNoErrors(errors);
});

test('TC-14. CTA-форма: валидация email, успех и приватность', async ({ page, errors }) => {
  await winViaDebug(page);
  await page.click('#lead-submit');
  assert.equal(await page.locator('#lead-form').evaluate((el) => el.classList.contains('has-error')), true);
  assert.match(await page.locator('#form-note').innerText(), /Проверьте адрес/);
  await page.fill('#lead-email', 'not-an-email');
  await page.click('#lead-submit');
  assert.equal(await page.locator('#lead-form').evaluate((el) => el.classList.contains('has-error')), true);
  await page.fill('#lead-email', 'student@example.com');
  await page.click('#lead-submit');
  await page.waitForFunction(() => !document.querySelector('#lead-success').classList.contains('hidden'));
  assert.equal(await page.locator('#lead-form').isVisible(), false);
  const successText = await page.locator('#lead-success').innerText();
  assert.match(successText, /student@example\.com/);
  assert.match(successText, /SOCRATES26/);
  const events = await page.evaluate(() => window.__game.events());
  assert.ok(events.some((e) => e.type === 'lead_submit'));
  assert.equal(JSON.stringify(events).includes('student@example.com'), false, 'Email не должен попадать в события');
  const storage = await page.evaluate(() => Object.values(localStorage).join('\n'));
  assert.equal(storage.includes('student@example.com'), false, 'Email не должен попадать в localStorage');
  assertNoErrors(errors);
});

test('TC-15. Звук: переключатель, сохранение настройки', async ({ page, errors }) => {
  await start(page);
  assert.equal(await page.locator('#btn-sound').getAttribute('aria-pressed'), 'true');
  await page.click('#btn-sound');
  assert.equal(await page.locator('#btn-sound').getAttribute('aria-pressed'), 'false');
  assert.equal(await page.evaluate(() => window.__game.state().soundOn), false);
  assert.equal(await page.evaluate(() => localStorage.getItem('socratic-start.sound.v1')), '0');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__game && window.__game.state);
  assert.equal((await state(page)).soundOn, false);
  await start(page);
  assert.equal(await page.locator('#btn-sound').getAttribute('aria-pressed'), 'false');
  await page.click('#btn-sound');
  assert.equal(await page.locator('#btn-sound').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.evaluate(() => window.__game.state().soundOn), true);
  assertNoErrors(errors);
});

test('TC-16. Портретный режим и сенсорное управление (390×844)', async ({ page, errors }) => {
  const layout = await page.evaluate(() => {
    const rect = (selector) => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: b.x, y: b.y, w: b.width, h: b.height, bottom: b.bottom };
    };
    return {
      innerW: window.innerWidth,
      innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth,
      stage: rect('#stage'),
      hud: rect('#hud'),
      mission: rect('#mission-bar'),
      startBtn: rect('#btn-start'),
      touchDisplay: getComputedStyle(document.querySelector('.touch-controls')).display,
    };
  });
  assert.ok(layout.scrollW <= layout.innerW, 'Не должно быть горизонтального скролла');
  assert.ok(layout.startBtn.bottom <= layout.innerH, 'Кнопка «Начать путь» должна быть видна');
  assert.ok(layout.stage.h > layout.stage.w, 'В портрете сцена должна быть выше ширины');
  assert.ok(layout.hud.bottom <= layout.mission.y + 1, 'HUD должен быть над прогрессом');
  assert.ok(layout.mission.bottom <= layout.stage.y + 1, 'Прогресс должен быть над сценой');
  assert.equal(layout.touchDisplay, 'none');
  await page.tap('#btn-start');
  await page.waitForFunction(() => window.__game.state().phase === 'playing');
  await page.waitForFunction(() => window.__game.state().player.x > 140, null, { timeout: 3000 });
  await freezeVictim(page);
  await freezePlayer(page);
  assert.equal(await page.locator('.touch-jump').isVisible(), true);
  await page.tap('#touch-jump');
  await page.waitForFunction(() => window.__game.state().jumps === 1);
  await page.waitForFunction(() => window.__game.state().bubble.visible === true);
  const bubble = await page.evaluate(() => {
    const g = document.getElementById('quote-bubble');
    const lines = [...g.querySelectorAll('text')].slice(1);
    const stage = document.getElementById('stage').getBoundingClientRect();
    const b = g.getBoundingClientRect();
    return {
      fontSize: Number(lines[0]?.getAttribute('font-size') || 0),
      within:
        b.left >= stage.left - 2 &&
        b.right <= stage.right + 2 &&
        b.top >= stage.top - 2 &&
        b.bottom <= stage.bottom + 2,
    };
  });
  assert.ok(bubble.fontSize >= 20, 'Текст мысли в портрете должен быть крупным');
  assert.ok(bubble.within, 'Облачко должно целиком помещаться в сцену');
  assert.equal(await page.locator('#coach-tip').evaluate((el) => el.classList.contains('is-hidden')), true);
  await page.waitForFunction(() => window.__game.state().player.onGround === true, null, { timeout: 3000 });
  const box = await page.locator('#stage').boundingBox();
  await page.touchscreen.tap(box.x + box.width * 0.5, box.y + box.height * 0.55);
  await page.waitForFunction(() => window.__game.state().jumps === 2, null, { timeout: 3000 });
  assert.equal((await state(page)).jumps, 2);
  assertNoErrors(errors);
}, { mobile: true, viewport: { width: 390, height: 844 } });

test('TC-17. Компактный экран 320×568: всё помещается без наложений', async ({ page, errors }) => {
  const initial = await page.evaluate(() => {
    const b = document.querySelector('#modal-start .modal-card').getBoundingClientRect();
    return {
      bottom: b.bottom,
      innerH: window.innerHeight,
      innerW: window.innerWidth,
      scrollW: document.documentElement.scrollWidth,
    };
  });
  assert.ok(initial.bottom <= initial.innerH, 'Стартовая карточка должна помещаться в 568 px');
  assert.ok(initial.scrollW <= initial.innerW);
  assert.equal(await page.locator('#btn-start').isVisible(), true);
  await page.tap('#btn-start');
  await page.waitForFunction(() => window.__game.state().phase === 'playing');
  const layout = await page.evaluate(() => {
    const rect = (selector) => {
      const el = document.querySelector(selector);
      const b = el.getBoundingClientRect();
      return { top: b.top, bottom: b.bottom, left: b.left, right: b.right, w: b.width, h: b.height };
    };
    return {
      innerW: window.innerWidth,
      innerH: window.innerHeight,
      scrollW: document.documentElement.scrollWidth,
      headerDisplay: getComputedStyle(document.querySelector('.site-header')).display,
      hud: rect('#hud'),
      mission: rect('#mission-bar'),
      stage: rect('#stage'),
      jump: rect('#touch-jump'),
    };
  });
  assert.ok(layout.scrollW <= layout.innerW, 'Нет горизонтального скролла');
  assert.equal(layout.headerDisplay, 'none');
  assert.ok(layout.hud.bottom <= layout.mission.top + 1, 'HUD не должен перекрывать миссию');
  assert.ok(layout.mission.bottom <= layout.stage.top + 1, 'Прогресс не должен перекрывать сцену');
  assert.ok(layout.stage.bottom <= layout.jump.top + 1, 'Кнопка прыжка не должна перекрывать сцену');
  assert.ok(layout.jump.bottom <= layout.innerH, 'Кнопка прыжка должна быть в пределах экрана');
  assertNoErrors(errors);
}, { mobile: true, viewport: { width: 320, height: 568 } });

test('TC-18. Граница побега относительно ширины сцены', async ({ page, errors }) => {
  await start(page);
  await freezePlayer(page);
  await freezeVictim(page);
  const base = await state(page);
  const viewWidth = base.viewport.width;
  const cameraX = base.cameraX;
  await page.evaluate(
    ([x]) => window.__game.debug.teleportVictim(x),
    [cameraX + viewWidth + 24 - 2],
  );
  await page.waitForTimeout(180);
  const safe = await state(page);
  assert.equal(safe.phase, 'playing', 'На 2 ед. внутри границы игра ещё идёт');
  await page.evaluate(
    ([x]) => window.__game.debug.teleportVictim(x),
    [cameraX + viewWidth + 24 + 0.5],
  );
  await page.waitForFunction(() => window.__game.state().phase === 'lose', null, { timeout: 3000 });
  const lost = await state(page);
  assert.match(await page.locator('#result-title').innerText(), /Афинянин/);
  assertNoErrors(errors);
});

test('TC-19. Генерация 200 платформ и четыре типа', async ({ page, errors }) => {
  await start(page);
  await freezePlayer(page);
  await freezeVictim(page);
  const before = await state(page);
  const generated = await page.evaluate(() => window.__game.debug.generatePlatforms(200));
  const after = await state(page);
  assert.equal(after.platforms.generated - before.platforms.generated, 200);
  assert.equal(generated.active, after.platforms.active);
  const types = new Set((await page.evaluate(() => window.__game.platforms())).map((p) => p.type));
  for (const type of ['roof', 'columns', 'statue', 'arches']) {
    assert.ok(types.has(type), `Не сгенерирован тип ${type}`);
  }
  assert.ok(after.platforms.active > 200);
  assertNoErrors(errors);
});

test('TC-20. Нет внешних запросов и ошибок загрузки', async ({ page, errors, baseUrl }) => {
  await start(page);
  await freezeVictim(page);
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.__game.state().jumps === 1);
  await page.waitForTimeout(350);
  const resources = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((entry) => entry.name),
  );
  const external = resources.filter(
    (url) => !url.startsWith(baseUrl) && !url.startsWith('data:') && !url.startsWith('blob:'),
  );
  assert.deepEqual(external, [], 'Не должно быть внешних запросов');
  assert.ok(resources.length >= 4, 'Локальные ресурсы должны загружаться');
  assertNoErrors(errors);
});

test('TC-21. Запуск Enter, прыжки W и ↑', async ({ page, errors }) => {
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__game.state().phase === 'playing');
  await freezeVictim(page);
  await page.keyboard.press('KeyW');
  await page.waitForFunction(() => window.__game.state().jumps === 1);
  await page.waitForFunction(() => window.__game.state().player.onGround === true, null, { timeout: 3000 });
  await page.keyboard.press('ArrowUp');
  await page.waitForFunction(() => window.__game.state().jumps === 2, null, { timeout: 3000 });
  const current = await state(page);
  assert.equal(current.jumps, 2);
  assert.equal(current.missionJumps, 2);
  assert.equal(current.phase, 'playing');
  assert.ok(current.bubble.visible);
  assertNoErrors(errors);
});

test('TC-22. Камера и бесконечная генерация в реальном времени', async ({ page, errors }) => {
  await start(page);
  const before = await state(page);
  await runBotFor(page, 2600);
  const after = await state(page);
  assert.ok(after.cameraX > 200, 'Камера должна следовать за Сократом');
  assert.ok(after.distance > 650, 'Сократ должен продвинуться по миру');
  assert.ok(after.platforms.generated > before.platforms.generated);
  assert.ok((await page.evaluate(() => window.__game.platforms())).length > 0);
  assert.equal(after.phase, 'playing');
  assertNoErrors(errors);
});

// ---------- Запуск ----------

async function main() {
  const filter = process.env.TEST_FILTER || '';
  const selected = filter ? tests.filter((testCase) => testCase.name.includes(filter)) : tests;
  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  const results = [];
  let failed = 0;
  try {
    for (const testCase of selected) {
      const started = Date.now();
      const options = testCase.options || {};
      const context = await browser.newContext(
        options.mobile
          ? {
              viewport: options.viewport || { width: 390, height: 844 },
              isMobile: true,
              hasTouch: true,
              deviceScaleFactor: 2,
            }
          : { viewport: options.viewport || { width: 1440, height: 900 } },
      );
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(`console: ${message.text()}`);
      });
      try {
        await page.goto(`${baseUrl}/?seed=${TEST_SEED}`, { waitUntil: 'networkidle' });
        await page.waitForFunction(() => window.__game && window.__game.state);
        await testCase.fn({ page, errors, baseUrl });
        results.push({
          name: testCase.name,
          status: 'passed',
          durationMs: Date.now() - started,
        });
        console.log(`PASS  ${testCase.name} (${formatDuration(Date.now() - started)})`);
      } catch (error) {
        failed += 1;
        results.push({
          name: testCase.name,
          status: 'failed',
          durationMs: Date.now() - started,
          error: error.stack || String(error),
        });
        console.error(`FAIL  ${testCase.name} (${formatDuration(Date.now() - started)})`);
        console.error(String(error.stack || error));
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  const summary = {
    total: results.length,
    passed: results.length - failed,
    failed,
    filter: filter || null,
    finishedAt: new Date().toISOString(),
    browser: path.basename(CHROME_PATH),
    results,
  };
  const resultFile = process.env.TEST_RESULT_FILE || 'last-run.json';
  fs.writeFileSync(path.join(__dirname, resultFile), JSON.stringify(summary, null, 2));
  console.log(`\nИТОГО: ${summary.passed}/${summary.total} тестов прошло, ${summary.failed} не прошло.`);
  process.exitCode = failed > 0 ? 1 : 0;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
