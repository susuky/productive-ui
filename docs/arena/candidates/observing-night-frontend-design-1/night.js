const $ = id => document.getElementById(id);
const storageKey = 'observing-night:' + new URL('.', location.href).pathname;
const narrow = matchMedia('(max-width: 850px)');
const labels = { planned: 'Planned', observed: 'Observed', skipped: 'Skipped' };
let night;
let selected;
let incoming;

function icon(name) {
  return '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
}

function normalized(value) {
  return value.toLowerCase().replace(/[\s'’ʼ-]/g, '');
}

function showError(message = '') {
  $('error').textContent = message;
  $('error').hidden = !message;
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(night));
    $('saveStatus').textContent = 'Saved locally';
    showError();
  } catch {
    $('saveStatus').textContent = 'Not saved';
    showError('Browser storage is full or unavailable. Download JSON to keep your changes.');
  }
}

function validate(data) {
  const hasStrings = (obj, keys) => keys.every(k => typeof obj?.[k] === 'string' && obj[k].trim());
  if (!hasStrings(data, ['sessionId', 'club', 'site', 'night']) ||
      typeof data.synthetic !== 'boolean' || !Array.isArray(data.targets) ||
      !data.targets.length) throw Error('Choose a night JSON file with session details and targets.');
  const seen = new Set();
  data.targets.forEach((target, i) => {
    if (!hasStrings(target, ['id','name','constellation','type','status']) ||
        !Object.hasOwn(labels, target.status) || typeof target.note !== 'string' ||
        !Number.isFinite(target.minutes) || target.minutes < 0)
      throw Error('Check the details, status and note for target ' + (i+1) + '.');
    const id = normalized(target.id);
    if (seen.has(id)) throw Error('Duplicate catalog ID ' + target.id + '. Use a different ID for each target.');
    seen.add(id);
  });
  return data;
}

function nextTarget() {
  return night.targets.find(t => t.status === 'planned');
}

function statusBadge(target) {
  return icon(target.status) + labels[target.status];
}

function showNext() {
  const next = nextTarget();
  for (const slot of [$('nextSlot'), $('smallNext')]) {
    if (!next) {
      slot.innerHTML = '<div class="next complete">' + icon('observed') + 'Queue complete</div>';
      continue;
    }
    slot.innerHTML = '<button class="next">' + icon('star') +
        '<span>Up next</span><b></b><strong></strong>' + icon('right') + '</button>';
    slot.querySelector('b').textContent = next.id;
    slot.querySelector('strong').textContent = next.name;
    slot.firstChild.onclick = event => inspect(next, event.detail === 0);
  }
}

function matchesSearch(target, query) {
  return normalized(target.name).includes(query) || normalized(target.id + target.name).includes(query);
}

function renderQueue(restore) {
  const list = $('targets');
  const query = normalized($('query').value);
  const targets = night.targets;
  const next = nextTarget();
  let matches = 0;
  let keepFocus;
  list.replaceChildren();
  targets.forEach((target, index) => {
    if (!matchesSearch(target, query)) return;
    matches++;
    const row = document.createElement('li');
    row.value = index + 1;
    row.className = target.status;
    if (selected === target) row.classList.add('current');
    if (target === next) row.classList.add('upcoming');
    const open = document.createElement('button');
    open.className = 'target';
    open.innerHTML = '<span class="number"></span><span class="identity"><strong></strong><b></b></span>' +
      '<span class="minutes"></span><span class="status">' + statusBadge(target) + '</span>';
    open.querySelector('.number').textContent = index + 1;
    open.querySelector('strong').textContent = target.name;
    open.querySelector('b').textContent = target.id;
    open.querySelector('.minutes').textContent = target.minutes + ' min';
    open.setAttribute('aria-current', selected === target && !narrow.matches ? 'true' : 'false');
    open.onclick = event => inspect(target, event.detail === 0);
    row.append(open);
    if (restore?.target === target && restore.control === 'open') keepFocus = open;
    for (const direction of [-1, 1]) {
      const control = document.createElement('button');
      control.className = 'move';
      const title = 'Move ' + target.id + (direction < 0 ? ' earlier' : ' later');
      control.title = title;
      control.setAttribute('aria-label', title);
      control.innerHTML = icon(direction < 0 ? 'up' : 'down');
      const destination = index + direction;
      const disabled = !targets[destination];
      control.setAttribute('aria-disabled', String(disabled));
      if (!disabled) control.onclick = () => move(target, destination, direction);
      if (restore?.target === target && restore.control === direction) keepFocus = control;
      row.append(control);
    }
    list.append(row);
  });
  $('empty').hidden = matches > 0;
  const count = status => targets.filter(t => t.status === status).length;
  $('totals').textContent = query
    ? matches + ' of ' + targets.length + ' targets'
    : [count('planned') + ' planned', count('observed') + ' observed', count('skipped') + ' skipped'].join('    /    ');
  keepFocus?.focus({ preventScroll: true });
  if (keepFocus) keepFocus.scrollIntoView({ block: 'nearest' });
}

