// Run: node --test e2e/
// Case IDs match replica/test-plan.md.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { launch, openApp, tab, state, toast, CLOSED_TIME } = require('./helpers.cjs');

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser.close(); });

// Opens the app, runs fn, always closes the context, and fails on page errors.
async function withApp(opts, fn) {
  if (typeof opts === 'function') { fn = opts; opts = {}; }
  const app = await openApp(browser, opts);
  try {
    await fn(app);
    assert.deepEqual(app.problems, [], 'console or page errors');
  } finally { await app.ctx.close(); }
}

// ---------- N: navigation ----------
test('N1 app boots on Quotes with five tabs and no errors', () => withApp(async ({ page }) => {
  for (const name of ['Quotes', 'Grafik', 'Trade', 'Riwayat', 'Pengaturan'])
    await page.getByRole('navigation').getByRole('button', { name, exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.querySelector('#tabbar button.on').dataset.t), 'quotes');
}));

test('N2 each tab shows its own screen', () => withApp(async ({ page }) => {
  await tab(page, 'Trade');
  await page.getByText('Saldo:').waitFor();
  await tab(page, 'Riwayat');
  await page.getByText('Deposit awal').waitFor();
  await tab(page, 'Pengaturan');
  await page.getByRole('button', { name: /^Akun Baru/ }).waitFor();
  await tab(page, 'Grafik');
  await page.getByRole('button', { name: /^BUY/ }).waitFor();
}));

test('N3 the account page opens from Pengaturan without errors', () => withApp(async ({ page }) => {
  await tab(page, 'Pengaturan');
  await page.locator('#sAcc').click();
  await page.getByRole('button', { name: 'Deposit' }).waitFor();
  await page.getByRole('button', { name: 'Tarik' }).waitFor();
}));

test('B1 moving from the account page to the new-account page leaves no stale page timer (found by monkey test)', () => withApp(async ({ page, ctx }) => {
  await tab(page, 'Pengaturan');
  await page.locator('#sAcc').click();
  await page.locator('#aNew').click();
  await page.locator('#nGo').waitFor();
  await ctx.clock.runFor(3000);
  await page.locator('#pBack').click();
  await ctx.clock.runFor(1000);
}));

test('B2 Sell, Buy and Close taps that land while the Trade page is sliding away do nothing and throw nothing (found by monkey test)', () => withApp(async ({ page, ctx }) => {
  await tab(page, 'Trade');
  await page.locator('#nTp').click();
  await page.locator('#tpSell').waitFor();
  await page.evaluate(() => { const b = id => document.getElementById(id); b('tpBack').click(); for (const id of ['tpSell', 'tpBuy', 'tpClose', 'tpOk']) b(id)?.click(); });
  await ctx.clock.runFor(2000);
  assert.equal((await state(page)).positions.length, 0, 'no order from a closed page');
}));

// ---------- F02: one-click trading from the chart ----------
test('F02-H1 one-click BUY opens one buy position at the default volume', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.getByRole('button', { name: /^BUY/ }).click();
  const s = await state(page);
  assert.equal(s.positions.length, 1);
  assert.equal(s.positions[0].side, 'buy');
  assert.equal(s.positions[0].vol, 0.01);
  assert.equal(s.balance, 10000);
}));

test('F02-H2 one-click SELL opens one sell position', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.getByRole('button', { name: /^SELL/ }).click();
  const s = await state(page);
  assert.equal(s.positions.length, 1);
  assert.equal(s.positions[0].side, 'sell');
}));

test('F02-E1 volume below the minimum is clamped to 0.01', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  const vol = page.getByRole('textbox', { name: 'Volume' });
  await vol.fill('0');
  await vol.press('Enter');
  assert.equal((await state(page)).vol, 0.01);
}));

test('F02-E2 volume above the maximum is clamped, and with 1:100 leverage BUY opens nothing and shows no message', () => withApp(async ({ page }) => {
  await page.evaluate(() => { AT.S.leverage = 100; });
  await tab(page, 'Grafik');
  const vol = page.getByRole('textbox', { name: 'Volume' });
  await vol.fill('500');
  await vol.press('Enter');
  assert.equal((await state(page)).vol, 100);
  await page.getByRole('button', { name: /^BUY/ }).click();
  assert.equal((await state(page)).positions.length, 0);
  assert.equal(await page.locator('#toast.on').count(), 0, 'no popup');
}));

