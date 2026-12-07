// Play-test + screenshot script for Misteri Ruang Lab Fisika.
// Uses the lemo-opuscar playwright-core install and the headless-shell binary.
// Run with the game served on http://localhost:8080 (node serve.ts).
const { chromium } = require('/home/hatch/workspace/lemo-opuscar/node_modules/playwright-core');
const fs = require('node:fs');

const SHELL = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const BASE = 'http://localhost:8080/index.html';
const OUT = '/tmp/makefun-shots';
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({ executablePath: SHELL, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (m) => { if (m.type() === 'error') console.log('[page error]', m.text()); });
  page.on('pageerror', (e) => console.log('[pageerror]', String(e)));

  const shot = async (query, name) => {
    await page.goto(`${BASE}${query}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__ready === true, { timeout: 15000 });
    await sleep(400);
    await page.screenshot({ path: `${OUT}/${name}.png` });
    console.log('shot', name, 'ok');
  };

  // 1. The four staged screenshots.
  await shot('?shot=start&seed=1', '1-start');
  await shot('?shot=play&seed=1', '2-play');
  await shot('?shot=found&seed=1', '3-found');
  await shot('?shot=win&seed=1', '4-win');

  // 2. Real play-through: click to start, then the three hotspots, expect WIN.
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__ready === true, { timeout: 15000 });
  await sleep(300);
  const state = () => page.evaluate(() => ({
    screen: window.__game.state.screen,
    found: [...window.__game.state.found],
    timeLeft: Math.round(window.__game.state.timeLeft),
  }));
  console.log('before start:', JSON.stringify(await state()));
  await page.mouse.click(640, 360); // title -> start
  await sleep(200);
  console.log('after start:', JSON.stringify(await state()));
  await page.mouse.click(920, 320); // cabinet
  await sleep(300);
  console.log('after cabinet:', JSON.stringify(await state()));
  await page.mouse.click(270, 235); // board
  await sleep(300);
  console.log('after board:', JSON.stringify(await state()));
  await page.mouse.click(250, 460); // table
  await sleep(500);
  console.log('after table:', JSON.stringify(await state()));
  await page.screenshot({ path: `${OUT}/playtest-win.png` });

  // 3. Lose path: force the timer almost out, wait, expect LOSE.
  await page.mouse.click(640, 360); // win panel -> restart
  await sleep(200);
  await page.evaluate(() => { window.__game.state.timeLeft = 0.5; });
  await sleep(1200);
  console.log('lose check:', JSON.stringify(await state()));
  await page.screenshot({ path: `${OUT}/playtest-lose.png` });

  // 4. Restart from lose panel.
  await page.mouse.click(640, 360);
  await sleep(200);
  console.log('after restart:', JSON.stringify(await state()));

  await browser.close();
  console.log('DONE');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
