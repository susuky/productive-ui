import { pairLink } from './contrast-ratio.js';

const sheet = document.querySelector('#sheet');
const download = document.querySelector('#download');
const editor = document.querySelector('dialog');
const hex = document.querySelector('#hex');
const draft = document.querySelector('#draft');
const message = document.querySelector('#message');
const colors = new Map();
const cells = [];
let palette;
let editing;
let results;

function swatchColor(hexValue) {
  return new Color(hexValue.slice(1).match(/../g).map(value => parseInt(value, 16)));
}

function measure(text, surface) {
  const paper = swatchColor(surface);
  const { ratio } = paper.contrast(swatchColor(text));
  return { ratio, pass: ratio >= 4.5, dark: paper.luminance < 0.179 };
}

function mark(pass) {
  return '<svg class="' + (pass ? 'pass' : 'fail') + '" aria-hidden="true"><use href="#' +
    (pass ? 'check' : 'cross') + '"/></svg>';
}

function storageKey(item) {
  return 'contrast-ratio:' + palette.project + ':' + item.id;
}

function header(item, scope) {
  const saved = localStorage.getItem(storageKey(item));
  if (/^#[0-9a-f]{6}$/i.test(saved)) item.hex = saved;

  const th = document.createElement('th');
  th.scope = scope;
  const button = document.createElement('button');
  button.className = 'edit';
  button.innerHTML = '<span class="swatch"></span><span class="name"></span><span class="value"></span>' +
    '<svg aria-hidden="true"><use href="#pencil"/></svg>';
  button.querySelector('.name').textContent = item.name;
  button.onclick = () => {
    editing = item;
    document.querySelector('#editName').textContent = 'Edit ' + item.name;
    hex.value = item.hex;
    validate();
    editor.showModal();
    hex.select();
  };
  colors.set(item, button);
  th.append(button);
  return th;
}

function build() {
  const headings = sheet.querySelector('thead tr');
  for (const surface of palette.surfaces) headings.append(header(surface, 'col'));

  for (const text of palette.text) {
    const row = sheet.querySelector('tbody').insertRow();
    row.append(header(text, 'row'));
    for (const surface of palette.surfaces) {
      const link = document.createElement('a');
      link.className = 'pair';
      link.innerHTML = '<span class="specimen"><span class="sample" aria-hidden="true">Aa</span>' +
        '<span class="pair-name"></span></span><span class="measure"><b></b><span class="decision"></span></span>';
      const name = text.name + ' on ' + surface.name;
      link.querySelector('.pair-name').textContent = name;
      row.insertCell().append(link);
      cells.push({ link, text, surface, name });
    }
  }
  refresh();
  download.disabled = false;
}

function refresh() {
  for (const [item, button] of colors) {
    button.querySelector('.swatch').style.backgroundColor = item.hex;
    button.querySelector('.value').textContent = item.hex;
    button.setAttribute('aria-label', 'Edit ' + item.name + ' color, ' + item.hex);
  }
  results = cells.map(({ link, text, surface, name }) => {
    const { ratio, pass, dark } = measure(text.hex, surface.hex);
    // Keep near misses from rounding up to a displayed pass.
    const score = (Math.floor(ratio * 100) / 100).toFixed(2) + ':1';
    const verdict = pass ? 'Pass' : 'Fail';
    link.href = pairLink(text.hex, surface.hex);
    link.style.backgroundColor = surface.hex;
    link.classList.toggle('dark', dark);
    link.querySelector('.specimen').style.color = text.hex;
    link.querySelector('b').textContent = score;
    link.querySelector('.decision').innerHTML = mark(pass) + verdict;
    link.setAttribute('aria-label', name + ', ' + score + ', ' + verdict + '. Open in calculator');
    return { textId: text.id, surfaceId: surface.id, ratio, pass };
  });
  const passed = results.filter(result => result.pass).length;
  document.querySelector('#count').innerHTML = mark(true) + passed + ' pass ' +
    mark(false) + (results.length - passed) + ' fail';
}

function validate() {
  const value = hex.value.trim();
  const valid = /^#?[a-f0-9]{6}$/i.test(value);
  const next = valid ? '#' + value.replace('#', '').toUpperCase() : '';
  draft.style.backgroundColor = next || editing.hex;
  hex.setAttribute('aria-invalid', String(!valid));
  if (valid) {
    const affected = cells.filter(({ text, surface }) => text === editing || surface === editing);
    const passing = affected.filter(({ text, surface }) =>
      measure(text === editing ? next : text.hex, surface === editing ? next : surface.hex).pass
    );
    message.textContent = passing.length + ' of ' + affected.length + ' pairs pass with this color.';
  } else {
    message.textContent = 'Enter six hex digits (0–9, A–F), like ' + editing.hex + '.';
  }
  return next;
}

hex.oninput = validate;
editor.querySelector('form').onsubmit = event => {
  event.preventDefault();
  const next = validate();
  if (!next) {
    hex.focus();
    return;
  }
  localStorage.setItem(storageKey(editing), next);
  editing.hex = next;
  refresh();
  editor.close();
};
document.querySelector('#cancel').onclick = () => editor.close();

download.onclick = () => {
  const json = JSON.stringify({ ...palette, results }, null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = palette.project + '-contrast.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

fetch('palette.json')
  .then(response => response.json())
  .then(data => {
    palette = data;
    build();
  })
  .catch(() => {
    document.querySelector('#loadError').textContent = 'Could not load Kestrel. Reload to try again.';
  });
