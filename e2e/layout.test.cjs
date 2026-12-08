// Run: node --test "e2e/*.test.cjs"
// Layout and colour checks against replica/design/tokens.json, measured from screenshots of the
// reference mobile app on an iPhone 11 Pro Max (414x896, safe area 44 / 34). Case IDs: L1 to L32 in replica/test-plan.md.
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
  near(cap.x, on.x - 6, 0.6, 'capsule sticks out 6 left of the active tab'); near(cap.w, on.w + 12, 0.6, 'capsule is 12 wider than the active tab'); near(cap.y, on.y, 0.6, 'capsule y'); near(cap.h, on.h, 0.6, 'capsule h');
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

test('L4 chart: the one-click bar starts at y 88 with a 1 px line, blocks 41 high from y 89 and 124 wide, TF label 17.4 px', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.waitForSelector('#oc');
  const oc = await rect(page, '#oc');
  near(oc.y, 88, 0.5, 'bar top'); near(oc.h, 42, 0.5, 'bar height');
  near((await rect(page, '#ocS')).y, 89, 0.5, 'block top'); near((await rect(page, '#ocS')).h, 41, 0.5, 'block height');
  near((await rect(page, '#ocS')).w, 124, 1, 'sell block'); near((await rect(page, '#ocB')).w, 124, 1, 'buy block');
  assert.equal(await css(page, '#cTf', 'fontSize'), '17.4px');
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
  assert.equal(await css(page, '#nav .seg', 'backgroundColor'), 'rgba(48, 48, 48, 0.5)', 'glass: 24 grey over black');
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

test('L11 trade empty state: icon traced from the real screenshot, 370 x 346 device px, top left at 436 / 1171', () => withApp(async ({ page }) => {
  await tab(page, 'Trade');
  await page.waitForSelector('#v-trade .empty svg');
  await page.waitForTimeout(600);
  const r = await rect(page, '#v-trade .empty svg');
  near(r.w, 124, 0.1, 'svg width'); near(r.h, 116, 0.1, 'svg height');
  // svg box 435 / 1170 in device px, the art starts one px inside
  near(r.x * 3, 435, 1.2, 'svg left in device px'); near(r.y * 3, 1170, 1.2, 'svg top in device px');
  assert.equal(await css(page, '#v-trade .empty', 'color'), 'rgb(239, 240, 240)');
}));


// ---------- order sheet, measured from a screen recording of the reference app ----------
async function openMarketSheet(page) {
  await tab(page, 'Trade');
  await page.evaluate(() => orderSheet('market'));
  await page.locator('#sheet.on').waitFor();
  await page.waitForTimeout(450); // slide-up finished
}

test('L12 order sheet, market: glass panel from y 508.6, field y 612.5, Add-SL 42 high, Sell / Buy 43 high at y 803, tick strip to the bottom edge', () => withApp(async ({ page }) => {
  await openMarketSheet(page);
  const sh = await rect(page, '#sheet');
  near(sh.y, 508.6, 1.5, 'sheet top'); near(sh.w, 414, 0.5, 'sheet width'); near(sh.b, 896, 0.5, 'sheet bottom');
  assert.equal(await css(page, '#sheet', 'borderTopLeftRadius'), '20px');
  assert.equal(await css(page, '#sheet', 'backgroundColor'), 'rgba(18, 18, 18, 0.9)');
  assert.match(await css(page, '#sheet', 'backdropFilter'), /blur\(26px\)/);
  assert.match(await css(page, '#sheet', 'boxShadow'), /rgba\(255, 255, 255, 0\.15\) 0px 0px 0px 1px inset/);
  const g = await rect(page, '.sheet .grab');
  near(g.w, 32, 0.5, 'grabber width'); near(g.h, 4, 0.5, 'grabber height'); near(g.y, 515.2, 1.5, 'grabber top'); near(g.x + g.w / 2, 207, 0.6, 'grabber centre');
  assert.equal(await css(page, '.sheet .grab', 'backgroundColor'), 'rgb(150, 150, 152)');
  // header: blue 18 px title, 14 px grey subtitle, prices flush right at x 398
  assert.equal(await css(page, '.ohead .s', 'color'), 'rgb(10, 132, 255)');
  assert.equal(await css(page, '.ohead .s', 'fontSize'), '18px');
  assert.equal(await css(page, '.ohead .d', 'fontSize'), '14px');
  assert.equal(await css(page, '.ohead .d', 'color'), 'rgb(142, 142, 147)');
  near((await rect(page, '.ohead .p')).r, 398, 0.6, 'price right edge');
  // tabs: 17 px, 12.6 px apart, active one white in the market state
  const t0 = await rect(page, '#oTabs button', 0), t1 = await rect(page, '#oTabs button', 1);
  near(t1.x - t0.r, 12.6, 0.6, 'tab gap'); near(t0.y + t0.h / 2, 590.5, 1.5, 'tab row centre');
  assert.equal(await css(page, '#oTabs button', 'fontSize', 0), '17px');
  assert.equal(await css(page, '#oTabs button', 'color', 0), 'rgb(255, 255, 255)');
  assert.equal(await css(page, '#oTabs button', 'color', 1), 'rgb(142, 142, 147)');
  // volume field: flat, 4 px corners, hairline rim, slider line on its bottom edge
  const v = await rect(page, '#oVBox');
  near(v.x, 16, 0.5, 'field x'); near(v.w, 382, 0.5, 'field width'); near(v.h, 38, 0.5, 'field height'); near(v.y, 612.5, 1.5, 'field top');
  assert.equal(await css(page, '#oVBox', 'borderTopLeftRadius'), '4px');
  const sl = await rect(page, '#oVs');
  near(sl.y + sl.h / 2, v.b, 1, 'slider line sits on the field bottom edge'); near(sl.w, 382, 0.5, 'slider spans the field');
  // margin line, then the Add-SL block
  const m = await rect(page, '.mline'); near(m.y + m.h / 2, 669.9, 1.5, 'margin line centre');
  const a = await rect(page, '.addlvl');
  near(a.y, 687, 1.5, 'Add-SL top'); near(a.h, 42, 0.5, 'Add-SL height'); near(a.w, 382, 0.5, 'Add-SL width');
  assert.equal(await css(page, '.addlvl', 'backgroundColor'), 'rgba(10, 132, 255, 0.14)');
  assert.equal(await css(page, '.addlvl', 'borderTopLeftRadius'), '4px');
  // policy row centre, then the two market buttons 1 px apart
  const o = await rect(page, '.orow'); near(o.y + o.h / 2, 761.8, 1.8, 'policy row centre');
  const s = await rect(page, '#oSell'), b = await rect(page, '#oBuy');
  near(s.y, 803, 1, 'Sell top'); near(s.h, 43, 0.5, 'Sell height'); near(s.x, 16, 0.5, 'Sell left'); near(s.r, 206.5, 0.6, 'Sell right');
  near(b.x, 207.5, 0.6, 'Buy left'); near(b.r, 398, 0.5, 'Buy right'); near(b.y, s.y, 0.1, 'Buy top');
  assert.equal(await css(page, '#oSell', 'backgroundColor'), 'rgb(215, 51, 39)');
  assert.equal(await css(page, '#oBuy', 'backgroundColor'), 'rgb(7, 93, 199)');
  assert.equal(await css(page, '#oSell', 'borderTopLeftRadius'), '4px');
  assert.equal(await css(page, '#oSell', 'fontWeight'), '600');
  // the tick chart only peeks out: 50 px strip between the buttons and the bottom edge
  const tk = await rect(page, '#oTick'); near(tk.y, 846, 1, 'tick strip top'); near(tk.b, 896, 0.5, 'tick strip bottom');
}));

test('L13 order sheet, Buy Limit with T/P and S/L: Harga field, 32 px capsule control, 37 px T/P row, info line, 43 px blue button', () => withApp(async ({ page }) => {
  await openMarketSheet(page);
  await page.locator('#oTabs button', { hasText: 'Buy Limit' }).first().click();
  await page.waitForTimeout(250);
  assert.equal(await css(page, '#oTabs button.on', 'color'), 'rgb(10, 132, 255)', 'buy kinds are blue');
  await page.getByRole('button', { name: 'Tambahkan Level Stop Loss' }).click();
  await page.locator('.lvc .lk', { hasText: 'T/P' }).click();
  await page.waitForTimeout(250);
  const sh = await rect(page, '#sheet'); near(sh.y, 420.7, 1.5, 'sheet top with the extra rows');
  const pr = await rect(page, '.obox:has(#oP)');
  near(pr.y, 598.9, 1.5, 'Harga field top'); near(pr.h, 37, 0.5, 'Harga field height'); near(pr.w, 382, 0.5, 'Harga field width');
  const seg = await rect(page, '.lvseg');
  near(seg.y, 648, 1.5, 'capsule control top'); near(seg.h, 32, 0.5, 'capsule control height');
  assert.equal(await css(page, '.lvseg', 'borderTopLeftRadius'), '16px');
  assert.equal(await css(page, '.lvseg', 'backgroundColor'), 'rgba(118, 118, 128, 0.2)');
  assert.equal(await css(page, '.lvseg button.on', 'backgroundColor'), 'rgb(89, 87, 93)');
  const on = await rect(page, '.lvseg button.on'); near(on.h, 28, 0.5, 'selected capsule height');
  const tp = await rect(page, '.lvbox');
  near(tp.y, 688.8, 1.5, 'T/P row top'); near(tp.h, 37, 0.5, 'T/P row height'); near(tp.w, 382, 0.5, 'T/P row width');
  const c1 = await rect(page, '.lvc', 0), c2 = await rect(page, '.lvc', 1);
  near(c1.r, 191, 0.8, 'first divider x'); near(c2.r, 366, 0.8, 'second divider x');
  const k1 = await rect(page, '.lvc .lk i', 0), k2 = await rect(page, '.lvc .lk i', 1);
  near(k1.w, 20, 0.5, 'T/P box'); near(k1.x, 24.2, 0.8, 'T/P box x'); near(k2.x, 199.2, 0.8, 'S/L box x');
  assert.equal(await css(page, '.lvc .lk i', 'backgroundColor', 0), 'rgb(14, 38, 19)');
  assert.equal(await css(page, '.lvc .lk i', 'backgroundColor', 1), 'rgb(45, 20, 21)');
  const lk = await rect(page, '.lkb svg'); near(lk.w, 13, 0.5, 'padlock width'); near(lk.h, 17, 0.5, 'padlock height'); near(lk.x + lk.w / 2, 382, 1, 'padlock centre x');
  const inf = await rect(page, '.lvinf'); near(inf.y + inf.h / 2, 742, 1.8, 'info line centre');
  assert.equal(await css(page, '.lvinf .up', 'color'), 'rgb(55, 175, 81)');
  assert.equal(await css(page, '.lvinf .dn', 'color'), 'rgb(215, 51, 39)');
  const o = await rect(page, '.orow'); near(o.y + o.h / 2, 770.4, 1.8, 'GRT row centre');
  const go = await rect(page, '#oGo');
  near(go.y, 803, 1, 'button top'); near(go.h, 43, 0.5, 'button height'); near(go.x, 16, 0.5, 'button left'); near(go.w, 382, 0.5, 'button width');
  assert.equal(await css(page, '#oGo', 'backgroundColor'), 'rgb(8, 118, 252)');
  assert.equal(await css(page, '#oGo', 'borderTopLeftRadius'), '4px');
  // sell kinds: red tab, red button
  await page.locator('#oTabs button', { hasText: 'Sell Limit' }).first().click();
  await page.waitForTimeout(250);
  assert.equal(await css(page, '#oTabs button.on', 'color'), 'rgb(226, 70, 58)', 'sell kinds are red');
  assert.equal(await css(page, '#oGo', 'backgroundColor'), 'rgb(215, 51, 39)');
}));

// ---------- collapsed draft bar and the sheet <-> bar morph, measured from the same recording ----------
async function openDraftBar(page) {
  await page.click('#tabbar button[data-t="chart"]');
  await page.waitForTimeout(600);
  await page.evaluate(() => orderSheet('buyLimit'));
  await page.locator('#sheet.on').waitFor();
  await page.waitForTimeout(450);
  await page.evaluate(() => document.getElementById('scrim').click()); // collapse
  await page.waitForTimeout(650);
}

test('L14 collapsed draft bar: glass panel from y 811.5, 36 px pill at x 16, 35.5 px SL / TP circles, 21 px expand circle', () => withApp(async ({ page }) => {
  await openDraftBar(page);
  const b = await rect(page, '#obar');
  near(b.y, 811.5, 1, 'bar top'); near(b.b, 896, 0.5, 'bar bottom'); near(b.w, 414, 0.5, 'bar width');
  assert.equal(await css(page, '#obar', 'borderTopLeftRadius'), '20px');
  assert.equal(await css(page, '#obar', 'backgroundColor'), 'rgba(18, 18, 18, 0.9)');
  assert.match(await css(page, '#obar', 'boxShadow'), /rgba\(255, 255, 255, 0\.15\) 0px 0px 0px 1px inset/);
  const g = await rect(page, '#obar .grab'); near(g.w, 32, 0.5, 'grabber width'); near(g.h, 4, 0.5, 'grabber height'); near(g.y, 818, 1, 'grabber top');
  const p = await rect(page, '#obGo');
  near(p.x, 16, 0.5, 'pill left'); near(p.y, 828.2, 1, 'pill top'); near(p.w, 185.4, 0.6, 'pill width'); near(p.h, 36, 0.5, 'pill height');
  assert.equal(await css(page, '#obGo', 'backgroundColor'), 'rgb(9, 118, 252)');
  assert.equal(await css(page, '#obGo', 'fontSize'), '15px');
  const i = await rect(page, '#obGo i'); near(i.w, 32, 0.5, 'arrow circle'); near(i.x, p.x + 1.6, 0.6, 'arrow circle inset');
  const sl = await rect(page, '#obSl'), tp = await rect(page, '#obTp'), ex = await rect(page, '#obX');
  near(sl.x, 276.9, 1, 'SL left'); near(sl.w, 35.5, 0.6, 'SL diameter'); near(tp.x - sl.r, 8, 0.8, 'SL / TP gap'); near(tp.r, 355.7, 1, 'TP right');
  near(ex.x, 370.2, 1, 'expand left'); near(ex.w, 21, 0.5, 'expand diameter'); near(ex.r, 391.1, 0.8, 'expand right');
  for (const r of [p, sl, tp, ex]) near(r.y + r.h / 2, 846, 1, 'row centre');
  const bw = parseFloat(await css(page, '#obSl', 'borderTopWidth')); assert.ok(bw >= 1 && bw <= 1.5, `hairline ring, snapped to device pixels: ${bw}`);
  assert.equal(await css(page, '#obSl', 'color'), 'rgb(215, 51, 39)');
  assert.equal(await css(page, '#obTp', 'color'), 'rgb(55, 175, 81)');
  assert.equal(await css(page, '#obX', 'color'), 'rgb(10, 132, 255)');
}));

test('L15 bar and sheet morph: the sheet grows out of the bar over 400 ms ease-in-out, the pill row fades out, and collapsing reverses it', () => withApp(async ({ page }) => {
  await openDraftBar(page);
  await page.click('#obX');
  const mid = await page.evaluate(() => { const sh = document.getElementById('sheet'), cs = getComputedStyle(sh); return { top: sh.getBoundingClientRect().top, cls: sh.className, dur: cs.transitionDuration, fn: cs.transitionTimingFunction, ghost: sh.querySelectorAll('.gh').length, bar: document.getElementById('obar').classList.contains('on') }; });
  assert.ok(mid.top > 700 && mid.top <= 812, `the sheet starts at the bar's top edge, not off screen or already open: ${mid.top}`);
  assert.match(mid.cls, /morph/); assert.equal(mid.dur, '0.4s'); assert.equal(mid.fn, 'cubic-bezier(0.42, 0, 0.58, 1)');
  assert.equal(mid.ghost, 1, 'a copy of the pill row rides up with the sheet'); assert.equal(mid.bar, false, 'the real bar is gone at once');
  await page.waitForTimeout(650);
  const end = await page.evaluate(() => { const sh = document.getElementById('sheet'); return { top: sh.getBoundingClientRect().top, cls: sh.className, ghost: sh.querySelectorAll('.gh').length }; });
  near(end.top, 480.6, 1.5, 'open sheet top'); assert.doesNotMatch(end.cls, /morph/); assert.equal(end.ghost, 0);
  // collapse again by tapping the dimmed area: the sheet sinks to the bar, the bar fades in on top
  await page.evaluate(() => document.getElementById('scrim').click());
  const c = await page.evaluate(() => { const b = document.getElementById('obar'); return { bar: b.classList.contains('on'), fade: b.classList.contains('fadein'), sheet: document.getElementById('sheet').className }; });
  assert.ok(c.bar && c.fade, 'bar is shown straight away and fades in'); assert.match(c.sheet, /morph/);
  await page.waitForTimeout(650);
  const done = await page.evaluate(() => ({ sheet: document.getElementById('sheet').className, fade: document.getElementById('obar').classList.contains('fadein'), top: document.getElementById('obar').getBoundingClientRect().top }));
  assert.doesNotMatch(done.sheet, /\bon\b/); assert.equal(done.fade, false); near(done.top, 811.5, 1, 'bar top after collapsing');
}));

// ---------- Trade tab: position menu, full Trade page, swipe actions, bulk popover (reference recording 46 to 58 s) ----------
const seedPos = page => page.evaluate(() => { for (const s of ['buy', 'buy', 'sell', 'sell']) AT.marketOrder(s, 0.02, null, null); });
async function longPressRowN(page, n) {
  const box = await page.locator('#v-trade [data-p]').nth(n).boundingBox();
  await page.mouse.move(box.x + 100, box.y + 30); await page.mouse.down(); await page.waitForTimeout(700); await page.mouse.up();
}

test('L16 position menu: 320 px glass panel centred in the safe area, radius 34, 8 pills 48 high 56 apart, grows in from 1.2x over 360 ms, fades out over 220 ms', () => withApp(async ({ page }) => {
  await seedPos(page); await tab(page, 'Trade');
  await longPressRowN(page, 2); await page.waitForTimeout(450);
  const b = await rect(page, '.cmn .bx');
  near(b.x, 47, 0.5, 'left'); near(b.w, 320, 0.5, 'width'); near(b.y + b.h / 2, 453, 1.5, 'centred in the safe area');
  assert.equal(await css(page, '.cmn .bx', 'borderRadius'), '34px');
  assert.equal(await css(page, '.cmn .bx', 'backgroundColor'), 'rgba(18, 18, 18, 0.9)');
  assert.equal(await css(page, '.cmn .bx', 'animationName'), 'cmi'); assert.equal(await css(page, '.cmn .bx', 'animationDuration'), '0.36s');
  assert.equal(await css(page, '.cmn .bx', 'animationTimingFunction'), 'cubic-bezier(0.25, 1, 0.5, 1)');
  assert.deepEqual(await page.$$eval('.cmn button', bs => bs.map(x => x.textContent)), ['Tutup Posisi', 'Tutup Saat', 'Ubah posisi', 'Trade', 'Kedalaman Pasar', 'Grafik', 'Operasi massal...', 'Batal']);
  const ys = [];
  for (let i = 0; i < 8; i++) { const r = await rect(page, '.cmn button', i); ys.push(r.y); near(r.h, 48, 0.2, 'height'); near(r.x, 63, 0.5, 'left'); near(r.w, 288, 0.5, 'width'); }
  for (let i = 1; i < 8; i++) near(ys[i] - ys[i - 1], 56, 0.2, 'pitch');
  near(b.b - (ys[7] + 48), 16, 0.8, 'bottom padding');
  assert.equal(await css(page, '.cmn button', 'color', 0), 'rgb(245, 58, 66)'); assert.equal(await css(page, '.cmn button', 'color', 2), 'rgb(255, 255, 255)');
  assert.match(await page.locator('.cmn h3').innerText(), /^Posisi: #\d+ XAUUSD sell 0\.02$/);
  assert.equal(await css(page, '.cmn h3', 'textAlign'), 'left');
  await page.click('.cmn button:has-text("Batal")');
  assert.equal(await page.evaluate(() => { const d = document.getElementById('cmn'); return d.className + ' ' + getComputedStyle(d).animationName + ' ' + getComputedStyle(d).animationDuration; }), 'cmn out fo 0.22s');
  await page.waitForTimeout(320);
  assert.equal(await page.evaluate(() => document.querySelectorAll('.cmn').length), 0);
}));

test('L17 Trade page: header 98.4 high, rows 46 / 45 / 40 / 40 / 45, buttons 41.4 high at y 375.8, close bar 41 high at y 421.9 turning orange while waiting, then the done screen', () => withApp(async ({ page }) => {
  await seedPos(page); await tab(page, 'Trade');
  await longPressRowN(page, 2);
  await page.click('.cmn button:has-text("Tutup Posisi")'); await page.waitForTimeout(500);
  const h = await rect(page, '#pnav'); near(h.h, 98.4, 0.6, 'header height');
  assert.equal(await css(page, '#page', 'backgroundColor'), 'rgb(17, 17, 17)');
  const back = await rect(page, '#tpBack'); near(back.x, 20, 0.5, 'back left'); near(back.w, 44, 0.5, 'back size'); near(back.y + 22, 66, 1, 'back centre y');
  const ys = [['#tpTy', 98.4, 46.2], ['.tpr.v', 144.6, 45.4], ['.tpr.s', 190, 40.2]];
  for (const [sel, y, hh] of ys) { const r = await rect(page, sel); near(r.y, y, 0.8, sel + ' top'); near(r.h, hh, 0.6, sel + ' height'); }
  const tp = await rect(page, '.tpr.s', 1); near(tp.y, 230.2, 0.8, 'TP row top');
  const fl = await rect(page, '#tpFl'); near(fl.y, 270.4, 0.8, 'fill row top'); near(fl.h, 45.2, 0.6, 'fill row height');
  const sell = await rect(page, '#tpSell'), buy = await rect(page, '#tpBuy');
  near(sell.y, 375.8, 1, 'sell top'); near(sell.h, 41.4, 0.6, 'sell height'); near(sell.w, 206.5, 0.6, 'sell width'); near(buy.x, 207.5, 0.6, 'buy left');
  assert.equal(await css(page, '#tpSell', 'backgroundColor'), 'rgb(215, 51, 39)'); assert.equal(await css(page, '#tpBuy', 'backgroundColor'), 'rgb(7, 93, 199)');
  const bar = await rect(page, '#tpClose'); near(bar.y, 421.9, 1, 'bar top'); near(bar.h, 41, 0.6, 'bar height');
  assert.equal(await css(page, '#tpClose', 'backgroundColor'), 'rgb(99, 178, 116)');
  assert.match(await page.locator('#tpClose').innerText(), /^Tutup #\d+ sell 0\.02 oleh Pasar dengan\s+Keuntungan -?[\d ]+\.\d{3}$/);
  assert.equal(await page.locator('#tpV').inputValue(), '0.02');
  await page.getByRole('button', { name: '+0.1' }).click(); assert.equal(await page.locator('#tpV').inputValue(), '0.12');
  await page.getByRole('button', { name: '-0.1' }).click(); await page.getByRole('button', { name: '-0.1' }).click(); assert.equal(await page.locator('#tpV').inputValue(), '0.01', 'volume is clamped to the minimum');
  await page.locator('#tpV').fill('0.02');
  await page.click('#tpClose');
  assert.equal(await css(page, '#tpClose', 'backgroundColor'), 'rgb(211, 117, 0)', 'pressed bar is orange');
  assert.match(await page.locator('.tpq').innerText(), /Harap tunggu\.\.\.\s+order sedang dikirim ke server/);
  await page.locator('.tpd').waitFor({ timeout: 2000 });
  assert.equal(await page.evaluate(() => AT.S.positions.length), 3);
  assert.equal(await css(page, '#tpOk', 'backgroundColor'), 'rgb(0, 130, 253)');
  await page.click('#tpOk'); await page.waitForTimeout(450);
  assert.equal(await page.locator('#page.on').count(), 0);
}));

test('L18 swipe actions: the row slides 176 px, three round buttons 49 px (dots, pencil, check) 10.6 apart, 10 px from the edge', () => withApp(async ({ page }) => {
  await seedPos(page); await tab(page, 'Trade');
  const row = page.locator('#v-trade [data-p]').nth(1), box = await row.boundingBox();
  await page.mouse.move(box.x + 300, box.y + 30); await page.mouse.down();
  for (let i = 1; i <= 12; i++) await page.mouse.move(box.x + 300 - i * 20, box.y + 30);
  await page.mouse.up(); await page.waitForTimeout(500);
  assert.equal(await row.evaluate(e => getComputedStyle(e).getPropertyValue('--sw').trim()), '176px');
  const q = sel => row.evaluate((el, sel) => { const r = el.querySelector(sel).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right }; }, sel);
  const m = await q('.swa .m'), e = await q('.swa .e'), c = await q('.swa .c');
  near(m.w, 49.4, 0.3, 'dots'); near(e.w, 49.4, 0.3, 'pencil'); near(c.w, 51.5, 0.3, 'check');
  near(e.x - m.r, 10.6, 0.8, 'gap'); near(c.r, 414 - 9.8, 1.2, 'check right edge');
  near(m.y + m.h / 2, box.y + 28.9, 1, 'centre y');
  const bg = sel => row.evaluate((el, sel) => getComputedStyle(el.querySelector(sel)).backgroundColor, sel);
  assert.equal(await bg('.swa .m'), 'rgb(118, 130, 148)'); assert.equal(await bg('.swa .e'), 'rgb(53, 62, 133)'); assert.equal(await bg('.swa .c'), 'rgb(211, 117, 0)');
  const prof = await rect(page, '#v-trade [data-p] .prof', 1); near(prof.r, 414 - 19 - 176, 1, 'profit slides with the row');
  await row.locator('.swa .m').click(); await page.locator('.cmn').waitFor();
  assert.match(await page.locator('.cmn h3').innerText(), /^Posisi: #/);
}));

test('L19 bulk popover from the three dots: 378.5 px glass panel 24 px under the dots, arrow to the dots, pills in red', () => withApp(async ({ page }) => {
  await seedPos(page); await tab(page, 'Trade');
  const d = await rect(page, '#tMass'); near(d.x + d.w / 2, 383, 1, 'dots centre x');
  await page.click('#tMass'); await page.waitForTimeout(350);
  const b = await rect(page, '.mpo .bx'); near(b.x, 25, 0.5, 'left'); near(b.r, 414 - 10.5, 0.5, 'right'); near(b.y - (d.y + d.h / 2), 24.2, 0.8, 'under the dots');
  assert.equal(await css(page, '.mpo .bx', 'backgroundColor'), 'rgba(18, 18, 18, 0.9)');
  assert.equal(await css(page, '.mpo .bx', 'borderTopRightRadius'), '12px');
  assert.equal(await page.locator('.mpo h3').innerText(), 'Operasi massal');
  const n = await page.locator('.mpo button').count(); assert.ok(n >= 2 && n <= 3);
  for (let i = 0; i < n; i++) { const r = await rect(page, '.mpo button', i); near(r.h, 48, 0.2, 'pill height'); near(r.x, 41, 0.5, 'pill left'); assert.equal(await css(page, '.mpo button', 'color', i), 'rgb(245, 58, 66)'); }
  await page.click('.mpo button:has-text("Tutup Semua Posisi")'); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => AT.S.positions.length), 0);
}));

test('L20 history preview: 8 px side margins, 201 px card + 8 px gap + 100 px menu, top 4 above the pressed row but at most 552, dim scrim 27 %, no blur, springs up', () => withApp(async ({ page }) => {
  await seedMany(page, 14); await tab(page, 'Riwayat'); await page.waitForTimeout(700);
  const row = page.locator('#v-history [data-h]').last(), box = await row.boundingBox();
  await page.mouse.move(box.x + 100, box.y + 25); await page.mouse.down(); await page.waitForTimeout(900);
  const c = await rect(page, '.hpv .cd'), a = await rect(page, '.hpv .ac'), h = await rect(page, '.hpv .hd');
  near(c.x, 8, 0.2, 'card left'); near(414 - c.r, 8, 0.2, 'card right');
  near(c.h, 201, 2, 'card height'); near(h.h, 56, 1.5, 'header height');
  near(a.y - (c.y + c.h), 8, 0.6, 'gap'); near(a.h, 100, 0.5, 'menu height'); near(c.y, Math.min(box.y - 4, 896 - 309 - 35), 0.8, 'card top: 4 above the row, never lower than 35 above the bottom');
  assert.equal(await css(page, '.hpv', 'backgroundColor'), 'rgba(0, 0, 0, 0.27)');
  assert.equal(await css(page, '.hpv', 'backdropFilter'), 'none');
  assert.equal(await css(page, '.hpv .hd', 'backgroundColor').then(x => /^rgb\(\d+, \d+, \d+\)$/.test(x)), true);
  assert.equal(await page.locator('.hpv .ac button').count(), 2);
  await page.mouse.up();
  await page.mouse.click(200, 120); await page.waitForTimeout(100);
  assert.equal(await page.locator('.hpv').count(), 0);
}));

test('L21 settings: the title floats over the list and content scrolled under it fades out (66 % black at the top, clear by y 126)', () => withApp(async ({ page }) => {
  await tab(page, 'Pengaturan'); await page.waitForTimeout(500);
  assert.equal(await css(page, '#nav', 'position'), 'absolute');
  assert.match(await css(page, '#nav', 'backgroundImage'), /^linear-gradient\(rgba\(0, 0, 0, 0\.66\)/);
  assert.equal(await css(page, '#nav', 'pointerEvents'), 'none');
  const first = await rect(page, '#v-settings .acard'); near(first.y, 98, 1, 'first card still starts below the title at scroll 0');
  await page.evaluate(() => { document.querySelector('main').scrollTop = 120; }); await page.waitForTimeout(200);
  const moved = await rect(page, '#v-settings .acard'); assert.ok(moved.y < 0, 'the card scrolled up under the title');
  await tab(page, 'Quotes'); await page.waitForTimeout(400);
  assert.equal(await css(page, '#nav', 'position'), 'relative');
}));

test('L22 result panel after sending an order: "Harap tunggu" first, then a 475 px panel from y 420.5 with a 24 px close disc, green Selesai pill and the order text; it slides away by itself', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik'); await page.waitForTimeout(500);
  await page.evaluate(() => orderSheet('buyLimit')); await page.waitForTimeout(600);
  await page.getByRole('button', { name: /Tempat Buy Limit/ }).click(); await page.waitForTimeout(60);
  assert.equal(await page.locator('.rsl.wait').count(), 1);
  assert.match(await page.locator('.rsl .w').innerText(), /Harap tunggu\.\.\.\s+order sedang dikirim ke server/);
  await page.waitForTimeout(600);
  const p = await rect(page, '.rsl'), x = await rect(page, '.rsl .x'), ok = await rect(page, '.rsl .ok'), tx = await rect(page, '.rsl .tx');
  near(p.y, 420.5, 0.6, 'panel top'); near(p.b, 896, 0.5, 'panel bottom');
  near(x.w, 24, 0.3, 'close disc'); near(414 - (x.x + x.w / 2), 30, 0.8, 'disc from the right'); near(x.y + x.h / 2 - p.y, 30, 0.8, 'disc from the top');
  near(ok.y + ok.h / 2, 600, 0.8, 'pill centre'); near(ok.h, 28, 0.3, 'pill height'); near(ok.x + ok.w / 2, 207, 0.8, 'pill centred');
  assert.equal(await css(page, '.rsl', 'backgroundColor'), 'rgb(25, 24, 27)');
  assert.match(await page.locator('.rsl .tx').innerText(), /^#\d+ buy limit 0\.01\s+XAUUSD at [\d.]+$/);
  assert.equal(await page.evaluate(() => AT.S.orders.length), 1);
  await page.waitForTimeout(2000);
  assert.equal(await page.locator('.rsl').count(), 0, 'panel leaves on its own');
  await page.evaluate(() => orderSheet('market')); await page.waitForTimeout(500);
  await page.click('#oSell'); await page.waitForTimeout(700);
  assert.match(await page.locator('.rsl .tx').innerText(), /^#\d+ market sell 0\.01\s+XAUUSD at [\d.]+$/);
  await page.click('.rsl .x'); await page.waitForTimeout(300);
  assert.equal(await page.locator('.rsl').count(), 0, 'close disc dismisses it');
}));

test('L23 Objek page: buttons 48 high at y 110, card 95.5 high at y 170, tool icons 60.6 apart centred at y 294.6, object card at y 361.9, swipe shows Hapus and deletes', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik'); await page.waitForTimeout(400);
  await page.evaluate(() => { AT.S.objects.push({ kind: 'txt', text: 'fgg', t1: Date.now(), p1: 2650, id: 48001, tf: 'M5', col: '#3b82f6' }); objPage(); }); await page.waitForTimeout(600);
  const b = await rect(page, '.og .objbtns button'), b2 = await rect(page, '.og .objbtns button', 1);
  near(b.y, 110, 1, 'buttons top'); near(b.h, 48, 0.6, 'buttons height'); near(b.x, 20, 0.5, 'left'); near(414 - b2.r, 20, 0.5, 'right'); near(b2.x - b.r, 9.6, 0.5, 'gap');
  const g = await rect(page, '.og .grp'); near(g.y, 170.2, 1, 'card top'); near(g.h, 95.5, 1, 'card height');
  const t0 = await rect(page, '.og .tools button'), t1 = await rect(page, '.og .tools button', 1);
  near(t1.x - t0.x, 60.6, 0.8, 'tool pitch'); near(t0.y + t0.h / 2, 294.6, 1.5, 'tool row centre');
  const o = await rect(page, '.og .ol'); near(o.y, 361.9, 1.5, 'object card top'); near(o.h, 53.6, 2, 'object card height');
  const row = page.locator('.obrw').first(), bx = await row.boundingBox();
  await page.mouse.move(bx.x + 300, bx.y + 25); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(bx.x + 300 - i * 14, bx.y + 25);
  await page.mouse.up(); await page.waitForTimeout(450);
  const d = await rect(page, '.og .odel'); near(d.w, 63, 0.5, 'Hapus width'); near(d.h, 45, 0.5, 'Hapus height'); near(414 - 20 - d.r, 10, 1, 'Hapus 10 from the card edge'); assert.equal(await css(page, '.og .odel', 'backgroundColor'), 'rgb(255, 59, 63)');
  await page.click('.og .odel'); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => AT.S.objects.length), 0);
}));

