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

function updateHash() {
    window.location.hash = btoa( // base64 so url-safe
        RawDeflate.deflate( // gzip
            unescape(encodeURIComponent( // convert to utf8
                editor.getValue()
            ))
        )
    );
}


// Use the Markdown renderer’s source maps for both navigation and reading.
const $ = id => document.getElementById(id);
const out = $('out'), places = $('places'), drawer = $('drawer');
const narrow = matchMedia('(max-width: 1099px)');
const phone = matchMedia('(max-width: 620px)');
const icons = {
  list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  pin:'M19 13v8l-7-4.5L5 21V4a1 1 0 0 1 1-1h7M19 3v7m-3.5-3.5h7',
  bookmark:'M19 21l-7-4.5L5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1z',
  open:'M3 18V5a1 1 0 0 1 1-1h5l3 3h8v3M3 19l3-8h16l-3 8z',
  save:'M4 3h12l5 5v13H3V3ZM8 3v6h8V3M8 21v-7h8v7',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  read:'M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v15',
  moon:'M20.5 14A9 9 0 0 1 10 3 9 9 0 1 0 20.5 14Z',
  more:'M4 12h.4M12 12h.4M20 12h.4',
  close:'M6 6l12 12M6 18 18 6',
  find:'M16.5 16.5 21 21M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
  code:'M3 17V7l4 5 4-5v10M18 7v10m-4-4 4 4 4-4',
  web:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
  folder:'M2 5h8l3 3h9v12H2ZM14 8v7l2.5-2 2.5 2V8',
  spell:'M2 16 7 3l5 13M4 12h6M11 18l3 3 8-10',
  link:'M9 15l6-6M7 12l-1 1a4 4 0 1 0 5 5l2-2m-2-8 2-2a4 4 0 1 1 5 5l-1 1',
  file:'M14 3H5v18h14V8ZM14 3v5h5M9 14h6M12 11v6',
  rename:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  check:'M4 12l5 5L20 6'
};
function icon(type) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('class','icon');
  svg.setAttribute('aria-hidden','true');
  const path = document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',icons[type]);
  if (type==='more') path.style.strokeWidth=4;
  svg.append(path);
  return svg;
}
document.querySelectorAll('[data-icon]').forEach(i=>i.replaceWith(icon(i.dataset.icon)));
function element(tag,text,cls) {
  const el=document.createElement(tag);
  if(text!==undefined) el.textContent=text;
  if(cls) el.className=cls;
  return el;
}
function action(name,fn,type) {
  const el=element('button');
  el.setAttribute('aria-label',name);
  el.title=name;
  if(type) el.append(icon(type));
  el.onclick=fn;
  return el;
}
function state(button,enabled) {
  button.setAttribute('aria-pressed',enabled);
}
let chapters=[],marks=[],blocks=[],current=null,selectedBlock,hereLine;
let reading=false,collapsed=false,ready=false,dirty=false;
let locationNow={line:0,ch:0},readingMoved=false,readerTarget=0;
let sourceText='',initialText='',fileName='',editFrame,readFrame;
const editor=CodeMirror.fromTextArea($('code'),{
  mode:'gfm',lineNumbers:true,matchBrackets:true,lineWrapping:true,theme:'base16-light',
  dragDrop:false, extraKeys:{Enter:'newlineAndIndentContinueMarkdownList',Tab:false,'Shift-Tab':false}
});
editor.getInputField().setAttribute('aria-label','Markdown source');
editor.getInputField().spellcheck=true;

