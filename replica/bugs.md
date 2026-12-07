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

## B-002 (S4, open): edit and close buttons of a position row have no accessible name

Steps
1. Open a position. Trade tab.
2. Read the page with a screen reader, or dump `getByRole('button')`.

Expected: every button has a name, for example "Ubah posisi" and "Tutup posisi".
Actual: two buttons (pencil and check icons in the swipe actions, `index.html` line 929 area) have none. The third, "···", is read as "···".
Evidence: case A1 reports `trade: 2`. It is marked `todo` until fixed.
