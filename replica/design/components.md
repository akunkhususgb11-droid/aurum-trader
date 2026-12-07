# Components (MT5 iOS dark, measured on iPhone 11 Pro Max)

Sizes are css px (native / 3). Tokens are in `tokens.json`. States not seen in the screenshots are marked "not seen".

## Nav circle button
- 44 x 44 including a 1 px rim (`#313131`), fill `pill` (#181818), icon `icon` (#f3f3f3), full circle. An earlier note said 42: that was the fill without the rim.
- Left button 20 from the screen edge. Right buttons 20 from the edge, 12 between them. Centre y 66, aligned with the title.
- States: default. Pressed: not seen.
- a11y: real `<button>` with `aria-label`.

## Tab bar (floating pill)
- Pill: 21 from each side, 62 high with a 1 px rim (`#313131`), 21 above the bottom edge, flat fill `pill` (no blur, no shadow), full radius.
- Five items, icon over label (label 10 px, 500). Inactive icon and label `icon` (#f3f3f3). Active: icon and label `tab-active` (#52abf8) on a `pill-active` (#3a3a3a) capsule inset about 4 from the pill edge.
- States: active, inactive. Pressed: not seen.
- a11y: `<nav>` with buttons, `aria-current` on the active one.

## Quote row
- Pitch 68, no divider, no card. Left to right: flag pair 30 at x 13, text block at x 56, bid column, ask column.
- Text block, three lines: pct and points (14, up or down colour), symbol (18, 700, condensed, white), time and spread (14, `text-muted`, spread icon between).
- Bid and ask columns, two lines each: the price, then `L:` / `H:` (14, `text-muted`). Right edges: bid 287, ask 401 (13 from the screen edge).
- Price colour: `up` when the last tick rose, `down` when it fell, white when unchanged.
- Price anatomy: leading digits 19, last two digits 30 (cap 21.5), final digit 19 raised so its top lines up with the top of the big digits. All 700, condensed. Baselines of the leading and big digits line up.
- States seen: up, down, unchanged, stale (old time, spread 0), glitch value (do not copy).
- a11y: whole row is one button, accessible name = symbol and both prices.

## One-click bar (Chart)
- 41 high. SELL 124 wide, volume stepper in the middle (chevron down, value, chevron up), BUY 124 wide. 1 px `border` hairline above and below.
- Fill follows direction: `up` when the price rose, `down` when it fell, both blocks the same colour. Text white. Caption (SELL, BUY) 10 px top left, price condensed with the same big/small digit styling.
- States: up, down. Disabled, error: not seen.
- AA gap: the 10 px caption is white on `up` at 3.68:1. Same in the original. Price text is large and passes (3:1). Proposed: caption 12 px 600, or accept.

## Chart canvas
- Background `bg`. Plot has a 1 px `border` frame on the left, top and right, price axis to the right of it, time axis below.
- Grid: dashed `grid` (#373c4c), horizontal every 37.8 px with a price label, vertical every two hours on M5.
- Candles: up `candle-up` (#51a399), down `candle-down` (#dd5e56), thin wicks in the same colours.
- Current price: dashed `price-tag` line across the plot and a filled tag on the axis (`price-tag` fill).
- Axis text `text-axis` (#d9d9d9), 12 px, no bold. Title block top left: "SYMBOL ▾ TF" and the description, both `text-axis`.
- Top bar: TF label (18, 700, condensed) left at x 14, crosshair, function, objects icons centred, two icons at the right (15 from the edge). Right "..." menu button at the bottom of the plot, scroll-to-latest triangle at the bottom of the plot.
- States seen: auto scale, zoomed out, with one-click bar shown or hidden.

## Trade summary and position rows
- Nav title: balance or "USD", 23, 700, condensed, white. Plus button at the right.
- Summary: label left (17, white), value right (17, white), pitch 23.3, inset 20. Rows seen: Saldo, Ekuitas, Margin Bebas (more rows appear with open positions).
- Empty state (Trade without positions): chart-arrow icon 122.7 x 114.7, centre (206.7, 448), colour `icon`, no text.
- Position rows: not seen in these screenshots (use the History row as the model).

## History row (Riwayat)
- Pitch 57, inset 20. Line one: symbol (19, 700, condensed, white) then "buy 0.02" (same size, `up` or `down` by side). Profit at the right (18, 700, condensed, `up` or `down` by sign).
- Line two: open → close prices left, date and time right, 14, `text-muted`.
- Segmented control in the nav: pill 262 wide from x 76 to 338, 48 high, centre y 66, 12 from each circle button, 1 px rim `#313131`, fill `pill`. Three equal segments of 87.3. Selected capsule is the segment inset 4 on every side (79.3 x 40, fill `pill-active`). Labels 15 px, white, cut with an ellipsis when too long ("Persetuju…"). Posisi, Order, Persetujuan.
- Totals at the bottom: Deposito, keuntungan, Swap, Komisi, Saldo. Label left, value right, 17, white, pitch 23.3, inset 20. Scrolled to the end, the last baseline is at y 794.3 (about 19 above the tab pill).

## Settings card and row
- Card: 20 from each side, 20 between cards, radius 21, fill `surface`.
- Account card: centred text, four lines (name, broker, login and server, access point).
- Row: icon tile 29 x 29, radius 7, at x 40 (20 inside the card), title at x 84, 17, white; optional second line (14, muted); chevron `chevron` at the right. Single-line row 48 high, two-line row 54.
- Separator: 1 px `separator` (#37373a), starts at x 84 (aligned with the text), not full width.
- Icons are the clone's own. Do not trace the originals.
