(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  function part(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  const dialog = $('versions');
  const review = $('import-review');
  const nameInput = $('version-name');
  const history = $('history');
  const comparison = $('diff');
  const narrow = matchMedia('(max-width: 740px)');
  const store = 'markdown-editor.versions';
  let versions = [];
  let selection = null;
  let pendingFile = null;

  // Browser Save owns "content". The version store holds only the ordered snapshots.
  function readVersions() {
    return JSON.parse(localStorage.getItem(store) || '[]');
  }

  function writeVersions(records, error) {
    try {
      localStorage.setItem(store, JSON.stringify(records));
      versions = records;
      return true;
    } catch {
      error.textContent = 'Could not save versions. Free some browser storage and try again.';
      return false;
    }
  }

  function versionCount(n) {
    return n + (n === 1 ? ' version' : ' versions');
  }

  function label(index) {
    return '#' + (index + 1) + ' ' + versions[index].name;
  }

  // Hirschberg's algorithm keeps line alignment exact with two rolling rows.
  // The result is an ordered sequence of old, new and unchanged lines.
  function compare(before, after) {
    const a = before === '' ? [] : before.split('\n');
    const b = after === '' ? [] : after.split('\n');
    const rows = [];
    const match = (i,j) => rows.push({kind:'same', old:i+1, current:j+1, line:a[i]});
    const remove = i => rows.push({kind:'removed', old:i+1, line:a[i]});
    const add = j => rows.push({kind:'added', current:j+1, line:b[j]});

    function lengths(start, end, offset, width, step) {
      let prev = new Uint32Array(width + 1);
      let now = new Uint32Array(width + 1);
      for (let i = start; i !== end; i += step) {
        for (let j = 0; j < width; j++) {
          now[j + 1] = a[i] === b[offset + j * step]
            ? prev[j] + 1 : Math.max(now[j], prev[j+1]);
        }
        [now, prev] = [prev, now];
      }
      return prev;
    }

    function align(i, end, j, limit) {
      while (i < end && j < limit && a[i] === b[j]) match(i++, j++);
      let tail = 0;
      while (i < end && j < limit && a[end-1] === b[limit-1]) {
        end--; limit--; tail++;
      }
      if (i === end || j === limit) {
        while (i < end) remove(i++);
        while (j < limit) add(j++);
      } else if (i + 1 === end) {
        const at = b.indexOf(a[i], j);
        if (at >= j && at < limit) {
          while (j < at) add(j++);
          match(i, j++);
        } else remove(i);
        while (j < limit) add(j++);
      } else {
        const mid = (i + end) >> 1;
        const width = limit - j;
        const left = lengths(i,mid,j,width,1);
        const right = lengths(end-1,mid-1,limit-1,width,-1);
        let cut = 0;
        for (let k = 1; k <= width; k++) {
          if (left[k] + right[width-k] > left[cut] + right[width-cut]) cut = k;
        }
        align(i, mid, j, j + cut);
        align(mid, end, j + cut, limit);
      }
      for (let k = 0; k < tail; k++) match(end + k, limit + k);
    }

    align(0,a.length,0,b.length);
    return rows;
  }

  // Emphasize the changed span without splitting non-BMP characters.
  function emphasize(cell, line, other) {
    if (other === undefined) {
      cell.textContent = line;
      return;
    }
    const a = Array.from(line), b = Array.from(other);
    let start = 0, end = a.length, otherEnd = b.length;
    while (start < end && start < otherEnd && a[start] === b[start]) start++;
    while (end > start && otherEnd > start && a[end-1] === b[otherEnd-1]) {
      end--; otherEnd--;
    }
    cell.append(a.slice(0,start).join(''), part('mark','',a.slice(start,end).join('')), a.slice(end).join(''));
  }

  let changes = [];
  let changeIndex = -1;
  function jump(step) {
    changeIndex = (changeIndex + step + changes.length) % changes.length;
    const first = changes[changeIndex];
    if (getComputedStyle(comparison).overflowY === 'visible') first.scrollIntoView({block:'center'});
    else comparison.scrollTop = first.offsetTop - Math.min(comparison.clientHeight * .24, 75);
    $('jump').title = 'Change ' + (changeIndex + 1) + ' of ' + changes.length;
  }

  function paintRows(before, draft) {
    const rows = compare(before, draft);
    const lastBefore = before.split('\n').length;
    const lastDraft = draft.split('\n').length;
    const fragment = document.createDocumentFragment();
    changes = [];
    let minus = 0, plus = 0;
    for (let i = 0; i < rows.length;) {
      let end = i + 1;
      if (rows[i].kind !== 'same') {
        while (end < rows.length && rows[end].kind !== 'same') end++;
      }
      const removed = [], added = [];
      for (let j = i; j < end; j++) {
        if (rows[j].kind === 'removed') removed.push(rows[j].line);
        if (rows[j].kind === 'added') added.push(rows[j].line);
      }
      plus += added.length;
      minus += removed.length;
      let r = 0, s = 0;
      for (let j = i; j < end; j++) {
        const entry = rows[j];
        const changed = entry.kind !== 'same';
        const tr = part('div', 'diff-line ' + entry.kind);
        if (changed && j === i) changes.push(tr);
        const old = part('span', 'old-number', entry.old || '');
        const current = part('span', 'draft-number', entry.current || '');
        const sign = part('span', 'sign', changed ? entry.old ? '−' : '+' : '');
        if (changed) sign.setAttribute('aria-label', entry.old ? 'Removed' : 'Added');
        const line = part('code');
        const other = !changed ? undefined : entry.old ? added[r++] : removed[s++];
        emphasize(line,entry.line,other);
        if (changed && entry.line === '') {
          const full = entry.old ? before : draft;
          const n = entry.old || entry.current;
          const last = full.endsWith('\n') && n === (entry.old ? lastBefore : lastDraft);
          line.append(part('em', 'invisible', last ? 'Final newline' : 'Blank line'));
        } else if (changed && /[ \t]+$/.test(entry.line)) {
          const whitespace = entry.line.match(/[ \t]+$/)[0];
          const symbols = whitespace.replace(/ /g,'·').replace(/\t/g,'→');
          const marker = part('em','invisible',symbols);
          marker.title = 'Trailing whitespace';
          line.append(marker);
        }
        tr.append(old,current,sign,line);
        fragment.append(tr);
      }
      i = end;
    }
    if (!rows.length) fragment.append(part('p','empty','Empty draft'));
    comparison.replaceChildren(fragment);
    $('jump').hidden = changes.length < 2;
    $('restore').hidden = !changes.length;
    if (changes.length) {
      $('stats').replaceChildren(part('span','deleted-count','−' + minus + ' removed'),
                                  part('span','inserted-count','+' + plus + ' added'));
      changeIndex = -1;
      jump(1);
    } else {
      $('stats').replaceChildren(part('span','inserted-count','✓ Matches current draft'));
      comparison.scrollTop = 0;
    }
  }

  function select(index, openDetail) {
    const record = versions[index];
    selection = record.id;
    for (const button of history.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', button.dataset.id === selection);
    }
    if (openDetail && narrow.matches) dialog.classList.add('detail');
    $('compared-name').replaceChildren(part('span','sequence','#' + (index+1)),
      part('bdi','',record.name),part('span','draft-label','→ Current draft'));
    $('restore').setAttribute('aria-label','Restore ' + label(index));
    paintRows(record.text, editor.getValue());
    if (openDetail && narrow.matches) $('compared-name').focus({preventScroll:true});
  }

  function summary(record,draft) {
    const text = record.text;
    if (text === draft) return '✓ Matches current draft';
    if (!text) return 'Empty document';
    const lines = text.split('\n');
    // Same-name saves are easiest to distinguish at their first differing line.
    const sibling = versions.find(item => item.name === record.name && item.text !== text);
    const compareTo = (sibling ? sibling.text : draft).split('\n');
    const changed = lines.findIndex((line,i) => line !== compareTo[i]);
    if (changed === -1) return 'Ends at line ' + lines.length;
    return 'L' + (changed + 1) + '  ' + (lines[changed] || 'Blank line');
  }

  function renderHistory() {
    dialog.classList.remove('detail');
    dialog.classList.toggle('empty-list', !versions.length);
    const draft = editor.getValue();
    const items = document.createDocumentFragment();
    for (let i = versions.length-1; i >= 0; i--) {
      const record = versions[i];
      const item = part('button','record');
      item.type = 'button';
      item.dataset.id = record.id;
      item.title = 'Compare ' + label(i) + ' with current draft';
      const title = part('bdi','record-name',record.name);
      const excerpt = part('span', 'excerpt' + (record.text === draft ? ' equal' : ''),summary(record,draft));
      const arrow = part('i','material-icons','chevron_right');
      arrow.setAttribute('aria-hidden','true');
      item.append(part('span','sequence','#'+(i+1)),title,excerpt,arrow);
      item.addEventListener('click', () => select(i,true));
      items.append(item);
    }
    if (!versions.length) {
      items.append(part('p','empty','No saved versions yet.'));
    }
    history.replaceChildren(items);
    if (versions.length) {
      const i = versions.findIndex(v => v.id === selection);
      select(i < 0 ? versions.length-1 : i,false);
      history.querySelector('[aria-pressed="true"]').scrollIntoView({block:'nearest'});
    }
  }

  function openVersions() {
    if ($('undo').hidden) $('notice').hidden = true;
    versions = readVersions();
    dialog.showModal();
    renderHistory();
    if (!narrow.matches) nameInput.focus();
    else $('versions-title').focus({preventScroll:true});
  }

  function back() {
    dialog.classList.remove('detail');
    history.querySelector('[aria-pressed="true"]')?.focus();
  }

  function returnToEditor() {
    if (dialog.open) dialog.close();
    if ($('in').classList.contains('hidden')) $('readbutton').click();
    editor.focus();
  }

  let noticeTimer;
  function notify(text, action, callback) {
    clearTimeout(noticeTimer);
    const notice = $('notice');
    notice.querySelector('span').textContent = text;
    $('undo').hidden = !action;
    $('undo').textContent = action || '';
    $('undo').onclick = callback || null;
    notice.hidden = false;
    if (!action) noticeTimer = setTimeout(() => { notice.hidden = true; }, 3600);
  }

  function restored(name) {
    notify('Restored ' + name, 'Undo', () => {
      editor.undo();
      editor.focus();
      notify('Draft restored', 'Redo', () => {
        editor.redo();
        editor.focus();
        restored(name);
      });
    });
  }

  $('snapshot').addEventListener('submit', event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      $('version-error').textContent = 'Enter a version name.';
      nameInput.setAttribute('aria-invalid','true');
      nameInput.focus();
      return;
    }
    const records = readVersions();
    let number = records.length + 1;
    while (records.some(item => item.id === 'v' + number)) number++;
    const record = {id:'v' + number, name, text:editor.getValue()};
    if (!writeVersions([...records,record], $('version-error'))) return;
    selection = record.id;
    nameInput.value = '';
    $('version-error').textContent = '';
    returnToEditor();
    notify('Saved version ' + label(versions.length-1));
  });

  $('restore').onclick = () => {
    const i = versions.findIndex(v => v.id === selection);
    if (i < 0 || versions[i].text === editor.getValue()) return;
    editor.setValue(versions[i].text);
    returnToEditor();
    restored(label(i));
  };

  function exportFile() {
    const data = {draft:editor.getValue(), versions:readVersions()};
    save(JSON.stringify(data,null,2), 'draft-and-versions.json', 'application/json;charset=utf-8');
  }

  function parseFile(content) {
    const data = JSON.parse(content.replace(/^\uFEFF/,''));
    if (typeof data?.draft !== 'string' || !Array.isArray(data.versions)) throw Error();
    const ids = new Set();
    const records = data.versions.map(item => {
      if (typeof item?.id !== 'string' || !item.id.trim() || ids.has(item.id) ||
          typeof item.name !== 'string' || !item.name.trim() || typeof item.text !== 'string') throw Error();
      ids.add(item.id);
      return {id:item.id,name:item.name,text:item.text};
    });
    return {draft:data.draft,versions:records};
  }

  async function openFile(file, json = false) {
    if (!file) return;
    const transfer = json || /\.json$/i.test(file.name) || file.type === 'application/json';
    $('review-error').textContent = '';
    pendingFile = null;
    try {
      const content = new TextDecoder('utf-8',{fatal:transfer}).decode(await file.arrayBuffer());
      if (!transfer) {
        editor.setValue(content);
        return;
      }
      pendingFile = parseFile(content);
      $('review-title').textContent = 'Replace draft and versions?';
      $('review-description').replaceChildren(
        part('strong','filename',file.name),
        part('p','', 'This file contains a draft and ' + versionCount(pendingFile.versions.length) + '.'),
        part('p','', 'It will replace your current draft and ' +
          (readVersions().length ? 'all ' + versionCount(readVersions().length) : 'the version list') + ' in this browser.'),
        part('p','', 'Your Browser Save will stay unchanged.')
      );
    } catch {
      $('review-title').textContent = transfer ? 'Invalid version file' : 'Cannot open file';
      $('review-description').replaceChildren(part('strong','filename',file.name),
        part('p','',transfer ? 'Choose a JSON file with a draft and versions. Each version needs a unique ID, a name and Markdown text.' : 'Check that the file is available and try again.'),
        part('p','', 'Your draft and versions are unchanged.'));
    }
    $('replace').hidden = !pendingFile;
    $('cancel').textContent = pendingFile ? 'Cancel' : 'Close';
    review.showModal();
  }

  $('replace').onclick = () => {
    if (!pendingFile || !writeVersions(pendingFile.versions, $('review-error'))) return;
    if (editor.getValue() !== pendingFile.draft) editor.setValue(pendingFile.draft);
    selection = null;
    review.close();
    returnToEditor();
    notify('Imported draft and ' + versionCount(versions.length));
  };

  function choose(input, json) {
    input.onchange = () => {
      const file = input.files[0];
      input.value = '';
      openFile(file,json);
    };
  }

  choose($('fileInput'),false);
  choose($('json-input'),true);
  document.addEventListener('dragover',e => {
    if (e.dataTransfer.types.includes('Files')) e.preventDefault();
  },true);
  document.addEventListener('drop',e => {
    if (!e.dataTransfer.files.length) return;
    e.preventDefault();
    e.stopPropagation();
    if (!document.querySelector('dialog[open]')) openFile(e.dataTransfer.files[0]);
  },true);

  $('cancel').onclick = () => review.close();
  review.onclose = () => { pendingFile = null; };
  $('versions-title').tabIndex = -1;
  $('versions-button').onclick = openVersions;
  $('close-versions').onclick = () => dialog.close();
  $('previous-change').onclick = () => jump(-1);
  $('next-change').onclick = () => jump(1);
  $('back').onclick = back;
  dialog.oncancel = event => {
    if (narrow.matches && dialog.classList.contains('detail')) {
      event.preventDefault();
      back();
    }
  };
  $('import').onclick = () => $('json-input').click();
  $('export').onclick = exportFile;
  $('saveas-json').onclick = () => { exportFile(); hideMenu(); };
  nameInput.oninput = () => {
    $('version-error').textContent = '';
    nameInput.removeAttribute('aria-invalid');
  };
  $('dismiss').onclick = () => { $('notice').hidden = true; editor.focus(); };
  editor.on('change', () => { $('notice').hidden = true; });

  const more = $('more');
  function setTools(open) {
    more.setAttribute('aria-expanded',open);
    $('tools').classList.toggle('opened',open);
  }
  more.onclick = () => setTools(more.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click',event => {
    if (!more.contains(event.target) && $('tools').classList.contains('opened')) {
      if ($('tools').contains(event.target)) more.focus();
      setTools(false);
    }
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && $('tools').classList.contains('opened')) {
      setTools(false);
      more.focus();
    }
  });
  window.addEventListener('storage',event => {
    if (event.key === store && dialog.open) {
      versions = readVersions();
      renderHistory();
    }
  });
})();

