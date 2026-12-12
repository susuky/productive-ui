var URL = window.URL || window.webkitURL || window.mozURL || window.msURL;
navigator.saveBlob = navigator.saveBlob || navigator.msSaveBlob || navigator.mozSaveBlob || navigator.webkitSaveBlob;
window.saveAs = window.saveAs || window.webkitSaveAs || window.mozSaveAs || window.msSaveAs;

// Because highlight.js is a bit awkward at times
var languageOverrides = {
    js: 'javascript',
    html: 'xml'
};



emojify.setConfig({
    img_dir: 'emoji'
});

var md = markdownit({
        html: true,
        highlight: function(code, lang) {
            if (languageOverrides[lang]) lang = languageOverrides[lang];
            if (lang && hljs.getLanguage(lang)) {
                try {
                    return hljs.highlight(lang, code).value;
                } catch (e) {}
            }
            return '';
        }
    })
    .use(markdownitFootnote);

/*
This function is used to check for task list notation.
If regex matches the string to task-list markdown format,
then the task-list is rendered to its correct form.
User: @austinmm
*/
var render_tasklist = function(str){
    // Checked task-list box match
	if(str.match(/<li[^>]*>\[x\]\s+\w+/gi)){
        str = str.replace(/(<li[^>]*)(>\[x\]\s+)(\w+)/gi, 
          `$1 style="list-style-type: none;"><input type="checkbox" 
          checked style="list-style-type: none; 
          margin: 0 0.2em 0 -1.3em;" disabled> $3`);
    }
    // Unchecked task-list box match
    if (str.match(/<li[^>]*>\[ \]\s+\w+/gi)){
        str = str.replace(/(<li[^>]*)(>\[ \]\s+)(\w+)/gi, 
          `$1 style="list-style-type: none;"><input type="checkbox" 
            style="list-style-type: none; 
            margin: 0 0.2em 0 -1.3em;" disabled> $3`);
    }
    return str
}

var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
    mode: "gfm",
    inputStyle: "textarea",
    backdrop: "gfm",
    lineNumbers: false,
    matchBrackets: true,
    lineWrapping: true,
    theme: 'base16-light',
    extraKeys: {
        "Enter": "newlineAndIndentContinueMarkdownList"
    }
});

// Change only the delimiters so CodeMirror keeps anchors inside the selection.
function formatSelection(cm, left, right = left) {
    const selection = cm.getSelection();
    if (!selection) return cm.replaceSelection(left);
    const from = cm.getCursor('from'), to = cm.getCursor('to');
    const unwrap = selection.length >= left.length + right.length &&
        selection.startsWith(left) && selection.endsWith(right);
    cm.operation(() => {
        if (unwrap) {
            cm.replaceRange('',{line:to.line,ch:to.ch - right.length},to);
            cm.replaceRange('',from,{line:from.line,ch:from.ch + left.length});
        } else {
            cm.replaceRange(right,to);
            cm.replaceRange(left,from);
        }
    });
}
const formatting = {
    'Ctrl-B': cm => formatSelection(cm,'**'),
    'Ctrl-I': cm => formatSelection(cm,'_'),
    'Ctrl-K': cm => formatSelection(cm,'`'),
    'Ctrl-L': cm => formatSelection(cm,'<kbd>','</kbd>')
};
editor.addKeyMap(formatting);

function updateHash() {
    window.location.hash = btoa( // base64 so url-safe
        RawDeflate.deflate( // gzip
            unescape(encodeURIComponent( // convert to utf8
                editor.getValue()
            ))
        )
    );
}

// The renderer and navigator share a single markdown-it parse. Block maps use
// zero-based source lines, even when two headings have identical display text.
const byId = id => document.getElementById(id);
const body = document.body, out = byId('out'), nav = byId('navigator');
const filter = byId('filter'), chapters = byId('chapters'), bookmarks = byId('bookmarks');
const drawer = matchMedia('(max-width:990px)');
const compact = matchMedia('(max-width:840px)');
const phone = matchMedia('(max-width:480px)');
const storageKey = 'markdown-editor.workspace.v1';
const initialPosition = () => ({line:0, ch:0});
let headings = [], blocks = [], marks = [], place = initialPosition();
let reading = false, loading = false, dirty = false, shared = false;
let original = '', lineBreak = '\n', activeChapter, scrollLock, editorLock;
let saveTimer, statusTimer, activeMark = null;
const icon = text => {
    const i = document.createElement('i');
    i.className = 'material-icons';
    i.setAttribute('aria-hidden','true');
    i.textContent = text;
    return i;
};
document.querySelectorAll('i').forEach(i => i.replaceWith(icon(i.textContent)));
editor.getInputField().setAttribute('aria-label','Markdown source');
editor.getInputField().spellcheck = true;

