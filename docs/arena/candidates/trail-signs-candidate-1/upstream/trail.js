import {habitats} from './habitats.js';

const byId = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const editor = byId('editor');
const caption = byId('caption');
const payload = byId('payload');
const sheet = byId('signs');
const saveKey = id => 'heron-marsh.sign.' + id;
const stops = [];
let activeIndex, messageTimer;

for (const choice of document.querySelectorAll('nav button')) {
  choice.addEventListener('click', () => {
    for (const button of document.querySelectorAll('nav button')) {
      button.setAttribute('aria-pressed', String(button === choice));
      byId(button.getAttribute('aria-controls')).hidden = button !== choice;
    }
  });
}

// Draw runs of modules with a four-module quiet zone on every side.
function matrix(text, id) {
  const {QrCode, QrSegment} = qrcodegen;
  const segments = QrSegment.makeSegments(text);
  if (/[^\x00-\x7f]/.test(text)) segments.unshift(QrSegment.makeEci(26)); // UTF-8
  const qr = QrCode.encodeSegments(segments, QrCode.Ecc.MEDIUM);
  const size = qr.size + 8;
  const runs = [];
  for (let y = 0; y < qr.size; y++) {
    let x = 0;
    while (x < qr.size) {
      if (!qr.getModule(x, y)) { x++; continue; }
      const start = x++;
      while (x < qr.size && qr.getModule(x, y)) x++;
      runs.push('M' + (start + 4) + ' ' + (y + 4) + 'h' + (x - start) + 'v1H' + (start + 4) + 'z');
    }
  }
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('xmlns', namespace);
  svg.setAttribute('viewBox', '0 0 ' + size + ' ' + size);
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label', 'QR code for ' + id);
  svg.setAttribute('shape-rendering', 'crispEdges');
  const background = document.createElementNS(namespace, 'rect');
  background.setAttribute('width', '100%');
  background.setAttribute('height', '100%');
  background.setAttribute('fill', 'white');
  const ink = document.createElementNS(namespace, 'path');
  ink.setAttribute('fill', '#0d211f');
  ink.setAttribute('d', runs.join(''));
  svg.append(background, ink);
  return svg;
}

function paint(i, qr) {
  const item = sheet.children[i];
  const {id, caption, payload} = stops[i];
  item.querySelector('h2').textContent = caption;
  item.querySelector('.content').textContent = payload;
  item.querySelector('.edit').setAttribute('aria-label','Edit ' + id + ' · ' + caption);
  item.querySelector('.matrix').replaceChildren(qr);
}

function add(stop, i) {
  const saved = JSON.parse(localStorage.getItem(saveKey(stop.id)));
  const record = saved ? {...stop, ...saved} : stop;
  stops.push(record);
  const item = byId('sign').content.firstElementChild.cloneNode(true);
  item.querySelector('.number').textContent = stop.id;
  item.querySelector('.sky').style.backgroundColor = habitats[i].sky;
  item.querySelector('.scene').src = habitats[i].illustration;
  item.querySelector('.edit').addEventListener('click', () => openEditor(i));
  sheet.append(item);
  paint(i, matrix(record.payload, stop.id));
}

function validate(field, message) {
  byId(field.id + '-error').textContent = message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
}
for (const field of [caption,payload]) {
  field.oninput = () => validate(field, '');
}
function openEditor(i) {
  activeIndex = i;
  const stop = stops[i];
  byId('edit-title').textContent = 'Edit ' + stop.id;
  byId('edit-title').style.setProperty('--sky', habitats[i].sky);
  caption.value = stop.caption;
  payload.value = stop.payload;
  validate(caption,'');
  validate(payload,'');
  byId('storage-error').textContent = '';
  dialog.showModal();
}
byId('cancel').onclick = () => dialog.close();

