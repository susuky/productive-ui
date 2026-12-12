var URL = window.URL || window.webkitURL || window.mozURL || window.msURL;
navigator.saveBlob = navigator.saveBlob || navigator.msSaveBlob || navigator.mozSaveBlob || navigator.webkitSaveBlob;
window.saveAs = window.saveAs || window.webkitSaveAs || window.mozSaveAs || window.msSaveAs;

// Because highlight.js is a bit awkward at times
var languageOverrides = {
    js: 'javascript',
    html: 'xml'
};

var livestyles;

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

CodeMirrorSpellChecker({
    codeMirrorInstance: CodeMirror,
});

var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
    mode: "gfm",
    backdrop: "gfm",
    lineNumbers: true,
    matchBrackets: true,
    lineWrapping: true,
    dragDrop: false,
    theme: 'base16-light',
    extraKeys: {
        "Enter": "newlineAndIndentContinueMarkdownList"
    }
});

function selectionChanger(selection,operator,endoperator){
    if(selection == ""){
        return operator;
    }
    if(!endoperator){
        endoperator = operator
    }
    var isApplied = selection.slice(0, operator.length) === operator && selection.slice(-endoperator.length) === endoperator;
    var finaltext = isApplied ? selection.slice(operator.length, -endoperator.length) : operator + selection + endoperator;
    return finaltext;
}

