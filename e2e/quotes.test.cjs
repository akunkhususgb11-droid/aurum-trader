// Run: node --test "e2e/*.test.cjs"
// Quotes tab, the popover menu and the tab bar capsule. Geometry comes from the user's photos
// and screen recording of the real app (iPhone 11 Pro Max, 414x896). Cases Q1 to Q9 in replica/test-plan.md.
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
const shown = page => page.evaluate(() => [...document.querySelectorAll('#v-quotes [data-sym]')].map(e => e.dataset.sym));
const reload = async page => { await page.evaluate(() => AT.reload && 0); await page.reload(); await page.waitForFunction(() => window.AT && AT.M.bid > 0, null, { timeout: 15000 }); };

test('Q1 list menu: glass panel 250 x 166 at x 12 / y 44, rows 42.5 high, label at x 92, divider between sections', () => withApp(async ({ page }) => {
  await page.click('#nQl');
  await page.waitForTimeout(350);
  const p = await rect(page, '#pop');
  near(p.x, 12, 0.5, 'left'); near(p.y, 44, 0.5, 'top'); near(p.w, 250, 0.5, 'width'); near(p.h, 166.5, 1, 'height');
  assert.equal(await css(page, '#pop', 'borderRadius'), '28px');
  const rows = await page.evaluate(() => [...document.querySelectorAll('#pop button')].map(b => { const r = b.getBoundingClientRect(); return [r.y, r.height]; }));
  assert.equal(rows.length, 3);
  for (const [, h] of rows) near(h, 42.5, 0.2, 'row height');
  near(rows[1][0] - rows[0][0], 42.5, 0.2, 'row pitch'); near(rows[2][0] - rows[1][0], 63.5, 0.5, 'pitch across the divider');
  const lab = await page.evaluate(() => document.querySelector('#pop button span:last-child').getBoundingClientRect().x);
  near(lab, 92.5, 0.8, 'label x');
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('#pop button')].map(b => b.querySelector('.ck svg') ? 1 : 0)), [1, 0, 1], 'checks on Standar and Logo');
}));

test('Q2 list menu closes with a shrink, and a round-button menu grows from the button corner', () => withApp(async ({ page }) => {
  await page.click('#nQl');
  await page.waitForTimeout(300);
  assert.equal(await css(page, '#pop', 'transformOrigin'), '0px 0px');
  await page.click('#pop button:has-text("Tabel")');
  assert.equal(await page.evaluate(() => !!document.getElementById('pop')), false, 'old menu no longer addressable');
  assert.ok(await page.evaluate(() => !!document.querySelector('.pop.out')), 'shrinking copy is still on screen');
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => document.querySelectorAll('.pop').length), 0);
  await page.click('#nQs');
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => document.getElementById('srI') === document.activeElement), true, 'search box has focus');
}));

test('Q3 symbol menu: 320 x 350 panel centred in the safe area, 48 px buttons 56 apart, red Hapus', () => withApp(async ({ page }) => {
  await page.click('#qRow');
  await page.waitForTimeout(300);
  const b = await rect(page, '.cmn .bx');
  near(b.x, 47, 0.5, 'left'); near(b.w, 320, 0.5, 'width'); near(b.y, 278, 0.5, 'top'); near(b.h, 350, 0.5, 'height');
  assert.equal(await css(page, '.cmn .bx', 'borderRadius'), '34px');
  assert.equal(await page.locator('.cmn h3').innerText(), 'XAUUSD: Gold Spot');
  const ys = [];
  for (let i = 0; i < 5; i++) { const r = await rect(page, '.cmn button', i); ys.push(r.y); near(r.h, 48, 0.2, 'button height'); near(r.x, 63, 0.5, 'button left'); near(r.w, 288, 0.5, 'button width'); }
  for (let i = 1; i < 5; i++) near(ys[i] - ys[i - 1], 56, 0.2, 'button pitch');
  assert.deepEqual(await page.$$eval('.cmn button', bs => bs.map(x => x.textContent)), ['Grafik', 'Detail', 'Statistik', 'Hapus', 'Batal']);
  assert.equal(await css(page, '.cmn button', 'color', 3), 'rgb(245, 58, 66)');
  assert.equal(await css(page, '.cmn', 'backgroundColor'), 'rgba(0, 0, 0, 0.49)');
  await page.click('.cmn button:has-text("Batal")');
  await page.waitForTimeout(320); // fade-out
  assert.equal(await page.evaluate(() => document.querySelectorAll('.cmn').length), 0);
  assert.deepEqual((await shown(page)).length, 11, 'Batal removes nothing');
}));

