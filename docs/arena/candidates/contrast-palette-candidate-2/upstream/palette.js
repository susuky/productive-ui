const byId = id => document.getElementById(id);
const sheet = byId('palette');
const calculator = byId('calculator');
const paletteButton = byId('showPalette');
const calcButton = byId('showCalculator');
const editor = byId('editor');
const hex = byId('hex');
const notice = byId('notice');
const download = byId('download');
const palette = await fetch('palette.json').then(response => response.json());
const key = 'contrast-ratio:' + palette.project;
const sixDigits = /^#[0-9a-f]{6}$/i;
const all = [...palette.text, ...palette.surfaces];
let editing;
let lastPair;
let lastURL = pairURL();

try {
  const saved = JSON.parse(localStorage.getItem(key)) || {};
  for (const item of all) {
    if (sixDigits.test(saved[item.id])) item.hex = saved[item.id];
  }
} catch {
  notice.textContent = 'Local storage is unavailable. Showing the original palette.';
}

const pencil = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 16 16.5 3.5a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1zM14.5 5.5l4 4"/></svg>';
const arrow = '<svg class="open" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>';
function decision(pass, count = '') {
  const icon = pass ? 'm5 12 4.5 4.5L19 7' : 'M6 6l12 12M6 18 18 6';
  return '<span class="verdict ' + (pass ? 'pass' : 'fail') + '"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icon + '"/></svg>' +
    count + (pass ? 'Pass' : 'Fail') + '</span>';
}

function color(value) {
  return new Color(value.slice(1).match(/../g).map(channel => parseInt(channel, 16)));
}

function result(text, surface) {
  const { ratio } = color(surface.hex).contrast(color(text.hex));
  return { textId: text.id, surfaceId: surface.id, ratio, pass: ratio >= 4.5 };
}

function results() {
  return palette.text.flatMap(text => palette.surfaces.map(surface => result(text, surface)));
}

function ratioLabel(ratio) {
  return displayRatio(ratio) + ':1';
}

// The specimen uses the actual ink. Readouts have their own contrast on any surface.
function paint(node, text, surface) {
  const level = color(surface.hex).luminance;
  node.style.backgroundColor = surface.hex;
  node.style.setProperty('--ink', text.hex);
  node.classList.toggle('dark', level < 0.179);
  node.classList.toggle('neutral', level < 0.56);
}

function makeHeader(parent, item, axis) {
  const th = document.createElement('th');
  th.scope = axis;
  const button = document.createElement('button');
  button.className = 'edit';
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = '<span class="swatch"></span><span><span class="sr">Edit </span><b>' + item.name + pencil + '</b> <code></code><span class="sr"> ' + (axis === 'row' ? 'text color' : 'surface') + '</span></span>';
  button.onclick = () => openEditor(item);
  th.append(button);
  parent.append(th);
  return () => {
    button.querySelector('.swatch').style.backgroundColor = item.hex;
    button.querySelector('code').textContent = item.hex;
  };
}

function makePair(row, text, surface) {
  const link = document.createElement('a');
  link.className = 'pair';
  link.innerHTML = '<span class="sr">Open ' + text.name + ' on ' + surface.name + ' in calculator. </span>' +
    '<span class="paper-name" aria-hidden="true">' + surface.name + '</span>' +
    '<span class="specimen" aria-hidden="true">Aa</span><span class="reading"><strong></strong> <span></span></span>' + arrow;
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    lastPair?.removeAttribute('aria-current');
    lastPair = link;
    link.setAttribute('aria-current', 'true');
    history.pushState({pair:text.name + ' on ' + surface.name}, '', link.href);
    route();
  });
  row.insertCell().append(link);
  return () => {
    const { ratio, pass } = result(text, surface);
    link.href = '#' + encodeURIComponent(text.hex) + '-on-' + encodeURIComponent(surface.hex);
    link.title = 'Open ' + text.name + ' on ' + surface.name + ' in calculator';
    paint(link, text, surface);
    link.querySelector('strong').textContent = ratioLabel(ratio);
    link.querySelector('.reading > span').innerHTML = decision(pass);
  };
}