const formatting = {
    // bold
    'Ctrl-B': function(cm) {
        cm.replaceSelection(selectionChanger(cm.getSelection(),'**'));
    },
    // italic
    'Ctrl-I': function(cm) {
        cm.replaceSelection(selectionChanger(cm.getSelection(),'_'));
    },
    // code
    'Ctrl-K': function(cm) {
        cm.replaceSelection(selectionChanger(cm.getSelection(),'`'));
    },
    // keyboard shortcut
    'Ctrl-L': function(cm) {
        cm.replaceSelection(selectionChanger(cm.getSelection(),'<kbd>','</kbd>'));
    }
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

// The Markdown-it renderer and CodeMirror document above are shared by all views.
const $ = id => document.getElementById(id);
const out = $('out'), panel = $('navigator'), find = $('find');
const narrow = matchMedia('(max-width:1000px)');
const icons = {
    side:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2zM9 4v16',
    save:'M5 3h11l5 5v11q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM7 3v6h9V3M7 21v-8h10v8',
    open:'M3 17V6q0-2 2-2h5l3 3h6q2 0 2 2v2M4 20l2-9h16l-2 8q-.3 1-2 1H4a1 1 0 0 1-1-1v-2',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
    mark:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z',
    addmark:'M19 12v9l-7-5-7 5V5q0-2 2-2h5M18 2v7m-3.5-3.5h7',
    book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
    moon:'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z',
    sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    more:'M5 12a.8.8 0 1 1 .01 0M12 12a.8.8 0 1 1 .01 0M19 12a.8.8 0 1 1 .01 0',
    bold:'M6 4h7a4 4 0 1 1 0 8H6zM6 12h9a4 4 0 1 1 0 8H6z',
    italic:'M10 4h9M5 20h9M14.5 4l-5 16',
    code:'M7 6l-5 6 5 6m10 0 5-6-5-6m-3-2-4 16',
    keys:'M3 5h18q1 0 1 1v12q0 1-1 1H3q-1 0-1-1V6q0-1 1-1zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8',
    plus:'M12 5v14M5 12h14',
    search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0m-2 5 6 6',
    x:'M6 6l12 12M18 6 6 18',
    pen:'M4 16l-1 5 5-1L21 7l-4-4L4 16ZM14 6l4 4',
    eye:'M2 12Q12-4 22 12 12 28 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    down:'M5 9l7 7 7-7',
    up:'M5 15l7-7 7 7',
    trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
    new:'M5 3h10l4 4v14H5zM12 9v8m-4-4h8',
    link:'M10 7l2-2a5 5 0 0 1 7 7l-2 2M7 10l-2 2a5 5 0 0 0 7 7l2-2M9 15l6-6',
    spell:'M3 15 8 3l5 12M5 11h6M11 18l3 3 8-9'
};
function icon(el, name) {
    el.querySelector('.icon')?.remove();
    el.insertAdjacentHTML('afterbegin','<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(name==='bold'?3:1.8)+'"><path d="'+icons[name]+'"/></svg>');
}
document.querySelectorAll('[data-icon]').forEach(el => icon(el, el.dataset.icon));
editor.getInputField().setAttribute('aria-label', 'Markdown editor');
let notification;
function notify(message, undo) {
    const box = $('notice');
    clearTimeout(notification);
    box.textContent = message;
    if (undo) {
        const button = document.createElement('button');
        button.textContent = 'Undo';
        button.onclick = () => {box.hidden=true; undo()};
        box.append(button);
    }
    box.hidden = false;
    notification = setTimeout(() => box.hidden=true, undo?6000:3000);
}

let chapters = [], bookmarks = [], blocks = [];
let reading = false, loading = false, place = {line:0,ch:0};
let fileName = 'handout.md', originalText, savedText, exportedHTML;
let previewTop = 0, editorTop = 0, flashTimer;
let chapterIndex = -1, activeMark;
const startPos = {line:0,ch:0};
function sourceText() {
    const source = editor.getValue();
    if (originalText.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n') === source) return originalText;
    const ending = originalText.match(/\r\n?|\n/)?.[0] || '\n';
    return (originalText.startsWith('\uFEFF')?'\uFEFF':'') + source.replace(/\n/g,ending);
}
function validPos(pos, lines) {
    return pos && Number.isInteger(pos.line) && pos.line>=0 && pos.line<lines.length &&
        Number.isInteger(pos.ch) && pos.ch>=0 && pos.ch<=lines[pos.line].length;
}
function clip(pos) {
    const line = Math.max(0, Math.min(editor.lastLine(),pos.line));
    return {line, ch:Math.min(pos.ch, editor.getLine(line).length)};
}
function marker(name, pos) {
    return {name, at:editor.setBookmark(pos, {insertLeft:true}), pos};
}
function render_tasklist() {
    out.querySelectorAll('li').forEach(li => {
        const node = li.firstChild;
        if (!node || node.nodeType!==3 || !/^\[[ xX]\]\s/.test(node.data)) return;
        const check = document.createElement('input');
        check.type='checkbox';
        check.disabled=true;
        check.checked=check.defaultChecked=node.data[1]!==' ';
        check.style.marginLeft='-1.3em';
        li.style.listStyleType='none';
        node.deleteData(0,3);
        li.prepend(check);
    });
}

// Associate heading and block nodes with the source ranges from this exact render.
// The temporary attributes never enter the downloaded HTML or the Markdown document.
const plainCode = md.renderer.rules.code_block;
md.renderer.rules.code_block = (tokens, i, ...rest) =>
    plainCode(tokens,i,...rest).replace('<pre>', '<pre data-md-block="'+i+'">');
function setOutput(value) {
    const env = {};
    const tokens = md.parse(value,env);
    tokens.forEach((token,i) => {
        if (token.map && !token.hidden && (token.nesting===1 || ['fence','hr'].includes(token.type))) {
            token.attrPush(['data-md-block',String(i)]);
        }
    });
    const html = md.renderer.render(tokens,md.options,env);
    out.innerHTML = html;
    emojify.run(out);
    render_tasklist();
    chapters = [];
    blocks = [];
    const parents = [];
    for (const node of out.querySelectorAll('[data-md-block]')) {
        const i=Number(node.dataset.mdBlock), t=tokens[i];
        node.removeAttribute('data-md-block');
        if (!t?.map) continue;
        const line=t.map[0], element=t.type==='fence'?node.parentElement:node;
        const block = {line, end:t.map[1], element};
        blocks.push(block);
        if (t.type!=='heading_open') continue;
        const level=Number(t.tag.slice(1));
        const title=node.textContent.trim() || tokens[i+1].content || 'Untitled';
        while (parents.length && parents.at(-1).level>=level) parents.pop();
        const chapter={...block,title,level,depth:parents.length, path:[...parents.map(p=>p.title),title].join(' › ')};
        chapters.push(chapter);
        parents.push(chapter);
    }
    exportedHTML = out.innerHTML;
    blocks.sort((a,b)=>a.line-b.line);
    chapters.sort((a,b)=>a.line-b.line);
    document.title = chapters.find(c=>c.level===1)?.title || 'Markdown Editor';
    const words = value.match(/\S+/gu)?.length||0;
    $('stats').textContent=words.toLocaleString()+' word'+(words===1?'':'s')+'  ·  '+editor.lineCount().toLocaleString()+' line'+(editor.lineCount()===1?'':'s');
    drawNavigation();
}
function jumpButton(item, isMark) {
    const b = document.createElement('button'), label = document.createElement('span'), num = document.createElement('small');
    const line = isMark ? item.pos.line : item.line;
    const name = isMark ? item.name : item.title;
    b.className='jump';
    label.textContent=name;
    num.textContent='L'+(line+1);
    b.title=(isMark?name:item.path)+' · Line '+(line+1);
    b.setAttribute('aria-label', name+', '+(isMark?'bookmark':'heading '+item.level)+', line '+(line+1));
    if (isMark) icon(b,'mark');
    else {
        b.style.setProperty('--depth',item.depth);
        b.classList.toggle('branch',!!item.depth);
    }
    b.append(label,num);
    b.onclick=()=>jump(isMark ? item.pos : {line,ch:0},isMark?item:null);
    item.button=b;
    return b;
}
function empty(list, message) {
    const p = document.createElement('p');
    p.className='empty';
    p.textContent=message;
    list.append(p);
}
function actionButton(name, glyph, action) {
    const b=document.createElement('button');
    b.setAttribute('aria-label', name);
    b.title=name;
    icon(b,glyph);
    b.onclick=action;
    return b;
}
function drawNavigation() {
    const query=find.value.trim().toLowerCase();
    const heads=$('chapters'), marks=$('marks');
    const headTop=heads.scrollTop, markTop=marks.scrollTop;
    heads.replaceChildren();
    marks.replaceChildren();
    $('chapterCount').textContent=chapters.length;
    $('markCount').textContent=bookmarks.length;
    for (const h of chapters) {
        h.button=null;
        if (h.title.toLowerCase().includes(query)) heads.append(jumpButton(h,false));
    }
    for (const mark of bookmarks) {
        mark.button=null;
        if (!mark.name.toLowerCase().includes(query)) continue;
        const row = document.createElement('div');
        row.append(jumpButton(mark,true),
          actionButton('Rename '+mark.name,'pen',()=>editBookmark(mark)),
          actionButton('Remove '+mark.name,'trash',()=>removeBookmark(mark)));
        marks.append(row);
    }
    if (!heads.childElementCount) empty(heads, query?'No matching chapters':'Add a Markdown heading to start your outline.');
    if (!marks.childElementCount && query) empty(marks,'No matching bookmarks');
    $('emptyAdd').hidden=!!bookmarks.length || !!query;
    $('plus').hidden=!$('emptyAdd').hidden;
    heads.scrollTop=headTop;
    marks.scrollTop=markTop;
    chapterIndex=-2;
    setPlace(place,false);
}
function setPlace(pos, follow=true) {
    place=clip(pos);
    $('position').textContent='Ln '+(place.line+1)+' · Col '+(place.ch+1);
    const index = chapters.findLastIndex(h=>h.line<=place.line);
    if (index!==chapterIndex) {
        chapters[chapterIndex]?.button?.removeAttribute('aria-current');
        chapterIndex=index;
        const current=chapters[index]?.button;
        current?.setAttribute('aria-current','true');
        if (current && follow && !panel.hidden && !panel.contains(document.activeElement))
            current.scrollIntoView({block:'nearest'});
        $('previous').disabled=index<=0;
        $('next').disabled=index>=chapters.length-1;
    }
    if (activeMark) activeMark.button?.removeAttribute('aria-current');
    activeMark=bookmarks.find(m=>m.pos.line===place.line && m.pos.ch===place.ch);
    activeMark?.button?.setAttribute('aria-current','true');
    rememberPosition();
}
function flash(block) {
    clearTimeout(flashTimer);
    out.querySelector('.at-block')?.classList.remove('at-block');
    if (block) {
        block.element.classList.add('at-block');
        flashTimer=setTimeout(()=>block.element.classList.remove('at-block'),1400);
    }
}
function showPreview(line, emphasize=false) {
    if (!out.clientHeight) return;
    const block=blocks.findLast(b=>b.line<=line);
    let top=0;
    if (block) {
        const el = block.element;
        top=el.getBoundingClientRect().top-out.getBoundingClientRect().top+out.scrollTop-(reading?34:24);
        if (el.tagName==='PRE') {
            top+=Math.max(0,line-block.line-1)*parseFloat(getComputedStyle(el).lineHeight);
        }
    }
    if (emphasize || top<out.scrollTop-4 || top>out.scrollTop+out.clientHeight*.67) {
        out.scrollTop=Math.max(top,0);
        previewTop=out.scrollTop;
    }
    if (emphasize) flash(block);
}
function showSource(pos, focus) {
    if (reading) return;
    editor.setCursor(pos);
    if (focus) editor.focus();
    editor.scrollTo(0,Math.max(0,editor.charCoords(pos,'local').top-24));
    editorTop=editor.getScrollInfo().top;
}
function focusText() {
    if (reading) out.focus({preventScroll:true});
    else editor.focus();
}
function jump(pos, mark) {
    if (find.value) {find.value='';drawNavigation()}
    if (!find.hidden) search(false);
    if (narrow.matches) toggleNav(false,false);
    setPlace(pos);
    if (reading) focusText();
    else showSource(place,true);
    showPreview(place.line,true);
    chapters[chapterIndex]?.button?.scrollIntoView({block:'nearest'});
    if (mark) mark.button?.scrollIntoView({block:'nearest'});
}
function relativeChapter(delta) {
    const h=chapters[chapterIndex+delta];
    if (h) jump({line:h.line,ch:0});
}
$('previous').onclick=()=>relativeChapter(-1);
$('next').onclick=()=>relativeChapter(1);
editor.on('cursorActivity',()=>{
    if (!loading && !reading) {
        const pos=editor.getCursor();
        setPlace(pos);
        showPreview(pos.line);
    }
});
editor.on('scroll',()=>{
    if (reading || loading) return;
    const top=editor.getScrollInfo().top;
    if (Math.abs(top-editorTop)<2) return;
    editorTop=top;
    const line=editor.lineAtHeight(top+28,'local');
    setPlace({line,ch:0});
    showPreview(line);
});
out.addEventListener('scroll',()=>{
    if (loading || !out.clientHeight || Math.abs(out.scrollTop-previewTop)<2) return;
    previewTop=out.scrollTop;
    const top=out.getBoundingClientRect().top+46;
    const block=blocks.findLast(b=>b.element.getBoundingClientRect().top<=top);
    const pos={line:block?.line||0,ch:0};
    if (reading) setPlace(pos);
});
out.addEventListener('click',event=>{
    if (event.target.closest('a')) return;
    const block=blocks.findLast(b=>b.element.contains(event.target));
    if (!block) return;
    const pos={line:block.line,ch:0};
    if (reading) setPlace(pos);
    else if (window.getSelection().isCollapsed) showSource(pos,false);
});
function toggleReadMode() {
    const pos={...place};
    reading=!reading;
    document.body.classList.toggle('reading',reading);
    $('readbutton').setAttribute('aria-pressed',reading);
    const viewLabel=document.querySelector('#preview .bar strong');
    viewLabel.lastChild.textContent=reading?'Reading':'Preview';
    icon(viewLabel,reading?'book':'eye');
    $('readbutton').title=(reading?'Edit document':'Reading mode')+' (Alt+R)';
    $('readbutton').querySelector('span').textContent=reading?'Edit':'Read';
    icon($('readbutton'),reading?'pen':'book');
    if (!reading) {
        editor.refresh();
        showSource(pos,true);
    } else focusText();
    setPlace(pos);
    showPreview(pos.line,true);
}
$('readbutton').onclick=toggleReadMode;
function toggleNightMode(on=!document.body.classList.contains('nightmode')) {
    document.body.classList.toggle('nightmode',on);
    $('nightbutton').setAttribute('aria-pressed',on);
    icon($('nightbutton'),on?'sun':'moon');
    const alt=document.querySelector('[data-action="nightbutton"]');
    alt.lastChild.textContent=on?'Day mode':'Night mode';
    icon(alt,on?'sun':'moon');
    localStorage.setItem('markdownNight',String(on));
}
$('nightbutton').onclick=()=>toggleNightMode();
$('spellbutton').onclick=()=>{
    const enabled=editor.getOption('mode')!=='spell-checker';
    editor.setOption('mode',enabled?'spell-checker':'gfm');
    $('spellbutton').setAttribute('aria-pressed',enabled);
};

function toggleNav(open, focus=true) {
    const modal=open && narrow.matches;
    panel.hidden=!open;
    $('veil').hidden=!modal;
    for (const id of ['navbar','source','preview']) $(id).inert=modal;
    $('navToggle').setAttribute('aria-expanded',open);
    if (!reading) editor.refresh();
    if (open) {
        chapters[chapterIndex]?.button?.scrollIntoView({block:'nearest'});
        if (focus) (chapters[chapterIndex]?.button || $('searchToggle')).focus();
    } else if (focus) $('navToggle').focus();
}
function search(open) {
    find.hidden=!open;
    $('searchToggle').setAttribute('aria-expanded',open);
    if (open) find.focus();
    else {
        if (find.value) {find.value=''; drawNavigation()}
        $('searchToggle').focus();
    }
}
$('navToggle').onclick=()=>toggleNav(panel.hidden);
$('veil').onclick=$('closePanel').onclick=()=>toggleNav(false);
$('searchToggle').onclick=()=>search(find.hidden);
find.oninput=drawNavigation;
narrow.onchange=()=>toggleNav(!narrow.matches,false);
panel.addEventListener('keydown',e=>{
    const rows=[...panel.querySelectorAll('.jump')];
    const i=rows.indexOf(e.target);
    if (e.key==='Tab' && narrow.matches) {
        const controls=[...panel.querySelectorAll('input,button')].filter(el=>!el.hidden);
        if (e.shiftKey && e.target===controls[0]) {e.preventDefault(); controls.at(-1).focus()}
        else if (!e.shiftKey && e.target===controls.at(-1)) {e.preventDefault(); controls[0].focus()}
    }
    if (e.target===find && e.key==='Enter') {e.preventDefault();rows[0]?.click();return}
    if (i>=0 && e.key==='Delete') {
        const mark=bookmarks.find(m=>m.button===e.target);
        if (mark) removeBookmark(mark);
    }
    if (i>=0 && e.key==='F2') {
        const mark=bookmarks.find(m=>m.button===e.target);
        if (mark) {e.preventDefault();editBookmark(mark)}
    }
    if (e.key==='ArrowUp'||e.key==='ArrowDown') {
        e.preventDefault();
        if (e.key==='ArrowUp' && !find.hidden && i===0) find.focus();
        else rows[(i+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length]?.focus();
    }
});
const workspaceKey='markdownEditor.workspace';
let saved=false, rememberTimer;
function rememberPosition() {
    if (!saved || loading) return;
    clearTimeout(rememberTimer);
    rememberTimer=setTimeout(()=>{
        if (saved) localStorage.setItem('markdownEditor.position',JSON.stringify(place));
    },180);
}
function workspace() {
    return {
        format:'markdown-editor',version:1,
        fileName,markdown:sourceText(),position:place,
        bookmarks:bookmarks.map(m=>({name:m.name,...m.pos}))
    };
}
function saveInBrowser(announce=true) {
    const data=workspace();
    try {
        localStorage.setItem('content',data.markdown);
        localStorage.setItem(workspaceKey,JSON.stringify(data));
        localStorage.setItem('markdownEditor.position',JSON.stringify(place));
        saved=true;
        savedText=data.markdown;
        $('saveState').textContent='Saved';
        if (announce) notify('Saved in this browser');
        return true;
    } catch {
        notify('Browser storage full. Download a workspace to save your work.');
        return false;
    }
}
function update(cm,change) {
    if (loading) return;
    saved=false;
    $('saveState').textContent='Unsaved';
    if (change.origin==='setValue') {
        bookmarks.forEach(m=>m.at.clear());
        bookmarks=[];
    }
    for (const mark of bookmarks) {
        const pos=mark.at.find();
        if (pos) mark.pos={line:pos.line,ch:pos.ch};
        else {
            mark.pos=clip(change.from);
            mark.at=editor.setBookmark(mark.pos,{insertLeft:true});
        }
    }
    setOutput(cm.getValue());
    setPlace(editor.getCursor());
    showPreview(place.line);
}
editor.on('change',update);

let editingMark, bookmarkTarget;
function editBookmark(mark=null) {
    editingMark=mark;
    bookmarkTarget={...(mark?mark.pos:place)};
    const input=$('name');
    const line=bookmarkTarget.line;
    $('dialogTitle').textContent=mark?'Rename bookmark':'Add bookmark';
    $('confirmMark').textContent=mark?'Rename':'Add bookmark';
    const summary=editor.getLine(line).trim();
    $('target').textContent='Line '+(line+1)+' · Column '+(bookmarkTarget.ch+1)+(summary?'  —  '+summary.slice(0,84):'');
    input.value=mark?.name || chapters[chapterIndex]?.title || summary.slice(0,42) || 'Line '+(line+1);
    input.setCustomValidity('');
    $('bookmarkDialog').showModal();
    input.select();
}
$('plus').onclick=$('quickMark').onclick=$('emptyAdd').onclick=()=>editBookmark();
$('name').oninput=()=>$('name').setCustomValidity('');
$('markForm').onsubmit=e=>{
    e.preventDefault();
    const name=$('name').value.trim();
    if (!name) {
        $('name').setCustomValidity('Enter a bookmark name.');
        $('name').reportValidity();
        return;
    }
    const mark=editingMark || marker(name,bookmarkTarget);
    mark.name=name;
    if (!editingMark) bookmarks.push(mark);
    $('bookmarkDialog').close();
    find.value='';
    drawNavigation();
    if (saveInBrowser(false)) notify(editingMark?'Bookmark renamed':'Bookmark saved');
    if (!panel.hidden) {
        chapters[chapterIndex]?.button?.scrollIntoView({block:'nearest'});
        mark.button.scrollIntoView({block:'nearest'});
        if (editingMark || narrow.matches) mark.button.focus();
    }
};
function removeBookmark(mark) {
    const index=bookmarks.indexOf(mark);
    bookmarks.splice(index,1);
    mark.at.clear();
    drawNavigation();
    (bookmarks[index]?.button || bookmarks.at(-1)?.button || $('emptyAdd')).focus();
    if (saveInBrowser(false)) notify('Bookmark removed',()=>{
        const restored=marker(mark.name,clip(mark.pos));
        bookmarks.splice(index,0,restored);
        drawNavigation();
        saveInBrowser(false);
    });
}
function parseWorkspace(value) {
    const data=JSON.parse(value);
    if (!data || data.format!=='markdown-editor' || data.version!==1 ||
        typeof data.markdown!=='string'|| !Array.isArray(data.bookmarks) ||
        typeof data.fileName!=='string') throw Error();
    const lines=data.markdown.replace(/^\uFEFF/,'').split(/\r\n?|\n/);
    if (!validPos(data.position,lines)||!data.bookmarks.every(m=>m && typeof m.name==='string' &&
        m.name.trim() && validPos(m,lines))) throw Error();
    return data;
}
function openDocument(data, fromBrowser=false, shared=false) {
    loading=true;
    clearTimeout(rememberTimer);
    $('notice').hidden=true;
    if (!shared && location.hash) history.replaceState(null,'',location.href.split('#')[0]);
    fileName=data.fileName;
    originalText=data.markdown;
    savedText=originalText;
    saved=fromBrowser;
    $('filename').textContent=fileName;
    $('filename').title=fileName;
    $('saveState').textContent=saved?'Saved':'';
    bookmarks.forEach(m=>m.at.clear());
    editor.setValue(originalText.replace(/^\uFEFF/,''));
    editor.clearHistory();
    bookmarks=(data.bookmarks||[]).map(m=>marker(m.name,{line:m.line,ch:m.ch}));
    place=clip(data.position || startPos);
    find.value='';
    setOutput(editor.getValue());
    if (!reading) {
        editor.refresh();
        showSource(place,false);
    }
    showPreview(place.line,place.line!==0);
    previewTop=out.scrollTop;
    loading=false;
    setPlace(place);
    chapters[chapterIndex]?.button?.scrollIntoView({block:'nearest'});
}
async function openFile(file) {
    if (!file) return;
    let data;
    try {
        const text=new TextDecoder('utf-8',{ignoreBOM:true}).decode(await file.arrayBuffer());
        if (/\.(json|workspace)$/i.test(file.name)) data=parseWorkspace(text.replace(/^\uFEFF/,''));
        else {
            data={markdown:text,fileName:file.name};
            const stored=localStorage.getItem(workspaceKey);
            if (stored && JSON.parse(stored).markdown===text) data={...parseWorkspace(stored),fileName:file.name};
        }
    } catch {
        notify('Cannot open this file. Choose Markdown or a valid workspace.');
        return;
    }
    openDocument(data);
    if (/\.(json|workspace)$/i.test(file.name)) saveInBrowser(false);
    focusText();
}
$('openbutton').onclick=()=>$('fileInput').click();
$('fileInput').onchange=e=>{
    const file=e.target.files[0];
    e.target.value='';
    openFile(file);
};
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>{
    e.preventDefault();
    openFile(e.dataTransfer.files[0]);
});
$('newbutton').onclick=()=>{
    openDocument({fileName:'Untitled.md',markdown:'# New Document'});
    focusText();
};
$('browsersavebutton').onclick=()=>saveInBrowser();
function save(code,extension,type) {
    const base=fileName.replace(/\.[^.]+$/,'') || 'Document';
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([code],{type:type+';charset=UTF-8'}));
    link.download=base+extension;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),3000);
    $('menu').close();
}
function saveAsMarkdown() {save(sourceText(),'.md','text/markdown')}
function saveAsHtml() {save(exportedHTML,'.html','text/html')}
function showMenu() {$('menu').showModal()}
$('savebutton').onclick=showMenu;
$('saveas-markdown').onclick=saveAsMarkdown;
$('saveas-html').onclick=saveAsHtml;
$('saveas-workspace').onclick=()=>save(JSON.stringify(workspace(),null,2),'.workspace.json','application/json');
$('shortcuts').onclick=()=>$('keys').showModal();
$('sharebutton').onclick=()=>{updateHash();notify('Share link ready in the address bar')};
const options=$('options');
$('more').onclick=()=>options.togglePopover();
options.ontoggle=()=> $('more').setAttribute('aria-expanded',options.matches(':popover-open'));
options.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if (!b) return;
    options.hidePopover();
    if (b.dataset.action) $(b.dataset.action).click();
});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{
    formatting['Ctrl-'+b.dataset.key](editor);
    editor.focus();
});
document.addEventListener('keydown',e=>{
    if (document.querySelector('dialog[open]') || e.isComposing) return;
    const key=e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && key==='s') {
        e.preventDefault();
        if (e.shiftKey) showMenu(); else saveInBrowser();
    } else if (e.key==='Escape') {
        if (options.matches(':popover-open')) return;
        if (!find.hidden && !panel.hidden) search(false);
        else if (narrow.matches && !panel.hidden) toggleNav(false);
        else focusText();
    } else if (e.altKey && ['n','b','r','arrowup','arrowdown'].includes(key)) {
        e.preventDefault();
        if (key==='n') {toggleNav(true,false);search(true);find.select()}
        if (key==='b') editBookmark();
        if (key==='r') {
            if (narrow.matches) toggleNav(false,false);
            toggleReadMode();
        }
        if (key==='arrowup') relativeChapter(-1);
        if (key==='arrowdown') relativeChapter(1);
    }
},true);

