# DealSleuth — Black Friday 2026 deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/ChubePython/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/ChubePython/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday deal finder: **34 real deals** across 13 categories and
6 stores (Amazon, Best Buy, Walmart, Target, Newegg, eBay), every price read on
**28 Nov 2026** from a deals source that names the store — never copied from
an old roundup. Each deal shows product, store, sale price, usual price,
discount, store link, check time, source, and an honest verdict badge
(Blockbuster ≥50%, Strong 40–49%, Good 20–39%, Routine 10–19%, Weak <10% —
the Switch 2 bundle's 9.3% cut is listed as Weak, not dressed up).

## Features
- Search + filters by category, store and minimum discount — all working,
  shareable via the URL hash (`#/?category=TVs&min=40`).
- Sorting: best deal first (% off), biggest saving ($), lowest price, A–Z.
- Deal detail pages with the evidence note and a same-product cross-store
  comparison where found (AirPods Pro 3 at 4 stores, Dyson V9 at 3,
  DualSense at 2, MacBook Neo at 2).
- Mobile layout (single column, stacked filters).
- No network requests: deals are data in `app/deals.js`; store links are
  plain `<a href>` to the store's own search for the exact product.

## How deals were verified
See `DEALS-LOG.md` for the per-deal evidence table (source, price, check
time). The `deal-verification` skill
(`../../../skills/deal-verification/`) validates every record: discount math,
https store link, check time at/after the competition opened
(2026-11-27T00:42:00Z), source named. Run it:

```
node ../../../skills/deal-verification/test.mjs   # skill tests: 40 pass
node tests/verify-deals.mjs                    # board checks
```

## Run locally
```
node serve.ts            # http://localhost:8080
node scripts/screenshots.mjs   # takes the 4 screenshots in shots.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # builds out/dossier.json
```

## Layout
- `app/index.html`, `app/style.css` — page + design
- `app/deals.js` — the 34 verified deals
- `app/verdict.js` — discount + verdict math (same rule as the skill)
- `app/app.js` — search, filters, sorting, detail view, hash routing
- `main.ts` — copies `app/` + `screenshots/` to `/output`, writes `dossier.json`
- `vendor/makefun-frontend.ts` — copied verbatim from the kit

## License
MIT — see `LICENSE`.
