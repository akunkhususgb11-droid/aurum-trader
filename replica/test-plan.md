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
| F01-H1 | Order sheet (Trade tab, "Order baru"): Buy opens one position, sheet closes | auto | pass |
| F01-E1 | Double tap on Buy opens only one position | auto | pass |
| F01-E2 | Volume 100 lots shows "Dana tidak cukup", no position | auto | pass |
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
| A1 | Every visible button on every tab has an accessible name | auto | known bug B-002 (marked todo) |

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