test('F02-E3 there is no closed market any more: BUY on a Saturday opens a position like any other time', () => withApp({ time: CLOSED_TIME }, async ({ page }) => {
  await tab(page, 'Grafik');
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /^BUY/ }).click();
  assert.equal((await state(page)).positions.length, 1);
}));

test('F02-E4 a volume typed in the box is used when BUY is tapped right after', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.getByRole('textbox', { name: 'Volume' }).fill('0.5');
  await page.getByRole('button', { name: /^BUY/ }).click();
  const s = await state(page);
  assert.equal(s.positions.length, 1);
  assert.equal(s.positions[0].vol, 0.5);
}));

// ---------- F01: order sheet ----------
async function openSheet(page) {
  await tab(page, 'Trade');
  await page.evaluate(() => orderSheet('market'));
  await page.locator('#sheet.on').waitFor();
}

// Long press on the first position row opens its action menu.
async function longPressRow(page) {
  const box = await page.locator('#v-trade [data-p]').first().boundingBox();
  await page.mouse.move(box.x + 60, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.up();
}

test('F01-H1 order sheet Buy opens one position and closes the sheet', () => withApp(async ({ page }) => {
  await openSheet(page);
  await page.getByRole('button', { name: 'Buy', exact: true }).click();
  assert.equal((await state(page)).positions.length, 1);
  await page.locator('#sheet.on').waitFor({ state: 'detached' }).catch(() => {});
  assert.equal(await page.locator('#sheet.on').count(), 0);
}));

test('F01-E1 double tap on Buy in the order sheet opens only one position', () => withApp(async ({ page }) => {
  await openSheet(page);
  await page.getByRole('button', { name: 'Buy', exact: true }).click({ clickCount: 2, delay: 60 });
  await page.waitForTimeout(500);
  assert.equal((await state(page)).positions.length, 1);
}));

test('F01-E2 volume 100 lots with 1:100 leverage: order sheet opens nothing and shows no message', () => withApp(async ({ page }) => {
  await page.evaluate(() => { AT.S.leverage = 100; });
  await openSheet(page);
  await page.locator('#oV').fill('100');
  await page.getByRole('button', { name: 'Buy', exact: true }).click();
  await page.waitForTimeout(400);
  assert.equal(await page.locator('#oErr').isVisible(), false, 'no error text');
  assert.equal(await page.locator('#sheet.on').count(), 1, 'sheet stays open');
  assert.equal((await state(page)).positions.length, 0);
}));

test('F05-H1 leverage Unlimited is the default: 100 lots open with no margin held, nothing is said', () => withApp(async ({ page }) => {
  assert.equal((await state(page)).leverage, 0);
  await tab(page, 'Grafik');
  const vol = page.getByRole('textbox', { name: 'Volume' });
  await vol.fill('100'); await vol.press('Enter');
  await page.getByRole('button', { name: /^BUY/ }).click();
  const r = await page.evaluate(() => ({n: AT.S.positions.length, bal: AT.S.balance}));
  assert.equal(r.n, 1); assert.equal(r.bal, 10000);
  assert.equal(await page.locator('#toast.on').count(), 0);
}));

test('F05-E1 Unlimited leverage: when equity is gone no new position opens and the worst one is stopped out', () => withApp(async ({ page }) => {
  await page.evaluate(() => { AT.marketOrder('buy', 1, null, null); AT.S.balance = -50; });
  await tab(page, 'Grafik');
  const s = await waitClosed(page);
  assert.equal(s.positions.length, 0); assert.equal(s.closed[0].reason, 'so');
  const e = await page.evaluate(() => { AT.S.balance = -5; return AT.marketOrder('sell', 0.01, null, null); });
  assert.ok(e, 'refused'); assert.equal((await state(page)).positions.length, 0);
}));

test('F05-E2 a stop out never leaves the balance or equity below 0: the extra loss is written off as a balance deal', () => withApp(async ({ page }) => {
  await page.evaluate(() => { AT.marketOrder('buy', 1, null, null); AT.S.balance = -50; });
  await tab(page, 'Grafik');
  const s = await waitClosed(page);
  assert.equal(s.closed[0].reason, 'so');
  assert.equal(s.balance, 0, 'balance floors at 0');
  const fix = s.deals.filter(d => d.type === 'balance' && d.comment === 'Saldo negatif dinolkan');
  assert.equal(fix.length, 1); assert.ok(fix[0].profit > 0);
  await tab(page, 'Trade');
  const txt = await page.locator('#v-trade .kvs').innerText();
  assert.match(txt, /Saldo:\s*0\.00/); assert.match(txt, /Ekuitas:\s*0\.00/); assert.ok(!/-\d/.test(txt), 'no negative values: ' + txt);
}));

test('F03-H3 bulk close shuts positions one by one from the bottom row up, not all at once', () => withApp(async ({ page }) => {
  await page.evaluate(() => { for (let i = 0; i < 5; i++) AT.marketOrder('buy', 0.01, null, null); });
  const ids = await page.evaluate(() => AT.S.positions.map(p => p.id));
  await tab(page, 'Trade');
  await page.evaluate(() => closeAllSeq('all'));
  const seen = [];
  for (let i = 0; i < 200 && seen.length < 5; i++) {
    const n = await page.evaluate(() => AT.S.positions.length);
    if (!seen.length || seen[seen.length - 1] !== n) seen.push(n);
    await page.waitForTimeout(5);
  }
  assert.ok(seen.includes(3) && seen.includes(2), 'counts pass through 3 and 2: ' + seen);
  await page.waitForFunction(() => AT.S.positions.length === 0, null, {timeout: 5000});
  const order = await page.evaluate(() => AT.S.closed.map(c => c.pos));
  assert.deepEqual(order, [...ids].reverse());
}));

test('F08-H1 accounts: a new account keeps the old one, switching brings back its own balance and positions, also after a reload', () => withApp(async ({ page }) => {
  const st = () => page.evaluate(() => ({login: String(AT.S.login), bal: AT.S.balance, pos: AT.S.positions.length}));
  await page.evaluate(() => { AT.marketOrder('buy', 0.05, null, null); });
  const a = await st();
  await page.evaluate(() => { newAccountPage(); document.getElementById('nN').value = 'Akun Dua'; document.getElementById('nB').value = '500'; document.getElementById('nGo').click(); });
  const b = await st();
  assert.notEqual(b.login, a.login); assert.equal(b.bal, 500); assert.equal(b.pos, 0);
  await page.evaluate(() => accountsPage());
  await page.click(`.accrow[data-l="${a.login}"]`);
  assert.deepEqual(await st(), a);
  await page.reload(); await page.waitForFunction(() => window.AT && AT.S);
  assert.deepEqual(await st(), a);
  await page.evaluate(l => switchAcc(l), b.login);
  assert.deepEqual(await st(), b);
}));

test('F06-H1 floating profit shows two decimals like the balance and keeps moving (Trade rows and the header total)', () => withApp(async ({ page, ctx }) => {
  await page.evaluate(() => { AT.marketOrder('buy', 0.01, null, null); });
  await tab(page, 'Trade');
  const seen = [], tot = [];
  for (let i = 0; i < 24; i++) {
    await ctx.clock.runFor(500); await page.waitForTimeout(30);
    seen.push((await page.locator('#v-trade .prow .prof').first().innerText()).trim());
    tot.push((await page.locator('#nav .cond').innerText()).trim());
  }
  for (const t of seen) assert.match(t, /^-?[\d ]+\.\d{2}$/, 'row: ' + t);
  for (const t of tot) assert.match(t, /^-?[\d ]+\.\d{2} USD$/, 'total: ' + t);
  assert.ok(new Set(seen).size >= 8, 'values keep changing: ' + [...new Set(seen)]);
  assert.ok(new Set(seen.map(t => t.slice(-1))).size >= 4, 'second decimal moves: ' + seen.map(t => t.slice(-1)).join(''));
}));

test('F07-H1 the live price keeps twitching by a few cents on most 0.5 s beats, so the last candle never sits still', () => withApp(async ({ page, ctx }) => {
  let last = null, changes = 0, big = 0;
  for (let i = 0; i < 40; i++) {
    await ctx.clock.runFor(500);
    const b = await page.evaluate(() => AT.M.bid);
    if (last !== null && b !== last) { changes++; if (Math.abs(b - last) > 1) big++; }
    last = b;
  }
  assert.ok(changes >= 36, 'price changed on ' + changes + ' of 39 beats');
  assert.equal(big, 0, 'no jump above 1.00');
}));

test('F07-H2 the twitch barely touches the data: running candle stays within 25 cents of the real high and low, and a finished minute equals the real candle exactly', () => withApp(async ({ page, ctx }) => {
  const real = new Map(); let leaks = [];
  for (let i = 0; i < 480; i++) {
    await ctx.clock.runFor(500);
    const r = await page.evaluate(() => {
      const r = x => +(Math.round(x / 0.01) * 0.01).toFixed(2);
      const f = [...AT.feed.values()].map(k => ({t: k.t, o: r(k.o), h: r(k.h), l: r(k.l), c: r(k.c)}));
      const m = AT.M.candles.M1 || [];
      return {f, last: m[m.length - 1], done: m.slice(-8)};
    });
    for (const k of r.f) real.set(k.t, k);
    const k = r.last && real.get(r.last.t);
    if (k && (r.last.h > k.h + 0.25 + 1e-9 || r.last.l < k.l - 0.25 - 1e-9)) leaks.push(`live ${r.last.t}: ${r.last.l}-${r.last.h} real ${k.l}-${k.h}`);
    for (const d of r.done.slice(0, -1)) { const q = real.get(d.t); if (q && (Math.abs(d.o - q.o) > 1e-9 || Math.abs(d.h - q.h) > 1e-9 || Math.abs(d.l - q.l) > 1e-9 || Math.abs(d.c - q.c) > 1e-9)) leaks.push(`done ${d.t}: ${JSON.stringify(d)} real ${JSON.stringify(q)}`); }
  }
  assert.deepEqual([...new Set(leaks)].slice(0, 3), []);
  assert.ok(real.size >= 3, 'saw ' + real.size + ' minutes');
}));

test('F05-H2 the leverage list on the account page ends with Unlimited and it can be chosen', () => withApp(async ({ page }) => {
  await page.evaluate(() => { AT.S.leverage = 100; });
  await tab(page, 'Pengaturan'); await page.locator('#sAcc').click();
  const opts = (await page.locator('#aL option').allTextContents()).map(t => t.replace(/\u200e/g, ''));
  assert.equal(opts[opts.length - 1], 'Unlimited');
  await page.locator('#aL').selectOption({ value: '0' }); // label holds invisible LRM marks for right-aligned display
  assert.equal((await state(page)).leverage, 0);
}));

test('F01-E3 stop loss on the wrong side of a buy is rejected', () => withApp(async ({ page }) => {
  await openSheet(page);
  await page.getByRole('button', { name: 'Tambahkan Level Stop Loss' }).click();
  await page.getByRole('button', { name: 'Harga', exact: true }).click();
  const ask = await page.evaluate(() => AT.M.ask);
  await page.locator('#oSlV').fill(String(ask + 10));
  await page.getByRole('button', { name: 'Buy', exact: true }).click();
  await page.locator('#oErr').waitFor({ state: 'visible' });
  assert.match(await page.locator('#oErr').textContent(), /Stop tidak valid/);
  assert.equal((await state(page)).positions.length, 0);
}));

test('F01-N1 pending orders: wrong side rejected, right side stored', () => withApp(async ({ page }) => {
  const r = await page.evaluate(() => {
    const bad = AT.pendingOrder('buyLimit', 0.01, AT.M.ask + 10, null, null, 'gtc');
    const ok = AT.pendingOrder('buyLimit', 0.01, AT.M.ask - 10, null, null, 'gtc');
    return { bad, ok, orders: AT.S.orders.length };
  });
  assert.match(r.bad, /Harga order tidak valid/);
  assert.equal(r.ok, null);
  assert.equal(r.orders, 1);
}));

// ---------- F03: close a position, then history ----------
test('F03-H1 close from the Trade tab menu: position gone, balance = old balance + profit, history has the deal', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.getByRole('button', { name: /^BUY/ }).click();
  await tab(page, 'Trade');
  await page.getByText('XAUUSD buy 0.01').waitFor();
  await longPressRow(page);
  await page.getByRole('button', { name: 'Tutup Posisi' }).click();
  await page.locator('#tpClose').waitFor();
  await page.locator('#tpClose').click();
  await page.waitForTimeout(700);
  const s = await state(page);
  assert.equal(s.positions.length, 0);
  assert.equal(s.closed.length, 1);
  assert.equal(Math.round((s.balance - 10000) * 100) / 100, s.closed[0].profit);
  await page.locator('.tpd').waitFor();
  assert.match(await page.locator('.tpd').textContent(), /market sell 0\.01 XAUUSD at\s*[\d.]+selesai/);
  await page.getByRole('button', { name: 'Selesai' }).click();
  await tab(page, 'Riwayat');
  assert.equal(s.deals.filter(d => d.entry === 'out').length, 1);
}));

