'use strict';

const $ = id => document.getElementById(id);
const small = matchMedia('(max-width: 899px)');
const storageKey = 'cue-desk:' + new URL('.', location.href).pathname;
const cueName = cue => cue.department + ' ' + cue.number;
const cueById = id => show.cues.find(cue => cue.id === id);
const positionOf = id => show.cues.findIndex(cue => cue.id === id);
const ordinal = n => String(n).padStart(2, '0');
const editable = ['trigger', 'action', 'note'];
let show, editing, returnTo, called;
let sheetTarget;

function element(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#' + name);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}

function button(title, cls, text, image, onClick) {
  const b = element('button', cls);
  b.title = title;
  b.setAttribute('aria-label', title);
  if (image) b.append(icon(image));
  if (text) b.append(text);
  b.addEventListener('click', onClick);
  return b;
}

function label(cue) {
  const node = element('span', 'cueName', cueName(cue));
  node.dataset.department = cue.department;
  return node;
}

function editButton(cue, live = false) {
  const b = button('Edit or move ' + cueName(cue), live ? 'edit' : 'icon edit',
                   live ? 'Edit or move' : '', 'pencil', () => openEditor(cue, live, b));
  b.dataset.edit = cue.id;
  b.setAttribute('aria-haspopup', 'dialog');
  return b;
}

function renderCall() {
  const i = positionOf(show.nextCueId);
  const current = show.cues[i];
  const box = $('liveCue');
  const preview = $('following');
  box.replaceChildren();
  preview.replaceChildren();
  $('go').disabled = !current;
  $('goTarget').textContent = current ? cueName(current) : '';
  $('modeNext').textContent = current ? 'Next ' + cueName(current) : 'End of sheet';
  $('locateNext').disabled = !current;
  const last = show.history.at(-1);
  const what = last ? last.type + ' ' + cueName(cueById(last.id)) : '';
  $('undo').disabled = !last;
  $('undoWhat').textContent = what;
  $('undo').title = last ? 'Undo ' + what : 'Nothing to undo';
  $('sheetWhat').textContent = what;
  $('sheetUndo').title = $('undo').title;
  $('sheetUndo').disabled = !last;

  if (!current) {
    const status = element('div', 'end');
    status.append(element('h2', '', 'End of cue sheet'),
                  element('p', '', called.size + ' of ' + show.cues.length + ' cues called'),
                  button('Choose next cue', '', 'Choose next cue', 'tableIcon', () => {
                    changeMode('sheet');
                    $('query').focus();
                  }));
    box.append(status);
    return;
  }

  const top = element('div', 'liveTop');
  const next = element('h2', 'eyebrow', 'Next cue');
  next.prepend(icon('play'));
  top.append(next, element('span', 'place', ordinal(i + 1) + ' / ' + ordinal(show.cues.length)),
             editButton(current, true));
  const heading = element('div', 'current');
  const meta = element('div', 'currentMeta');
  meta.append(element('span', 'scene', 'Scene ' + current.scene), element('span', 'id', current.id));
  if (called.has(current.id)) meta.append(element('span', 'already', 'Called'));
  heading.append(label(current), meta);
  const details = element('dl', 'details');
  for (const key of editable) {
    if (!current[key] && key === 'note') continue;
    details.append(element('dt', 'eyebrow', key), element('dd', key, current[key] || '—'));
  }
  box.append(top, heading, details);
  box.scrollTop = 0;
  preview.append(element('h3', 'eyebrow', 'Following'));
  if (i === show.cues.length - 1) preview.append(element('p', 'lastCue', 'End of cue sheet'));
  for (const cue of show.cues.slice(i + 1, i + 3)) {
    const line = element('div', 'preview');
    const detail = element('div', 'previewText');
    detail.append(element('strong', '', cue.trigger), element('span', '', cue.action));
    const key = element('div', 'previewKey');
    key.append(label(cue), element('span', 'phone previewScene', 'Scene ' + cue.scene));
    line.append(key, detail, editButton(cue));
    preview.append(line);
  }
}

function matches(cue, terms) {
  if ($('dept').value && $('dept').value !== cue.department) return false;
  const haystack = [cueName(cue), 'Scene ' + cue.scene, cue.trigger, cue.action, cue.note].join(' ').toLowerCase();
  return terms.every(word => haystack.includes(word) || (word.startsWith('c-') && cue.id.toLowerCase().includes(word)));
}

function renderSheet() {
  const query = $('query').value.trim().toLowerCase();
  const terms = query.split(/\s+/);
  $('clear').hidden = !$('query').value;
  const list = document.createDocumentFragment();
  let found = 0;
  show.cues.forEach((cue, i) => {
    if (!matches(cue, terms)) return;
    found++;
    const active = show.nextCueId === cue.id;
    const row = element('article', 'cueRow rowGrid');
    row.dataset.id = cue.id;
    row.setAttribute('aria-label', [cue.id, cueName(cue), 'Scene ' + cue.scene].join(', '));
    if (active) row.setAttribute('aria-current', 'step');
    const number = element('span', 'order', ordinal(i + 1));
    const identity = element('div', 'identity');
    identity.append(label(cue), element('span', 'id', cue.id));
    const scene = element('span', 'rowScene', cue.scene);
    scene.prepend(element('span', 'compact', 'Scene '));
    const tools = element('div', 'rowTools');
    if (active) {
      const item = element('span', 'nextTag', 'Next');
      item.prepend(icon('play'));
      tools.append(item);
    } else {
      const jump = button('Set ' + cueName(cue) + ' as next', 'setNext', 'Set next', null, () => selectNext(cue.id));
      jump.setAttribute('aria-label','Set next · ' + cueName(cue));
      jump.dataset.choose = cue.id;
      tools.append(jump);
    }
    tools.append(editButton(cue));
    if (called.has(cue.id)) {
      row.classList.add('called');
      const done = element('span', 'done');
      done.title = 'Called';
      done.append(icon('check'), element('span', 'hiddenText', 'Called'));
      number.prepend(done);
    }
    row.append(number, identity, element('strong', 'rowTrigger', cue.trigger || '—'),
               element('span', 'rowAction', cue.action || '—'), scene, tools);
    list.append(row);
  });
  if (!found) {
    const none = element('div', 'empty');
    none.append(element('h3', '', 'No matching cues'), button('Clear filters', '', 'Clear filters', null, clearFilters));
    list.append(none);
  }
  $('rows').replaceChildren(list);
  const filtered = query || $('dept').value;
  $('count').textContent = (filtered ? found + ' of ' : '') + show.cues.length + ' cues · ' + called.size + ' called';
  $('results').textContent = filtered ? found + ' shown' : '';
}

function revealNext() {
  const row = $('rows').querySelector('[aria-current]');
  if (!row) return;
  const list = $('rows');
  const rect = row.getBoundingClientRect();
  const area = list.getBoundingClientRect();
  if (rect.top < area.top || rect.bottom > area.bottom - Math.min(80, area.height / 4)) {
    list.scrollTop += rect.top - area.top - Math.min(100, area.height / 4);
  }
}

function changeMode(mode) {
  document.body.dataset.mode = mode;
  $('modeTitle').textContent = mode === 'call' ? 'Cue sheet' : 'Call desk';
  if (small.matches && mode === 'sheet' && sheetTarget !== show.nextCueId) {
    revealNext();
    sheetTarget = show.nextCueId;
  }
}

function error(message) {
  $('message').textContent = message;
  $('notice').showModal();
}

function save() {
  const status = $('saveStatus');
  try {
    localStorage.setItem(storageKey, JSON.stringify(show));
    status.replaceChildren(icon('saved'), element('span', '', 'Saved locally'));
    status.classList.remove('failed');
    $('retry').hidden = true;
    $('fileStatus').textContent = 'Saved locally';
  } catch {
    status.textContent = 'Not saved';
    status.classList.add('failed');
    $('retry').hidden = false;
    $('fileStatus').textContent = 'Not saved locally. Download JSON to keep your changes.';
  }
}

function refresh() {
  called = new Set(show.calledCueIds);
  renderCall();
  renderSheet();
  save();
}

function call() {
  const id = show.nextCueId;
  if (id === null) return;
  show.history.push({type: 'call', id, wasCalled: called.has(id)});
  if (!called.has(id)) show.calledCueIds.push(id);
  show.nextCueId = show.cues[positionOf(id) + 1]?.id ?? null;
  refresh();
  revealNext();
  if (small.matches) $('caller').scrollTop = 0;
  if (!show.nextCueId) $('undo').focus({preventScroll:true});
}

function selectNext(id) {
  show.history.push({type: 'jump', id, previous: show.nextCueId});
  show.nextCueId = id;
  refresh();
  changeMode('call');
  $('caller').scrollTop = 0;
  revealNext();
  $('go').focus({preventScroll:true});
}

function move(id, index) {
  const [cue] = show.cues.splice(positionOf(id), 1);
  show.cues.splice(index, 0, cue);
}

function undo() {
  const event = show.history.pop();
  if (!event) return;
  if (event.type === 'call') {
    if (!event.wasCalled) show.calledCueIds = show.calledCueIds.filter(id => id !== event.id);
    show.nextCueId = event.id;
  } else if (event.type === 'jump') {
    show.nextCueId = event.previous;
  } else {
    Object.assign(cueById(event.id), event.before);
    move(event.id, event.index);
  }
  refresh();
  if (event.type === 'call' || event.type === 'jump') revealNext();
  if (small.matches) $('caller').scrollTop = 0;
}

function openEditor(cue, live, source) {
  editing = cue.id;
  returnTo = live ? 'liveCue' : source.closest('#following') ? 'following' : 'rows';
  $('editHeading').replaceChildren('Edit ', label(cue));
  $('identity').textContent = 'Scene ' + cue.scene + ' · ' + cue.id;
  for (const key of editable) $(key).value = cue[key];
  const original = positionOf(cue.id);
  $('position').replaceChildren(...show.cues.map((other, i) => {
    const relation = i === original ? 'Current position' : (i < original ? 'Before ' : 'After ') + cueName(other);
    return new Option(ordinal(i + 1) + '  ·  ' + relation, String(i), false, i === original);
  }));
  $('editor').showModal();
  $('editor').querySelector('.fields').scrollTop = 0;
  if (!small.matches) $('trigger').focus();
}

$('editForm').addEventListener('submit', event => {
  event.preventDefault();
  const cue = cueById(editing);
  const before = {};
  for (const key of editable) {
    if (cue[key].replace(/\r\n?/g, '\n') !== $(key).value) {
      before[key] = cue[key];
      cue[key] = $(key).value;
    }
  }
  const index = positionOf(editing);
  const target = Number($('position').value);
  $('editor').close();
  if (!Object.keys(before).length && target === index) return;
  if (index !== target) move(editing, target);
  show.history.push({type: target === index ? 'edit' : 'move', id: editing, before, index});
  refresh();
  const btn = [...$(returnTo).querySelectorAll('[data-edit]')].find(node => node.dataset.edit === editing);
  if (btn) {
    btn.focus({preventScroll:true});
    (btn.closest('.cueRow, .preview') || btn).scrollIntoView({block:'nearest'});
  } else if (returnTo === 'rows') $('query').focus();
  else {
    $('caller').scrollTop = 0;
    $('go').focus({preventScroll:true});
  }
});

function clearFilters() {
  $('query').value = '';
  $('dept').value = '';
  filter();
}

function filter() {
  renderSheet();
  $('rows').scrollTop = 0;
}

function loadShow(data) {
  if (!data?.show?.title || !Array.isArray(data.cues) || !data.cues.length) throw Error();
  const ids = new Set(data.cues.map(c => c.id));
  const validPosition = id => id === null || ids.has(id);
  if (ids.size !== data.cues.length || !validPosition(data.nextCueId)
      || !data.cues.every(c => ['id','scene','department','number',...editable].every(k => typeof c[k] === 'string'))
      || !Array.isArray(data.calledCueIds) || !data.calledCueIds.every(id => ids.has(id))
      || !Array.isArray(data.history) || !data.history.every(e =>
        ids.has(e.id) && (e.type === 'call' || (e.type === 'jump' && validPosition(e.previous))
        || (['edit','move'].includes(e.type) && Number.isInteger(e.index)
          && e.index >= 0 && e.index < data.cues.length && e.before
          && Object.entries(e.before).every(([k,v]) => editable.includes(k) && typeof v === 'string'))))) throw Error();

  show = data;
  document.title = show.show.title + ' · Cue desk';
  $('title').textContent = show.show.title;
  $('revision').textContent = show.show.revision;
  $('query').value = '';
  const filter = $('dept');
  filter.length = 1;
  for (const d of new Set(show.cues.map(c => c.department))) filter.add(new Option(d, d));
  filter.value = '';
  sheetTarget = undefined;
  changeMode('call');
  $('caller').scrollTop = 0;
  refresh();
  revealNext();
}

function download(type) {
  const isCSV = type === 'csv';
  let text;
  if (isCSV) {
    const fields = ['id','scene','department','number',...editable];
    const quoted = value => '"' + value.replace(/"/g, '""') + '"';
    text = '\ufeff' + fields.join(',') + '\r\n' + show.cues.map(cue =>
      fields.map(field => quoted(cue[field])).join(',')
    ).join('\r\n') + '\r\n';
  } else {
    text = JSON.stringify(show, null, 2);
  }
  const url = URL.createObjectURL(new Blob([text], {type: isCSV ? 'text/csv;charset=utf-8' : 'application/json'}));
  const anchor = element('a');
  anchor.href = url;
  anchor.download = show.show.title + (isCSV ? ' - Cue sheet.csv' : ' - Show.json');
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$('picker').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    loadShow(JSON.parse((await file.text()).replace(/^\ufeff/, '')));
    $('go').focus({preventScroll:true});
  } catch {
    error('Could not open this show. Choose a cue desk JSON file with its cues and history.');
  }
  event.target.value = '';
});

