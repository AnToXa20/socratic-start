/*
 * Регрессионный тест мобильной вёрстки в светлой/тёмной теме и при
 * принудительном затемнении Chrome (Android Auto Dark Theme).
 *
 * Проверяет, что объявление color-scheme: only light не даёт браузеру
 * перекрашивать SVG-персонажей и сцену, и сравнивает пиксели игрового поля
 * с эталоном в светлой теме.
 *
 * Запуск: node tests/theme-check.cjs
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
    throw new Error('Не найден playwright-core. Установите его или задайте PLAYWRIGHT_CORE_PATH.');
  }
}

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'theme-artifacts');
const CHROME_PATH = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FORCE_DARK_ARGS = [
  '--enable-features=WebContentsForceDark',
  '--blink-settings=forceDarkModeEnabled=true,preferredColorScheme=0',
];
const FORCE_DARK_MODE_ARGS = ['--enable-features=WebContentsForceDark', '--force-dark-mode'];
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

async function captureScenario(browser, baseUrl, scenario) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: scenario.colorScheme,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  await page.goto(`${baseUrl}/?seed=7`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__game && window.__game.state);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, `${scenario.name}-start.png`) });
  await page.tap('#btn-start');
  await page.waitForFunction(() => window.__game.state().phase === 'playing');

  // Детерминированное состояние: обе роли заморожены, Сократ стоит на крыше.
  await page.evaluate(() => {
    const game = window.__game;
    game.debug.setMission(0);
    game.debug.freezePlayer(true);
    game.debug.freezeVictim(true);
    game.debug.teleportPlayerToPlatform(0, 150);
  });
  await page.waitForTimeout(300);

  const meta = await page.evaluate(() => ({
    colorScheme: getComputedStyle(document.documentElement).colorScheme,
    meta: document.querySelector('meta[name="color-scheme"]')?.content || null,
    phase: window.__game.state().phase,
    x: window.__game.state().player.x,
    platform: window.__game.state().player.platform,
    errors: [],
  }));

  const stage = await page.locator('#stage').boundingBox();
  const stagePng = await page.screenshot({ clip: stage });
  await page.screenshot({ path: path.join(OUT, `${scenario.name}.png`) });
  const fullPng = await page.screenshot();

  await context.close();
  return { ...meta, errors, stagePng, fullPng, stage };
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const { server, baseUrl } = await startServer();
  const scenarios = [
    { name: 'light-normal', colorScheme: 'light', args: [] },
    { name: 'dark-normal', colorScheme: 'dark', args: [] },
    { name: 'dark-forced', colorScheme: 'dark', args: FORCE_DARK_ARGS },
    { name: 'dark-force-dark-mode', colorScheme: 'dark', args: FORCE_DARK_MODE_ARGS },
  ];
  const results = [];
  let baseline = null;
  try {
    for (const scenario of scenarios) {
      const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true, args: scenario.args });
      try {
        const data = await captureScenario(browser, baseUrl, scenario);
        assert.equal(data.phase, 'playing');
        assert.ok(data.meta && data.meta.toLowerCase().includes('only'), 'meta color-scheme должен содержать only');
        assert.ok(data.colorScheme.toLowerCase().includes('light') && data.colorScheme.toLowerCase().includes('only'), 'computed color-scheme должен быть only light');
        assert.deepEqual(data.errors, [], 'Нет ошибок в консоли');
        results.push({ name: scenario.name, colorScheme: scenario.colorScheme, meta: data.meta, computed: data.colorScheme, stage: data.stage, errors: data.errors });
        console.log(`OK ${scenario.name}: meta=${data.meta}; computed=${data.colorScheme}`);
        if (scenario.name === 'light-normal') {
          baseline = data;
          fs.writeFileSync(path.join(OUT, '_baseline-stage.png'), data.stagePng);
        } else {
          fs.writeFileSync(path.join(OUT, `_${scenario.name}-stage.png`), data.stagePng);
        }
        // Попиксельное сравнение выполняем в Chromium через canvas.
        if (scenario.name !== 'light-normal' && baseline) {
          const compareContext = await browser.newContext({ viewport: { width: 800, height: 900 } });
          const comparePage = await compareContext.newPage();
          const meanAbs = await comparePage.evaluate(async ([a, b]) => {
            const load = async (b64) => {
              const img = new Image();
              img.src = 'data:image/png;base64,' + b64;
              await img.decode();
              const c = document.createElement('canvas');
              c.width = img.width;
              c.height = img.height;
              const ctx = c.getContext('2d');
              ctx.drawImage(img, 0, 0);
              return ctx.getImageData(0, 0, c.width, c.height).data;
            };
            const da = await load(a);
            const db = await load(b);
            if (da.length !== db.length) return 999;
            let sum = 0;
            for (let i = 0; i < da.length; i += 4) {
              sum += Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
            }
            return sum / ((da.length / 4) * 3);
          }, [baseline.stagePng.toString('base64'), data.stagePng.toString('base64')]);
          await compareContext.close();
          results[results.length - 1].meanAbsDiffFromBaseline = Number(meanAbs.toFixed(3));
          console.log(`  pixel diff vs light-normal: ${Number(meanAbs).toFixed(3)} / 255`);
          assert.ok(meanAbs < 2, `Авто-затемнение изменило сцену: средняя попиксельная разница ${meanAbs}`);
        }
      } finally {
        await browser.close();
      }
    }
  } finally {
    server.close();
  }
  const summary = {
    total: results.length,
    passed: results.length,
    checkedAt: new Date().toISOString(),
    viewport: '390×844 @2x (isMobile, hasTouch)',
    forceDarkArgs: FORCE_DARK_ARGS,
    forceDarkModeArgs: FORCE_DARK_MODE_ARGS,
    results,
  };
  fs.writeFileSync(path.join(__dirname, 'theme-result.json'), JSON.stringify(summary, null, 2));
  console.log(`\nИТОГО: ${results.length}/${results.length} сценариев прошло. Скриншоты: ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