test('Q4 symbol menu actions: Grafik opens the chart, Detail and Statistik open pages, other pairs are display only', () => withApp(async ({ page }) => {
  await page.click('#qRow'); await page.click('.cmn button:has-text("Statistik")');
  await page.getByText('HARI INI').waitFor();
  await page.click('#pBack');
  await page.click('#qRow'); await page.click('.cmn button:has-text("Detail")');
  await page.getByText('Ukuran kontrak').waitFor();
  await page.click('#pBack');
  await page.click('[data-sym="AUDCAD"]');
  assert.equal(await page.locator('.cmn h3').innerText(), 'AUDCAD: Australian Dollar vs Canadian Dollar');
  await page.click('.cmn button:has-text("Grafik")');
  await page.getByText(/hanya tampilan/).waitFor();
  assert.equal(await page.evaluate(() => document.querySelector('#tabbar button.on').dataset.t), 'quotes');
  await page.click('#qRow'); await page.click('.cmn button:has-text("Grafik")');
  assert.equal(await page.evaluate(() => document.querySelector('#tabbar button.on').dataset.t), 'chart');
}));

test('Q5 Hapus hides a symbol, it stays hidden after a reload, and Cari brings it back', () => withApp(async ({ page }) => {
  await page.click('[data-sym="AUDCHF"]'); await page.click('.cmn button:has-text("Hapus")');
  assert.equal((await shown(page)).includes('AUDCHF'), false);
  await reload(page);
  assert.equal((await shown(page)).includes('AUDCHF'), false, 'still hidden');
  await page.click('#nQs');
  assert.equal(await page.locator('.sfold').nth(0).innerText().then(t => t.replace(/\s+/g, ' ')), 'Forex 9 / 10');
  await page.click('.sfold[data-g="Forex"]');
  await page.click('.sres[data-s="AUDCHF"]');
  await page.click('#srX'); await page.click('#srX');
  assert.equal(await page.evaluate(() => document.getElementById('page').classList.contains('on')), false, 'page closed');
  assert.equal((await shown(page)).includes('AUDCHF'), true, 'restored');
}));

test('Q6 table mode: Simbol / Penawaran / Permintaan / % Hari, columns end at 214 / 310 / 402, rows 36 high, no pencil', () => withApp(async ({ page }) => {
  await page.click('#nQl'); await page.click('#pop button:has-text("Tabel")');
  await page.waitForSelector('.qtable');
  assert.deepEqual(await page.$$eval('.qtable th', t => t.map(x => x.textContent)), ['Simbol', 'Penawaran', 'Permintaan', '% Hari']);
  assert.deepEqual(await page.$$eval('#nav button', b => b.map(x => x.id)), ['nQl', 'nQs'], 'only the list and search buttons');
  const th = await rect(page, '.qtable th', 0), r1 = await rect(page, '.qtable tr:nth-child(2) td', 0), r2 = await rect(page, '.qtable tr:nth-child(3) td', 0);
  near(th.y + th.h / 2, 116.5, 1, 'header centre'); near(th.h, 34, 0.2, 'header height');
  near(r1.y + r1.h / 2, 152, 1, 'first row centre'); near(r2.y - r1.y, 36, 0.2, 'row pitch');
  const edges = await page.$$eval('.qtable tr:nth-child(2) td', tds => tds.map(td => { const r = td.getBoundingClientRect(); const pr = parseFloat(getComputedStyle(td).paddingRight); return r.right - pr; }));
  near(edges[1], 214, 0.5, 'bid edge'); near(edges[2], 310, 0.5, 'ask edge'); near(edges[3], 402, 0.5, '% edge');
  assert.equal(await css(page, '.qtable th', 'fontSize'), '15px');
  assert.equal(await css(page, '.qtable td', 'fontSize', 1), '16px');
  // the column picker adds Spread and the table follows
  await page.click('#nQl'); await page.click('#pop button:has-text("kolom")');
  await page.locator('label.sw', { has: page.locator('#qc_spr') }).click();
  await page.click('#pBack');
  assert.deepEqual(await page.$$eval('.qtable th', t => t.map(x => x.textContent)), ['Simbol', 'Penawaran', 'Permintaan', 'Spread', '% Hari']);
  await page.click('#nQl'); await page.click('#pop button:has-text("Standar")');
  await page.waitForSelector('.qr');
}));