test('F03-E1 closing a position twice is refused', () => withApp(async ({ page }) => {
  const r = await page.evaluate(() => {
    AT.marketOrder('buy', 0.01, null, null);
    const id = AT.S.positions[0].id;
    return { id };
  });
  await tab(page, 'Trade');
  await page.getByText('XAUUSD buy 0.01').waitFor();
  await longPressRow(page);
  await page.getByRole('button', { name: 'Tutup Posisi' }).click();
  await page.locator('#tpClose').waitFor();
  await page.locator('#tpClose').click({ clickCount: 2, delay: 60 });
  await page.waitForTimeout(700);
  const s = await state(page);
  assert.equal(s.closed.length, 1, 'one close deal for ' + r.id);
}));

// ---------- F04: SL / TP and pending fills (engine, next tick) ----------
async function waitClosed(page, n = 1) {
  await page.waitForFunction(n => AT.S.closed.length >= n, n, { timeout: 8000 });
  return state(page);
}

test('F04-H1 a stop loss that is hit closes the position with reason sl', () => withApp(async ({ page }) => {
  await page.evaluate(() => { AT.marketOrder('buy', 0.01, null, null); AT.S.positions[0].sl = AT.M.bid + 5; });
  const s = await waitClosed(page);
  assert.equal(s.positions.length, 0);
  assert.equal(s.closed[0].reason, 'sl');
}));