function selectionChanger(selection,operator,endoperator=operator){
  if(!selection) return operator;
  return selection.startsWith(operator) && selection.endsWith(endoperator) && selection.length>=operator.length+endoperator.length
    ? selection.slice(operator.length,-endoperator.length)
    : operator+selection+endoperator;
}
for(const [key,start,end] of [['B','**'],['I','_'],['K',String.fromCharCode(96)],['L','<kbd>','</kbd>']]){
  for(const mod of ['Ctrl-','Cmd-']){
    editor.addKeyMap({[mod+key]:cm=>cm.replaceSelection(selectionChanger(cm.getSelection(),start,end))});
  }
}
const codeRule=md.renderer.rules.code_block;
md.renderer.rules.code_block=(tokens,i,...rest)=>codeRule(tokens,i,...rest)
  .replace('<pre>','<pre data-source="'+tokens[i].map[0]+'">');

function setOutput(value) {
  const env={},tokens=md.parse(value,env);
  const headings=[];
  for(const [i,t] of tokens.entries()){
    if(!t.map) continue;
    if(t.nesting===1||t.type==='fence'||t.type==='hr'){
      t.attrPush(['data-source',String(t.map[0])]);
      t.attrPush(['data-end',String(t.map[1])]);
    }
    if(t.type==='heading_open'){
      t.attrPush(['data-chapter',String(headings.length)]);
      headings.push({line:t.map[0],end:t.map[1],level:Number(t.tag[1]),raw:tokens[i+1].content});
    }
  }
  out.innerHTML=render_tasklist(md.renderer.render(tokens,md.options,env));
  emojify.run(out);
  for(const box of out.querySelectorAll('li > input[type=checkbox]')){
    box.setAttribute('aria-label',box.parentElement.textContent.trim());
  }
  blocks=Array.from(out.querySelectorAll('[data-source]'),el=>({
    el, line:Number(el.dataset.source), end:Number(el.dataset.end)
  }));
  const counts=new Map();
  const nodes=out.querySelectorAll('[data-chapter]');
  for(const [index,c] of headings.entries()){
    c.el=nodes[index];
    c.title=(c.el?.textContent||c.raw).trim().replace(/\s+/g,' ')||'Untitled heading';
    counts.set(c.title,(counts.get(c.title)||0)+1);
  }
  const lines=value.split('\n');
  for(const [index,c] of headings.entries()){
    if(counts.get(c.title)>1){
      let i=c.end,limit=headings[index+1]?.line||lines.length;
      while(i<limit&&!lines[i].trim()) i++;
      if(i<limit) c.hint=lines[i].trim().slice(0,80);
    }
  }
  chapters=headings;
  document.title=chapters.find(c=>c.level===1)?.title||'Markdown Editor';
  // Only rebuild the navigation when the outline changes, keeping its scroll position.
  const layout=JSON.stringify(headings.map(c=>[c.line,c.level,c.title,c.hint]));
  if(layout!==outlineLayout){outlineLayout=layout; renderChapters();}
  else chapters.forEach(c=>c.button=chapterButtons.get(c.line));
  drawBookmarks();
}
let outlineLayout,chapterButtons=new Map();
function renderChapters() {
  const list=$('chapters'),result=document.createDocumentFragment();
  const query=$('find').value.trim().toLowerCase();
  chapterButtons.clear();
  for(const c of chapters){
    if(query&&!([c.title,c.hint||''].join(' ').toLowerCase().includes(query))) continue;
    const button=action(c.title+', line '+(c.line+1),()=>jump({line:c.line,ch:0}));
    button.className='jump';
    button.style.paddingLeft=(11+Math.min(4,c.level-1)*12)+'px';
    const name=element('span');
    name.append(element(c.level===1?'strong':'span',c.title));
    if(c.hint) name.append(element('small',c.hint));
    button.append(name,element('span',String(c.line+1),'number'));
    c.button=button;
    chapterButtons.set(c.line,button);
    result.append(button);
  }
  if(!result.childNodes.length) result.append(element('p',chapters.length?'No matching chapters.':'Add a heading with # and a space.'));
  list.replaceChildren(result);
  indicate(false);
}
function previous(items,line){
  let start=0,end=items.length;
  while(start<end){
    let i=(start+end)>>1;
    if(items[i].line<=line) start=i+1;else end=i;
  }
  return items[start-1];
}
function chapterAt(line){return previous(chapters,line)}
function indicate(reveal=true) {
  const active=chapterAt(locationNow.line);
  const target=active&&chapterButtons.get(active.line);
  if(current!==target){
    current?.removeAttribute('aria-current');
    current=target;
    current?.setAttribute('aria-current','location');
  }
  if(reveal&&current&&places.isConnected&&!places.contains(document.activeElement)){
    const list=$('chapters'),r=current.getBoundingClientRect(),b=list.getBoundingClientRect();
    if(r.top<b.top||r.bottom>b.bottom) current.scrollIntoView({block:'nearest'});
  }
  for(const m of marks){
    if(m.line===locationNow.line&&m.ch===locationNow.ch) m.button?.setAttribute('aria-current','location');
    else m.button?.removeAttribute('aria-current');
  }
}
function placeLabel(pos){
  const section=chapterAt(pos.line);
  return 'Line '+(pos.line+1)+(section?' · '+section.title:'');
}
function drawBookmarks(focusIndex) {
  const list=$('bookmarks'),result=document.createDocumentFragment();
  for(const [i,m] of marks.entries()){
    const row=element('div',undefined,'mark');
    const jumpBtn=action(m.name+', '+placeLabel(m),()=>jump(m),'bookmark');
    const text=element('span',m.name);
    text.append(element('small',placeLabel(m)));
    jumpBtn.append(text);
    jumpBtn.className='jump';
    m.button=jumpBtn;
    row.append(jumpBtn,action('Rename '+m.name,()=>editMark(m),'rename'),
      action('Remove '+m.name,()=>confirmAction('Remove bookmark?',m.name+' · '+placeLabel(m),'Remove',()=>{
        marks.splice(i,1);
        m.marker.clear();
        drawBookmarks(Math.min(i,marks.length-1));saveInBrowser();
      }),'remove'));
    result.append(row);
  }
  if(!marks.length) result.append(element('p','Bookmark a line to return to it later.'));
  list.replaceChildren(result);
  indicate(false);
  if(focusIndex!==undefined) (marks[focusIndex]?.button||$('add')).focus();
}
function track(m){
  m.marker=editor.setBookmark({line:m.line,ch:m.ch},{insertLeft:true});
  return m;
}
function editMark(m){
  const pos=m||{...locationNow};
  $('formTitle').textContent=m?'Rename bookmark':'Add bookmark';
  $('target').textContent=placeLabel(pos);
  $('name').value=m?m.name:chapterAt(pos.line)?.title||('Line '+(pos.line+1));
  $('bookmark').showModal();
  $('name').select();
  $('bookmark').querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const name=$('name').value.trim();
    if(!name) return;
    if(m) m.name=name;
    else marks.push(track({line:pos.line,ch:pos.ch,name}));
    $('bookmark').close();
    const inPanel=places.contains(document.activeElement);
    drawBookmarks(inPanel?(m?marks.indexOf(m):marks.length-1):undefined);
    saveInBrowser();
    if(!inPanel) focusWork();
  };
}
function confirmAction(title,text,label,fn){
  $('confirmTitle').textContent=title;
  $('confirmText').textContent=text;
  $('accept').textContent=label;
  $('accept').onclick=()=>{$('confirm').close();fn()};
  $('confirm').showModal();
}
function highlightLine(line){
  if(reading||hereLine===editor.getLineHandle(line)) return;
  if(hereLine) editor.removeLineClass(hereLine,'background','active-line');
  hereLine=editor.addLineClass(line,'background','active-line');
}
function scrollReader(pos,mark=false){
  if(!out.clientHeight) return;
  const block=previous(blocks,pos.line)||blocks[0];
  if(!block){out.scrollTop=0;return;}
  const el=block.el;
  const height=block.end-block.line;
  const fraction=height>1&&!el.matches('[data-chapter]')?Math.min(1,Math.max(0,(pos.line-block.line)/height)):0;
  const y=el.getBoundingClientRect().top-out.getBoundingClientRect().top+out.scrollTop;
  out.scrollTop=y+fraction*el.offsetHeight-26;
  readerTarget=out.scrollTop;
  selectedBlock?.classList.remove('here');
  selectedBlock=el;
  if(mark) el.classList.add('here');
}
function setLocation(pos,reveal=true) {
  locationNow={line:pos.line,ch:pos.ch};
  indicate(reveal);
}
function focusWork(){if(reading) out.focus({preventScroll:true});else editor.focus()}
function positionEditor(pos) {
  editor.setCursor(pos.line,pos.ch);
  const y=editor.charCoords(pos,'local').top;
  editor.scrollTo(null,Math.max(0,y-48));
  highlightLine(pos.line);
}
function jump(pos){
  if(drawer.open) drawer.close();
  cancelAnimationFrame(editFrame);cancelAnimationFrame(readFrame);
  setLocation(pos);
  if(reading){readingMoved=true;focusWork();}
  else {positionEditor(locationNow);focusWork();}
  scrollReader(locationNow,true);
  indicate();
}
function toggleReadMode(){
  cancelAnimationFrame(editFrame);cancelAnimationFrame(readFrame);
  reading=!reading;
  document.body.classList.toggle('reading',reading);
  state($('readbutton'),reading);
  $('readbutton').querySelector('span').textContent=reading?'Edit':'Read';
  $('readbutton').title=reading?'Return to editor (Alt+R)':'Reading mode (Alt+R)';
  $('readbutton').setAttribute('aria-label',reading?'Return to editor':'Reading mode');
  if(reading){
    readingMoved=false;
    focusWork();scrollReader(locationNow,true);
  }else{
    editor.refresh();
    if(readingMoved) positionEditor(locationNow);
    else highlightLine(editor.getCursor().line);
    focusWork();
    scrollReader(locationNow,true);
  }
  indicate();
}
function followReader() {
  if(!reading||Math.abs(out.scrollTop-readerTarget)<2) return;
  const top=out.getBoundingClientRect().top+32;
  let low=0,high=blocks.length;
  while(low<high){
    const i=(low+high)>>1;
    if(blocks[i].el.getBoundingClientRect().top<=top) low=i+1;else high=i;
  }
  const b=blocks[Math.max(0,low-1)];
  if(!b)return;
  const rect=b.el.getBoundingClientRect(),span=b.end-b.line;
  const offset=span>1&&!b.el.matches('[data-chapter]')?
    Math.max(0,Math.min(span-1,Math.floor((top-rect.top)/Math.max(rect.height,1)*span))):0;
  readingMoved=true;
  selectedBlock?.classList.remove('here');
  readerTarget=out.scrollTop;
  setLocation({line:b.line+offset,ch:0});
}
out.addEventListener('scroll',()=>{
  if(!reading)return;
  cancelAnimationFrame(readFrame);
  readFrame=requestAnimationFrame(followReader);
});
function followEditor(){
  if(!ready||reading)return;
  const cursor=editor.getCursor(),info=editor.getScrollInfo();
  const cursorY=editor.charCoords(cursor,'local').top-info.top;
  const line=editor.lineAtHeight(info.top+30,'local');
  const pos=cursorY>=-2&&cursorY<info.clientHeight-5?cursor:{line,ch:0};
  setLocation(pos);
  scrollReader(pos);
}
editor.on('scroll',()=>{
  if(!ready||reading)return;
  cancelAnimationFrame(editFrame);
  editFrame=requestAnimationFrame(followEditor);
});
editor.on('cursorActivity',()=>{
  if(!ready||reading)return;
  const cursor=editor.getCursor();
  highlightLine(cursor.line);
  setLocation(cursor);
  scrollReader(cursor);
});

