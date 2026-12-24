/*
 * Снимает финальные скриншоты для README и презентации.
 * Запуск: node tools/capture-screenshots.cjs
 * Требуется playwright-core (см. tests/run-tests.cjs).
 */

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
    throw new Error('Не найден playwright-core. Установите его или задайте PLAYWRIGHT_CORE_PATH.');
  }
}

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'screenshots');
const CHROME_PATH = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let relative = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      if (relative === '/') relative = '/index.html';
      const filePath = path.resolve(ROOT, '.' + relative);
      if (!filePath.startsWith(ROOT + path.sep)) {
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
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` }));
  });
}

async function state(page) {
  return page.evaluate(() => window.__game.state());
}

async function blur(page) {
  await page.evaluate(() => {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
  });
}

async function shot(page, name) {
  await blur(page);
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(OUT, name) });
  console.log('shot', name);
}

/**
 * Ведёт игру ботом. onState вызывается на каждом шаге; если возвращает true,
 * цикл прерывается и функция возвращает состояние.
 */
async function botLoop(page, options = {}) {
  const { limitMs = 90000, onState = null, press = 'Space' } = options;
  let lastJumpAt = 0;
  const startedAt = Date.now();
  while (Date.now() - startedAt < limitMs) {
    const current = await state(page);
    if (onState) {
      const stop = await onState(current);
      if (stop) return current;
    }
    if (current.phase === 'win' || current.phase === 'lose') return current;
    if (current.phase === 'mission') {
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
        if (press) await page.keyboard.press(press);
        else await page.locator('#touch-jump').tap();
        lastJumpAt = now;
      }
    }
    await page.waitForTimeout(25);
  }
  throw new Error('Bot loop timeout');
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  try {
    // ---------- Desktop ----------
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const page = await desktop.newPage();
    await page.goto(`${baseUrl}/?seed=7`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__game && window.__game.state);
    await page.waitForTimeout(650);
    await shot(page, '01-start-desktop.png');

    await page.click('#btn-start');
    await page.waitForFunction(() => window.__game.state().phase === 'playing');
    let gameplayCaptured = false;
    let missionShot = false;
    let mission2Captured = false;
    let resultShot = false;

    const outcome = await botLoop(page, {
      onState: async (current) => {
        if (
          !gameplayCaptured &&
          current.phase === 'playing' &&
          current.missionIndex === 0 &&
          current.jumps >= 2 &&
          current.bubble.visible
        ) {
          await shot(page, '02-gameplay-desktop.png');
          gameplayCaptured = true;
        }
        if (
          !missionShot &&
          current.phase === 'mission' &&
          current.missionIndex === 0
        ) {
          await page.waitForTimeout(420);
          await shot(page, '03-mission-desktop.png');
          missionShot = true;
        }
        if (
          !mission2Captured &&
          current.phase === 'playing' &&
          current.missionIndex === 1 &&
          current.jumps >= 10 &&
          current.bubble.visible
        ) {
          await shot(page, '04-gameplay2-desktop.png');
          mission2Captured = true;
        }
        if (
          !resultShot &&
          current.phase === 'win'
        ) {
          await page.waitForTimeout(900);
          await shot(page, '05-result-desktop.png');
          await page.waitForTimeout(3300);
          await shot(page, '06-result-clean-desktop.png');
          resultShot = true;
          return true;
        }
        return false;
      },
    });
    console.log('desktop outcome', outcome.phase, outcome.score, outcome.time);
    await desktop.close();

    // ---------- Mobile (portrait) ----------
    const mobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mpage = await mobile.newPage();
    await mpage.goto(`${baseUrl}/?seed=7`, { waitUntil: 'networkidle' });
    await mpage.waitForFunction(() => window.__game && window.__game.state);
    await mpage.waitForTimeout(600);
    await shot(mpage, '07-start-mobile.png');

    await mpage.tap('#btn-start');
    await mpage.waitForFunction(() => window.__game.state().phase === 'playing');
    let mgameplay = false;
    let mmission = false;
    let mresult = false;
    const moutcome = await botLoop(mpage, {
      press: null,
      onState: async (current) => {
        if (
          !mgameplay &&
          current.phase === 'playing' &&
          current.missionIndex === 0 &&
          current.jumps >= 2 &&
          current.bubble.visible
        ) {
          await shot(mpage, '08-gameplay-mobile.png');
          mgameplay = true;
        }
        if (!mmission && current.phase === 'mission' && current.missionIndex === 0) {
          await mpage.waitForTimeout(420);
          await shot(mpage, '09-mission-mobile.png');
          mmission = true;
        }
        if (!mresult && current.phase === 'win') {
          await mpage.waitForTimeout(900);
          await shot(mpage, '10-result-mobile.png');
          await mpage.waitForTimeout(3300);
          await shot(mpage, '11-result-clean-mobile.png');
          mresult = true;
          return true;
        }
        return false;
      },
    });
    console.log('mobile outcome', moutcome.phase, moutcome.score, moutcome.time);
    await mobile.close();

    console.log('Готово:', OUT);
  } finally {
    await browser.close();
    server.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
