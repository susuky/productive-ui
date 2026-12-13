(function () {
    'use strict';
    const byId = id => document.getElementById(id);
    const panel = byId('versions');
    const list = byId('version-list');
    const diff = byId('diff');
    const name = byId('version-name');
    const key = 'markdown-editor.versions';
    const narrow = matchMedia('(max-width:740px)');
    const transfer = byId('transfer');
    const notice = byId('result');
    let versions = [];
    let selectedId;
    let pending;
    let fileRequest = 0;

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // Find the matching lines in order. Hirschberg's split keeps memory linear
    // in the width of the changed region. Equal prefixes and tails cost one pass.
    function edits(oldLines, newLines) {
        const rows = [];
        function lengths(i, stop, j, width, step) {
            const scores = new Uint32Array(width + 1);
            for (; i !== stop; i += step) {
                let diagonal = 0;
                for (let k = 1; k <= width; k++) {
                    const above = scores[k];
                    scores[k] = oldLines[i] === newLines[j + (k - 1) * step]
                        ? diagonal + 1 : Math.max(above, scores[k - 1]);
                    diagonal = above;
                }
            }
            return scores;
        }
        function align(a, b, c, d) {
            while (a < b && c < d && oldLines[a] === newLines[c]) {
                rows.push(['same', a++, c++]);
            }
            const end = b;
            while (a < b && c < d && oldLines[b - 1] === newLines[d - 1]) {
                b--; d--;
            }
            if (a === b || c === d) {
                for (; a < b; a++) rows.push(['minus', a, null]);
                for (; c < d; c++) rows.push(['plus', null, c]);
            } else if (b === a + 1) {
                const match = newLines.indexOf(oldLines[a], c);
                if (match < c || match >= d) rows.push(['minus', a, null]);
                for (; c < d; c++) rows.push(c === match ? ['same', a, c] : ['plus', null, c]);
            } else {
                const middle = (a + b) >>> 1;
                const left = lengths(a, middle, c, d - c, 1);
                const right = lengths(b - 1, middle - 1, d - 1, d - c, -1);
                let split = c, best = -1;
                for (let k = c; k <= d; k++) {
                    const score = left[k - c] + right[d - k];
                    if (score > best) { best = score; split = k; }
                }
                align(a, middle, c, split);
                align(middle, b, split, d);
            }
            while (b < end) rows.push(['same', b++, d++]);
        }
        align(0, oldLines.length, 0, newLines.length);
        return rows;
    }

    function renderDiff(saved, draft) {
        // A newline terminates its line. It is significant even on the last line.
        const before = saved.match(/[^\n]*\n|[^\n]+$/g) || [];
        const after = draft.match(/[^\n]*\n|[^\n]+$/g) || [];
        const rows = edits(before, after);
        let removed = 0, added = 0;
        const content = document.createDocumentFragment();
        diff.style.setProperty('--number-width', (String(Math.max(before.length, after.length)).length + 1) + 'ch');
        for (const [kind, from, to] of rows) {
            if (kind === 'minus') removed++;
            if (kind === 'plus') added++;
            const line = element('div', 'line ' + kind);
            const sign = kind === 'minus' ? '−' : kind === 'plus' ? '+' : '';
            const prefix = element('span', 'sign', sign);
            if (sign) {
                prefix.setAttribute('role', 'img');
                prefix.setAttribute('aria-label', kind === 'minus' ? 'Removed' : 'Added');
            }
            const raw = from === null ? after[to] : before[from];
            const value = raw.replace(/\n$/, '');
            const text = element('span', 'content', value);
            if (kind !== 'same') {
                if (!value) text.append(element('em', null, 'Blank line'));
                const trailing = value.match(/[ \t]+$/);
                if (trailing) {
                    text.textContent = value.slice(0, trailing.index);
                    const spaces = element('span', 'spaces', trailing[0]);
                    spaces.dataset.marks = trailing[0].replace(/ /g, '·').replace(/\t/g, '→');
                    spaces.title = 'Trailing whitespace';
                    text.append(spaces);
                }
                if (!raw.endsWith('\n') && saved.endsWith('\n') !== draft.endsWith('\n')) {
                    text.append(element('em', null, '  (no final newline)'));
                }
            }
            line.append(element('span', 'num', from === null ? '' : from + 1),
                element('span', 'num', to === null ? '' : to + 1), prefix, text);
            content.append(line);
        }
        diff.replaceChildren(content);
        byId('restore').hidden = saved === draft;
        const counts = byId('counts');
        if (saved === draft) {
            counts.textContent = 'No changes · Matches current draft';
        } else {
            counts.replaceChildren(element('span', 'minus', '− ' + removed + ' removed'),
                element('span', 'plus', '+ ' + added + ' added'));
        }
        const first = diff.querySelector('.minus,.plus');
        diff.scrollTop = first ? first.offsetTop - diff.offsetTop - 52 : 0;
    }

    function selected() { return versions.find(v => v.id === selectedId); }
    function selectedRow() { return list.querySelector('[aria-current=true]'); }

    function compare(version, showDetail) {
        selectedId = version.id;
        for (const row of list.children) {
            const active = row.dataset.id === selectedId;
            row.setAttribute('aria-current', active);
            row.tabIndex = active ? 0 : -1;
        }
        panel.classList.toggle('detail', !!showDetail);
        byId('selected-name').textContent = '#' + (versions.indexOf(version) + 1) + '  ' + version.name;
        if (narrow.matches && !showDetail) return;
        renderDiff(version.text, editor.getValue());
        if (narrow.matches) byId('back-to-list').focus();
    }

    function showList(focus) {
        panel.classList.remove('detail');
        const row = selectedRow();
        if (row) {
            if (focus) row.focus({preventScroll:true});
            row.scrollIntoView({block:'nearest'});
        }
    }

    function renderVersions() {
        versions = JSON.parse(localStorage.getItem(key) || '[]');
        panel.classList.toggle('empty', versions.length === 0);
        const fragment = document.createDocumentFragment();
        for (let i = versions.length - 1; i >= 0; --i) {
            const version = versions[i];
            const row = element('button');
            row.dataset.id = version.id;
            const title = element('strong', null, version.name);
            // Neighbouring revisions often have the same title. Show the line
            // that actually changed so two approvals are easy to recognise.
            const neighbour = versions[i - 1] || versions[i + 1];
            const otherLines = neighbour ? neighbour.text.split('\n') : [];
            const lines = version.text.split('\n');
            const summary = lines.find((line, n) => line.trim() && line !== otherLines[n])
                || lines.find(line => line.trim()) || 'Empty draft';
            const action = element('span', 'forward', 'Compare');
            const icon = element('i', 'material-icons', 'chevron_right');
            icon.setAttribute('aria-hidden', 'true');
            action.append(icon);
            row.append(element('span', 'serial', '#' + (i + 1)), title, element('small', null, summary), action);
            row.addEventListener('click', () => compare(version, true));
            fragment.append(row);
        }
        list.replaceChildren(fragment);
        if (versions.length) compare(selected() || versions[versions.length - 1], false);
        showList(false);
    }

    function versionError(message) {
        byId('version-error').textContent = message;
        if (message) name.setAttribute('aria-invalid', 'true');
        else name.removeAttribute('aria-invalid');
    }

    byId('versionsbutton').onclick = () => {
        notice.hidden = true;
        panel.classList.remove('detail');
        panel.showModal();
        renderVersions();
        if (!narrow.matches || !versions.length) name.focus();
        else byId('close-versions').focus();
    };
    byId('close-versions').onclick = () => panel.close();
    byId('back-to-list').onclick = () => showList(true);
    panel.addEventListener('cancel', e => {
        if (narrow.matches && panel.classList.contains('detail')) {
            e.preventDefault();
            showList(true);
        }
    });
    narrow.addEventListener('change', () => {
        if (!panel.open || !selected()) return;
        if (!narrow.matches) compare(selected(), panel.classList.contains('detail'));
        else if (panel.classList.contains('detail')) byId('back-to-list').focus();
        else showList(false);
    });
    list.addEventListener('keydown', e => {
        const current = e.target.closest('button');
        if (!current) return;
        const next = {
            ArrowUp:current.previousElementSibling, ArrowDown:current.nextElementSibling,
            Home:list.firstElementChild, End:list.lastElementChild
        }[e.key];
        if (next) {
            e.preventDefault();
            next.focus();
            compare(versions.find(v => v.id === next.dataset.id), false);
        }
    });

    name.oninput = () => versionError('');
    byId('new-version').onsubmit = event => {
        event.preventDefault();
        if (!name.value.trim()) {
            versionError('Enter a version name.');
            name.focus();
            return;
        }
        const current = JSON.parse(localStorage.getItem(key) || '[]');
        let id = 'v' + Date.now().toString(36);
        while (current.some(v => v.id === id)) id += '-1';
        current.push({id, name:name.value, text:editor.getValue()});
        try {
            localStorage.setItem(key, JSON.stringify(current));
        } catch {
            versionError('Could not save. Free browser storage and try again.');
            return;
        }
        selectedId = id;
        name.value = '';
        versionError('');
        renderVersions();
        showList(true);
    };

    function setDraft(text, restored) {
        if (panel.open) panel.close();
        if (byId('in').classList.contains('hidden')) byId('readbutton').click();
        const changed = text !== editor.getValue();
        if (changed) editor.setValue(text);
        editor.focus();
        if (restored) {
            notice.querySelector('span').textContent = restored;
            byId('revert').hidden = !changed;
            notice.hidden = false;
        }
    }
    byId('restore').onclick = () => {
        const version = selected();
        setDraft(version.text, 'Restored #' + (versions.indexOf(version) + 1));
    };
    editor.on('change', () => { notice.hidden = true; });
    byId('dismiss-result').onclick = () => { notice.hidden = true; editor.focus(); };
    byId('revert').onclick = () => { editor.undo(); editor.focus(); };

    function download() {
        const data = {draft:editor.getValue(), versions:JSON.parse(localStorage.getItem(key) || '[]')};
        save(JSON.stringify(data, null, 2), 'draft-and-versions.json', 'application/json;charset=utf-8');
    }
    byId('saveas-json').onclick = () => { download(); hideMenu(); };
    byId('download-json').onclick = download;
    byId('open-json').onclick = () => byId('json-file').click();
    byId('json-file').onchange = e => {
        const file = e.target.files[0];
        e.target.value = '';
        if (file) loadWorkspaceFile(file, true);
    };

    function parseTransfer(buffer) {
        const record = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(buffer));
        if (!record || typeof record.draft !== 'string' || !Array.isArray(record.versions)) {
            throw new Error('Expected a draft and version list.');
        }
        const seen = new Set();
        const items = record.versions.map(({id, name, text}) => {
            if (typeof id !== 'string' || !id.trim() || seen.has(id) ||
                typeof name !== 'string' || !name.trim() || typeof text !== 'string') {
                throw new Error('Invalid version.');
            }
            seen.add(id);
            return {id, name, text};
        });
        return {draft:record.draft, versions:items};
    }
    const quantity = count => count + (count === 1 ? ' version' : ' versions');
    window.loadWorkspaceFile = async function (file, json) {
        const request = ++fileRequest;
        const isTransfer = json || /\.json$/i.test(file.name) || file.type === 'application/json';
        try {
            const data = await file.arrayBuffer();
            if (request !== fileRequest) return;
            if (!isTransfer) {
                setDraft(new TextDecoder().decode(data));
                return;
            }
            pending = parseTransfer(data);
            const previous = JSON.parse(localStorage.getItem(key) || '[]').length;
            byId('transfer-title').textContent = 'Replace draft and versions?';
            byId('transfer-message').textContent =
                'Your current draft and ' + quantity(previous) + ' in this browser will be replaced by the draft and ' +
                quantity(pending.versions.length) + ' from “' + file.name + '”.\n\nYour Browser Save will stay unchanged.';
        } catch {
            pending = null;
            byId('transfer-title').textContent = isTransfer ? 'Invalid versions file' : 'Could not open file';
            byId('transfer-message').textContent = isTransfer
                ? 'Choose a UTF-8 JSON file with a draft and a list of versions. Each version needs a unique ID, a name and Markdown text.'
                : 'Try opening the document again.';
        }
        byId('transfer-error').textContent = '';
        byId('replace').hidden = !pending;
        byId('cancel-transfer').textContent = pending ? 'Cancel' : 'Close';
        transfer.showModal();
    };
    byId('cancel-transfer').onclick = () => transfer.close();
    transfer.onclose = () => { pending = null; };
    byId('replace').onclick = () => {
        try {
            localStorage.setItem(key, JSON.stringify(pending.versions));
        } catch {
            byId('transfer-error').textContent = 'Could not store these versions. Free browser storage and try again.';
            return;
        }
        const data = pending;
        transfer.close();
        selectedId = null;
        setDraft(data.draft, 'Opened ' + quantity(data.versions.length));
        // Import replaces both parts. An editor Undo would reverse the text alone.
        byId('revert').hidden = true;
    };

    const more = byId('morebutton');
    const options = byId('options');
    function closeMore() { more.setAttribute('aria-expanded', 'false'); }
    more.onclick = () => more.setAttribute('aria-expanded', more.getAttribute('aria-expanded') !== 'true');
    document.addEventListener('click', e => {
        if (more.contains(e.target)) return;
        if (options.contains(e.target) && more.getAttribute('aria-expanded') === 'true') more.focus();
        closeMore();
    });
    document.addEventListener('focusin', e => {
        if (e.target !== more && !options.contains(e.target)) closeMore();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && more.getAttribute('aria-expanded') === 'true') {
            closeMore();
            more.focus();
        }
    });
})();
