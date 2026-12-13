'use strict';

const byId = id => document.getElementById(id);
const versionsKey = 'markdown-editor.versions';
const panel = byId('versions');
const transfer = byId('transfer');
const nameField = byId('version-name');
const list = byId('saved-list');
const lines = byId('lines');
const small = matchMedia('(max-width: 720px)');
const tools = matchMedia('(max-width: 650px)');
let versions = [];
let selectedId;
let feedbackTimer;
let changeStarts = [];
let changeIndex = 0;

function make(tag, className, value) {
    const node = document.createElement(tag);
    node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
}

function arrangeTools() {
    byId('options').popover = tools.matches ? 'auto' : null;
}
arrangeTools();
tools.addEventListener('change', arrangeTools);
byId('options').addEventListener('click', () => {
    if (tools.matches) byId('options').hidePopover();
});
editor.addKeyMap({Esc: () => byId('versions-button').focus()});

function done(message, command, target = message) {
    clearTimeout(feedbackTimer);
    byId('feedback').hidden = false;
    byId('message').textContent = message;
    const button = byId('undo-version');
    button.hidden = !command;
    if (!command) {
        feedbackTimer = setTimeout(() => byId('feedback').hidden = true, 3000);
        return;
    }
    button.textContent = command;
    button.onclick = () => {
        if (command === 'Undo') {
            editor.undo();
            done('Draft recovered', 'Redo', target);
        } else {
            editor.redo();
            done(target, 'Undo');
        }
        editor.focus();
    };
}
editor.on('change', () => byId('feedback').hidden = true);

function showDraft(text) {
    if (panel.open) panel.close();
    if (byId('in').classList.contains('hidden')) toggleReadMode(byId('readbutton'));
    if (editor.getValue() !== text) editor.setValue(text);
    editor.focus();
}

// Keep Browser Save's "content" key independent from the version history.
function readVersions() {
    return JSON.parse(localStorage.getItem(versionsKey) || '[]');
}

function storeVersions(next) {
    localStorage.setItem(versionsKey, JSON.stringify(next));
    versions = next;
}

function storageError(node) {
    node.textContent = 'Could not save versions. Free space in browser storage and try again.';
}

function openVersions() {
    byId('feedback').hidden = true;
    panel.classList.remove('detail');
    nameField.oninput();
    try {
        versions = readVersions();
    } catch {
        storageError(byId('name-error'));
    }
    renderList();
    panel.showModal();
    if (!versions.length || !small.matches) nameField.focus();
    revealSelected(small.matches);
    jump(0);
}
byId('versions-button').onclick = openVersions;
byId('versions-close').onclick = () => panel.close();

function revealSelected(focus) {
    const selected = list.querySelector('[aria-current="true"]');
    if (!selected) return;
    selected.scrollIntoView({block: 'nearest'});
    if (focus) selected.focus({preventScroll:true});
}

function backToList() {
    panel.classList.remove('detail');
    revealSelected(true);
}
byId('versions-back').onclick = backToList;
panel.addEventListener('cancel', event => {
    if (small.matches && panel.classList.contains('detail')) {
        event.preventDefault();
        backToList();
    }
});
small.addEventListener('change', () => {
    if (!panel.open) return;
    if (small.matches && byId('version-form').contains(document.activeElement)) {
        panel.classList.remove('detail');
    }
    syncSelection();
    if (!small.matches || !panel.classList.contains('detail')) revealSelected(false);
});

function renderList() {
    panel.classList.toggle('empty', !versions.length);
    list.replaceChildren();
    if (!versions.length) {
        selectedId = undefined;
        panel.classList.remove('detail');
        return;
    }
    if (!versions.some(v => v.id === selectedId)) selectedId = versions.at(-1).id;
    for (let i = versions.length - 1; i >= 0; --i) {
        const version = versions[i];
        const button = make('button','version-row');
        const details = make('span','details');
        const preview = version.text.split('\n').find(s => s.trim()) || 'Empty draft';
        details.append(make('b','name',version.name),make('span','snippet',preview));
        const arrow = make('i','material-icons','chevron_right');
        arrow.setAttribute('aria-hidden','true');
        button.append(make('span','spoken','Compare '), make('span','serial','v' + (i+1)), details,
            make('span','spoken',' with current draft'), arrow);
        button.onclick = () => {
            selectVersion(version.id);
            panel.classList.add('detail');
            if (small.matches) byId('versions-back').focus();
            jump(0);
        };
        list.append(button);
    }
    selectVersion(selectedId);
}
list.addEventListener('keydown',event => {
    const dir = {ArrowDown:1, ArrowUp:-1}[event.key];
    if (!dir) return;
    event.preventDefault();
    const next = dir > 0 ? event.target.nextElementSibling : event.target.previousElementSibling;
    if (next) {
        next.focus();
        if (!small.matches) next.click();
    }
});
window.addEventListener('storage',event => {
    if (panel.open && event.key === versionsKey) {
        const refocus = list.contains(document.activeElement);
        versions = readVersions();
        renderList();
        revealSelected(refocus);
    }
});

