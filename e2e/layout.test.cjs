// Run: node --test "e2e/*.test.cjs"
// Layout and colour checks against replica/design/tokens.json, measured from the MT5 iOS
// screenshots on an iPhone 11 Pro Max (414x896, safe area 44 / 34). Case IDs: L1 to L8 in replica/test-plan.md.
// Fonts are not compared here: headless Chromium has no Avenir Next Condensed.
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

const rect = (page, sel, i = 0) => page.evaluate(([sel, i]) => {
  const e = document.querySelectorAll(sel)[i];
  if (!e) return null;
  const r = e.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom };
}, [sel, i]);
const css = (page, sel, prop, i = 0) => page.evaluate(([sel, prop, i]) => getComputedStyle(document.querySelectorAll(sel)[i])[prop], [sel, prop, i]);
const near = (actual, expected, tol, what) => assert.ok(Math.abs(actual - expected) <= tol, `${what}: ${actual} is not ${expected} +-${tol}`);

// One open position and one closed trade, so Trade and History have rows to measure.
const seed = page => page.evaluate(() => {
  AT.marketOrder('buy', 0.02, null, null);
  const now = Date.now();
  AT.S.closed.push({ id: 9000, pos: 8000, side: 'buy', vol: 0.02, open: 3609.2, close: 3598.16, t1: now - 600000, t2: now - 500000, sl: null, tp: null, profit: -22.1, reason: '' });
  AT.S.deals.push({ id: 9100, t: now - 500000, type: 'sell', entry: 'out', vol: 0.02, price: 3598.16, profit: -22.1, comment: '' });
});

test('L1 nav circle buttons are 42 px, inset 20, 13 px apart, centred at y 66', () => withApp(async ({ page }) => {
  const a = await rect(page, '#nav button', 0), b = await rect(page, '#nav button', 1), c = await rect(page, '#nav button', 2);
  for (const r of [a, b, c]) { near(r.w, 42, 0.5, 'width'); near(r.h, 42, 0.5, 'height'); near(r.y + r.h / 2, 66, 1, 'centre y'); }
  near(a.x, 20, 0.5, 'left inset');
  near(414 - c.r, 20, 0.5, 'right inset');
  near(c.x - b.r, 13, 0.5, 'gap');
}));

test('L2 tab bar pill: 21 px side margins, 62 px high, 21 px above the bottom, flat dark fill', () => withApp(async ({ page }) => {
  const r = await rect(page, '#tabbar');
  near(r.x, 21, 0.5, 'left'); near(414 - r.r, 21, 0.5, 'right'); near(r.h, 62, 0.5, 'height'); near(896 - r.b, 21, 0.5, 'bottom gap');
  assert.equal(await css(page, '#tabbar', 'backgroundColor'), 'rgb(24, 24, 24)');
  assert.equal(await css(page, '#tabbar button.on', 'color'), 'rgb(82, 171, 248)');
  assert.equal(await css(page, '#tabbar button.on', 'backgroundColor'), 'rgb(58, 58, 58)');
  assert.equal(await css(page, '#tabbar button:not(.on)', 'color'), 'rgb(243, 243, 243)');
}));

test('L3 quotes: columns end at 287 and 401, rows 68 apart, digit sizes 19 / 30 / 19, up blue and down red', () => withApp(async ({ page }) => {
  const bid = await rect(page, '#v-quotes .qr .px', 0), ask = await rect(page, '#v-quotes .qr .px', 1);
  near(bid.r, 287, 1, 'bid right edge'); near(ask.r, 401, 1, 'ask right edge');
  near((await rect(page, '#v-quotes .qr', 1)).y - (await rect(page, '#v-quotes .qr', 0)).y, 68, 1, 'row pitch');
  assert.equal(await css(page, '#v-quotes .qr .px .price', 'fontSize'), '19px');
  assert.equal(await css(page, '#v-quotes .qr .px .price b', 'fontSize'), '30px');
  assert.equal(await css(page, '#v-quotes .qr .px .price sup', 'fontSize'), '19px');
  assert.equal(await css(page, '#v-quotes .qr .tm', 'color'), 'rgb(187, 187, 187)');
  const colours = await page.evaluate(() => [...document.querySelectorAll('#v-quotes .qr .px .price')].map(e => getComputedStyle(e).color));
  for (const c of colours) assert.ok(['rgb(59, 130, 246)', 'rgb(221, 83, 63)', 'rgb(255, 255, 255)'].includes(c), 'price colour ' + c);
}));

