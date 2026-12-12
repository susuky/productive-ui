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

// Keep the upstream CodeMirror instance, GFM mode and formatting commands.
var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
    mode: "gfm",
    backdrop: "gfm",
    lineNumbers: true,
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
    var isApplied = selection.startsWith(operator) && selection.endsWith(endoperator);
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
const out = $('out'), rail = $('rail'), find = $('find');
const narrow = matchMedia('(max-width:960px)');
const paneInput = editor.getInputField();
paneInput.setAttribute('aria-label','Markdown source');
paneInput.setAttribute('aria-multiline','true');
paneInput.setAttribute('spellcheck','true');
const localKey = 'markdown-editor.workspace';
const origin = () => ({line:0,ch:0});
const plain = pos => ({line:pos.line,ch:pos.ch});
let chapters = [], blocks = [], bookmarks = [];
let position = origin(), reading = false, loading = false;
let sourceLine, previewBlock, activeChapter, expectedPreview = 0, expectedSource = 0;
let fileName = 'handout.md', separators = [], defaultSeparator = '\n';
let saved = localStorage.getItem('content'), persistTimer, noticeTimer;
let detachedLink = false;
const icon = key => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#i-'+key);
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
};
function notify(message, undo) {
  clearTimeout(noticeTimer);
  const status = $('notice');
  status.textContent = message;
  if (undo) {
    const button = document.createElement('button');
    button.textContent = 'Undo';
    button.onclick = () => {status.hidden=true; undo()};
    status.append(button);
  }
  status.hidden = false;
  noticeTimer = setTimeout(()=>status.hidden=true, undo ? 8000 : 3200);
}

// CodeMirror represents newlines as LF. Track the original separators per line
// so an unedited download retains CRLF, mixed endings and final blank lines.
function sourceText() {
  const value = editor.getValue();
  if (defaultSeparator === '\n' && !separators.includes('\r\n') && !separators.includes('\r')) return value;
  let n = 0;
  return value.replace(/\n/g, () => separators[n++] || defaultSeparator);
}
function workspace() {
  return {
    format:'markdown-editor', version:1, filename:fileName,
    markdown:sourceText(), position:plain(position),
    bookmarks:bookmarks.map(mark=>({name:mark.name,position:mark.point ? plain(mark.point) : null}))
  };
}
function persist() {
  clearTimeout(persistTimer);
  if (detachedLink) return;
  try {
    localStorage.setItem(localKey,JSON.stringify({saved,document:workspace()}));
  } catch {
    notify('Browser storage is full. Download a workspace to keep your changes.');
  }
}
function rememberPlace() {
  clearTimeout(persistTimer);
  persistTimer=setTimeout(persist,250);
}
function saveInBrowser() {
  const text = sourceText();
  try {
    localStorage.setItem('content',text);
    saved=text;
    detachedLink=false;
    persist();
    notify('Saved in this browser');
  } catch {
    notify('Browser storage is full. Download a workspace to keep your changes.');
  }
}

