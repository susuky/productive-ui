"use strict";
const get = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
// Keep the live result next to its input on narrow screens.
const mobile = matchMedia('(max-width: 820px)');
const preview = document.querySelector('.preview');
function placePreview() {
  if (mobile.matches) get('text-input').closest('label').after(preview);
  else get('loaded').append(preview);
}
mobile.addEventListener('change',placePreview);
placePreview();

const tabs = document.querySelectorAll('nav button');
for (const button of tabs) {
  button.onclick = () => {
    for (const tab of tabs) {
      const active = tab === button;
      tab.setAttribute('aria-pressed', active);
      get(tab.getAttribute('aria-controls')).hidden = !active;
    }
  };
}

function qrImage(stop) {
  const qr = qrcodegen.QrCode.encodeText(stop.payload, qrcodegen.QrCode.Ecc.MEDIUM);
  const edge = qr.size + 8;
  let path = '';
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (qr.getModule(x, y)) path += `M${x+4} ${y+4}h1v1h-1z`;
    }
  }
  const image = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  image.setAttribute('viewBox', '0 0 '+edge+' '+edge);
  image.setAttribute('role','img');
  image.setAttribute('aria-label','QR code for '+stop.id);
  image.setAttribute('class','code');
  image.setAttribute('shape-rendering','crispEdges');
  image.innerHTML = `<rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="${path}"/>`;
  return image;
}

const icons = {
  edit:'M14 6l4 4M4 20l5-1L21 7l-4-4L5 15z',
  link:'M10 14a5 5 0 0 1 0-7l3-3a5 5 0 0 1 7 7l-2 2m-4-3a5 5 0 0 1 0 7l-3 3a5 5 0 0 1-7-7l2-2',
  note:'M5 3h14v13l-5 5H5zM14 21v-5h5M9 8h6m-6 4h4'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
const key = id => 'heron-marsh:sign:'+id;
let current;
function insert(stop) {
  const item = document.createElement('li');
  const titleId = 'stop-'+stop.id;
  item.innerHTML = `
    <article aria-labelledby="${titleId}">
      <div class="sign">
        <div class="scene">
          <span class="number"></span>
          <h2 id="${titleId}"></h2>
          <img alt="">
        </div>
      </div>
      <div class="info">
        <span class="kind"></span><span class="value"></span>
        <button>${icon('edit')}Edit</button>
      </div>
    </article>`;
  const scene = item.querySelector('.scene');
  scene.classList.add(stop.id);
  scene.querySelector('img').src = landscape(stop.id);
  scene.querySelector('.number').textContent = stop.id;
  const edit = item.querySelector('button');
  edit.setAttribute('aria-label','Edit '+stop.id);
  function render(qr) {
    scene.querySelector('h2').textContent = stop.caption;
    item.querySelector('.sign').replaceChildren(scene, qr);
    item.querySelector('.kind').innerHTML = icon(/^https?:\/\//i.test(stop.payload) ? 'link' : 'note');
    item.querySelector('.value').textContent = stop.payload;
  }
  render(qrImage(stop));
  edit.onclick = () => {
    current = {stop,render};
    get('edit-title').textContent = 'Edit '+stop.id;
    for (const name of ['caption','payload']) {
      get(name).value = stop[name];
      clearError(name);
    }
    get('save-error').textContent = '';
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  get('stops').append(item);
}

function clearError(name) {
  get(name+'-error').textContent = '';
  get(name).removeAttribute('aria-invalid');
}
function showError(name, message) {
  get(name+'-error').textContent = message;
  get(name).setAttribute('aria-invalid','true');
}
get('cancel').onclick = () => dialog.close();
get('editor').oninput = e => clearError(e.target.id);
get('editor').onsubmit = event => {
  event.preventDefault();
  const {stop,render} = current;
  const draft = {caption:get('caption').value, payload:get('payload').value};
  if (!draft.caption.trim()) showError('caption','Enter a caption.');
  if (!draft.payload.trim()) showError('payload','Enter a link or field note.');
  const invalid = dialog.querySelector('[aria-invalid]');
  if (invalid) return invalid.focus();
  let qr;
  try {
    qr = qrImage({id:stop.id, ...draft});
  } catch {
    showError('payload','This text is too long for one QR code. Shorten it and save again.');
    return get('payload').focus();
  }
  try {
    localStorage.setItem(key(stop.id), JSON.stringify(draft));
  } catch {
    get('save-error').textContent = 'Could not save on this device. Allow site storage or free up space and try again.';
    return;
  }
  Object.assign(stop,draft);
  render(qr);
  dialog.close();
};

const paper = `
@page {size:A4 portrait;margin:10mm}
*{box-sizing:border-box}
body{margin:0;color:#102d28;font-family:Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
main{display:grid;width:190mm;height:276mm;grid-template:repeat(2,1fr)/repeat(2,1fr);gap:4mm}
.sign{display:grid;grid-template-rows:55mm 1fr;justify-items:center;align-items:center;border:.35mm solid #193933;break-inside:avoid}
.scene{width:100%;height:100%;display:flex;flex-direction:column}
.T01{background:#f7e8b9}.T02{background:#d3ebf0}.T03{background:#f7dcca}.T04{background:#d8ead3}
.number{font:bold 15pt monospace;padding:3mm 5mm 0}
h2{font:bold 23pt/1.08 Georgia,"Times New Roman",serif;overflow-wrap:anywhere;white-space:pre-wrap;margin:1mm 5mm 0}
img{width:100%;object-fit:cover;object-position:bottom;min-height:0;margin-top:auto}
.code{width:73mm;height:73mm}
@media screen{body{background:#ddd}main{margin:0 auto;background:white;padding:10mm;box-sizing:content-box}}
@media screen and (max-width:790px){main{width:auto;grid-template-columns:1fr;grid-template-rows:auto;height:auto;gap:1rem;padding:.5rem}.sign{grid-template-rows:auto auto}.code{max-width:100%;height:auto}}
`;
get('export').onclick = () => {
  const sheet = document.createElement('main');
  for (const sign of document.querySelectorAll('#stops .sign')) {
    const copy = sign.cloneNode(true);
    const title = copy.querySelector('h2');
    const length = Array.from(title.textContent).length;
    if (length > 24) title.style.fontSize = length > 65 ? '13pt' : '18pt';
    sheet.append(copy);
  }
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Heron Marsh · Trail signs</title><style>${paper}</style></head><body>${sheet.outerHTML}</body></html>`;
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  a.href = url;
  a.download = 'heron-marsh-signs.html';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};

async function startTrail() {
  const response = await fetch('signs.json');
  const {stops,trail} = await response.json();
  get('trail').textContent = trail;
  for (const stop of stops) {
    try {
      const saved = JSON.parse(localStorage.getItem(key(stop.id)));
      if (saved) Object.assign(stop,saved);
    } catch {
      get('message').textContent = 'Saved signs are unavailable. Showing the original trail.';
    }
    insert(stop);
  }
  get('export').disabled = false;
}
startTrail().catch(() => {get('message').textContent = 'Could not open signs.json. Reload to try again.';});
