// Return a shortest line edit script. Hirschberg's LCS keeps memory linear
// even when the two documents have large, unrelated sections.
function versionChanges(before, after) {
    function lines(text) {
        if (!text) return [];
        const result = text.split('\n');
        if (text.endsWith('\n')) result[result.length - 1] = null;
        return result;
    }
    const left = lines(before);
    const right = lines(after);
    const changes = [];

    function lengths(a, b, c, d, reverse) {
        const row = new Uint32Array(d - c + 1);
        for (let i = 0; i < b - a; i++) {
            let previous = 0;
            const line = left[reverse ? b - 1 - i : a + i];
            for (let j = 1; j <= d - c; j++) {
                const above = row[j];
                row[j] = line === right[reverse ? d - j : c + j - 1]
                    ? previous + 1 : Math.max(row[j - 1], above);
                previous = above;
            }
        }
        return row;
    }

    function middle(a, b, c, d, mid) {
        const first = lengths(a, mid, c, d, false);
        const last = lengths(mid, b, c, d, true);
        let best = -1;
        let split = c;
        for (let j = c; j <= d; j++) {
            const score = first[j - c] + last[d - j];
            if (score > best) {
                best = score;
                split = j;
            }
        }
        return split;
    }

    function compare(a, b, c, d) {
        while (a < b && c < d && left[a] === right[c]) {
            changes.push({old: ++a, current: ++c, text: left[a - 1]});
        }
        let suffix = 0;
        while (a < b && c < d && left[b - 1] === right[d - 1]) {
            b--;
            d--;
            suffix++;
        }
        if (a === b || c === d || b - a === 1) {
            const match = a < b ? right.indexOf(left[a], c) : -1;
            const found = match >= c && match < d;
            if (!found) {
                while (a < b) changes.push({old: ++a, text: left[a - 1]});
            }
            while (c < d) {
                if (found && c === match) {
                    changes.push({old: ++a, current: ++c, text: right[c - 1]});
                } else {
                    changes.push({current: ++c, text: right[c - 1]});
                }
            }
        } else {
            const mid = Math.floor((a + b) / 2);
            const split = middle(a, b, c, d, mid);
            compare(a, mid, c, split);
            compare(mid, b, split, d);
        }
        while (suffix-- > 0) changes.push({old: ++b, current: ++d, text: left[b - 1]});
    }
    compare(0, left.length, 0, right.length);
    return changes;
}