// Use the same markdown-it token stream for the document, navigation and
// preview positions. A heading inside a code fence is part of its code token.
function setOutput(value) {
  const env={};
  const tokens=md.parse(value,env);
  for (const token of tokens) {
    if (token.map && !token.hidden && (token.nesting===1 || token.type==='fence' || token.type==='hr')) {
      token.attrPush(['data-source-line',String(token.map[0])]);
    }
  }
  out.innerHTML=md.renderer.render(tokens,md.options,env);
  emojify.run(out);
  for (const li of out.querySelectorAll('li')) {
    const text=li.firstChild;
    if (text?.nodeType!==3 || !/^\[[ xX]\]\s/.test(text.data)) continue;
    const box=document.createElement('input');
    box.type='checkbox'; box.disabled=true; box.defaultChecked=text.data[1]!==' ';
    text.data=text.data.slice(3);
    li.style.listStyleType='none';
    box.style.marginLeft='-1.3em';
    li.prepend(box);
  }
  const map=new Map();
  chapters=[];
  let parents=[];
  for (const el of out.querySelectorAll('[data-source-line]')) {
    const line=Number(el.dataset.sourceLine);
    const node=el.matches('pre > code') ? el.parentNode : el;
    map.set(line,{line,node});
    if (!/^H[1-6]$/.test(el.tagName)) continue;
    const level=Number(el.tagName[1]);
    while(parents.length && parents.at(-1)>=level) parents.pop();
    const name=el.textContent.trim() || el.querySelector('img')?.alt || 'Untitled heading';
    chapters.push({name,line,level,depth:parents.length,node});
    parents.push(level);
  }
  blocks=Array.from(map.values()).sort((a,b)=>a.line-b.line);
  chapters.sort((a,b)=>a.line-b.line);
  document.title=out.querySelector('h1')?.textContent.trim() || fileName || 'Markdown Editor';
  activeChapter=previewBlock=null;
}
function nearest(list,line) {
  let left=0, right=list.length;
  while (left<right) {
    const mid=(left+right)>>1;
    if (list[mid].line<=line) left=mid+1;
    else right=mid;
  }
  return list[left-1];
}
function blockFor(line) {
  return nearest(blocks,line) || blocks[0];
}
function previewTop(node) {
  return node.getBoundingClientRect().top-out.getBoundingClientRect().top+out.scrollTop;
}
function alignPreview(force) {
  if (!out.clientHeight) return;
  const block=blockFor(position.line);
  if (!block) return;
  const top=previewTop(block.node);
  if (force || top<out.scrollTop+5 || top>out.scrollTop+out.clientHeight-65) {
    out.scrollTop=position.line===0 ? 0 : top-26;
  }
  expectedPreview=out.scrollTop;
}
function alignSource(force) {
  if (reading) return;
  const info=editor.getScrollInfo();
  const y=editor.charCoords(position,'local').top;
  if (force || y<info.top || y>info.top+info.clientHeight-35) {
    editor.scrollTo(null,Math.max(0,y-28));
    // Wrapping in a newly revealed part of a long document changes its height.
    editor.scrollTo(null,Math.max(0,editor.charCoords(position,'local').top-28));
  }
  expectedSource=editor.getScrollInfo().top;
}
function updateLocation() {
  const line=position.line, chapter=nearest(chapters,line);
  const located=blockFor(line)?.node;
  if (previewBlock!==located) {
    previewBlock?.classList.remove('located');
    previewBlock=located;
    previewBlock?.classList.add('located');
  }
  if (activeChapter!==chapter) {
    activeChapter?.button?.removeAttribute('aria-current');
    activeChapter=chapter;
    if (chapter?.button) {
      chapter.button.setAttribute('aria-current','location');
      if (!rail.hidden && !rail.contains(document.activeElement)) {
        chapter.button.scrollIntoView({block:'nearest'});
      }
    }
  }
  const lineHandle=editor.getLineHandle(line);
  if (sourceLine!==lineHandle) {
    if(sourceLine && editor.getLineNumber(sourceLine)!=null) editor.removeLineClass(sourceLine,'background','here');
    sourceLine=editor.addLineClass(line,'background','here');
  }
  $('position').textContent='Ln '+(line+1)+'  Col '+(position.ch+1);
  $('current').textContent=(chapter ? chapter.name+'  ·  ' : '')+'Ln '+(line+1);
  for (const mark of bookmarks) {
    if (!mark.button) continue;
    if (mark.point && mark.point.line===line && mark.point.ch===position.ch) mark.button.setAttribute('aria-current','location');
    else mark.button.removeAttribute('aria-current');
  }
  const marked=bookmarks.some(m=>m.point?.line===line && m.point.ch===position.ch);
  for (const node of document.querySelectorAll('.quick')) node.classList.toggle('marked',marked);
}
function go(pos,focus=true) {
  if (narrow.matches) setRail(false,false);
  if (find.value) {find.value='';drawNavigation()}
  loading=true;
  editor.setCursor(pos,null,{scroll:false});
  position=plain(editor.getCursor());
  loading=false;
  updateLocation();
  alignSource(true);
  alignPreview(true);
  if (focus) {
    if (reading) out.focus({preventScroll:true});
    else editor.focus();
  }
  rememberPlace();
}
function update() {
  setOutput(editor.getValue());
  for (const mark of bookmarks) {
    const point=mark.marker?.find();
    if (mark.deleted && point && editor.getLine(point.line)===mark.deleted) mark.deleted=null;
    mark.point=mark.deleted ? null : point || null;
  }
  drawNavigation();
  alignPreview(false);
}
editor.on('changes', (cm,changes)=>{
  if (loading) return;
  for (const change of changes) {
    // A marker at the left edge of a removed line otherwise silently lands on
    // the next chapter. Keep the name so the writer can move it or undo.
    if (change.text.length===1 && !change.text[0] && change.to.line>change.from.line) {
      for (const mark of bookmarks) {
        const row=mark.point?.line;
        if (row>=change.from.line+(change.from.ch?1:0) && row<change.to.line) {
          mark.deleted=change.removed[row-change.from.line];
        }
      }
    }
    const count=change.text.length-1;
    separators=separators.slice(0,change.from.line)
      .concat(Array(count).fill(defaultSeparator),separators.slice(change.to.line));
  }
  position=plain(cm.getCursor());
  detachedLink=false;
  update();
  rememberPlace();
});
editor.on('cursorActivity',cm=>{
  if (loading || reading) return;
  position=plain(cm.getCursor());
  updateLocation();
  alignPreview(false);
  rememberPlace();
});
editor.on('scroll',cm=>{
  if (loading || reading) return;
  const top=cm.getScrollInfo().top;
  if (Math.abs(top-expectedSource)<2) return;
  expectedSource=top;
  position={line:cm.lineAtHeight(top+28,'local'),ch:0};
  updateLocation();
  alignPreview(true);
  rememberPlace();
});
out.addEventListener('scroll',()=>{
  if (loading || Math.abs(out.scrollTop-expectedPreview)<2 || !blocks.length) return;
  expectedPreview=out.scrollTop;
  const top=out.scrollTop+32;
  let left=0,right=blocks.length;
  while (left<right) {
    const mid=(left+right)>>1;
    if (previewTop(blocks[mid].node)<=top) left=mid+1;
    else right=mid;
  }
  position={line:blocks[Math.max(0,left-1)].line,ch:0};
  updateLocation();
  alignSource(true);
  rememberPlace();
});
out.addEventListener('click',event=>{
  if (event.target.closest('a') || !window.getSelection().isCollapsed) return;
  const node=event.target.closest('[data-source-line]');
  if (node) go({line:Number(node.dataset.sourceLine),ch:0},false);
});

