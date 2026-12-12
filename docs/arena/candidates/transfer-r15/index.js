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

/*
This function is used to check for task list notation.
If regex matches the string to task-list markdown format,
then the task-list is rendered to its correct form.
User: @austinmm
*/
var render_tasklist = function(str){
    // Checked task-list box match
	if(str.match(/<li(?: data-source-line="\d+")?>\[x\]\s+\w+/gi)){
        str = str.replace(/(<li(?: data-source-line="\d+")?)(>\[x\]\s+)(\w+)/gi, 
          `$1 style="list-style-type: none;"><input type="checkbox" 
          checked style="list-style-type: none; 
          margin: 0 0.2em 0 -1.3em;" disabled> $3`);
    }
    // Unchecked task-list box match
    if (str.match(/<li(?: data-source-line="\d+")?>\[ \]\s+\w+/gi)){
        str = str.replace(/(<li(?: data-source-line="\d+")?)(>\[ \]\s+)(\w+)/gi, 
          `$1 style="list-style-type: none;"><input type="checkbox" 
            style="list-style-type: none; 
            margin: 0 0.2em 0 -1.3em;" disabled> $3`);
    }
    return str
}

var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
    mode: "gfm",
    backdrop: "gfm",
    lineNumbers: true,
    dragDrop: false,
    matchBrackets: true,
    lineWrapping: true,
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
    var isApplied = selection.slice(0, 2) === operator && selection.slice(-2) === endoperator;
    var finaltext = isApplied ? selection.slice(2, -2) : operator + selection + endoperator;
    return finaltext;
}

editor.addKeyMap({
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
});