test('Q7 edit mode: radio and grip on every row, select all, delete the selection, drag to reorder and keep the order', () => withApp(async ({ page }) => {
  await page.click('#nQe');
  assert.deepEqual(await page.$$eval('#nav button', b => b.map(x => x.id)), ['nQb', 'nQa', 'nQs']);
  assert.equal(await page.evaluate(() => document.querySelectorAll('.qe .rad').length), 11);
  const r = await rect(page, '.qe', 0), r2 = await rect(page, '.qe', 1);
  near(r2.y - r.y, 68, 0.2, 'row pitch'); near(r.y + r.h / 2, 132, 1.5, 'first row centre');
  near((await rect(page, '.qe .rad', 0)).w, 22, 0.2, 'radio');
  near((await rect(page, '.qe .sym', 0)).x, 60, 0.5, 'name x');
  // reorder: drag AUDCAD's grip down past AUDDKK
  const g = await rect(page, '.qe .grip', 0), t = await rect(page, '.qe', 2);
  await page.mouse.move(g.x + g.w / 2, g.y + g.h / 2); await page.mouse.down();
  await page.mouse.move(g.x + g.w / 2, t.y + t.h / 2 + 4, { steps: 6 }); await page.mouse.up();
  const order = await page.$$eval('.qe', e => e.map(x => x.dataset.sym));
  assert.deepEqual(order.slice(0, 3), ['AUDCHF', 'AUDDKK', 'AUDCAD']);
  // select two rows, delete them
  await page.click('.qe[data-sym="AUDCHF"] .rad'); await page.click('.qe[data-sym="AUDHKD"]');
  assert.equal(await page.locator('#qDel').innerText(), 'Hapus 2 simbol');
  await page.click('#qDel');
  assert.deepEqual(await page.$$eval('.qe', e => e.map(x => x.dataset.sym)), ['AUDDKK', 'AUDCAD', 'AUDHUF', 'AUDJPY', 'AUDNOK', 'AUDNZD', 'AUDPLN', 'AUDSEK', 'XAUUSD']);
  // select all toggles
  await page.click('#nQa'); assert.equal(await page.locator('#qDel').innerText(), 'Hapus 9 simbol');
  await page.click('#nQa'); assert.equal(await page.evaluate(() => !!document.getElementById('qDel')), false);
  await page.click('#nQb');
  assert.deepEqual((await shown(page)).slice(0, 3), ['AUDDKK', 'AUDCAD', 'AUDHUF']);
  await reload(page);
  assert.deepEqual((await shown(page)).slice(0, 3), ['AUDDKK', 'AUDCAD', 'AUDHUF'], 'order and removals survive a reload');
}));

test('Q8 tab capsule slides to the tapped tab, the screen dissolves in, and leaving edit mode by tab resets it', () => withApp(async ({ page }) => {
  await page.click('#nQe');
  await tab(page, 'Grafik');
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('v-chart')).animationName), 'fd', 'incoming screen fades');
  await page.waitForTimeout(500);
  const cap = await rect(page, '#tabbar .cap'), on = await rect(page, '#tabbar button.on');
  near(cap.x, on.x - 6, 0.6, 'capsule x'); near(cap.w, on.w + 12, 0.6, 'capsule w'); near(cap.y, on.y, 0.6, 'capsule y'); near(cap.h, on.h, 0.6, 'capsule h');
  assert.equal(await css(page, '#tabbar .cap', 'transitionDuration'), '0.32s, 0.32s');
  await tab(page, 'Quotes');
  assert.equal(await page.evaluate(() => !!document.querySelector('.qe')), false, 'edit mode is off after coming back');
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.page')).transitionDuration), '0.25s');
}));

test('Q9 pages slide in over 350 ms and out over 250 ms', () => withApp(async ({ page }) => {
  await page.click('#qRow'); await page.click('.cmn button:has-text("Detail")');
  assert.equal(await css(page, '#page', 'transitionDuration'), '0.35s');
  assert.equal(await css(page, '#page', 'transitionTimingFunction'), 'cubic-bezier(0.2, 0, 0, 1)');
  await page.click('#pBack');
  await page.waitForTimeout(100);
  assert.equal(await css(page, '#page', 'transitionDuration'), '0.25s');
}));