function feedback(text, temporary = false) {
    clearTimeout(statusTimer);
    byId('status').textContent = text;
    if (temporary) statusTimer = setTimeout(() => feedback(dirty ? 'Unsaved' : 'Saved locally'), 2400);
}

function setOutput(value) {
    const env = {};
    const tokens = md.parse(value, env);
    for (const t of tokens) {
        if (t.map && t.tag && !t.hidden && t.type !== 'inline') {
            t.attrPush(['data-source-line', String(t.map[0])]);
            t.attrPush(['data-source-end', String(t.map[1])]);
            if (t.type === 'heading_open') t.attrPush(['data-chapter', t.tag.slice(1)]);
        }
    }
    out.innerHTML = render_tasklist(md.renderer.render(tokens, md.options, env));
    emojify.run(out);
    blocks = Array.from(out.querySelectorAll('[data-source-line]'), node => ({
        line:Number(node.dataset.sourceLine), end:Number(node.dataset.sourceEnd), node
    })).sort((a,b) => a.line - b.line);
    headings = blocks.filter(b => b.node.hasAttribute('data-chapter')).map(b => {
        const copy = b.node.cloneNode(true);
        copy.querySelectorAll('img').forEach(img => img.replaceWith(img.alt));
        return {line:b.line, level:Number(b.node.dataset.chapter), node:b.node,
            name:copy.textContent.replace(/\s+/g,' ').trim() || 'Untitled section'};
    });
    const title = headings.find(h => h.level === 1)?.name;
    document.title = title || 'Markdown Editor';
    byId('filename').textContent = title || 'Untitled';
    const count = value.match(/\S+/g)?.length || 0;
    byId('words').textContent = count.toLocaleString() + (count === 1 ? ' word' : ' words');
    drawChapters();
}

function preceding(items, line) {
    let lo = 0, hi = items.length;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (items[mid].line <= line) lo = mid + 1;
        else hi = mid;
    }
    return items[lo - 1];
}
function blockTop(block) {
    return block.node.getBoundingClientRect().top - out.getBoundingClientRect().top + out.scrollTop;
}
function alignPreview(pos, force = false) {
    const block = preceding(blocks, pos.line);
    if (!out.clientHeight) return;
    let top = block ? blockTop(block) : 0;
    if (block && block.end > block.line + 1) {
        const offset = Math.min(pos.line - block.line, block.end - block.line - 1);
        top += block.node.getBoundingClientRect().height * offset / (block.end - block.line);
    }
    const margin = parseFloat(getComputedStyle(out).paddingTop);
    if (force || top < out.scrollTop || top > out.scrollTop + out.clientHeight - 52) {
        out.scrollTop = Math.max(0, top - margin);
    }
    scrollLock = out.scrollTop;
}
function visibleBlock() {
    const threshold = out.scrollTop + parseFloat(getComputedStyle(out).paddingTop) + 3;
    let low = 0, high = blocks.length;
    while (low < high) {
        const mid = (low + high) >> 1;
        if (blockTop(blocks[mid]) <= threshold) low = mid + 1;
        else high = mid;
    }
    const b = blocks[low - 1];
    if (!b) return initialPosition();
    const fraction = Math.min(0.999, Math.max(0,(threshold - blockTop(b)) / Math.max(1,b.node.getBoundingClientRect().height)));
    return {line:b.line + Math.floor(fraction * (b.end - b.line)), ch:0};
}
function showLocation(pos) {
    place = {line:pos.line,ch:pos.ch};
    const current = preceding(headings, pos.line);
    byId('position').textContent = 'Ln ' + (pos.line + 1) + ', Col ' + (pos.ch + 1);
    byId('where').textContent = current?.name || 'Top of document';
    if (current !== activeChapter) {
        activeChapter?.node.removeAttribute('aria-current');
        current?.node.setAttribute('aria-current','true');
        activeChapter?.button?.removeAttribute('aria-current');
        current?.button?.setAttribute('aria-current','true');
        activeChapter = current;
        if (current?.button && !nav.hidden && !nav.contains(document.activeElement)) {
            current.button.scrollIntoView({block:'nearest'});
        }
    }
    marks.forEach(m => {
        const target = m.anchor?.find();
        if (!m.button) return;
        if (target && target.line === pos.line && target.ch === pos.ch)
            m.button.setAttribute('aria-current','true');
        else m.button.removeAttribute('aria-current');
    });
}
function focusDocument() {
    if (reading) out.focus({preventScroll:true});
    else editor.focus();
}
function jump(pos, focus = true) {
    if (drawer.matches && !nav.hidden) setNav(false);
    if (filter.value) {
        filter.value = '';
        drawChapters();
        drawMarks();
    }
    if (!reading) {
        editor.setCursor(pos);
        editor.scrollTo(null, Math.max(0, editor.heightAtLine(pos.line,'local') - 24));
        editorLock = editor.getScrollInfo().top;
    }
    showLocation(pos);
    alignPreview(pos,true);
    if (focus) focusDocument();
    scheduleSave();
}

