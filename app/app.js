// DealSleuth board: search, filters, sorting, detail view, hash routing.
// Hash routes: #/ (board), #/deal/<id> (detail). Board state is also kept in
// the hash query so a filtered view is a shareable link, e.g.
// #/?category=TVs&min=40&sort=discount
import { deals, CHECKED_AT } from './deals.js';
import { discountPct, verdict, BADGE_CLASS, money } from './verdict.js';

const $ = (id) => document.getElementById(id);
const boardEl = $('board');
const detailEl = $('detail');
const countEl = $('count');

const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
const STORES = [...new Set(deals.map((d) => d.store))].sort();

for (const c of CATEGORIES) {
  const o = document.createElement('option');
  o.value = c; o.textContent = c;
  $('category').append(o);
}
for (const s of STORES) {
  const o = document.createElement('option');
  o.value = s; o.textContent = s;
  $('store').append(o);
}

// Masthead stats.
const best = deals.reduce((a, d) => Math.max(a, discountPct(d.price, d.was)), 0);
$('mast-stats').innerHTML =
  `<div class="stat"><span class="num">${deals.length}</span><span class="lbl">deals checked</span></div>` +
  `<div class="stat"><span class="num">${STORES.length}</span><span class="lbl">stores</span></div>` +
  `<div class="stat"><span class="num">${best}%</span><span class="lbl">biggest cut</span></div>` +
  `<div class="stat"><span class="num">${deals.filter((d) => discountPct(d.price, d.was) >= 40).length}</span><span class="lbl">40%+ off</span></div>`;

function readState() {
  const hash = location.hash.slice(1); // "/?category=TVs&..." or "/deal/<id>"
  const [path, query] = hash.split('?');
  const params = new URLSearchParams(query ?? '');
  return {
    deal: path.startsWith('/deal/') ? path.slice(6) : null,
    q: params.get('q') ?? '',
    category: params.get('category') ?? '',
    store: params.get('store') ?? '',
    min: Number(params.get('min') ?? 0),
    sort: params.get('sort') ?? 'discount',
  };
}

function writeState(s) {
  const params = new URLSearchParams();
  if (s.q) params.set('q', s.q);
  if (s.category) params.set('category', s.category);
  if (s.store) params.set('store', s.store);
  if (s.min) params.set('min', String(s.min));
  if (s.sort !== 'discount') params.set('sort', s.sort);
  const qs = params.toString();
  location.hash = '#/' + (qs ? '?' + qs : '');
}