function rowButton(label,point) {
  const button=document.createElement('button');
  button.className='jump';
  const name=document.createElement('span');
  name.textContent=label;
  const line=document.createElement('small');
  line.textContent=point?'L'+(point.line+1):'Unlinked';
  button.title=point?label+' · Line '+(point.line+1)+', column '+(point.ch+1):'Choose a new position for '+label;
  button.append(name,line);
  button.onclick=()=>point && go(point);
  return button;
}
function action(kind,title,handler) {
  const button=document.createElement('button');
  button.append(icon(kind));
  button.title=title;
  button.setAttribute('aria-label',title);
  button.onclick=handler;
  return button;
}
function empty(container,message) {
  if (container.childElementCount) return;
  const p=document.createElement('p');
  p.textContent=message;
  container.append(p);
}
function drawNavigation() {
  const filter=find.value.trim().toLowerCase();
  const list=$('chapters'), marks=$('bookmarks');
  list.replaceChildren();
  marks.replaceChildren();
  activeChapter=null;
  for (const chapter of chapters) {
    chapter.button=null;
    if (!chapter.name.toLowerCase().includes(filter)) continue;
    const button=rowButton(chapter.name,{line:chapter.line,ch:0});
    const level=document.createElement('em');
    level.textContent='H'+chapter.level;
    button.prepend(level);
    button.style.setProperty('--depth',chapter.depth);
    chapter.button=button;
    list.append(button);
  }
  for (const mark of bookmarks) {
    mark.button=null;
    if (!mark.name.toLowerCase().includes(filter)) continue;
    const row=document.createElement('div');
    row.className='bookmark';
    mark.button=rowButton(mark.name,mark.point);
    mark.button.prepend(icon('mark'));
    if (!mark.point) {
      mark.button.onclick=()=>editBookmark(mark,true);
      mark.button.title='Original line removed. Move '+mark.name+' to the current position';
    }
    row.append(mark.button,
      action('edit','Rename '+mark.name,()=>editBookmark(mark)),
      action('trash','Remove '+mark.name,()=>removeBookmark(mark)));
    marks.append(row);
  }
  $('total').textContent=chapters.length;
  $('count').textContent=bookmarks.length;
  empty(list,filter?'No matching chapters':'Add a Markdown heading to start a chapter.');
  empty(marks,filter?'No matching bookmarks':'Save your place with Add or Alt+B.');
  updateLocation();
}
function makeBookmark(name,pos) {
  const marker=pos ? editor.setBookmark(pos,{insertLeft:true}) : null;
  return {name,marker,deleted:null,point:marker?.find() || null};
}
const dialog=$('edit'), markName=$('name');
let editing, markTarget, moving;
function editBookmark(mark=null,relink=false) {
  editing=mark;
  moving=relink;
  markTarget=plain((!relink && mark?.point) || position);
  const chapter=nearest(chapters,markTarget.line)?.name;
  $('accept').textContent=mark?(relink?'Move here':'Save changes'):'Add bookmark';
  $('formTitle').textContent=mark?(relink?'Move bookmark':'Rename bookmark'):'Add bookmark';
  $('target').textContent=mark && !mark.point && !relink ? 'Original text removed' :
    (chapter?chapter+' · ':'')+'Line '+(markTarget.line+1)+', column '+(markTarget.ch+1);
  markName.value=mark?.name || chapter || 'Line '+(markTarget.line+1);
  markName.setCustomValidity('');
  dialog.showModal();
  markName.select();
}
markName.oninput=()=>markName.setCustomValidity('');
$('cancel').onclick=()=>dialog.close();
$('markForm').onsubmit=event=>{
  event.preventDefault();
  const name=markName.value.trim();
  if (!name) {
    markName.setCustomValidity('Enter a bookmark name.');
    markName.reportValidity();
    return;
  }
  if (moving) {
    editing.marker?.clear();
    Object.assign(editing,makeBookmark(name,markTarget));
  } else if (editing) editing.name=name;
  else {
    editing=makeBookmark(name,markTarget);
    bookmarks.push(editing);
  }
  dialog.close();
  find.value='';
  detachedLink=false;
  drawNavigation();
  persist();
  if (!rail.hidden) editing.button.focus();
  else notify('Bookmark saved');
};
function removeBookmark(mark) {
  const index=bookmarks.indexOf(mark);
  bookmarks.splice(index,1);
  drawNavigation();
  persist();
  (bookmarks[index]?.button || bookmarks[index-1]?.button || $('add')).focus();
  notify('Bookmark removed',()=>{
    mark.point=mark.deleted ? null : mark.marker?.find() || null;
    bookmarks.splice(index,0,mark);
    drawNavigation();
    persist();
    mark.button?.focus();
  });
}
$('add').onclick=()=>editBookmark();
for (const button of document.querySelectorAll('.quick')) button.onclick=()=>editBookmark();
find.oninput=drawNavigation;
rail.addEventListener('keydown',event=>{
  const buttons=[...rail.querySelectorAll('.jump')];
  const current=buttons.indexOf(document.activeElement);
  if (narrow.matches && event.key==='Tab') {
    const controls=rail.querySelectorAll('input, button');
    const first=controls[0],last=controls[controls.length-1];
    if (event.shiftKey && event.target===first) {event.preventDefault();last.focus();return}
    if (!event.shiftKey && event.target===last) {event.preventDefault();first.focus();return}
  }
  if (event.target===find && event.key==='Enter') {
    event.preventDefault(); buttons[0]?.click(); return;
  }
  if (event.key==='ArrowDown' || event.key==='ArrowUp') {
    event.preventDefault();
    const next=current+(event.key==='ArrowDown'?1:-1);
    (next<0?find:buttons[next] || buttons.at(-1))?.focus();
  }
});