function button(name, glyph, action) {
    const b = document.createElement('button');
    b.title = name;
    b.setAttribute('aria-label',name);
    b.append(icon(glyph));
    b.onclick = action;
    return b;
}
function jumpButton(label, pos) {
    const b = document.createElement('button'), name = document.createElement('span');
    const line = document.createElement('small');
    b.className = 'jump';
    name.textContent = label;
    line.textContent = pos ? String(pos.line + 1) : 'Unlinked';
    line.setAttribute('aria-hidden','true');
    b.title = label + (pos ? ' · Line ' + (pos.line + 1) : ' · Source removed');
    b.setAttribute('aria-label',b.title);
    b.append(name,line);
    b.disabled = !pos;
    b.onclick = () => jump(pos);
    return b;
}
function matches(name) {
    return name.toLowerCase().includes(filter.value.trim().toLowerCase());
}
function emptyList(container, text) {
    if (!container.childElementCount) {
        const p = document.createElement('p');
        p.textContent = text;
        container.append(p);
    }
}
function drawChapters() {
    chapters.replaceChildren();
    activeChapter?.node.removeAttribute('aria-current');
    activeChapter = null;
    byId('chapterCount').textContent = headings.length;
    for (const h of headings) {
        h.button = null;
        if (!matches(h.name)) continue;
        const b = jumpButton(h.name, {line:h.line,ch:0});
        b.dataset.level = h.level;
        b.style.setProperty('--indent', (h.level - 1) * 10 + 'px');
        h.button = b;
        chapters.append(b);
    }
    emptyList(chapters,headings.length ? 'No matching chapters' : 'Use Markdown headings to add chapters.');
    showLocation(place);
}
function drawMarks() {
    bookmarks.replaceChildren();
    byId('markCount').textContent = marks.length;
    for (const m of marks) {
        if (!matches(m.name)) continue;
        const pos = m.anchor?.find();
        const row = document.createElement('div');
        row.className = 'row';
        const b = jumpButton(m.name, pos);
        b.prepend(icon('bookmark'));
        m.button = b;
        row.append(b);
        if (!pos) row.append(button('Move bookmark here','my_location', () => {
            m.anchor = editor.setBookmark(place,{insertLeft:true});
            saveMarks();
        }));
        row.append(button('Rename bookmark “' + m.name + '”','edit', () => editMark(m)),
            button('Remove bookmark “' + m.name + '”','delete', () => {
                notifyUser('Remove bookmark?', m.name, 'Remove', () => {
                    m.anchor?.clear();
                    marks.splice(marks.indexOf(m),1);
                    saveMarks();
                    byId('add').focus();
                });
            }));
        bookmarks.append(row);
    }
    emptyList(bookmarks, marks.length ? 'No matching bookmarks' : 'Bookmark a line to return to it later.');
    showLocation(place);
}

