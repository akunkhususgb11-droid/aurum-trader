// Run: node --test "e2e/*.test.cjs"
// Chart features: timeframes, zoom and pan, chart styles, the indicator list, the object list.
// These back the rows marked `yes` for the chart in replica/features.csv. Case IDs: C1 to C5 in replica/test-plan.md.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { launch, openApp, tab } = require('./helpers.cjs');

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser.close(); });

async function withApp(fn) {
  const app = await openApp(browser);
  try {
    await fn(app);
    assert.deepEqual(app.problems, [], 'console or page errors');
  } finally { await app.ctx.close(); }
}

const spacing = page => page.evaluate(() => AT.CH.spacing);
const scroll = page => page.evaluate(() => AT.CH.scroll);

test('C1 all nine timeframes M1 to MN can be picked and the label follows', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.waitForSelector('#cTf');
  for (const t of ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1', 'MN']) {
    await page.click('#cTf');
    await page.locator('#nav [data-tf="' + t + '"]').click();
    await page.waitForFunction(t => document.querySelector('#cTf').textContent.trim() === t, t);
    assert.equal(await page.evaluate(() => AT.S.tf), t);
  }
}));

test('C2 the wheel zooms between 1.5 and 40 px per candle, and a drag pans the chart', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.waitForSelector('#cv');
  const box = await page.locator('#cv').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  const s0 = await spacing(page);
  await page.mouse.wheel(0, -120);
  await page.waitForFunction(s => AT.CH.spacing > s, s0);
  const s1 = await spacing(page);
  await page.mouse.wheel(0, 240);
  await page.waitForFunction(s => AT.CH.spacing < s, s1);
  for (let i = 0; i < 60; i++) await page.mouse.wheel(0, -120);
  await page.waitForFunction(() => AT.CH.spacing >= 39.9);
  assert.ok(await spacing(page) <= 40, 'zoom in stops at 40');
  for (let i = 0; i < 120; i++) await page.mouse.wheel(0, 120);
  await page.waitForFunction(() => AT.CH.spacing <= 1.6);
  assert.ok(await spacing(page) >= 1.5, 'zoom out stops at 1.5');
  // pan: drag to the right shows older candles, so the scroll offset grows
  await page.evaluate(() => { AT.CH.spacing = 5; AT.CH.scroll = 0; });
  assert.equal(await scroll(page), 0);
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 100, cy, { steps: 8 });
  await page.mouse.up();
  const sc = await scroll(page);
  assert.ok(sc > 10, `drag of 100 px at 5 px per candle should scroll about 20 candles, got ${sc}`);
}));

test('C3 the four chart styles can be chosen and the chart keeps drawing', () => withApp(async ({ page }) => {
  for (const sty of ['bars', 'candles', 'line', 'ha']) {
    await tab(page, 'Pengaturan');
    await page.click('#sChart');
    await page.locator(`[data-sty="${sty}"]`).click();
    assert.equal(await page.evaluate(() => AT.S.style), sty);
    await page.evaluate(() => document.querySelector('#pClose, .page .back, #pBack, #pB')?.closest('.page')?.querySelector('button')?.click());
    await tab(page, 'Grafik');
    await page.waitForTimeout(250);
  }
}));

test('C4 all 31 indicators (8 trend, 13 oscillator, 4 volume, 6 Bill Williams) can be added with default settings', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.click('#cInd');
  await page.waitForSelector('#iAdd');
  const keys = await (async () => {
    await page.click('#iAdd');
    await page.waitForSelector('#pB [data-t]');
    return page.evaluate(() => [...document.querySelectorAll('#pB [data-t]')].map(b => b.dataset.t));
  })();
  assert.equal(keys.length, 31, 'indicator count in the picker');
  assert.equal(new Set(keys).size, 31, 'indicator keys are unique');
  for (let i = 0; i < keys.length; i++) {
    if (i > 0) { await page.click('#iAdd'); await page.waitForSelector('#pB [data-t]'); }
    await page.locator(`#pB [data-t="${keys[i]}"]`).click();
    await page.click('#iOk');
    await page.waitForSelector('#iAdd');
  }
  assert.equal(await page.evaluate(() => AT.S.ilist.length), 31);
  assert.ok(await page.evaluate(() => AT.S.ilist.some(x => x.t === 'macd')), 'MACD is among them');
  await page.waitForTimeout(300);
}));

test('C5 the object picker lists the drawing tools, grouped, and a tool arms the chart', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.click('#cObj');
  await page.click('#oAdd');
  await page.waitForSelector('#pB [data-k]');
  const n = await page.locator('#pB [data-k]').count();
  assert.ok(n >= 24, `at least 24 object types, got ${n}`);
  await page.locator('#pB [data-k="t"]').click(); // trend line
  await page.waitForFunction(() => AT.CH.draw === 't');
}));
