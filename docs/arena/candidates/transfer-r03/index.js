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

var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
    mode: "gfm",
    lineNumbers: false,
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
    var isApplied = selection.startsWith(operator) && selection.endsWith(endoperator) && selection.length >= operator.length + endoperator.length;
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

const $ = id => document.getElementById(id);
const out = $('out'), nav = $('navigator'), compact = matchMedia('(max-width:1050px)');
const workspaceKey = 'markdown-editor.workspace';
const source = editor.getInputField();
source.setAttribute('aria-label', 'Markdown source');
source.spellcheck = true;
const scroller=editor.getScrollerElement();
scroller.tabIndex=0;
scroller.setAttribute('role','region');
scroller.setAttribute('aria-label','Scroll Markdown source');
scroller.addEventListener('keydown',e=>{if(e.target===scroller && e.key==='Enter') editor.focus();});
document.querySelectorAll('button>i').forEach(i=>i.setAttribute('aria-hidden','true'));

let chapters = [], blocks = [], marks = [], lineBreaks = [];
let reading = false, place = {line:0,ch:0}, aligned = 0, editingScroll = 0;
let loading = false, dirty = false, lastActive = null;
let manualSource = false, lastSelection, endTimer;
function element(tag, text, cls) {
    const e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
}
function icon(text) {
    const i = element('i', text);
    i.setAttribute('aria-hidden','true');
    return i;
}
function announce(text, action, callback) {
    clearTimeout(endTimer);
    const box = $('message'), button = box.querySelector('button');
    box.firstElementChild.textContent = text;
    button.hidden = !action;
    button.textContent = action || '';
    button.onclick = () => { box.hidden = true; callback(); };
    box.hidden = false;
    if(!action || action==='Undo') endTimer = setTimeout(()=>box.hidden = true, action ? 6500 : 1900);
}
function syncButtons() {
    $('browsersavebutton').classList.toggle('modified',dirty);
    $('browsersavebutton').title = dirty ? 'Unsaved changes · Save in browser (Ctrl+S)' : 'Save in browser (Ctrl+S)';
}
function chapterAt(line) {
    for(let i=chapters.length-1;i>=0;i--) if(chapters[i].line<=line) return chapters[i];
}
function blockAt(line) {
    for(let i=blocks.length-1;i>=0;i--) if(blocks[i].line<=line) return blocks[i];
}
function position() {
    if(reading) return place;
    if(manualSource) return {line:editor.lineAtHeight(editor.getScrollInfo().top+30,'local'),ch:0};
    return editor.getCursor();
}
function indicate(reveal=false) {
    const current = position(), chapter = chapterAt(current.line);
    const next = chapter && chapter.button;
    if(lastActive !== next) {
        if(lastActive) lastActive.removeAttribute('aria-current');
        if(next) next.setAttribute('aria-current','location');
        lastActive = next;
        if(reveal && next && !nav.hidden) next.scrollIntoView({block:'nearest'});
    }
    for(const m of marks) {
        if(!m.button) continue;
        if(m.line === current.line && m.ch===current.ch && !m.detached) m.button.setAttribute('aria-current','location');
        else m.button.removeAttribute('aria-current');
    }
    $('add').title='Add bookmark at line '+(current.line+1)+' (Alt+B)';
}
function blockY(block) {
    return out.scrollTop + block.node.getBoundingClientRect().top - out.getBoundingClientRect().top;
}
function alignPreview(pos) {
    if(!out.clientHeight) return;
    const block = blockAt(pos.line);
    let y=0;
    if(block) {
        const progress = (pos.line-block.line)/Math.max(1,block.end-block.line);
        y=blockY(block)+(progress<1 ? block.node.offsetHeight*progress : 0)-25;
    }
    out.scrollTop=Math.max(0,y);
    aligned = out.scrollTop;
}
function scrollReader() {
    if(!reading || Math.abs(out.scrollTop-aligned)<1) return;
    aligned=out.scrollTop;
    let target;
    for(const block of blocks) {
        if(blockY(block)>aligned+30) break;
        target=block;
    }
    let line = 0;
    if(target) {
        const fraction=Math.max(0,Math.min(.999,(aligned+25-blockY(target))/Math.max(target.node.offsetHeight,1)));
        line = target.line+Math.floor(fraction*(target.end-target.line));
    }
    if(line!==place.line) { place={line,ch:0}; indicate(true); }
}
out.addEventListener('scroll',scrollReader);
function alignEditor(pos) {
    editor.scrollTo(null,Math.max(0,editor.charCoords(pos,'local').top-26));
    editingScroll=editor.getScrollInfo().top;
}
function go(pos) {
    manualSource=false;
    if(compact.matches) toggleNav(false);
    place={line:pos.line,ch:pos.ch || 0};
    if(reading) {
        out.focus({preventScroll:true});
    } else {
        editor.focus();
        editor.setCursor(place);
        alignEditor(place);
    }
    alignPreview(place);
    indicate(true);
}
function toggleReadMode() {
    if(!reading) {
        place = position();
        lastSelection = {pos:place,scroll:editor.getScrollInfo().top};
    } else scrollReader();
    reading = !reading;
    document.body.classList.toggle('reading',reading);
    $('readbutton').setAttribute('aria-pressed',reading);
    $('readbutton').querySelector('span').textContent = reading ? 'Edit' : 'Read';
    $('readbutton').querySelector('i').textContent = reading ? 'edit' : 'chrome_reader_mode';
    $('readbutton').title=(reading ? 'Return to editing' : 'Reading mode')+' (Alt+R)';
    if(compact.matches) toggleNav(false);
    if(reading) {
        out.focus({preventScroll:true});
        alignPreview(place);
    } else {
        editor.refresh();
        const prior = lastSelection;
        if(prior && place===prior.pos && !manualSource) {
            editor.focus();
            editor.scrollTo(null,prior.scroll);
            editingScroll=editor.getScrollInfo().top;
            alignPreview(place);
        } else go(place);
    }
    indicate(true);
}
function toggleNav(show, focus=false) {
    if($('message').querySelector('button').hidden) $('message').hidden=true;
    const anchor = position();
    nav.hidden=!show;
    $('navToggle').setAttribute('aria-expanded',show);
    const overlay=show && compact.matches;
    $('shade').hidden=!overlay;
    $('in').inert=out.inert=overlay;
    if(!compact.matches) {
        if(!reading) editor.refresh();
        alignPreview(anchor);
    }
    if(focus && show) (lastActive || $('add')).focus();
    if(focus && !show) $('navToggle').focus();
}
compact.addEventListener('change',()=>toggleNav(!compact.matches));
window.addEventListener('resize',()=>{
    const anchor=position();
    if(!reading) editor.refresh();
    alignPreview(anchor);
});