function notifyUser(title, description, action, then) {
    const box = byId('notice');
    byId('messageTitle').textContent = title;
    byId('message').textContent = description;
    byId('dismiss').hidden = !then;
    byId('dismiss').onclick = () => box.close();
    byId('confirm').textContent = action || 'OK';
    byId('confirm').onclick = () => {
        box.close();
        if (then) then();
    };
    box.showModal();
}
function editMark(m = null) {
    activeMark = m;
    const pos = m ? m.anchor?.find() : place;
    const heading = pos && preceding(headings,pos.line);
    const input = byId('name');
    byId('markTitle').textContent = m ? 'Rename bookmark' : 'Add bookmark';
    byId('commit').textContent = m ? 'Rename' : 'Add bookmark';
    byId('destination').textContent = pos ?
        'Line ' + (pos.line + 1) + ' · ' + (heading?.name || 'Top of document') : 'Source removed';
    input.value = m ? m.name : (heading?.name || 'Line ' + (pos.line + 1));
    input.setCustomValidity('');
    byId('editMark').showModal();
    input.select();
}
function saveMarks() {
    drawMarks();
    saveInBrowser();
}
byId('markForm').onsubmit = event => {
    event.preventDefault();
    const name = byId('name').value.trim();
    if (!name) {
        byId('name').setCustomValidity('Enter a bookmark name.');
        byId('name').reportValidity();
        return;
    }
    if (activeMark) activeMark.name = name;
    else marks.push({name,anchor:editor.setBookmark(place,{insertLeft:true})});
    filter.value = '';
    drawChapters();
    byId('editMark').close();
    saveMarks();
    if (activeMark) activeMark.button?.focus();
    (activeMark || marks.at(-1))?.button?.scrollIntoView({block:'nearest'});
};
byId('name').oninput = e => e.target.setCustomValidity('');
byId('editMark').querySelector('button').onclick = byId('cancel').onclick = () => byId('editMark').close();
byId('add').onclick = byId('quick').onclick = () => editMark();

filter.oninput = () => { drawChapters(); drawMarks(); };
nav.onkeydown = event => {
    const list = Array.from(nav.querySelectorAll('.jump:enabled'));
    const i = list.indexOf(event.target);
    if (event.key === 'Escape') {
        event.preventDefault();
        if (filter.value) { filter.value = ''; filter.oninput(); filter.focus(); }
        else { if (drawer.matches) setNav(false); focusDocument(); }
    } else if (event.target === filter && event.key === 'Enter') {
        event.preventDefault();
        list[0]?.click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = i + (event.key === 'ArrowDown' ? 1 : -1);
        (list[next] || filter).focus();
    }
};

function markdownText() {
    const value = editor.getValue();
    if (value === original.replace(/\r\n?/g,'\n')) return original;
    return value.replace(/\n/g,lineBreak);
}
function workspace() {
    return {
        format:'markdown-editor-workspace', version:1,
        markdown:markdownText(), position:place,
        bookmarks:marks.map(m => {
            const pos = m.anchor?.find();
            return {name:m.name, position:pos ? {line:pos.line,ch:pos.ch} : null};
        })
    };
}
function checkWorkspace(data) {
    if (data?.format !== 'markdown-editor-workspace' || data.version !== 1 ||
        typeof data.markdown !== 'string' || !Array.isArray(data.bookmarks)) throw Error('Invalid workspace');
    const lines = data.markdown.split(/\r\n?|\n/);
    function valid(pos) {
        return Number.isInteger(pos?.line) && pos.line >= 0 && pos.line < lines.length &&
            Number.isInteger(pos.ch) && pos.ch >= 0 && pos.ch <= lines[pos.line].length;
    }
    if (!valid(data.position) || data.bookmarks.some(m => typeof m?.name !== 'string' ||
        !m.name.trim() || (m.position !== null && !valid(m.position)))) throw Error('Invalid position');
    return data;
}
function saveInBrowser() {
    clearTimeout(saveTimer);
    if (loading) return;
    try {
        const data = workspace();
        localStorage.setItem(storageKey,JSON.stringify(data));
        localStorage.setItem('content',data.markdown);
        if (shared) {
            history.replaceState(null,'',location.pathname + location.search);
            shared = false;
        }
        dirty = false;
        feedback('Saved locally');
    } catch {
        dirty = true;
        feedback('Save failed');
    }
}
function scheduleSave(edited = false) {
    if (loading || (shared && !edited)) return;
    if (edited) { dirty = true; feedback('Saving…'); }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveInBrowser,350);
}
window.addEventListener('pagehide', () => {
    if (!shared && (dirty || saveTimer)) saveInBrowser();
});