function save(code, name) {
    var blob = new Blob([code], {
        type: 'text/plain'
    });
    if (window.saveAs) {
        window.saveAs(blob, name);
    } else if (navigator.saveBlob) {
        navigator.saveBlob(blob, name);
    } else {
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", name);
        var event = document.createEvent('MouseEvents');
        event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
        link.dispatchEvent(event);
        setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
}

function updateHash() {
    window.location.hash = btoa( // base64 so url-safe
        RawDeflate.deflate( // gzip
            unescape(encodeURIComponent( // convert to utf8
                editor.getValue()
            ))
        )
    );
}


// The preview and navigator share the exact markdown-it token stream.
const $ = id => document.getElementById(id);
const preview = $('out'), nav = $('outline'), finder = $('find');
const narrow = matchMedia('(max-width:999px)');
const workspaceKey = 'markdown-editor.workspace';
let chapters = [], blocks = [], bookmarks = [], reading = false;
let place = {line:0,ch:0}, activeLine, importText, lineEnding, savedText;
let loading = false, saveTimer, syncFrame, scrollFrame, skipReaderTop, skipSourceTop;
let lastChapter, lastBlock, anchorBeforeRead, editorSelection;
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
editor.getScrollerElement().tabIndex=0;
editor.getScrollerElement().setAttribute('aria-label','Scroll Markdown source');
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
    preview.querySelectorAll('pre, table').forEach(node=>node.tabIndex=0);
    preview.querySelectorAll('li input[type=checkbox]').forEach(node=>node.setAttribute('aria-label',node.parentNode.textContent.trim()));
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
        const targetY=editor.charCoords(place,'local').top-info.top;
        if (Math.abs(targetY-26)<6 || (targetY>0 && targetY<info.clientHeight && info.top>=info.height-info.clientHeight-3)) return;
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
            if (anchorBeforeRead.line!==place.line && !editor.somethingSelected()) editor.setCursor(place);
            else editor.setSelections(editorSelection,0,{scroll:false});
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


function makeAnchor(pos) {
    return pos ? editor.setBookmark(pos,{insertLeft:true}) : {find:()=>null,clear:()=>{}};
}
function rename(mark,move=false) {
    const pos=mark&&!move ? mark.anchor.find() : place;
    $('nameTitle').textContent=move?'Move bookmark':mark?'Rename bookmark':'Add bookmark';
    $('commit').textContent=move?'Move here':mark?'Save changes':'Add bookmark';
    $('context').textContent=pos ? contextFor(pos)+' — '+editor.getLine(pos.line).trim().slice(0,100) : 'Original text removed';
    $('markName').value=mark ? mark.name : chapterAt(place.line)?.title || 'Line '+(place.line+1);
    $('naming').showModal();
    $('markName').select();
    $('nameForm').onsubmit=e=>{
        e.preventDefault();
        const name=$('markName').value.trim();
        if (!name) return;
        $('naming').close();
        if (mark) {
            mark.name=name;
            if (move) {mark.anchor.clear();mark.anchor=makeAnchor(pos);}
        } else {
            mark={name,anchor:makeAnchor(pos)};
            bookmarks.push(mark);
        }
        finder.value='';
        drawLists();
        saveInBrowser();
        if (nav.hidden && !narrow.matches) setNav(true);
        if (!nav.hidden) mark.button.focus();
        else if (!saveFailed) notify('Bookmark saved');
    };
}
function confirmAction(title,label,accept) {
    $('confirmText').textContent=title;
    $('proceed').textContent=label;
    $('proceed').onclick=()=>{
        $('confirm').close();
        accept();
    };
    $('confirm').showModal();
}
function removeMark(mark) {
    confirmAction('Remove “'+mark.name+'”?','Remove',()=>{
        const index=bookmarks.indexOf(mark);
        bookmarks.splice(index,1);
        mark.anchor.clear();
        drawLists();
        saveInBrowser();
        const next=bookmarks[index]||bookmarks[index-1];
        (next?.button?.isConnected ? next.button : $('add')).focus();
    });
}

function setNav(open,focus=false) {
    if (open && narrow.matches) $('state').textContent='';
    nav.hidden=!open;
    $('chapters').setAttribute('aria-expanded',String(open));
    const modal=open && narrow.matches;
    $('shade').hidden=!modal;
    $('in').inert=preview.inert=modal;
    if (open && focus) {
        if (narrow.matches && lastNavFocus===$('chapters') && !$('chapters').matches(':focus-visible')) {
            $('closeNav').focus({preventScroll:true});
        } else {
            finder.focus();
            finder.select();
        }
    }
    if (!reading && !narrow.matches) editor.refresh();
    if (open && narrow.matches) $('lists').scrollTop=0;
    else if (open && !finder.value) lastChapter?.button?.scrollIntoView({block:'nearest'});
}
function toggleNav(forceOpen) {
    if (nav.hidden || forceOpen) {
        lastNavFocus=document.activeElement;
        setNav(true,true);
    } else {
        setNav(false);
        $('chapters').focus();
    }
}
function setOptions(open) {
    $('more').setAttribute('aria-expanded',String(open));
    $('options').hidden=!open;
    if (open) $('options').querySelector('button').focus();
}
function resize() {
    const target=narrow.matches ? $('smallActions') : $('actions');
    target.append($('openbutton'),$('browsersavebutton'),$('savebutton'));
    setNav(!narrow.matches);
}
resize();
narrow.addEventListener('change',resize);
let resizeFrame;
window.addEventListener('resize',()=>{
    cancelAnimationFrame(resizeFrame);
    resizeFrame=requestAnimationFrame(()=>{
        if (!reading) editor.refresh();
        syncReader();
    });
});
finder.oninput=drawLists;
nav.addEventListener('keydown',e=>{
    if (e.isComposing) return;
    const items=[...nav.querySelectorAll('.jump')];
    if (e.key==='Enter' && e.target===finder && items.length) {
        e.preventDefault();
        items[0].click();
    }
    if (e.key==='ArrowDown'||e.key==='ArrowUp') {
        e.preventDefault();
        const idx=items.indexOf(e.target);
        const next=e.key==='ArrowDown'?idx+1:idx-1;
        (items[next]||finder).focus();
    }
});
$('chapters').onclick=()=>toggleNav(false);
$('closeNav').onclick=$('shade').onclick=()=>toggleNav(false);
$('add').onclick=$('bookmark').onclick=()=>rename();
$('cancel').onclick=()=>$('naming').close();
$('keep').onclick=()=>$('confirm').close();
$('more').onclick=()=>setOptions($('options').hidden);
document.addEventListener('click',e=>{
    if (!$('options').hidden && !$('more').contains(e.target)) {
        setOptions(false);
        if ($('options').contains(document.activeElement)) $('more').focus();
    }
});
document.addEventListener('focusin',e=>{
    if (!$('options').hidden && !$('options').contains(e.target) && !$('more').contains(e.target)) setOptions(false);
});
function toggleNightMode() {
    $('nightbutton').setAttribute('aria-pressed',document.body.classList.toggle('nightmode'));
}
$('readbutton').onclick=toggleReadMode;
$('nightbutton').onclick=toggleNightMode;
$('spellbutton').onclick=()=>{
    field.spellcheck=!field.spellcheck;
    $('spellbutton').setAttribute('aria-pressed',String(field.spellcheck));
};
$('sharebutton').onclick=()=>{updateHash();notify('Link ready in address bar');};
$('newbutton').onclick=()=>{
    confirmAction('Start a new document?','New document',()=>loadDocument({markdown:'# New Document',bookmarks:[]},false));
};

function markdownText() {
    const text=editor.getValue();
    if (importText!=null && text===normalizeText(importText)) return importText;
    return (importText?.startsWith('\uFEFF') ? '\uFEFF' : '') + editor.getValue(lineEnding);
}
function normalizeText(str) {
    return str.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
}
function workspace() {
    return {
        format:'Markdown Editor',version:1,
        markdown:markdownText(),
        bookmarks:bookmarks.map(mark=>{
            const pos=mark.anchor.find();
            return {name:mark.name,line:pos?.line??null,ch:pos?.ch??null};
        }),
        position:place
    };
}
function validWorkspace(data) {
    if (!data || data.format!=='Markdown Editor' || data.version!==1 ||
        typeof data.markdown!=='string' || !Array.isArray(data.bookmarks)) return false;
    const lines=normalizeText(data.markdown).split('\n');
    const inside=pos=>pos && Number.isInteger(pos.line) && lines[pos.line]!=null &&
        Number.isInteger(pos.ch) && pos.ch>=0 && pos.ch<=lines[pos.line].length;
    return (!data.position || inside(data.position)) && data.bookmarks.every(mark=>
        mark && typeof mark.name==='string' && mark.name.trim() &&
        (inside(mark) || mark.line===null && mark.ch===null));
}
let noticeTimer;
function notify(text) {
    clearTimeout(noticeTimer);
    $('state').textContent=text;
    noticeTimer=setTimeout(()=>$('state').textContent='',2400);
}
function showError(message,retry=false) {
    $('alert').hidden=false;
    $('retry').hidden=!retry;
    $('alert').querySelector('span').textContent=message;
}
$('dismiss').onclick=()=>$('alert').hidden=true;

function saveInBrowser(silent=false) {
    clearTimeout(saveTimer);
    persistent=true;
    const data=workspace();
    try {
        localStorage.setItem(workspaceKey,JSON.stringify(data));
        localStorage.setItem('content',data.markdown);
        savedText=data.markdown;
        saveFailed=false;
        $('alert').hidden=true;
        if (silent!==true) notify('Saved');
        return true;
    } catch {
        saveFailed=true;
        $('state').textContent='';
        showError('Browser save failed. Download a workspace to keep your changes.',true);
        return false;
    }
}
function rememberPosition() {
    if (!persistent || loading || saveFailed) return;
    clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>saveInBrowser(true),500);
}
$('browsersavebutton').onclick=$('retry').onclick=saveInBrowser;
$('savebutton').onclick=showMenu;
function showMenu() {
    if (!$('options').hidden) {setOptions(false);$('more').focus();}
    $('menu').showModal();
}
function hideMenu() { $('menu').close(); }
$('close-menu').onclick=hideMenu;
function filename(ext) {
    return (document.title.replace(/[\\/:*?"<>|]/g,'').trim().slice(0,90)||'Document')+ext;
}
function saveAsMarkdown() { save(markdownText(),filename('.md')); }
function saveAsHtml() {
    const copy=preview.cloneNode(true);
    copy.querySelectorAll('.current').forEach(node=>node.classList.remove('current'));
    save('<!doctype html>\n<meta charset="utf-8">\n'+copy.innerHTML,filename('.html'));
}
$('saveas-markdown').onclick=()=>{saveAsMarkdown();hideMenu();};
$('saveas-html').onclick=()=>{saveAsHtml();hideMenu();};
$('saveas-workspace').onclick=()=>{save(JSON.stringify(workspace(),null,2),filename('.workspace.json'));hideMenu();};

function loadDocument(data,stored) {
    clearTimeout(saveTimer);
    cancelAnimationFrame(scrollFrame);
    cancelAnimationFrame(syncFrame);
    loading=true;
    if (reading) toggleReadMode();
    loading=true;
    persistent=stored;
    saveFailed=false;
    $('alert').hidden=true;
    $('state').textContent='';
    finder.value='';
    bookmarks.forEach(mark=>mark.anchor.clear());
    bookmarks=[];
    importText=data.markdown;
    savedText=importText;
    lineEnding=importText.match(/\r\n?|\n/)?.[0]||'\n';
    editor.setValue(normalizeText(importText));
    editor.clearHistory();
    bookmarks=data.bookmarks.map(item=>({name:item.name,anchor:makeAnchor(item.line===null?null:{line:item.line,ch:item.ch})}));
    place=data.position ? {line:data.position.line,ch:data.position.ch} : {line:0,ch:0};
    editor.setCursor(place);
    setOutput(editor.getValue());
    if (narrow.matches) setNav(false);
    editor.refresh();
    syncSource();
    syncReader();
    lastChapter?.button?.scrollIntoView({block:'nearest'});
    loading=false;
    if (!narrow.matches) editor.focus();
    requestAnimationFrame(()=>{
        if (reading || editor.getCursor().line!==place.line) return;
        syncSource();
        syncReader();
    });
}

async function openFile(file) {
    if (!file) return;
    if (persistent && !saveFailed && markdownText()!==savedText) saveInBrowser(true);
    let data;
    const transfer=/\.json$/i.test(file.name);
    try {
        const text=new TextDecoder('utf-8',{ignoreBOM:true}).decode(await file.arrayBuffer());
        if (transfer) {
            data=JSON.parse(text);
            if (!validWorkspace(data)) throw Error();
        } else data={markdown:text,bookmarks:[]};
    } catch {
        showError(transfer ? 'Invalid workspace. Open a Markdown Editor workspace JSON file.' : 'File could not be opened. Choose another file.');
        return;
    }
    const apply=()=>{
        loadDocument(data,transfer);
        if (transfer) saveInBrowser();
    };
    if (!persistent && markdownText()!==savedText || saveFailed)
        confirmAction('Replace unsaved changes with “'+file.name+'”?','Open file',apply);
    else apply();
}
$('openbutton').onclick=()=>$('fileInput').click();
$('fileInput').onchange=e=>{
    openFile(e.target.files[0]);
    e.target.value='';
};
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>{
    e.preventDefault();
    openFile(e.dataTransfer.files[0]);
});
document.addEventListener('keydown',e=>{
    if (e.isComposing || document.querySelector('dialog[open]')) return;
    const key=e.key.toLowerCase();
    if (e.ctrlKey||e.metaKey) {
        if (key==='s') {
            e.preventDefault();
            e.shiftKey ? showMenu() : saveInBrowser();
        }
        return;
    }
    if (e.altKey && ['j','b','r'].includes(key)) {
        e.preventDefault();
        if (key==='j') toggleNav(true);
        if (key==='b') rename();
        if (key==='r') toggleReadMode();
    }
    if (e.key==='Escape') {
        if (!$('options').hidden) {setOptions(false);$('more').focus();}
        else if (nav.contains(document.activeElement)||narrow.matches&&!nav.hidden) {
            e.preventDefault();
            if (finder.value) {finder.value='';drawLists();finder.focus();return;}
            if (narrow.matches) setNav(false);
            if (lastNavFocus===$('chapters')) $('chapters').focus();
            else if (reading) preview.focus({preventScroll:true});
            else editor.focus();
        }
    }
});
editor.on('change',()=>{
    if (loading) return;
    const cursor=editor.getCursor();
    place={line:cursor.line,ch:cursor.ch};
    setOutput(editor.getValue());
    rememberPosition();
    if (!persistent && !narrow.matches) $('state').textContent='Unsaved';
});
window.addEventListener('pagehide',()=>{
    if (persistent && !saveFailed) saveInBrowser();
});
window.addEventListener('beforeunload',e=>{
    if (saveFailed || (!persistent && markdownText()!==savedText)) {
        e.preventDefault();
        e.returnValue='';
    }
});

function start() {
    let data={markdown:editor.getValue(),bookmarks:[]},stored=false,shared=false;
    try {
        const legacy=localStorage.getItem('content');
        if (legacy!==null) {
            data={markdown:legacy,bookmarks:[]};
            stored=true;
        }
        const previous=JSON.parse(localStorage.getItem(workspaceKey)||'null');
        if (validWorkspace(previous) && (legacy===null || legacy===previous.markdown)) {
            data=previous;
            stored=true;
        }
    } catch {}
    if (location.hash) {
        try {
            const h=location.hash.slice(1).replace(/^view:/,'');
            const markdown=decodeURIComponent(escape(RawDeflate.inflate(atob(h))));
            data={markdown,bookmarks:[]};
            shared=true; stored=false;
        } catch {}
    }
    loadDocument(data,stored);
    const params=new URLSearchParams(location.search);
    if (params.get('dark')==='true') toggleNightMode();
    if (shared ? params.get('reading')!=='false' : params.get('reading')==='true') toggleReadMode();
}
start();

