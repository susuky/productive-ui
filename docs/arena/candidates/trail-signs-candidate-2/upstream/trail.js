'use strict';
const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const fields = [$('#caption'), $('#payload')];
const stops = [];
let editing;
const dataKey = id => 'heron-marsh.sign.' + id;
for (const button of document.querySelectorAll('nav button')) {
  button.onclick = () => {
    for (const mode of document.querySelectorAll('nav button')) {
      mode.setAttribute('aria-pressed', mode === button);
      document.getElementById(mode.getAttribute('aria-controls')).hidden = mode !== button;
    }
    document.title = button === $('nav button') ? $('#name').textContent + ' · Trail signs' : 'Single code · Project Nayuki';
  };
}

function makeCode({id, payload}) {
  const QR = qrcodegen.QrCode;
  const qr = QR.encodeText(payload, QR.Ecc.MEDIUM);
  const size = qr.size + 8;
  const path = [];
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (qr.getModule(x,y)) path.push(`M${x+4} ${y+4}h1v1h-1z`);
    }
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label','QR code for '+id);
  svg.setAttribute('shape-rendering','crispEdges');
  svg.innerHTML = `<rect width="${size}" height="${size}" fill="white"/><path d="${path.join('')}" fill="black"/>`;
  return svg;
}

function draw(index, code) {
  const sign = stops[index];
  const item = $('#signs').children[index];
  const title = item.querySelector('h2');
  title.textContent = sign.caption;
  title.classList.toggle('long', sign.caption.length > 24);
  item.querySelector('.code').replaceChildren(code);
  item.querySelector('.payload').textContent = sign.payload;
  item.querySelector('.tools use').setAttribute('href', /^https?:\/\//i.test(sign.payload) ? '#link' : '#note');
  item.querySelector('button').setAttribute('aria-label', 'Edit ' + sign.id + ' · ' + sign.caption);
}

function addSign(original, index) {
  let sign = original;
  try {
    const saved = JSON.parse(localStorage.getItem(dataKey(sign.id)));
    if (saved) sign = { ...original, caption: saved.caption, payload: saved.payload };
  } catch {
    $('#message').textContent = 'Showing original signs where saved data is unavailable.';
  }
  stops.push(sign);
  const item = $('#card').content.firstElementChild.cloneNode(true);
  item.style.cssText = landscapes[index].palette;
  item.querySelector('.art').innerHTML = landscapes[index].drawing;
  item.querySelector('.id').textContent = sign.id;
  item.querySelector('button').onclick = () => openSign(index);
  $('#signs').append(item);
  draw(index, makeCode(sign));
}
function invalid(field, error = '') {
  field.setAttribute('aria-invalid', String(Boolean(error)));
  document.getElementById(field.id+'-error').textContent = error;
}
function openSign(index) {
  editing = index;
  const sign = stops[index];
  $('#editor-title').textContent = 'Edit sign ' + sign.id;
  $('#store-error').textContent = '';
  for (const field of fields) {
    field.value = sign[field.id];
    invalid(field);
  }
  dialog.showModal();
  $('#caption').focus();
}
$('#cancel').onclick = () => dialog.close();
for (const field of fields) field.oninput = () => invalid(field);
$('#editor').onsubmit = event => {
  event.preventDefault();
  const [caption, payload] = fields;
  invalid(caption, caption.value.trim() ? '' : 'Enter a caption.');
  invalid(payload, payload.value.trim() ? '' : 'Enter a link or field note.');
  const empty = fields.find(field => !field.value.trim());
  if (empty) return empty.focus();
  const changed = {...stops[editing], caption: caption.value, payload: payload.value};
  let code;
  try {
    code = makeCode(changed);
  } catch {
    invalid(payload, 'This text is too long for a QR code. Shorten it to save.');
    return payload.focus();
  }
  try {
    localStorage.setItem(dataKey(changed.id), JSON.stringify(changed));
  } catch {
    $('#store-error').textContent = 'Could not save on this device. Check browser storage and try again.';
    return;
  }
  stops[editing] = changed;
  draw(editing,code);
  dialog.close();
  const button = $('#signs').children[editing].querySelector('button');
  button.classList.add('saved');
  setTimeout(() => button.classList.remove('saved'), 1400);
  $('#message').className = 'saved';
  $('#message').textContent = changed.id + ' saved.';
};

const sheetStyle = `
  @page {size: A4 portrait; margin: 10mm}
  * {box-sizing:border-box}
  body {margin:0; font: 11pt Arial,sans-serif; background:#efeee7; color:#18352b}
  main {display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); max-width:190mm; margin:auto; background:white}
  article {border:0.25mm dashed #82958a; text-align:center; display:flex; flex-direction:column; align-items:center; justify-content:space-evenly; min-width:0; height:137mm; break-inside:avoid; overflow-wrap:anywhere; color:var(--deep)}
  .banner {width:100%; padding-top:4mm; background:var(--paper); margin-bottom:auto; print-color-adjust:exact}
  strong {letter-spacing:.08em; font-size:12pt}
  h2 {font:bold 23pt/1.05 Georgia,serif; margin:2mm 4mm; white-space:pre-wrap}
  .long {font-size:15pt}
  .art svg {display:block; width:100%}
  .code {width:60mm; max-width:95%; margin:auto; flex-shrink:0}
  .code svg {display:block;width:100%}
  p {font:10pt/1.3 Arial,sans-serif; margin:1mm 5mm 5mm; max-width:calc(100% - 10mm); white-space:pre-wrap}
  @media screen and (max-width:620px) { main {display:block} article {height:auto; min-height:120mm} }
  @media print {body {background:white} main {width:100%} }
`;

// Assemble a script-free document. DOM serialization escapes user text for HTML.
$('#export').onclick = () => {
  const file = document.implementation.createHTMLDocument($('#name').textContent + ' · Trail signs');
  file.documentElement.lang = 'en';
  file.head.insertAdjacentHTML('afterbegin','<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">');
  const style = file.createElement('style');
  style.textContent = sheetStyle;
  file.head.append(style);
  const main = file.createElement('main');
  file.body.append(main);
  for (const [index, sign] of stops.entries()) {
    const item = $('#signs').children[index];
    const article = file.createElement('article');
    article.style.cssText = landscapes[index].palette;
    const banner = file.createElement('div');
    banner.className = 'banner';
    const label = file.createElement('strong');
    label.textContent = $('#name').textContent + ' · ' + sign.id;
    banner.append(label, item.querySelector('h2').cloneNode(true));
    if (sign.caption.length < 85 && sign.caption.split('\n').length <= 3)
      banner.append(item.querySelector('.art').cloneNode(true));
    article.append(banner, item.querySelector('.code').cloneNode(true));
    if (sign.payload.length <= 130 && sign.payload.split('\n').length <= 4) {
      const note = file.createElement('p');
      note.dir = 'auto';
      note.textContent = sign.payload;
      article.append(note);
    }
    main.append(article);
  }
  const blob = new Blob(['<!doctype html>\n', file.documentElement.outerHTML], {type: 'text/html;charset=utf-8'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'heron-marsh-signs.html';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};
async function start() {
  const data = await (await fetch('./signs.json')).json();
  $('#name').textContent = data.trail;
  data.stops.forEach(addSign);
  $('#export').disabled = false;
}
start().catch(() => { $('#message').textContent = 'Could not load signs.json. Reload the page to try again.'; });
