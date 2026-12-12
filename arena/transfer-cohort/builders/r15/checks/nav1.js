
// The preview and navigator share the exact markdown-it token stream.
const $ = id => document.getElementById(id);
const preview = $('out'), nav = $('outline'), finder = $('find');
const narrow = matchMedia('(max-width:999px)');
const workspaceKey = 'markdown-editor.workspace';
let chapters = [], blocks = [], bookmarks = [], reading = false;
let place = {line:0,ch:0}, activeLine, importText, lineEnding, savedText;
let loading = false, saveTimer, syncFrame, scrollFrame, skipReaderTop, skipSourceTop;
let lastChapter, lastBlock, anchorBeforeRead, editorSelection, editingMark;
let persistent = false, saveFailed = false, lastNavFocus;

function icon(symbol) {
    const node = document.createElement('i');
    node.setAttribute('aria-hidden', 'true');
    node.textContent = symbol;
    return node;
}
document.querySelectorAll('i').forEach(node => node.setAttribute('aria-hidden','true'));
const field = editor.getInputField();
field.setAttribute('aria-label','Markdown source');
field.spellcheck = true;
function plainText(node) {
    if (!node) return '';
    const copy = node.cloneNode(true);
    copy.querySelectorAll('img').forEach(img => img.replaceWith(img.alt));
    return copy.textContent.replace(/\s+/g,' ').trim();
}

function setOutput(val) {
    const env = {};
    const tokens = md.parse(val,env);
    const lines = [];
    // Retain source coordinates for ordinary paragraphs and nested blocks too.
    for (const token of tokens) {
        if (!token.map || token.hidden) continue;
        if (token.nesting === 1 && token.tag && !['table','tbody','thead','tr','td','th'].includes(token.tag)
            || token.type === 'table_open' || token.type === 'fence') {
            token.attrPush(['data-source-line', String(token.map[0])]);
            lines.push(token);
        }
    }
    const oldTop = preview.scrollTop;
    let html = md.renderer.render(tokens,md.options,env);
    // Keep equation content available offline.
    html = html.replace(/<equation>([\s\S]*?)<\/equation>/gi,'<code>$1</code>');
    preview.innerHTML = render_tasklist(html);
    emojify.run(preview);
    const nodes = new Map();
    for (const node of preview.querySelectorAll('[data-source-line]')) {
        const key = node.dataset.sourceLine;
        if (!nodes.has(key)) nodes.set(key,[]);
        nodes.get(key).push(node);
        node.removeAttribute('data-source-line');
    }
    chapters = [];
    blocks = [];
    const parents = [];
    const counts = new Map();
    for (const token of lines) {
        const [line,end] = token.map;
        const el = nodes.get(String(line))?.shift();
        if (!el) continue;
        const block = {line,end,el:token.type === 'fence' ? el.parentElement : el};
        blocks.push(block);
        if (token.type !== 'heading_open') continue;
        const level = Number(token.tag[1]);
        while (parents.length && parents.at(-1).level >= level) parents.pop();
        const title = plainText(el) || 'Untitled heading';
        const chapter = {...block,title,level,depth:parents.length,parent:parents.at(-1)};
        counts.set(title, (counts.get(title)||0)+1);
        parents.push(chapter);
        chapters.push(chapter);
    }
    chapters.sort((a,b) => a.line-b.line);
    blocks.sort((a,b) => a.line-b.line);
    chapters.forEach((item,i) => {
        if (counts.get(item.title)>1) {
            const next = chapters[i+1]?.line ?? Infinity;
            const sample = blocks.find(b => b.line>=item.end && b.line<next);
            item.hint = plainText(sample?.el).slice(0,90) || item.parent?.title;
        }
    });
    const title = plainText(preview.querySelector('h1')) || 'Markdown Editor';
    if (document.title !== title) document.title = title;
    lastBlock = lastChapter = null;
    preview.scrollTop = oldTop;
    skipReaderTop = preview.scrollTop;
    drawLists();
}

function previousAt(list,line) {
    let lo=0, hi=list.length;
    while (lo<hi) {
        const mid=(lo+hi)>>1;
        if (list[mid].line<=line) lo=mid+1;
        else hi=mid;
    }
    return list[lo-1];
}

