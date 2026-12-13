'use strict';

function createReview({ editor, engineEl, formatEl, rawEl, copyToClipboard, zoom, resizeSVG, renderGraph }) {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const phone = matchMedia('(max-width: 760px)');
  const compact = matchMedia('(max-width: 1180px)');
  const dependencies = editor.getValue();
  const original = $('original-example').content.textContent;
  const note = $('note');
  const picker = $('node-select');
  const sample = $('examples').querySelector('select');
  const session = editor.getSession();
  const params = new URLSearchParams(location.search);
  const presentation = params.has('presentation');
  let view, noticeTimer, model = new Map(), selected = null, notes = new Map();
  let populated = false;
  let lastContent = null;
  let suppressHistory = false;

  function announce(message) {
    clearTimeout(noticeTimer);
    $('notice').textContent = message;
    noticeTimer = setTimeout(() => $('notice').textContent = '', 4000);
  }

  // A view change leaves both native instances, the Ace selection and its undo stack intact.
  function setView(name) {
    if (phone.matches && name === 'split') name = 'diagram';
    view = name;
    root.dataset.view = name;
    root.classList.toggle('editor-collapsed', name === 'diagram');
    $('editor-pane').inert = name === 'diagram';
    $('review-pane').inert = name === 'dot';
    for (const button of document.querySelectorAll('[data-view]')) {
      if (button !== root) button.setAttribute('aria-pressed', String(button.dataset.view === name));
    }
    requestAnimationFrame(() => { resizeSVG(); editor.resize(true); });
  }
  for (const button of document.querySelectorAll('button[data-view]')) {
    button.addEventListener('click', () => setView(button.dataset.view));
  }
  phone.addEventListener('change', () => setView(view));
  setView(phone.matches || presentation ? 'diagram' : 'split');
  if (presentation) root.classList.add('presenting');
  $('splitter').addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
    event.preventDefault();
    const width = $('editor-pane').clientWidth + (event.key === 'ArrowRight' ? 32 : -32);
    root.style.setProperty('--editor-width', event.key === 'Home' ? '40%' : width + 'px');
  });

  // Mobile options are the same engine, format and export controls used at a desk.
  function menu(open) {
    $('options').classList.toggle('open', open);
    $('more').setAttribute('aria-expanded', String(open));
    if (open) $('more').setAttribute('aria-label', 'Close options');
    else $('more').setAttribute('aria-label', 'More options');
  }
  $('more').onclick = () => menu(!$('options').classList.contains('open'));
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('#more,#options')) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('options').classList.contains('open')) {
      menu(false);
      $('more').focus();
    }
  });
  compact.addEventListener('change', () => menu(false));
  $('options').addEventListener('change', e => {
    menu(false);
    if ((e.target === formatEl || e.target === rawEl) && view === 'dot') setView('diagram');
  });
  $('options').addEventListener('click', e => {
    if (e.target.closest('a,button')) menu(false);
  });
  for (const [id, cmd] of Object.entries({undo:'undo', redo:'redo', search:'find', settings:'showSettingsMenu'})) {
    $(id).onclick = () => {
      editor.focus();
      editor.execCommand(cmd);
    };
  }
  // Let touch users dismiss the native Ace preferences without a hardware Escape key.
  new MutationObserver(() => {
    const panel = $('ace_settingsmenu');
    if (!panel || panel.querySelector('.finish')) return;
    const done = document.createElement('button');
    done.className = 'finish';
    done.textContent = 'Done';
    done.onclick = () => panel.parentElement.querySelector('.ace_closeButton').click();
    panel.prepend(done);
  }).observe(document.body, {childList:true});
  $('zoom-in').onclick = () => zoom()?.zoomIn();
  $('zoom-out').onclick = () => zoom()?.zoomOut();
  $('zoom-fit').onclick = () => zoom()?.resize().fit().center();
  $('collapse').onclick = () => {
    collapse(!$('inspector').classList.contains('folded'));
  };
  function collapse(fold) {
    $('inspector').classList.toggle('folded', fold);
    $('collapse').setAttribute('aria-expanded', String(!fold));
    $('collapse').title = fold ? 'Expand review' : 'Collapse review';
    $('collapse').setAttribute('aria-label', $('collapse').title);
  }

  function metadata() {
    return { selected, notes: Object.fromEntries(notes) };
  }
  function encode() {
    return LZString.compressToEncodedURIComponent(JSON.stringify(metadata()));
  }
  function persist(graphChanged = false) {
    if (presentation || !populated) return;
    const content = encodeURIComponent(editor.getValue());
    const url = new URL(location.href);
    for (const key of ['url', 'raw', 'compressed']) url.searchParams.delete(key);
    url.searchParams.set('engine', engineEl.value);
    if (url.searchParams.has('format')) url.searchParams.set('format', formatEl.value);
    if (selected !== null || notes.size) url.searchParams.set('review', encode());
    else url.searchParams.delete('review');
    url.hash = content;
    const push = graphChanged && lastContent !== null && lastContent !== content && !suppressHistory;
    history[push ? 'pushState' : 'replaceState']({content,engine:engineEl.value}, '', url);
    lastContent = content;
    suppressHistory = false;
  }
  function loadMetadata(data) {
    notes = new Map(Object.entries(data.notes || {}));
    selected = data.selected ?? null;
  }
  function restore(query) {
    if (query.has('review')) {
      try {
        loadMetadata(JSON.parse(LZString.decompressFromEncodedURIComponent(query.get('review'))));
      } catch {
        loadMetadata({});
        announce('Could not read the notes in this link.');
      }
    } else {
      const isSample = !presentation && !location.hash && !['raw','compressed','url'].some(key => query.has(key));
      loadMetadata({selected:isSample ? 'records' : null});
    }
  }
  window.onpopstate = event => {
    if (event.state?.content === undefined) return;
    suppressHistory = true;
    restore(new URLSearchParams(location.search));
    engineEl.value = event.state.engine;
    session.setValueAndRenderGraphImmediately(decodeURIComponent(event.state.content));
  };

  function share() {
    const count = notes.size;
    $('share-details').textContent = 'Includes the DOT graph, ' + engineEl.value + ' layout, selected node and ' + count + (count === 1 ? ' note.' : ' notes.');
    $('copy-link').textContent = 'Copy link';
    $('share-dialog').showModal();
    $('shareurl').select();
  }
  $('shareurl').onclick = e => e.target.select();
  $('copy-link').onclick = async () => {
    const text = $('shareurl').value;
    try {
      await navigator.clipboard.writeText(text);
      $('copy-link').textContent = 'Copied';
    } catch {
      $('shareurl').select();
      $('copy-link').textContent = document.execCommand('copy') ? 'Copied' : 'Select link';
    }
  };
  $('save-review').onclick = () => {
    const data = { type:'graphviz-review', version:1, dot:editor.getValue(), engine:engineEl.value, ...metadata() };
    const file = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
    const download = document.createElement('a');
    download.href = URL.createObjectURL(file);
    download.download = 'graphviz-review.json';
    download.click();
    setTimeout(() => URL.revokeObjectURL(download.href), 1000);
  };
  function openReview(data) {
    loadMetadata(data);
    engineEl.value = data.engine;
    formatEl.value = 'svg';
    rawEl.checked = false;
    collapse(false);
    if (view === 'dot') setView('diagram');
    session.setValueAndRenderGraphImmediately(data.dot);
  }
  $('open-review').onclick = () => $('review-file').click();
  $('review-file').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.type !== 'graphviz-review' || typeof data.dot !== 'string' ||
          ![...engineEl.options].some(o => o.value === data.engine) ||
          !data.notes || !Object.values(data.notes).every(v => typeof v === 'string')) {
        throw Error('Unexpected file format');
      }
      openReview(data);
      announce('Opened ' + file.name);
    } catch {
      announce('Choose a Graphviz review JSON file. Your current review is unchanged.');
    }
    e.target.value = '';
  };
  sample.onchange = () => {
    const useOriginal = sample.value === 'process';
    openReview({dot:useOriginal ? original : dependencies, engine:'dot', selected:useOriginal ? 'start' : 'records'});
  };

  function countNotes() {
    const n = notes.size;
    $('note-count').textContent = n + (n === 1 ? ' note' : ' notes');
  }
  function nameFor(node) {
    return node.label === node.id ? node.id : node.label + ' · ' + node.id;
  }
  function updateNoteFlag(id) {
    const node = model.get(id);
    if (!node) return;
    const has = notes.has(id);
    node.option.text = (has ? '● ' : '') + nameFor(node);
    node.el?.classList.toggle('annotated', has);
  }
  note.oninput = () => {
    if (!model.has(selected)) return;
    if (note.value.length) notes.set(selected, note.value);
    else notes.delete(selected);
    updateNoteFlag(selected);
    countNotes();
    persist();
  };
  picker.onchange = () => choose(picker.value);
  function choose(id) {
    const opensInspector = $('inspector').matches('.empty, .folded');
    selected = id;
    collapse(false);
    inspect();
    persist();
    if (opensInspector && zoom()) {
      resizeSVG();
      zoom().resize().fit().center();
      return;
    }
    const box = model.get(id)?.el?.getBoundingClientRect();
    const frame = $('review').getBoundingClientRect();
    if (box && (box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom)) {
      zoom().panBy({x:frame.left+frame.width/2-box.left-box.width/2, y:frame.top+frame.height/2-box.top-box.height/2});
    }
  }
  function showNeighbors(direction, ids) {
    const list = $(direction);
    list.replaceChildren();
    $(direction === 'incoming' ? 'in-count' : 'out-count').textContent = ids.size;
    if (!ids.size) list.textContent = 'None';
    for (const id of ids) {
      const node = model.get(id);
      const button = document.createElement('button');
      const label = document.createElement('span');
      label.textContent = node.label;
      button.append(label);
      if (node.label !== id) {
        const code = document.createElement('code');
        code.textContent = id;
        button.append(code);
      }
      button.title = nameFor(node);
      button.onclick = () => { choose(id); picker.focus({preventScroll:true}); };
      list.append(button);
    }
  }
  function inspect() {
    const node = model.get(selected);
    $('inspector').classList.toggle('empty', !node);
    $('label').textContent = node?.label || (model.size ? 'Select a node' : 'No nodes');
    $('node-id').textContent = node?.id ?? '';
    $('collapse').disabled = !node;
    picker.selectedIndex = node ? node.option.index : 0;
    note.disabled = !node;
    const text = notes.get(selected) ?? '';
    if (note.value !== text) note.value = text;
    countNotes();
    const incoming = node?.incoming || new Set();
    const outgoing = node?.outgoing || new Set();
    showNeighbors('incoming', incoming);
    showNeighbors('outgoing', outgoing);
    for (const [id, obj] of model) {
      if (!obj.el) continue;
      obj.el.setAttribute('aria-pressed', String(id === selected));
      obj.el.classList.toggle('neighbor', incoming.has(id) || outgoing.has(id));
    }
    const related = new Set();
    for (const id of incoming) related.add(id+'->'+selected);
    for (const id of outgoing) related.add(selected+'->'+id);
    for (const edge of $('review').querySelectorAll('g.edge')) {
      edge.classList.toggle('related', related.has(edge.querySelector('title')?.textContent));
    }
  }

  // Graphviz's _gvid values bind edges even when IDs contain quotes, ports or arrows.
  function render(data) {
    const elements = new Map([...$('review').querySelectorAll('g.node')].map(el => [el.querySelector('title')?.textContent, el]));
    const byIndex = new Map();
    model = new Map();
    picker.replaceChildren(new Option('Select a node',''));
    picker.options[0].disabled = true;
    for (const item of (data.objects || []).slice(data._subgraph_cnt || 0)) {
      const id = item.name;
      const el = elements.get(id);
      const label = (el && [...el.querySelectorAll('text')].map(t=>t.textContent).join(' ')) ||
        (item.label && item.label !== '\\N' ? item.label : id);
      const option = new Option('', id);
      const node = {id, label, el, option, incoming:new Set(), outgoing:new Set()};
      byIndex.set(item._gvid, node);
      model.set(id, node);
      picker.add(option);
      updateNoteFlag(id);
      if (!el) continue;
      el.dataset.id = id;
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', nameFor(node));
      el.addEventListener('click', e => {
        if (!e.target.closest('a[href]')) choose(id);
      });
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          choose(id);
        }
      });
    }
    for (const edge of data.edges || []) {
      const tail = byIndex.get(edge.tail), head = byIndex.get(edge.head);
      if (!tail || !head) continue;
      tail.outgoing.add(head.id);
      head.incoming.add(tail.id);
      if (!data.directed) {
        head.outgoing.add(tail.id);
        tail.incoming.add(head.id);
      }
    }
    populated = true;
    root.classList.remove('invalid');
    const total = data.edges?.length || 0;
    $('summary').textContent = model.size + (model.size === 1 ? ' node' : ' nodes') + ' · ' + total + (total === 1 ? ' edge' : ' edges');
    sample.value = editor.getValue() === dependencies ? 'dependencies' : editor.getValue() === original ? 'process' : 'current';
    if (selected !== null && !model.has(selected)) selected = null;
    inspect();
  }
  function failed() {
    root.classList.add('invalid');
    $('summary').textContent = 'Check the DOT source';
  }
  return { render, failed, restore, share, encode, persist };
}