function applyFilters(list, s) {
  let out = list;
  if (s.q) {
    const q = s.q.toLowerCase();
    out = out.filter((d) => `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q));
  }
  if (s.category) out = out.filter((d) => d.category === s.category);
  if (s.store) out = out.filter((d) => d.store === s.store);
  if (s.min) out = out.filter((d) => discountPct(d.price, d.was) >= s.min);
  const sorted = [...out];
  if (s.sort === 'discount') sorted.sort((a, b) => discountPct(b.price, b.was) - discountPct(a.price, a.was));
  else if (s.sort === 'saving') sorted.sort((a, b) => (b.was - b.price) - (a.was - a.price));
  else if (s.sort === 'price') sorted.sort((a, b) => a.price - b.price);
  else if (s.sort === 'name') sorted.sort((a, b) => a.title.localeCompare(b.title));
  return sorted;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function cardHtml(d) {
  const v = verdict(d.price, d.was);
  const pct = discountPct(d.price, d.was);
  return `<article class="card">
    <div class="meta"><span class="store">${esc(d.store)}</span><span>${esc(d.category)}</span>
    <span class="badge ${BADGE_CLASS[v]}">${esc(v)}</span></div>
    <h3><a href="#/deal/${esc(d.id)}">${esc(d.title)}</a></h3>
    <div class="prices"><span class="sale">${money(d.price)}</span>
    <span class="was">${money(d.was)}</span>
    <span class="save">${pct}% off · save ${money(Math.round((d.was - d.price) * 100) / 100)}</span></div>
    <p class="note">${esc(d.note)}</p>
    <p class="checked">Checked ${esc(d.checked.slice(0, 16).replace('T', ' ') + ' UTC')} · ${esc(d.source)}</p>
    <div class="actions">
      <a class="btn btn-store" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
      <a class="btn btn-ghost" href="#/deal/${esc(d.id)}">Details</a>
    </div>
  </article>`;
}

function renderBoard(s) {
  detailEl.hidden = true;
  detailEl.innerHTML = '';
  boardEl.hidden = false;
  const list = applyFilters(deals, s);
  countEl.textContent = list.length === deals.length
    ? `${deals.length} deals, best first. Checked ${CHECKED_AT.slice(0, 16).replace('T', ' ') + ' UTC'}.`
    : `${list.length} of ${deals.length} deals match.`;
  boardEl.innerHTML = list.length
    ? list.map(cardHtml).join('')
    : `<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>`;
}

function renderDetail(id) {
  const d = deals.find((x) => x.id === id);
  boardEl.hidden = true;
  detailEl.hidden = false;
  if (!d) {
    detailEl.innerHTML = `<a class="back" href="#/">← Back to all deals</a><p class="empty">No deal with that id.</p>`;
    return;
  }
  const v = verdict(d.price, d.was);
  const pct = discountPct(d.price, d.was);
  const rows = [{ store: d.store, price: d.price, here: true }, ...(d.alsoAt ?? [])]
    .sort((a, b) => a.price - b.price);
  const compare = rows.length > 1 ? `<div class="compare"><h3>Same product, other stores</h3>
    <table><tr><th>Store</th><th>Price</th><th></th></tr>
    ${rows.map((r) => `<tr><td>${esc(r.store)}</td><td>${money(r.price)}</td><td class="${r.price === rows[0].price ? 'best' : ''}">${r.price === rows[0].price ? 'Lowest' : ''}</td></tr>`).join('')}
    </table><p class="fine">Prices as checked ${esc(CHECKED_AT.slice(0, 16).replace('T', ' ') + ' UTC')}; other stores may have moved since.</p></div>` : '';
  detailEl.innerHTML = `<a class="back" href="#/">← Back to all deals</a>
  <div class="detail-card">
    <div class="meta"><span class="store">${esc(d.store)}</span><span>${esc(d.category)}</span>
    <span class="badge ${BADGE_CLASS[v]}">${esc(v)}</span></div>
    <h2>${esc(d.title)}</h2>
    <div class="prices"><span class="sale">${money(d.price)}</span>
    <span class="was">${money(d.was)}</span>
    <span class="save">${pct}% off · save ${money(Math.round((d.was - d.price) * 100) / 100)}</span></div>
    <p class="note">${esc(d.note)}</p>
    <p class="checked">Checked ${esc(d.checked)} (UTC) · Source: ${esc(d.source)}</p>
    <div class="actions"><a class="btn btn-store" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a></div>
    ${compare}
    <p class="source-line">Verdict rule: ${pct}% off — ${esc(v)}. A "new low" is only claimed when the source says so; the badge is arithmetic on the two prices above.</p>
  </div>`;
}

function render() {
  const s = readState();
  $('q').value = s.q;
  $('category').value = s.category;
  $('store').value = s.store;
  $('minDiscount').value = String(s.min);
  $('sort').value = s.sort;
  if (s.deal) renderDetail(s.deal);
  else renderBoard(s);
}

let debounce;
$('q').addEventListener('input', () => {
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    const s = readState();
    s.q = $('q').value.trim();
    writeState(s);
  }, 200);
});
for (const [id, key] of [['category', 'category'], ['store', 'store'], ['minDiscount', 'min'], ['sort', 'sort']]) {
  $(id).addEventListener('change', () => {
    const s = readState();
    s[key] = key === 'min' ? Number($(id).value) : $(id).value;
    writeState(s);
  });
}
$('reset').addEventListener('click', () => { location.hash = '#/'; });

window.addEventListener('hashchange', render);
render();
