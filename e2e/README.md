# e2e

```bash
npm i -D playwright      # once; browsers are not needed if Chromium is already installed
node --test "e2e/*.test.cjs"
```

Case IDs match `replica/test-plan.md`. `flows.test.cjs` covers behaviour (N, F, P, A cases), `chart.test.cjs` covers chart features (C cases: timeframes, zoom and pan, styles, indicators, objects), `layout.test.cjs` covers sizes, positions, colours and timings measured from screenshots and the screen recording of the reference mobile app (L1 to L29, values from `replica/design/tokens.json` and `replica/motion.md`), and `quotes.test.cjs` covers the Quotes menus, table and edit modes and the tab and page animations (Q1 to Q9). A test marked `todo` would be a known open bug listed in `replica/bugs.md`; there is none right now.