function renderDetails() {
  const t = selected;
  $('catalog').textContent = t.id;
  $('outcome').className = 'status ' + t.status;
  $('outcome').innerHTML = statusBadge(t);
  $('targetName').textContent = t.name;
  $('type').textContent = t.type;
  $('constellation').textContent = t.constellation;
  $('duration').textContent = t.minutes + ' min estimate';
  $('position').textContent = 'Target ' + (night.targets.indexOf(t)+1) + ' of ' + night.targets.length;
  $('note').value = t.note;
  $('note').setAttribute('aria-label', 'Notes for ' + t.id);
  $('promote').hidden = t.status !== 'planned' || t === nextTarget();
  for (const button of document.querySelectorAll('[data-result]')) {
    button.hidden = button.dataset.result === t.status;
    if (button.dataset.result === 'planned') button.title = 'Undo ' + (t.status === 'observed' ? 'observation' : 'skip');
  }
}

function refresh(restore) {
  renderQueue(restore);
  showNext();
  renderDetails();
}

function announce(change) {
  const next = nextTarget();
  $('announcement').textContent = change + '. ' + (next ? 'Up next ' + next.id + ' ' + next.name : 'Queue complete');
}

function move(t, index, control) {
  const targets = night.targets;
  targets.splice(targets.indexOf(t), 1);
  targets.splice(index, 0, t);
  save();
  refresh(control && { target: t, control });
  announce(t.id + ' moved to position ' + (index+1));
  if (!control) document.querySelector('[data-result="observed"]').focus();
}

function inspect(target, keyboard) {
  selected = target;
  renderDetails();
  renderQueue(narrow.matches ? null : { target, control: 'open' });
  if (narrow.matches) {
    if (!$('sheet').open) $('sheet').showModal();
    $('sheet').scrollTop = 0;
    $('closeSheet').focus({preventScroll: true});
  } else if (keyboard) {
    $('targetName').focus();
  }
}

function layout() {
  if (!narrow.matches && $('sheet').open) $('sheet').close();
  $(narrow.matches ? 'smallPanel' : 'widePanel').append(document.querySelector('article'));
  if (night) renderQueue();
}

function load(data) {
  night = data;
  selected = nextTarget() || night.targets[0];
  $('query').value = '';
  $('club').textContent = night.club;
  $('date').textContent = night.night;
  $('place').textContent = night.site;
  $('session').textContent = night.sessionId;
  $('sample').hidden = !night.synthetic;
  document.querySelector('main').hidden = false;
  $('downloadFile').disabled = false;
  refresh();
  save();
}

$('widePanel').append($('detail').content.cloneNode(true));
layout();
narrow.addEventListener('change', layout);
$('query').oninput = () => {
  const query = normalized($('query').value);
  if (!narrow.matches && !matchesSearch(selected, query)) {
    const match = night.targets.find(t => matchesSearch(t, query));
    if (match) {
      selected = match;
      renderDetails();
    }
  }
  renderQueue();
};
$('clear').onclick = () => {
  $('query').value = '';
  renderQueue();
  $('query').focus();
};
$('closeSheet').onclick = () => $('sheet').close();
$('sheet').onclose = () => {
  if (narrow.matches) ($('targets').querySelector('.current .target') ||
    $('nextSlot').querySelector('button') || $('query')).focus({ preventScroll: true });
};
$('note').oninput = () => {
  selected.note = $('note').value;
  save();
};
$('promote').onclick = () => move(selected, night.targets.indexOf(nextTarget()));
for (const button of document.querySelectorAll('[data-result]')) {
  button.onclick = () => {
    selected.status = button.dataset.result;
    save();
    refresh();
    announce(selected.id + ' ' + selected.status);
    const key = selected.status === 'planned' ? 'observed' : 'planned';
    document.querySelector('[data-result="' + key + '"]').focus({preventScroll: true});
  };
}

$('downloadFile').disabled = true;
$('downloadFile').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(night, null, 2) + '\n'], {type:'application/json'}));
  link.download = night.sessionId + '-' + night.night + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1500);
};
$('openFile').onclick = () => $('file').click();
$('file').onchange = async () => {
  const file = $('file').files[0];
  if (!file) return;
  $('file').value = '';
  try {
    incoming = validate(JSON.parse(await file.text()));
    $('fileSummary').textContent = incoming.club + ', ' + incoming.night + ' (' + incoming.sessionId + '), ' +
      incoming.targets.length + ' targets.';
    $('confirm').returnValue = '';
    $('confirm').showModal();
  } catch (error) {
    showError(error instanceof SyntaxError ? 'Invalid JSON. Choose a downloaded night file.' : error.message);
  }
};
$('confirm').onclose = () => {
  if ($('confirm').returnValue === 'open') {
    load(incoming);
    announce('Opened ' + incoming.sessionId);
  }
  incoming = null;
};

async function start() {
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  try {
    const data = saved ? JSON.parse(saved) : await (await fetch('./night.json')).json();
    if (!night) load(validate(data));
  } catch {
    showError('Could not read this night. Open a night JSON file to continue.');
  }
}
start();