function start() {
    const text=localStorage.getItem('content');
    const params=new URLSearchParams(location.search);
    let data={fileName, markdown:$('code').value}, shared=false;
    if (text!==null) {
        data={fileName:'Document.md',markdown:text};
        const stored=localStorage.getItem(workspaceKey);
        if (stored) {
            try {
                const previous=parseWorkspace(stored);
                if (previous.markdown===text) {
                    data=previous;
                    const pos=JSON.parse(localStorage.getItem('markdownEditor.position'));
                    if (validPos(pos,text.split(/\r\n?|\n/))) data.position=pos;
                }
            } catch { /* Upstream plain content is independently readable. */ }
        }
    }
    if (location.hash) {
        try {
            const h=location.hash.slice(1).replace(/^view:/,'');
            data={fileName:'Shared.md',markdown:decodeURIComponent(escape(RawDeflate.inflate(atob(h))))};
            shared=true;
        } catch { notify('Invalid share link') }
    }
    toggleNav(!narrow.matches,false);
    toggleNightMode(params.has('dark') ? params.get('dark')==='true' : localStorage.getItem('markdownNight')==='true');
    openDocument(data,!shared && text!==null,shared);
    if ((shared && params.get('reading')!=='false') || params.get('reading')==='true') toggleReadMode();
    else if (!narrow.matches) editor.focus();
}
window.addEventListener('beforeunload',e=>{
    if (saved) localStorage.setItem('markdownEditor.position',JSON.stringify(place));
    if (sourceText()!==savedText) {e.preventDefault();e.returnValue=''}
});
start();
