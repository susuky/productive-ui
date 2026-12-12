
function makeAnchor(pos) {
    return pos ? editor.setBookmark(pos,{insertLeft:true}) : {find:()=>null,clear:()=>{}};
}
function rename(mark,move=false) {
    editingMark=mark;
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
        else notify('Saved “'+name+'”');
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
    nav.hidden=!open;
    $('chapters').setAttribute('aria-expanded',String(open));
    const modal=open && narrow.matches;
    $('shade').hidden=!modal;
    $('in').inert=preview.inert=modal;
    if (open && focus) {
        finder.focus();
        finder.select();
    }
    if (!reading) editor.refresh();
    if (open && !finder.value) lastChapter?.button?.scrollIntoView({block:'nearest'});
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

function saveInBrowser() {
    clearTimeout(saveTimer);
    persistent=true;
    const data=workspace();
    try {
        localStorage.setItem(workspaceKey,JSON.stringify(data));
        localStorage.setItem('content',data.markdown);
        savedText=data.markdown;
        saveFailed=false;
        $('alert').hidden=true;
        notify('Saved');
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
    saveTimer=setTimeout(saveInBrowser,500);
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
}

async function openFile(file) {
    if (!file) return;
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
    if (!persistent) $('state').textContent='Unsaved';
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

