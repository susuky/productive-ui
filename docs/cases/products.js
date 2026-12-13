import { cases } from './product-data.js?v=456';

const byId = (id) => document.getElementById(id);
const productSelect = byId('product-select');
const viewSelect = byId('view-select');
const modeButtons = [...document.querySelectorAll('[data-mode]')].filter((el) => el.tagName === 'BUTTON');
const modes = ['before', 'compare', 'after'];
let state;

function fromURL() {
  const params = new URLSearchParams(location.search);
  const product = cases.find((item) => item.id === params.get('case')) || cases[0];
  const size = matchMedia('(max-width:700px)').matches ? 'phone' : 'desktop';
  const preferred = product.currentPublication?.defaultViews?.[size] || product.defaultViews?.[size] || size;
  const view = product.views.find((item) => item.id === params.get('view')) || product.views.find((item) => item.id === preferred) || product.views[0];
  return { product, view, mode: modes.includes(params.get('mode')) ? params.get('mode') : 'after' };
}

function textList(id, values) {
  byId(id).replaceChildren(...values.map((value) => {
    const item = document.createElement('li');
    item.textContent = value;
    return item;
  }));
}

function render({ updateURL = false, announce = false } = {}) {
  const { product: storedProduct, view, mode } = state;
  const publication = [storedProduct.currentPublication, ...(storedProduct.publicationHistory || [])]
    .find((entry) => entry?.viewIds.includes(view.id));
  const product = publication ? { ...storedProduct, ...publication } : storedProduct;
  productSelect.value = product.id;
  const currentIds = new Set(storedProduct.currentPublication?.viewIds || []);
  if (currentIds.size) {
    const currentGroup = document.createElement('optgroup');
    currentGroup.label = 'Current comparisons';
    const earlierGroup = document.createElement('optgroup');
    earlierGroup.label = 'Earlier comparisons';
    for (const item of product.views) {
      (currentIds.has(item.id) ? currentGroup : earlierGroup).append(new Option(item.label, item.id));
    }
    viewSelect.replaceChildren(currentGroup, ...(earlierGroup.children.length ? [earlierGroup] : []));
  } else {
    viewSelect.replaceChildren(...product.views.map((item) => new Option(item.label, item.id)));
  }
  viewSelect.value = view.id;
  modeButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  byId('product-title').textContent = product.title;
  byId('product-task').textContent = product.task;
  byId('report-link').href = product.report.startsWith('https://') ? product.report : 'https://github.com/susuky/productive-ui/blob/main/docs/cases/' + product.report;
  const shots = byId('product-shots');
  shots.dataset.mode = mode;
  shots.dataset.format = view.width < 600 ? 'phone' : 'desktop';
  for (const phase of ['before', 'after']) {
    const url = view[phase] || 'products/' + product.id + '/' + phase + '-' + view.id + '.png';
    const picture = byId(phase + '-image');
    picture.src = url;
    const dimensions = view[phase + 'Dimensions'] || view;
    picture.width = dimensions.width;
    picture.height = dimensions.height;
    picture.closest('figure').querySelector('.shot-size').textContent = dimensions.width + ' × ' + dimensions.height;
    picture.alt = (phase === 'before' ? 'Before' : 'After') + ': ' + product.title + ' — ' + view.description;
    byId(phase + '-link').href = url;
    byId(phase + '-link').tabIndex = mode==='compare' ? -1 : 0;
  }
  byId('reveal-control').hidden=mode!=='compare';
  byId('full-size-link').href=byId((mode==='before'?'before':'after')+'-link').href;
  byId('reveal-position').value=50;
  byId('reveal-position').setAttribute('aria-valuetext','50 percent before, 50 percent after');
  shots.style.setProperty('--reveal','50%');
  byId('capture-note').textContent = view.note || product.capture;
  textList('changes', product.changes);
  textList('checks', product.checks);
  byId('preserved').textContent = product.kept;
  byId('iteration').textContent = product.iteration;
  byId('method').textContent = product.method;
  const revisions = byId('revisions');
  revisions.replaceChildren();
  for (const [label, revision] of [[view.beforeRevision ? 'Before revision' : 'Original project baseline', view.beforeRevision || product.beforeCommit], [view.afterRevision ? 'After revision' : 'Iteration record', view.afterRevision || product.afterCommit]]) {
    const term = document.createElement('dt');
    term.textContent = label;
    const value = document.createElement('dd');
    value.textContent = revision;
    revisions.append(term, value);
  }
  byId('review-verdict').textContent = product.review;
  byId('evidence-links').replaceChildren(...product.evidence.map(({ label, href }) => {
    const link = document.createElement('a');
    link.textContent = label;
    link.href = href;
    return link;
  }));
  document.title = product.title + ' before and after — Productive UI';
  if (updateURL) {
    const url = new URL(location.href);
    url.searchParams.set('case', product.id);
    url.searchParams.set('view', view.id);
    url.searchParams.set('mode', mode);
    history.replaceState(null, '', url);
  }
  if (announce) byId('comparison-status').textContent = product.title + ', ' + view.label + ', ' + mode + '.';
}

productSelect.replaceChildren(...cases.map((product) => new Option(product.title, product.id)));
productSelect.addEventListener('change', () => {
  const product = cases.find((item) => item.id === productSelect.value);
  const size = matchMedia('(max-width:700px)').matches ? 'phone' : 'desktop';
  const preferred = product.currentPublication?.defaultViews?.[size] || product.defaultViews?.[size] || size;
  const view = product.views.find((item) => item.id === state.view.id) || product.views.find((item) => item.id === preferred) || product.views[0];
  state = { ...state, product, view };
  render({ updateURL: true, announce: true });
});
viewSelect.addEventListener('change', () => {
  state.view = state.product.views.find((item) => item.id === viewSelect.value);
  render({ updateURL: true, announce: true });
});
modeButtons.forEach((button) => button.addEventListener('click', () => {
  state.mode = button.dataset.mode;
  render({ updateURL: true, announce: true });
}));
addEventListener('popstate', () => { state = fromURL(); render({ announce: true }); });
byId('reveal-position').addEventListener('input',event=>{
  const position=Number(event.target.value);
  byId('product-shots').style.setProperty('--reveal',position+'%');
  event.target.setAttribute('aria-valuetext',position+' percent before, '+(100-position)+' percent after');
});
state = fromURL();
render();