test('L4 chart: pane and one-click bar start at y 89, bar 41 high with 124 px blocks, TF label 18 px', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.waitForSelector('#oc');
  const oc = await rect(page, '#oc');
  near(oc.y, 89, 1, 'bar top'); near(oc.h, 41, 1, 'bar height');
  near((await rect(page, '#ocS')).w, 124, 1, 'sell block'); near((await rect(page, '#ocB')).w, 124, 1, 'buy block');
  assert.equal(await css(page, '#cTf', 'fontSize'), '18px');
  const tf = await rect(page, '#cTf');
  near(tf.x, 14, 1, 'TF label left');
  // buy block and sell block use the up or down colour, never the old blues and reds
  const fills = await page.evaluate(() => ['#ocS', '#ocB'].map(s => getComputedStyle(document.querySelector(s)).backgroundColor));
  for (const f of fills) assert.ok(['rgb(59, 130, 246)', 'rgb(221, 83, 63)'].includes(f), 'bar fill ' + f);
}));

test('L5 trade: summary rows inset 20 and 23.3 apart, title 23 px', () => withApp(async ({ page }) => {
  await seed(page);
  await tab(page, 'Trade');
  await page.waitForSelector('#v-trade .kv');
  const k0 = await rect(page, '#v-trade .kv', 0), k1 = await rect(page, '#v-trade .kv', 1), k2 = await rect(page, '#v-trade .kv', 2);
  near(k0.x, 20, 0.5, 'left inset'); near(414 - k0.r, 20, 0.5, 'right inset');
  near(k1.y - k0.y, 23.3, 0.3, 'pitch'); near(k2.y - k1.y, 23.3, 0.3, 'pitch');
  assert.equal(await css(page, '#nav .ttl .cond', 'fontSize'), '23px');
}));

test('L6 history: rows 57 apart and 20 inset, symbol 19 px, profit 18 px, second line 14 px muted', () => withApp(async ({ page }) => {
  await seed(page);
  await tab(page, 'Riwayat');
  await page.waitForSelector('#v-history .prow');
  const r0 = await rect(page, '#v-history .prow', 0), r1 = await rect(page, '#v-history .prow', 1);
  near(r1.y - r0.y, 57, 1, 'row pitch');
  near((await rect(page, '#v-history .prow .a b.cond')).x, 20, 0.5, 'left inset');
  assert.equal(await css(page, '#v-history .prow .a b.cond', 'fontSize'), '19px');
  assert.equal(await css(page, '#v-history .prow .prof', 'fontSize'), '18px');
  assert.equal(await css(page, '#v-history .prow .b', 'fontSize'), '14px');
  assert.equal(await css(page, '#v-history .prow .b', 'color'), 'rgb(187, 187, 187)');
}));

test('L7 settings: first card sits below the title, cards 20 from the edges and 20 apart, rows 48 / 54, tile at x 40, text at x 84', () => withApp(async ({ page }) => {
  await tab(page, 'Pengaturan');
  await page.waitForSelector('#v-settings .acard');
  const ttl = await rect(page, '#nav .ttl'), card = await rect(page, '#v-settings .acard'), grp = await rect(page, '#v-settings .grp', 0);
  assert.ok(card.y >= ttl.b, `card top ${card.y} overlaps the title, which ends at ${ttl.b}`); // bug B-003
  near(card.y, 98, 1, 'card top');
  near(card.x, 20, 0.5, 'card left'); near(414 - card.r, 20, 0.5, 'card right');
  near(grp.y - card.b, 20, 0.5, 'card gap');
  near((await rect(page, '#v-settings .srow', 0)).h, 48, 1, 'single row'); near((await rect(page, '#v-settings .srow', 1)).h, 54, 1, 'double row');
  near((await rect(page, '#v-settings .srow .ic', 0)).x, 40, 0.5, 'tile left'); near((await rect(page, '#v-settings .srow .ic', 0)).w, 29, 0.5, 'tile size');
  near((await rect(page, '#v-settings .srow .tx', 0)).x, 84, 0.5, 'text left');
  assert.equal(await page.locator('#v-settings .acard .top .chev').count(), 1, 'account header chevron');
}));

test('L8 saved chart colours: old defaults move to the new ones, own colours stay', () => withApp(async ({ page }) => {
  const reopen = async () => {
    await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide')); });
    await page.reload();
    await page.waitForFunction(() => window.AT && AT.S);
  };
  assert.deepEqual(await page.evaluate(() => [AT.S.cs.up, AT.S.cs.dn]), ['#51a399', '#dd5e56'], 'fresh defaults');
  await page.evaluate(() => { AT.S.cs.up = '#26a69a'; AT.S.cs.dn = '#ef5350'; });
  await reopen();
  assert.deepEqual(await page.evaluate(() => [AT.S.cs.up, AT.S.cs.dn]), ['#51a399', '#dd5e56'], 'old defaults replaced');
  await page.evaluate(() => { AT.S.cs.up = '#123456'; AT.S.cs.dn = '#654321'; });
  await reopen();
  assert.deepEqual(await page.evaluate(() => [AT.S.cs.up, AT.S.cs.dn]), ['#123456', '#654321'], 'own colours kept');
}));