test('L24 chart top matches the real screenshot: icons at the measured spots, 1 px #333 frame round the plot, grey header with bold XAUUSD and a small triangle, thick chevrons, regular SELL and BUY', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik'); await page.waitForTimeout(1000);
  // toolbar svgs: viewBox origin / 3 is where the measured glyph box starts
  const spots = {'#cCross': [154, 55, 22, 22], '#cInd': [199, 55, 16, 22], '#cObj': [238, 55, 21, 22], '#cNew': [336, 56, 24, 20], '#cOne': [377, 57, 24, 18]};
  for (const [id, [x, y, w, h]] of Object.entries(spots)) {
    const r = await rect(page, id + ' svg');
    near(r.x, x, 0.45, id + ' left'); near(r.y, y, 0.45, id + ' top'); near(r.w, w, 0.1, id + ' width'); near(r.h, h, 0.1, id + ' height');
  }
  assert.equal(await css(page, '#cCross', 'color'), 'rgb(230, 230, 230)');
  // pixel check of the plot frame: left hairline, 1 css px top line and axis line, all #333
  const px = await page.evaluate(() => { const c = document.getElementById('cv'), d = c.getContext('2d'); const g = (x, y) => [...d.getImageData(x, y, 1, 1).data].slice(0, 3);
    return {left: g(0, 200), leftIn: g(1, 200), top: [g(300, 1), g(300, 2), g(300, 3)], aboveTop: g(300, 0), axis: [g(1060, 200), g(1061, 200), g(1062, 200)], rightOut: g(1064, 200), w: c.width}; });
  assert.equal(px.w, 1242);
  const is = (p, v) => assert.ok(p.every(c => Math.abs(c - v) <= 2), `pixel ${p} is not grey ${v}`);
  is(px.left, 51); assert.ok(px.leftIn.some(c => Math.abs(c - 51) > 4), 'the left hairline is one device pixel wide'); px.top.forEach(t => is(t, 51)); is(px.aboveTop, 0); px.axis.forEach(a => is(a, 51)); is(px.rightOut, 0);
  // header: 12 px grey text, 14.33 line pitch, XAUUSD bold, a 4.3 x 4.4 triangle in place of the glyph, M15 / M5 regular
  assert.equal(await css(page, '#clab', 'fontSize'), '12px'); assert.equal(await css(page, '#clab', 'color'), 'rgb(219, 219, 219)');
  near(parseFloat(await css(page, '#clab', 'lineHeight')), 14.33, 0.05, 'line height');
  assert.equal(await css(page, '#clab .s', 'fontWeight'), '700');
  assert.equal(await css(page, '#clab .s', 'color'), 'rgb(59, 130, 246)', 'symbol label is blue while the feed is live');
  const tri = await rect(page, '#clab .tri'); near(tri.w, 4.33, 0.1, 'triangle width'); near(tri.h, 4.4, 0.1, 'triangle height'); near(tri.x, 58.17, 0.3, 'triangle left');
  assert.ok(!(await page.locator('#clab').innerText()).includes('▾'), 'no glyph triangle');
  // one-click bar: regular SELL and BUY labels, 9 x 5.7 chevrons
  assert.equal(await css(page, '#ocS small', 'fontWeight'), '400'); assert.equal(await css(page, '#ocB small', 'fontWeight'), '400');
  for (const id of ['#ocDn', '#ocUp']) { const r = await rect(page, id + ' svg'); near(r.w, 12, 0.1, id + ' chevron box'); near(r.h, 7.33, 0.1, id + ' chevron box'); }
  const sell = await rect(page, '#ocS small'); near(sell.x, 6, 0.4, 'SELL left');
}));