// Use the exact block maps emitted by the renderer, including Setext headings,
// blockquotes, list items and fenced examples. These attributes stay in the app.
for(const type of ['fence','code_block']) {
    const original=md.renderer.rules[type];
    md.renderer.rules[type]=function(tokens,i,...rest) {
        return original(tokens,i,...rest).replace('<pre>', '<pre data-md-line="'+tokens[i].map[0]+'">');
    };
}
function setOutput(value) {
    const env={}, tokens=md.parse(value,env), maps=new Map();
    for(const token of tokens) {
        if(!token.map || token.hidden) continue;
        const [line,end]=token.map;
        if(token.nesting===1 || token.type==='hr') token.attrPush(['data-md-line',String(line)]);
        else if(token.type!=='fence' && token.type!=='code_block') continue;
        maps.set(line,{line,end,type:token.type});
    }
    out.innerHTML=md.renderer.render(tokens,md.options,env);
    emojify.run(out);
    for(const pre of out.querySelectorAll('pre')) pre.tabIndex=0;
    for(const item of out.querySelectorAll('li')) {
        const target=item.firstElementChild?.tagName==='P'? item.firstElementChild:item;
        const text=target.firstChild;
        if(!text || text.nodeType!==3 || !/^\[[ xX]\]\s/.test(text.data)) continue;
        const checkbox=element('input');
        checkbox.type='checkbox'; checkbox.checked=text.data[1]!==' '; checkbox.disabled=true;
        checkbox.setAttribute('aria-label',text.data.slice(4));
        text.deleteData(0,3);
        item.style.listStyle='none'; checkbox.style.marginLeft='-1.4em';
        target.prepend(checkbox);
    }
    const nodes=new Map();
    for(const node of out.querySelectorAll('[data-md-line]')) nodes.set(+node.dataset.mdLine,node);
    blocks=[];chapters=[];
    const counts=new Map(), ancestry=[];
    for(const token of tokens) {
        if(!token.map) continue;
        const line=token.map[0], node=nodes.get(line), block=maps.get(line);
        if(!node || !block) continue;
        blocks.push({...block,node});
        maps.delete(line);
        if(block.type!=='heading_open') continue;
        const level=+node.tagName[1];
        const title=node.textContent.trim() || node.querySelector('img')?.alt || 'Untitled';
        while(ancestry.length && ancestry.at(-1)>=level) ancestry.pop();
        chapters.push({line,level,title,depth:ancestry.length});
        ancestry.push(level);
        counts.set(title,(counts.get(title)||0)+1);
    }
    blocks.sort((a,b)=>a.line-b.line);
    chapters.sort((a,b)=>a.line-b.line);
    const list=document.createDocumentFragment();
    for(let i=0;i<chapters.length;i++) {
        const c=chapters[i];
        let hint='';
        if(counts.get(c.title)>1) {
            for(let j=c.line+1;j<(chapters[i+1]?.line ?? editor.lineCount());j++) {
                const s=editor.getLine(j).trim();
                if(s && !/^[-=]+$/.test(s)) { hint=s.length>85?s.slice(0,84)+'…':s; break; }
            }
        }
        c.button=jumpButton(c.title,c,hint);
        c.button.dataset.level=c.level;
        c.button.style.setProperty('--depth',Math.min(4,c.depth));
        list.append(c.button);
    }
    if(!chapters.length) list.append(element('p','Start a line with # and a space to add a chapter.'));
    $('chapters').replaceChildren(list);
    $('count').textContent=chapters.length;
    const title=out.querySelector('h1')?.textContent || 'Markdown Editor';
    if(document.title!==title) document.title=title;
}
function jumpButton(name, pos, hint) {
    const b=element('button',undefined,'jump');
    const caption=element('span',name);
    if(hint) caption.append(element('small',hint));
    const line=element('em','L'+(pos.line+1));
    line.setAttribute('aria-label','Line '+(pos.line+1));
    b.append(caption,line);
    b.onclick=()=>go(pos);
    b.title=name+' · Line '+(pos.line+1);
    return b;
}
function track(mark) {
    mark.marker=editor.setBookmark({line:mark.line,ch:mark.ch},{insertLeft:true});
    return mark;
}
function update() {
    setOutput(editor.getValue());
    for(const m of marks) {
        const pos=m.marker.find();
        if(pos) Object.assign(m,{line:pos.line,ch:pos.ch,detached:false});
        else {
            const line=Math.min(m.line,editor.lastLine());
            Object.assign(m,{line,ch:Math.min(m.ch,editor.getLine(line).length),detached:true});
        }
    }
    showMarks();
    indicate();
}
editor.on('change',(cm,change)=>{
    if(loading) return;
    const eol=lineBreaks[change.from.line] || lineBreaks[0] || '\n';
    lineBreaks.splice(change.from.line,change.to.line-change.from.line,...Array(change.text.length-1).fill(eol));
    dirty=true;manualSource=false;syncButtons();
    update();
    alignPreview(editor.getCursor());
});
editor.on('cursorActivity',()=>{
    if(loading||reading) return;
    manualSource=false;
    indicate(true);
    const block=blockAt(editor.getCursor().line);
    if(block && (blockY(block)-out.scrollTop<0 || blockY(block)-out.scrollTop>out.clientHeight-45)) alignPreview(editor.getCursor());
});
editor.on('scroll',()=>{
    if(loading || reading) return;
    const top=editor.getScrollInfo().top;
    if(Math.abs(top-editingScroll)<1) return;
    editingScroll=top;
    const y=editor.charCoords(editor.getCursor(),'local').top-top;
    manualSource=y<0 || y>editor.getScrollInfo().clientHeight-12;
    indicate(true);
    if(manualSource) alignPreview(position());
});

