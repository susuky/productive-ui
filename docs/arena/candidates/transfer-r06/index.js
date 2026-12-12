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
	if(str.match(/<li>\[x\]\s+\w+/gi)){
        str = str.replace(/(<li)(>\[x\]\s+)(\w+)/gi, 
          `$1 style="list-style-type: none;"><input type="checkbox" 
          checked style="list-style-type: none; 
          margin: 0 0.2em 0 -1.3em;" disabled> $3`);
    }
    // Unchecked task-list box match
    if (str.match(/<li>\[ \]\s+\w+/gi)){
        str = str.replace(/(<li)(>\[ \]\s+)(\w+)/gi, 
          `$1 style="list-style-type: none;"><input type="checkbox" 
            style="list-style-type: none; 
            margin: 0 0.2em 0 -1.3em;" disabled> $3`);
    }
    return str
}

CodeMirrorSpellChecker({
    codeMirrorInstance: CodeMirror,
});

var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
    mode: "gfm",
    backdrop: "gfm",
    lineNumbers: false,
    matchBrackets: true,
    dragDrop: false,
    viewportMargin: 16,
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
    var isApplied = selection.slice(0, operator.length) === operator && selection.slice(-endoperator.length) === endoperator;
    var finaltext = isApplied ? selection.slice(operator.length, -endoperator.length) : operator + selection + endoperator;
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

function updateHash() {
    window.location.hash = btoa( // base64 so url-safe
        RawDeflate.deflate( // gzip
            unescape(encodeURIComponent( // convert to utf8
                editor.getValue()
            ))
        )
    );
}

// One parse drives the live preview and the outline. Source lines, including
// setext headings, come from markdown-it's block maps, never from title text.
const el = id => document.getElementById(id);
const out = el('out'), nav = el('navigator'), drawer = el('drawer');
const panel = el('entries'), filter = el('filter'), naming = el('naming');
const narrow = matchMedia('(max-width:979px)'), compact = matchMedia('(max-width:759px)');
const pos = (line, ch=0) => ({line, ch});
const getLine = p => 'Line ' + (p.line+1);
const clipped = p => editor.clipPos(pos(p.line, p.ch));
let chapters = [], blocks = [], marks = [], active = pos(0), reading = false;
let currentTab = 'chapters', readTop = 0, sourceTop = 0, activeChapter;
let fileName = '', ready = false;

function render() {
    const env = {};
    const tokens = md.parse(editor.getValue(), env);
    const headings = [];
    for (let i=0; i<tokens.length; i++) {
        const t = tokens[i];
        if (!t.map || !t.tag || t.hidden || t.nesting < 0) continue;
        t.attrPush(['data-md-line', String(t.map[0])]);
        if (t.type === 'heading_open') {
            headings.push({line:t.map[0], level:Number(t.tag[1]), title:tokens[i+1].content});
        }
    }
    let html = md.renderer.render(tokens, md.options, env);
    // Task list formatting precedes attaching the source coordinates to list items.
    out.innerHTML = render_tasklist(html.replace(/<li data-md-line="(\d+)">(?=\[[ x]\] )/gi,'<li>'));
    emojify.run(out);
    const stack = [];
    const labels = new Map(headings.map(h=>[h.line,h]));
    blocks = Array.from(out.querySelectorAll('[data-md-line]'), node => {
        const line = Number(node.dataset.mdLine);
        const h = labels.get(line);
        if (h && node.localName==='h'+h.level) {
            h.title = node.textContent.trim() || h.title || 'Untitled';
        }
        return {line,node};
    }).sort((a,b)=>a.line-b.line);
    for (const h of headings) {
        while (stack.length && stack.at(-1).level>=h.level) stack.pop();
        h.parents = stack.map(p=>p.title);
        stack.push(h);
    }
    const changed = JSON.stringify(chapters)!==JSON.stringify(headings);
    chapters = headings;
    const title = out.querySelector('h1')?.textContent || 'Markdown Editor';
    if (document.title!==title) document.title = title;
    if (changed || currentTab==='bookmarks') draw();
}

