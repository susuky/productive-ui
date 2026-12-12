'use strict';

const byId = id => document.getElementById(id);
const preview = byId('out');
const compact = matchMedia('(max-width: 950px)');
const nav = byId('navigator');
const drawer = byId('drawer');
const filter = byId('search');
const markDialog = byId('markDialog');
const markName = byId('markName');
const menuButton = byId('more');
const options = byId('options');
const workspaceKey = 'markdownEditor.workspace';
let reading = false;
let readingAt = {line: 0, ch: 0};
let previewScroll = 0;
let marks = [];
let originalText;
let normalizedText;
let dirty = false;
let loading = false;
let selectedMark;
let timer;

function notice(message) {
    const status = byId('status');
    status.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => status.textContent = '', 3400);
}

// CodeMirror uses LF internally. Preserve exact file text on an unchanged export.
function sourceText() {
    const text = editor.getValue();
    if (text === normalizedText) return originalText;
    const ending = originalText.match(/\r\n?|\n/)?.[0];
    return ending && ending !== '\n' ? text.replace(/\n/g, ending) : text;
}

function position() {
    if (reading) return readingAt;
    const {line, ch} = editor.getCursor();
    const viewport = editor.getScrollInfo();
    const caret = editor.cursorCoords(null, 'local');
    // Scrolling a long page can leave the insertion point outside the viewport.
    if (viewport.clientHeight && (caret.bottom < viewport.top ||
            caret.top > viewport.top + viewport.clientHeight)) {
        return {line: editor.lineAtHeight(viewport.top + 23, 'local'), ch: 0};
    }
    return {line, ch};
}

function chapterAt(line) {
    return headings.findLast(item => item.line <= line);
}

function blockTop(block) {
    return block.node.getBoundingClientRect().top - preview.getBoundingClientRect().top + preview.scrollTop;
}

// Keep the exact source position for a jump, even when layout clamps scrolling
// at the end of the document. Only manual reader scrolling changes that position.
function showPreview(pos) {
    const block = blocks.findLast(item => item.line <= pos.line);
    let top = 0;
    if (block) {
        top = blockTop(block) - 22;
        if (block.end - block.line > 1 && pos.line < block.end && !block.level) {
            top += (pos.line - block.line) * block.node.offsetHeight / (block.end - block.line);
        }
    }
    if (reading) readingAt = pos;
    preview.scrollTop = top;
    previewScroll = preview.scrollTop;
}

preview.addEventListener('scroll', () => {
    if (!reading || preview.scrollTop === previewScroll) return;
    previewScroll = preview.scrollTop;
    const y = previewScroll + 24;
    const block = blocks.findLast(item => blockTop(item) <= y) || blocks[0];
    if (!block) return;
    let line = block.line;
    if (!block.level && block.end - line > 1) {
        const ratio = (y - blockTop(block)) / Math.max(1, block.node.offsetHeight);
        line += Math.max(0, Math.min(block.end - line - 1, Math.floor((block.end - line) * ratio)));
    }
    readingAt = {line, ch: 0};
    updateCurrent(true);
});

function focusDocument() {
    if (reading) preview.focus({preventScroll: true});
    else editor.focus();
}

function jump(pos, focus = true) {
    if (drawer.open) drawer.close();
    if (!reading) {
        editor.setCursor(pos);
        if (focus) editor.focus();
        editor.scrollTo(null, editor.charCoords(pos, 'local').top - 22);
    } else if (focus) {
        preview.focus({preventScroll: true});
    }
    showPreview(pos);
    if (focus && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const target = blocks.findLast(block => block.line <= pos.line);
        target?.node.animate([{backgroundColor:'#c8eee6'}, {backgroundColor:'transparent'}], 800);
    }
    updateCurrent(true);
}

function toggleReadMode(button) {
    const pos = position();
    reading = !reading;
    button.setAttribute('aria-pressed', reading);
    button.setAttribute('aria-label', reading ? 'Return to editor' : 'Reading mode');
    button.title = (reading ? 'Return to editor' : 'Reading Mode') + ' (Alt+R)';
    button.querySelector('span').textContent = reading ? 'Edit' : 'Read';
    button.querySelector('i').textContent = reading ? 'edit' : 'chrome_reader_mode';
    byId('in').hidden = reading;
    preview.classList.toggle('focused', reading);
    preview.setAttribute('aria-label', reading ? 'Reading view' : 'Preview');
    if (!reading) editor.refresh();
    jump(pos);
}

