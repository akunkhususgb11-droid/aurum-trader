# Aurum Trader vs MT5 (iPhone 11 Pro Max): what differs

Reference: `replica/screens/ref-01..07.png`. Aurum: `index.html` rendered at 414x896 with safe area 44 / 34. Fonts could not be compared here (the sandbox has no Avenir Next Condensed), so font rows compare size and colour only. Ordered by how visible the difference is.

| # | Where | Aurum now | MT5 | Fix in `index.html` |
| --- | --- | --- | --- | --- |
| 1 | Down colour (prices, pct, profit) | `#ff4d4d` (`--pdn`), `#ff453a` (`--red`) | `#dd533f` | `:root` line 22, `.dn` |
| 2 | Up colour | `#3d8bff` (`--pup`), `#3a8bff` (`--blue`), `#2f7bf6` (`.bl`) three blues | `#3b82f6` | `:root`, `.bl` |
| 3 | Candle colours | up `#26a69a`, down `#ef5350` (`DEF().cs`, line 346) | up `#51a399`, down `#dd5e56` | `DEF().cs.up/dn`. Saved state overrides defaults, so the phone needs a reset of chart colours |
| 4 | Price tag and current-price line | `#2bb39e` (`--tag`) | `#51a399` | `:root --tag` |
| 5 | One-click bar fill | `#1d6fe0` (`--btn`), down `#e0533f` | `#3b82f6` up, `#dd533f` down | `.oc .sb` line 100, `.oc.dn .sb` line 101 |
| 6 | Active tab colour | `#3a8bff` (`--blue`) | `#52abf8` | `.tabbar button.on` line 45 |
| 7 | Tab bar size and position | margin 20, height 58, bottom gap 10 | margin 28, height 61, bottom gap 21 | `.tabbar` line 43 |
| 8 | Nav circle buttons | 44 px, side inset 16 | 42 px, side inset 20, gap 13 | `.rb` line 35, `.nav` line 31 |
| 9 | Raised last digit of a price | 14 px | 19 px (same as leading digits) | `.price sup` line 52 and the `#v-quotes` override |
| 10 | Big price digits | 29 px | about 30 px | `#v-quotes .qr .price b` |
| 11 | Leading price digits | 18 px | about 19 px | `#v-quotes .qr .price` |
| 12 | Bid column right edge | 295 | 287 (ask 403 vs 401) | `#v-quotes .qr` grid columns, `.qr .px` |
| 13 | Secondary text colour (time, L:, H:) | `#c7c7cc`, `#d1d1d6` | `#bbbbbb` | `.qr .tm`, `.qr .ch`, `.prow .b` |
| 14 | History second line | `#a8a8ad`, 15 px | `#bababa`, 14 px | `.prow .b` line 140 |
| 15 | History symbol | 16 px | about 19 px | `.prow .cond` override |
| 16 | History row pitch | 59.2 | 57 | `.prow` line 138 |
| 17 | Chart TF label | 21 px | about 18 px | `renderChartNav` TF button |
| 18 | Chart axis text | `#c7c7cc`, 12.5 px with 0.9 px spacing | `#d9d9d9`, 12 px | `COL.axis` line 1793, canvas font lines 1882 to 1883 |
| 19 | Trade title | 22 px | about 23 px | `.nav .ttl` inner span |
| 20 | Trade summary labels | 17 px, inset 19, pitch 24.5 | 17 px, inset 20, pitch 23.3 | `.kvs` line 136, `.kv` line 137 |
| 21 | Settings cards | margin 16, gap 18 | margin 20, gap 20 | `.acard` line 152, `.grp` line 156 |
| 22 | Settings row | 52 / 61 high, tile 30, tile at x 32, text at x 76 | 48 / 54 high, tile 29, tile at x 40, text at x 84 | `.srow` line 157, `.srow .ic` line 160 |
| 23 | Settings separator | full width, `#333333` | starts at text (x 84), `#37373a` | `.srow + .srow` |
| 24 | Seen already matching | row pitch 68, flag size 30 at x 12 to 13, symbol 17.5, chart grid `#373c4c`, card fill `#1c1c1e`, card radius 22, bar height 40 and width 124 | | no change |

## Not covered here

- Font face and weight: needs a clone screenshot from the same phone next to the reference. If Aurum already shows Avenir Next Condensed on the phone, the typeface matches and the gap is weight or size.
- Animation: needs a screen recording of the real app.
- Trade position rows, order sheet, Order and Persetujuan tabs, and the Quotes edit mode: not in these screenshots.
- The AUDHUF row in ref-01 (`3961.62%`, bid 8965.94) is a data glitch from the broker feed. Do not copy it.