function chapterAt(line) { return previousAt(chapters,line); }
function contextFor(pos) {
    const chapter = chapterAt(pos.line);
    return 'Line ' + (pos.line+1) + (chapter ? ' · ' + chapter.title : '');
}

function targetButton(label,hint,pos,mark) {
    const button = document.createElement('button');
    button.className = 'jump';
    button.dataset.line = pos.line;
    button.setAttribute('aria-label',label+', line '+(pos.line+1)+(hint?', '+hint:''));
    if (mark) {
        button.append(icon('bookmark'));
    } else {
        const line = document.createElement('span');
        line.className = 'num';
        line.textContent = String(pos.line+1).padStart(2,'0');
        button.append(line);
    }
    const text = document.createElement('span');
    text.className='text';
    text.textContent = label;
    if (hint) {
        const note=document.createElement('small');
        note.textContent = hint;
        text.append(note);
    }
    button.append(text);
    button.onclick=()=>goTo(mark ? mark.anchor.find() : pos);
    return button;
}
function action(label,symbol,handler) {
    const button = document.createElement('button');
    button.title=label;
    button.setAttribute('aria-label',label);
    button.append(icon(symbol));
    button.onclick=handler;
    return button;
}
function noResults(node,text) {
    const p=document.createElement('p');
    p.textContent=text;
    node.append(p);
}

function drawLists() {
    const query = finder.value.trim().toLocaleLowerCase();
    const matches = str => str.toLocaleLowerCase().includes(query);
    const tree=document.createDocumentFragment(), marks=document.createDocumentFragment();
    for (const chapter of chapters) {
        chapter.button = null;
        if (!matches([chapter.title,chapter.hint,String(chapter.line+1)].join(' '))) continue;
        const button=targetButton(chapter.title,chapter.hint,{line:chapter.line,ch:0});
        button.style.setProperty('--indent', chapter.depth*11+'px');
        button.dataset.depth=chapter.level;
        chapter.button=button;
        tree.append(button);
    }
    for (const mark of bookmarks) {
        const pos=mark.anchor.find();
        const caption=pos ? contextFor(pos) : 'Text removed · Set a new position';
        if (!matches(mark.name+' '+caption)) continue;
        const row=document.createElement('div');
        row.className='mark';
        const jump=targetButton(mark.name,caption,pos||place,mark);
        if (!pos) {
            jump.setAttribute('aria-label',mark.name+', '+caption);
            jump.onclick=()=>rename(mark,true);
        }
        mark.button=jump;
        row.append(jump,action('Rename '+mark.name,'edit',()=>rename(mark)),
            action('Remove '+mark.name,'delete',()=>removeMark(mark)));
        marks.append(row);
    }
    $('chapterCount').textContent=query ? tree.childElementCount+' / '+chapters.length : chapters.length;
    $('markCount').textContent=query ? marks.childElementCount+' / '+bookmarks.length : bookmarks.length;
    if (!tree.childElementCount) noResults(tree,chapters.length ? 'No matching chapters' : 'Start a line with # and a space to add a chapter.');
    if (!marks.childElementCount && query && bookmarks.length) noResults(marks,'No matching bookmarks');
    $('tree').replaceChildren(tree);
    $('marks').replaceChildren(marks);
    indicate(false);
}

function indicate(reveal) {
    const chapter=chapterAt(place.line);
    if (lastChapter?.button) lastChapter.button.removeAttribute('aria-current');
    if (chapter?.button) {
        chapter.button.setAttribute('aria-current','location');
        if (reveal && chapter!==lastChapter && !nav.hidden && !nav.contains(document.activeElement)) {
            chapter.button.scrollIntoView({block:'nearest'});
        }
    }
    lastChapter=chapter;
    for (const mark of bookmarks) {
        if (mark.anchor.find()?.line===place.line) mark.button?.setAttribute('aria-current','location');
        else mark.button?.removeAttribute('aria-current');
    }
    const block=previousAt(blocks,place.line);
    if (lastBlock!==block) {
        lastBlock?.el.classList.remove('current');
        block?.el.classList.add('current');
        lastBlock=block;
    }
    if (activeLine!==editor.getLineHandle(place.line)) {
        if (activeLine && editor.getLineNumber(activeLine)!=null) editor.removeLineClass(activeLine,'background','here');
        activeLine=editor.addLineClass(place.line,'background','here');
    }
}