function beforeLine(items,line) {
    let lo=0, hi=items.length;
    while (lo<hi) {
        const mid=(lo+hi)>>1;
        if (items[mid].line<=line) lo=mid+1;
        else hi=mid;
    }
    return items[lo-1];
}
const chapterAt = p => beforeLine(chapters,p.line);
function placeLabel(p) {
    const chapter=chapterAt(p);
    if(!chapter) return getLine(p);
    const duplicate=chapters.some(h=>h!==chapter && h.title===chapter.title);
    const prefix=duplicate && chapter.parents.length?chapter.parents.at(-1)+' › ':'';
    return prefix+chapter.title+' · '+getLine(p);
}
function activate(p, reveal=false) {
    active=pos(p.line,p.ch);
    const ch = chapterAt(p);
    const next = currentTab==='chapters' ? panel.querySelector('[data-line="'+ch?.line+'"]') :
        panel.querySelector('[data-line="'+p.line+'"][data-ch="'+p.ch+'"]');
    if (activeChapter!==next) {
        activeChapter?.removeAttribute('aria-current');
        next?.setAttribute('aria-current','location');
        activeChapter=next;
    }
    if (reveal && next && nav.clientWidth && !nav.contains(document.activeElement)) {
        next.scrollIntoView({block:'nearest'});
    }
}
function previewAt(p) {
    if (!out.clientHeight) return;
    const block = beforeLine(blocks,p.line) || blocks[0];
    if (!block || !p.line) out.scrollTop=0;
    else {
        const node = block.node;
        const y=node.getBoundingClientRect().top-out.getBoundingClientRect().top;
        out.scrollTop+=y-20;
    }
    readTop=out.scrollTop;
}
function inView() {
    const top = out.getBoundingClientRect().top + 24;
    // Block positions change when the reading column widens.
    let lo=0,hi=blocks.length;
    while(lo<hi) {
        const mid=(lo+hi)>>1;
        if (blocks[mid].node.getBoundingClientRect().top<=top) lo=mid+1;
        else hi=mid;
    }
    return pos(blocks[Math.max(lo-1,0)]?.line||0);
}
function showSource(p) {
    if (!editor.getWrapperElement().clientHeight) return;
    editor.scrollTo(null,Math.max(0,editor.cursorCoords(p,'local').top-22));
    sourceTop=editor.getScrollInfo().top;
}
function jump(p, focus=true) {
    if (drawer.open) drawer.close();
    if (!reading && focus) editor.focus();
    if (reading && focus) out.focus({preventScroll:true});
    editor.setCursor(clipped(p));
    if (!reading) showSource(p);
    activate(p,true);
    previewAt(p);
    scheduleSave();
}
function toggleReadMode() {
    const target = active;
    reading=!reading;
    document.body.classList.toggle('reading',reading);
    const button=el('readbutton');
    button.setAttribute('aria-pressed',String(reading));
    button.querySelector('span').textContent=reading?'Edit':'Read';
    button.querySelector('i').textContent=reading?'edit':'chrome_reader_mode';
    button.title=reading?'Return to editing (Alt+R)':'Reading mode (Alt+R)';
    button.setAttribute('aria-label',reading?'Edit document (Alt+R)':'Read document (Alt+R)');
    out.setAttribute('aria-label',reading?'Reading view':'Live preview');
    if (reading) {
        out.focus({preventScroll:true});
    } else {
        editor.refresh();
        const cursor=editor.getCursor();
        if (cursor.line!==target.line || cursor.ch!==target.ch) editor.setCursor(target);
        editor.focus();
        showSource(target);
    }
    activate(target,true);
    previewAt(target);
    scheduleSave();
}
out.addEventListener('scroll',()=>{
    if (Math.abs(readTop-out.scrollTop)<2 || !out.clientHeight) return;
    readTop=out.scrollTop;
    if (reading) {
        activate(inView(),true);
        scheduleSave();
    }
});
editor.on('scroll',()=>{
    if (reading || !ready) return;
    const top=editor.getScrollInfo().top;
    if (Math.abs(top-sourceTop)<2) return;
    sourceTop=top;
    const c=editor.getCursor();
    const rect=editor.cursorCoords(c,'local');
    const visible=rect.bottom>=top && rect.top<top+editor.getScrollInfo().clientHeight;
    const p=visible?c:pos(editor.lineAtHeight(top+24,'local'));
    activate(p,true);
    previewAt(p);
    scheduleSave();
});
editor.on('cursorActivity',()=>{
    if (!ready || reading) return;
    const p = editor.getCursor();
    const old=chapterAt(active)?.line;
    activate(p,true);
    if (old!==chapterAt(p)?.line) previewAt(p);
    scheduleSave();
});
function node(tag,cls,text) {
    const n=document.createElement(tag);
    if (cls) n.className=cls;
    if (text) n.textContent=text;
    return n;
}
function icon(name) {
    const i=node('i','material-icons',name);
    i.setAttribute('aria-hidden','true');
    return i;
}
function action(label,glyph,fn) {
    const b=node('button');
    b.title=label;
    b.setAttribute('aria-label',label);
    b.append(icon(glyph));
    b.onclick=fn;
    return b;
}
function draw() {
    const fragment=document.createDocumentFragment();
    if (currentTab==='chapters') {
        const needle=filter.value.trim().toLowerCase();
        for (const h of chapters) {
            if (needle && !h.title.toLowerCase().includes(needle)) continue;
            const row=node('div','item depth'+h.level);
            const b=node('button','chapter jump');
            const context=h.parents.concat(h.title).join(' › ');
            b.style.setProperty('--depth',needle?0:h.parents.length);
            b.title=context+' · '+getLine(h);
            b.setAttribute('aria-description',b.title);
            const caption=node('span',null,h.title);
            if (needle && h.parents.length) caption.append(node('small',null,h.parents.at(-1)));
            b.append(caption,node('small',null,'L'+(h.line+1)));
            b.dataset.line=h.line;
            b.onclick=()=>jump(pos(h.line));
            row.append(b);
            fragment.append(row);
        }
        if (!fragment.childElementCount) fragment.append(node('p',null,needle?'No matching chapters.':'Use # headings to add chapters.'));
    } else {
        for (const mark of marks) {
            const p=markPosition(mark);
            const row=node('div','item');
            const b=node('button','jump');
            b.dataset.line=p.line;
            b.dataset.ch=p.ch;
            const caption=node('span',null,mark.name);
            caption.append(node('small',null,placeLabel(p)));
            b.append(icon('bookmark'),caption);
            b.onclick=()=>jump(markPosition(mark));
            const rename=action('Rename '+mark.name,'edit',()=>editName(mark));
            const remove=action('Remove '+mark.name,'delete',()=>removeMark(mark));
            row.append(b,rename,remove);
            fragment.append(row);
        }
        if (!marks.length) fragment.append(node('p',null,'No bookmarks yet.'));
    }
    panel.replaceChildren(fragment);
    activate(active);
}
function selectTab(tab) {
    currentTab=tab;
    const bookmarks=tab==='bookmarks';
    el('bookmarks').setAttribute('aria-pressed',String(bookmarks));
    el('chapters').setAttribute('aria-pressed',String(!bookmarks));
    filter.parentElement.hidden=bookmarks;
    el('addHere').hidden=!bookmarks;
    draw();
    panel.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
}
function browse(shortcut=false) {
    if (!el('recover').hidden && narrow.matches) nav.append(notice);
    if (narrow.matches) {
        if (drawer.open) {drawer.close(); return;}
        drawer.showModal();
    } else {
        nav.hidden=shortcut?false:!nav.hidden;
        editor.refresh();
        previewAt(active);
    }
    el('browse').setAttribute('aria-expanded',String(narrow.matches?drawer.open:!nav.hidden));
    if (!nav.hidden) {
        if (shortcut) selectTab('chapters');
        const selected=panel.querySelector('[aria-current]');
        selected?.scrollIntoView({block:'nearest'});
        if (shortcut) {filter.focus();filter.select();}
        else if (!narrow.matches) (selected||el(currentTab)).focus();
        else el(currentTab).focus();
    }
}
function layout() {
    const target=active;
    if (drawer.open) drawer.close();
    nav.hidden=false;
    if (narrow.matches) drawer.append(nav);
    else el('work').prepend(nav);
    el('browse').setAttribute('aria-expanded',String(!narrow.matches));
    el('utilities').toggleAttribute('popover',compact.matches);
    if (!reading) editor.refresh();
    activate(target);
    previewAt(target);
}
narrow.addEventListener('change',layout);
compact.addEventListener('change',layout);
drawer.onclose=()=>el('browse').setAttribute('aria-expanded',String(!narrow.matches));
drawer.onclick=e=>{ if(e.target===drawer && e.clientX>=drawer.getBoundingClientRect().right) drawer.close(); };
el('browse').onclick=()=>browse();
el('chapters').onclick=()=>selectTab('chapters');
el('bookmarks').onclick=()=>selectTab('bookmarks');
el('closeNav').onclick=()=>drawer.close();
filter.oninput=draw;
nav.addEventListener('keydown',e=>{
    if(e.isComposing) return;
    const rows=[...panel.querySelectorAll('.jump')];
    const row=e.target.closest('.item')?.querySelector('.jump');
    let index=rows.indexOf(row);
    if (e.key==='Escape') {
        if (filter.value && currentTab==='chapters') { filter.value='';draw(); filter.focus(); }
        else if(drawer.open) drawer.close();
        else if(reading) out.focus({preventScroll:true});
        else editor.focus();
    } else if (e.target===filter && e.key==='Enter') rows[0]?.click();
    else if (e.key==='ArrowDown') rows[Math.min(rows.length-1,index+1)]?.focus();
    else if (e.key==='ArrowUp') (rows[index-1] || (currentTab==='chapters'?filter:el('addHere'))).focus();
    else if (row && e.key==='Home') rows[0].focus();
    else if (row && e.key==='End') rows.at(-1).focus();
    else return;
    e.preventDefault();
});