nameField.oninput = () => {
    byId('name-error').textContent = '';
    nameField.removeAttribute('aria-invalid');
};
byId('version-form').onsubmit = async event => {
    event.preventDefault();
    const name = nameField.value.trim();
    if (!name) {
        byId('name-error').textContent = 'Enter a version name.';
        nameField.setAttribute('aria-invalid','true');
        nameField.focus();
        return;
    }
    const text = editor.getValue();
    function appendVersion() {
        const current = readVersions();
        let n = current.length + 1;
        while (current.some(v => v.id === 'v' + n)) ++n;
        const id = 'v' + n;
        storeVersions([...current, {id, name, text}]);
        selectedId = id;
    }
    try {
        if (navigator.locks) await navigator.locks.request(versionsKey, appendVersion);
        else appendVersion();
    } catch {
        storageError(byId('name-error'));
        return;
    }
    nameField.value = '';
    panel.close();
    editor.focus();
    done('Saved v' + versions.length + ' · ' + name);
};

// Find matching lines with Hirschberg's linear-space longest common subsequence.
// A newline belongs to the preceding line so final-newline edits stay visible.
function matches(a, b) {
    const result = [];
    function lengths(x, y) {
        let last = new Uint32Array(y.length+1);
        let row = new Uint32Array(y.length+1);
        for (const value of x) {
            for (let j = 1; j <= y.length; ++j) {
                row[j] = value === y[j-1] ? last[j-1]+1 : Math.max(row[j-1], last[j]);
            }
            [last,row] = [row,last];
        }
        return last;
    }
    function align(i, end, j, stop) {
        while (i < end && j < stop && a[i] === b[j]) result.push([i++,j++]);
        const originalEnd = end;
        while (i < end && j < stop && a[end-1] === b[stop-1]) { --end; --stop; }
        if (i+1 === end) {
            const found = b.indexOf(a[i],j);
            if (found >= 0 && found < stop) result.push([i,found]);
        } else if (i < end && j < stop) {
            const mid = (i+end) >> 1;
            const block = b.slice(j,stop);
            const left = lengths(a.slice(i,mid),block);
            const right = lengths(a.slice(mid,end).reverse(),block.reverse());
            let best = 0, split = 0;
            for (let k=0; k<=block.length; ++k) {
                const score = left[k] + right[block.length-k];
                if (score > best) {best=score; split=k;}
            }
            if (best) {
                align(i,mid,j,j+split);
                align(mid,end,j+split,stop);
            }
        }
        while (end < originalEnd) result.push([end++,stop++]);
    }
    align(0,a.length,0,b.length);
    return result;
}

function lineContent(node, text, other) {
    const raw = text.replace(/\n$/, '');
    const visible = raw.replace(/[ \t]+$/, s => s.replaceAll(' ','·').replaceAll('\t','→'));
    if (other) {
        const a = Array.from(visible), b = Array.from(other.replace(/\n$/, ''));
        let start=0, end=a.length, stop=b.length;
        while (start < end && a[start] === b[start]) ++start;
        while (start < end && start < stop && a[end-1] === b[stop-1]) { --end; --stop; }
        node.append(a.slice(0,start).join(''), make('mark','',a.slice(start,end).join('')),a.slice(end).join(''));
    } else node.textContent = visible;
    if (!raw) node.append(make('span','eol','↵'));
    if (!text.endsWith('\n') && (!other || other.endsWith('\n'))) {
        node.append(make('span','eol','No final newline'));
    }
}

function syncSelection() {
    const index = versions.findIndex(v => v.id === selectedId);
    Array.from(list.children).forEach((button,k) => {
        const selected = k === versions.length-index-1;
        button.setAttribute('aria-current', String(selected));
        button.tabIndex = selected || small.matches ? 0 : -1;
    });
    return index;
}

