# Bugs

Severity: S1 data loss, security, wrong money, core flow blocked. S2 feature broken, no workaround. S3 broken with a workaround, or visibly wrong. S4 cosmetic.

## B-001 (S2, fixed in ded3797): last action is lost if the page closes within 400 ms

Steps
1. Open the app. Chart tab.
2. Tap BUY (one-click).
3. Reload or close the page right away (within 400 ms).

Expected: the position is still there after reopening.
Actual: no position. `save()` waited 400 ms before writing to storage and nothing wrote on exit, so an iPhone suspending the app straight after a tap loses the order.
Evidence: case P2 failed before the fix (`0 !== 1`) and passes after it.
Fix: write immediately on `pagehide` and when the page becomes hidden.

## B-002 (S4, fixed in the commit "History nav, summary, empty icon and button names"): edit and close buttons of a position row have no accessible name

Steps
1. Open a position. Trade tab.
2. Read the page with a screen reader, or dump `getByRole('button')`.

Expected: every button has a name, for example "Ubah posisi" and "Kelola posisi".
Actual: two buttons (pencil and check icons in the swipe actions of a position row) had none. The third, "···", was read as "···".
Evidence: case A1 reported `trade: 2` and was marked `todo`.
Fix: `aria-label` on all three buttons: "Menu posisi", "Ubah posisi" and "Kelola posisi". The pencil and the check both open the same sheet (stop loss, take profit and close volume), so the check is not called "Tutup": the long-press menu already has a "Tutup Posisi" button and the tests look for that name. The `todo` marker on A1 is gone, so the case now guards it.

## B-003 (S3, fixed in the build commit "Match MT5 layout and colours"): Settings title sits on top of the first card

Steps
1. Open the app on an iPhone with a notch (or 414x896 with safe area 44 / 34).
2. Open the Pengaturan tab.

Expected: the title "Pengaturan" is above the account card, with a gap.
Actual: the title overlaps the first line of the account card ("Aurum Demo"). The top bar was only 54 px high on this tab because it has no buttons, while the title is drawn at y 67.
Evidence: screenshot at 414x896 next to the reference (`replica/screens/ref-07.png`, private). Case L7 fails on the old file (`card top 58 overlaps the title, which ends at 78`) and passes after the fix.
Fix: the top bar gets a minimum height of safe area + 49 px on every tab (93 px with the 44 px notch), 89 px on the chart tab.

## B-004 (S4, fixed in the build commit "Match MT5 layout and colours"): opening the account page throws a TypeError

Steps
1. Open the app, tab Pengaturan.
2. Tap the account card at the top.

Expected: the Akun page opens and nothing is logged as an error.
Actual: the page opens, but `accountPage()` ends with `on('aRate', ...)`. The exchange-rate field only exists when the account currency is IDR, so with USD (the default) `$('aRate')` is null and the line throws `Cannot read properties of null (reading 'addEventListener')`. All other handlers were already attached, so nothing broke for the user, but the error is logged on every visit.
Evidence: found while rendering sub-pages for the layout check. Case N3 fails on the old file with that message and passes after the fix.
Fix: attach the handler only when the field exists.

## B-005 (S3, fixed in "Fix stale page timer and null focus found by monkey test"): console TypeError every 500 ms after Akun baru page
Steps: Pengaturan, open the account page, tap Akun baru (the new-account page replaces the account page without closing it).
Expected: no errors. Actual: `pageTick` of the account page kept running against elements that no longer exist: `Cannot set properties of null (setting 'textContent')` twice a second until the page was closed.
Evidence: random-tap (monkey) run, seeds 1 and 2. Test B1 fails on the old file with that message and passes after the fix.
Fix: `openPage` clears `pageTick` first.

## B-006 (S4, same commit): focus or select on a dialog input that was already removed
Steps: open the text dialog (Tambahkan Teks) and dismiss it within 50 ms, or leave the Lot field before its deferred select runs.
Actual: `Cannot read properties of null (reading 'focus')` in the console.
Fix: `$('txIn')?.focus()` and `$('ocV')?.select()`.

## B-007 (S3, fixed in "Trade page taps after close are ignored"): TypeError when Sell, Buy or Close is tapped while the Trade page slides away
Steps: open the Trade page, tap Kembali, tap Sell by Market in the next 300 ms (monkey test, seed 23).
Expected: nothing happens. Actual: `Cannot read properties of null (reading 'busy')` and `(reading 'pos')`, because closing the page sets `tpS = null` while the buttons and the price ticker still ran. No order was placed (the error came first), but the console showed errors.
Evidence: test B2 fails on the old file and passes after the fix.
Fix: `tpS` null guards in the Sell/Buy/Close handlers, `tpFinish` and the price ticker.

## B-008 (S2, fixed in "Twitch stays inside the real high and low"): price twitch widened candle wicks beyond the real data
Steps: let the app run a few minutes with the first version of the price twitch (commit 62c6acf).
Expected: the twitch only moves the live price. Actual: the running candle's high and low could go up to 0.14 outside the real candle's, and `applyCandle` merged with max/min, so the wider wick stayed after the minute finished.
Evidence: test F07-H2 fails on that commit (`live ...: 2649.56-2650.21 real 2649.57-2650.31`, `2649.57-2650.34 real 2649.57-2650.31`).
Fix: the twitch price is clamped to the real candle's low and high (also in the no-delay path), and a finished M1 candle is written exactly equal to the real one.
