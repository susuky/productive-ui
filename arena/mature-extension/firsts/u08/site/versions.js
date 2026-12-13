// Keep the named timeline independent of Browser Save's "content" entry.
const openVersionsFile = (() => {
    const byId = id => document.getElementById(id);
    const key = 'markdown-editor.versions';
    const panel = byId('versions');
    const list = byId('version-list');
    const nameInput = byId('version-name');
    const confirmation = byId('replace');
    const error = byId('version-error');
    const fileInput = byId('json-file');
    const diff = byId('diff');
    const mobile = matchMedia('(max-width: 710px)');
    let versions = [];
    let selected = -1;
    let pending = null;

    function node(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function report(message = '') {
        error.textContent = message;
        error.hidden = !message;
    }

    function parseVersions(value) {
        if (!Array.isArray(value)) throw Error('Missing version list');
        const ids = new Set();
        return value.map(v => {
            if (!v || typeof v.id !== 'string' || !v.id.trim() || ids.has(v.id) ||
                typeof v.name !== 'string' || !v.name.trim() || typeof v.text !== 'string') {
                throw Error('Invalid version');
            }
            ids.add(v.id);
            return {id: v.id, name: v.name, text: v.text};
        });
    }

    function readTimeline() {
        try {
            versions = parseVersions(JSON.parse(localStorage.getItem(key) || '[]'));
            return true;
        } catch {
            report('Could not read saved versions. Check browser storage and try again.');
            return false;
        }
    }

    function writeTimeline(next) {
        try {
            localStorage.setItem(key, JSON.stringify(next));
            versions = next;
            return true;
        } catch {
            report('Could not save versions. Free up browser storage and try again.');
            return false;
        }
    }

    function newId() {
        const base = 'v' + Date.now().toString(36);
        let id = base;
        let serial = 1;
        while (versions.some(v => v.id === id)) id = base + '-' + serial++;
        return id;
    }

    // Find matching lines by dividing the original version into two
    // subsequences. Each LCS pass keeps only one row of scores.
    function lineChanges(before, after) {
        const a = before ? before.split('\n') : [];
        const b = after ? after.split('\n') : [];
        const rows = [];
        let i = 0, j = 0;
        function match(x, y) {
            while (i < x) rows.push({kind: 'removed', old: i+1, text: a[i++]});
            while (j < y) rows.push({kind: 'added', current: j+1, text: b[j++]});
            if (x < a.length) rows.push({kind: 'same', old: ++i, current: ++j, text: a[x]});
        }
        function scores(x0, x1, y0, y1, reverse) {
            const row = new Uint32Array(y1-y0+1);
            for (let x = x0; x < x1; x++) {
                const line = a[reverse ? x1-1-(x-x0) : x];
                let diagonal = 0;
                for (let k = 1; k < row.length; k++) {
                    const previous = row[k];
                    row[k] = line === b[reverse ? y1-k : y0+k-1]
                        ? diagonal + 1 : Math.max(row[k-1], previous);
                    diagonal = previous;
                }
            }
            return row;
        }
        function align(x0, x1, y0, y1) {
            while (x0 < x1 && y0 < y1 && a[x0] === b[y0]) match(x0++, y0++);
            const end = x1;
            while (x0 < x1 && y0 < y1 && a[x1-1] === b[y1-1]) { x1--; y1--; }
            if (x1-x0 === 1) {
                for (let y = y0; y < y1; y++) {
                    if (a[x0] === b[y]) { match(x0, y); break; }
                }
            } else if (x0 < x1 && y0 < y1) {
                const mid = (x0+x1) >>> 1;
                const left = scores(x0, mid, y0, y1, false);
                const right = scores(mid, x1, y0, y1, true);
                let best = 0, split = y0;
                for (let k = 0; k < left.length; k++) {
                    const score = left[k] + right[y1-y0-k];
                    if (score > best) { best = score; split = y0+k; }
                }
                if (best) {
                    align(x0, mid, y0, split);
                    align(mid, x1, split, y1);
                }
            }
            while (x1 < end) match(x1++, y1++);
        }
        align(0, a.length, 0, b.length);
        match(a.length, b.length);
        return rows;
    }

    function compare(index) {
        selected = index;
        for (const item of list.children) {
            item.setAttribute('aria-pressed', +item.dataset.index === selected);
        }
        const version = versions[index];
        byId('version-number').textContent = '#' + (index + 1);
        byId('compare-name').textContent = version.name;
        byId('compare-name').title = version.name;
        const draft = editor.getValue();
        const same = version.text === draft;
        const rows = lineChanges(version.text, draft);
        const lines = document.createDocumentFragment();
        let removed = 0, added = 0;
        for (const row of rows) {
            if (row.kind === 'removed') removed++;
            if (row.kind === 'added') added++;
            const change = node('div', 'line ' + row.kind);
            const sign = row.kind === 'removed' ? '−' : row.kind === 'added' ? '+' : '';
            const code = node('code', 'line-text');
            if (row.kind !== 'same' && row.text !== row.text.trimEnd()) {
                const trimmed = row.text.trimEnd();
                code.append(trimmed, node('span', 'trailing', row.text.slice(trimmed.length)));
            } else {
                code.textContent = row.text;
            }
            change.append(node('span', 'num', row.old || ''), node('span', 'num', row.current || ''),
                node('span', 'sign', sign), code);
            lines.append(change);
        }
        if (!rows.length) lines.append(node('p', 'empty-draft', 'Empty draft'));
        diff.replaceChildren(lines);
        diff.style.setProperty('--digits', Math.max(2, String(rows.length).length) + 'ch');
        const summary = byId('change-summary');
        if (same) {
            summary.replaceChildren(node('i', 'material-icons', 'check'), 'Matches current draft');
        } else {
            summary.replaceChildren('Current draft', node('span', 'minus', '−' + removed + ' removed'),
                node('span', 'plus', '+' + added + ' added'));
        }
        byId('restore-version').disabled = same;
        const first = diff.querySelector('.added, .removed');
        diff.scrollTop = first ? Math.max(0, first.offsetTop - 60) : 0;
    }

    function renderList(index) {
        const hasVersions = versions.length > 0;
        panel.classList.toggle('empty', !hasVersions);
        panel.classList.remove('details');
        byId('empty-list').hidden = hasVersions;
        byId('list-heading').hidden = !hasVersions;
        byId('version-count').textContent = versions.length;
        list.replaceChildren();
        for (let i = versions.length-1; i >= 0; i--) {
            const v = versions[i];
            const item = node('button', 'version');
            const words = node('span', 'version-copy');
            const snippet = v.text.split('\n').find(line => line.trim() && !/^#\s/.test(line)) || v.text;
            words.append(node('strong', '', v.name), node('span', 'snippet', snippet.trim() || 'Empty draft'));
            item.dataset.index = i;
            item.title = 'Compare #' + (i+1) + ' ' + v.name + ' with current draft';
            item.setAttribute('aria-label', item.title);
            item.append(node('span', 'ordinal', '#' + (i+1)), words, node('i', 'material-icons', 'chevron_right'));
            item.addEventListener('click', () => {
                panel.classList.add('details');
                compare(i);
                if (mobile.matches) byId('back-to-list').focus();
            });
            list.append(item);
        }
        if (hasVersions) compare(index);
        list.scrollTop = 0;
    }

    byId('back-to-list').onclick = () => {
        panel.classList.remove('details');
        list.querySelector('[aria-pressed="true"]').focus();
    };

    function openPanel() {
        report();
        readTimeline();
        // Avoid summoning the phone keyboard over the list on entry.
        nameInput.autofocus = !mobile.matches;
        byId('close-versions').autofocus = mobile.matches;
        if (!panel.open) panel.showModal();
        renderList(versions.length-1);
    }
    byId('versions-button').onclick = openPanel;
    byId('close-versions').onclick = () => panel.close();
    panel.addEventListener('close', () => {
        nameInput.value = '';
        nameInput.removeAttribute('aria-invalid');
        byId('version-message').textContent = '';
    });
    nameInput.oninput = () => {
        nameInput.removeAttribute('aria-invalid');
        report();
    };
    byId('save-version').onsubmit = event => {
        event.preventDefault();
        const name = nameInput.value.trim();
        if (!name) {
            report('Enter a version name.');
            nameInput.setAttribute('aria-invalid', 'true');
            nameInput.focus();
            return;
        }
        if (!readTimeline()) return;
        const version = {id: newId(), name, text: editor.getValue()};
        if (!writeTimeline([...versions, version])) return;
        nameInput.value = '';
        report();
        renderList(versions.length-1);
        byId('version-message').textContent = 'Saved version #' + versions.length + ' ' + name;
        list.firstChild.focus({preventScroll: true});
    };

    function useDraft(text, origin) {
        panel.close();
        showEditor();
        editor.operation(() => {
            const last = editor.lastLine();
            // One history event. Passing lines also preserves literal CR characters.
            editor.replaceRange(text.split('\n'), {line: 0, ch: 0},
                {line: last, ch: editor.getLine(last).length}, origin);
            editor.setCursor({line: 0, ch: 0});
        });
        editor.focus();
    }
    byId('restore-version').onclick = () => {
        useDraft(versions[selected].text, 'restore');
        notify('Restored version #' + (selected+1), true);
    };
    byId('saveas-json').onclick = () => {
        hideMenu();
        byId('export-json').click();
    };
    byId('export-json').onclick = () => {
        if (!readTimeline()) return;
        const data = JSON.stringify({draft: editor.getValue(), versions}, null, 2);
        save(data, 'markdown-versions.json', 'application/json;charset=utf-8');
    };
    byId('import-json').onclick = () => fileInput.click();
    fileInput.onchange = () => {
        const file = fileInput.files[0];
        fileInput.value = '';
        if (file) openFile(file);
    };

    function count(n) {
        return n + (n === 1 ? ' version' : ' versions');
    }
    async function openFile(file) {
        if (!panel.open) openPanel();
        report();
        try {
            const text = new TextDecoder('utf-8', {fatal: true}).decode(await file.arrayBuffer());
            const data = JSON.parse(text);
            if (typeof data?.draft !== 'string') throw Error('Missing draft');
            pending = {draft: data.draft, versions: parseVersions(data.versions)};
        } catch {
            report('Invalid JSON file. Choose a draft with a valid version list and unique version IDs.');
            return;
        }
        byId('replace-text').textContent = 'Replace your current draft and ' + count(versions.length) +
            ' with the draft and ' + count(pending.versions.length) + ' from “' + file.name + '”?';
        confirmation.showModal();
    }

    byId('cancel-import').onclick = () => confirmation.close();
    confirmation.onclose = () => { pending = null; };
    byId('confirm-import').onclick = () => {
        const incoming = pending;
        confirmation.close();
        if (!writeTimeline(incoming.versions)) return;
        useDraft(incoming.draft, 'import');
        notify('Opened draft and ' + count(versions.length));
    };
    window.addEventListener('storage', event => {
        if (panel.open && (event.key === key || event.key === null)) {
            const id = versions[selected]?.id;
            if (readTimeline()) {
                const index = versions.findIndex(v => v.id === id);
                renderList(index < 0 ? versions.length-1 : index);
            }
        }
    });
    return openFile;
})();
