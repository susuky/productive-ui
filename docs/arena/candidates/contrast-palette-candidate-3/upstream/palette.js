const palette = await fetch('palette.json').then(response => response.json());
const storageKey = 'contrast-ratio:' + palette.project;
const colors = [...palette.text, ...palette.surfaces];
const validHex = /^#?[\da-f]{6}$/i;
const hexValue = value => '#' + value.trim().replace(/^#/, '').toUpperCase();
const message = $('#saved');
const undo = $('#undo');
const editor = $('#editor');
const hex = $('#hex');
const error = $('#editError');
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
  for (const color of colors) {
    if (validHex.test(saved[color.id])) color.hex = hexValue(saved[color.id]);
  }
} catch {
  message.textContent = 'Local palette unavailable. Showing original colors.';
}

function srgb({ hex }) {
  return new Color(hex.slice(1).match(/../g).map(channel => parseInt(channel, 16)));
}

function calculate() {
  return palette.text.flatMap(text => palette.surfaces.map(surface => {
    const { ratio } = srgb(surface).contrast(srgb(text));
    return { textId: text.id, surfaceId: surface.id, ratio, pass: ratio >= 4.5 };
  }));
}

const headers = [];
const cells = [];
function addHeader(row, color, scope) {
  const th = document.createElement('th');
  th.scope = scope;
  const button = document.createElement('button');
  button.className = 'edit';
  button.innerHTML = `<span class="chip"></span><span class="name">${color.name}${icon('pencil')}</span><code></code>`;
  button.onclick = () => editColor(color);
  th.append(button);
  row.append(th);
  headers.push({ button, color, role: scope === 'col' ? 'surface' : 'text' });
}

for (const surface of palette.surfaces) addHeader($('#surfaceHeaders'), surface, 'col');
for (const text of palette.text) {
  const row = $('#pairs').insertRow();
  addHeader(row, text, 'row');
  for (const surface of palette.surfaces) {
    const button = document.createElement('button');
    button.className = 'pair';
    button.dataset.surface = surface.name;
    button.innerHTML = `<span class="sr-only">${text.name} on ${surface.name}, </span><span class="specimen" aria-hidden="true">A<i>a</i></span>
      <span class="reading"><b></b><span class="verdict"></span></span>${icon('open')}<span class="sr-only"> Open in Calculator</span>`;
    button.onclick = () => showCalculator(text, surface);
    row.insertCell().append(button);
    cells.push({ button, surface, text });
  }
}

function draw() {
  const results = calculate();
  headers.forEach(({ button, color, role }) => {
    $('.chip', button).style.backgroundColor = color.hex;
    $('code', button).textContent = color.hex;
    button.setAttribute('aria-label', `Edit ${color.name} ${color.hex} ${role} color`);
    button.title = `Edit ${color.name} · ${color.hex}`;
  });
  results.forEach(({ ratio, pass }, i) => {
    const { button, surface, text } = cells[i];
    button.style.backgroundColor = surface.hex;
    button.style.setProperty('--cell', surface.hex);
    button.style.color = srgb(surface).luminance < 0.179 ? 'white' : 'black';
    $('.specimen', button).style.color = text.hex;
    // Keep the visible ratio below the cut-off when the full value falls just short.
    const value = floor(ratio, 2).toFixed(2);
    const decision = pass ? 'Pass' : 'Fail';
    $('b', button).innerHTML = `${value}<small>:1</small>`;
    $('.verdict', button).innerHTML = icon(pass ? 'tick' : 'cross') + decision;
    button.classList.toggle('fail', !pass);
    button.title = `${text.name} on ${surface.name} · ${ratio}:1`;
  });
  const passed = results.filter(r => r.pass).length;
  $('#totals').innerHTML = `<span>${icon('tick')}${passed} pass</span><span>${icon('cross')}${results.length - passed} fail</span>`;
}
draw();

let editing, previous;
function editColor(color) {
  editing = color;
  $('#editTitle').textContent = 'Edit ' + color.name;
  hex.value = color.hex;
  showDraft();
  editor.showModal();
  hex.select();
}
function showDraft() {
  const valid = validHex.test(hex.value.trim());
  $('#sample').style.backgroundColor = valid ? hexValue(hex.value) : editing.hex;
  hex.setAttribute('aria-invalid', String(!valid));
  error.textContent = valid ? '' : 'Use six hex digits, like #193745.';
  return valid;
}
hex.addEventListener('input', showDraft);
$('#cancel').onclick = () => editor.close();

function save(color, value, target) {
  const entries = colors.map(c => [c.id, c === color ? value : c.hex]);
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    target.textContent = 'Could not save. Allow site storage and try again.';
    return false;
  }
  color.hex = value;
  draw();
  return true;
}

$('#editForm').onsubmit = event => {
  event.preventDefault();
  if (!showDraft()) return hex.focus();
  const value = hexValue(hex.value);
  if (value !== editing.hex) {
    const was = editing.hex;
    if (!save(editing, value, error)) return;
    previous = { color: editing, was };
    message.textContent = `${editing.name} saved as ${value}`;
    undo.setAttribute('aria-label', `Undo ${editing.name} change to restore ${was}`);
    undo.hidden = false;
  }
  editor.close();
};
undo.onclick = () => {
  const {color, was} = previous;
  if (!save(color, was, message)) return;
  message.textContent = `${color.name} restored to ${was}`;
  undo.hidden = true;
  headers.find(h => h.color === color).button.focus();
};

$('#download').disabled = false;
$('#download').onclick = () => {
  const data = { ...palette, results: calculate() };
  const file = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
  const link = document.createElement('a');
  link.download = palette.project + '-contrast.json';
  link.href = URL.createObjectURL(file);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

let selected;
function view(calculator, focus = true) {
  $('#paletteView').hidden = calculator;
  $('#calculatorView').hidden = !calculator;
  $('#showPalette').setAttribute('aria-current', calculator ? 'false' : 'page');
  $('#showCalculator').setAttribute('aria-current', calculator ? 'page' : 'false');
  const heading = calculator ? $('#pairTitle') : $('#project');
  document.title = heading.textContent + ' · Contrast Ratio';
  if (focus) {
    window.scrollTo(0, 0);
    if (!calculator && selected) selected.button.focus();
    else heading.focus({preventScroll:true});
  }
}
function showCalculator(text, surface) {
  if (!$('#calculatorView').hidden) return;
  if (text) {
    selected = cells.find(item => item.text === text && item.surface === surface);
    $('#pairTitle').textContent = text.name + ' on ' + surface.name;
    setPair(text.hex, surface.hex);
  }
  history.pushState(null, '', pairURL());
  view(true);
}
function showPalette() {
  if ($('#paletteView').hidden) {
    history.pushState(null, '', location.pathname + location.search);
    view(false);
  }
}
function readURL(focus) {
  const parts = location.hash.slice(1).split('-on-');
  if (parts.length === 2) {
    const [text, surface] = parts.map(value => decodeURIComponent(value.replace(/%(?![\da-f]{2})/ig, '%25')));
    selected = cells.find(c => c.text.hex === text && c.surface.hex === surface);
    $('#pairTitle').textContent = selected ? selected.text.name + ' on ' + selected.surface.name : 'Calculator';
    setPair(text, surface);
    view(true, focus);
  } else view(false, focus);
}
$('#showPalette').onclick = $('#backPalette').onclick = showPalette;
$('#showCalculator').onclick = () => showCalculator();
window.addEventListener('hashchange', () => readURL(true));
readURL(false);
