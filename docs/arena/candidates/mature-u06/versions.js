// A line owns its terminating LF. This makes a blank line, an empty file and
// a final line with no line break distinguishable without trimming Markdown.
function lineDiff(before, after) {
    const lines = text => text.match(/[^\n]*\n|[^\n]+$/g) || [];
    const a = lines(before);
    const b = lines(after);
    const rows = [];

    // Hirschberg's LCS split keeps just one row of scores in either direction.
    function scores(i, j, x, y, reverse) {
        const widths = new Uint32Array(y - x + 1);
        for (let k = 0; k < j - i; k++) {
            const line = a[reverse ? j - k - 1 : i + k];
            let diagonal = 0;
            for (let n = 1; n <= y - x; n++) {
                const above = widths[n];
                widths[n] = line === b[reverse ? y - n : x + n - 1]
                    ? diagonal + 1 : Math.max(above, widths[n - 1]);
                diagonal = above;
            }
        }
        return widths;
    }

    function split(i, mid, j, x, y) {
        const left = scores(i, mid, x, y, false);
        const right = scores(mid, j, x, y, true);
        let best = -1;
        let at = x;
        for (let k = x; k <= y; k++) {
            const count = left[k - x] + right[y - k];
            if (count > best) {
                best = count;
                at = k;
            }
        }
        return at;
    }

    function compare(i, j, x, y) {
        while (i < j && x < y && a[i] === b[x]) {
            rows.push(['same', a[i++]]);
            x++;
        }
        const end = j;
        while (i < j && x < y && a[j - 1] === b[y - 1]) {
            j--;
            y--;
        }
        if (i === j || x === y) {
            while (i < j) rows.push(['removed', a[i++]]);
            while (x < y) rows.push(['added', b[x++]]);
        } else if (j - i === 1) {
            const hit = b.indexOf(a[i], x);
            if (hit < 0 || hit >= y) rows.push(['removed', a[i]]);
            for (; x < y; x++) rows.push([hit === x ? 'same' : 'added', b[x]]);
        } else {
            const mid = Math.floor((i + j) / 2);
            const at = split(i, mid, j, x, y);
            compare(i, mid, x, at);
            compare(mid, j, at, y);
        }
        while (j < end) rows.push(['same', a[j++]]);
    }
    compare(0, a.length, 0, b.length);
    return rows;
}

const versionStore = 'markdown-editor.versions';
const byId = id => document.getElementById(id);
const panel = byId('versions');
const versionName = byId('version-name');
const versionList = byId('version-list');
const confirmImport = byId('confirm-import');
const mobile = matchMedia('(max-width: 739px)');
let selected = null;
let versions = getVersions();

function getVersions() {
    return JSON.parse(localStorage.getItem(versionStore) || '[]');
}

function keepVersions(next) {
    try {
        localStorage.setItem(versionStore, JSON.stringify(next));
        versions = next;
        return true;
    } catch (e) {
        showMessage('Unable to store versions', 'Free some browser storage and try again. Your current draft and versions are unchanged.');
        return false;
    }
}

function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

function showList() {
    panel.classList.remove('detail');
    panel.querySelector('h2').textContent = 'Versions';
}

function renderHistory() {
    const empty = !versions.length;
    panel.classList.toggle('empty', empty);
    byId('empty').hidden = !empty;
    byId('comparison').hidden = empty;
    versionList.replaceChildren();
    for (let i = versions.length - 1; i >= 0; i--) {
        const version = versions[i];
        const row = element('button', 'version-row', '');
        row.type = 'button';
        row.title = 'Compare version ' + (i + 1) + ' with current draft';
        row.setAttribute('aria-label', 'Compare version ' + (i + 1) + ', ' + version.name);
        row.setAttribute('aria-pressed', version === selected);
        row.append(element('span', 'ordinal', 'v' + (i + 1)), element('bdi', 'name', version.name));
        const arrow = element('i', 'material-icons', 'chevron_right');
        arrow.setAttribute('aria-hidden', 'true');
        row.append(arrow);
        row.onclick = () => {
            selected = version;
            for (const button of versionList.children) button.setAttribute('aria-pressed', button === row);
            if (mobile.matches) {
                panel.classList.add('detail');
                panel.querySelector('h2').textContent = version.name;
                byId('version-back').focus();
            }
            renderComparison();
        };
        versionList.append(row);
    }
    if (selected && (!mobile.matches || panel.classList.contains('detail'))) renderComparison();
}