const storageKey='markdown-editor.workspace.v1';
function snapshot(){
  return {
    format:'markdown-editor',version:1,markdown:sourceText,
    bookmarks:marks.map(({name,line,ch})=>({name,line,ch})),
    position:{...locationNow},fileName
  };
}
function validWorkspace(data){
  if(data?.format!=='markdown-editor'||data.version!==1||
    typeof data.markdown!=='string'||!Array.isArray(data.bookmarks)) return false;
  const lines=data.markdown.split(/\r\n?|\n/);
  const valid=pos=>pos&&Number.isInteger(pos.line)&&pos.line>=0&&pos.line<lines.length&&
    Number.isInteger(pos.ch)&&pos.ch>=0&&pos.ch<=lines[pos.line].length;
  return (!data.position||valid(data.position))&&data.bookmarks.every(m=>valid(m)&&typeof m.name==='string'&&m.name.trim());
}
let noticeTimer,saveTimer,saveFailed=false;
function notice(message,retry=false) {
  const box=$('notice');
  clearTimeout(noticeTimer);
  box.hidden=false;
  box.querySelector('span').textContent=message;
  box.querySelector('button').hidden=!retry;
  if(!retry)noticeTimer=setTimeout(()=>box.hidden=true,2600);
}
function status(label){
  const btn=$('browsersavebutton');
  $('saveText').textContent=label;
  btn.classList.toggle('saved',label==='Saved');
  btn.classList.toggle('failed',label==='Retry');
  btn.firstElementChild.replaceWith(icon(label==='Saved'?'check':'save'));
  btn.title=label==='Saved'?'Saved in browser':label==='Retry'?'Retry browser save':'Save in browser (Ctrl+S)';
}
function saveInBrowser(quiet=false){
  clearTimeout(saveTimer);
  try{
    const data=snapshot();
    localStorage.setItem(storageKey,JSON.stringify(data));
    localStorage.setItem('content',data.markdown);
    dirty=false;
    if(saveFailed) $('notice').hidden=true;
    saveFailed=false;
    status('Saved');
    if(!quiet) notice('Saved in this browser');
    if(location.hash) history.replaceState(null,'',location.pathname+location.search);
  }catch {
    dirty=true;saveFailed=true;
    status('Retry');notice('Browser save failed. Download your workspace or retry.',true);
  }
}
$('notice').querySelector('button').onclick=()=>saveInBrowser();