editor.addEventListener('submit', event => {
  event.preventDefault();
  validate(caption, caption.value.trim() ? '' : 'Enter a caption.');
  validate(payload, payload.value.trim() ? '' : 'Enter a link or field note.');
  const invalid = editor.querySelector('[aria-invalid="true"]');
  if (invalid) { invalid.focus(); return; }

  const {id} = stops[activeIndex];
  const draft = {caption: caption.value, payload: payload.value};
  let qr;
  try {
    qr = matrix(draft.payload, id);
  } catch {
    validate(payload,'The text is too long for a QR code. Shorten it and save again.');
    payload.focus();
    return;
  }
  try {
    localStorage.setItem(saveKey(id), JSON.stringify(draft));
  } catch {
    byId('storage-error').textContent = 'Could not save on this device. Allow site storage or free space, then try again.';
    return;
  }
  stops[activeIndex] = {id, ...draft};
  paint(activeIndex, qr);
  dialog.close();
  byId('notice').textContent = id + ' saved';
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { byId('notice').textContent = ''; }, 2800);
});

// The handoff contains the four actual signs and no running application.
const printCSS = `
@page {size:A4 portrait; margin:9mm}
* {box-sizing:border-box}
body {margin:0; color:#152f28; font-family:Arial,sans-serif}
main {display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:4mm; max-width:192mm; margin:auto}
.paper {display:flex; flex-direction:column; break-inside:avoid; border:0.3mm solid #728078; background:white; text-align:center}
.sky {padding-top:4mm; print-color-adjust:exact; -webkit-print-color-adjust:exact}
.number {font:bold 14pt 'Courier New',monospace; letter-spacing:.09em}
h2 {white-space:pre-wrap; overflow-wrap:anywhere; margin:1.5mm 3mm 0; font:bold 21pt/1.08 Georgia,serif; letter-spacing:-.03em}
.scene {display:block; width:100%}
.matrix {display:grid; place-items:center; flex:1; min-height:0; padding:2mm}
.matrix svg {width:min(100%,59mm); display:block}
@media screen {body{padding:3vw;background:#eeefe9}main{align-items:stretch}}
@media screen and (max-width:580px) {main{grid-template-columns:1fr}}
@media print {
  main {grid-template-rows:repeat(2,136mm)}
  .sky {position:relative; height:70mm; display:flex; align-items:center; flex-direction:column}
  .scene {position:absolute; width:100%; left:0; bottom:0; max-height:41mm; object-fit:contain; object-position:bottom}
  .long h2 {font-size:16pt}
  .long .scene {max-height:27mm}
  .extra h2 {font-size:13pt}
  .extra .scene {display:none}
}
`;

byId('export').addEventListener('click', () => {
  const output = document.implementation.createHTMLDocument('Heron Marsh · Trail signs');
  output.documentElement.lang = 'en';
  output.head.insertAdjacentHTML('afterbegin', '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">');
  const style = output.createElement('style');
  style.textContent = printCSS;
  output.head.append(style);
  const main = output.createElement('main');
  for (const source of sheet.querySelectorAll('.paper')) {
    const sign = source.cloneNode(true);
    sign.querySelector('button').remove();
    const name = sign.querySelector('h2').textContent;
    const rows = name.split('\n').reduce((sum,line) => sum + Math.max(1,Math.ceil(line.length/18)),0);
    if (rows > 2) sign.classList.add('long');
    if (rows > 5) sign.classList.add('extra');
    main.append(sign);
  }
  output.body.append(main);
  const file = new Blob(['<!doctype html>\n', output.documentElement.outerHTML], {type:'text/html;charset=utf-8'});
  const anchor = document.createElement('a');
  anchor.download = 'Heron-Marsh-signs.html';
  anchor.href = URL.createObjectURL(file);
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href),30000);
});

async function load() {
  const response = await fetch('./signs.json');
  const data = await response.json();
  byId('trail-title').textContent = data.trail;
  data.stops.forEach(add);
  byId('fetching').hidden = true;
  byId('export').disabled = false;
}
load().catch(() => { byId('fetching').textContent = 'Could not open the signs. Reload this page to try again.'; });