// CodeMirror moves its bookmarks as text is inserted before them.
function makeMark(name, at) {
    return {name, marker:editor.setBookmark(clipped(at),{insertLeft:true})};
}
function markPosition(mark) {
    return mark.marker.find() || active;
}
function editName(mark) {
    const at=mark?markPosition(mark):active;
    const name=el('name');
    el('where').textContent=placeLabel(at);
    el('operation').textContent=mark?'Rename bookmark':'Add bookmark';
    el('apply').textContent=mark?'Rename':'Add bookmark';
    name.setCustomValidity('');
    name.value=mark?.name || chapterAt(at)?.title || getLine(at);
    name.oninput=()=>name.setCustomValidity('');
    naming.querySelector('form').onsubmit=e=>{
        e.preventDefault();
        if (!name.value.trim()) {
            name.setCustomValidity('Enter a bookmark name.');
            name.reportValidity();
            return;
        }
        if (mark) mark.name=name.value.trim();
        else marks.push(makeMark(name.value.trim(),at));
        naming.close();
        selectTab('bookmarks');
        if (!narrow.matches && nav.hidden) browse();
        const target=panel.querySelectorAll('.jump')[mark?marks.indexOf(mark):marks.length-1];
        if (nav.clientWidth) {
            target.focus();
            target.scrollIntoView({block:'nearest'});
        } else {
            el('mark').focus();
            notify('Bookmark added');
        }
        persist();
    };
    naming.showModal();
    name.select();
}
el('mark').onclick=el('addHere').onclick=()=>editName();
el('cancel').onclick=el('cancelX').onclick=()=>naming.close();
function removeMark(mark) {
    const index=marks.indexOf(mark);
    marks.splice(index,1);
    draw();
    const buttons=panel.querySelectorAll('.jump');
    (buttons[Math.min(index,buttons.length-1)]||el('addHere')).focus();
    notify('Removed “'+mark.name+'”','Undo',()=>{
        marks.splice(index,0,mark);
        selectTab('bookmarks');
        panel.querySelectorAll('.jump')[index].focus();
        persist();
    },()=>mark.marker.clear());
    persist();
}
let noticeTimeout, afterDismiss;
const notice=el('notice');
function dismiss() {
    clearTimeout(noticeTimeout);
    afterDismiss?.();
    afterDismiss=null;
    notice.hidden=true;
}
function notify(message,label,action,onDismiss) {
    dismiss();
    (drawer.open?nav:document.body).append(notice);
    notice.querySelector('span').textContent=message;
    const recover=el('recover');
    recover.hidden=!label;
    recover.textContent=label || '';
    recover.onclick=()=>{ afterDismiss=null; dismiss(); action(); };
    afterDismiss=onDismiss;
    notice.hidden=false;
    if(!label) noticeTimeout=setTimeout(dismiss,2800);
}
el('dismiss').onclick=dismiss;
drawer.addEventListener('close',()=>{
    if (nav.contains(notice)) document.body.append(notice);
});