function setPanel(open, focus = true) {
    nav.hidden = !open;
    byId('navToggle').setAttribute('aria-expanded', open);
    document.body.classList.toggle('navOpen', open && !compact.matches);
    if (compact.matches) {
        if (open) drawer.showModal();
        else if (drawer.open) drawer.close();
    } else {
        editor.refresh();
        showPreview(position());
    }
    if (open && focus) {
        if (compact.matches) byId('closeNav').focus();
        else filter.select();
        updateCurrent(true);
    } else if (focus) {
        byId('navToggle').focus();
    }
}

function resizePanel() {
    if (drawer.open) drawer.close();
    if (compact.matches) drawer.append(nav);
    else drawer.before(nav);
    setPanel(!compact.matches, false);
}

byId('navToggle').onclick = () => setPanel(nav.hidden);
byId('closeNav').onclick = () => setPanel(false);
drawer.onclose = () => {
    if (compact.matches && !drawer.open) setPanel(false, false);
};
drawer.onclick = event => {
    if (event.target === drawer) drawer.close();
};
compact.addEventListener('change', resizePanel);

function updateCurrent(reveal = false) {
    const pos = position();
    const chapter = chapterAt(pos.line);
    const current = chapter?.button;
    const prior = nav.querySelector('#chapters [aria-current]');
    if (prior !== current) {
        prior?.removeAttribute('aria-current');
        current?.setAttribute('aria-current', 'location');
    }
    for (const mark of marks) {
        const place = mark.anchor.find();
        const same = place && place.line === pos.line && place.ch === pos.ch;
        if (same) mark.button?.setAttribute('aria-current', 'location');
        else mark.button?.removeAttribute('aria-current');
    }
    if (current && reveal && !nav.hidden && !filter.value) current.scrollIntoView({block:'nearest'});
}

function jumpButton(item, pos) {
    const btn = document.createElement('button');
    const name = document.createElement('span');
    const line = document.createElement('small');
    name.textContent = item.name;
    line.textContent = 'L' + (pos.line + 1);
    btn.append(name, line);
    btn.className = 'jump';
    btn.title = item.name + ' · Line ' + (pos.line + 1);
    btn.setAttribute('aria-label', item.name + ', line ' + (pos.line + 1));
    btn.onclick = () => jump(pos);
    item.button = btn;
    return btn;
}

function actionButton(icon, label, action) {
    const btn = document.createElement('button');
    const symbol = document.createElement('i');
    symbol.className = 'material-icons';
    symbol.setAttribute('aria-hidden', 'true');
    symbol.textContent = icon;
    btn.append(symbol);
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.onclick = action;
    return btn;
}

function populate(list, fragment, empty) {
    if (!fragment.childElementCount) {
        const hint = document.createElement('p');
        hint.textContent = empty;
        fragment.append(hint);
    }
    list.replaceChildren(fragment);
}

function buildPanel() {
    const chapters = document.createDocumentFragment();
    const bookmarks = document.createDocumentFragment();
    const query = filter.value.trim().toLowerCase();
    for (const item of headings) {
        item.button = null;
        if (!item.name.toLowerCase().includes(query)) continue;
        const btn = jumpButton(item, {line: item.line, ch: 0});
        btn.dataset.level = item.level;
        btn.style.setProperty('--indent', (item.level - 1) * 12 + 'px');
        chapters.append(btn);
    }
    for (const mark of marks) {
        mark.button = null;
        if (!mark.name.toLowerCase().includes(query)) continue;
        const pos = mark.anchor.find();
        const row = document.createElement('div');
        row.className = 'markRow';
        row.append(jumpButton(mark, pos),
            actionButton('edit', 'Rename bookmark ' + mark.name, () => promptMark('Rename', mark)),
            actionButton('delete', 'Remove bookmark ' + mark.name, () => promptMark('Remove', mark)));
        bookmarks.append(row);
    }
    populate(byId('chapters'), chapters, query ? 'No matching chapters' : 'Add a Markdown heading to start.');
    populate(byId('bookmarks'), bookmarks, query ? 'No matching bookmarks' : 'Use + to mark your place.');
    updateCurrent();
}

filter.oninput = buildPanel;
nav.onkeydown = event => {
    const active = document.activeElement;
    const buttons = Array.from(nav.querySelectorAll('.jump'));
    if (event.key === 'Enter' && active === filter) {
        buttons[0]?.click();
    } else if (event.key === 'Escape') {
        event.preventDefault();
        if (filter.value) {
            filter.value = '';
            buildPanel();
            filter.focus();
        } else setPanel(false);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const i = buttons.indexOf(active);
        if (event.key === 'ArrowDown') buttons[i + 1]?.focus();
        else if (i > 0) buttons[i - 1].focus();
        else filter.focus();
    }
};

