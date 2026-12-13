(function () {
    'use strict';

    const byId = id => document.getElementById(id);
    const storageKey = 'markdown-editor.versions';
    const dialog = byId('versions');
    const list = byId('version-list');
    const name = byId('version-name');
    const error = byId('name-error');
    const diff = byId('diff');
    const restore = byId('restore');
    const notice = byId('notice');
    const confirmation = byId('import-dialog');
    const narrow = matchMedia('(max-width: 760px)');
    let versions = [];
    let selectedId = null;
    let pendingImport = null;
    let noticeTimer;

    function element(tag, className, value) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (value !== undefined) el.textContent = value;
        return el;
    }

    function readVersions() {
        return JSON.parse(localStorage.getItem(storageKey) || '[]');
    }

    function storeVersions(records) {
        localStorage.setItem(storageKey, JSON.stringify(records));
        versions = records;
    }

    function hideNotice() {
        clearTimeout(noticeTimer);
        notice.hidden = true;
    }
    function notify(message, canUndo = false) {
        hideNotice();
        notice.querySelector('span').textContent = message;
        notice.querySelector('button').hidden = !canUndo;
        notice.hidden = false;
        noticeTimer = setTimeout(hideNotice, canUndo ? 8000 : 4000);
    }
    notice.querySelector('button').onclick = () => {
        focusEditor();
        editor.undo();
    };
    editor.on('change', hideNotice);

    // Align complete lines with a longest common subsequence. Splitting at
    // newlines keeps an extra empty row for a final newline. The two passes
    // keep only one row of lengths each, even for a large pasted document.
    function compare(before, after) {
        const a = before === '' ? [] : before.split('\n');
        const b = after === '' ? [] : after.split('\n');
        const matches = [];

        function lengths(ai, bi, height, width, step) {
            const row = new Uint32Array(width + 1);
            for (let i = 0; i < height; ++i) {
                let previous = 0;
                for (let j = 0; j < width; ++j) {
                    const above = row[j + 1];
                    row[j + 1] = a[ai + i * step] === b[bi + j * step]
                        ? previous + 1 : Math.max(above, row[j]);
                    previous = above;
                }
            }
            return row;
        }
        function align(ai, endA, bi, endB) {
            while (ai < endA && bi < endB && a[ai] === b[bi]) matches.push([ai++, bi++]);
            const stop = endA;
            while (ai < endA && bi < endB && a[endA - 1] === b[endB - 1]) {
                --endA;
                --endB;
            }
            if (ai < endA && bi < endB) {
                if (endA - ai === 1) {
                    const found = b.indexOf(a[ai], bi);
                    if (found >= bi && found < endB) matches.push([ai, found]);
                } else {
                    const mid = (ai + endA) >> 1;
                    const width = endB - bi;
                    const left = lengths(ai, bi, mid - ai, width, 1);
                    const right = lengths(endA - 1, endB - 1, endA - mid, width, -1);
                    let split = 0;
                    for (let j = 1; j <= width; ++j) {
                        if (left[j] + right[width - j] > left[split] + right[width - split]) split = j;
                    }
                    align(ai, mid, bi, bi + split);
                    align(mid, endA, bi + split, endB);
                }
            }
            while (endA < stop) matches.push([endA++, endB++]);
        }
        align(0, a.length, 0, b.length);
        const removed = a.length - matches.length;
        const added = b.length - matches.length;
        const rows = [];
        let old = 0, current = 0;
        for (const [i, j] of matches.concat([[a.length, b.length]])) {
            while (old < i) rows.push(['removed', old + 1, '', a[old++]]);
            while (current < j) rows.push(['added', '', current + 1, b[current++]]);
            if (i < a.length) rows.push(['same', ++old, ++current, a[i]]);
        }
        return {rows, removed, added};
    }

    function renderComparison() {
        const index = versions.findIndex(v => v.id === selectedId);
        const item = versions[index];
        const label = item && 'v' + (index + 1) + ' · ' + item.name;
        const draft = editor.getValue();
        const {rows, removed, added} = compare(item ? item.text : draft, draft);
        const summary = byId('changes');
        byId('mobile-title').textContent = label;
        byId('diff-title').replaceChildren(element('span', '', item ? label + ' → ' : ''), 'Current draft');
        restore.hidden = !item || (!removed && !added);
        restore.title = item ? 'Restore ' + label + ' into the editor' : '';
        restore.setAttribute('aria-label', restore.title);
        if (!item) {
            summary.textContent = rows.length + (rows.length === 1 ? ' line' : ' lines');
        } else if (!removed && !added) {
            summary.replaceChildren(element('span', 'matched', '✓ Matches current draft'));
        } else {
            summary.replaceChildren(
                element('span', 'removed', '−' + removed + ' removed'),
                element('span', 'added', '+' + added + ' added')
            );
        }

        const content = document.createDocumentFragment();
        let firstChange;
        diff.style.setProperty('--digits', String(Math.max(2, String(rows.length).length)));
        for (const [kind, old, current, value] of rows) {
            const row = element('div', 'line ' + kind);
            const mark = kind === 'removed' ? '−' : kind === 'added' ? '+' : '';
            const line = element('span', 'source', value);
            if (kind !== 'same') {
                if (!firstChange) firstChange = row;
                if (!value) {
                    line.classList.add('blank');
                    line.setAttribute('role', 'img');
                    line.setAttribute('aria-label', 'Empty line');
                } else {
                    const end = value.match(/[ \t]+$/);
                    if (end) {
                        const space = element('span', 'spaces', end[0]);
                        space.setAttribute('data-spaces', end[0].replaceAll(' ', '·').replaceAll('\t', '→'));
                        line.replaceChildren(value.slice(0, -end[0].length), space);
                    }
                }
            }
            const gutter = element('span', 'gutter');
            gutter.append(element('span', '', old), element('span', '', current), element('b', '', mark));
            gutter.setAttribute('aria-hidden', 'true');
            if (mark) row.append(element('span', 'sr-only', kind === 'removed' ? 'Removed: ' : 'Added: '));
            row.append(gutter, line);
            content.append(row);
        }
        if (!rows.length) content.append(element('p', 'empty-draft', 'Empty draft'));
        diff.replaceChildren(content);
        diff.scrollTop = firstChange ? Math.max(0, firstChange.offsetTop - diff.clientHeight / 4) : 0;
    }

    function selectVersion(index, openDetail) {
        selectedId = versions[index]?.id ?? null;
        for (const [position, button] of Array.from(list.children).entries()) {
            button.setAttribute('aria-pressed', position === index);
            button.tabIndex = position === index ? 0 : -1;
        }
        dialog.classList.toggle('show-diff', openDetail && index >= 0);
        renderComparison();
        if (openDetail && narrow.matches) byId('to-list').focus();
    }

    function refresh() {
        versions = readVersions();
        const children = [];
        versions.forEach(({name, text}, i) => {
            const button = element('button', 'version');
            const title = element('bdi', 'saved-name', name);
            const preview = element('span', 'excerpt', text.trim().slice(0, 180).replace(/\s+/g, ' ') || 'Empty document');
            preview.dir = 'auto';
            button.append(element('span', 'ordinal', 'v' + (i + 1)), title, preview,
                element('i', 'material-icons', 'chevron_right'));
            button.lastChild.setAttribute('aria-hidden', 'true');
            button.prepend(element('span', 'sr-only', 'Compare '));
            button.title = name;
            button.onclick = () => selectVersion(i, true);
            children.push(button);
        });
        list.replaceChildren(...children);
        byId('no-versions').hidden = !!versions.length;
        byId('list-heading').textContent = versions.length ? 'Compare with draft' : 'No versions yet';
        let index = versions.findIndex(v => v.id === selectedId);
        if (index < 0) index = versions.length - 1;
        selectVersion(index, dialog.classList.contains('show-diff'));
        if (index >= 0 && !narrow.matches) list.children[index].scrollIntoView({block:'nearest'});
    }

    list.addEventListener('keydown', event => {
        const current = versions.findIndex(v => v.id === selectedId);
        const positions = {ArrowUp: current + 1, ArrowDown: current - 1, Home: versions.length - 1, End: 0};
        if (!Object.hasOwn(positions, event.key)) return;
        event.preventDefault();
        const to = Math.max(0, Math.min(positions[event.key], versions.length - 1));
        selectVersion(to, false);
        list.children[to].focus();
    });

    function backToList() {
        dialog.classList.remove('show-diff');
        list.querySelector('[aria-pressed=true]')?.focus();
    }
    byId('to-list').onclick = backToList;
    dialog.addEventListener('cancel', e => {
        if (narrow.matches && dialog.classList.contains('show-diff')) {
            e.preventDefault();
            backToList();
        }
    });
    byId('versions-button').onclick = event => {
        hideNotice();
        dialog.classList.remove('show-diff');
        dialog.showModal();
        refresh();
        if (!narrow.matches && !versions.length) name.focus();
        const selected = list.querySelector('[aria-pressed=true]');
        if (selected) {
            selected.scrollIntoView({block: 'nearest'});
            if (event.detail === 0) selected.focus();
        }
    };
    byId('close-versions').onclick = () => dialog.close();
    window.addEventListener('storage', e => {
        if (dialog.open && e.key === storageKey) refresh();
    });

    name.addEventListener('input', () => {
        name.removeAttribute('aria-invalid');
        error.textContent = '';
    });
    byId('save-version').onsubmit = event => {
        event.preventDefault();
        if (!name.value.trim()) {
            error.textContent = 'Enter a version name.';
            name.setAttribute('aria-invalid', 'true');
            name.focus();
            return;
        }
        const previous = readVersions();
        const ids = new Set(previous.map(v => v.id));
        let serial = previous.length + 1;
        while (ids.has('v' + serial)) ++serial;
        const item = {id: 'v' + serial, name: name.value.trim(), text: editor.getValue()};
        try {
            storeVersions([...previous, item]);
        } catch {
            error.textContent = 'Could not save. Free up browser storage and try again.';
            name.focus();
            return;
        }
        selectedId = item.id;
        name.value = '';
        error.textContent = '';
        dialog.close();
        if (!byId('in').classList.contains('hidden')) editor.focus();
        notify('Saved v' + versions.length + ' · ' + item.name);
    };

    // One CodeMirror change preserves native history, including the draft
    // and selection immediately preceding a restore.
    function applyDraft(text) {
        if (dialog.open) dialog.close();
        focusEditor();
        if (editor.getValue() !== text) editor.setValue(text);
    }
    restore.onclick = () => {
        const index = versions.findIndex(v => v.id === selectedId);
        const selected = versions[index];
        applyDraft(selected.text);
        notify('Restored v' + (index + 1) + ' · ' + selected.name, true);
    };

    byId('export-json').onclick = () => {
        const transfer = {draft: editor.getValue(), versions: readVersions()};
        save(JSON.stringify(transfer, null, 2), 'draft-and-versions.json', 'application/json;charset=utf-8');
    };
    const fileInput = byId('json-file');
    byId('import-json').onclick = () => fileInput.click();
    fileInput.onchange = () => {
        if (fileInput.files.length) openTransfer(fileInput.files[0]);
        fileInput.value = '';
    };

    function parseTransfer(source) {
        const data = JSON.parse(source);
        if (typeof data?.draft !== 'string' || !Array.isArray(data.versions)) throw new Error();
        const ids = new Set();
        const versions = data.versions.map(({id, name, text}) => {
            if (typeof id !== 'string' || !id.trim() || ids.has(id)
                || typeof name !== 'string' || !name.trim() || typeof text !== 'string') throw new Error();
            ids.add(id);
            return {id, name, text};
        });
        return {draft: data.draft, versions};
    }
    const amount = count => count + (count === 1 ? ' version' : ' versions');
    window.openTransfer = async file => {
        pendingImport = null;
        byId('import-error').textContent = '';
        try {
            const source = new TextDecoder('utf-8', {fatal: true}).decode(await file.arrayBuffer());
            pendingImport = parseTransfer(source);
        } catch {
            byId('import-title').textContent = 'Cannot import this file';
            byId('import-scope').textContent = 'Choose UTF-8 JSON with a draft and a versions list. Each version needs a unique ID, a name and Markdown text.';
        }
        if (pendingImport) {
            byId('import-title').textContent = 'Replace draft and versions?';
            byId('import-scope').textContent = 'Your current draft and ' + amount(readVersions().length)
                + ' in this browser will be replaced by the draft and ' + amount(pendingImport.versions.length)
                + ' from “' + file.name + '”. Browser Save will stay unchanged.';
        }
        byId('accept-import').hidden = !pendingImport;
        byId('cancel-import').textContent = pendingImport ? 'Cancel' : 'Close';
        confirmation.showModal();
    };
    byId('cancel-import').onclick = () => confirmation.close();
    confirmation.addEventListener('close', () => { pendingImport = null; });
    byId('accept-import').onclick = () => {
        try {
            storeVersions(pendingImport.versions);
        } catch {
            byId('import-error').textContent = 'Could not import. Free up browser storage and try again.';
            return;
        }
        selectedId = null;
        const draft = pendingImport.draft;
        confirmation.close();
        applyDraft(draft);
        notify('Imported draft and ' + amount(versions.length));
    };
})();
