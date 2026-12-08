# Test plan: Aurum Trader

Target: `index.html` (the clone), never the original app.
Flows come from `replica/recon.md`. F01 to F03 are the MT5 flows rebuilt in Aurum Trader. F04 and F05 are engine rules the clone has to get right.
Run: `node --test "e2e/*.test.cjs"` (needs `npm i -D playwright`).

Setup used by every automated case: iPhone 11 Pro Max (414x896 pt, 3x, safe area top 44 and bottom 34), clock fixed to Wednesday 2026-12-09 10:00 UTC (market open), external hosts blocked so the app uses its simulated price feed, fresh storage per test, fail on page errors, console errors and 5xx.

## Cases

| ID | case | how | result |
| --- | --- | --- | --- |
| N1 | App boots on Quotes with five tabs, no errors | auto | pass |
| N2 | Each tab shows its own screen | auto | pass |
| N3 | Account page opens from Pengaturan without errors | auto | pass after fix (B-004) |
| B1 | Account page to Akun baru page leaves no stale page timer (monkey finding) | auto | pass after fix (B-005) |
| B2 | Sell, Buy and Close taps while the Trade page slides away do nothing (monkey finding) | auto | pass after fix (B-007) |
| F05-H1 | Leverage Unlimited is the default: 100 lots open with no margin held, no message | auto | pass |
| F05-E1 | Unlimited leverage: no new position when equity is gone, worst position stopped out at zero equity | auto | pass |
| F05-H2 | Leverage list on the account page ends with Unlimited, and it can be chosen | auto | pass |
| F06-H1 | Floating profit (Trade rows, header total) shows three decimals and the second and third decimal keep moving | auto | pass |
| F07-H1 | Live price changes on most 0.5 s beats (thin twitch, no jump above 1.00) | auto | pass |
| F07-H2 | The twitch never changes the data: running candle stays inside the real high/low, finished minute equals the real candle exactly (found failing: wick leaked up to 0.14) | auto | pass after fix (B-008) |
| F01-H1 | Order sheet (Trade tab, "Order baru"): Buy opens one position, sheet closes | auto | pass |
| F01-E1 | Double tap on Buy opens only one position | auto | pass |
| F01-E2 | Volume 100 lots at 1:100: nothing opens, no message, sheet stays open | auto | pass |
| F01-E3 | Stop loss on the wrong side of a buy is rejected | auto | pass |
| F01-N1 | Pending order: wrong side rejected, right side stored | auto | pass |
| F02-H1 | One-click BUY opens one buy position at 0.01 | auto | pass |
| F02-H2 | One-click SELL opens one sell position | auto | pass |
| F02-E1 | Volume 0 is clamped to 0.01 | auto | pass |
| F02-E2 | Volume 500 is clamped to 100, BUY says funds are short | auto | pass |
| F02-E3 | BUY while the market is closed opens nothing | auto | pass |
| F02-E4 | Typed volume 0.5 is used when BUY is tapped right after | auto | pass |
| F03-H1 | Close from the long-press menu: position gone, balance = old + profit, deal recorded | auto | pass |
| F03-E1 | Double tap on close records one close only | auto | pass |
| F04-H1 | Stop loss hit closes the position, reason `sl` | auto | pass |
| F04-H2 | Take profit hit closes the position, reason `tp` | auto | pass |
| F04-H3 | Pending buy limit fills when price reaches it | auto | pass |
| F04-E1 | Margin level under stop-out closes the worst position, reason `so` | auto | pass |
| P1 | Open position survives a reload | auto | pass |
| P2 | Position opened just before the page goes away is not lost | auto | pass after fix (B-001) |
| A1 | Every visible button on every tab has an accessible name | auto | pass after fix (B-002) |
| L1 | Nav circle buttons 44 px with a 1 px rim, inset 20, 12 apart, centre y 66, fill #181818 | auto (`e2e/layout.test.cjs`) | pass |
| L2 | Tab bar pill 21 px margins, 62 high, 21 above the bottom, flat fill, active colour | auto | pass |
| L3 | Quotes: bid and ask edges 287 / 401, row pitch 68, digits 19 / 30 / 19, muted text, up and down colours | auto | pass |
| L4 | Chart: one-click bar from y 88 with a 1 px line, blocks 41 high from y 89 and 124 wide, TF label 17.4 px at x 14, bar fill colours | auto | pass |
| L5 | Trade: summary inset 20, pitch 23.3, title 23 px | auto | pass |
| L6 | History: row pitch 57, inset 20, symbol 19, profit 18, second line 14 px muted | auto | pass |
| L7 | Settings: first card below the title (B-003), margins 20, gap 20, rows 48 / 54, tile 29 at x 40, text at x 84, header chevron | auto | pass after fix (B-003) |
| L8 | Saved chart colours: old defaults move to the new ones, own colours stay | auto | pass |
| L9 | History nav: pill 262 wide from x 76, 48 high, centre y 66, capsules 79 x 40, labels 15 px, 12 px from the circles | auto | pass |
| L10 | History summary: rows 23.3 apart, inset 20, last row 96 above the bottom edge when scrolled down | auto | pass |
| L11 | Trade empty state: icon traced from the real screenshot, 124 x 116 css, top left at 436 / 1171 device px, colour #eff0f0 | auto | pass |
| L12 | Order sheet, market: glass panel from y 508.6, field y 612.5, Add-SL 42 high, Sell / Buy 43 high at y 803, tick strip to the bottom edge | auto | pass |
| L13 | Order sheet, Buy Limit with T/P and S/L: Harga field, 32 px capsule control, 37 px T/P row, info line, 43 px blue button | auto | pass |
| L14 | Collapsed draft bar: glass panel from y 811.5, 36 px pill at x 16, 35.5 px SL / TP circles, 21 px expand circle | auto | pass |
| L15 | Bar and sheet morph: the sheet grows out of the bar over 400 ms ease-in-out, the pill row fades out, collapsing reverses it | auto | pass |
| L16 | Position menu: 320 px glass panel centred in the safe area, radius 34, 8 pills 48 high 56 apart, grows from 1.2x over 360 ms, fades out over 220 ms | auto | pass |
| L17 | Trade page: header 98.4 high, rows 46 / 45 / 40 / 40 / 45, buttons 41.4 high, close bar 41 high turning orange while waiting, then the done screen | auto | pass |
| L18 | Swipe actions: row slides 176 px, three round buttons (dots, pencil, check) 49 px, 10.6 apart, 10 from the edge | auto | pass |
| L19 | Bulk popover from the three dots: 378.5 px glass panel 24 px under the dots, arrow to the dots, red pills | auto | pass |
| L20 | History preview: 8 px side margins, 201 px card, 8 px gap, 100 px menu, card top 4 above the pressed row but at most 552, 27 % dim without blur | auto | pass |
| L21 | Settings: title floats over the list, content scrolled under it fades out (66 % black at the top, clear by y 126) | auto | pass |
| L22 | Result panel after an order is sent: "Harap tunggu" first, then a panel from y 420.5 with 24 px close disc, Selesai pill and order text, leaves by itself | auto | pass |
| L23 | Objek page: buttons 48 high at y 110, card 95.5 high, tool icons 60.6 apart at y 294.6, object card at y 361.9, swipe shows Hapus (63 x 45) and deletes | auto | pass |
| L24 | Chart top matches the iPhone screenshot: 5 toolbar icons at the measured spots, #333 frame (left hairline, top line, axis line), grey header with bold XAUUSD and 4.3 px triangle, 9 x 5.7 chevrons, regular SELL and BUY | auto | pass |
| L25 | Lot popover (tap the volume icon in the order sheet): glass bubble 319.3 x 325, bottom 23.5 above the row centre, wheel rows 0.01 / 0.02 / 0.03 at 29.8 pitch, four blue buttons (-0.1, -0.01, +0.01, +0.1), button changes the volume, wheel drag, tap outside closes only the popover, icon toggles it | auto | pass |
| L26 | Tab bar matches the real screenshots: items 63.33 wide (Pengaturan 78) with 5 gaps, capsule sticks out 6 each side and grows to 90 on Pengaturan, Grafik icon ink box 373 / 2484 to 414 / 2537, capsule edges 281 and 506 | auto | pass |
| L27 | Settings tiles: 87 px at x 120 with the real colours and radius 20, rows exactly 48 / 54 high, tile tops on the measured pixels | auto | pass |
| L28 | Chart bottom: 8 px per bar, axis line on device rows 2389 to 2391, ticks under the labels, #333 marker triangle, three small dots in the price column | auto | pass |
| L29 | History rows closed by SL, stop out or TP stay plain rows (relative, no background, no radius) with a 3 px edge mark; no class clash with the order result panel | auto | pass |
| L30 | History scrolls under a floating nav (dark top fade, glass circles and capsule with blur), controls stay tappable, positive profit blue, zero profit blank | auto | pass |
| L31 | No popup notification shows (toast hidden, text kept for screen readers). Flag `SHOW_TOAST` in index.html turns it back on | auto | pass |
| L32 | Default account card: four lines (name, broker, 9-digit login - server, access server), Aurum's own values | auto | pass |
| Q1-Q9 | Quotes menus (250 x 166 list menu, shrink-out, 320 px symbol menu), symbol actions, Hapus persistence, table mode, edit mode, tab capsule and page timing (`e2e/quotes.test.cjs`) | auto | pass |
| C1 | All nine timeframes M1 to MN can be picked, the label follows (`e2e/chart.test.cjs`) | auto | pass |
| C2 | Wheel zoom stays between 1.5 and 40 px per candle, a drag pans the chart | auto | pass |
| C3 | The four chart styles (bar, candles, line, Heikin Ashi) can be chosen, the chart keeps drawing | auto | pass |
| C4 | All 31 indicators (8 trend, 13 oscillator, 4 volume, 6 Bill Williams) can be added with default settings | auto | pass |
| C5 | Object picker lists at least 24 drawing tools, a tool arms the chart | auto | pass |

## Not automated, to do by hand on a real iPhone

- Font: price digits, symbol names and balance. Headless Chromium has no Avenir Next Condensed or Roboto Condensed, so fonts cannot be judged from these tests.
- Animations: tab change, sheet open and close, price flash, pill swipe.
- Chart: drag, zoom, crosshair by long press, two-finger ruler, indicators, objects, all timeframes.
- Real price feed (gold-api, Binance, Twelve Data) with a connection, and the offline fallback label.
- Swipe left on a position row to close, partial close volume, "Operasi massal".
- Settings pages: deposit, withdraw, reset account, new account, journal.
- Add to Home Screen, then suspend and resume the app.
- Screen reader pass (VoiceOver) and an axe scan. `@axe-core/playwright` is not installed here.

## To check (not reproduced, not bugs yet)

- What tapping a row in Quotes does. The recon flow F01 assumes it opens the order ticket.
- Stop-out toast text and the level shown in Trade right after it.
- Behaviour at the Friday 21:00 UTC close with positions open.
