// Named snapshots belong to the browser. The working text belongs to CodeMirror.
(() => {
    const $ = id => document.getElementById(id);
    const dialog = $('versions');
    const confirmDialog = $('import-confirm');
    const list = $('version-list');
    const nameField = $('version-name');
    const diff = $('diff');
    const key = 'markdown-editor.versions';
    let versions = [];
    let selected = null;
    let pending = null;
    let fromEditor = false;
    let lines = [];

    function element(tag, className, value) {
        const el = document.createElement(tag);
        el.className = className;
        el.textContent = value;
        return el;
    }

    const countLabel = n => n === 1 ? '1 version' : n + ' versions';
    const ordinal = i => '#' + (i + 1);
    const currentIndex = () => versions.findIndex(v => v.id === selected);

    function readVersions() {
        versions = JSON.parse(localStorage.getItem(key) || '[]');
        if (currentIndex() === -1) selected = versions.length ? versions[versions.length - 1].id : null;
    }

    function store(next, error) {
        try {
            localStorage.setItem(key, JSON.stringify(next));
            versions = next;
            return true;
        } catch {
            error.textContent = 'Could not save versions. Free up browser storage and try again.';
            return false;
        }
    }

    function openVersions() {
        hideMenu();
        readVersions();
        dialog.classList.remove('comparing');
        $('save-error').textContent = '';
        drawList();
        showComparison();
        dialog.showModal();
        if (matchMedia('(pointer: fine)').matches) nameField.focus();
        else $('close-versions').focus();
        list.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
    }

    $('versions-button').onclick = openVersions;
    $('close-versions').onclick = () => dialog.close();
    $('all-versions').onclick = () => {
        dialog.classList.remove('comparing');
        list.querySelector('[aria-current=true]')?.focus();
    };

    // A shared heading says little when the same name was used twice.
    // Show the first line where same-name snapshots differ, alongside their order.
    function descriptions() {
        const groups = new Map();
        for (const item of versions) {
            if (!groups.has(item.name)) groups.set(item.name, []);
            groups.get(item.name).push(item);
        }
        const snippets = new Map();
        for (const group of groups.values()) {
            const texts = group.map(item => item.text.split('\n'));
            const first = texts[0];
            const different = group.length > 1
                ? first.findIndex((line, i) => texts.some(other => other[i] !== line))
                : -1;
            group.forEach((item, index) => {
                const own = texts[index];
                const detail = own[different] || own.find(line => line.trim()) || 'Empty draft';
                snippets.set(item.id, detail);
            });
        }
        return snippets;
    }

    function drawList(saved = false) {
        list.replaceChildren();
        const active = currentIndex();
        const snippets = descriptions();
        $('versions-body').classList.toggle('empty', versions.length === 0);
        for (let i = versions.length - 1; i >= 0; i--) {
            const item = versions[i];
            const button = element('button','snapshot','');
            button.setAttribute('aria-current', String(i === active));
            button.title = 'Compare with current draft';
            const name = element('strong','',item.name);
            name.dir = 'auto';
            const chevron = element('i','material-icons','chevron_right');
            chevron.setAttribute('aria-hidden','true');
            button.append(element('span','number',ordinal(i)), name,
                element('span','snippet',snippets.get(item.id)), chevron);
            if (saved && active === i) {
                button.append(element('span','saved','Saved'));
            }
            button.onclick = () => {
                list.querySelector('[aria-current=true]')?.setAttribute('aria-current','false');
                button.setAttribute('aria-current','true');
                selected = item.id;
                showComparison();
                dialog.classList.add('comparing');
                if (!$('version-library').offsetWidth) $('compare-name').focus();
            };
            list.append(button);
        }
    }

    $('save-version').onsubmit = event => {
        event.preventDefault();
        const name = nameField.value.trim();
        if (!name) {
            $('save-error').textContent = 'Enter a version name.';
            nameField.focus();
            return;
        }
        readVersions();
        const ids = new Set(versions.map(v => v.id));
        let n = versions.length + 1;
        while (ids.has('v' + n)) n++;
        const snapshot = {id: 'v' + n, name, text: editor.getValue()};
        if (!store([...versions, snapshot], $('save-error'))) return;
        selected = snapshot.id;
        nameField.value = '';
        $('save-error').textContent = '';
        drawList(true);
        showComparison();
        list.firstElementChild.focus();
        list.scrollTop = 0;
    };
    nameField.oninput = () => { $('save-error').textContent = ''; };

    // Find unchanged line pairs with a linear-space longest common subsequence.
    // Match the ends first so local changes don't rescan long unchanged passages.
    function align(a, b) {
        const pairs = [];
        function lengths(left, right) {
            const row = new Uint32Array(right.length + 1);
            for (const line of left) {
                let diagonal = 0;
                for (let j = 0; j < right.length; j++) {
                    const previous = row[j+1];
                    row[j+1] = line === right[j] ? diagonal + 1 : Math.max(previous, row[j]);
                    diagonal = previous;
                }
            }
            return row;
        }
        function visit(i, end, j, stop) {
            while (i < end && j < stop && a[i] === b[j]) pairs.push([i++,j++]);
            const originalEnd = end;
            while (i < end && j < stop && a[end-1] === b[stop-1]) { end--; stop--; }
            if (i < end && j < stop) {
                if (end - i === 1) {
                    const match = b.indexOf(a[i], j);
                    if (match !== -1 && match < stop) pairs.push([i,match]);
                } else {
                    const mid = Math.floor((i+end)/2);
                    const l = lengths(a.slice(i,mid), b.slice(j,stop));
                    const r = lengths(a.slice(mid,end).reverse(), b.slice(j,stop).reverse());
                    let split = j, best = 0;
                    for (let k = j; k <= stop; k++) {
                        const score = l[k-j] + r[stop-k];
                        if (score > best) { split = k; best = score; }
                    }
                    if (best) {
                        visit(i,mid,j,split);
                        visit(mid,end,split,stop);
                    }
                }
            }
            while (end < originalEnd) pairs.push([end++,stop++]);
        }
        visit(0,a.length,0,b.length);
        return pairs;
    }

    function compare(before, after) {
        const a = before === '' ? [] : before.split('\n');
        const b = after === '' ? [] : after.split('\n');
        const rows = [];
        let i = 0, j = 0;
        for (const [x,y] of [...align(a,b), [a.length,b.length]]) {
            const paired = x-i === y-j;
            for (let k = i; k < x; k++) {
                rows.push({kind:'removed', old:k+1, value:a[k], other:paired ? b[j+k-i] : null, last:k === a.length-1});
            }
            for (let k = j; k < y; k++) {
                rows.push({kind:'added', now:k+1, value:b[k], other:paired ? a[i+k-j] : null, last:k === b.length-1});
            }
            if (x < a.length) rows.push({kind:'same',old:x+1, now:y+1, value:a[x]});
            i = x+1;
            j = y+1;
        }
        return rows;
    }

    function showComparison() {
        const i = currentIndex();
        $('version-empty').hidden = i >= 0;
        $('change-view').hidden = i < 0;
        if (i < 0) return;
        const item = versions[i];
        $('compare-name').replaceChildren(
            element('span','identity',ordinal(i) + ' ' + item.name),
            element('span','to-draft',' → Current draft'));
        lines = compare(item.text,editor.getValue());
        const removed = lines.filter(row => row.kind === 'removed').length;
        const added = lines.filter(row => row.kind === 'added').length;
        const unchanged = !added && !removed;
        $('change-count').replaceChildren();
        if (unchanged) {
            $('change-count').textContent = 'No changes · Matches current draft';
        } else {
            $('change-count').append(
                element('span','removed-count','− ' + removed + ' removed'),
                element('span','added-count','+ ' + added + ' added'));
        }
        $('restore-version').disabled = unchanged;
        $('show-lines').hidden = unchanged || !lines.some((_,i) => !nearChange(i));
        renderLines(unchanged);
    }

    function nearChange(i) {
        return lines.slice(Math.max(0,i-1), i+2).some(row => row.kind !== 'same');
    }

    // Make Markdown hard breaks, tabs, blank lines and a final newline visible.
    const visible = value => value.replace(/[ \t]+$/, s => s.replace(/ /g,'·')).replace(/\t/g,'⇥   ');
    function lineText(row) {
        const code = element('code','',row.value);
        if (row.kind === 'same') return code;
        if (row.value === '') {
            code.append(element('em','',row.last ? '↵ Final newline' : '↵ Blank line'));
        } else if (row.other !== null) {
            const value = Array.from(visible(row.value));
            const other = Array.from(visible(row.other));
            let start = 0, end = 0;
            while (start < value.length && value[start] === other[start]) start++;
            while (end < Math.min(value.length,other.length)-start &&
                   value[value.length-1-end] === other[other.length-1-end]) end++;
            const until = value.length-end;
            code.replaceChildren(value.slice(0,start).join(''),
                element('mark','',value.slice(start,until).join('')), value.slice(until).join(''));
        } else {
            code.textContent = visible(row.value);
        }
        return code;
    }

    $('show-lines').onclick = () => renderLines($('show-lines').getAttribute('aria-pressed') !== 'true');
    function renderLines(all) {
        $('show-lines').textContent = all ? 'Changes only' : 'Show all lines';
        $('show-lines').setAttribute('aria-pressed', String(all));
        const fragment = document.createDocumentFragment();
        let gap = false;
        for (const [i,row] of lines.entries()) {
            if (!all && !nearChange(i)) {
                if (!gap) fragment.append(element('div','gap','···'));
                gap = true;
                continue;
            }
            gap = false;
            const line = element('div','line ' + row.kind,'');
            const sign = row.kind === 'added' ? '+' : row.kind === 'removed' ? '−' : '';
            line.append(element('span','old',row.old || ''),element('span','now',row.now || ''),
                element('b','',sign),lineText(row));
            fragment.append(line);
        }
        if (!lines.length) fragment.append(element('p','blank','Empty draft'));
        diff.replaceChildren(fragment);
        diff.scrollTop = 0;
    }

    // A single named CodeMirror change preserves the preceding edit and selection.
    function replaceDraft(text, origin) {
        if (dialog.open) dialog.close();
        const read = $('readbutton');
        if ($('in').classList.contains('hidden')) read.click();
        if (editor.getValue() !== text) {
            editor.operation(() => {
                editor.replaceRange(text, {line:0,ch:0}, {line:editor.lastLine(),ch:Infinity}, origin);
                editor.setCursor({line:0,ch:0});
            });
        }
        editor.focus();
    }

    $('restore-version').onclick = () => {
        const i = currentIndex();
        const item = versions[i];
        replaceDraft(item.text, 'restoreVersion');
        $('restore-status').textContent = 'Restored ' + ordinal(i) + ' ' + item.name;
        $('undo-restore').textContent = 'Undo';
        $('restore-note').hidden = false;
    };
    $('undo-restore').onclick = () => {
        const undo = $('undo-restore').textContent === 'Undo';
        if (undo) editor.undo();
        else editor.redo();
        $('restore-status').textContent = undo ? 'Draft recovered' : 'Version restored';
        $('undo-restore').textContent = undo ? 'Redo' : 'Undo';
        $('restore-note').hidden = false;
        editor.focus();
    };
    $('hide-note').onclick = () => { $('restore-note').hidden = true; editor.focus(); };
    editor.on('change', () => { $('restore-note').hidden = true; });

    $('export-json').onclick = () => {
        readVersions();
        const data = {draft: editor.getValue(), versions};
        save(JSON.stringify(data, null, 2), 'draft-and-versions.json', 'application/json;charset=utf-8');
    };

    function parseFile(bytes) {
        const file = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes));
        if (typeof file?.draft !== 'string' || !Array.isArray(file.versions)) throw Error();
        const ids = new Set();
        const entries = file.versions.map(item => {
            const {id,name,text} = item;
            if (typeof id !== 'string' || !id.trim() || ids.has(id) ||
                typeof name !== 'string' || !name.trim() || typeof text !== 'string') throw Error();
            ids.add(id);
            return {id,name,text};
        });
        return {draft:file.draft, versions:entries};
    }

    $('import-json').onclick = () => $('version-file').click();
    $('version-file').onchange = event => {
        const file = event.target.files[0];
        event.target.value = '';
        if (file) importVersions(file);
    };
    window.importVersions = async file => {
        fromEditor = !dialog.open;
        if (fromEditor) openVersions();
        $('save-error').textContent = '';
        try {
            pending = parseFile(await file.arrayBuffer());
        } catch {
            $('save-error').textContent = 'Invalid file. Choose a JSON export with a draft and valid versions.';
            $('import-json').focus();
            return;
        }
        if (!dialog.open) return;
        $('impact').textContent = '“' + file.name + '” will replace the current draft and ' +
            countLabel(versions.length) + ' in this browser with its draft and ' + countLabel(pending.versions.length) + '.';
        $('import-error').textContent = '';
        confirmDialog.showModal();
    };
    function cancelImport() {
        pending = null;
        confirmDialog.close();
        if (fromEditor) dialog.close();
    }
    $('cancel-import').onclick = cancelImport;
    confirmDialog.oncancel = event => {
        event.preventDefault();
        cancelImport();
    };
    $('replace').onclick = () => {
        if (!store(pending.versions, $('import-error'))) return;
        selected = null;
        nameField.value = '';
        confirmDialog.close();
        replaceDraft(pending.draft, 'importVersions');
        pending = null;
    };
})();