function loadDocument(markdown, data) {
    loading = true;
    clearTimeout(saveTimer);
    marks.forEach(m => m.anchor?.clear());
    marks = [];
    original = markdown;
    lineBreak = markdown.match(/\r\n?|\n/)?.[0] || '\n';
    filter.value = '';
    editor.setValue(markdown);
    editor.clearHistory();
    marks = (data?.bookmarks || []).map(m => ({
        name:m.name, anchor:m.position && editor.setBookmark(m.position,{insertLeft:true})
    }));
    place = data?.position || initialPosition();
    setOutput(editor.getValue());
    drawMarks();
    jump(place,false);
    loading = false;
}
async function openDocument(file) {
    if (!file) return;
    let value, data;
    try {
        value = new TextDecoder('utf-8',{ignoreBOM:true}).decode(await file.arrayBuffer());
        if (/\.(json|mdworkspace)$/i.test(file.name)) {
            data = checkWorkspace(JSON.parse(value.replace(/^\uFEFF/,'')));
            value = data.markdown;
        }
    } catch {
        notifyUser('Could not open file','Choose a Markdown file or a valid Markdown Editor workspace (.json).');
        return;
    }
    loadDocument(value,data);
    saveInBrowser();
    focusDocument();
}
function openFile(event) {
    openDocument(event.target.files[0]);
    event.target.value = '';
}
byId('fileInput').onchange = openFile;
byId('openbutton').onclick = () => {
    byId('more').close();
    byId('fileInput').click();
};
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => {
    if (!e.dataTransfer.files.length) return;
    e.preventDefault();
    e.stopPropagation();
    openDocument(e.dataTransfer.files[0]);
},true);