function createMark(name, pos) {
    return {name, anchor: editor.setBookmark(pos, {insertLeft: true})};
}

function promptMark(action, mark) {
    const pos = mark ? mark.anchor.find() : position();
    const removing = action === 'Remove';
    const chapter = chapterAt(pos.line);
    byId('markTitle').textContent = action + ' bookmark';
    byId('where').textContent = [removing ? mark.name : chapter?.name, 'Line ' + (pos.line + 1)].filter(Boolean).join(' · ');
    byId('nameLabel').hidden = removing;
    markName.disabled = removing;
    markName.value = mark ? mark.name : '';
    markName.placeholder = chapter?.name || 'Name this place';
    markName.setCustomValidity('');
    byId('submitMark').textContent = removing ? 'Remove' : mark ? 'Save' : 'Add bookmark';
    byId('submitMark').classList.toggle('danger', removing);
    selectedMark = {action, mark, pos};
    markDialog.showModal();
    if (removing) byId('cancelMark').focus();
    else markName.select();
}

byId('addHere').onclick = byId('addMark').onclick = () => promptMark('Add');
byId('cancelMark').onclick = () => markDialog.close();
markName.oninput = () => markName.setCustomValidity('');
byId('markForm').onsubmit = event => {
    event.preventDefault();
    const {mark, pos, action} = selectedMark;
    const name = markName.value.trim();
    if (action !== 'Remove' && !name) {
        markName.setCustomValidity('Enter a bookmark name.');
        markName.reportValidity();
        return;
    }
    const index = marks.indexOf(mark);
    if (action === 'Remove') {
        mark.anchor.clear();
        marks.splice(index, 1);
    } else if (mark) {
        mark.name = name;
    } else {
        marks.push(createMark(name, pos));
    }
    markDialog.close();
    filter.value = '';
    buildPanel();
    dirty = true;
    saveInBrowser(true);
    if (drawer.open || mark) {
        const target = mark ? marks[Math.min(index, marks.length - 1)] : marks.at(-1);
        (target?.button || byId('addHere')).focus();
    } else {
        marks.at(-1)?.button.scrollIntoView({block:'nearest'});
        focusDocument();
    }
};


function workspace() {
    return {
        version: 1,
        markdown: sourceText(),
        bookmarks: marks.map(mark => {
            const {line, ch} = mark.anchor.find();
            return {name: mark.name, line, ch};
        }),
        cursor: position()
    };
}

function parseWorkspace(raw) {
    const data = JSON.parse(raw);
    if (data?.version !== 1 || typeof data.markdown !== 'string' || !Array.isArray(data.bookmarks)) {
        throw Error('Invalid workspace');
    }
    const lines = data.markdown.split(/\r\n?|\n/);
    const valid = pos => Number.isInteger(pos?.line) && Number.isInteger(pos.ch) &&
        pos.line >= 0 && pos.line < lines.length && pos.ch >= 0 && pos.ch <= lines[pos.line].length;
    if (!data.bookmarks.every(b => valid(b) && typeof b.name === 'string' && b.name.trim()) ||
            (data.cursor !== undefined && !valid(data.cursor))) {
        throw Error('Invalid bookmark');
    }
    return data;
}

byId('saveas-workspace').onclick = () => {
    save(JSON.stringify(workspace(), null, 2), document.title.replace(/[^\p{L}\p{N} -]/gu, '') + '.workspace.json');
    hideMenu();
};

function saveInBrowser(automatic = false) {
    try {
        const state = workspace();
        const saved = localStorage.getItem('content');
        if (saved !== null && state.markdown !== saved) {
            if (automatic) {
                notice('Bookmark changed. Save this document to keep it in the browser.');
                return;
            }
            if (!confirm('Replace the document and bookmarks saved in this browser?')) return;
        }
        localStorage.setItem(workspaceKey, JSON.stringify(state));
        localStorage.setItem('content', state.markdown);
        dirty = false;
        notice(automatic ? 'Bookmarks saved' : 'Saved in this browser');
    } catch {
        notice('Browser storage unavailable. Download a workspace to keep your changes.');
    }
}