(function() {
    const byId = id => document.getElementById(id);
    const storageKey = 'markdown-editor.versions';
    const panel = byId('versions');
    const nameField = byId('versionName');
    const versionList = byId('versionList');
    const status = byId('versionStatus');
    const transfer = byId('transfer');
    const notice = byId('notice');
    let selected;
    let noticeTimer;
    let pending;

    function element(tag, className, text) {
        const node = document.createElement(tag);
        node.className = className;
        node.textContent = text;
        return node;
    }

    function readVersions() {
        return JSON.parse(localStorage.getItem(storageKey) || '[]');
    }

    function writeVersions(versions) {
        localStorage.setItem(storageKey, JSON.stringify(versions));
    }

    function dismissNotice() {
        clearTimeout(noticeTimer);
        notice.hidden = true;
    }

    function notify(message, undo) {
        dismissNotice();
        notice.querySelector('span').textContent = message;
        byId('undoRestore').hidden = !undo;
        notice.hidden = false;
        noticeTimer = setTimeout(dismissNotice, 6000);
    }

    function showDraft(text) {
        if (panel.open) panel.close();
        if (byId('readbutton').classList.contains('selected')) byId('readbutton').click();
        // One CodeMirror history event, including the final line break.
        editor.setValue(text);
        editor.focus();
    }

    editor.on('change', dismissNotice);
    byId('undoRestore').onclick = function() {
        editor.undo();
        editor.focus();
    };

    function displayList() {
        byId('historyView').hidden = false;
        byId('compareView').hidden = true;
        byId('backVersions').hidden = true;
        byId('versionsTitle').textContent = 'Versions';
        status.textContent = '';
        versionList.replaceChildren();
        const versions = readVersions();
        if (!versions.length) {
            versionList.append(element('p', 'emptyMessage', 'No saved versions yet.'));
        }
        for (let i = versions.length - 1; i >= 0; i--) {
            const version = versions[i];
            const row = element('button', 'versionRow', '');
            const details = element('span', 'versionDetails', '');
            const firstLine = version.text.trimStart().split('\n', 1)[0];
            details.append(element('strong', '', version.name),
                element('span', 'excerpt', firstLine || 'Empty draft'));
            row.append(element('span', 'versionNumber', '#' + (i + 1)), details,
                element('span', 'compareLink', 'Compare'));
            row.title = 'Compare #' + (i + 1) + ' ' + version.name + ' with current draft';
            row.onclick = () => compare(version, i + 1, row);
            versionList.append(row);
        }
        versionList.scrollTop = 0;
    }

    function openVersions() {
        if (menuVisible) hideMenu();
        dismissNotice();
        displayList();
        panel.showModal();
        if (matchMedia('(pointer: fine)').matches) nameField.focus();
    }

    byId('versionsbutton').onclick = openVersions;
    byId('closeVersions').onclick = () => panel.close();
    panel.onclose = function() {
        nameField.value = '';
        byId('saveVersionButton').disabled = true;
        selected = null;
    };
    nameField.oninput = () => {
        byId('saveVersionButton').disabled = !nameField.value.trim();
        status.textContent = '';
    };

    byId('saveVersion').onsubmit = function(event) {
        event.preventDefault();
        const name = nameField.value.trim();
        if (!name) return;
        const versions = readVersions();
        const ids = new Set(versions.map(version => version.id));
        let number = versions.length + 1;
        while (ids.has('v' + number)) number++;
        versions.push({id: 'v' + number, name, text: editor.getValue()});
        try {
            writeVersions(versions);
        } catch {
            status.textContent = 'Could not save this version. Browser storage is full or unavailable.';
            return;
        }
        nameField.value = '';
        byId('saveVersionButton').disabled = true;
        displayList();
        status.textContent = 'Saved version #' + versions.length + '.';
        versionList.firstElementChild.focus();
    };

    function changeRow(line) {
        const type = !line.old ? 'added' : !line.current ? 'removed' : 'unchanged';
        const row = element('div', 'changeRow ' + type, '');
        const sign = !line.old ? '+' : !line.current ? '−' : '';
        const code = element('code', '', '');
        if (line.text === null || line.text === '') {
            code.append(element('em', '', line.text === null ? 'Final newline' : 'Blank line'));
        } else {
            const body = line.text.replace(/[ \t]+$/, '');
            const trailing = line.text.slice(body.length).replace(/ /g, '·').replace(/\t/g, '→');
            code.textContent = body;
            if (trailing) {
                const spaces = element('span', 'whitespace', trailing);
                spaces.title = 'Trailing spaces (·) and tabs (→)';
                code.append(spaces);
            }
        }
        row.append(element('span', 'lineNumber', line.old || ''), element('span', 'lineNumber', line.current || ''),
            element('span', 'sign', sign), code);
        return row;
    }

    function compare(version, number, row) {
        selected = {version, number, row};
        const text = editor.getValue();
        const changes = versionChanges(version.text, text);
        const added = changes.filter(line => !line.old).length;
        const removed = changes.filter(line => !line.current).length;
        byId('historyView').hidden = true;
        byId('compareView').hidden = false;
        byId('backVersions').hidden = false;
        byId('versionsTitle').textContent = 'Compare';
        const heading = byId('comparedVersion');
        heading.textContent = '#' + number + ' ' + version.name;
        heading.title = heading.textContent;
        const summary = byId('changeSummary');
        const comparison = byId('comparison');
        summary.replaceChildren();
        comparison.replaceChildren();
        byId('restoreVersion').disabled = text === version.text;
        if (text === version.text) {
            comparison.append(element('p', 'emptyMessage', 'No changes. This version matches your current draft.'));
        } else {
            summary.append(element('span', 'removed', '− ' + removed + ' removed'),
                element('span', 'added', '+ ' + added + ' added'));
            const fragment = document.createDocumentFragment();
            let gap = 0;
            const changed = line => line && (!line.old || !line.current);
            for (let i = 0; i < changes.length; i++) {
                const line = changes[i];
                if (!changed(line) && !changed(changes[i - 1]) && !changed(changes[i + 1])) {
                    gap++;
                    continue;
                }
                if (gap) {
                    fragment.append(element('div', 'gap', gap + ' unchanged ' + (gap === 1 ? 'line' : 'lines')));
                    gap = 0;
                }
                fragment.append(changeRow(line));
            }
            if (gap) fragment.append(element('div', 'gap', gap + ' unchanged ' + (gap === 1 ? 'line' : 'lines')));
            comparison.append(fragment);
        }
        comparison.scrollTop = 0;
        comparison.focus();
    }

    function backToList() {
        byId('historyView').hidden = false;
        byId('compareView').hidden = true;
        byId('backVersions').hidden = true;
        byId('versionsTitle').textContent = 'Versions';
        selected.row.focus();
        selected = null;
    }
    byId('backVersions').onclick = byId('cancelComparison').onclick = backToList;
    panel.oncancel = function(event) {
        if (selected) {
            event.preventDefault();
            backToList();
        }
    };
    byId('restoreVersion').onclick = function() {
        const {version, number} = selected;
        showDraft(version.text);
        notify('Restored version #' + number, true);
    };

    byId('exportVersions').onclick = function() {
        const bundle = {draft: editor.getValue(), versions: readVersions()};
        save(JSON.stringify(bundle, null, 2), 'markdown-versions.json', 'application/json;charset=utf-8');
    };

    byId('importVersions').onclick = () => byId('versionFile').click();
    byId('versionFile').onchange = function() {
        if (this.files[0]) openVersionFile(this.files[0]);
        this.value = '';
    };

    function parseTransfer(text) {
        const data = JSON.parse(text);
        if (!data || typeof data.draft !== 'string' || !Array.isArray(data.versions)) {
            throw new Error('Expected a Markdown draft and a versions array.');
        }
        const ids = new Set();
        const versions = data.versions.map((entry, i) => {
            if (!entry || typeof entry.id !== 'string' || !entry.id.trim() || ids.has(entry.id) ||
                typeof entry.name !== 'string' || !entry.name.trim() || typeof entry.text !== 'string') {
                throw new Error('Version #' + (i + 1) + ' needs a unique ID, a name and Markdown text.');
            }
            ids.add(entry.id);
            return {id: entry.id, name: entry.name, text: entry.text};
        });
        return {draft: data.draft, versions};
    }

    function transferError(message) {
        pending = null;
        byId('transferTitle').textContent = 'Could not open file';
        byId('transferMessage').textContent = message + ' Your draft and versions are unchanged.';
        byId('cancelTransfer').textContent = 'Close';
        byId('replaceTransfer').hidden = true;
    }

    window.openVersionFile = async function(file) {
        if (transfer.open) return;
        try {
            const text = new TextDecoder('utf-8', {fatal: true}).decode(await file.arrayBuffer());
            pending = parseTransfer(text);
            const count = pending.versions.length;
            byId('transferTitle').textContent = 'Replace draft and versions?';
            byId('transferMessage').textContent = '“' + file.name + '” will replace your current draft and all saved versions with the draft and ' +
                count + (count === 1 ? ' version' : ' versions') + ' in this file. Browser Save will stay unchanged.';
            byId('cancelTransfer').textContent = 'Cancel';
            byId('replaceTransfer').hidden = false;
        } catch (error) {
            transferError(error.constructor === Error ? error.message : 'Choose a valid UTF-8 versions JSON file.');
        }
        transfer.showModal();
    };

    byId('cancelTransfer').onclick = () => transfer.close();
    transfer.onclose = () => { pending = null; };
    byId('replaceTransfer').onclick = function() {
        try {
            writeVersions(pending.versions);
        } catch {
            transferError('Browser storage is full or unavailable.');
            return;
        }
        const count = pending.versions.length;
        transfer.close();
        showDraft(pending.draft);
        notify('Opened draft and ' + count + (count === 1 ? ' version' : ' versions'));
    };

    const more = byId('morebutton');
    more.onclick = () => more.setAttribute('aria-expanded', more.getAttribute('aria-expanded') !== 'true');
    document.addEventListener('click', function(event) {
        if (!more.contains(event.target)) more.setAttribute('aria-expanded', 'false');
        if (menuVisible && !byId('menu').contains(event.target) && !byId('savebutton').contains(event.target)) hideMenu();
    });
    document.addEventListener('keydown', function(event) {
        if (panel.open || transfer.open || document.body.classList.contains('stop-scrolling')) return;
        if (event.key === 'Escape' && more.getAttribute('aria-expanded') === 'true') {
            more.setAttribute('aria-expanded', 'false');
            more.focus();
        } else if (event.key === 'Escape' && editor.hasFocus()) {
            byId('versionsbutton').focus();
        } else if (event.altKey && event.key.toLowerCase() === 'v') {
            event.preventDefault();
            openVersions();
        }
    });
})();
