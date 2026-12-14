// miniPaint proof view. All editable data and history stay with the original editor.
window.addEventListener('load', () => {
  const byId = id => document.getElementById('proof-' + id);
  const actions = byId('actions');
  const review = document.getElementById('proof');
  const question = byId('question');
  const stage = byId('stage');
  const art = byId('art');
  const image = byId('image');
  const divider = byId('divider');
  const modes = byId('modes').querySelectorAll('button');
  const context = image.getContext('2d');
  let pinned = null;
  let current = null;
  let fraction = 0.5;
  let mode = 'split';
  let dragId = null;
  let timer;

  function notify(text, duration = 3000) {
    const status = review.open ? byId('message') : byId('status');
    clearTimeout(timer);
    byId('status').textContent = byId('message').textContent = '';
    status.hidden = false;
    status.textContent = text;
    timer = setTimeout(() => { status.textContent = ''; }, duration);
  }

  document.addEventListener('pointerdown', () => {
    byId('status').hidden = byId('message').hidden = true;
  }, true);

  // Use exactly the renderer used by File > Export, independently of editor zoom and selection.
  function visibleArtwork() {
    return FileSave.build_save_canvas('PNG', 'All').canvas;
  }

  function setPin(canvas) {
    pinned = canvas;
    byId('pin').hidden = true;
    byId('review').hidden = false;
    const thumb = byId('thumb');
    const ctx = thumb.getContext('2d');
    const ratio = Math.min(thumb.width / canvas.width, thumb.height / canvas.height);
    const w = canvas.width * ratio, h = canvas.height * ratio;
    ctx.clearRect(0, 0, thumb.width, thumb.height);
    ctx.drawImage(canvas, (thumb.width - w) / 2, (thumb.height - h) / 2, w, h);
  }

  function layout() {
    if (!review.open) return;
    const scale = Math.min(8, (stage.clientWidth - 48) / image.width, (stage.clientHeight - 96) / image.height);
    art.style.width = Math.max(1, image.width * scale) + 'px';
    image.style.imageRendering = scale > 1 ? 'pixelated' : 'auto';
    art.style.height = Math.max(1, image.height * scale) + 'px';
  }
  new ResizeObserver(layout).observe(stage);

  // Draw disjoint source regions. A transparent After pixel must never show Before.
  // This same canvas is both the preview and the clean, original-resolution PNG.
  function render() {
    const w = image.width, h = image.height;
    const cut = Math.round(fraction * w);
    const x = mode === 'before' ? w : mode === 'after' ? 0 : cut;
    context.clearRect(0, 0, w, h);
    if (x > 0) context.drawImage(pinned, 0, 0, x, h, 0, 0, x, h);
    if (x < w) context.drawImage(current, x, 0, w - x, h, x, 0, w - x, h);
    const percent = Math.round(100 * cut / w);
    divider.style.left = (100 * cut / w) + '%';
    divider.setAttribute('aria-valuenow', String(percent));
    divider.setAttribute('aria-valuetext', percent + '% before, ' + cut + ' of ' + w + ' pixels');
    divider.querySelector('output').textContent = percent + '%';
  }

  function setMode(next) {
    mode = next;
    const source = next === 'before' ? pinned : current;
    if (image.width !== source.width || image.height !== source.height) {
      image.width = source.width;
      image.height = source.height;
      layout();
    }
    byId('size').textContent = image.width + ' × ' + image.height + ' px';
    art.dataset.view = mode;
    divider.hidden = mode !== 'split';
    for (const button of modes) button.setAttribute('aria-pressed', button.dataset.view === mode);
    render();
  }

  function openReview() {
    current = visibleArtwork();
    const name = AppConfig.layers[0].name.replace(/\.[^.]+$/, '') || 'Artwork';
    byId('name').textContent = name;
    byId('status').textContent = byId('message').textContent = '';
    setMode('split');
    review.showModal();
    layout();
    divider.focus({preventScroll: true});
  }

  byId('back').onclick = () => review.close();
  review.addEventListener('close', () => {
    current = null;
    image.width = image.height = 1;
    byId('review').focus({preventScroll: true});
  });
  byId('open').onclick = () => FileOpen.open_file();
  byId('pin').onclick = () => {
    setPin(visibleArtwork());
    notify('Before pinned. Edit, then choose Compare.');
    byId('review').focus({preventScroll: true});
  };
  byId('review').onclick = openReview;
  for (const button of modes) button.onclick = () => setMode(button.dataset.view);
  byId('replace').onclick = () => {
    question.returnValue = '';
    question.showModal();
  };
  question.addEventListener('close', () => {
    if (question.returnValue !== 'replace') return;
    setPin(visibleArtwork());
    review.close();
    notify('Before updated.');
  });

  function moveTo(pixel) {
    const next = Math.max(0, Math.min(1, Math.round(pixel) / image.width));
    if (next === fraction) return;
    fraction = next;
    render();
  }
  function drag(event) {
    const bounds = image.getBoundingClientRect();
    moveTo((event.clientX - bounds.left) * image.width / bounds.width);
  }
  art.addEventListener('pointerdown', event => {
    if (mode !== 'split' || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    dragId = event.pointerId;
    art.setPointerCapture(dragId);
    divider.focus({preventScroll: true});
    drag(event);
  });
  art.addEventListener('pointermove', event => {
    if (event.pointerId === dragId) drag(event);
  });
  art.addEventListener('pointerup', event => {
    if (event.pointerId === dragId) drag(event);
  });
  art.addEventListener('lostpointercapture', () => { dragId = null; });
  divider.addEventListener('keydown', event => {
    const position = Math.round(fraction * image.width);
    const step = event.shiftKey ? 10 : 1;
    const page = Math.max(1, Math.round(image.width / 10));
    const targets = {
      Home: 0, End: image.width, ArrowLeft: position - step, ArrowRight: position + step,
      ArrowUp: position + step, ArrowDown: position - step, PageUp: position + page, PageDown: position - page
    };
    if (Object.hasOwn(targets, event.key)) {
      event.preventDefault();
      moveTo(targets[event.key]);
    }
  });

  // miniPaint listens for painting, selection and tool shortcuts on document.
  // Keep all review gestures inside the modal. Native Tab, Enter and Escape still work.
  for (const name of ['keydown','keyup','pointerdown','pointermove','pointerup','mousedown',
    'mousemove','mouseup','touchstart','touchmove','touchend','wheel','paste','click','drop']) {
    review.addEventListener(name, event => {
      event.stopPropagation();
      if (name === 'drop') event.preventDefault();
    });
  }
  actions.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
  });

  function download(blob, ending) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = byId('name').textContent + ending;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  byId('png').onclick = () => {
    setMode('split');
    image.toBlob(blob => {
      if (!blob) return notify('Could not create PNG.');
      download(blob, '-split.png');
      notify('Split PNG exported at ' + byId('size').textContent + '.');
    }, 'image/png');
  };

  // A normal miniPaint JSON document with one extra field for this view.
  // Ordinary File > Save As stays untouched. File > Open handles both formats.
  byId('project').onclick = () => {
    const project = JSON.parse(FileSave.export_as_json());
    project.comparison = {
      before: pinned.toDataURL('image/png'),
      split: fraction,
      transparent: AppConfig.TRANSPARENCY
    };
    download(new Blob([JSON.stringify(project)], {type: 'application/json'}), '-comparison.json');
    notify('Layers, Before and split saved. Use Open file to resume.', 5000);
  };

  const openJSON = FileOpen.load_json.bind(FileOpen);
  FileOpen.load_json = async function(data, ...args) {
    const project = typeof data === 'string' ? JSON.parse(data) : data;
    const saved = project.comparison;
    if (typeof saved?.before !== 'string' || !saved.before.startsWith('data:image/png;base64,')) {
      return openJSON(project, ...args);
    }
    const before = new Image();
    before.src = saved.before;
    await before.decode();
    if (typeof saved.transparent === 'boolean') AppConfig.TRANSPARENCY = saved.transparent;
    await openJSON(project, ...args);
    const canvas = document.createElement('canvas');
    canvas.width = before.naturalWidth;
    canvas.height = before.naturalHeight;
    canvas.getContext('2d').drawImage(before, 0, 0);
    setPin(canvas);
    fraction = saved.split;
    notify('Comparison restored. Choose Compare to see the split.');
  };

  // Make the existing mobile palettes usable without covering the canvas after tool selection.
  const tools = document.querySelector('.sidebar_left');
  const panels = document.querySelector('.sidebar_right');
  document.getElementById('mobile_menu_button').addEventListener('click', () => tools.classList.remove('active'));
  document.getElementById('left_mobile_menu_button').addEventListener('click', () => panels.classList.remove('active'));
  tools.addEventListener('click', event => {
    if (event.target.closest('.item')) tools.classList.remove('active');
  });
});
