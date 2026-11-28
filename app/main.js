// Friday Finds: the list, with search and filters that work, and a page for each deal.
//   #/            the list, with search / category / store / discount / sort
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot script knows when
// to capture.

import { deals } from './data.js';
import { deal, list, missing, rows } from './views.js';

const app = document.getElementById('app');
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;

const filters = { q: '', cat: '', store: '', disc: 0, sort: 'off' };

function applyFilters() {
  const q = filters.q.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
      (filters.cat === '' || d.category === filters.cat) &&
      (filters.store === '' || d.store === filters.store) &&
      percentOff(d) >= filters.disc,
  );
  if (filters.sort === 'off') shown = [...shown].sort((a, b) => percentOff(b) - percentOff(a));
  if (filters.sort === 'save') shown = [...shown].sort((a, b) => saved(b) - saved(a));
  if (filters.sort === 'price') shown = [...shown].sort((a, b) => a.price - b.price);
  return shown;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Friday Finds`;
    app.innerHTML = found ? deal(found, deals) : missing();
  } else {
    document.title = 'Friday Finds — Black Friday deals, checked';
    app.innerHTML = list(deals, filters);
    const shown = applyFilters();
    const listEl = app.querySelector('#deals');
    const countEl = app.querySelector('#count');
    const paint = () => {
      const items = applyFilters();
      listEl.innerHTML = rows(items);
      countEl.textContent = `Showing ${items.length} of ${deals.length} deals`;
    };
    paint();
    app.querySelectorAll('.store-summary a[data-store]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        filters.store = a.dataset.store;
        render();
        app.querySelector('.filters').scrollIntoView();
      });
    });
    app.querySelector('#q').addEventListener('input', (e) => {
      filters.q = e.target.value;
      paint();
    });
    app.querySelector('#cat').addEventListener('change', (e) => {
      filters.cat = e.target.value;
      paint();
    });
    app.querySelector('#store').addEventListener('change', (e) => {
      filters.store = e.target.value;
      paint();
    });
    app.querySelector('#disc').addEventListener('change', (e) => {
      filters.disc = Number(e.target.value);
      paint();
    });
    app.querySelector('#sort').addEventListener('change', (e) => {
      filters.sort = e.target.value;
      paint();
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