function renderComparison() {
    const draft = editor.getValue();
    const rows = lineDiff(selected.text, draft);
    const diff = byId('diff');
    const summary = byId('summary');
    byId('from-version').textContent = 'v' + (versions.indexOf(selected) + 1);
    const fragment = document.createDocumentFragment();
    let oldLine = 0, newLine = 0, removed = 0, added = 0;
    let firstChange;
    for (const [kind, line] of rows) {
        const row = element('div', 'diff-line ' + kind, '');
        if (kind === 'added') added++;
        if (kind === 'removed') removed++;
        if (!firstChange && kind !== 'same') firstChange = row;
        row.append(
            element('span', 'old-line', kind === 'added' ? '' : ++oldLine),
            element('span', 'new-line', kind === 'removed' ? '' : ++newLine),
            element('span', 'marker', {same: '', removed: '−', added: '+'}[kind])
        );
        const content = element('code', 'line-text', line.replace(/\n$/, ''));
        if (kind !== 'same') {
            const spaces = content.textContent.match(/[ \t]+$/);
            if (spaces) {
                content.textContent = content.textContent.slice(0, -spaces[0].length);
                const tail = element('span', 'whitespace', spaces[0]);
                tail.title = 'Trailing whitespace';
                content.append(tail);
            }
            if (!line.endsWith('\n')) {
                content.append(element('small', 'newline', 'No final newline'));
            } else if (line === '\n') {
                content.append(element('small', 'newline', 'Blank line'));
            }
        }
        row.append(content);
        fragment.append(row);
    }
    summary.replaceChildren();
    byId('restore').disabled = !firstChange;
    if (firstChange) {
        summary.append(element('span', 'minus', '−' + removed + ' removed'),
                       element('span', 'plus', '+' + added + ' added'));
    } else {
        summary.append(element('span', 'plus', 'Matches current draft'));
    }
    diff.replaceChildren(fragment);
    diff.scrollTop = firstChange ? firstChange.offsetTop - 64 : 0;
}

byId('versions-button').onclick = () => {
    versions = getVersions();
    selected = versions[versions.length - 1];
    showList();
    byId('name-error').hidden = true;
    versionName.removeAttribute('aria-invalid');
    panel.showModal();
    renderHistory();
    if (!mobile.matches) versionName.focus();
};
byId('version-close').onclick = () => panel.close();
byId('version-back').onclick = () => {
    showList();
    versionList.querySelector('[aria-pressed="true"]').focus();
};
panel.addEventListener('cancel', e => {
    if (mobile.matches && panel.classList.contains('detail')) {
        e.preventDefault();
        byId('version-back').click();
    }
});
mobile.addEventListener('change', () => {
    if (!panel.open) return;
    showList();
    renderHistory();
});

versionName.oninput = () => {
    versionName.removeAttribute('aria-invalid');
    byId('name-error').hidden = true;
};
byId('new-version').onsubmit = e => {
    e.preventDefault();
    const name = versionName.value.trim();
    if (!name) {
        versionName.setAttribute('aria-invalid', 'true');
        byId('name-error').hidden = false;
        versionName.focus();
        return;
    }
    const saved = getVersions();
    let n = saved.length + 1;
    while (saved.some(v => v.id === 'v' + n)) n++;
    const version = {id: 'v' + n, name, text: editor.getValue()};
    if (!keepVersions([...saved, version])) return;
    selected = version;
    versionName.value = '';
    byId('version-status').textContent = 'Saved version ' + versions.length + ', ' + name;
    renderHistory();
    versionList.scrollTop = 0;
    versionList.firstElementChild.focus();
};
byId('restore').onclick = () => {
    panel.close();
    loadDraft(selected.text);
    showNotice('Restored v' + (versions.indexOf(selected) + 1), true);
};

function exportVersions() {
    const data = {draft: editor.getValue(), versions: getVersions()};
    save(JSON.stringify(data, null, 2), 'draft-and-versions.json', 'application/json;charset=utf-8');
}
byId('export').onclick = exportVersions;
byId('saveas-json').onclick = () => {
    hideMenu();
    exportVersions();
};
byId('import').onclick = () => byId('transfer-file').click();
byId('transfer-file').onchange = e => {
    const file = e.target.files[0];
    e.target.value = '';
    readDocument(file, true);
};

function reviewTransfer(filename, data) {
    if (!data || typeof data.draft !== 'string' || !Array.isArray(data.versions)) {
        throw new Error('Invalid transfer');
    }
    const ids = new Set();
    const next = data.versions.map(v => {
        if (!v || typeof v.id !== 'string' || !v.id.trim() || ids.has(v.id)
            || typeof v.name !== 'string' || !v.name.trim() || typeof v.text !== 'string') {
            throw new Error('Invalid version');
        }
        ids.add(v.id);
        return {id: v.id, name: v.name, text: v.text};
    });
    const describe = n => n + (n === 1 ? ' version' : ' versions');
    byId('transfer-details').textContent = 'Your current draft and version list ('
        + describe(versions.length) + ') will be replaced by the draft and '
        + describe(next.length) + ' from “' + filename + '”.';
    confirmImport.returnValue = 'cancel';
    confirmImport.onclose = () => {
        if (confirmImport.returnValue !== 'replace' || !keepVersions(next)) return;
        if (panel.open) panel.close();
        selected = null;
        versionName.value = '';
        loadDraft(data.draft);
        showNotice('Imported draft and ' + describe(next.length));
    };
    confirmImport.showModal();
}

window.addEventListener('storage', event => {
    if (event.key !== versionStore && event.key !== null) return;
    versions = getVersions();
    if (!panel.open) return;
    selected = versions.find(v => selected && v.id === selected.id) || versions[versions.length - 1];
    showList();
    renderHistory();
});
