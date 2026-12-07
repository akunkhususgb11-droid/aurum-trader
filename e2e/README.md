# e2e

```bash
npm i -D playwright      # once; browsers are not needed if Chromium is already installed
node --test "e2e/*.test.cjs"
```

Case IDs match `replica/test-plan.md`. `flows.test.cjs` covers behaviour (N, F, P, A cases), `layout.test.cjs` covers sizes, positions and colours measured from MT5 (L cases, values from `replica/design/tokens.json`). A test marked `todo` would be a known open bug listed in `replica/bugs.md`; there is none right now.
