// Additive miniPaint view. Use the same composite and serializer as File → Export / Save As.
window.addEventListener('load', () => {
  const get = id => document.getElementById(id);
  const proof = get('proof');
  const confirm = get('proof-confirm');
  const paper = get('proof-paper');
  const frame = get('proof-frame');
  const stage = get('proof-stage');
  const slider = get('proof-divider');
  const modes = [...get('proof-modes').querySelectorAll('button')];
  const { FileOpen, FileSave, AppConfig, State } = window;
  const composite = () => FileSave.build_save_canvas('PNG', 'All').canvas;
  const filename = () => AppConfig.layers[0].name.replace(/\.[^.]+$/, '') || 'artwork';
  let before, after, position = 0.5;
  let mode = 'split';
  let drag;
  let feedbackTimer;

  function message(text, delay = 3400) {
    const target = get(proof.open ? 'proof-message' : 'editor-message');
    clearTimeout(feedbackTimer);
    get('proof-message').hidden = get('editor-message').hidden = true;
    target.hidden = false;
    target.textContent = text;
    feedbackTimer = setTimeout(() => { target.hidden = true; }, delay);
  }

  function thumbnail(canvas, image) {
    const ctx = canvas.getContext('2d');
    const scale = Math.min(canvas.width / image.width, canvas.height / image.height);
    const w = image.width * scale;
    const h = image.height * scale;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  }

  function pin(image) {
    before = image;
    thumbnail(get('proof-thumb'), before);
    get('proof-pin').hidden = true;
    get('proof-compare').hidden = false;
  }

  // Use miniPaint’s open handler directly for the toolbar shortcut.
  document.addEventListener('change', event => {
    if (event.target.id === 'file_open') {
      for (const hint of document.querySelectorAll('.alertify-notifier .ajs-success')) {
        if (hint.textContent.includes('drag and drop')) hint.hidden = true;
      }
    }
  }, true);
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.multiple = true;
  picker.accept = 'image/*,.json';
  picker.onchange = event => FileOpen.open_handler(event);
  get('proof-open').onclick = () => {
    picker.value = '';
    picker.click();
  };
  get('proof-pin').onclick = () => {
    const keyboard = document.activeElement === get('proof-pin');
    pin(composite());
    message('Before pinned. Edit, then choose Compare.');
    if (keyboard) get('proof-compare').focus();
  };

  function measure() {
    if (!proof.open) return;
    const scale = Math.min(
      (stage.clientWidth - 48) / after.width,
      (stage.clientHeight - 96) / after.height
    );
    frame.style.width = Math.max(1, after.width * scale) + 'px';
    frame.style.height = Math.max(1, after.height * scale) + 'px';
    frame.classList.toggle('enlarged', scale >= 2);
  }
  new ResizeObserver(measure).observe(stage);

  // Store the boundary between two source columns. The preview and PNG share it.
  function splitColumn() {
    return Math.round(position * after.width);
  }
  function move(column) {
    const col = Math.round(Math.max(0, Math.min(after.width, column)));
    position = col / after.width;
    const percent = +(position * 100).toFixed(1);
    frame.style.setProperty('--cut', (position * 100) + '%');
    get('proof-readout').textContent = percent + '%';
    slider.setAttribute('aria-valuemax', after.width);
    slider.setAttribute('aria-valuenow', col);
    slider.setAttribute('aria-valuetext', percent + '% before, ' + col + ' of ' + after.width + ' pixels');
    slider.title = col + ' px · ' + percent + '% before';
  }
  function view(kind) {
    mode = kind;
    frame.dataset.view = mode;
    slider.hidden = mode !== 'split';
    modes.forEach(b => b.setAttribute('aria-pressed', b.dataset.view === mode));
    const label = mode === 'split' ? 'Before on the left, current artwork on the right'
      : mode === 'before' ? 'Pinned artwork' : 'Current visible artwork';
    paper.setAttribute('aria-label', label);
  }
  function compare() {
    after = composite();
    // Match a resized document without changing the pinned pixels.
    let aligned = before;
    if (before.width !== after.width || before.height !== after.height) {
      aligned = document.createElement('canvas');
      aligned.width = after.width;
      aligned.height = after.height;
      aligned.getContext('2d').drawImage(before, 0, 0, after.width, after.height);
    }
    paper.replaceChildren(aligned, after);
    thumbnail(modes[0].querySelector('canvas'), aligned);
    thumbnail(modes[2].querySelector('canvas'), after);
    get('proof-name').textContent = AppConfig.layers[0].name;
    get('proof-size').textContent = after.width + ' × ' + after.height + ' px';
    get('editor-message').hidden = true;
    view('split');
    move(splitColumn());
    if (!proof.open) proof.showModal();
    measure();
    slider.focus({ preventScroll: true });
  }
  get('proof-compare').onclick = compare;
  modes.forEach(b => b.onclick = () => view(b.dataset.view));
  get('proof-back').onclick = () => proof.close();
  proof.addEventListener('close', () => {
    paper.replaceChildren();
    after = null;
    drag = null;
    get('proof-message').hidden = true;
    get('proof-compare').focus({preventScroll: true});
  });
  get('proof-replace').onclick = () => confirm.showModal();
  get('proof-cancel').onclick = () => confirm.close();
  get('proof-yes').onclick = () => {
    confirm.close();
    pin(after);
    compare();
    message('Before replaced.');
  };

  function dragTo(x) {
    const {left, width} = paper.getBoundingClientRect();
    move((x - left) / width * after.width);
  }
  frame.addEventListener('pointerdown', e => {
    if (mode !== 'split' || !e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    slider.focus({preventScroll: true});
    drag = e.pointerId;
    frame.setPointerCapture(drag);
    frame.classList.add('moving');
    dragTo(e.clientX);
  });
  frame.addEventListener('pointermove', e => {
    if (e.pointerId === drag) dragTo(e.clientX);
  });
  frame.addEventListener('pointerup', e => {
    if (e.pointerId === drag) dragTo(e.clientX);
  });
  frame.addEventListener('lostpointercapture', () => {
    drag = null;
    frame.classList.remove('moving');
  });
  slider.addEventListener('keydown', e => {
    const step = e.shiftKey ? 10 : 1;
    const page = Math.max(1, Math.round(after.width / 10));
    const col = splitColumn();
    const keys = {ArrowLeft: col - step, ArrowDown: col - step, ArrowRight: col + step,
      ArrowUp: col + step, PageUp: col + page, PageDown: col - page, Home: 0, End: after.width};
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      move(keys[e.key]);
    }
  });

  // miniPaint listens on document for tools, shortcuts, canvas drags and paste.
  for (const dialog of [proof, confirm]) {
    for (const name of ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointermove', 'pointerup',
      'mousedown', 'mouseup', 'mousemove', 'touchstart', 'touchend', 'touchmove', 'touchcancel',
      'paste', 'wheel', 'dragover', 'drop']) {
      dialog.addEventListener(name, event => {
        event.stopPropagation();
        if (name === 'drop' || name === 'dragover') event.preventDefault();
      });
    }
  }
  get('proof-tools').addEventListener('keydown', e => {
    if (e.key === ' ') e.stopPropagation();
  });

  function download(blob, name) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  get('proof-export').onclick = () => {
    const output = document.createElement('canvas');
    const w = output.width = after.width;
    const h = output.height = after.height;
    const col = splitColumn();
    const ctx = output.getContext('2d');
    if (col) ctx.drawImage(paper.firstElementChild, 0, 0, col, h, 0, 0, col, h);
    if (col < w) ctx.drawImage(after, col, 0, w - col, h, col, 0, w - col, h);
    const name = filename() + '-split.png';
    output.toBlob(blob => {
      if (!blob) return message('PNG export failed. Try again.');
      download(blob, name);
      message('Split PNG · ' + w + ' × ' + h + ' px · ' + col + ' px before');
    }, 'image/png');
  };

  // Portable proofs are ordinary miniPaint JSON with one extra top-level field.
  // Native Save As stays untouched, including all editable and hidden layers.
  get('proof-save').onclick = () => {
    const project = JSON.parse(FileSave.export_as_json());
    project.proof = { before: before.toDataURL('image/png'), position, transparency: AppConfig.TRANSPARENCY };
    download(new Blob([JSON.stringify(project)], {type:'application/json'}), filename() + '.proof.json');
    message('Layers, Before and split saved. Use Open to resume the proof.', 5200);
  };
  const loadNative = FileOpen.load_json.bind(FileOpen);
  FileOpen.load_json = async data => {
    try {
      const doc = typeof data === 'string' ? JSON.parse(data) : data;
      if (!doc.proof) return await loadNative(doc);
      const { before: src, position: pos, transparency } = doc.proof;
      if (!src.startsWith('data:image/png;') || !Number.isFinite(pos) || pos < 0 || pos > 1 ||
          !doc.info?.width || !doc.info?.height || !doc.layers?.length) {
        throw new Error('Incomplete proof');
      }
      const image = new Image();
      image.src = src;
      await image.decode();
      const ref = document.createElement('canvas');
      ref.width = image.naturalWidth;
      ref.height = image.naturalHeight;
      ref.getContext('2d').drawImage(image, 0, 0);
      await loadNative(doc);
      if (typeof transparency === 'boolean') {
        AppConfig.TRANSPARENCY = transparency;
        FileOpen.Base_gui.render_canvas_background('canvas_minipaint');
      }
      pin(ref);
      position = pos;
      compare();
    } catch (error) {
      message('Could not open the project. Choose a miniPaint or proof JSON file.', 5500);
    }
  };

  // Keep native menus and tools usable on a short touch screen.
  get('redo_button').onclick = () => State.redo();
  // After drawing, Tab goes straight to the contextual proof action.
  const canvas = get('canvas_minipaint');
  canvas.tabIndex = -1;
  canvas.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      get(before ? 'proof-compare' : 'proof-pin').focus();
    }
  });
  // The native colour field redirects focus to its wrapper. Keep one tab stop.
  const color = get('detail_color');
  const field = color.querySelector('input');
  field.tabIndex = -1;
  color.tabIndex = 0;
  color.setAttribute('role', 'button');
  color.setAttribute('aria-label', 'Layer color');
  color.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      field.click();
    }
  });
  const left = get('left_mobile_menu_button'), right = get('mobile_menu_button');
  const tools = get('tools_container'), layers = document.querySelector('.sidebar_right');
  const mobile = matchMedia('(max-width: 700px)');
  left.setAttribute('aria-label', 'Tools');
  right.setAttribute('aria-label', 'Layers and colors');
  right.innerHTML = '<svg aria-hidden="true"><use href="#p-layer"/></svg>';
  const more = get('more-menus');
  const nav = get('main_menu');
  more.addEventListener('click', () => {
    more.setAttribute('aria-expanded', nav.classList.toggle('all-menus'));
  });
  document.addEventListener('click', e => {
    if (!more.contains(e.target) && !e.target.closest('.menu_bar')) {
      nav.classList.remove('all-menus');
      more.setAttribute('aria-expanded','false');
    }
  });
  const sync = () => {
    left.setAttribute('aria-expanded', tools.classList.contains('active'));
    right.setAttribute('aria-expanded', layers.classList.contains('active'));
    const current = tools.querySelector('.active');
    if (current) {
      left.title = 'Tools · ' + current.title;
      left.style.setProperty('--tool-icon', getComputedStyle(current,'::after').backgroundImage);
    }
  };
  for (const [button, other] of [[left, layers], [right, tools]]) {
    button.addEventListener('click', () => {
      other.classList.remove('active');
      sync();
    });
  }
  document.addEventListener('pointerdown', () => { get('editor-message').hidden = true; });
  function closeDrawers() {
    tools.classList.remove('active');
    layers.classList.remove('active');
    sync();
  }
  tools.addEventListener('click', e => {
    if (mobile.matches && e.target.closest('.item')) closeDrawers();
  });
  for (const tool of tools.querySelectorAll('.item')) {
    tool.setAttribute('role','button');
    tool.tabIndex = 0;
    tool.setAttribute('aria-label',tool.title);
    tool.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        tool.click();
      }
    });
  }
  document.addEventListener('click', e => {
    if (mobile.matches && !e.composedPath().some(node => node === tools || node === layers || node === left || node === right)) closeDrawers();
  });
  mobile.addEventListener('change', closeDrawers);
  new MutationObserver(sync).observe(tools, {attributes:true, attributeFilter:['class'], subtree:true});
  sync();
});