test('F04-H2 a take profit that is hit closes the position with reason tp', () => withApp(async ({ page }) => {
  await page.evaluate(() => { AT.marketOrder('buy', 0.01, null, null); AT.S.positions[0].tp = AT.M.bid - 5; });
  const s = await waitClosed(page);
  assert.equal(s.positions.length, 0);
  assert.equal(s.closed[0].reason, 'tp');
}));

test('F04-H3 a pending buy limit fills when the price reaches it', () => withApp(async ({ page }) => {
  const price = await page.evaluate(() => {
    AT.pendingOrder('buyLimit', 0.01, AT.M.ask - 10, null, null, 'gtc');
    AT.S.orders[0].price = AT.M.ask + 5; // the market has moved down through the order
    return AT.S.orders[0].price;
  });
  await page.waitForFunction(() => AT.S.positions.length === 1, null, { timeout: 8000 });
  const s = await state(page);
  assert.equal(s.orders.length, 0);
  assert.equal(s.positions[0].open, price);
  assert.equal(s.orderHist.find(o => o.id === s.positions[0].id).state, 'filled');
}));

test('F04-E1 margin level below stop-out closes the worst position', () => withApp(async ({ page }) => {
  await page.evaluate(() => { AT.S.leverage = 1; AT.S.balance = 3000; AT.marketOrder('buy', 0.01, null, null); AT.S.balance = 12; });
  const s = await waitClosed(page);
  assert.equal(s.positions.length, 0);
  assert.equal(s.closed[0].reason, 'so');
}));