test('L25 Lot popover: 319.3 x 325 glass bubble 23.5 above the Volume row with an arrow to the up-down button, wheel 0.01 to max, four blue buttons, drag / buttons / outside tap', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik'); await page.waitForTimeout(800);
  await page.evaluate(() => orderSheet('market')); await page.waitForTimeout(700);
  const a = await rect(page, '#oVP');
  await page.click('#oVP'); await page.waitForTimeout(600);
  const p = await rect(page, '#lotp');
  near(p.w, 319.3, 0.3, 'bubble width'); near(p.h, 325, 0.3, 'bubble height');
  near(p.b, a.y + a.h / 2 - 23.5, 1, 'bubble bottom 23.5 above the row centre');
  near(p.r, 414 - 10.3, 12, 'bubble right edge near the right margin');
  assert.equal(await page.locator('#lotp .lt').innerText(), 'Lot');
  const sel = await rect(page, '#lotp .lsel'); near(sel.h, 31.7, 0.3, 'selected capsule'); near(sel.y - p.y, 146.65, 0.6, 'capsule top');
  const rows = await page.evaluate(() => [...document.querySelectorAll('#lotp .lr')].filter(r => r.style.display !== 'none').map(r => [r.textContent, parseFloat(r.style.top)]));
  assert.deepEqual(rows.slice(0, 3).map(r => r[0]), ['0.01', '0.02', '0.03']);
  near(rows[0][1], 162.5, 0.2, 'selected row centre'); near(rows[1][1] - rows[0][1], 29.8, 0.3, 'row pitch'); near(rows[2][1] - rows[0][1], 55.9, 0.6, 'second row');
  const btn = await page.evaluate(() => [...document.querySelectorAll('#lotp .lb button')].map(b => [b.textContent, getComputedStyle(b).color]));
  assert.deepEqual(btn.map(b => b[0]), ['-0.10', '-0.01', '+0.01', '+0.10']);
  assert.ok(btn.every(b => b[1] === 'rgb(10, 132, 255)'));
  // +0.10 then -0.01 move the volume in the field
  await page.click('#lotp [data-dv="0.1"]'); await page.waitForTimeout(350);
  assert.equal(await page.inputValue('#oV'), '0.11');
  await page.click('#lotp [data-dv="-0.01"]'); await page.waitForTimeout(350);
  assert.equal(await page.inputValue('#oV'), '0.10');
  // dragging the wheel up by two rows adds 0.02
  const w = await rect(page, '#lotp .lw');
  await page.mouse.move(w.x + 160, w.y + 160); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(w.x + 160, w.y + 160 - i * 10);
  await page.mouse.up(); await page.waitForTimeout(400);
  assert.equal(await page.inputValue('#oV'), '0.12');
  // tapping outside closes it with the shrink-out
  await page.mouse.click(60, 120); await page.waitForTimeout(400);
  assert.equal(await page.locator('#lotp').count(), 0);
  // the old dropdown is gone and the button toggles it
  await page.click('#oVP'); await page.waitForTimeout(300); assert.equal(await page.locator('#lotp').count(), 1);
  await page.click('#oVP'); await page.waitForTimeout(400); assert.equal(await page.locator('#lotp').count(), 0);
}));

