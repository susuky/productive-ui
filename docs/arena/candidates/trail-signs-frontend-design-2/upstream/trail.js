(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const ns = 'http://www.w3.org/2000/svg';
  const key = id => 'heron-marsh.sign.' + id;
  const signs = [];
  let selected;

  function showSigns(show) {
    $('trail-tab').setAttribute('aria-pressed', String(show));
    $('single-tab').setAttribute('aria-pressed', String(!show));
    $('signs').hidden = $('export').hidden = !show;
    $('single').hidden = show;
    document.title = 'Heron Marsh • ' + (show ? 'Trail signs' : 'Single QR generator');
  }
  $('trail-tab').onclick = () => showSigns(true);
  $('single-tab').onclick = () => showSigns(false);

  function qrGraphic({ id, payload }) {
    const { QrSegment, QrCode } = qrcodegen;
    const segments = QrSegment.makeSegments(payload);
    if (/[^\x00-\x7f]/.test(payload)) segments.unshift(QrSegment.makeEci(26));
    const qr = QrCode.encodeSegments(segments, QrCode.Ecc.MEDIUM);
    const side = qr.size + 8;
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('xmlns', ns);
    svg.setAttribute('viewBox', '0 0 ' + side + ' ' + side);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'QR code for ' + id);
    svg.setAttribute('shape-rendering', 'crispEdges');
    const background = document.createElementNS(ns, 'rect');
    background.setAttribute('fill', 'white');
    background.setAttribute('width', '100%');
    background.setAttribute('height', '100%');
    const modules = document.createElementNS(ns, 'path');
    let path = '';
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (qr.getModule(x, y)) path += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z';
      }
    }
    modules.setAttribute('d', path);
    modules.setAttribute('fill', '#000');
    svg.append(background, modules);
    return svg;
  }

  function display(sign, graphic) {
    const { item, caption, payload, id } = sign;
    const isLink = /^https?:\/\//i.test(payload);
    item.querySelector('.art').replaceChildren(graphic);
    item.querySelector('.stop-id').textContent = id;
    item.querySelector('h2').textContent = caption;
    item.querySelector('.edit').setAttribute('aria-label', 'Edit ' + id + ' ' + caption);
    item.querySelector('.source p').textContent = payload;
    item.querySelector('.source use').setAttribute('href', isLink ? '#link' : '#note');
    item.querySelector('.source svg').setAttribute('aria-label', isLink ? 'Link' : 'Field note');
  }

  function error(field, message) {
    $(field).setAttribute('aria-invalid', String(Boolean(message)));
    $(field + '-error').textContent = message;
  }
  for (const field of ['caption', 'payload']) {
    $(field).oninput = () => error(field, '');
  }

  function edit(sign) {
    selected = sign;
    $('edit-title').textContent = 'Edit ' + sign.id;
    for (const field of ['caption', 'payload']) {
      error(field, '');
      $(field).value = sign[field];
    }
    $('edit').parentElement.showModal();
  }
  $('cancel').onclick = () => $('edit').parentElement.close();
  $('edit').onsubmit = event => {
    event.preventDefault();
    const caption = $('caption').value;
    const payload = $('payload').value;
    error('caption', caption.trim() ? '' : 'Enter a caption.');
    error('payload', payload.trim() ? '' : 'Enter a link or field note.');
    if (!caption.trim() || !payload.trim()) {
      $(caption.trim() ? 'payload' : 'caption').focus();
      return;
    }
    let graphic;
    try {
      graphic = qrGraphic({ id: selected.id, payload });
    } catch {
      error('payload', 'This text is too long for a QR code. Shorten the link or field note.');
      $('payload').focus();
      return;
    }
    try {
      localStorage.setItem(key(selected.id), JSON.stringify({ caption, payload }));
    } catch {
      error('payload', 'Could not save. Allow site storage and try again.');
      $('payload').focus();
      return;
    }
    Object.assign(selected, { caption, payload });
    display(selected, graphic);
    $('edit').parentElement.close();
    $('message').textContent = selected.id + ' saved.';
    clearTimeout(saveNotice);
    saveNotice = setTimeout(() => { $('message').textContent = ''; }, 2400);
  };
  let saveNotice;

  function downloadSheet() {
    const sheet = document.createElement('main');
    for (const { item } of signs) {
      const panel = document.createElement('article');
      panel.append(item.querySelector('.stop-id').cloneNode(true),
                   item.querySelector('h2').cloneNode(true),
                   item.querySelector('.art svg').cloneNode(true));
      sheet.append(panel);
    }
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Heron Marsh trail signs</title>
<style>
  @page { size: A4 portrait; margin: 10mm }
  * { box-sizing: border-box }
  body { margin: 0; font-family: system-ui, sans-serif; color: #103e3d }
  main { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4mm;
         max-width: 189mm; margin: auto }
  article { display: flex; flex-direction: column; align-items: center; justify-content: center;
            border: .3mm dashed #839992; padding: 5mm; break-inside: avoid; min-width: 0 }
  strong { font-size: 16pt; letter-spacing: .04em }
  h2 { margin: 4mm 0 2mm; font-size: 21pt; font-family: Georgia, serif;
       text-align: center; white-space: pre-wrap; max-width: 100%; overflow-wrap: anywhere }
  svg { width: 100%; max-width: 74mm; aspect-ratio: 1; display: block }
  @media screen and (max-width: 590px) { main { grid-template-columns: minmax(0,1fr) } }
  @media print {
    main { height: 275mm; grid-template-rows: repeat(2, minmax(0,1fr)) }
    svg { width: 74mm; height: 74mm; min-height: 47mm }
  }
</style>
</head>
<body>${sheet.outerHTML}</body>
</html>`;
    const link = document.createElement('a');
    link.download = 'heron-marsh-signs.html';
    link.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  $('export').onclick = downloadSheet;

  async function load() {
    const data = await (await fetch('signs.json')).json();
    for (const stop of data.stops) {
      const item = $('stop').content.firstElementChild.cloneNode(true);
      const stored = JSON.parse(localStorage.getItem(key(stop.id)));
      const sign = { ...stop, ...stored, item };
      display(sign, qrGraphic(sign));
      item.querySelector('.edit').onclick = () => edit(sign);
      $('stops').append(item);
      signs.push(sign);
    }
    $('export').disabled = false;
  }
  load().catch(() => { $('message').textContent = 'Could not load trail signs. Reload to try again.'; });
})();