// Keep original line breaks outside the edited range, including mixed CRLF and LF.
function applyChanges(text,changes){
  const ending=text.match(/\r\n?|\n/)?.[0]||'\n';
  for(const change of changes){
    const offsets=[0],newline=/\r\n?|\n/g;
    while(offsets.length<=change.to.line&&newline.exec(text)) offsets.push(newline.lastIndex);
    text=text.slice(0,offsets[change.from.line]+change.from.ch)+change.text.join(ending)+
      text.slice(offsets[change.to.line]+change.to.ch);
  }
  return text;
}
editor.on('changes',(cm,changes)=>{
  if(!ready) return;
  sourceText=applyChanges(sourceText,changes);
  for(const m of marks){
    let pos=m.marker.find();
    if(pos){m.line=pos.line;m.ch=pos.ch;}
    else{
      const change=changes[0];
      m.line=Math.min(change.from.line,cm.lastLine());
      m.ch=Math.min(change.from.ch,cm.getLine(m.line).length);
      track(m);
    }
  }
  locationNow={line:cm.getCursor().line,ch:cm.getCursor().ch};
  setOutput(cm.getValue());
  scrollReader(locationNow);
  indicate();
  dirty=true;
  if(!saveFailed)status('Save');
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>saveInBrowser(true),480);
});
function loadDocument(data,store=true){
  ready=false;
  cancelAnimationFrame(editFrame);cancelAnimationFrame(readFrame);
  clearTimeout(saveTimer);
  marks.forEach(m=>m.marker.clear());
  if(hereLine) editor.removeLineClass(hereLine,'background','active-line');
  hereLine=null;
  sourceText=data.markdown;
  fileName=typeof data.fileName==='string'?data.fileName:'';
  editor.setValue(sourceText);
  editor.clearHistory();
  marks=(data.bookmarks||[]).map(({name,line,ch})=>track({name,line,ch}));
  locationNow=data.position||{line:0,ch:0};
  $('find').value='';
  outlineLayout=null;
  setOutput(editor.getValue());
  if(reading) readingMoved=true;
  else positionEditor(locationNow);
  ready=true;
  scrollReader(locationNow);
  if(store){saveInBrowser(true);focusWork();}
}
let openRequest=0;
async function openFile(file){
  if(!file)return;
  const id=++openRequest;
  try{
    const source=new TextDecoder('utf-8',{ignoreBOM:true}).decode(await file.arrayBuffer());
    if(id!==openRequest)return;
    let data;
    if(/\.json$/i.test(file.name)||file.type==='application/json'){
      data=JSON.parse(source.replace(/^\uFEFF/,''));
      if(!validWorkspace(data))throw new Error();
    }else data={markdown:source,fileName:file.name};
    loadDocument(data);
  }catch{
    notice('Could not open '+file.name+'. Choose a Markdown file or a valid workspace.');
  }
}
$('fileInput').onchange=e=>{
  const file=e.target.files[0];
  e.target.value='';
  openFile(file);
};
document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});
document.addEventListener('drop',e=>{
  if(!e.dataTransfer.files.length)return;
  e.preventDefault();
  openFile(e.dataTransfer.files[0]);
},true);

