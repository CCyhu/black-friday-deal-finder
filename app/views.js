// HTML for each page, built from the deal data. Every value is escaped before it goes into the page.
// Verdict chips: New low (green), Strong price (amber), Good price (blue), Routine sale (grey).

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, '')}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
const verdictClass = (v) => ({ 'New low': 'v-new', 'Strong price': 'v-strong', 'Good price': 'v-good', 'Routine sale': 'v-routine' })[v] || 'v-routine';

export function card(d) {
  return `<li class="card">
  <a class="card-title" href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
  <p class="card-meta"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></p>
  <p class="card-price"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="card-foot"><span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span><span class="save">Save ${usd(saved(d))}</span></p>
</li>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<li class="empty">No deal matches. Try clearing a filter.</li>';
  return deals.map(card).join('');
}

export function list(deals, filters) {
  const cats = [...new Set(deals.map((d) => d.category))];
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  return `<section class="hero">
  <h1>Friday Finds</h1>
  <p class="lede">Black Friday deals we checked ourselves on Nov 28, 2026. Every price was read from a store page or a deals source that names the store, with the time it was checked. The verdict on each deal says whether it is really a deal.</p>
  <p class="stats"><strong>${deals.length} deals</strong> · ${cats.length} categories · best cut ${Math.max(...deals.map(percentOff))}% off</p>
</section>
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

export function deal(d) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail card">
  <p class="card-meta"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="card-price big"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="verdict-line"><span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span> <span class="save">Save ${usd(saved(d))}</span></p>
  <p class="evidence">${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn btn-primary" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} <span aria-hidden="true">&rarr;</span></a></p>
  <p class="note">Prices change fast on Black Friday. The price above is what the named source showed at the checked time; the store page is the final word.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
