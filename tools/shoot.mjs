// Playwright driver: takes the 4 entry screenshots and play-tests the game with real
// input (click to start, jump with Space, slide with Down, pause, restart), reporting
// console errors and the live game state. Run with the server up: node serve.ts, then
// node tools/shoot.mjs
import { chromium } from 'playwright-core';

const ROOT = new URL('..', import.meta.url).pathname;
const BASE = 'http://localhost:8080';
const EXE = `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell`;

const shots = [
  { name: '1-cover.jpg', query: '?shot=play&seed=20261128', viewport: { width: 1280, height: 720 } },
  { name: '2-start.jpg', query: '?shot=start&seed=20261128', viewport: { width: 1280, height: 720 } },
  { name: '3-end.jpg', query: '?shot=end&seed=20261128', viewport: { width: 1280, height: 720 } },
  { name: '4-win.jpg', query: '?shot=win&seed=20261128', viewport: { width: 1280, height: 720 } },
];

const browser = await chromium.launch({ executablePath: EXE });
const errors = [];

for (const shot of shots) {
  const page = await browser.newPage({ viewport: shot.viewport });
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`${shot.name}: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`${shot.name}: ${err.message}`));
  await page.goto(`${BASE}/${shot.query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 30000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${ROOT}screenshots/${shot.name}`, type: 'jpeg', quality: 82 });
  const state = await page.evaluate(() => ({
    screen: window.__game.screen,
    score: Math.round(window.__game.state.score),
    distance: Math.floor(window.__game.state.distance),
    lives: window.__game.state.lives,
    stage: window.__game.state.stage,
    corn: window.__game.state.cornGot,
  }));
  console.log(`shot ${shot.name}:`, JSON.stringify(state));
  await page.close();
}

// Interactive play-test: no ?shot, real clicks and keys.
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`playtest: ${msg.text()}`);
});
page.on('pageerror', (err) => errors.push(`playtest: ${err.message}`));
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__game !== undefined, null, { timeout: 15000 });
await page.waitForTimeout(600);
const before = await page.evaluate(() => ({ screen: window.__game.screen }));
await page.mouse.click(640, 360); // click START (title screen)
await page.waitForTimeout(500);
const started = await page.evaluate(() => ({ screen: window.__game.screen }));
await page.keyboard.press('Space'); // jump
await page.waitForTimeout(1200);
await page.keyboard.press('ArrowDown'); // slide
await page.waitForTimeout(1200);
const mid = await page.evaluate(() => ({
  screen: window.__game.screen,
  score: Math.round(window.__game.state.score),
  distance: Math.floor(window.__game.state.distance),
  lives: window.__game.state.lives,
  stage: window.__game.state.stage,
}));
await page.keyboard.press('p');
await page.waitForTimeout(300);
const paused = await page.evaluate(() => window.__game.screen);
await page.keyboard.press('p');
await page.waitForTimeout(300);
await page.keyboard.press('r');
await page.waitForTimeout(300);
const restarted = await page.evaluate(() => ({
  screen: window.__game.screen,
  distance: Math.floor(window.__game.state.distance),
  score: Math.round(window.__game.state.score),
  lives: window.__game.state.lives,
}));
console.log('playtest:', JSON.stringify({ before, started, mid, paused, restarted }, null, 2));
console.log('console errors:', errors.length ? errors : 'none');
await browser.close();
if (errors.length > 0) process.exit(1);