const renderers = palette.surfaces.map(surface => makeHeader(byId('surfaces'), surface, 'col'));
for (const text of palette.text) {
  const row = byId('pairs').insertRow();
  renderers.push(makeHeader(row, text, 'row'));
  for (const surface of palette.surfaces) renderers.push(makePair(row, text, surface));
}

function render() {
  renderers.forEach(refresh => refresh());
  const entries = results();
  const passed = entries.filter(entry => entry.pass).length;
  byId('counts').innerHTML = decision(true, passed + ' ') + decision(false, (entries.length - passed) + ' ');
}

function route(initial = false) {
  const parts = location.hash.slice(1).split('-on-');
  const open = parts.length === 2;
  sheet.hidden = open;
  calculator.hidden = !open;
  (open ? calcButton : paletteButton).setAttribute('aria-current', 'page');
  (open ? paletteButton : calcButton).removeAttribute('aria-current');
  if (open) {
    const [text, surface] = parts.map(value => decodeURIComponent(value.replace(/%(?![a-f0-9]{2})/ig, '%25')));
    const ink = palette.text.find(item => item.hex === text);
    const paper = palette.surfaces.find(item => item.hex === surface);
    const name = history.state?.pair || (ink && paper ? ink.name + ' on ' + paper.name : 'Calculator');
    byId('pairName').textContent = name;
    document.title = name + ' · Contrast Ratio';
    loadPair(text, surface);
    if (!initial) byId('pairName').focus();
  } else {
    document.title = palette.project + ' palette · Contrast Ratio';
    if (!initial) (lastPair || byId('project')).focus();
  }
}

paletteButton.onclick = () => {
  if (calculator.hidden) return;
  lastURL = location.hash;
  history.pushState(null, '', location.pathname + location.search);
  route();
};
calcButton.onclick = () => {
  if (sheet.hidden) return;
  history.pushState(null, '', lastURL);
  route();
};
window.addEventListener('hashchange', () => route());

function draftValue() {
  const value = hex.value.trim().toUpperCase();
  return value.startsWith('#') ? value : '#' + value;
}

function showDraft() {
  const value = draftValue();
  const valid = sixDigits.test(value);
  hex.setAttribute('aria-invalid', String(!valid));
  byId('editError').textContent = valid ? '' : 'Enter six hex digits, such as #193745.';
  byId('draft').style.backgroundColor = valid ? value : editing.hex;
  const impact = byId('impact');
  impact.replaceChildren();
  const isText = palette.text.includes(editing);
  const proposed = valid ? { ...editing, hex: value } : editing;
  for (const other of isText ? palette.surfaces : palette.text) {
    const [text, surface] = isText ? [proposed, other] : [other, proposed];
    const {ratio, pass} = result(text, surface);
    const line = document.createElement('div');
    line.innerHTML = '<span class="specimen" aria-hidden="true">Aa</span><span>' + other.name + '</span><b></b>' + decision(pass);
    line.querySelector('b').textContent = ratioLabel(ratio);
    paint(line, text, surface);
    impact.append(line);
  }
  return valid;
}

function openEditor(item) {
  editing = item;
  byId('editTitle').textContent = 'Edit ' + item.name + (palette.text.includes(item) ? ' text' : ' surface');
  hex.value = item.hex;
  showDraft();
  editor.showModal();
  hex.select();
}

hex.oninput = showDraft;
byId('discard').onclick = () => editor.close();
byId('editForm').onsubmit = event => {
  event.preventDefault();
  if (!showDraft()) return hex.focus();
  const value = draftValue();
  if (value === editing.hex) return editor.close();
  const saved = Object.fromEntries(all.map(item => [item.id, item.hex]));
  saved[editing.id] = value;
  try {
    localStorage.setItem(key, JSON.stringify(saved));
  } catch {
    byId('editError').textContent = 'Save failed. Enable local storage and try again.';
    return;
  }
  editing.hex = value;
  render();
  notice.textContent = editing.name + ' saved as ' + editing.hex + '.';
  editor.close();
};

download.onclick = () => {
  const complete = { ...palette, results: results() };
  const file = new Blob([JSON.stringify(complete, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = palette.project + '-contrast.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
download.disabled = false;
render();
route(true);
