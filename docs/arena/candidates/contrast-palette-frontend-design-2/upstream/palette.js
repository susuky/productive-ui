(() => {
  const key = 'contrast-ratio:kestrel';
  const editor = $('#editor');
  const hex = $('#hex');
  const download = $('#download');
  const small = matchMedia('(max-width: 940px)');
  const pairs = [];
  const headers = new Map();
  let palette, editing, active;

  function colorOf(hex) {
    return new Color(hex.slice(1).match(/../g).map(channel => parseInt(channel, 16)));
  }

  function verdict(pass, label = pass ? 'Pass' : 'Fail') {
    return '<span class="verdict ' + (pass ? 'pass' : 'fail') + '">' +
      '<svg aria-hidden="true"><use href="#' + (pass ? 'yes' : 'no') +
      '"/></svg>' + label + '</span>';
  }

  function addColor(row, item, surface) {
    const th = document.createElement('th');
    th.scope = surface ? 'col' : 'row';
    const button = document.createElement('button');
    button.className = 'colorName';
    button.innerHTML = '<span class="ink"></span><span class="name"></span>' +
      '<span class="value"></span><svg aria-hidden="true"><use href="#pencil"/></svg>';
    $('.name', button).textContent = item.name;
    button.onclick = () => {
      editing = item;
      $('#editTitle').textContent = 'Edit ' + item.name;
      $('#editScope').textContent = surface
        ? 'This surface is shared by all three text colors.'
        : 'This text color is shared by all three surfaces.';
      hex.value = item.hex;
      validate();
      editor.showModal();
      hex.select();
    };
    headers.set(item, button);
    th.append(button);
    row.append(th);
  }

  function build() {
    palette.surfaces.forEach(surface => addColor($('#columns'), surface, true));
    for (const text of palette.text) {
      const row = $('#pairs').insertRow();
      addColor(row, text, false);
      for (const surface of palette.surfaces) {
        const button = document.createElement('button');
        button.className = 'pair';
        button.innerHTML = '<span class="sample" aria-hidden="true">Aa</span><span class="score"></span>';
        const pair = { text, surface, button };
        button.onclick = () => {
          active = pair;
          setPair(text.hex, surface.hex);
          showCalculator();
        };
        row.insertCell().append(button);
        pairs.push(pair);
      }
    }
  }

  function updateSelection() {
    const matches = pair => pair.text.hex === foreground.value.toUpperCase()
      && pair.surface.hex === background.value.toUpperCase();
    if (!active || !matches(active)) active = pairs.find(matches);
    $('#pairName').textContent = active ? active.text.name + ' on ' + active.surface.name : 'Custom pair';
    for (const pair of pairs) {
      if (pair === active) pair.button.setAttribute('aria-current', 'true');
      else pair.button.removeAttribute('aria-current');
    }
  }

  function paint() {
    for (const [item, button] of headers) {
      $('.ink', button).style.backgroundColor = item.hex;
      $('.value', button).textContent = item.hex;
      const type = palette.text.includes(item) ? 'text color' : 'surface';
      button.setAttribute('aria-label', 'Edit ' + item.name + ' ' + type + ', ' + item.hex);
    }

    let passes = 0;
    for (const pair of pairs) {
      const {button, text, surface} = pair;
      const bg = colorOf(surface.hex);
      const {ratio} = bg.contrast(colorOf(text.hex));
      const pass = ratio >= 4.5;
      pair.result = {textId: text.id, surfaceId: surface.id, ratio, pass};
      passes += Number(pass);
      const display = formatRatio(ratio) + ':1';
      const name = text.name + ' on ' + surface.name;
      button.style.backgroundColor = surface.hex;
      button.style.color = text.hex;
      button.classList.toggle('dark', bg.luminance < .179);
      button.setAttribute('aria-label', 'Open ' + name + ' in calculator, ' + display + ', ' + (pass ? 'Pass' : 'Fail'));
      button.title = name + ' · ' + ratio + ':1';
      $('.score', button).innerHTML = '<b>' + display + '</b>' + verdict(pass);
    }
    $('#summary').innerHTML = verdict(true, passes + ' pass') +
      verdict(false, (pairs.length - passes) + ' fail');
    updateSelection();
  }

  function showCalculator() {
    document.body.classList.add('showCalculator');
    if (small.matches) {
      window.scrollTo(0, 0);
      $('#calculatorTitle').focus({preventScroll: true});
    }
  }
  $('#toCalculator').onclick = showCalculator;
  $('#toPalette').onclick = () => {
    document.body.classList.remove('showCalculator');
    history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo(0, 0);
    (active?.button || $('#toCalculator')).focus();
  };

  function validate() {
    const value = hex.value.trim();
    const valid = /^#?[0-9a-f]{6}$/i.test(value);
    const color = valid ? '#' + value.replace('#', '').toUpperCase() : null;
    hex.setAttribute('aria-invalid', String(!valid));
    $('#swatch').style.backgroundColor = color || editing.hex;
    $('#hint').textContent = valid ? 'Six hex digits, with or without #.'
      : 'Enter six digits using 0–9 or A–F, like #193745.';
    return color;
  }
  hex.oninput = validate;
  $('#cancelEdit').onclick = () => editor.close();
  $('#editForm').onsubmit = event => {
    event.preventDefault();
    const color = validate();
    if (!color) return hex.focus();
    const current = active;
    editing.hex = color;
    localStorage.setItem(key, JSON.stringify(Object.fromEntries(
      [...headers.keys()].map(item => [item.id, item.hex])
    )));
    paint();
    if (current && [current.text, current.surface].includes(editing)) {
      active = current;
      setPair(current.text.hex, current.surface.hex);
    }
    editor.close();
  };

  download.onclick = () => {
    const report = {...palette, results: pairs.map(pair => pair.result)};
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], {type: 'application/json'}));
    const link = document.createElement('a');
    link.download = palette.project + '-contrast.json';
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  document.addEventListener('pairchange', updateSelection);
  window.addEventListener('hashchange', () => {
    if (location.hash) showCalculator();
    else document.body.classList.remove('showCalculator');
  });
  if (location.hash) showCalculator();

  fetch('palette.json').then(response => response.json()).then(data => {
    palette = data;
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    for (const item of [...palette.text, ...palette.surfaces]) {
      if (saved[item.id]) item.hex = saved[item.id];
    }
    build();
    paint();
    if (!location.hash) setPair(palette.text[0].hex, palette.surfaces[0].hex, false);
    download.disabled = false;
  });
})();