test('L26 tab bar matches the real screenshots: items 63.33 wide (Pengaturan 78) 5 apart, capsule sticks out 6 each side, icons and capsule at the measured device pixels', () => withApp(async ({ page }) => {
  const bt = await page.evaluate(() => [...document.querySelectorAll('#tabbar button')].map(b => { const r = b.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
  const lefts = [31.33, 99.67, 168, 236.33, 304.67], widths = [63.33, 63.33, 63.33, 63.33, 78];
  bt.forEach((r, i) => { near(r[0], lefts[i], 0.12, 'item ' + i + ' left'); near(r[2], widths[i], 0.06, 'item ' + i + ' width'); near(r[3], 54, 0.1, 'item height'); });
  await tab(page, 'Pengaturan'); await page.waitForTimeout(600);
  const cap = await rect(page, '#tabbar .cap'); near(cap.x, 298.67, 0.2, 'Pengaturan capsule left'); near(cap.w, 90, 0.1, 'Pengaturan capsule width');
  await tab(page, 'Grafik'); await page.waitForTimeout(600);
  const cap2 = await rect(page, '#tabbar .cap'); near(cap2.x, 93.67, 0.2, 'Grafik capsule left'); near(cap2.w, 75.33, 0.1, 'Grafik capsule width');
  // ink boxes in device px (real screenshot: Grafik icon 373-414 x 2484-2537, capsule 281-506)
  const shot = (await page.screenshot({ clip: { x: 0, y: 800, width: 414, height: 96 } })).toString('base64');
  const ink = await page.evaluate(async b64 => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, box = (x0, x1, y0, y1, f) => { let a = 1e9, b = 1e9, e = -1, h = -1; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * c.width + x) * 4; if (f(d[i], d[i + 1], d[i + 2])) { a = Math.min(a, x); b = Math.min(b, y); e = Math.max(e, x); h = Math.max(h, y); } } return [a, b + 2400, e, h + 2400]; };
    return { icon: box(300, 470, 55, 152, (r, g2, b) => b > 200 && b > r + 60), cap: box(250, 540, 138, 139, (r, g2, b) => r > 48 && r < 68 && Math.abs(r - b) < 3) };
  }, shot);
  assert.deepEqual(ink.icon, [373, 2484, 414, 2537], 'Grafik icon ink box');
  assert.equal(ink.cap[0], 281, 'capsule left edge at row 2538'); assert.equal(ink.cap[2], 506, 'capsule right edge at row 2538');
}));