function loadDocument(data) {
    loading = true;
    originalText = data.markdown;
    marks.forEach(mark => mark.anchor.clear());
    marks = [];
    filter.value = '';
    editor.setValue(originalText);
    editor.clearHistory();
    normalizedText = editor.getValue();
    marks = data.bookmarks.map(item => createMark(item.name, item));
    loading = false;
    dirty = false;
    buildPanel();
    jump(data.cursor || {line:0, ch:0}, false);
}

async function openFile(file) {
    if (!file) return;
    let data;
    try {
        const raw = new TextDecoder('utf-8', {ignoreBOM:true}).decode(await file.arrayBuffer());
        data = /\.json$/i.test(file.name) ? parseWorkspace(raw) : {markdown: raw, bookmarks: []};
    } catch {
        notice('Could not open this file. Choose Markdown or a valid workspace JSON.');
        return;
    }
    if (dirty && !confirm('Open this file and discard unsaved changes?')) return;
    loadDocument(data);
    if (data.version === 1) {
        try {
            if (localStorage.getItem('content') === null) saveInBrowser();
        } catch { notice('Browser storage unavailable'); }
    }
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    notice('Opened ' + file.name);
}

byId('fileInput').onchange = event => {
    openFile(event.target.files[0]);
    event.target.value = '';
};
document.addEventListener('dragover', event => {
    if (event.dataTransfer.types.includes('Files')) event.preventDefault();
});
document.addEventListener('drop', event => {
    if (!event.dataTransfer.files.length) return;
    event.preventDefault();
    event.stopPropagation();
    openFile(event.dataTransfer.files[0]);
}, true);

editor.on('change', (_, change) => {
    if (loading) return;
    dirty = true;
    // A deletion through a bookmark collapses the anchor to the edit boundary.
    for (const mark of marks) {
        if (!mark.anchor.find()) {
            mark.anchor.clear();
            mark.anchor = editor.setBookmark(change.from, {insertLeft:true});
        }
    }
    buildPanel();
    showPreview(position());
    updateCurrent(true);
});
editor.on('scroll', () => {
    if (!reading && !loading) updateCurrent(true);
});
editor.on('cursorActivity', () => {
    if (!reading && !loading) updateCurrent(true);
});

function showOptions(open) {
    menuButton.setAttribute('aria-expanded', open);
    options.hidden = !open;
    if (open) byId('nightbutton').focus();
}
menuButton.onclick = () => showOptions(options.hidden);
document.addEventListener('click', event => {
    if (!options.hidden && !menuButton.contains(event.target)) {
        if (options.contains(event.target)) menuButton.focus();
        showOptions(false);
    }
});
document.addEventListener('keydown', event => {
    if (markDialog.open || menu.open) return;
    const key = event.key.toLowerCase();
    if (event.key === 'Escape' && !options.hidden) {
        showOptions(false);
        menuButton.focus();
    } else if ((event.ctrlKey || event.metaKey) && key === 's') {
        event.preventDefault();
        if (drawer.open) drawer.close();
        if (event.shiftKey) showMenu();
        else saveInBrowser();
    } else if (event.altKey && !event.ctrlKey && ['n','r','b'].includes(key)) {
        event.preventDefault();
        if (key === 'n') setPanel(!nav.contains(document.activeElement));
        if (key === 'r') byId('readbutton').click();
        if (key === 'b') promptMark('Add');
    }
});

window.addEventListener('beforeunload', event => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = '';
});

function start() {
    document.querySelectorAll('.material-icons').forEach(icon => icon.setAttribute('aria-hidden', 'true'));
    editor.getInputField().setAttribute('aria-label', 'Markdown editor');
    let initial = {markdown:editor.getValue(), bookmarks:[]};
    try {
        const saved = localStorage.getItem('content');
        const raw = localStorage.getItem(workspaceKey);
        if (saved !== null) initial.markdown = saved;
        if (raw) {
            const stored = parseWorkspace(raw);
            if (stored.markdown === saved) initial = stored;
        }
    } catch {
        notice('Browser bookmarks unavailable. You can open a workspace file.');
    }
    const params = new URLSearchParams(location.search);
    if (location.hash) {
        try {
            const encoded = location.hash.replace(/^#(view:)?/, '');
            initial = {markdown:decodeURIComponent(escape(RawDeflate.inflate(atob(encoded)))), bookmarks:[]};
        } catch { notice('Invalid share link'); }
    }
    resizePanel();
    loadDocument(initial);
    if (params.get('dark') === 'true') byId('nightbutton').click();
    if (params.get('reading') === 'true' || (location.hash && params.get('reading') !== 'false')) byId('readbutton').click();
    else if (!compact.matches) editor.focus();
}

start();

