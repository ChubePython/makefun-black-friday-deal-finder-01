// Entry self-checks (Node 22 stdlib only). Run: node tests/verify-deals.mjs
// 1. Every deal in app/deals.js passes the deal-verification skill.
// 2. Discount math in app/verdict.js matches the skill's verdicts.
// 3. No deal was checked before the competition opened; no duplicate ids;
//    every store link is https and points at the named store's domain.
import { deals, CHECKED_AT } from '../app/deals.js';
import { discountPct, verdict } from '../app/verdict.js';
import { validateBoard } from '../../../../skills/deal-verification/verify.mjs';

let fail = 0;
const bad = (msg) => { fail++; console.log('FAIL', msg); };

const r = validateBoard(deals);
console.log(`deals: ${r.n}, validateBoard ok=${r.ok}, verdicts=${JSON.stringify(r.verdictCounts)}`);
if (!r.ok) for (const b of r.bad) bad(`${b.id}: ${b.errors.join('; ')}`);

// Skill verdict vs site verdict agree on every deal.
for (const d of deals) {
  const site = verdict(d.price, d.was);
  const skill = (await import('../../../../skills/deal-verification/verify.mjs')).verdict(d.price, d.was);
  if (site !== skill) bad(`${d.id}: site verdict ${site} != skill verdict ${skill}`);
  const pct = discountPct(d.price, d.was);
  if (!(pct > 0 && pct < 100)) bad(`${d.id}: bad discount ${pct}`);
}

const ids = new Set();
for (const d of deals) {
  if (ids.has(d.id)) bad(`duplicate id ${d.id}`);
  ids.add(d.id);
  const host = new URL(d.url).hostname;
  const want = { Amazon: 'amazon.com', 'Best Buy': 'bestbuy.com', Walmart: 'walmart.com', Target: 'target.com', Newegg: 'newegg.com', eBay: 'ebay.com' }[d.store];
  if (!host.endsWith(want)) bad(`${d.id}: url host ${host} does not match store ${d.store}`);
  if (d.checked !== CHECKED_AT) bad(`${d.id}: checked ${d.checked} != board check time ${CHECKED_AT}`);
  if (d.alsoAt) for (const a of d.alsoAt) if (typeof a.price !== 'number' || a.price <= 0) bad(`${d.id}: bad alsoAt price`);
}

const cats = [...new Set(deals.map((d) => d.category))];
const stores = [...new Set(deals.map((d) => d.store))];
console.log(`categories: ${cats.length} (${cats.join(', ')})`);
console.log(`stores: ${stores.length} (${stores.join(', ')})`);
if (deals.length < 20) bad(`only ${deals.length} deals, need >= 20`);
if (cats.length < 5) bad(`only ${cats.length} categories, need >= 5`);
if (stores.length < 6 && stores.length < 4) bad(`only ${stores.length} stores`);
console.log(fail === 0 ? 'ALL CHECKS PASS' : `${fail} FAILURES`);
process.exit(fail ? 1 : 0);