test('L27 settings tiles match the real screenshot: 87 px tiles at x 120 with the real colours and radius 20, rows exactly 48 / 54 high, tile tops on the measured pixels', () => withApp(async ({ page }) => {
  await tab(page, 'Pengaturan'); await page.waitForTimeout(700);
  const rows = await page.evaluate(() => [...document.querySelectorAll('#v-settings .srow')].slice(0, 11).map(r => { const i = r.querySelector('.ic').getBoundingClientRect(), b = r.getBoundingClientRect(); return { h: b.height, tx: i.x, ty: i.y, tw: i.width, bg: getComputedStyle(r.querySelector('.ic')).backgroundColor + getComputedStyle(r.querySelector('.ic')).backgroundImage }; }));
  const subs = [0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0].map(x => x ? 54 : 48);
  rows.forEach((r, i) => near(r.h, subs[i], 0.05, 'row ' + i + ' height'));
  const tops = [609, 762, 924, 1086, 1308, 1461, 1605, 1818, 1980, 2133, 2277];
  rows.forEach((r, i) => { near(r.tx * 3, 120, 0.7, 'tile ' + i + ' left'); near(r.tw * 3, 87, 0.1, 'tile width'); near(r.ty * 3, tops[i], 1.6, 'tile ' + i + ' top'); });
  const cols = ['rgb(113, 198, 62)', 'rgb(119, 197, 245)', 'rgb(242, 169, 71)', 'rgb(194, 63, 56)', 'rgb(88, 124, 191)', 'rgb(61, 105, 196)', 'rgb(85, 168, 232)', 'rgb(118, 214, 113)', 'rgb(74, 153, 247)', 'rgb(74, 153, 247)'];
  cols.forEach((c, i) => assert.ok(rows[i].bg.startsWith(c), `tile ${i} colour ${rows[i].bg}`));
  assert.equal(await css(page, '#v-settings .srow .ic', 'borderTopLeftRadius'), '6.67px');
}));