document.querySelectorAll('button[data-file]').forEach(btn => btn.addEventListener('click', () => {
  $('filesDialog').close();
  const type = btn.dataset.file;
  if (type === 'open') $('picker').click();
  else download(type);
}));
document.querySelectorAll('[data-close]').forEach(btn =>
  btn.addEventListener('click', () => btn.closest('dialog').close()));

$('retry').onclick = save;
$('filesButton').onclick = () => $('filesDialog').showModal();
$('switch').onclick = () => changeMode(document.body.dataset.mode === 'call' ? 'sheet' : 'call');
$('go').onclick = call;
$('undo').onclick = $('sheetUndo').onclick = undo;
$('query').oninput = filter;
$('dept').onchange = filter;
$('clear').onclick = () => {
  $('query').value = '';
  filter();
  $('query').focus();
};
$('locateNext').onclick = () => {
  if (!$('rows').querySelector('[aria-current]')) clearFilters();
  revealNext();
  $('rows').querySelector('[aria-current] button')?.focus({preventScroll:true});
};
document.addEventListener('keydown', event => {
  if (!show || event.isComposing || event.metaKey || event.ctrlKey || event.altKey
      || document.querySelector('dialog[open]')) return;
  if (event.target === $('query') && event.key === 'Escape') {
    event.preventDefault();
    $('clear').click();
    if (!small.matches) $('go').focus({preventScroll:true});
    return;
  }
  if (event.target.closest('input,textarea,select,[contenteditable]')) return;
  if (event.key === '/') {
    event.preventDefault();
    if (small.matches) changeMode('sheet');
    $('query').focus();
    $('query').select();
    return;
  }
  if (small.matches && document.body.dataset.mode !== 'call') return;
  if (event.key.toLowerCase() === 'g') {
    event.preventDefault();
    if (!event.repeat) {
      call();
      if (show.nextCueId) $('go').focus({preventScroll:true});
    }
  }
});

function departmentLabel() {
  $('dept').options[0].text = small.matches ? 'All depts' : 'All departments';
}
small.addEventListener('change', departmentLabel);
departmentLabel();

async function start() {
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  try {
    if (saved) loadShow(JSON.parse(saved));
    else loadShow(await (await fetch('./show.json')).json());
  } catch {
    error('The saved show could not be loaded. Open a show JSON file to continue.');
  }
}
start();