// ---------- P: persistence ----------
test('P1 an open position survives a reload', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.getByRole('button', { name: /^BUY/ }).click();
  await page.waitForTimeout(800);
  await page.reload();
  await page.waitForFunction(() => window.AT && AT.S);
  assert.equal((await state(page)).positions.length, 1);
}));

test('P2 a position opened just before the page goes away is not lost', () => withApp(async ({ page }) => {
  await tab(page, 'Grafik');
  await page.getByRole('button', { name: /^BUY/ }).click();
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await page.reload();
  await page.waitForFunction(() => window.AT && AT.S);
  assert.equal((await state(page)).positions.length, 1);
}));

// ---------- A: accessibility (roles and names) ----------
// bug B-002 (position row action buttons had no accessible name) is fixed; this keeps it fixed.
test('A1 every visible button on every tab has an accessible name', () => withApp(async ({ page }) => {
  await page.evaluate(() => AT.marketOrder('buy', 0.01, null, null)); // so the Trade tab has a position row
  const missing = [];
  for (const [t, label] of [['Quotes', 'quotes'], ['Grafik', 'chart'], ['Trade', 'trade'], ['Riwayat', 'history'], ['Pengaturan', 'settings']]) {
    await tab(page, t);
    await page.waitForTimeout(300);
    const n = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent !== null && !(b.getAttribute('aria-label') || b.textContent || '').trim()).length);
    if (n) missing.push(label + ': ' + n);
  }
  assert.deepEqual(missing, [], 'buttons without a name');
}));