test('L28 chart bottom matches the real screenshot: zoom 8 px per bar, axis line on device rows 2389 to 2391, small ticks under the labels, #333 marker triangle 18 px left of the plot edge, three small dots in the price column', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik'); await page.waitForTimeout(1200);
  assert.equal(await page.evaluate(() => AT.CH.spacing), 8);
  const px = await page.evaluate(() => { const c = document.getElementById('cv'), d = c.getContext('2d'); const g = (x, y) => [...d.getImageData(x, y, 1, 1).data].slice(0, 3);
    const row = y => { const a = d.getImageData(0, y, 1062, 1).data; let n = 0; for (let x = 0; x < 1062; x++) { const v = a[x * 4]; if (Math.abs(v - 51) <= 2 && Math.abs(a[x * 4 + 2] - 51) <= 2) n++; } return n; };
    return {h: c.height, axis: [row(1998), row(1999), row(2000), row(2001), row(2002)], ticks: row(2005), tri: [g(998, 1996), g(985, 1996), g(1030, 1996)]}; });
  assert.equal(px.h, 2061, 'canvas height in device px');
  assert.ok(px.axis[0] < 100 && px.axis[1] > 900 && px.axis[2] > 900 && px.axis[3] > 900 && px.axis[4] < 100, 'axis line is rows 2389 to 2391 on the screen: ' + px.axis);
  assert.ok(px.ticks >= 6 && px.ticks <= 12, 'two or three 3 px ticks under the axis line: ' + px.ticks);
  const is = (p, v) => assert.ok(p.every(c => Math.abs(c - v) <= 2), `pixel ${p} is not grey ${v}`);
  is(px.tri[0], 51); is(px.tri[1], 0); is(px.tri[2], 0);
  const d = await rect(page, '#cMore svg'); near(d.x, 375.33, 0.5, 'dots left'); near(d.w, 16.67, 0.1, 'dots width'); near(d.y, 779.33, 0.5, 'dots top'); near(d.h, 3.33, 0.1, 'dots height');
}));

