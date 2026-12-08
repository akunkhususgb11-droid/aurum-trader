# Motion and new reference data from the screen recording

Source: a 121 s screen recording of the real app on an iPhone 11 Pro Max, sent by the user
(HEVC, 888x1920, 24 fps, so 1 css px = 2.145 video px and one frame = 41.7 ms). The file is
not stored in the repo. Frames were decoded with ffmpeg and measured with numpy.
Timing error is about one frame (+-42 ms). The floating round button on the right of every
frame is the phone's own accessibility button, not part of the app.

## Measured transitions

| Transition | What was seen | Measured | Clone value |
| --- | --- | --- | --- |
| Page push (list row, chart object list) | Page slides in from the right edge, no parallax underneath | Progress 16%, 56%, 73%, 84%, 93%, 96%, 98% at 17, 58, 100, 142, 183, 225, 267 ms. Best fit `cubic-bezier(.2,0,0,1)` over 350 ms | `.page.on` 350 ms `cubic-bezier(.2,0,0,1)` |
| Page pop (back button) | Same slide, faster | 44%, 65%, 84%, 91%, 100% at 20, 63, 105, 147, 190 ms. About 250 ms, same curve | `.page` 250 ms `cubic-bezier(.2,0,0,1)` |
| Popover open (nav circle) | Glass panel grows out of the button's top-left corner. First frame is already a blurred blob about 23% wide | Width 23%, 45%, 74%, 87%, 100%, 102% at 30, 70, 115, 157, 200, 240 ms. Best fit `ease-out` 210 ms | `popin` 220 ms `ease-out`, origin at the anchor corner, scale .23 x .35 to 1 |
| Popover close | Panel shrinks back into the button and fades; the list behind has already changed | About 250 ms; button visible again at the end | `popout` 200 ms ease-in |
| Tab switch | The selection capsule slides to the new tab; icon and label tint switch after about 110 ms; the screen dissolves into the next one | Capsule 11.60 to 11.92 s (about 320 ms). Tint switch about 80 ms wide, centred 110 ms after the tap. Content dissolve about 210 ms, starting about 150 ms after the tap | capsule 320 ms `cubic-bezier(.2,0,0,1)`, tint 100 ms after 60 ms, incoming view fades 220 ms |
| Centred menu open (symbol menu, position menu, chart long press) | Glass panel (320 wide, radius 34) scales down from 1.2x while fading in; the screen dims to 49 % black at once | Opacity and scale settle in about 360 ms, fit `cubic-bezier(.25,1,.5,1)` | `cmi` 360 ms `cubic-bezier(.25,1,.5,1)`, scrim `fd` 360 ms |
| Centred menu close | Fades out without moving | About 220 ms | `.cmn.out` 220 ms `cubic-bezier(.1,.8,.2,1)` |
| Swipe actions on a Trade row | Row slides 176 px left, the three round buttons scale in one after another from the right | Reveal follows the finger, release snaps to 0 or 176 | `--sw` set from the pointer, buttons scale by `--p` |
| Sheet and draft bar morph | Sheet shrinks down into the bar and the bar fades in; reverse when expanding | 400 ms ease-in-out | `.sheet.morph` 400 ms `cubic-bezier(.42,0,.58,1)` |
| History preview (long press on a row) | Dim to 73 % brightness in one frame (no blur, no fade); card and menu spring up from 89 px below | Header top 1374, 1226, 1160, 1184, 1192, 1192, 1184 video px at 66.29 to 66.67 s, so overshoot 12 % and a second small dip, damped spring about 0.55 s. Closing is instant (one frame) | `.hpv .cd, .hpv .ac` `hps` 550 ms with a `linear()` spring, scrim `rgba(0,0,0,.27)`, no close animation |
| Result panel after sending an order | Sheet turns into "Harap tunggu..." for about 3 frames, then the panel shrinks from the sheet top to y 420.5 (about 0.21 s, ease in-out) and shows the result; after about 1.6 s it slides off the bottom in about 0.17 s (linear) | Panel top 317, 431, 559, 763, 856, 902 video px at 88.72 to 88.93 s; leaves 90.55 to 90.72 s | `.rsl` wait 160 ms, `top` 220 ms `cubic-bezier(.45,0,.25,1)`, stays 1.6 s, `rso` 170 ms linear |
| Order sheet from the pending-order bar | Finger drag, not a timed animation (irregular steps) | Not usable as a curve | unchanged |

## Popover geometry (nav circle menu, standard mode)

Panel x 12 to 262 (250 wide), y 44 to 210 (166 high), top aligned with the button's top and
left 8 px left of the button. Fill about `rgb(17,17,17)` over black (very dark glass),
1 px rim about `rgb(28..33)`, corner radius about 28. Rows are 42.5 high (17 px type), check
mark column starts 22.5 from the panel edge and is 10.7 wide, icon column centre 55.6,
label starts 80 from the panel edge. Section divider: 1 px line inset 24 px, with 21 px
between the last row of one section and the first row of the next. Top padding about 10,
bottom about 8.

## Quotes: new screens seen only in the recording

* Table mode: nav shows the list button and search only (no pencil). Header `Simbol`
  `Penawaran` `Permintaan` `% Hari`, 15 px regular. Rows 36 high, symbol bold condensed
  about 16.5 px left at x 9, values regular 16 px right aligned at x 214, 310 and 402.
  Bid and ask take the tick colour (blue up, red down, white unchanged); the percent column
  takes the sign colour. The mode menu in table mode has `Standar`, `Tabel` (checked), a
  divider and `kolom` (columns).
* Edit mode (pencil): back chevron in the left circle, title Quotes, a checklist button and the
  search button on the right. Each row: empty radio circle at the left, symbol name, drag
  handle (three bars) at the right.
* Search page: glass pill field with magnifier, blue caret, placeholder `masukan simbol untuk
  pencarian` and a clear (x) button. Below it folders with a yellow folder icon, a name and a
  count `added / total`: Forex 10 / 126, Metals 1 / 14, Indexes 0 / 26, Nasdaq 0 / 13.
* Symbol menu (tap on a quote row, from the photo): see `design/tokens.json` key `symbolMenu`.

* Lot popover: opens 0.34 s with a spring from the volume icon (peak about 1.045), closes 0.13 s ease-in; wheel pitch 29.8 px (test L25).

## Still unmeasured

Keyboard slide (system), numeric keypad, swipe release spring. Checked and found absent in the
recording: price flash (only the tick colour changes) and last-candle animation. The recording shows the iOS numeric keypad under the order
sheet; the web clone uses the phone's own keyboard and cannot reproduce it.
