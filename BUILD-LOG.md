# BUILD-LOG — DealSleuth (black-friday-deal-finder-01)

All times UTC, 2026-11-28. Every command and its result, playbook style.

## Kit (read first)
- `sha256sum kit.tar.gz` — 7b4c3c9a5d3472d733e0005f9b9f2cc357ea433fbb063a3915841aa0e5087992 (matches brief).
- Read RULES.txt (competition opened 2026-11-27T00:42:00Z, deadline 2026-11-29T00:42:00Z; blind rounds, next round 2026-11-28T12:42:00Z; finalist review checks every deal by hand for invented/stale).
- Read starter/app/data.js + shots.json for layout only. Starter deals (read 2026-11-25, before opening) NOT reused; starter code NOT copied.
- `cp kit/.../starter/vendor/makefun-frontend.ts entry/vendor/` — sha256 4c8da1c8e76490b3a847670f49137d3ec23953e3c988fe6a6cb320fce5739240, identical to kit copy (verbatim).

## Stage 1 — skill deal-verification
- Wrote `~/workspace/make-fun/skills/deal-verification/`: SKILL.md, verify.mjs, test.mjs (34 cases), bench.mjs.
- `node test.mjs` → **40 PASS, 0 FAIL** (boundaries 50/40/20/10%, sale>usual, stale check, missing source/check, http URL, negative price, null record).
- `node bench.mjs` → validateBoard(10,000): 29.4 ms first run, 9.6 ms/run over 100 repeats.

## Stage 2 — deal research (browser.search + browser.open, 2026-11-28 ~05:55 UTC)
- Sources read: The Shortcut (page re-crawled 05:54 UTC, prices checked Fri 27 Nov), TradingView/Benzinga, 9to5Toys (Apple + weekly), FINCHANNEL, BeeBulletin, Redmond Pie, CNN Underscored (Best Buy + vacuums), Walmart.com vacuum listing, DealNews, DansDeals.
- Result: **34 verified deals**, 13 categories, 6 stores (Amazon 12, Best Buy 6, Walmart 11, Target 3, Newegg 1, eBay 1). Evidence in `DEALS-LOG.md`. Check time 2026-11-28T05:55:00Z on every deal (all sources dated 27 Nov, after opening — nothing stale).
- Verdicts: Blockbuster 12, Strong 8, Good 8, Routine 5, Weak 1 (Switch 2 bundle 9.3% — listed honestly as Weak).
- Cross-store: AirPods Pro 3 (4 stores), Dyson V9 (3), DualSense (2), MacBook Neo (2).

## Stage 3 — entry (written in this session, no starter code copied)
- `entry/app/`: index.html, style.css, deals.js (34 deals), verdict.js (same rule as skill), app.js (search, category/store/discount filters, 4 sorts, hash routing `#/`, `#/deal/<id>`, `#/?category=TVs&min=40`).
- Design "DealSleuth": charcoal masthead, cream paper, red accent — original, unlike Maple House and unlike the starter.
- `main.ts`, `serve.ts` (Node 22 stdlib only), `shots.json` (4 views), `README.md` (3 make.fun badges; repo placeholder `ChubePython/makefun-black-friday-deal-finder-01`), `LICENSE` (MIT, copied from kit starter).
- `node tests/verify-deals.mjs` → **ALL CHECKS PASS** (34 deals, validateBoard ok, site verdict == skill verdict on all, store domains match, no dup ids, checked == board time). First run failed on 2 items: Newegg/eBay missing from the test's domain map — fixed the test, re-ran PASS.

## Stage 4 — screenshots, dossier, check
- `node serve.ts --port 8081` (background) — index/app.js/deals.js all HTTP 200.
- `node scripts/screenshots.mjs` → 1-board.jpg 190,341 B; 2-filtered.jpg 158,305 B; 3-detail.jpg 99,408 B; 4-board-phone.jpg 70,383 B — all ≤256 KiB, long side ≤1280, short side ≥360.
- Visually verified all 4 by eye: board, TV filter (5 of 34 match), AirPods Pro 3 detail with 4-store comparison, phone layout. One real fix: sort label "Best deal first (% off)" truncated on the 390px phone view → shortened to "Best deal first", re-took all 4 shots.
- `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` → out/dossier.json 726,808 bytes. Re-ran into /tmp/bf-out2 and `cmp` → **identical bytes (deterministic)**.
- `makefun check --repo . --worktree` (MAKEFUN_OFFLINE=1) → **4 passed, 1 failed, 15 skipped, 5 at submission**. Passes: competition_open, snapshot, license_osi, entrypoint. FAIL: transcripts_present (no bundle — bundle is a parent/top-level step, cannot be made by this subagent; must not be fabricated). At-submission items (repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot) need the repo + push + bundle + submit steps.
- `makefun grade-local --kit ... --bot .` → refused: scorer not published in kit; "the house grades it from its competition directory" / server grades every entry alone. No local grade available for this competition.

## Remaining (parent / user steps, NOT done here)
1. Create GitHub repo (after opening — any new repo now qualifies), push entry, set About + 3 badges.
2. Bundle transcripts (top-level agent run, after subagents finish) and re-run `makefun check --transcripts <bundle>` — expect 14 passed, 0 failed as in Household/Token Radar.
3. Submit before 2026-11-29T00:42:00Z (deadline; next blind round 2026-11-28T12:42:00Z).

## Coordinator verification + fixes (2026-11-28 ~06:00 UTC, parent agent)
- Re-ran skill tests: `node test.mjs` → 40 PASS, 0 FAIL; bench 25.6 ms/10k board, 9.6 ms per 10k repeat. `node tests/verify-deals.mjs` → ALL CHECKS PASS (34 deals).
- Spot-checked 4 most suspicious products/prices against independent live sources — all REAL and prices match exactly: MacBook Neo $599.99/$699 (AppleInsider), Echo Time $99.99/$199.99 (9to5Toys/Best Buy), Dyson V9 $270/$600 (CNN Underscored/Best Buy), AirPods Pro 3 $149/$249 (CNN/MacRumors/9to5Mac).
- Viewed all 4 screenshots by eye: real renders, filters/sort/detail/cross-store/phone all work. Vendor sha matches kit starter exactly (4c8da1c8…9240).
- `makefun check --worktree` re-run by coordinator: 4 passed, 1 failed (transcripts_present — no bundle yet, expected), 15 skipped, 5 at submission.
- Determinism re-verified: two fresh `main.ts` runs byte-identical and match out/dossier.json (724,890 bytes after fixes).
- Fixes applied by coordinator: (1) tagline "every cut judged honestly" → "every discount verified" — the word "judged" in the masthead (visible in every screenshot) was a needless finalist-review risk under the no-text-addressed-to-the-judge rule; screenshots re-taken with scripts/screenshots.mjs, dossier rebuilt; (2) deals.js header "32" → "34" deals; (3) DEALS-LOG.md verdict counts "Strong deal 7" → 8 and category list + PC parts 1, Fashion 1 (sums to 34); (4) deleted 0-byte leftover DEALS-LOG.md.tmp. Dev server stopped.
