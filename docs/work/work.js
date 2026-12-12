(() => {
'use strict';
const form = document.querySelector('.work-controls');
const input = document.querySelector('#project-search');
const select = document.querySelector('#project-type');
const buttons = [...document.querySelectorAll('.work-filters button')];
const cards = [...document.querySelectorAll('.work-card')];
const allowed = new Set(buttons.map(button => button.value));
let category = 'all';
function render() {
  const terms = input.value.trim().toLowerCase().split(/\s+/);
  let count = 0;
  cards.forEach(card => {
    const text = (card.dataset.search + ' ' + card.textContent).toLowerCase();
    const matches = (category === 'all' || card.dataset.category === category || card.dataset.access === category) &&
      terms.every(term => text.includes(term));
    card.hidden = !matches;
    if (matches) count += 1;
  });
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.value === category)));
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
function restore(initial = false) {
  const params = new URLSearchParams(location.search);
  // The form can be used before this deferred script arrives.
  const type = initial && select.value !== 'all' ? select.value : params.get('type');
  category = allowed.has(type) ? type : 'all';
  if (!initial || !input.value) input.value = params.get('q') || '';
  render();
  if (initial && (input.value || category !== 'all')) writeURL('replace');
}
buttons.forEach(button => {
  button.type = 'button';
  button.addEventListener('click', () => {
    category = button.value;
    render(); writeURL('push');
  });
});
select.addEventListener('change', () => {category = select.value; render(); writeURL('push');});
input.addEventListener('input', () => {render(); writeURL('replace');});
form.addEventListener('submit', event => event.preventDefault());
document.querySelector('#reset-projects').addEventListener('click', () => {
  category = 'all'; input.value = ''; render(); writeURL('push'); input.focus();
});
addEventListener('popstate', () => restore());
restore(true);
})();