function showMarks() {
    const list=document.createDocumentFragment();
    for(const m of marks) {
        const row=element('div',undefined,'mark');
        m.button=jumpButton(m.name,m);
        m.button.prepend(icon('bookmark'));
        if(m.detached) {
            m.button.querySelector('em').textContent='Reattach here';
            m.button.title='The bookmarked text was removed. Attach to the current position.';
            m.button.onclick=()=>{
                Object.assign(m,position(),{detached:false});
                track(m); bookmarkChanged(m);
            };
        }
        row.append(m.button);
        for(const [name,symbol,action] of [
            ['Rename','edit',()=>nameBookmark(m)],['Remove','delete',()=>removeMark(m)]
        ]) {
            const button=element('button');
            button.title=name+' bookmark “'+m.name+'”';
            button.setAttribute('aria-label',button.title);
            button.append(icon(symbol));button.onclick=action;
            row.append(button);
        }
        list.append(row);
    }
    $('marks').replaceChildren(list);
}
let targetMark, addAt;
function nameBookmark(mark) {
    targetMark=mark;
    addAt=mark || position();
    const chapter=chapterAt(addAt.line);
    $('actionTitle').textContent=mark?'Rename bookmark':'Add bookmark';
    $('location').textContent='Line '+(addAt.line+1)+(chapter?' · '+chapter.title:'');
    $('name').value=mark?.name || chapter?.title || 'Line '+(addAt.line+1);
    $('name').setCustomValidity('');
    $('naming').showModal();
    $('name').select();
}
function bookmarkChanged(mark) {
    showMarks();indicate();
    dirty=true;syncButtons();
    if(mark && !nav.hidden) mark.button.focus();
    if(saveInBrowser(false)) announce('Bookmarks saved in this browser');
}
$('markForm').onsubmit=e=>{
    e.preventDefault();
    if(e.isComposing) return;
    const name=$('name').value.trim();
    if(!name) {
        $('name').setCustomValidity('Enter a bookmark name.');
        $('name').reportValidity();return;
    }
    $('naming').close();
    if(targetMark) targetMark.name=name;
    else {
        targetMark=track({name,line:addAt.line,ch:addAt.ch});
        marks.push(targetMark);
    }
    bookmarkChanged(targetMark);
};
$('name').oninput=()=>$('name').setCustomValidity('');
$('cancel').onclick=()=>$('naming').close();
function removeMark(mark) {
    const index=marks.indexOf(mark);
    marks.splice(index,1);
    mark.marker.clear();
    bookmarkChanged();
    (marks[index]?.button || marks.at(-1)?.button || $('add')).focus();
    if(!dirty) {
        announce('Removed “'+mark.name+'”','Undo',()=>{
            marks.splice(index,0,track(mark));
            bookmarkChanged(mark);
        });
    }
}
function fullText() {
    let i=0;
    return editor.getValue().replace(/\n/g,()=>lineBreaks[i++] || '\n');
}
function snapshot() {
    return { format:'markdown-editor',version:1,markdown:fullText(),
        bookmarks:marks.map(({name,line,ch,detached})=>({name,line,ch,detached:!!detached})),
        cursor:position()
    };
}
function saveInBrowser(notify=true) {
    const state=snapshot();
    try {
        localStorage.setItem(workspaceKey, JSON.stringify(state));
        localStorage.setItem('content',state.markdown);
        dirty=false;syncButtons();
        if(notify) announce('Document and bookmarks saved');
        return true;
    } catch(e) {
        dirty=true;syncButtons();
        announce('Browser save failed. Download a workspace to keep your changes.','Download',showMenu);
        return false;
    }
}
function validWorkspace(state) {
    if(state?.format!=='markdown-editor' || state.version!==1 || typeof state.markdown!=='string' || !Array.isArray(state.bookmarks)) return false;
    const lines=state.markdown.split(/\r\n?|\n/);
    const valid=p=>Number.isInteger(p?.line) && p.line>=0 && p.line<lines.length && Number.isInteger(p.ch) && p.ch>=0 && p.ch<=lines[p.line].length;
    return (!state.cursor || valid(state.cursor)) && state.bookmarks.every(m=>typeof m?.name==='string' && m.name.trim() && valid(m));
}
function savedDocument(markdown) {
    try {
        const saved=JSON.parse(localStorage.getItem(workspaceKey));
        if(saved?.markdown===markdown && validWorkspace(saved)) return saved;
    } catch(e) {}
    return {markdown,bookmarks:[]};
}
function loadDocument(state,unsaved=false) {
    loading=true;
    $('message').hidden=true;
    marks.forEach(m=>m.marker.clear());
    marks=[];
    lineBreaks=state.markdown.match(/\r\n?|\n/g) || [];
    editor.setValue(state.markdown);
    editor.clearHistory();
    marks=state.bookmarks.map(({name,line,ch,detached})=>{
        const m=track({name,line,ch,detached});
        if(detached) m.marker.clear();
        return m;
    });
    update();
    dirty=unsaved;syncButtons();
    lastSelection=null;
    loading=false;
    go(state.cursor || {line:0,ch:0});
}
async function openFile(file) {
    if(!file) return;
    const json=/\.json$/i.test(file.name);
    try {
        const text=new TextDecoder('utf-8',{ignoreBOM:true}).decode(await file.arrayBuffer());
        const state=json?JSON.parse(text):savedDocument(text);
        if(json && !validWorkspace(state)) throw Error('Invalid workspace');
        if(dirty && !confirm('Open '+file.name+' and discard unsaved changes?')) return;
        loadDocument(state);
        if(json) announce('Workspace opened · '+marks.length+' bookmarks');
    } catch(e) {
        announce(json?'Invalid workspace. Open a Markdown Editor workspace file.':'Could not open this document.','Open file',()=>$('fileInput').click());
    }
}
$('fileInput').onchange=e=>{
    const file=e.target.files[0];
    e.target.value='';
    openFile(file);
};
for(const type of ['dragover','drop']) {
    document.addEventListener(type,e=>{
        if(!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();e.stopPropagation();
        if(type==='drop') openFile(e.dataTransfer.files[0]);
    },true);
}
function save(data,ext,mime) {
    const link=element('a');
    link.download=(document.title.replace(/[\\/:*?"<>|]/g,'').trim()||'Document')+ext;
    link.href=URL.createObjectURL(new Blob([data],{type:mime+';charset=utf-8'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),5000);
    hideMenu();
}
function saveAsMarkdown() { save(fullText(),'.md','text/markdown'); }
function saveAsHtml() {
    const html=out.cloneNode(true);
    html.querySelectorAll('pre[tabindex]').forEach(node=>node.removeAttribute('tabindex'));
    html.querySelectorAll('[data-md-line]').forEach(node=>node.removeAttribute('data-md-line'));
    save('<!doctype html><meta charset="utf-8"><article>'+html.innerHTML+'</article>','.html','text/html');
}
function showMenu() { $('menu').showModal(); }
function hideMenu() { $('menu').close(); }
$('workspace').onclick=()=>save(JSON.stringify(snapshot(),null,2),'.workspace.json','application/json');
$('saveas-html').onclick=saveAsHtml;
$('saveas-markdown').onclick=saveAsMarkdown;
$('savebutton').onclick=showMenu;
$('close-menu').onclick=hideMenu;
$('openbutton').onclick=()=>$('fileInput').click();
$('browsersavebutton').onclick=()=>saveInBrowser();
$('more').onclick=()=>$('options').showModal();
$('nightbutton').onclick=()=>{
    const dark=document.body.classList.toggle('nightmode');
    $('nightbutton').setAttribute('aria-pressed',dark);
    $('options').close();
};
$('spellbutton').onclick=()=>{
    source.spellcheck=!source.spellcheck;
    $('spellbutton').setAttribute('aria-pressed',source.spellcheck);
    $('options').close();
};
$('sharebutton').onclick=()=>{updateHash(); $('options').close(); announce('Share the address bar link for this Markdown');};
$('readbutton').onclick=toggleReadMode;
$('navToggle').onclick=()=>toggleNav(nav.hidden,true);
$('shade').onclick=()=>toggleNav(false,true);
$('quickAdd').onclick=$('add').onclick=()=>nameBookmark();
nav.addEventListener('keydown',e=>{
    const targets=Array.from(nav.querySelectorAll('button.jump'));
    const index=targets.indexOf(e.target);
    if(index<0) return;
    const at={ArrowDown:Math.min(index+1,targets.length-1),ArrowUp:Math.max(0,index-1),Home:0,End:targets.length-1}[e.key];
    if(at!==undefined) {e.preventDefault(); targets[at]?.focus();}
});
document.addEventListener('keydown',e=>{
    if(e.isComposing || document.querySelector('dialog[open]')) return;
    const key=e.key.toLowerCase();
    if((e.ctrlKey || e.metaKey) && key==='s') {
        e.preventDefault();e.shiftKey?showMenu():saveInBrowser();
    } else if(e.altKey && !e.ctrlKey && !e.metaKey && ['b','o','r'].includes(key)) {
        e.preventDefault();e.stopPropagation();
        if(key==='b') nameBookmark();
        if(key==='r') toggleReadMode();
        if(key==='o') toggleNav(true,true);
    } else if(e.key==='Escape' && (!nav.hidden && (compact.matches || nav.contains(e.target)))) {
        if(compact.matches) toggleNav(false);
        reading ? out.focus({preventScroll:true}) : editor.focus();
    } else if(e.key==='Tab' && e.target===source && e.shiftKey && !editor.somethingSelected()) {
        e.preventDefault();e.stopPropagation();$('navToggle').focus();
    }
},true);
window.addEventListener('beforeunload',e=>{
    if(dirty) { e.preventDefault();e.returnValue=''; }
});
function start() {
    toggleNav(!compact.matches);
    let saved=null,readingLink=false;
    try {saved=localStorage.getItem('content');} catch(e) {}
    if(location.hash) {
        try {
            const h=location.hash.slice(1).replace(/^view:/,'');
            const linked=decodeURIComponent(escape(RawDeflate.inflate(atob(h))));
            if(linked) {saved=linked;readingLink=true;}
        } catch(e) {}
    }
    loadDocument(savedDocument(saved ?? editor.getValue()));
    const params=new URLSearchParams(location.search);
    if((readingLink && params.get('reading')!=='false') || params.get('reading')==='true') toggleReadMode();
    if(params.get('dark')==='true') $('nightbutton').click();
}
start();