function setPlace(pos,reveal=true) {
    place={line:pos.line,ch:pos.ch||0};
    indicate(reveal);
}
function syncReader() {
    if (!preview.clientHeight) return;
    const block=previousAt(blocks,place.line);
    const y=block ? block.el.getBoundingClientRect().top-preview.getBoundingClientRect().top+preview.scrollTop : 0;
    preview.scrollTop=Math.max(0,y-26);
    skipReaderTop=preview.scrollTop;
}
function syncSource(pos=place) {
    const y=editor.charCoords(pos,'local').top;
    editor.scrollTo(null, Math.max(0,y-26));
    skipSourceTop=editor.getScrollInfo().top;
}
function goTo(pos) {
    if (!pos) return;
    cancelAnimationFrame(scrollFrame);
    if (narrow.matches) setNav(false);
    setPlace(pos);
    if (reading) {
        anchorBeforeRead=null;
        preview.focus({preventScroll:true});
    } else {
        editor.focus();
        editor.setCursor(pos);
        syncSource(pos);
    }
    syncReader();
    rememberPosition();
}
function editorPosition() {
    const info=editor.getScrollInfo();
    const cursor=editor.getCursor();
    const y=editor.charCoords(cursor,'local').top-info.top;
    if (y>=-1 && y<info.clientHeight) return cursor;
    return {line:editor.lineAtHeight(info.top+30,'local'),ch:0};
}
function readPosition() {
    const top=preview.getBoundingClientRect().top;
    let first;
    for (const block of blocks) {
        const y=block.el.getBoundingClientRect().top-top;
        if (y<=36) first=block;
        else break;
    }
    return {line:first?.line||0,ch:0};
}
editor.on('cursorActivity',()=>{
    if (loading || reading) return;
    setPlace(editor.getCursor());
    cancelAnimationFrame(syncFrame);
    syncFrame=requestAnimationFrame(()=>{
        if (!reading) syncReader();
    });
    rememberPosition();
});
editor.on('scroll',()=>{
    if (loading || reading || Math.abs(editor.getScrollInfo().top-skipSourceTop)<1) return;
    skipSourceTop=undefined;
    cancelAnimationFrame(scrollFrame);
    scrollFrame=requestAnimationFrame(()=>{
        if (reading) return;
        const info=editor.getScrollInfo();
        const line=editor.lineAtHeight(info.top+30,'local');
        setPlace({line,ch:0});
        syncReader();
        rememberPosition();
    });
});
preview.addEventListener('scroll',()=>{
    if (!reading || Math.abs(skipReaderTop-preview.scrollTop)<1) return;
    skipReaderTop=undefined;
    cancelAnimationFrame(scrollFrame);
    scrollFrame=requestAnimationFrame(()=>{
        if (!reading) return;
        setPlace(readPosition());
        rememberPosition();
    });
});
function toggleReadMode() {
    cancelAnimationFrame(scrollFrame);
    cancelAnimationFrame(syncFrame);
    if (narrow.matches) setNav(false);
    if (!reading) {
        anchorBeforeRead={...place,scroll:editor.getScrollInfo().top};
        editorSelection=editor.listSelections();
    }
    reading=!reading;
    $('readbutton').setAttribute('aria-pressed',String(reading));
    $('readbutton').querySelector('span').textContent=reading?'Edit':'Read';
    $('readbutton').querySelector('i').textContent=reading?'edit':'chrome_reader_mode';
    $('in').hidden=reading;
    preview.classList.toggle('focused',reading);
    preview.setAttribute('aria-label',reading?'Reading view':'Live preview');
    if (reading) {
        preview.focus({preventScroll:true});
        syncReader();
    } else {
        loading=true;
        editor.refresh();
        editor.focus();
        if (anchorBeforeRead) {
            editor.setSelections(editorSelection,0,{scroll:false});
            if (anchorBeforeRead.line===place.line && anchorBeforeRead.ch===place.ch) {
                editor.scrollTo(null,anchorBeforeRead.scroll);
                skipSourceTop=editor.getScrollInfo().top;
            } else syncSource();
        } else {
            editor.setCursor(place);
            syncSource();
        }
        loading=false;
        syncReader();
    }
}

