// Helper for e2e tests. Needs the `playwright` package (npm i -D playwright).
const path = require('node:path');
const { chromium } = require('playwright');

const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
// Wednesday 10:00 UTC: market open. Saturday 10:00 UTC: market closed.
const OPEN_TIME = '2026-12-09T10:00:00Z';
const CLOSED_TIME = '2026-12-12T10:00:00Z';

async function launch() {
  return chromium.launch();
}

// A fresh context per test, so localStorage never leaks between tests.
// External hosts are blocked: the app falls back to its simulated feed.
async function openApp(browser, { time = OPEN_TIME, waitPrice = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.clock.install({ time: new Date(time) });
  await ctx.route(/^https?:/, r => r.abort());
  const page = await ctx.newPage();
  const problems = [];
  page.on('pageerror', e => problems.push('pageerror: ' + e.message));
  page.on('console', m => {
    // Blocked network calls are expected, not bugs.
    if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push('console: ' + m.text());
  });
  page.on('response', r => { if (r.status() >= 500) problems.push('5xx: ' + r.url()); });
  await page.goto(URL);
  if (waitPrice) await page.waitForFunction(() => window.AT && AT.M.bid > 0, null, { timeout: 15000 });
  return { ctx, page, problems };
}

const tab = (page, name) => page.getByRole('navigation').getByRole('button', { name, exact: true }).click();
const state = page => page.evaluate(() => JSON.parse(JSON.stringify(AT.S)));
const toast = page => page.locator('#toast').textContent();

module.exports = { launch, openApp, tab, state, toast, OPEN_TIME, CLOSED_TIME };
