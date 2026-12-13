// Each saved item is a copy of the editor text. The upstream "content" key
// is written only by Browser Save.
const openTransfer = (() => {
    'use strict';
    const byId = id => document.getElementById(id);
    const panel = byId('versions');
    const list = byId('version-list');
    const nameInput = byId('version-name');
    const picker = byId('version-picker');
    const review = byId('import-review');
    const historyKey = 'markdown-editor.versions';
    const versionsFromDisk = () => JSON.parse(localStorage.getItem(historyKey) || '[]');
    let versions = versionsFromDisk();
    let selectedId;
    let pending;
    let feedbackTimer;

    function announce(text) {
        const message = byId('feedback');
        clearTimeout(feedbackTimer);
        message.textContent = text;
        feedbackTimer = setTimeout(() => { message.textContent = ''; }, 3800);
    }

    function showError(message) {
        byId('summary').querySelector('.saved-note')?.remove();
        const error = byId('version-error');
        error.textContent = message;
        error.hidden = !message;
    }

    function storeVersions(next) {
        try {
            localStorage.setItem(historyKey, JSON.stringify(next));
        } catch (error) {
            showError('Browser storage is full. Export your work as JSON before freeing space.');
            return false;
        }
        versions = next;
        return true;
    }

    // Find the longest ordered set of matching lines. Store links only for
    // matches, so small edits to long documents don't need a square matrix.
    function lineDiff(before, after) {
        const a = before === '' ? [] : before.split('\n');
        const b = after === '' ? [] : after.split('\n');
        const rows = [];
        let left = 0;
        let right = 0;
        function emit(kind) {
            const text = kind === '+' ? b[right] : a[left];
            rows.push({ kind, text, old: kind === '+' ? '' : ++left, fresh: kind === '-' ? '' : ++right });
        }
        function gap(i, j) {
            while (left < i) emit('-');
            while (right < j) emit('+');
        }
        while (left < a.length && a[left] === b[right]) emit(' ');
        let iEnd = a.length;
        let jEnd = b.length;
        while (iEnd > left && jEnd > right && a[iEnd - 1] === b[jEnd - 1]) {
            --iEnd;
            --jEnd;
        }
        const positions = new Map();
        for (let j = jEnd - 1; j >= right; --j) {
            if (!positions.has(b[j])) positions.set(b[j], []);
            positions.get(b[j]).push(j);
        }
        const tails = [];
        for (let i = left; i < iEnd; ++i) {
            for (const j of positions.get(a[i]) || []) {
                let lo = 0, hi = tails.length;
                while (lo < hi) {
                    const middle = (lo + hi) >>> 1;
                    if (tails[middle].j < j) lo = middle + 1;
                    else hi = middle;
                }
                if (!tails[lo] || tails[lo].j !== j) tails[lo] = {i, j, prior: tails[lo - 1]};
            }
        }
        const matched = [];
        for (let link = tails[tails.length - 1]; link; link = link.prior) matched.push(link);
        for (const {i, j} of matched.reverse()) {
            gap(i, j);
            emit(' ');
        }
        gap(iEnd, jEnd);
        while (left < a.length) emit(' ');
        return rows;
    }

    function piece(tag, content, className) {
        const element = document.createElement(tag);
        element.textContent = content;
        if (className) element.className = className;
        return element;
    }

    function compare(index) {
        const version = versions[index];
        selectedId = version.id;
        picker.value = selectedId;
        for (const row of list.children) {
            row.setAttribute('aria-pressed', row.value === selectedId);
        }
        const draft = editor.getValue();
        const changes = byId('changes');
        const summary = byId('summary');
        const rows = lineDiff(version.text, draft);
        const added = rows.filter(row => row.kind === '+').length;
        const removed = rows.filter(row => row.kind === '-').length;
        byId('direction').textContent = 'V' + (index + 1) + ' → Current draft';
        byId('restore').disabled = !added && !removed;
        if (!added && !removed) {
            summary.replaceChildren(piece('i', 'check', 'material-icons'), 'Matches current draft');
        } else {
            summary.replaceChildren(piece('span', '− ' + removed + ' removed', 'deletions'),
                                    piece('span', '+ ' + added + ' added', 'additions'));
        }
        const fragment = document.createDocumentFragment();
        let firstChange;
        for (const {kind, text, old, fresh} of rows) {
            const type = kind === '+' ? 'added' : kind === '-' ? 'removed' : 'context';
            const line = piece('div', '', 'diff-row ' + type);
            const code = piece('code', text);
            if (kind !== ' ') {
                if (!firstChange) firstChange = line;
                const trailing = text.match(/[ \t]+$/);
                if (trailing) {
                    code.textContent = text.slice(0, -trailing[0].length);
                    const space = piece('span', trailing[0], 'whitespace');
                    space.dataset.visible = trailing[0].replace(/ /g, '·').replace(/\t/g, '→');
                    code.append(space);
                }
            }
            line.append(piece('span', old), piece('span', fresh), piece('b', kind), code);
            fragment.append(line);
        }
        if (!rows.length) fragment.append(piece('p', 'Empty draft'));
        changes.replaceChildren(fragment);
        changes.scrollTop = firstChange ? firstChange.offsetTop - 60 : 0;
    }

    function render() {
        const hasVersions = versions.length > 0;
        byId('version-workspace').hidden = !hasVersions;
        byId('empty-versions').hidden = hasVersions;
        panel.classList.toggle('has-history', hasVersions);
        list.replaceChildren();
        picker.replaceChildren();
        if (!hasVersions) return;
        for (let i = versions.length - 1; i >= 0; --i) {
            const version = versions[i];
            const ordinal = 'V' + (i + 1);
            const row = piece('button', '');
            row.value = version.id;
            row.title = 'Compare ' + ordinal + ' with current draft';
            row.append(piece('span', ordinal), piece('b', version.name));
            row.addEventListener('click', () => compare(i));
            list.append(row);
            picker.add(new Option(ordinal + ' · ' + version.name, version.id));
        }
        const index = versions.findIndex(version => version.id === selectedId);
        compare(index === -1 ? versions.length - 1 : index);
        list.querySelector('[aria-pressed="true"]').scrollIntoView({block: 'nearest'});
    }

    function openPanel() {
        byId('feedback').textContent = '';
        versions = versionsFromDisk();
        showError('');
        if (!panel.open) panel.showModal();
        render();
        if (window.matchMedia('(min-width: 681px)').matches) nameInput.focus();
        else byId('close-versions').focus();
    }

    editor.on('change', () => { byId('feedback').textContent = ''; });
    byId('versions-button').onclick = openPanel;
    byId('close-versions').onclick = () => panel.close();
    picker.onchange = () => compare(versions.length - picker.selectedIndex - 1);
    nameInput.oninput = () => showError('');
    byId('create-version').onsubmit = event => {
        event.preventDefault();
        const name = nameInput.value.trim();
        if (!name) {
            showError('Enter a version name.');
            nameInput.focus();
            return;
        }
        const existing = versionsFromDisk();
        let next = Date.now();
        while (existing.some(v => v.id === 'v' + next)) ++next;
        const item = { id: 'v' + next, name, text: editor.getValue() };
        if (!storeVersions([...existing, item])) return;
        selectedId = item.id;
        showError('');
        nameInput.value = '';
        nameInput.blur();
        render();
        byId('summary').firstElementChild.after(piece('span', 'Saved V' + versions.length + ' ·', 'saved-note'));
        if (window.matchMedia('(max-width: 680px)').matches) picker.focus();
        else list.firstElementChild.focus();
    };

    function applyDraft(text) {
        if (panel.open) panel.close();
        if (byId('in').classList.contains('hidden')) byId('readbutton').click();
        // CodeMirror's setValue is a single native history operation.
        if (editor.getValue() !== text) editor.setValue(text);
        editor.focus();
        editor.scrollTo(0, 0);
        byId('out').scrollTop = 0;
    }

    byId('restore').onclick = () => {
        const index = versions.findIndex(v => v.id === selectedId);
        applyDraft(versions[index].text);
        const key = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘Z' : 'Ctrl+Z';
        announce('Restored V' + (index + 1) + ' · ' + key + ' to undo');
    };

    byId('export-json').onclick = () => {
        const data = { draft: editor.getValue(), versions };
        save(JSON.stringify(data, null, 2), 'markdown-versions.json', 'application/json;charset=utf-8');
    };
    byId('import-json').onclick = () => byId('transfer-file').click();
    byId('transfer-file').onchange = event => {
        const file = event.target.files[0];
        event.target.value = '';
        if (file) readTransfer(file);
    };

    function parseTransfer(source) {
        const data = JSON.parse(source);
        if (!data || typeof data.draft !== 'string' || !Array.isArray(data.versions)) {
            throw Error('Expected a draft and a list of versions.');
        }
        const seen = new Set();
        const incoming = data.versions.map((item, i) => {
            if (!item || typeof item.id !== 'string' || !item.id.trim() ||
                typeof item.name !== 'string' || !item.name.trim() || typeof item.text !== 'string') {
                throw Error('Invalid ID, name or text in version ' + (i + 1) + '.');
            }
            if (seen.has(item.id)) throw Error('Version IDs must be unique.');
            seen.add(item.id);
            return {id: item.id, name: item.name, text: item.text};
        });
        return { draft: data.draft, versions: incoming };
    }

    function count(n) {
        return n + (n === 1 ? ' version' : ' versions');
    }

    async function readTransfer(file) {
        showError('');
        try {
            const data = await file.arrayBuffer();
            pending = parseTransfer(new TextDecoder('utf-8', {fatal: true}).decode(data));
        } catch (error) {
            if (!panel.open) openPanel();
            const reason = error instanceof SyntaxError || error instanceof TypeError ?
                'Choose a valid UTF-8 JSON file.' : error.message;
            showError('Import failed. ' + reason + ' Your work is unchanged.');
            return;
        }
        const previous = versionsFromDisk().length;
        byId('import-description').textContent = 'Importing ' + file.name + ' will replace your current draft and all saved versions in this browser (' + previous + ').';
        const firstLine = pending.draft.split('\n', 1)[0].slice(0, 80);
        byId('import-preview').textContent = (firstLine || (pending.draft ? 'Untitled draft' : 'Empty draft')) + ' · ' + count(pending.versions.length);
        review.showModal();
    }

    review.onclose = () => { pending = undefined; };
    byId('cancel-import').onclick = () => review.close();
    byId('confirm-import').onclick = () => {
        const incoming = pending;
        review.close();
        if (!panel.open) openPanel();
        if (!storeVersions(incoming.versions)) return;
        selectedId = undefined;
        nameInput.value = '';
        applyDraft(incoming.draft);
        announce('Imported draft and ' + count(versions.length));
    };
    return readTransfer;
})();
