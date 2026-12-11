(() => {
'use strict';
const form = document.querySelector('.work-controls');
const input = document.querySelector('#project-search');
const select = document.querySelector('#project-type');
const buttons = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('.work-card')];
const allowed = new Set(buttons.map(button => button.dataset.filter));
let category = 'all';
function render() {
  const query = input.value.trim().toLocaleLowerCase();
  let count = 0;
  cards.forEach(card => {
    const matches = (category === 'all' || card.dataset.category === category || card.dataset.access === category) &&
      (!query || (card.dataset.search + ' ' + card.textContent).toLocaleLowerCase().includes(query));
    card.hidden = !matches;
    if (matches) count += 1;
  });
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  select.value = category;
  document.querySelector('#work-count').textContent = count + (count === 1 ? ' project' : ' projects');
  document.querySelector('#work-empty').hidden = count !== 0;
}
function writeURL(method) {
  const url = new URL(location.href);
  category === 'all' ? url.searchParams.delete('type') : url.searchParams.set('type', category);
  input.value.trim() ? url.searchParams.set('q', input.value.trim()) : url.searchParams.delete('q');
  history[method + 'State']({}, '', url);
}
function restore() {
  const params = new URLSearchParams(location.search);
  category = allowed.has(params.get('type')) ? params.get('type') : 'all';
  input.value = params.get('q') || '';
  render();
}
buttons.forEach(button => button.addEventListener('click', () => {
  category = button.dataset.filter;
  render(); writeURL('push');
}));
select.addEventListener('change', () => {category = select.value; render(); writeURL('push');});
input.addEventListener('input', () => {render(); writeURL('replace');});
form.addEventListener('submit', event => event.preventDefault());
document.querySelector('#reset-projects').addEventListener('click', () => {
  category = 'all'; input.value = ''; render(); writeURL('push'); input.focus();
});
addEventListener('popstate', restore);
restore();
})();