test('L29 history rows closed by stop loss, stop out or take profit keep the plain row look with a thin edge mark (no class clash with the order result panel)', () => withApp(async ({ page }) => {
  await page.evaluate(() => { const now = Date.now(); for (const [i, r] of ['sl', 'so', 'tp', ''].entries()) AT.S.closed.push({id: 9000 + i, pos: 9000 + i, side: 'buy', vol: 0.02, open: 3751, close: 3749.24, t1: now - 5000 - i, t2: now - 1000 - i, sl: null, tp: null, profit: -35.2, reason: r}); });
  await tab(page, 'Riwayat'); await page.waitForTimeout(700);
  const rows = await page.evaluate(() => [...document.querySelectorAll('#v-history .prow')].map(e => { const cs = getComputedStyle(e), b = getComputedStyle(e, '::before'); return {cls: e.className, pos: cs.position, bg: cs.backgroundColor, rad: cs.borderTopLeftRadius, bar: b.content === 'none' ? null : b.backgroundColor}; }));
  assert.ok(rows.length >= 4);
  for (const r of rows) { assert.equal(r.pos, 'relative', r.cls); assert.equal(r.bg, 'rgba(0, 0, 0, 0)', r.cls); assert.equal(r.rad, '0px', r.cls); }
  assert.ok(rows.some(r => /hsl/.test(r.cls) && r.bar === 'rgb(200, 73, 54)'), 'red edge mark for stop loss / stop out (IMG_6692: #c84936)');
  assert.ok(rows.some(r => /htp/.test(r.cls) && r.bar === 'rgb(48, 209, 88)'), 'green edge mark for take profit');
  assert.equal(await page.locator('.rsl').count(), 0, 'no result panel');
  const g = await page.evaluate(() => { const e = document.querySelector('#v-history .prow.hsl'), r = e.getBoundingClientRect(), b = getComputedStyle(e, '::before'); return {h: r.height, top: b.top, bottom: b.bottom, w: b.width, left: b.left}; });
  assert.deepEqual([g.top, g.bottom, g.left, g.w], ['0px', '0px', '0px', '3px'], 'edge bar is 3 css px wide and spans the whole row, as in IMG_6692 (9 x 171 device px)');
}));

