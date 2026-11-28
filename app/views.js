// HTML for each page, built from the deal data. Every value is escaped before it goes into the page.
// Verdict chips: New low (green), Strong price (amber), Good price (blue), Routine sale (grey).
// Category icons are inline SVGs in currentColor (better-ui: one SVG, recolored per state).

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, '')}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
const verdictClass = (v) => ({ 'New low': 'v-new', 'Strong price': 'v-strong', 'Good price': 'v-good', 'Routine sale': 'v-routine' })[v] || 'v-routine';

const icons = {
  Tech: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
  'Home & Kitchen': '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/></svg>',
  'Toys & Games': '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7.5 11v3.5M5.8 12.7h3.4"/><circle cx="16" cy="11.8" r="0.6" fill="currentColor"/><circle cx="18.4" cy="14" r="0.6" fill="currentColor"/></svg>',
  'Fashion & Beauty': '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12.5v-8a1 1 0 0 1 1-1h8l8.5 8.5a2.1 2.1 0 0 1 0 3l-6.5 6.5a2.1 2.1 0 0 1-3 0L3.5 12.5z"/><circle cx="8" cy="8" r="1.4"/></svg>',
};
const catIcon = (c) => icons[c] || '';

export function card(d) {
  return `<li class="card">
  <a class="card-title" href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
  <p class="card-meta"><span class="store">${escape(d.store)}</span><span class="cat">${catIcon(d.category)}${escape(d.category)}</span></p>
  <p class="card-price"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="card-foot"><span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span><span class="save-badge">Save ${usd(saved(d))}</span></p>
</li>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<li class="empty">No deal matches. Try clearing a filter.</li>';
  return deals.map(card).join('');
}

function topTen(deals) {
  const top = [...deals].sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a)).slice(0, 10);
  return `<section class="top10" aria-label="Top 10 biggest discounts">
  <h2>Top 10 biggest discounts</h2>
  <ol class="top10-row">${top
    .map(
      (d, i) => `<li class="top10-tile"><a href="#/deal/${encodeURIComponent(d.id)}">
  <span class="top10-rank">${i + 1}</span>
  <span class="top10-title">${escape(d.title)}</span>
  <span class="top10-price">${usd(d.price)} <s>${usd(d.was)}</s></span>
  <span class="top10-off">${percentOff(d)}% off</span>
</a></li>`,
    )
    .join('')}</ol>
</section>`;
}

function storeSummary(deals) {
  const byStore = {};
  for (const d of deals) {
    const s = (byStore[d.store] = byStore[d.store] || { count: 0, best: 0 });
    s.count += 1;
    s.best = Math.max(s.best, percentOff(d));
  }
  const stores = Object.entries(byStore).sort((a, b) => b[1].count - a[1].count);
  return `<section class="store-summary" aria-label="Deals by store">
  <h2>By store</h2>
  <ul>${stores
    .map(
      ([store, s]) =>
        `<li><a href="#/" data-store="${escape(store)}"><strong>${escape(store)}</strong><span>${s.count} deal${s.count === 1 ? '' : 's'} · best ${s.best}% off</span></a></li>`,
    )
    .join('')}</ul>
</section>`;
}

export function list(deals, filters) {
  const cats = [...new Set(deals.map((d) => d.category))];
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  return `<section class="hero">
  <h1>Friday Finds</h1>
  <p class="lede">Black Friday deals we checked ourselves on Nov 28, 2026. Every price was read from a store page or a deals source that names the store, with the time it was checked. The verdict on each deal says whether it is really a deal.</p>
  <p class="stats"><strong>${deals.length} deals</strong> · ${cats.length} categories · ${stores.length} stores · best cut ${Math.max(...deals.map(percentOff))}% off</p>
</section>
${topTen(deals)}
${storeSummary(deals)}
<section class="filters" aria-label="Filters">
  <label class="search">Search <input id="q" type="search" placeholder="AirPods, LEGO, Dyson&hellip;" value="${escape(filters.q)}"></label>
  <label>Category
    <select id="cat"><option value="">All categories</option>${cats.map((c) => `<option${c === filters.cat ? ' selected' : ''}>${escape(c)}</option>`).join('')}</select>
  </label>
  <label>Store
    <select id="store"><option value="">All stores</option>${stores.map((s) => `<option${s === filters.store ? ' selected' : ''}>${escape(s)}</option>`).join('')}</select>
  </label>
  <label>Discount
    <select id="disc">
      <option value="0"${filters.disc === 0 ? ' selected' : ''}>Any discount</option>
      <option value="25"${filters.disc === 25 ? ' selected' : ''}>25% off or more</option>
      <option value="40"${filters.disc === 40 ? ' selected' : ''}>40% off or more</option>
      <option value="50"${filters.disc === 50 ? ' selected' : ''}>50% off or more</option>
    </select>
  </label>
  <label>Sort
    <select id="sort">
      <option value="off"${filters.sort === 'off' ? ' selected' : ''}>Biggest discount</option>
      <option value="save"${filters.sort === 'save' ? ' selected' : ''}>Most dollars saved</option>
      <option value="price"${filters.sort === 'price' ? ' selected' : ''}>Lowest price</option>
    </select>
  </label>
</section>
<p class="count" id="count"></p>
<ul class="deals" id="deals">${rows(deals)}</ul>`;
}

export function deal(d, all) {
  const others = (all || [])
    .filter((x) => x.store === d.store && x.id !== d.id)
    .sort((a, b) => percentOff(b) - percentOff(a))
    .slice(0, 3);
  const related =
    others.length === 0
      ? ''
      : `<section class="related" aria-label="More deals from this store">
  <h2>More from ${escape(d.store)}</h2>
  <ul>${others
    .map(
      (x) => `<li><a href="#/deal/${encodeURIComponent(x.id)}">${escape(x.title)}</a><span>${usd(x.price)} <s>${usd(x.was)}</s> · ${percentOff(x)}% off</span></li>`,
    )
    .join('')}</ul>
</section>`;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail card">
  <p class="card-meta"><span class="store">${escape(d.store)}</span><span class="cat">${catIcon(d.category)}${escape(d.category)}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="card-price big"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="verdict-line"><span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span> <span class="save-badge">Save ${usd(saved(d))}</span></p>
  <p class="evidence">${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn btn-primary" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} <span aria-hidden="true">&rarr;</span></a></p>
  <p class="note">Prices change fast on Black Friday. The price above is what the named source showed at the checked time; the store page is the final word.</p>
</article>
${related}`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