function save(code,ext,type){
  const link=element('a'),url=URL.createObjectURL(new Blob([code],{type}));
  link.href=url;
  link.download=((fileName.replace(/\.[^.]+$/,'')||document.title).replace(/[\\/:*?"<>|]/g,'').trim()||'Document')+ext;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  $('menu').close();
}
function saveAsMarkdown(){save(sourceText,'.md','text/markdown;charset=utf-8')}
function saveAsHtml(){
  const rendered=out.cloneNode(true);
  rendered.querySelectorAll('[data-source]').forEach(el=>{
    el.removeAttribute('data-source');el.removeAttribute('data-end');el.removeAttribute('data-chapter');
    el.classList.remove('here');
  });
  const title=element('title',document.title);
  save('<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">'+title.outerHTML+
    '<style>body{font:17px/1.6 system-ui,sans-serif;color:#182b36;max-width:48rem;margin:2rem auto;padding:0 1rem;overflow-wrap:anywhere}table{border-collapse:collapse}td,th{border:1px solid #ccd5db;padding:.4em}pre{background:#eff3f6;padding:1em;overflow:auto}img{max-width:100%}.emoji{height:1em}</style></head><body>'+
    rendered.innerHTML+'</body></html>','.html','text/html;charset=utf-8');
}
$('saveas-markdown').onclick=saveAsMarkdown;
$('saveas-html').onclick=saveAsHtml;
$('saveas-workspace').onclick=()=>save(JSON.stringify(snapshot(),null,2),'.workspace.json','application/json');
$('openbutton').onclick=()=>$('fileInput').click();
$('savebutton').onclick=()=>$('menu').showModal();
$('browsersavebutton').onclick=()=>saveInBrowser();
$('readbutton').onclick=toggleReadMode;
$('more').onclick=()=>$('options').showModal();
$('newbutton').onclick=()=>{
  $('options').close();
  confirmAction('Start a new document?','This replaces the document and bookmarks saved in this browser.','Start new',()=>{
    if(reading)toggleReadMode();
    loadDocument({markdown:''});
  });
};
$('nightbutton').onclick=()=>{
  state($('nightbutton'),document.body.classList.toggle('nightmode'));
  if($('options').open)$('options').close();
};
$('spellbutton').onclick=()=>{
  const field=editor.getInputField();
  field.spellcheck=!field.spellcheck;
  state($('spellbutton'),field.spellcheck);
};
$('sharebutton').onclick=()=>{
  updateHash();$('options').close();notice('Share the document URL in the address bar');
};
document.querySelectorAll('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
}));
function layout(){
  if(narrow.matches){
    if(places.parentNode!==drawer)drawer.append(places);
    places.hidden=false;
  }else{
    if(drawer.open)drawer.close();
    if(places.parentNode===drawer)$('in').before(places);
    places.hidden=collapsed;
  }
  $('navigator').setAttribute('aria-expanded',narrow.matches?drawer.open:!collapsed);
  if(phone.matches)$('spellbutton').before($('nightbutton'));
  else $('nightSlot').append($('nightbutton'));
  if(!reading)editor.refresh();
  scrollReader(locationNow);
}
function showPlaces(keyboard){
  if(narrow.matches){
    drawer.showModal();$('navigator').setAttribute('aria-expanded','true');
  }else{collapsed=false;layout();}
  indicate();
  if(keyboard)$('find').focus();
  else (current||$('chapters').querySelector('button')||$('add')).focus();
}
function closePlaces(){
  if(drawer.open)drawer.close();
  else if(!narrow.matches){collapsed=true;layout();$('navigator').focus();}
}
drawer.addEventListener('close',()=>{if(narrow.matches)$('navigator').setAttribute('aria-expanded','false')});
$('navigator').onclick=()=>!narrow.matches&&!collapsed?closePlaces():showPlaces(false);
$('collapse').onclick=closePlaces;
$('add').onclick=$('quick').onclick=()=>editMark();
$('find').oninput=renderChapters;
places.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'&&$('find').value){
    e.preventDefault();$('find').value='';renderChapters();$('find').focus();
  }else if(e.key==='Escape'&&!drawer.open){
    e.preventDefault();focusWork();
  }else if(e.target===$('find')&&e.key==='Enter'){
    e.preventDefault();$('chapters').querySelector('button')?.click();
  }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    const items=Array.from(places.querySelectorAll('#find, .jump, #add'));
    const index=items.indexOf(e.target);
    items[Math.min(items.length-1,Math.max(0,index+(e.key==='ArrowDown'?1:-1)))].focus();
  }
});
document.addEventListener('keydown',e=>{
  if(e.isComposing||document.querySelector('dialog[open]'))return;
  const key=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&key==='s'){
    e.preventDefault();e.shiftKey?$('menu').showModal():saveInBrowser();
  }else if(e.altKey&&!e.ctrlKey&&!e.metaKey&&['j','b','r'].includes(key)){
    e.preventDefault();if(key==='j')showPlaces(true);else if(key==='b')editMark();else toggleReadMode();
  }
},true);
narrow.addEventListener('change',layout);
phone.addEventListener('change',layout);
window.addEventListener('resize',()=>{
  if(!reading)editor.refresh();
  scrollReader(locationNow);
});
window.addEventListener('beforeunload',e=>{
  if(dirty)saveInBrowser(true);
  if(dirty){e.preventDefault();e.returnValue=true;}
});
function start(){
  layout();
  let data={markdown:editor.getValue(),fileName:'handout.md'};
  try{
    const text=localStorage.getItem('content');
    if(text!==null){
      data={markdown:text};
      const stored=JSON.parse(localStorage.getItem(storageKey)||'null');
      if(validWorkspace(stored)&&stored.markdown===text)data=stored;
      status('Saved');
    }
  }catch{}
  let shared=false;
  if(location.hash){
    try{
      const raw=location.hash.slice(1).replace(/^view:/,'');
      data={markdown:decodeURIComponent(escape(RawDeflate.inflate(atob(raw))))};
      shared=true;
    }catch{}
  }
  loadDocument(data,false);
  const query=new URLSearchParams(location.search);
  if(query.get('dark')==='true')$('nightbutton').click();
  if((shared&&query.get('reading')!=='false')||query.get('reading')==='true')toggleReadMode();
  else if(!narrow.matches)editor.focus();
}
start();
