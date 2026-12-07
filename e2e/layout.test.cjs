// Run: node --test "e2e/*.test.cjs"
// Layout and colour checks against replica/design/tokens.json, measured from screenshots of the
// reference mobile app on an iPhone 11 Pro Max (414x896, safe area 44 / 34). Case IDs: L1 to L11 in replica/test-plan.md.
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

test('L1 nav circle buttons are 44 px with a rim, inset 20, 12 px apart, centred at y 66', () => withApp(async ({ page }) => {
  const a = await rect(page, '#nav button', 0), b = await rect(page, '#nav button', 1), c = await rect(page, '#nav button', 2);
  for (const r of [a, b, c]) { near(r.w, 44, 0.5, 'width'); near(r.h, 44, 0.5, 'height'); near(r.y + r.h / 2, 66, 1, 'centre y'); }
  near(a.x, 20, 0.5, 'left inset');
  near(414 - c.r, 20, 0.5, 'right inset');
  near(c.x - b.r, 12, 0.5, 'gap');
  assert.equal(await css(page, '#nav button', 'backgroundColor'), 'rgb(24, 24, 24)');
}));

test('L2 tab bar pill: 21 px side margins, 62 px high, 21 px above the bottom, flat dark fill', () => withApp(async ({ page }) => {
  const r = await rect(page, '#tabbar');
  near(r.x, 21, 0.5, 'left'); near(414 - r.r, 21, 0.5, 'right'); near(r.h, 62, 0.5, 'height'); near(896 - r.b, 21, 0.5, 'bottom gap');
  assert.equal(await css(page, '#tabbar', 'backgroundColor'), 'rgb(24, 24, 24)');
  assert.equal(await css(page, '#tabbar button.on', 'color'), 'rgb(82, 171, 248)');
  assert.equal(await css(page, '#tabbar .cap', 'backgroundColor'), 'rgb(58, 58, 58)');
  const cap = await rect(page, '#tabbar .cap'), on = await rect(page, '#tabbar button.on');
  for (const k of ['x', 'y', 'w', 'h']) near(cap[k], on[k], 0.6, 'capsule ' + k + ' matches the active tab');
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

// Enough closed trades that the History list is longer than the screen and ends at the bottom.
const seedMany = (page, n = 14) => page.evaluate(n => {
  const now = Date.now();
  for (let i = 0; i < n; i++) {
    const p = i % 3 === 0 ? -22.1 : 15.3 + i;
    AT.S.closed.push({ id: 9000 + i, pos: 8000 + i, side: i % 2 ? 'sell' : 'buy', vol: 0.02, open: 3609.2 + i, close: 3598.16 + i, t1: now - (900 - i * 30) * 60000, t2: now - (880 - i * 30) * 60000, sl: null, tp: null, profit: p, reason: '' });
    AT.S.deals.push({ id: 9100 + i, t: now - (880 - i * 30) * 60000, type: 'sell', entry: 'out', vol: 0.02, price: 3598.16, profit: p, comment: '' });
  }
}, n);

test('L9 history nav: pill 262 wide from x 76, 48 high, centred at y 66, capsules 79 x 40, labels 15 px, circles beside it', () => withApp(async ({ page }) => {
  await tab(page, 'Riwayat');
  await page.waitForSelector('#nav .seg');
  const seg = await rect(page, '#nav .seg'), cap = await rect(page, '#nav .seg button.on');
  near(seg.x, 76, 0.5, 'pill left'); near(seg.w, 262, 0.5, 'pill width'); near(seg.h, 48, 0.5, 'pill height'); near(seg.y + seg.h / 2, 66, 1, 'pill centre y');
  near(cap.x, 80, 0.5, 'capsule left'); near(cap.w, 79.3, 0.5, 'capsule width'); near(cap.h, 40, 0.5, 'capsule height');
  assert.equal(await css(page, '#nav .seg', 'backgroundColor'), 'rgb(24, 24, 24)');
  assert.equal(await css(page, '#nav .seg button.on', 'backgroundColor'), 'rgb(58, 58, 58)');
  assert.equal(await css(page, '#nav .seg button', 'fontSize'), '15px');
  const l = await rect(page, '#nav > button', 0), r = await rect(page, '#nav > button', 1);
  near(seg.x - l.r, 12, 0.5, 'gap to left circle'); near(r.x - seg.r, 12, 0.5, 'gap to right circle');
  near(l.y + l.h / 2, 66, 1, 'circle centre y');
}));

test('L10 history summary: rows 23.3 apart, inset 20, last row ends 96 above the bottom edge when scrolled down', () => withApp(async ({ page }) => {
  await seedMany(page);
  await tab(page, 'Riwayat');
  await page.waitForSelector('#v-history .hsum .kv');
  const k0 = await rect(page, '#v-history .hsum .kv', 0), k1 = await rect(page, '#v-history .hsum .kv', 1), k4 = await rect(page, '#v-history .hsum .kv', 4);
  near(k1.y - k0.y, 23.3, 0.3, 'pitch'); near(k4.y - k0.y, 4 * 23.3, 0.5, 'pitch over five rows');
  near(k0.x, 20, 0.5, 'left inset'); near(414 - k0.r, 20, 0.5, 'right inset');
  near(896 - k4.b, 96, 1.5, 'last row to the bottom edge');
  assert.equal(await css(page, '#v-history .hsum .kv', 'fontSize'), '17px');
}));

test('L11 trade empty state: icon art is 122 x 115 and centred at x 207, y 448', () => withApp(async ({ page }) => {
  await tab(page, 'Trade');
  await page.waitForSelector('#v-trade .empty svg');
  // the path box excludes the 13-unit stroke; the svg is 165 px for a 160-unit view box
  const k = 165 / 160, p = await rect(page, '#v-trade .empty svg path');
  near(p.w + 13 * k, 122.7, 1.5, 'art width'); near(p.h + 13 * k, 114.7, 1.5, 'art height');
  near(p.x + p.w / 2, 206.7, 1.5, 'art centre x'); near(p.y + p.h / 2, 448, 1.5, 'art centre y');
}));