function realign() {
  loading=true;
  if (!reading) editor.refresh();
  loading=false;
  alignSource(true);
  alignPreview(true);
}
function setRail(open,focus=true) {
  rail.hidden=!open;
  const modal=open && narrow.matches;
  if (open && !$('notice').querySelector('button')) $('notice').hidden=true;
  $('shade').hidden=!modal;
  for (const id of ['source','preview','navbar']) $(id).inert=modal;
  $('navigator').setAttribute('aria-expanded',String(open));
  if (focus) {
    if (open) {
      activeChapter?.button?.scrollIntoView({block:'nearest'});
      find.focus();
      find.select();
    } else $('navigator').focus();
  }
  if (!narrow.matches) realign();
}
function toggleReadMode(value=!reading,focus=true) {
  reading=value;
  document.body.classList.toggle('reading',reading);
  const button=$('readbutton');
  button.replaceChildren(icon(reading?'edit':'read'));
  const label=document.createElement('span');
  label.textContent=reading?'Edit':'Read';
  button.append(label);
  button.title=(reading?'Return to editor':'Reading mode')+' (Alt+R)';
  $('paneName').textContent=reading?'Reading':'Preview';
  if (!reading) {
    loading=true;
    editor.refresh();
    const cursor=editor.getCursor();
    if (cursor.line!==position.line || cursor.ch!==position.ch) editor.setCursor(position,null,{scroll:false});
    loading=false;
    if (focus) editor.focus();
  } else if (focus) out.focus({preventScroll:true});
  realign();
}
function toggleNightMode() {
  const value=document.body.classList.toggle('nightmode');
  $('nightbutton').setAttribute('aria-pressed',String(value));
  localStorage.setItem('markdown-editor.dark',String(value));
}
$('readbutton').onclick=()=>toggleReadMode();
$('nightbutton').onclick=toggleNightMode;
$('navigator').onclick=()=>setRail(rail.hidden);
$('shade').onclick=$('close').onclick=()=>setRail(false);
narrow.onchange=()=>setRail(!narrow.matches,false);
window.addEventListener('resize',()=>requestAnimationFrame(realign));