test('L31 no popup notification is shown: an order refused for lack of funds leaves the toast hidden (user request)', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik'); await page.waitForTimeout(300);
  await page.evaluate(() => { AT.S.leverage = 100; AT.S.balance = 5; });
  await page.locator('#ocB').click(); await page.waitForTimeout(500);
  assert.match(await page.locator('#toast').textContent(), /Dana tidak cukup/, 'the message is still written for screen readers');
  assert.equal(await css(page, '#toast', 'opacity'), '0', 'but it is not visible');
  assert.equal(await page.locator('#toast.on').count(), 0);
  assert.equal((await page.evaluate(() => AT.S.positions.length)), 0, 'and no position is opened');
}));

test('L32 default account card has the real four-line shape: name, broker, "9-digit login - server", access server (values stay Aurum\'s own, editable on the account page)', () => withApp(async ({ page }) => {
  await tab(page, 'Pengaturan'); await page.waitForTimeout(400);
  const lines = (await page.locator('.acard .top').innerText()).split('\n');
  assert.equal(lines.length, 4, lines.join(' | '));
  assert.equal(lines[0], 'Aurum Demo'); assert.equal(lines[1], 'Aurum Markets Ltd.');
  assert.match(lines[2], /^\d{9} - AurumGlobal-Demo01$/); assert.equal(lines[3], 'Access Server WEB 1');
}));

test('L30 history is a scroll-under page like the real app: nav floats over the rows with a dark top fade, glass controls, positive profit blue, zero profit blank', () => withApp(async ({ page }) => {
  await page.evaluate(() => { const now = Date.now(); for (let i = 0; i < 14; i++) AT.S.closed.push({id: 9100 + i, pos: 9100 + i, side: 'buy', vol: 0.02, open: 3750, close: 3750.5, t1: now - 90000 + i, t2: now - 60000 + i * 1000, sl: null, tp: null, profit: i === 3 ? 0 : (i % 2 ? -12.4 : 1.2), reason: ''}); });
  await tab(page, 'Riwayat'); await page.waitForTimeout(800);
  assert.equal(await css(page, '#nav', 'position'), 'absolute', 'nav floats over the list');
  assert.ok((await css(page, '#nav', 'backgroundImage')).includes('linear-gradient'), 'dark top fade');
  assert.ok((await css(page, '#nav .seg', 'backdropFilter') + await css(page, '#nav .seg', 'webkitBackdropFilter')).includes('blur'), 'glass capsule');
  assert.ok((await css(page, '#nav > button', 'backdropFilter') + await css(page, '#nav > button', 'webkitBackdropFilter')).includes('blur'), 'glass circles');
  await page.evaluate(() => { document.getElementById('main').scrollTop = 0; }); await page.waitForTimeout(200);
  const first = await page.evaluate(() => { const r = document.querySelector('#v-history .prow').getBoundingClientRect(); return r.y; });
  near(first, 93, 1.5, 'first row starts under the nav, as before');
  await page.evaluate(() => { document.getElementById('main').scrollTop = 120; }); await page.waitForTimeout(200);
  const y2 = await page.evaluate(() => document.querySelector('#v-history .prow').getBoundingClientRect().y);
  assert.ok(y2 < 93 - 100, 'rows slide up under the nav: ' + y2);
  await page.getByRole('button', { name: 'Order', exact: true }).click(); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.querySelector('#nav .seg button.on').dataset.m), 'ord', 'controls stay tappable');
  await page.getByRole('button', { name: 'Posisi', exact: true }).click(); await page.waitForTimeout(300);
  const prof = await page.evaluate(() => [...document.querySelectorAll('#v-history .prow .prof')].map(e => [e.textContent.trim(), getComputedStyle(e).color]));
  assert.ok(prof.some(p => p[0] === '' ), 'zero profit shows nothing');
  assert.ok(prof.some(p => p[0] === '1.20' && p[1] === 'rgb(59, 130, 246)'), 'positive profit is blue');
  assert.ok(prof.some(p => p[0] === '-12.40' && p[1] === 'rgb(221, 83, 63)'), 'negative profit is red');
  await tab(page, 'Quotes'); assert.equal(await css(page, '#nav', 'position') === 'absolute', false, 'other tabs keep their own nav');
}));