function selectVersion(id) {
    selectedId = id;
    const index = syncSelection();
    const version = versions[index];
    byId('chosen').textContent = 'v' + (index+1) + ' · ' + version.name;
    const draft = editor.getValue();
    const split = text => text.match(/[^\n]*\n|[^\n]+$/g) || [];
    const saved = split(version.text), current = split(draft);
    const same = matches(saved,current);
    const counts = byId('counts');
    const equal = draft === version.text;
    byId('restore').disabled = equal;
    byId('change-controls').hidden = equal;
    if (equal) counts.textContent = 'Matches current draft';
    else counts.replaceChildren(make('b','removed','−' + (saved.length-same.length) + ' removed'),
        ' ', make('b','added','+' + (current.length-same.length) + ' added'), ' in draft');

    const fragment = document.createDocumentFragment();
    changeStarts = [];
    function append(oldNo,newNo,text,other) {
        const kind = !oldNo ? 'added' : !newNo ? 'removed' : 'same';
        const row = make('div','diff-row ' + kind);
        const content = make('code','');
        const sign = make('b','sign',oldNo ? newNo ? '' : '−' : '+');
        if (kind === 'same') content.textContent = text.replace(/\n$/,'');
        else {
            sign.setAttribute('aria-hidden','true');
            row.append(make('span','spoken', kind + ' '));
            lineContent(content,text,other);
        }
        row.append(make('span','number',oldNo), make('span','number',newNo), sign, content);
        fragment.append(row);
        return row;
    }
    let i=0, j=0;
    for (const [end,stop] of [...same,[saved.length,current.length]]) {
        const start=i, from=j;
        let first;
        while (i < end) {
            const k=from+i-start;
            const row = append(i+1,'',saved[i],k < stop ? current[k] : null);
            if (!first) first=row;
            ++i;
        }
        while (j < stop) {
            const k=start+j-from;
            const row = append('',j+1,current[j],k < end ? saved[k] : null);
            if (!first) first=row;
            ++j;
        }
        if (first) changeStarts.push(first);
        if (i < saved.length) append(i+1,j+1,saved[i]);
        ++i;
        ++j;
    }
    lines.replaceChildren(fragment);
    lines.style.setProperty('--digits', String(Math.max(saved.length,current.length)).length + 'ch');
    lines.scrollTop = 0;
    byId('change-controls').hidden = changeStarts.length < 2;
    changeIndex = 0;
    jump(0);
}

function jump(step) {
    if (!changeStarts.length) return;
    changeIndex = (changeIndex + step + changeStarts.length) % changeStarts.length;
    const anchor = changeStarts[changeIndex];
    changeStarts.forEach(row => row.classList.toggle('at-change', row === anchor));
    byId('change-controls').title = 'Change ' + (changeIndex + 1) + ' of ' + changeStarts.length;
    lines.scrollTop = anchor.offsetTop - Math.min(lines.clientHeight * 0.22, 72);
}
byId('prev-change').onclick = () => jump(-1);
byId('next-change').onclick = () => jump(1);


byId('restore').onclick = () => {
    const index = versions.findIndex(v => v.id === selectedId);
    showDraft(versions[index].text);
    done('Restored v' + (index+1), 'Undo');
};

function exportTransfer() {
    const data = {draft:editor.getValue(), versions:readVersions()};
    save(JSON.stringify(data,null,2), 'draft-and-versions.json', 'application/json;charset=utf-8');
}
byId('export-json').onclick = exportTransfer;
byId('download-json').onclick = () => {
    exportTransfer();
    hideMenu();
};
byId('import-json').onclick = () => byId('json-file').click();
byId('json-file').onchange = event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (file) openTransfer(file);
};

function parseTransfer(raw) {
    const data = JSON.parse(raw);
    if (!data || typeof data.draft !== 'string' || !Array.isArray(data.versions)) throw Error();
    const ids = new Set();
    const versions = data.versions.map(({id,name,text}) => {
        if (typeof id !== 'string' || !id.trim() || ids.has(id) ||
            typeof name !== 'string' || !name.trim() || typeof text !== 'string') throw Error();
        ids.add(id);
        return {id,name,text};
    });
    return {draft:data.draft,versions};
}

function countLabel(n) {
    return n + (n === 1 ? ' version' : ' versions');
}

byId('cancel-transfer').onclick = () => transfer.close();
async function openTransfer(file) {
    const title = byId('transfer-title');
    const message = byId('transfer-message');
    const confirm = byId('accept-transfer');
    const error = byId('transfer-error');
    error.textContent = '';
    let incoming;
    try {
        const raw = new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
        incoming = parseTransfer(raw);
    } catch {
        title.textContent = 'Invalid versions file';
        message.textContent = 'Choose a JSON file with a draft and a list of versions. Each version needs a unique ID, a name and Markdown text.';
        confirm.textContent = 'Choose another file';
        confirm.onclick = () => {
            transfer.close();
            byId(panel.open ? 'json-file' : 'fileInput').click();
        };
        transfer.showModal();
        return;
    }
    title.textContent = 'Replace draft and versions?';
    message.textContent = '“' + file.name + '” contains a draft and ' + countLabel(incoming.versions.length)
        + '. Importing replaces your current draft and all saved versions in this browser ('
        + readVersions().length + '). Browser Save stays unchanged.';
    confirm.textContent = 'Replace';
    confirm.onclick = () => {
        try {
            storeVersions(incoming.versions);
        } catch {
            storageError(error);
            return;
        }
        selectedId = undefined;
        nameField.oninput();
        transfer.close();
        showDraft(incoming.draft);
        done('Imported draft and ' + countLabel(versions.length));
    };
    transfer.showModal();
}
