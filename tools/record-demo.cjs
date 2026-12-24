/*
 * Автоматическая запись видео-демо 2–3 минуты.
 * Запуск: node tools/record-demo.cjs
 * Требуется playwright-core и ffmpeg в PATH.
 * Запись идёт в headless-браузере и не использует экран/мышь пользователя.
 */

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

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
const VIDEO_DIR = path.join(ROOT, 'video');
const RAW_DIR = path.join(VIDEO_DIR, '_raw');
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

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  fs.mkdirSync(RAW_DIR, { recursive: true });
  for (const name of fs.readdirSync(RAW_DIR)) {
    if (name.endsWith('.webm')) fs.rmSync(path.join(RAW_DIR, name), { force: true });
  }

  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  let rawPath = null;
  try {
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
      recordVideo: { dir: RAW_DIR, size: { width: 1920, height: 1080 } },
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    console.log('Открываю демо-сцену...');
    await page.goto(`${baseUrl}/tools/demo-stage.html`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => {
      const frame = document.getElementById('game-frame');
      return frame && frame.contentWindow && frame.contentWindow.__game && frame.contentWindow.__game.state;
    });
    const frame = page.frames().find((item) => item.url().includes('index.html'));
    if (!frame) throw new Error('Не найден iframe с игрой');
    const fstate = () => frame.evaluate(() => window.__game.state());
    const show = (key) => page.evaluate((name) => window.showPanel(name), key);
    const freezeGame = (flag) =>
      frame.evaluate((value) => {
        window.__game.debug.freezePlayer(value);
        window.__game.debug.freezeVictim(value);
      }, flag);

    async function botToEnd() {
      let lastJumpAt = 0;
      const startedAt = Date.now();
      while (Date.now() - startedAt < 90000) {
        const s = await fstate();
        if (s.phase === 'win' || s.phase === 'lose') return s;
        if (s.phase === 'mission') return s;
        if (s.phase === 'playing') {
          const now = Date.now();
          if (
            s.player.onGround &&
            s.player.platformX2 !== null &&
            now - lastJumpAt > 170 &&
            s.player.x > s.player.platformX2 - 35
          ) {
            // Диспатчим настоящее сенсорное нажатие на кнопку «Прыжок»:
            // так быстрее, чем Playwright-клик, и бот не опаздывает на край платформы.
            await frame.evaluate(() => {
              const button = document.getElementById('touch-jump');
              const options = {
                bubbles: true,
                cancelable: true,
                pointerId: 21,
                pointerType: 'touch',
                isPrimary: true,
                button: 0,
              };
              button.dispatchEvent(new PointerEvent('pointerdown', options));
              button.dispatchEvent(new PointerEvent('pointerup', options));
            });
            lastJumpAt = now;
          }
        }
        await wait(22);
      }
      throw new Error('Бот не дошёл до конца забега');
    }

    await wait(900);
    await show('intro');
    console.log('01 / intro');
    await wait(13000);

    await show('start');
    console.log('02 / start');
    await wait(11000);

    await frame.locator('#btn-start').click();
    await frame.waitForFunction(() => window.__game.state().phase === 'playing');
    await freezeGame(true);
    await wait(450);
    await show('m1');
    console.log('03 / mission 1');
    await wait(2700);
    await freezeGame(false);
    let s = await botToEnd();
    if (s.phase !== 'mission') throw new Error(`Миссия 1 не завершена: ${s.phase}`);
    await wait(750);
    await show('m1done');
    await wait(5200);
    await frame.locator('#btn-next-mission').click();
    await frame.waitForFunction(() => window.__game.state().phase === 'playing');
    await freezeGame(true);
    await wait(450);
    await show('m2');
    console.log('04 / mission 2');
    await wait(2400);
    await freezeGame(false);
    s = await botToEnd();
    if (s.phase !== 'mission') throw new Error(`Миссия 2 не завершена: ${s.phase}`);
    await wait(750);
    await wait(4600);
    await frame.locator('#btn-next-mission').click();
    await frame.waitForFunction(() => window.__game.state().phase === 'playing');
    await freezeGame(true);
    await wait(450);
    await show('m3');
    console.log('05 / mission 3');
    await wait(2400);
    await freezeGame(false);
    s = await botToEnd();
    if (s.phase !== 'win') throw new Error(`Ожидалась победа: ${s.phase}`);
    await wait(900);
    await show('win');
    console.log('06 / win', s.score, s.time);
    await wait(8500);

    await frame.locator('#lead-email').fill('student@example.com');
    await wait(550);
    await frame.locator('#lead-submit').click();
    await wait(3600);

    await show('outro');
    console.log('07 / outro');
    await wait(17000);

    console.log('console errors:', errors.length, errors);
    const video = page.video();
    await context.close();
    rawPath = await video.path();
    console.log('raw video:', rawPath);
  } finally {
    await browser.close();
    server.close();
  }

  if (!rawPath || !fs.existsSync(rawPath)) throw new Error('Видео не создано');
  const outPath = path.join(VIDEO_DIR, 'socratic-start-demo.mp4');
  console.log('Кодирую MP4...');
  const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
  const result = spawnSync(
    ffmpeg,
    [
      '-y',
      '-i',
      rawPath,
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '20',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-an',
      outPath,
    ],
    { stdio: 'inherit' },
  );
  if (result.status !== 0) throw new Error(`ffmpeg завершился с кодом ${result.status}`);
  // Оставляем только итоговый MP4; при желании сырой WebM можно сохранить.
  fs.rmSync(RAW_DIR, { recursive: true, force: true });
  const stat = fs.statSync(outPath);
  console.log(`Готово: ${outPath} (${(stat.size / 1024 / 1024).toFixed(1)} МБ)`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