function save(text,extension,mime) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text],{type:mime + ';charset=utf-8'}));
    link.download = (document.title.replace(/[\\/:*?"<>|]/g,'').trim().slice(0,100) || 'Document') + extension;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),3000);
    hideMenu();
}
function saveAsMarkdown() { save(markdownText(),'.md','text/markdown'); }
function saveAsHtml() {
    const content = out.cloneNode(true);
    for (const node of content.querySelectorAll('[data-source-line]')) {
        delete node.dataset.sourceLine;
        delete node.dataset.sourceEnd;
        if (node.dataset.chapter) node.removeAttribute('aria-current');
        delete node.dataset.chapter;
    }
    save('<!doctype html><meta charset="utf-8"><title>' + md.utils.escapeHtml(document.title) +
        '</title>\n' + content.innerHTML,'.html','text/html');
}
function showMenu() {
    byId('more').close();
    byId('menu').showModal();
}
function hideMenu() { byId('menu').close(); }
byId('savebutton').onclick = showMenu;
byId('close-menu').onclick = hideMenu;
byId('saveas-markdown').onclick = saveAsMarkdown;
byId('saveas-html').onclick = saveAsHtml;
byId('saveas-workspace').onclick = () => save(JSON.stringify(workspace(),null,2),'.workspace.json','application/json');
byId('browsersavebutton').onclick = () => { byId('more').close(); saveInBrowser(); };
byId('options').onclick = () => byId('more').showModal();
for (const dialog of document.querySelectorAll('dialog')) {
    dialog.onclick = e => {
        if (e.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
            dialog.close();
    };
}
function toggleNightMode() {
    const dark = body.classList.toggle('nightmode');
    byId('nightbutton').setAttribute('aria-pressed',String(dark));
    byId('nightbutton').firstElementChild.textContent = dark ? 'brightness_5' : 'brightness_3';
    byId('more').close();
    try { localStorage.setItem('markdown-editor.dark',String(dark)); } catch {}
}
function toggleReadMode() {
    const target = place;
    reading = body.classList.toggle('reading');
    byId('readbutton').firstElementChild.textContent = reading ? 'edit' : 'chrome_reader_mode';
    byId('readbutton').lastElementChild.textContent = reading ? 'Edit' : 'Read';
    byId('readbutton').title = (reading ? 'Return to editor' : 'Reading mode') + ' (Alt+R)';
    if (!reading) editor.refresh();
    jump(target);
}
function toggleSpellCheck() {
    const enabled = !editor.getInputField().spellcheck;
    editor.getInputField().spellcheck = enabled;
    byId('spellbutton').setAttribute('aria-pressed',String(enabled));
}
byId('readbutton').onclick = toggleReadMode;
byId('nightbutton').onclick = toggleNightMode;
byId('spellbutton').onclick = toggleSpellCheck;
byId('sharebutton').onclick = () => {
    byId('more').close();
    updateHash();
    notifyUser('Shareable link',location.href);
};
function setNav(open, focus = false) {
    nav.hidden = !open;
    byId('toggle').setAttribute('aria-expanded',String(open));
    const modal = drawer.matches && open;
    byId('shade').hidden = !modal;
    for (const id of ['in','preview','navbar']) byId(id).inert = modal;
    document.querySelector('footer').inert = modal;
    if (!reading) editor.refresh();
    if (focus && open) { filter.focus(); filter.select(); }
    if (open) activeChapter?.button?.scrollIntoView({block:'nearest'});
    alignPreview(place,true);
}
function adaptLayout() {
    for (const id of ['openbutton','browsersavebutton','savebutton'])
        byId(compact.matches ? 'compactActions' : 'fileActions').append(byId(id));
    const moon = byId('nightbutton');
    if (phone.matches) {
        byId('compactActions').append(moon);
        if (moon.childNodes.length === 1) moon.append('Night mode');
    } else {
        if (moon.childNodes.length > 1) moon.lastChild.remove();
        byId('options').before(moon);
    }
    setNav(!drawer.matches);
}
byId('toggle').onclick = event => {
    const viaKeyboard = !event.detail;
    setNav(nav.hidden,viaKeyboard);
    if (!nav.hidden && drawer.matches && !viaKeyboard) byId('closeNav').focus();
};
byId('where').onclick = () => setNav(true,true);
byId('closeNav').onclick = byId('shade').onclick = () => { setNav(false); byId('toggle').focus(); };
for (const query of [drawer,compact,phone]) query.addEventListener('change',adaptLayout);
document.addEventListener('keydown',event => {
    if (document.querySelector('dialog[open]')) return;
    const key = event.key.toLowerCase(), modifier = event.ctrlKey || event.metaKey;
    if (modifier && key === 's') event.shiftKey ? showMenu() : saveInBrowser();
    else if (key === 'b' && ((modifier && event.shiftKey) || event.altKey)) editMark();
    else if (event.altKey && key === 'n') setNav(true,true);
    else if (event.altKey && key === 'r') toggleReadMode();
    else return;
    event.preventDefault();
});
document.querySelectorAll('[data-key]').forEach(b => b.onclick = () => {
    formatting['Ctrl-' + b.dataset.key](editor);
    editor.focus();
});

editor.on('change', () => {
    if (loading) return;
    setOutput(editor.getValue());
    drawMarks();
    showLocation(editor.getCursor());
    alignPreview(place);
    scheduleSave(true);
});
editor.on('cursorActivity', () => {
    if (loading || reading) return;
    showLocation(editor.getCursor());
    alignPreview(place);
    scheduleSave();
});
editor.on('scroll', () => {
    if (loading || reading) return;
    const {top,clientHeight} = editor.getScrollInfo();
    if (editorLock === top) return;
    editorLock = top;
    const cursor = editor.getCursor(), y = editor.heightAtLine(cursor.line,'local');
    const line = editor.lineAtHeight(top + 24,'local');
    if (y < top || y > top + clientHeight - 20) showLocation({line,ch:0});
    else showLocation(cursor);
    alignPreview({line,ch:0},true);
    scheduleSave();
});
out.addEventListener('scroll', () => {
    if (!reading || loading || scrollLock === out.scrollTop) return;
    scrollLock = out.scrollTop;
    showLocation(visibleBlock());
    scheduleSave();
});

function start() {
    adaptLayout();
    let content = editor.getValue(), data, dark;
    try {
        content = localStorage.getItem('content') ?? content;
        dark = localStorage.getItem('markdown-editor.dark') === 'true';
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            const savedData = checkWorkspace(JSON.parse(saved));
            if (savedData.markdown === content) data = savedData;
        }
    } catch {}
    if (location.hash) {
        try {
            content = decodeURIComponent(escape(RawDeflate.inflate(atob(location.hash.slice(1).replace(/^view:/,'')))));
            shared = true;
            data = undefined;
        } catch {}
    }
    loadDocument(content,data);
    const params = new URLSearchParams(location.search);
    if (params.has('dark') ? params.get('dark') === 'true' : dark) toggleNightMode();
    if (params.has('reading') ? params.get('reading') === 'true' : shared) toggleReadMode();
    else focusDocument();
    feedback(shared ? 'Shared document' : (data ? 'Saved locally' : 'Local document'));
}
start();
