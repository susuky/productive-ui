// Companion to the unmodified miniPaint bundle. All drawing, project data and
// compositing come from miniPaint's own public editor instances.
window.addEventListener('load', () => {
  const $ = selector => document.querySelector(selector);
  const paths = {
    more: 'M5 12h.1M12 12h.1M19 12h.1',
    folder: 'M3 17V5h6l2 3h9v3M3 19l3-8h16l-3 8z',
    pin: 'M15 3l6 6-2 1-4 4-.5 5-10-10 5-.5 4-4zM9 15l-6 6',
    split: 'M12 2v20M8 5H3v14h5M16 5h5v14h-5M6 9v6',
    undo: 'M8 5l-5 5 5 5M4 10h10a6 6 0 0 1 6 6v2',
    redo: 'M16 5l5 5-5 5M20 10H10a6 6 0 0 0-6 6v2',
    tools: 'M4 13L14 3l5 5L9 18l-6 1zM12 5l5 5M5 13l4 4M16 18l3 3 3-3',
    layers: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    back: 'M20 12H4m7-7-7 7 7 7',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
    save: 'M4 3h12l4 4v14H4zM8 3v6h7V3M8 21v-7h8v7',
    grip: 'M8 8l-4 4 4 4M16 8l4 4-4 4'
  };
  for (const item of document.querySelectorAll('[data-icon]')) {
    const key = item.dataset.icon;
    item.insertAdjacentHTML('afterbegin', '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      (key === 'more' ? 4 : 1.9) + '" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[key] + '"/></svg>');
  }

  const menu = $('#main_menu');
  const more = $('#more-menus');
  const drawerButtons = [$('#left_mobile_menu_button'), $('#mobile_menu_button')];
  const drawers = [$('#tools_container'), $('.sidebar_right')];
  function showMore(open) {
    menu.classList.toggle('show-more', open);
    more.setAttribute('aria-expanded', open);
  }
  more.onclick = () => showMore(!menu.classList.contains('show-more'));
  document.addEventListener('pointerdown', e => {
    if (!menu.contains(e.target) && !more.contains(e.target)) showMore(false);
  });
  FileOpen.Base_gui.GUI_menu.on('select_target', () => showMore(false));

  function closeDrawers(except = -1) {
    drawers.forEach((drawer, index) => {
      if (index !== except) drawer.classList.remove('active');
      drawerButtons[index].setAttribute('aria-expanded', drawer.classList.contains('active'));
    });
  }
  drawerButtons.forEach((button, index) => button.addEventListener('click', () => closeDrawers(index)));
  drawers[0].addEventListener('click', e => {
    if (e.target.closest('.item')) closeDrawers();
  });
  for (const tool of drawers[0].querySelectorAll('.item')) {
    tool.tabIndex = 0;
    tool.setAttribute('role', 'button');
    tool.setAttribute('aria-label', tool.title);
    tool.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        tool.click();
      }
    };
  }
  // The native color widget redirects focus from the input back to its
  // non-tabbable wrapper. Keep keyboard focus on the real color input.
  document.addEventListener('focus', e => {
    if (e.target.matches('.ui_color_input > input[type=color]')) e.stopPropagation();
  }, true);
  $('#redo_button').onclick = () => State.redo();
  $('#open-art').onclick = () => {
    closeDrawers();
    $('#open-local').click();
  };
  $('#open-local').onchange = async e => {
    await FileOpen.open_handler(e);
    e.target.value = '';
  };

  const proof = $('#proof');
  const stage = $('.proof-stage');
  const frame = $('.proof-frame');
  const art = $('#proof-art');
  const slider = $('#divider');
  const confirm = $('#pin-confirm');
  const pin = $('#pin-art');
  const thumb = $('#pin-art canvas');
  const compare = $('#compare-art');
  const views = Array.from(proof.querySelectorAll('[data-mode]'));
  let before = null;
  let after = null;
  let split = .5;
  let mode = 'split';

  // Keep miniPaint's document-level tools and hotkeys outside the modal review.
  for (const dialog of [proof, confirm]) {
    for (const type of ['keydown','keyup','keypress','pointerdown','pointermove','pointerup',
      'mousedown','mousemove','mouseup','touchstart','touchmove','touchend','paste','click','dblclick','drop']) {
      dialog.addEventListener(type, event => {
        event.stopPropagation();
        if (type === 'drop') event.preventDefault();
      });
    }
  }
  function notice(message) {
    const box = proof.open ? proof.querySelector('.pf-notice') : $('#pin-notice');
    box.textContent = message;
    box.hidden = false;
    clearTimeout(box.timer);
    box.timer = setTimeout(() => { box.hidden = true; }, 3300);
  }
  function visibleArtwork() {
    return FileSave.build_save_canvas('PNG', 'All').canvas;
  }
  function setBefore(image) {
    before = image;
    const ctx = thumb.getContext('2d');
    ctx.clearRect(0, 0, thumb.width, thumb.height);
    ctx.drawImage(image, 0, 0, thumb.width, thumb.height);
    thumb.hidden = false;
    pin.classList.add('pinned');
    pin.querySelector('span').textContent = 'Repin before';
    pin.title = 'Replace the pinned Before with the current artwork';
    compare.classList.add('pf-primary');
  }
  function capture() {
    setBefore(visibleArtwork());
    if (proof.open) {
      drawBefore();
      setMode('split');
      notice('Before replaced with the current artwork.');
    } else {
      notice('Before pinned. Make your edits, then choose Compare.');
    }
  }
  function askToPin() {
    $('#pin-title').textContent = before ? 'Replace before?' : 'Pin a before image';
    $('#pin-explanation').textContent = before
      ? 'The current visible artwork will replace your pinned image. The split will stay in place.'
      : 'Pin the visible artwork, edit your canvas, then choose Compare to see what changed.';
    $('#confirm-pin').textContent = before ? 'Replace before' : 'Pin before';
    confirm.showModal();
  }
  pin.onclick = () => before ? askToPin() : capture();
  $('#confirm-pin').onclick = () => {
    confirm.close();
    capture();
  };
  $('#cancel-pin').onclick = () => confirm.close();
  $('#replace-pin').onclick = askToPin;

  // Native JSON keeps all image and vector layers. Ordinary miniPaint ignores
  // this optional top-level field, and its loader still owns the entire edit.
  const saveJSON = FileSave.export_as_json.bind(FileSave);
  FileSave.export_as_json = () => {
    const json = saveJSON();
    if (!before) return json;
    const project = JSON.parse(json);
    project.comparison = {
      before: before.toDataURL('image/png'),
      split,
      transparency: AppConfig.TRANSPARENCY
    };
    return JSON.stringify(project, null, '\t');
  };
  const openJSON = FileOpen.load_json.bind(FileOpen);
  FileOpen.load_json = async data => {
    const project = typeof data === 'string' ? JSON.parse(data) : data;
    const saved = project.comparison;
    await openJSON(project);
    if (saved?.before?.startsWith('data:image/png;base64,')) {
      const picture = new Image();
      picture.src = saved.before;
      await picture.decode();
      const snapshot = document.createElement('canvas');
      snapshot.width = picture.naturalWidth;
      snapshot.height = picture.naturalHeight;
      snapshot.getContext('2d').drawImage(picture, 0, 0);
      split = saved.split;
      setBefore(snapshot);
      if (AppConfig.TRANSPARENCY !== saved.transparency) {
        AppConfig.TRANSPARENCY = saved.transparency;
        FileOpen.Base_gui.prepare_canvas();
        AppConfig.need_render = true;
      }
      notice('Project opened with Before and split restored.');
    }
  };

  function fitReview() {
    if (!after || !proof.open) return;
    const scale = Math.min((stage.clientWidth - 40) / after.width,
      (stage.clientHeight - 76) / after.height);
    frame.style.width = Math.max(1, Math.floor(after.width * scale)) + 'px';
    frame.style.height = Math.max(1, Math.floor(after.height * scale)) + 'px';
    frame.classList.toggle('enlarged', scale >= 1.5);
  }
  new ResizeObserver(fitReview).observe(stage);
  function drawBefore() {
    const aligned = $('#proof-before');
    aligned.width = after.width;
    aligned.height = after.height;
    aligned.getContext('2d').drawImage(before, 0, 0, aligned.width, aligned.height);
  }
  function position(fraction) {
    const px = Math.round(Math.max(0, Math.min(1, fraction)) * after.width);
    split = px / after.width;
    const percent = Number((split * 100).toFixed(1));
    art.style.setProperty('--split', split * 100 + '%');
    slider.setAttribute('aria-valuenow', percent);
    slider.setAttribute('aria-valuetext', percent + '% before, ' + px + ' pixels');
    $('#split-value').textContent = percent + '%  ·  ' + px + ' px';
  }
  function setMode(next) {
    mode = next;
    proof.dataset.view = mode;
    views.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.mode === mode));
    slider.hidden = mode !== 'split';
  }
  views.forEach(btn => btn.onclick = () => setMode(btn.dataset.mode));
  compare.onclick = () => {
    if (!before) return askToPin();
    $('#pin-notice').hidden = true;
    after = visibleArtwork();
    after.id = 'proof-after';
    after.setAttribute('aria-label', 'Current artwork');
    $('#proof-after').replaceWith(after);
    drawBefore();
    $('#art-size').textContent = after.width + ' × ' + after.height + ' px';
    position(split);
    setMode('split');
    proof.showModal();
    fitReview();
    slider.focus();
  };
  $('#back-to-edit').onclick = () => proof.close();
  proof.onclose = () => {
    proof.querySelector('.pf-notice').hidden = true;
    $('#proof-before').width = $('#proof-after').width = 1;
    after = null;
  };

  function movePointer(e) {
    const rect = art.getBoundingClientRect();
    position((e.clientX - rect.left) / rect.width);
  }
  art.onpointerdown = e => {
    if (mode !== 'split' || e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    slider.focus({preventScroll:true});
    art.setPointerCapture(e.pointerId);
    movePointer(e);
  };
  art.onpointermove = e => {
    if (art.hasPointerCapture(e.pointerId)) movePointer(e);
  };
  art.onpointerup = e => {
    if (art.hasPointerCapture(e.pointerId)) {
      movePointer(e);
      art.releasePointerCapture(e.pointerId);
    }
  };
  slider.onkeydown = e => {
    const step = (e.shiftKey ? 10 : 1) / after.width;
    const keys = {ArrowLeft:-step, ArrowDown:-step, ArrowRight:step, ArrowUp:step,
      PageUp:.1, PageDown:-.1, Home:-1, End:1};
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      position(split + keys[e.key]);
    }
  };

  function download(blob, suffix) {
    const link = document.createElement('a');
    const name = AppConfig.layers[0].name.replace(/\.[^.]+$/, '');
    link.download = name + suffix;
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }
  $('#save-project').onclick = () => {
    download(new Blob([FileSave.export_as_json()], {type:'application/json'}), '-project.json');
    notice('Open this JSON to restore layers, Before and split.');
  };
  $('#export-proof').onclick = () => {
    const {width, height} = after;
    const boundary = Math.round(split * width);
    const output = document.createElement('canvas');
    output.width = width;
    output.height = height;
    const ctx = output.getContext('2d');
    // Draw two disjoint regions. Transparent pixels never reveal the other side.
    if (boundary > 0) {
      ctx.drawImage($('#proof-before'), 0, 0, boundary, height, 0, 0, boundary, height);
    }
    const rest = width - boundary;
    if (rest > 0) {
      ctx.drawImage(after, boundary, 0, rest, height, boundary, 0, rest, height);
    }
    output.toBlob(blob => {
      download(blob, '-split.png');
      notice('Split PNG saved · ' + width + ' × ' + height + ' px');
    }, 'image/png');
  };
});