// CodeMirror normalizes newlines to LF. Keep the corresponding delimiters
// beside its line model so untouched sections export byte-for-byte.
let endings=[], separator='\n', bom='';
function markdown() {
    let n=0;
    return bom+editor.getValue().replace(/\n/g,()=>endings[n++]||separator);
}
function workspace() {
    return {format:'markdown-editor',version:1, fileName, markdown:markdown(),
        bookmarks:marks.map(mark=>({name:mark.name,...markPosition(mark)})),
        position:active,reading};
}
function valid(data) {
    if (!data || data.format!=='markdown-editor' || data.version!==1 ||
        typeof data.markdown!=='string' || typeof data.fileName!=='string' ||
        typeof data.reading!=='boolean' || !Array.isArray(data.bookmarks)) return false;
    const lines=data.markdown.replace(/^\uFEFF/,'').split(/\r\n?|\n/);
    const ok=p=>p && Number.isInteger(p.line) && p.line>=0 && p.line<lines.length &&
        Number.isInteger(p.ch) && p.ch>=0 && p.ch<=lines[p.line].length;
    return ok(data.position) && data.bookmarks.every(m=>ok(m) && typeof m.name==='string' && m.name.trim());
}
const cacheKey='markdown-editor.workspaces.v1';
let saved=[], timer, dirty=false;
function persist(explicit=false) {
    clearTimeout(timer);
    if (!ready) return;
    saved[0]=workspace();
    try {
        if (explicit) localStorage.setItem('content',saved[0].markdown);
        localStorage.setItem(cacheKey,JSON.stringify(saved));
        dirty=false;
        if (explicit || el('recover').textContent==='Retry') notify('Saved in this browser');
    } catch {
        dirty=true;
        notify('Browser save failed. Download a workspace to keep changes.','Retry',()=>persist(true));
    }
}
function scheduleSave() {
    if (!ready) return;
    dirty=true;
    clearTimeout(timer);
    timer=setTimeout(persist,280);
}
function saveInBrowser() {persist(true);}
editor.on('changes',(cm,updates)=>{
    if(!ready) return;
    for (const change of updates) {
        const count=change.text.length-1;
        const {from,to}=change;
        endings=endings.slice(0,from.line).concat(Array(count).fill(separator),endings.slice(to.line));
        // If a range containing the mark was cut, keep it at the edit boundary.
        for(const mark of marks) if(!mark.marker.find()) {
            mark.marker.clear();
            mark.marker=cm.setBookmark(clipped(from),{insertLeft:true});
        }
    }
    render();
    activate(cm.getCursor(),true);
    const block=beforeLine(blocks,active.line);
    const rect=block?.node.getBoundingClientRect();
    const area=out.getBoundingClientRect();
    if (rect && (rect.top<area.top || rect.bottom>area.bottom)) previewAt(active);
    scheduleSave();
});
window.addEventListener('pagehide',()=>{if(dirty) persist();});
window.addEventListener('beforeunload',event=>{
    if(dirty) persist();
    if(dirty) {event.preventDefault();event.returnValue='';}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden && dirty) persist();});
