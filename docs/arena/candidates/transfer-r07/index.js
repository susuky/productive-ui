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

CodeMirrorSpellChecker({
    codeMirrorInstance: CodeMirror,
});

var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
    mode: "gfm",
    backdrop: "gfm",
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
const icons = {
    panel:'M4 3.5h16a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 19V5A1.5 1.5 0 0 1 4 3.5M9 4v16M5.5 8h.5m-.5 4h.5',
    folder:'M3 19V6q0-1 1-1h6l2 2h7q1 0 1 1v3M3 19l3-8h16l-3 8H3Z',
    save:'M4 3h13l4 4v13H3V4q0-1 1-1ZM8 3v6h8V3M7 20v-7h10v7',
    download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
    add:'M18 13v8l-6-4-7 4V4q0-1 1-1h7M18 3v7m-3.5-3.5h7',
    mark:'M5 4q0-1 1-1h12q1 0 1 1v17l-7-4-7 4V4Z',
    plus:'M5 12h14M12 5v14',close:'m6 6 12 12M6 18 18 6',
    book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
    edit:'M4 16 16 4q1.5-1.5 3 0l1 1q1.5 1.5 0 3L8 20l-5 1ZM14 6l4 4',
    moon:'M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z',
    more:'M5 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2M12 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2M19 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
    code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
    eye:'M1 12Q12-4 23 12 12 28 1 12ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
    globe:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3q-8 9 0 18 8-9 0-18',
    spell:'M3 14 8 3l5 11M5 10h6m-1 7 4 4 8-10',
    link:'m9 15 6-6m-5-1 4-4a4.3 4.3 0 0 1 6 6l-4 4m-2 2-4 4a4.3 4.3 0 1 1-6-6l4-4',
    keyboard:'M2 5h20v14H2zM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15h8'
};
function icon(node, name) {
    node.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>');
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
document.querySelectorAll('[data-close]').forEach(el=>el.onclick=()=>el.closest('dialog').close());
const out=$('out'), nav=$('navigator'), filter=$('filter'), compact=matchMedia('(max-width:1040px)');
let bookmarks=[], chapters=[], blocks=[], reading=false, readPos, readScroll, pending, editing;
let raw='', normalized='', eol='\n', dirty=false, saveTimer, flashTimer;
const position = () => reading ? readPos : editor.getCursor();
const plain = ({line,ch}) => ({line,ch});
const metadataKey='markdown-editor.navigation.v1';

function notify(message) {
    $('flash').textContent=message;
    clearTimeout(flashTimer);
    flashTimer=setTimeout(()=>$('flash').textContent='',2400);
}

// Extend the existing renderer with source coordinates. Markdown-it handles
// nested blocks, both heading syntaxes, code spans, fences and inline markup.
const codeBlock=md.renderer.rules.code_block;
md.renderer.rules.code_block=(tokens,i,...rest)=>codeBlock(tokens,i,...rest)
    .replace('<pre>', '<pre data-source="'+tokens[i].map[0]+'">');

function setOutput(value) {
    const env={};
    const tokens=md.parse(value,env);
    const headings=[];
    for (const token of tokens) {
        if (!token.map) continue;
        if (token.nesting===1 || token.type==='fence' || token.type==='hr')
            token.attrPush(['data-source',String(token.map[0])]);
        if(token.type==='heading_open') headings.push(token);
    }
    const previous=out.scrollTop;
    out.innerHTML=md.renderer.render(tokens,md.options,env);
    emojify.run(out);
    out.innerHTML=render_tasklist(out.innerHTML);
    for (const box of out.querySelectorAll('li > input[type=checkbox][disabled]'))
        box.setAttribute('aria-label',box.parentNode.textContent.trim()||'Task');
    blocks=Array.from(out.querySelectorAll('[data-source]'),el=>({
        line:Number(el.dataset.source), el:el.parentElement.tagName==='PRE'?el.parentElement:el
    }));
    const titles=blocks.filter(b=>/^H[1-6]$/.test(b.el.tagName));
    const parents=[];
    chapters=headings.map((token,i)=>{
        const level=Number(token.tag[1]), line=token.map[0];
        while (parents.length && parents.at(-1).level>=level) parents.pop();
        const heading=titles[i]?.el;
        const title=heading?.textContent.trim().replace(/\s+/g,' ') || heading?.querySelector('img')?.alt || 'Untitled';
        const chapter={line,level,title,depth:parents.length, path:[...parents.map(p=>p.title),title].join(' › ')};
        parents.push(chapter);
        return chapter;
    });
    out.scrollTop=previous;
    const title=chapters.find(c=>c.level===1)?.title || 'Markdown Editor';
    if(document.title!==title) document.title=title;
    const count=out.textContent.match(/\S+/g)?.length||0;
    $('words').textContent=count.toLocaleString()+' word'+(count===1?'':'s');
}
function item(tag, label, className) {
    const el=document.createElement(tag);
    if(label) el.textContent=label;
    if(className) el.className=className;
    return el;
}
function chapterAt(line) {
    return chapters.findLast(c=>c.line<=line);
}
function jumpButton(label, target, path) {
    const el=item('button','','jump');
    el.dataset.line=target.line;
    el.title=(path||label)+' · Line '+(target.line+1);
    el.append(item('span',label),item('span','L'+(target.line+1),'line'));
    el.onclick=()=>jump(target);
    return el;
}
function listSections() {
    const term=filter.value.trim().toLocaleLowerCase();
    const match=s=>s.toLocaleLowerCase().includes(term);
    const list=$('chapters'), marks=$('bookmarks');
    list.replaceChildren();
    marks.replaceChildren();
    for(const m of bookmarks){
        if(!match(m.name))continue;
        const row=item('div','','row'), jump=jumpButton(m.name,m);
        icon(jump,'mark');
        const change=item('button');
        change.title='Rename or remove '+m.name;
        change.setAttribute('aria-label',change.title);
        icon(change,'edit');
        change.onclick=()=>markDialog(m);
        row.append(jump,change);
        marks.append(row);
        m.button=jump;
        m.change=change;
    }
    if(!marks.children.length){
        if(term) marks.append(item('p','No matching bookmarks'));
        else {
            const add=item('button','Add bookmark','jump empty');
            icon(add,'add');
            add.onclick=()=>markDialog();
            marks.append(add);
        }
    }
    $('addHere').hidden=!bookmarks.length&&!term;
    for(const c of chapters) {
        c.button=null;
        if(!match(c.title)) continue;
        const el=jumpButton(c.title,{line:c.line,ch:0},c.path);
        if(term&&c.depth){
            const context=item('small',c.path.slice(0,-c.title.length-3));
            el.firstChild.append(context);
        }
        el.style.setProperty('--depth',term?0:c.depth);
        el.dataset.level=c.level;
        list.append(el);
        c.button=el;
    }
    $('count').textContent=list.children.length;
    if(!list.children.length) list.append(item('p',term?'No matching chapters':'Use # for a heading or ## for a subsection.'));
    highlight();
}
function highlight() {
    const pos=position();
    $('position').textContent='Ln '+(pos.line+1)+', Col '+(pos.ch+1);
    const current=chapterAt(pos.line)?.button;
    nav.querySelectorAll('[aria-current]').forEach(el=>el.removeAttribute('aria-current'));
    current?.setAttribute('aria-current','location');
    for(const m of bookmarks) if(m.line===pos.line&&m.ch===pos.ch) m.button?.setAttribute('aria-current','location');
}

function showNav(show, focus=false) {
    nav.hidden=!show;
    $('outlineToggle').setAttribute('aria-expanded',show);
    const overlay=compact.matches&&show;
    $('shade').hidden=!overlay;
    $('work').inert=overlay;
    if(show&&focus) {
        filter.focus(); filter.select();
        nav.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
    }
    if(!compact.matches&&!reading)editor.refresh();
}
function focusWork(){
    if(reading)out.focus({preventScroll:true});
    else editor.focus();
}
function dismiss() {
    showNav(false);
    $('outlineToggle').focus();
}
$('outlineToggle').onclick=()=>showNav(nav.hidden,nav.hidden);
$('shade').onclick=$('closeNav').onclick=dismiss;
filter.oninput=listSections;
nav.onkeydown=e=>{
    if(e.isComposing)return;
    const choices=Array.from(nav.querySelectorAll('.jump:not(.empty)'));
    if(e.key==='Escape'){
        e.preventDefault();
        if(filter.value){filter.value=''; listSections();filter.focus();}
        else {if(compact.matches)showNav(false);focusWork();}
    }else if(e.key==='Enter'&&e.target===filter){
        e.preventDefault();choices[0]?.click();
    }else if(['ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault();
        const index=choices.indexOf(e.target), next=index+(e.key==='ArrowDown'?1:-1);
        (choices[next]||filter).focus();
    }
};
function atLine(line) {
    return blocks.findLast(b=>b.line<=line)||blocks[0];
}
function blockY(b) {
    return b.el.getBoundingClientRect().top-out.getBoundingClientRect().top+out.scrollTop;
}
function preview(pos,force) {
    if(!out.clientHeight)return;
    const b=atLine(pos.line);
    let y=b?blockY(b):0;
    if(b&&b.el.tagName==='PRE')y+=Math.max(0,pos.line-b.line-1)*(parseFloat(getComputedStyle(b.el).lineHeight)||20);
    if(force||y<out.scrollTop||y>out.scrollTop+out.clientHeight-52)
        out.scrollTop=pos.line===0?0:y-22;
    if(reading)readScroll=out.scrollTop;
}
function syncRead() {
    if(!reading||Math.abs(out.scrollTop-readScroll)<1)return;
    let selected=blocks[0];
    for(const b of blocks){
        if(blockY(b)>out.scrollTop+40)break;
        selected=b;
    }
    if(selected){
        let line=selected.line;
        if(selected.el.tagName==='PRE')line+=Math.max(0,Math.floor((out.scrollTop-blockY(selected)+22)/(parseFloat(getComputedStyle(selected.el).lineHeight)||20)));
        readPos=editor.clipPos({line,ch:0});
    }
    readScroll=out.scrollTop;
    highlight();
    if(!nav.hidden&&!nav.contains(document.activeElement))
        chapterAt(readPos.line)?.button?.scrollIntoView({block:'nearest'});

}
out.addEventListener('scroll',syncRead);
function goEditor(pos) {
    editor.setCursor(pos);
    editor.focus();
    editor.scrollTo(null,editor.cursorCoords(pos,'local').top-25);
}
function jump(target) {
    if(compact.matches) showNav(false);
    $('flash').textContent='';
    const pos=plain(target);
    if(reading){readPos=pos; focusWork();}
    else goEditor(pos);
    preview(pos,true);
    highlight();
}
function toggleReadMode(){
    if(compact.matches)showNav(false);
    $('flash').textContent='';
    if(reading)syncRead();
    else {
        readPos=plain(editor.getCursor());
        // A manual editor scroll can leave the caret far outside the view.
        const frame=editor.getWrapperElement().getBoundingClientRect();
        const cursor=editor.cursorCoords(readPos,'window');
        if(cursor.bottom<frame.top||cursor.top>frame.bottom){
            readPos=plain(editor.coordsChar({left:frame.left+20,top:frame.top+24},'window'));
        }
    }
    reading=!reading;
    document.body.classList.toggle('reading',reading);
    const btn=$('readbutton');
    btn.setAttribute('aria-pressed',reading);
    btn.setAttribute('aria-label',reading?'Edit document':'Read document in reading mode');
    btn.title=(reading?'Edit document':'Read document in reading mode')+' (Alt+R)';
    btn.querySelector('span').textContent=reading?'Edit':'Read';
    btn.querySelector('path').setAttribute('d',icons[reading?'edit':'book']);
    if(reading){
        preview(readPos,true);
        focusWork();
    } else {
        editor.refresh();
        const cursor=editor.getCursor();
        if(cursor.line===readPos.line&&cursor.ch===readPos.ch) {
            editor.focus();
            editor.scrollIntoView(cursor,22);
        }else goEditor(readPos);
        preview(readPos,true);
    }
    highlight();
}
compact.onchange=()=>showNav(!compact.matches);
window.addEventListener('resize',()=>{if(reading)preview(readPos,true);else editor.refresh()});
$('readbutton').onclick=toggleReadMode;


function anchor(m) {
    m.marker=editor.setBookmark(plain(m),{insertLeft:true});
    return m;
}
function markDialog(mark) {
    if(reading)syncRead();
    editing=mark;
    pending=plain(mark||position());
    const chapter=chapterAt(pending.line);
    $('markTitle').textContent=mark?'Edit bookmark':'Add bookmark';
    $('markLocation').textContent='Line '+(pending.line+1)+' · '+(chapter?.title||editor.getLine(pending.line).trim().slice(0,70)||'Start of document');
    $('markName').value=mark?.name||chapter?.title||'';
    $('markName').setCustomValidity('');
    $('commitMark').textContent=mark?'Save':'Add';
    $('removeMark').hidden=!mark;
    $('markDialog').showModal();
    $('markName').select();
}
$('markName').oninput=()=>$('markName').setCustomValidity('');
$('addHere').onclick=$('addbutton').onclick=()=>markDialog();
$('markForm').onsubmit=e=>{
    e.preventDefault();
    const name=$('markName').value.trim();
    if(!name){
        $('markName').setCustomValidity('Enter a bookmark name.');
        $('markName').reportValidity();
        return;
    }
    const m=editing||anchor({...pending});
    m.name=name;
    if(!editing)bookmarks.push(m);
    $('markDialog').close();
    filter.value='';
    listSections();
    if(!nav.hidden){
        m.button.focus();
        m.button.scrollIntoView({block:'nearest'});
    }else focusWork();
    if(persist())notify(editing?'Bookmark renamed':'Bookmarked · '+name);
};
$('removeMark').onclick=()=>{
    $('removeName').textContent=editing.name+' · Line '+(editing.line+1);
    $('removeDialog').showModal();
};
$('confirmRemove').onclick=()=>{
    const index=bookmarks.indexOf(editing);
    editing.marker.clear();
    bookmarks.splice(index,1);
    $('removeDialog').close();
    $('markDialog').close();
    listSections();
    (bookmarks[index]?.button||bookmarks[index-1]?.button||filter).focus();
    if(persist())notify('Bookmark removed');
};

function markdownText() {
    const value=editor.getValue();
    return value===normalized?raw:value.replace(/\n/g,eol);
}
function navigation() {
    return {bookmarks:bookmarks.map(({name,line,ch})=>({name,line,ch})),position:plain(position())};
}
function problem(title,detail,retry) {
    $('errorTitle').textContent=title;
    $('detail').textContent=detail;
    $('retry').hidden=$('rescue').hidden=!retry;
    $('problem').showModal();
}
function persist(){
    clearTimeout(saveTimer);
    try{
        localStorage.setItem('content',markdownText());
        localStorage.setItem(metadataKey,JSON.stringify(navigation()));
        dirty=false;
        return true;
    }catch{
        dirty=true;
        problem('Could not save in this browser','Your work is still open. Free up local storage and retry, or download a workspace.',true);
        return false;
    }
}
function saveInBrowser() {
    if(persist())notify('Saved in browser');
}
$('browsersavebutton').onclick=saveInBrowser;
$('retry').onclick=()=>{$('problem').close();saveInBrowser()};
$('rescue').onclick=()=>{$('problem').close();saveWorkspace()};

function changed(cm,change) {
    for(const mark of bookmarks){
        const pos=mark.marker.find();
        if(pos)Object.assign(mark,plain(pos));
        else {
            mark.marker.clear();
            Object.assign(mark,plain(cm.clipPos(change.from)));
            anchor(mark);
        }
    }
    dirty=true;
    setOutput(cm.getValue());
    listSections();
    preview(position(),false);
    clearTimeout(saveTimer);
    saveTimer=setTimeout(persist,500);
}
function loadDocument(markdown, state={}) {
    clearTimeout(saveTimer);
    if(reading)toggleReadMode();
    editor.off('change',changed);
    bookmarks.forEach(m=>m.marker.clear());
    bookmarks=[];
    raw=markdown;
    eol=markdown.match(/\r\n|\n|\r/)?.[0]||'\n';
    editor.setValue(markdown);
    normalized=editor.getValue();
    editor.clearHistory();
    filter.value='';
    setOutput(normalized);
    bookmarks=(state.bookmarks||[]).map(m=>anchor({name:m.name,...plain(editor.clipPos(m))}));
    listSections();
    editor.on('change',changed);
    jump(editor.clipPos(state.position||{line:0,ch:0}));
    dirty=false;
}
editor.on('cursorActivity',()=>{
    if(reading)return;
    highlight();
    preview(position(),false);
});
function validPosition(pos){
    return pos && Number.isInteger(pos.line)&&pos.line>=0&&Number.isInteger(pos.ch)&&pos.ch>=0;
}
function validState(data) {
    return data && Array.isArray(data.bookmarks) &&
        data.bookmarks.every(m=>validPosition(m)&&typeof m.name==='string'&&m.name.trim()) &&
        (data.position===undefined || validPosition(data.position));
}
async function openFile(file) {
    if(!file)return;
    try{
        const source=new TextDecoder('utf-8',{ignoreBOM:true}).decode(await file.arrayBuffer());
        let data={markdown:source};
        if(/\.(json|workspace)$/i.test(file.name)){
            data=JSON.parse(source);
            if(data?.format!=='markdown-editor'||data.version!==1||typeof data.markdown!=='string'||!validState(data))
                throw Error('Invalid workspace');
        }
        loadDocument(data.markdown,data);
        if(location.hash)history.replaceState(null,'',location.pathname+location.search);
        if(persist())notify('Opened · '+file.name);
    }catch{
        problem('Could not open file','Choose a Markdown document or a workspace JSON downloaded from Markdown Editor.',false);
    }
}
$('fileInput').onchange=e=>{openFile(e.target.files[0]);e.target.value=''};
$('openbutton').onclick=()=>$('fileInput').click();
document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});
document.addEventListener('drop',e=>{
    if(!e.dataTransfer.files.length)return;
    e.preventDefault();e.stopPropagation();
    openFile(e.dataTransfer.files[0]);
},true);
function download(data,extension,type) {
    const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download=(document.title.replace(/[\\/:*?"<>|]/g,'').trim()||'Document')+extension;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    $('menu').close();
}
function saveAsMarkdown(){download(markdownText(),'.md','text/markdown')}
function saveAsHtml(){
    const copy=out.cloneNode(true);
    copy.querySelectorAll('[data-source]').forEach(n=>n.removeAttribute('data-source'));
    download('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+copy.innerHTML,'.html','text/html');
}
function saveWorkspace(){
    download(JSON.stringify({format:'markdown-editor',version:1,markdown:markdownText(),...navigation()},null,2),'.workspace.json','application/json');
}
function showMenu(){$('menu').showModal()}
$('savebutton').onclick=showMenu;
$('saveas-markdown').onclick=saveAsMarkdown;
$('saveas-html').onclick=saveAsHtml;
$('saveas-workspace').onclick=saveWorkspace;
$('morebutton').onclick=()=>$('more').showModal();
$('phoneOpen').onclick=()=>{$('more').close();$('openbutton').click()};
$('phoneDownload').onclick=()=>{$('more').close();showMenu()};
$('shortcutsbutton').onclick=()=>{$('more').close();$('keys').showModal()};
function toggleNightMode(){
    const on=document.body.classList.toggle('nightmode');
    for(const id of ['nightbutton','phoneNight']) $(id).setAttribute('aria-pressed',on);
}
$('nightbutton').onclick=$('phoneNight').onclick=toggleNightMode;
$('spellbutton').onclick=()=>{
    const on=$('spellbutton').getAttribute('aria-pressed')!=='true';
    $('spellbutton').setAttribute('aria-pressed',on);
    editor.setOption('mode',on?'spell-checker':'gfm');
};
$('sharebutton').onclick=()=>{
    $('more').close();
    updateHash();
    notify('Share link created in the address bar');
};
document.addEventListener('keydown',e=>{
    if(e.isComposing||document.querySelector('dialog[open]'))return;
    const key=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&key==='s'){
        e.preventDefault();e.shiftKey?showMenu():saveInBrowser();
    }else if(e.altKey&&!e.ctrlKey&&!e.metaKey&&['b','o','r'].includes(key)){
        e.preventDefault();
        if(key==='o')showNav(true,true);
        if(key==='b')markDialog();
        if(key==='r')toggleReadMode();
    }else if(key==='escape'&&compact.matches&&!nav.hidden&&!nav.contains(e.target)){
        dismiss();
    }
},true);
function start(){
    let source=editor.getValue(), state={}, shared=false;
    try{
        const saved=localStorage.getItem('content');
        if(saved!==null){
            source=saved;
            const data=JSON.parse(localStorage.getItem(metadataKey));
            if(validState(data))state=data;
        }
    }catch{}
    if(location.hash){
        try {
            source=decodeURIComponent(escape(RawDeflate.inflate(atob(location.hash.slice(1).replace(/^view:/,'')))));
            shared=true;
            state={};
        }catch{}
    }
    editor.getInputField().setAttribute('aria-label','Markdown source');
    showNav(!compact.matches);
    loadDocument(source,state);
    const params=new URLSearchParams(location.search);
    if(params.get('dark')==='true')toggleNightMode();
    if(shared&&params.get('reading')!=='false')toggleReadMode();
}
window.addEventListener('pagehide',()=>{
    if(dirty)persist();
    else try {
        if(localStorage.getItem('content')===markdownText())localStorage.setItem(metadataKey,JSON.stringify(navigation()));
    }catch{}
});
start();
