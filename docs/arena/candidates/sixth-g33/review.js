'use strict';

function createGraphReview({editor, engineEl, formatEl, rawEl, shareURLEl, updateState,
                            renderGraph, show_status, panZoom}) {
  const ui = new Map([...document.querySelectorAll('[id]')].map(el => [el.id, el]));
  const $ = id => ui.get(id);
  const root = document.documentElement;
  const compact = matchMedia('(max-width: 780px)');
  const mobileMenu = matchMedia('(max-width: 1250px)');
  const dependencies = editor.getValue();
  const original = $('original-dot').content.textContent;
  const note = $('note');
  const inspector = $('inspector');
  const source = $('editor-pane');
  const preview = $('review-pane');
  let selected = null;
  let notes = new Map();
  let nodes = new Map();
  let directed = true;
  let filterNotes = false;
  let presentation = false;
  let pendingState;
  let shareURL;

  function meta() {
    if (selected === null && !notes.size) return '';
    return LZString.compressToEncodedURIComponent(JSON.stringify({selected, notes: Object.fromEntries(notes)}));
  }

  function restore(encoded) {
    clearTimeout(pendingState);
    const state = encoded ? JSON.parse(LZString.decompressFromEncodedURIComponent(encoded)) : {};
    notes = new Map(Object.entries(state.notes || {}));
    selected = state.selected ?? null;
  }

  function showDOT(show) {
    root.classList.toggle('editor-collapsed', !show);
    const hidePreview = compact.matches && show;
    preview.inert = hidePreview;
    source.inert = !show;
    $('toggle-btn').setAttribute('aria-pressed', String(show));
    $('diagram-btn').setAttribute('aria-pressed', String(!show));
    $('toggle-btn').title = compact.matches ? 'Edit DOT' : (show ? 'Hide DOT' : 'Show DOT');
    if (show) editor.resize(true);
  }

  function menu(show) {
    root.classList.toggle('menu-open', show);
    $('menu').setAttribute('aria-expanded', String(show));
  }

  function expand(show) {
    inspector.classList.toggle('collapsed', !show);
    $('collapse').setAttribute('aria-label', show ? 'Hide details' : 'Show details');
    $('collapse').setAttribute('aria-expanded', String(show));
  }

  function labelRow(name) {
    const n = nodes.get(name);
    const row = document.createElement('button');
    row.className = 'node-row';
    const label = document.createElement('span');
    label.textContent = n?.label || name || '""';
    row.append(label);
    if (n && n.label !== name) {
      const id = document.createElement('code');
      id.textContent = name || '""';
      row.append(id);
    }
    if (notes.has(name)) {
      const marker = document.createElement('i');
      marker.title = 'Has a note';
      row.append(marker);
    }
    row.title = name;
    row.addEventListener('click', () => {
      if ($('list').open) $('list').close();
      choose(name, true);
    });
    return row;
  }

  function connections(id, entries) {
    const section = $(id);
    const box = section.querySelector('div');
    box.replaceChildren();
    section.querySelector('b').textContent = entries.length;
    if (!entries.length) {
      const empty = document.createElement('span');
      empty.className = 'empty';
      empty.textContent = 'None';
      box.append(empty);
    }
    for (const { other, label } of entries) {
      const row = labelRow(other);
      if (label) {
        const edge = document.createElement('small');
        edge.textContent = label;
        row.append(edge);
      }
      box.append(row);
    }
  }

  function markNotes() {
    $('total').textContent = notes.size + (notes.size === 1 ? ' note' : ' notes');
    for (const [name, node] of nodes) {
      if (!node.el) continue;
      const dot = node.el.querySelector('.note-dot');
      if (dot && !notes.has(name)) dot.remove();
      if (!dot && notes.has(name)) {
        const {x, y, width, height} = node.el.getBBox();
        const marker = document.createElementNS('http://www.w3.org/2000/svg','circle');
        marker.setAttribute('class', 'note-dot');
        marker.setAttribute('cx', x + width * .89);
        marker.setAttribute('cy', y + height * .12);
        marker.setAttribute('r', 3.2);
        node.el.append(marker);
      }
    }
    $('note-status').textContent = notes.has(selected) ? 'Added to review' : '';
  }

  function paint() {
    const current = nodes.get(selected);
    for (const [name, node] of nodes) {
      if (!node.el) continue;
      const match = name === selected;
      node.el.classList.toggle('is-selected', match);
      node.el.setAttribute('aria-pressed', String(match));
    }
    for (const path of $('review').querySelectorAll('.edge')) {
      const title = path.querySelector('title')?.textContent;
      path.classList.toggle('from', !!current?.incoming.some(edge => edge.title === title));
      path.classList.toggle('to', !!current?.outgoing.some(edge => edge.title === title));
    }
    $('selected').textContent = current?.label || 'Select a node';
    $('locate').hidden = !current;
    $('locate').textContent = selected || '""';
    $('locate').title = 'Find ' + selected + ' in DOT';
    $('node-id').textContent = current && current.label !== selected ? selected || '""' : '';
    $('choose').title = current ? 'Change node · ' + selected : 'Choose node';
    $('incoming').querySelector('h2 span').textContent = directed ? 'Incoming' : 'Neighbors';
    $('outgoing').hidden = !directed;
    connections('incoming', current?.incoming || []);
    connections('outgoing', current?.outgoing || []);
    note.disabled = !current;
    const value = notes.get(selected) || '';
    if (note.value !== value) note.value = value;
    markNotes();
  }

  function choose(name, reveal = false) {
    if (!nodes.has(name)) return;
    selected = name;
    expand(true);
    paint();
    $('details').scrollTop = 0;
    updateState(true);
    if (reveal) requestAnimationFrame(() => {
      const el = nodes.get(selected)?.el;
      if (!el || !panZoom()) return;
      const rect = el.getBoundingClientRect(), view = $('review').getBoundingClientRect();
      if (rect.left < view.left || rect.right > view.right ||
          rect.top < view.top || rect.bottom > view.bottom) {
        panZoom().panBy({x: view.x + view.width / 2 - rect.x - rect.width / 2,
                         y: view.y + view.height / 2 - rect.y - rect.height / 2});
      }
    });
  }

  function bind(graph) {
    const screen = !!panZoom();
    $('zoom').hidden = !screen;
    $('return').hidden = screen;
    $('view-title').textContent = screen ? 'Diagram' : formatEl.value.toUpperCase() + ' output';
    $('review').classList.toggle('diagram', screen);
    directed = graph.directed;
    nodes = new Map();
    const objects = graph.objects || [];
    for (const {name, label} of objects.slice(graph._subgraph_cnt || 0)) {
      nodes.set(name, {label: label && label !== '\\N' ? label : name || '""', incoming: [], outgoing: []});
    }
    for (const edge of graph.edges || []) {
      const tail = objects[edge.tail].name, head = objects[edge.head].name;
      const title = tail + (edge.tailport ? ':' + edge.tailport : '') + (directed ? '->' : '--') +
                    head + (edge.headport ? ':' + edge.headport : '');
      nodes.get(head)?.incoming.push({other: tail, title, label: edge.label});
      if (directed || head !== tail) {
        nodes.get(tail)?.[directed ? 'outgoing' : 'incoming'].push({other: head, title, label: edge.label});
      }
    }
    for (const el of $('review').querySelectorAll('g.node')) {
      const name = el.querySelector('title')?.textContent;
      const node = nodes.get(name);
      if (!node) continue;
      node.el = el;
      const visible = [...el.querySelectorAll('text')].map(t => t.textContent).join(' ');
      if (visible) node.label = visible;
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', node.label === name ? name : node.label + ' · ' + name);
      let press;
      el.addEventListener('pointerdown', e => { press = {x:e.clientX, y:e.clientY}; });
      el.addEventListener('click', e => {
        e.preventDefault();
        if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) return;
        choose(name);
      });
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          choose(name, true);
        }
      });
    }
    $('counts').textContent = nodes.size + (nodes.size === 1 ? ' node' : ' nodes') + ' · ' +
                              (graph.edges?.length || 0) + (graph.edges?.length === 1 ? ' edge' : ' edges');
    if (!nodes.has(selected)) selected = nodes.keys().next().value ?? null;
    paint();
  }

  function renderList() {
    const results = $('results');
    results.replaceChildren();
    const q = $('filter').value.toLowerCase();
    for (const name of (filterNotes ? notes : nodes).keys()) {
      const node = nodes.get(name);
      const text = notes.get(name) || '';
      if (!(name + ' ' + (node?.label || '') + ' ' + text).toLowerCase().includes(q)) continue;
      const row = labelRow(name);
      if (!node) {
        row.disabled = true;
        row.firstChild.textContent += ' · Removed from DOT';
      }
      if (text) {
        const preview = document.createElement('small');
        preview.textContent = text;
        row.append(preview);
      }
      results.append(row);
    }
    if (!results.children.length) results.textContent = filterNotes && !notes.size ?
      'Select a node and write a note to see it here.' : 'No matching nodes.';
  }

  function list(onlyNotes) {
    filterNotes = onlyNotes;
    $('list-title').textContent = onlyNotes ? 'Review notes' : 'Select a node';
    $('filter').value = '';
    renderList();
    $('list').showModal();
  }

  function openReview({dot, engine = 'dot', notes: saved = {}, selected: id = null}) {
    if (typeof dot !== 'string' || ![...engineEl.options].some(o => o.value === engine) ||
        !saved || typeof saved !== 'object' || !Object.values(saved).every(t => typeof t === 'string')) {
      throw new Error('Choose a Graphviz review JSON file or DOT source.');
    }
    clearTimeout(pendingState);
    updateState(true);
    notes = new Map(Object.entries(saved));
    selected = id;
    engineEl.value = engine;
    formatEl.value = 'svg';
    rawEl.checked = false;
    expand(true);
    if (compact.matches) showDOT(false);
    editor.session.setValueAndRenderGraphImmediately(dot);
  }

  function populateLink() {
    shareURL.hash = $('include').checked ? '#review=' + meta() : '';
    shareURLEl.value = shareURL.href;
    $('copy-message').textContent = $('include').checked ?
      'Open the link on another device to continue.' : 'This link includes the graph and layout engine.';
  }

  function share(url) {
    shareURL = url;
    $('include').checked = true;
    populateLink();
    $('share-dialog').showModal();
    shareURLEl.focus();
    shareURLEl.select();
  }

  function init(params) {
    presentation = params.has('presentation');
    root.classList.toggle('presentation', presentation);
    showDOT(!presentation && !compact.matches);
    compact.addEventListener('change', () => showDOT(!presentation && !compact.matches));
    $('about').onclick = () => $('about-dialog').showModal();
    $('locate').onclick = () => {
      editor.focus();
      editor.find(selected || '""', {caseSensitive:true, wrap:true, regExp:false, wholeWord:false});
    };
    $('review').addEventListener('click', e => {
      if (e.target.closest('a')?.hasAttribute('href') || e.target.closest('a')?.hasAttribute('xlink:href')) e.preventDefault();
    });
    $('toggle-btn').onclick = () => showDOT(compact.matches || root.classList.contains('editor-collapsed'));
    $('diagram-btn').onclick = () => showDOT(false);
    $('menu').onclick = () => menu(!root.classList.contains('menu-open'));
    document.addEventListener('click', e => {
      if (!mobileMenu.matches || e.target.closest('#menu')) return;
      if (!e.target.closest('#options') || e.target.closest('button,a')) menu(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !e.defaultPrevented && e.target.matches('.ace_text-input')) {
        if (compact.matches) $('diagram-btn').focus();
        else (nodes.get(selected)?.el || $('choose')).focus();
      }
      if (e.key === 'Escape' && root.classList.contains('menu-open')) {
        menu(false);
        $('menu').focus();
      }
    });
    for (const dialog of document.querySelectorAll('dialog')) {
      dialog.querySelector('.close').onclick = () => dialog.close();
      dialog.addEventListener('click', e => {
        const bounds = dialog.getBoundingClientRect();
        if (e.target === dialog && (e.clientX < bounds.left || e.clientX > bounds.right ||
            e.clientY < bounds.top || e.clientY > bounds.bottom)) dialog.close();
      });
    }
    for (const button of document.querySelectorAll('[data-command]')) {
      button.onclick = () => {
        editor.focus();
        editor.execCommand(button.dataset.command);
      };
    }
    $('minus').onclick = () => panZoom()?.zoomOut();
    $('plus').onclick = () => panZoom()?.zoomIn();
    $('fit').onclick = () => panZoom()?.resize().fit().center();
    $('return').onclick = () => {
      formatEl.value = 'svg';
      rawEl.checked = false;
      renderGraph();
    };
    $('choose').onclick = () => list(false);
    $('notes').onclick = () => list(true);
    $('filter').oninput = renderList;
    $('collapse').onclick = () => expand(inspector.classList.contains('collapsed'));
    note.oninput = () => {
      if (selected === null) return;
      if (note.value) notes.set(selected, note.value);
      else notes.delete(selected);
      markNotes();
      clearTimeout(pendingState);
      pendingState = setTimeout(() => updateState(true), 140);
    };
    note.addEventListener('change', () => {
      clearTimeout(pendingState);
      updateState(true);
    });
    $('examples').onclick = () => $('examples-dialog').showModal();
    for (const id of ['original','dependencies']) {
      $(id).onclick = () => {
        $('examples-dialog').close();
        openReview({dot: id === 'original' ? original : dependencies});
      };
    }
    $('save').onclick = () => {
      const snapshot = {dot: editor.getValue(), engine: engineEl.value, selected, notes: Object.fromEntries(notes)};
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], {type:'application/json'}));
      a.download = 'graphviz-review.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    $('open').onclick = () => $('file').click();
    $('file').onchange = async () => {
      const file = $('file').files[0];
      if (!file) return;
      try {
        const text = await file.text();
        openReview(/\.(gv|dot)$/i.test(file.name) ? {dot:text} : JSON.parse(text));
      } catch {
        show_status('Choose a review JSON, .dot or .gv file.', 4000);
      } finally {
        $('file').value = '';
      }
    };
    $('include').onchange = populateLink;
    shareURLEl.onclick = () => shareURLEl.select();
    $('copy').onclick = async () => {
      let copied;
      try {
        await navigator.clipboard.writeText(shareURLEl.value);
        copied = true;
      } catch {
        shareURLEl.focus();
        shareURLEl.select();
        copied = document.execCommand('copy');
      }
      $('copy-message').textContent = copied ? 'Link copied' : 'Select the link and copy it.';
    };
  }
  return {bind, init, meta, restore, share};
}