function loadDocument(data) {
    ready=false;
    clearTimeout(timer);
    dismiss();
    if (reading) toggleReadMode();
    fileName=data.fileName;
    bom=data.markdown.startsWith('\uFEFF')?'\uFEFF':'';
    endings=data.markdown.match(/\r\n?|\n/g)||[];
    separator=endings[0]||'\n';
    for(const m of marks) m.marker.clear();
    marks=[];
    editor.setValue(data.markdown.slice(bom.length));
    editor.clearHistory();
    active=clipped(data.position);
    editor.setCursor(active);
    marks=data.bookmarks.map(m=>makeMark(m.name,m));
    filter.value='';
    currentTab='chapters';
    render();
    selectTab('chapters');
    if(data.reading) toggleReadMode();
    else {
        showSource(active);
        previewAt(active);
    }
    ready=true;
}
function plain(markdown,fileName='') {
    return {fileName,markdown,bookmarks:[],position:pos(0),reading:false};
}
async function openFile(file) {
    if(!file) return;
    let data;
    try {
        const text=new TextDecoder('utf-8',{ignoreBOM:true}).decode(await file.arrayBuffer());
        const json=/\.json$/i.test(file.name);
        data=json?JSON.parse(text.replace(/^\uFEFF/,'')):plain(text,file.name);
        if(json && !valid(data)) throw Error();
        if(dirty) persist();
        if (dirty) return;
        const index=saved.findIndex(d=>d.markdown===data.markdown && d.fileName===data.fileName);
        if(index>=0) {
            const [prior]=saved.splice(index,1);
            if(!json) data=prior;
        }
    } catch {
        notify('Could not open this file. Choose Markdown or a Markdown Editor workspace.');
        return;
    }
    saved.unshift(data);
    loadDocument(data);
    persist();
}
el('openbutton').onclick=()=>el('fileInput').click();
el('fileInput').onchange=e=>{
    openFile(e.target.files[0]);
    e.target.value='';
};
document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')) e.preventDefault();});
document.addEventListener('drop',e=>{
    if(e.dataTransfer.files.length) {
        e.preventDefault();
        openFile(e.dataTransfer.files[0]);
    }
});
function save(code,ext,type) {
    const blob=new Blob([code],{type:type+';charset=utf-8'});
    const a=document.createElement('a');
    a.download=(document.title.replace(/[\\/:*?"<>|]/g,'').trim().slice(0,110)||'Document')+ext;
    a.href=URL.createObjectURL(blob);
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    el('menu').close();
}
function saveAsMarkdown() {save(markdown(),'.md','text/markdown');}
function saveAsHtml() {
    const article=out.cloneNode(true);
    article.querySelectorAll('[data-md-line]').forEach(n=>n.removeAttribute('data-md-line'));
    save('<!doctype html><meta charset="utf-8">\n'+article.innerHTML,'.html','text/html');
}
function showMenu() {el('menu').showModal();}
el('saveas-markdown').onclick=saveAsMarkdown;
el('saveas-html').onclick=saveAsHtml;
el('saveas-workspace').onclick=()=>save(JSON.stringify(workspace(),null,2),'.workspace.json','application/json');
el('close-menu').onclick=()=>el('menu').close();
el('savebutton').onclick=showMenu;
el('browsersavebutton').onclick=saveInBrowser;
el('sharebutton').onclick=()=>{updateHash();notify('Share link ready in the address bar');};
el('nightbutton').onclick=()=>{
    const dark=document.body.classList.toggle('nightmode');
    el('nightbutton').setAttribute('aria-pressed',String(dark));
};
el('spellbutton').onclick=()=>{
    const on=editor.getOption('mode')!=='spell-checker';
    editor.setOption('mode',on?'spell-checker':'gfm');
    el('spellbutton').setAttribute('aria-pressed',String(on));
};
el('utilities').addEventListener('click',e=>{
    if (e.target.closest('button') && compact.matches) el('utilities').hidePopover();
});
el('readbutton').onclick=toggleReadMode;
document.addEventListener('keydown',e=>{
    if(e.isComposing || naming.open || el('menu').open) return;
    const key=e.key.toLowerCase();
    if (e.ctrlKey||e.metaKey) {
        if (key!=='s' || drawer.open) return;
        if (e.shiftKey) showMenu();
        else saveInBrowser();
    } else if(e.altKey) {
        if(key==='o') browse(true);
        else if(key==='b') editName();
        else if(key==='r' && !drawer.open) toggleReadMode();
        else return;
    } else return;
    e.preventDefault();
},true);

function start() {
    layout();
    editor.getInputField().setAttribute('aria-label','Markdown source');
    const scroller=editor.getScrollerElement();
    scroller.tabIndex=0;
    scroller.setAttribute('aria-label','Markdown editing area');
    scroller.setAttribute('role','region');
    scroller.onfocus=()=>editor.focus();
    editor.getInputField().addEventListener('keydown',e=>{
        if (e.key==='Tab' && e.shiftKey && !editor.somethingSelected()) {
            e.preventDefault();
            e.stopPropagation();
            (panel.querySelector('[aria-current]') && nav.clientWidth?panel.querySelector('[aria-current]'):el('browse')).focus();
        }
    },true);
    let data=plain(editor.getValue());
    try {
        const local=localStorage.getItem('content');
        if (local!==null) data=plain(local);
        const list=JSON.parse(localStorage.getItem(cacheKey)||'[]');
        if (Array.isArray(list)) saved=list.filter(valid);
        if(saved.length) data=saved[0];
    } catch {}
    const params=new URLSearchParams(location.search);
    if(location.hash) {
        try {
            const raw=location.hash.slice(1).replace(/^view:/,'');
            data=plain(decodeURIComponent(escape(RawDeflate.inflate(atob(raw)))));
            data.reading=true;
            saved.unshift(data);
        } catch {}
    }
    if (!saved.length) saved.push(data);
    if (params.has('reading')) data.reading=params.get('reading')==='true';
    if (params.get('dark')==='true') el('nightbutton').click();
    loadDocument(data);
    if (!reading && !compact.matches) editor.focus();
}
start();