function validWorkspace(data) {
  if (!data || data.format!=='markdown-editor' || data.version!==1 ||
      typeof data.markdown!=='string' || typeof data.filename!=='string' || !Array.isArray(data.bookmarks)) return false;
  const lines=data.markdown.split(/\r\n?|\n/);
  const valid=p=>p && Number.isInteger(p.line) && p.line>=0 && p.line<lines.length &&
    Number.isInteger(p.ch) && p.ch>=0 && p.ch<=lines[p.line].length;
  return valid(data.position) && data.bookmarks.every(b=>b && typeof b.name==='string' && b.name.trim() &&
    (b.position===null || valid(b.position)));
}
function loadDocument(text,filename,marks=[],pos=origin()) {
  loading=true;
  clearTimeout(persistTimer);
  clearTimeout(noticeTimer);
  $('notice').hidden=true;
  fileName=filename;
  $('filename').textContent=filename;
  find.value='';
  bookmarks.forEach(mark=>mark.marker?.clear());
  separators=text.match(/\r\n?|\n/g) || [];
  defaultSeparator=separators[0] || '\n';
  editor.setValue(text);
  editor.clearHistory();
  sourceLine=null;
  editor.setCursor(pos,null,{scroll:false});
  position=plain(editor.getCursor());
  bookmarks=marks.map(mark=>makeBookmark(mark.name,mark.position));
  update();
  loading=false;
  realign();
}
function openWorkspace(data) {
  if (!validWorkspace(data)) throw Error('Invalid workspace');
  loadDocument(data.markdown,data.filename,data.bookmarks,data.position);
}
async function openFile(file) {
  if (!file) return;
  try {
    // Keep an existing UTF-8 byte order mark when exporting the source again.
    const text=new TextDecoder('utf-8',{ignoreBOM:true}).decode(await file.arrayBuffer());
    if (/\.json$/i.test(file.name)) openWorkspace(JSON.parse(text.replace(/^\uFEFF/,'')));
    else loadDocument(text,file.name);
    detachedLink=false;
    persist();
    notify('Opened '+file.name);
  } catch {
    notify('Could not open this file. Choose Markdown or a workspace JSON file.');
  }
}
$('openbutton').onclick=()=>$('fileInput').click();
$('fileInput').onchange=event=>{
  openFile(event.target.files[0]);
  event.target.value='';
};
document.addEventListener('dragover',event=>event.preventDefault());
document.addEventListener('drop',event=>{
  if (!event.dataTransfer.files.length) return;
  event.preventDefault();
  event.stopPropagation();
  openFile(event.dataTransfer.files[0]);
},true);
function save(code,extension,mime) {
  const blob=new Blob([code],{type:mime+';charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=(fileName.replace(/\.(markdown|mdown|md|txt)$/i,'') || 'Document')+extension;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  $('menu').hidePopover();
  $('savebutton').focus();
}
function saveAsMarkdown() {
  save(sourceText(),'.md','text/markdown');
}
function saveAsHtml() {
  const clone=out.cloneNode(true);
  for (const el of clone.querySelectorAll('[data-source-line]')) el.removeAttribute('data-source-line');
  for (const el of clone.querySelectorAll('.located')) {
    el.classList.remove('located');
    if (!el.className) el.removeAttribute('class');
  }
  save('<!doctype html><meta charset="utf-8"><title>'+md.utils.escapeHtml(document.title)+'</title>\n'+clone.innerHTML,'.html','text/html');
}
$('saveas-markdown').onclick=saveAsMarkdown;
$('saveas-html').onclick=saveAsHtml;
$('saveas-workspace').onclick=()=>save(JSON.stringify(workspace(),null,2),'.workspace.json','application/json');
$('browsersavebutton').onclick=saveInBrowser;
$('menu').addEventListener('toggle',event=>{
  if(event.newState==='open') $('saveas-workspace').focus();
});
document.addEventListener('keydown',event=>{
  if (dialog.open || event.isComposing) return;
  const key=event.key.toLowerCase();
  if (key==='escape') {
    if ($('menu').matches(':popover-open')) return;
    if (rail.contains(document.activeElement) || (narrow.matches && !rail.hidden)) {
      event.preventDefault();
      if (find.value) {find.value=''; drawNavigation(); find.focus()}
      else if (narrow.matches) setRail(false);
      else reading ? out.focus() : editor.focus();
    }
    return;
  }
  if (key==='s' && (event.ctrlKey||event.metaKey)) {
    event.preventDefault();
    if (event.shiftKey) $('menu').showPopover();
    else saveInBrowser();
  }
  if (!event.altKey || event.ctrlKey || event.metaKey) return;
  if (key==='b') editBookmark();
  else if (key==='n') setRail(true);
  else if (key==='r') {
    if (narrow.matches) setRail(false,false);
    toggleReadMode();
  } else return;
  event.preventDefault();
},true);

function start() {
  const params=new URLSearchParams(location.search);
  const dark=params.get('dark') ?? localStorage.getItem('markdown-editor.dark');
  if (dark==='true') toggleNightMode();
  setRail(!narrow.matches,false);
  let restored=false;
  if (location.hash) {
    try {
      const link=location.hash.slice(1).replace(/^view:/,'');
      const source=decodeURIComponent(escape(RawDeflate.inflate(atob(link))));
      loadDocument(source,'Shared.md');
      restored=true;
      detachedLink=true;
    } catch {}
  }
  if (!restored) {
    const stored=localStorage.getItem(localKey);
    if (stored) {
      try {
        const draft=JSON.parse(stored);
        if (draft.saved===saved) {
          openWorkspace(draft.document);
          restored=true;
        }
      } catch {}
    }
  }
  if (!restored) loadDocument(saved ?? sample, saved===null?'handout.md':'Document.md');
  if ((detachedLink && params.get('reading')!=='false') || params.get('reading')==='true') toggleReadMode(true,false);
}
window.addEventListener('pagehide',()=>{if(persistTimer) persist()});
start();
