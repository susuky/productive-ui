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
const out = $('out'), rail = $('navigator'), search = $('filter');
const small = matchMedia('(max-width:990px)');
const fileMenu = $('menu'), promptBox = $('markDialog');
const storageKey = 'markdown-editor.workspace';
let chapters = [], markers = [], blocks = [];
let reading = false, loading = false, dirty = false, saved = false;
let place = {line:0, ch:0}, rawText = '', lineEnding = '\n';
let expectedScroll = -1, expectedEditorScroll = -1, activeChapter;
let noticeTimer, storeTimer, selectedMark, markOperation, markPoint;
const editorInput = editor.getInputField();
editorInput.setAttribute('aria-label', 'Markdown source');
editorInput.spellcheck = true;

function announce(message) {
  clearTimeout(noticeTimer);
  $('notice').textContent = message;
  noticeTimer = setTimeout(() => $('notice').textContent = '', 3200);
}

function element(tag, text, cls) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function icon(name) {
  const el = element('i', name, 'material-icons');
  el.setAttribute('aria-hidden','true');
  return el;
}

// Use the exact token stream that produces the preview, including Setext,
// nested headings and language fences. Each rendered block knows its source.
const formattedCodeLines = new Set();
function setOutput(source) {
  const env = {};
  const tokens = md.parse(source, env);
  const codeLines = new Set();
  for (const token of tokens) {
    if (token.type==='fence' || token.type==='code_block') {
      for (let i=token.map[0]; i<token.map[1]; i++) codeLines.add(i);
    }
    if (!token.map || token.hidden || token.type === 'inline') continue;
    if (token.nesting === 1 || token.type === 'hr' || token.type === 'fence') {
      token.attrPush(['data-source-line', String(token.map[0])]);
    }
    if (token.type === 'heading_open') token.attrPush(['data-chapter', token.tag.slice(1)]);
  }
  editor.operation(()=>{
    for (const handle of formattedCodeLines) {
      const n=editor.getLineNumber(handle);
      if (n!=null && codeLines.has(n)) codeLines.delete(n);
      else {
        if (n!=null) editor.removeLineClass(handle,'text','literalCode');
        formattedCodeLines.delete(handle);
      }
    }
    for (const n of codeLines) formattedCodeLines.add(editor.addLineClass(n,'text','literalCode'));
  });
  out.innerHTML = md.renderer.render(tokens, md.options, env);
  emojify.run(out);
  for (const li of out.querySelectorAll('li')) {
    const first = li.firstChild;
    if (!first || first.nodeType !== 3 || !/^\[[x ]\]\s/i.test(first.data)) continue;
    const checkbox = element('input');
    checkbox.type = 'checkbox';
    checkbox.disabled = true;
    checkbox.checked = first.data[1].toLowerCase() === 'x';
    first.deleteData(0, 3);
    li.style.listStyleType = 'none';
    li.prepend(checkbox);
  }
  blocks = Array.from(out.querySelectorAll('[data-source-line]'), node => ({
    line: Number(node.dataset.sourceLine), node: node.tagName === 'CODE' ? node.parentElement : node
  }));
  chapters = blocks.filter(b => b.node.hasAttribute('data-chapter')).map(({node,line}) => {
    const label = node.cloneNode(true);
    for (const img of label.querySelectorAll('img')) img.replaceWith(img.alt || img.title || '');
    return {line, node, level:Number(node.dataset.chapter), title:label.textContent.trim().replace(/\s+/g,' ') || 'Untitled'};
  });
  document.title = out.querySelector('h1')?.textContent.trim() || 'Markdown Editor';
  expectedScroll = out.scrollTop;
}

function preceding(list,line) {
  let lo=0, hi=list.length;
  while (lo < hi) {
    const mid = (lo+hi) >> 1;
    if (list[mid].line <= line) lo=mid+1;
    else hi=mid;
  }
  return list[lo-1];
}
function blockTop(node) {
  return node.getBoundingClientRect().top - out.getBoundingClientRect().top + out.scrollTop;
}
function previewTo(line, flash=false) {
  if (out.clientHeight === 0) return;
  const target = preceding(blocks,line)?.node;
  out.scrollTop = target ? blockTop(target) - 28 : 0;
  expectedScroll = out.scrollTop;
  if (flash && target) {
    out.querySelector('.land')?.classList.remove('land');
    target.classList.add('land');
  }
}
function editorTo(pos) {
  editor.setCursor(pos);
  editor.scrollTo(0, Math.max(0, editor.charCoords(pos,'local').top - 32));
  expectedEditorScroll = editor.getScrollInfo().top;
}
function highlight() {
  const active = preceding(chapters,place.line);
  if (activeChapter !== active) {
    activeChapter?.button?.removeAttribute('aria-current');
    activeChapter = active;
    if (active?.button) {
      active.button.setAttribute('aria-current','location');
      if (!rail.hidden && !rail.contains(document.activeElement)) active.button.scrollIntoView({block:'nearest'});
    }
  }
  for (const m of markers) {
    const p=m.anchor?.find();
    if (p && p.line===place.line && p.ch===place.ch) m.button?.setAttribute('aria-current','location');
    else m.button?.removeAttribute('aria-current');
  }
}
function remember(pos) {
  place = {line:pos.line,ch:pos.ch};
  highlight();
  clearTimeout(storeTimer);
  if (saved && !dirty) storeTimer = setTimeout(storePlace,250);
}
function focusPage() {
  if (reading) out.focus({preventScroll:true});
  else editor.focus();
}
function jump(pos) {
  if (!pos) return;
  if (search.value) {search.value=''; drawNav();}
  if (small.matches) setRail(false,false);
  if (!reading) editorTo(pos);
  remember(pos);
  previewTo(place.line,true);
  focusPage();
}

function drawNav() {
  const term = search.value.toLocaleLowerCase().trim();
  const matches = title => title.toLocaleLowerCase().includes(term);
  const nav = $('chapters'), list = $('bookmarks');
  const previousTop = nav.scrollTop;
  nav.replaceChildren();
  list.replaceChildren();
  const levels = [];
  for (const chapter of chapters) {
    const {title,level,line} = chapter;
    while (levels.length && levels.at(-1)>=level) levels.pop();
    const depth = levels.length;
    levels.push(level);
    chapter.button=null;
    if (!matches(title)) continue;
    const btn = element('button');
    btn.dataset.level=level;
    btn.style.setProperty('--depth',depth);
    btn.title = title+' · Line '+(line+1);
    btn.setAttribute('aria-label',title+', heading '+level+', line '+(line+1));
    btn.append(element('span',title),element('small','L'+(line+1)));
    btn.onclick=()=>jump({line,ch:0});
    chapter.button=btn;
    nav.append(btn);
  }
  $('count').textContent = nav.childElementCount;
  if (!nav.firstChild) nav.append(element('p',term ? 'No matching chapters' : 'Add a Markdown heading to start your outline.'));
  nav.scrollTop=previousTop;
  for (const marker of markers) {
    marker.button=null;
    if (!matches(marker.name)) continue;
    const pos = marker.anchor?.find();
    const row = element('div',null,'mark');
    const btn = element('button',null,'jump');
    const label = element('span',marker.name);
    const context = pos ? 'Line '+(pos.line+1)+' · Col '+(pos.ch+1) : 'Set new location';
    label.append(element('small',context));
    btn.append(icon('bookmark'),label);
    btn.title = marker.name+' · '+context;
    btn.onclick=()=>pos ? jump(pos) : editMark('Reattach',marker);
    row.append(btn);
    marker.button=btn;
    for (const [action,symbol] of [['Rename','edit'],['Remove','delete']]) {
      const tool = element('button',null,'manage '+action.toLowerCase());
      tool.append(icon(symbol));
      tool.title=action+' bookmark “'+marker.name+'”';
      tool.setAttribute('aria-label',tool.title);
      tool.onclick=()=>editMark(action,marker);
      row.append(tool);
    }
    list.append(row);
  }
  $('markCount').textContent = list.childElementCount || '';
  if (!list.firstChild) list.append(element('p',term ? 'No matching bookmarks' : 'Save a place to return to later.'));
  activeChapter = null;
  highlight();
}

function editMark(operation, marker=null) {
  markOperation=operation;
  selectedMark=marker;
  markPoint = operation==='Add' || operation==='Reattach' ? {...place} : marker.anchor?.find();
  const title = operation+' bookmark';
  const name = $('markName');
  const field = operation==='Rename' || operation==='Add';
  $('markTitle').textContent = title;
  $('location').textContent = !field ? marker.name : markPoint ?
    'Line '+(markPoint.line+1)+' · '+(preceding(chapters,markPoint.line)?.title || 'Document start') : 'Location removed';
  $('field').hidden=!field;
  name.disabled=!field;
  name.value = marker?.name || '';
  name.placeholder = preceding(chapters,place.line)?.title || 'Bookmark name';
  name.setCustomValidity('');
  $('confirm').classList.toggle('remove',operation==='Remove');
  $('confirm').textContent = operation==='Rename'?'Save name':title;
  promptBox.showModal();
  if (field) name.select(); else $('cancel').focus();
}
function createMark(name,pos) {
  return {name, anchor:pos ? editor.setBookmark(pos,{insertLeft:true}) : null};
}
$('markName').oninput = e => e.target.setCustomValidity(e.target.value.trim()?'':'Enter a bookmark name.');
$('cancel').onclick=()=>promptBox.close();
$('markForm').onsubmit=e=>{
  e.preventDefault();
  const index = markers.indexOf(selectedMark);
  const name = $('markName').value.trim();
  switch(markOperation) {
    case 'Add':
      selectedMark=createMark(name,markPoint);
      markers.push(selectedMark);
      break;
    case 'Rename': selectedMark.name=name; break;
    case 'Remove':
      selectedMark.anchor?.clear();
      markers.splice(index,1);
      break;
    case 'Reattach': selectedMark.anchor=editor.setBookmark(markPoint,{insertLeft:true}); break;
  }
  promptBox.close();
  search.value='';
  drawNav();
  const target = markOperation==='Remove' ? markers[Math.min(index,markers.length-1)] : selectedMark;
  if (!rail.hidden) (target?.button || $('addMark')).focus();
  else focusPage();
  saveInBrowser(markOperation==='Remove'?'Bookmark removed':'Bookmark saved');
};
$('addMark').onclick=$('quickMark').onclick=()=>editMark('Add');
search.oninput=drawNav;

function setRail(visible, focus=true) {
  rail.hidden=!visible;
  const modal=small.matches && visible;
  $('shade').hidden=!modal;
  document.querySelector('main').inert=modal;
  $('navbar').inert=modal;
  $('navToggle').setAttribute('aria-expanded',visible);
  if (!reading && !small.matches) editor.refresh();
  if (visible) {
    activeChapter?.button?.scrollIntoView({block:'nearest'});
    if (focus) {
      const control=small.matches ? (activeChapter?.button || $('navClose')) : search;
      control.focus();
    }
  } else if (focus) $('navToggle').focus();
}
$('navToggle').onclick=()=>setRail(rail.hidden);
$('shade').onclick=$('navClose').onclick=()=>setRail(false);
small.onchange=()=>setRail(!small.matches,false);

function renderMode() {
  document.body.classList.toggle('reading',reading);
  $('readbutton').setAttribute('aria-pressed',reading);
  $('readbutton').querySelector('span').textContent=reading?'Edit':'Read';
  $('readbutton').querySelector('i').textContent=reading?'edit':'chrome_reader_mode';
  $('readbutton').title=reading?'Return to editor (Alt+R)':'Reading mode (Alt+R)';
}
function toggleReadMode() {
  if (small.matches) setRail(false,false);
  reading=!reading;
  renderMode();
  if (!reading) {
    editor.refresh();
    editorTo(place);
  }
  previewTo(place.line);
  focusPage();
  storePlace();
}
function toggleNightMode() {
  const dark=document.body.classList.toggle('nightmode');
  $('nightbutton').setAttribute('aria-pressed',dark);
}
function toggleSpellCheck() {
  editorInput.spellcheck=!editorInput.spellcheck;
  $('spellbutton').setAttribute('aria-pressed',editorInput.spellcheck);
  document.body.classList.toggle('no-spellcheck',!editorInput.spellcheck);
}
$('nightbutton').onclick=toggleNightMode;
$('spellbutton').onclick=toggleSpellCheck;
$('readbutton').onclick=toggleReadMode;
$('sharebutton').onclick=()=>{updateHash(); announce('Share link ready in the address bar');};

function update() {
  if (loading) return;
  for (const m of markers) {
    if (m.lost) {
      m.anchor?.clear();
      m.anchor=null;
      delete m.lost;
    }
  }
  dirty=true;
  $('saveState').textContent='Unsaved';
  setOutput(editor.getValue());
  place=editor.getCursor();
  drawNav();
  previewTo(place.line);
}
editor.on('beforeChange',(cm,change)=>{
  if (loading || change.from.line===change.to.line) return;
  for (const marker of markers) {
    const pos=marker.anchor?.find();
    if (pos && pos.line>=change.from.line && pos.line<change.to.line &&
        (pos.line>change.from.line || change.from.ch===0) && change.text.length===1 && !change.text[0]) {
      marker.lost=true;
    }
  }
});
editor.on('change',update);
editor.on('cursorActivity',()=>{
  if (loading || reading) return;
  const cursor=editor.getCursor();
  const previous=preceding(chapters,place.line);
  remember(cursor);
  if (previous!==activeChapter) previewTo(cursor.line);
});
editor.on('scroll',()=>{
  if (loading || reading) return;
  const scroll=editor.getScrollInfo();
  if (Math.abs(scroll.top-expectedEditorScroll)<1) return;
  expectedEditorScroll=scroll.top;
  const cursor=editor.getCursor();
  const caret=editor.charCoords(cursor,'local');
  if (caret.bottom>=scroll.top && caret.top<=scroll.top+scroll.clientHeight) {
    remember(cursor);
    return;
  }
  const line=editor.lineAtHeight(scroll.top+36,'local');
  remember({line,ch:0});
  previewTo(line);
});
out.addEventListener('scroll',()=>{
  if (loading || Math.abs(out.scrollTop-expectedScroll)<1) return;
  expectedScroll=out.scrollTop;
  // The last block to cross the reading margin is the user's current place.
  let lo=0, hi=blocks.length;
  while (lo<hi) {
    const mid=(lo+hi)>>1;
    if (blockTop(blocks[mid].node)<=out.scrollTop+44) lo=mid+1;
    else hi=mid;
  }
  const target=blocks[Math.max(0,lo-1)];
  if (target) remember({line:target.line,ch:0});
});



// CodeMirror normalizes line endings. Retain file bytes represented by text
// (including a BOM, mixed line separators, and a trailing newline) on export.
function sourceText() {
  const text=editor.getValue();
  if (text===rawText.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')) return rawText;
  return (rawText.startsWith('\uFEFF')?'\uFEFF':'')+text.replace(/\n/g,lineEnding);
}

function workspace() {
  return {
    format:'markdown-editor', version:1, markdown:sourceText(),
    bookmarks:markers.map(marker=>{
      const pos=marker.anchor?.find();
      return {name:marker.name,line:pos?.line ?? null,ch:pos?.ch ?? null};
    }),
    position:{line:place.line,ch:place.ch},reading
  };
}
function isWorkspace(data) {
  if (data?.format!=='markdown-editor' || data.version!==1 || typeof data.markdown!=='string' || !Array.isArray(data.bookmarks)) return false;
  const lines=data.markdown.replace(/^\uFEFF/,'').split(/\r\n?|\n/);
  const valid=p=>p && Number.isInteger(p.line) && p.line>=0 && p.line<lines.length &&
    Number.isInteger(p.ch) && p.ch>=0 && p.ch<=lines[p.line].length;
  return valid(data.position) && typeof data.reading==='boolean' &&
    data.bookmarks.every(m=>typeof m?.name==='string' && m.name.trim() && (valid(m) || (m.line===null && m.ch===null)));
}
function saveInBrowser(message='Saved in this browser') {
  try {
    const state=workspace();
    localStorage.setItem('content',state.markdown);
    localStorage.setItem(storageKey,JSON.stringify(state));
    saved=true;
    dirty=false;
    $('saveState').textContent='Saved';
    announce(message);
  } catch {
    dirty=true;
    $('saveState').textContent='Unsaved';
    announce('Browser save failed. Download a workspace to keep your changes.');
  }
}
function storePlace() {
  if (!saved || dirty || loading) return;
  try {
    const state=workspace();
    if (localStorage.getItem('content')===state.markdown) localStorage.setItem(storageKey,JSON.stringify(state));
  } catch { announce('Could not save your position.'); }
}

function loadDocument(text, state=null, stored=false) {
  loading=true;
  clearTimeout(storeTimer);
  markers.forEach(m=>m.anchor?.clear());
  rawText=text;
  lineEnding=text.match(/\r\n?|\n/)?.[0] || '\n';
  editor.setValue(text.replace(/^\uFEFF/,''));
  editor.clearHistory();
  search.value='';
  markers=(state?.bookmarks || []).map(m=>createMark(m.name,m.line===null ? null : {line:m.line,ch:m.ch}));
  place=state?.position || {line:0,ch:0};
  reading=!!state?.reading;
  renderMode();
  saved=stored;
  dirty=false;
  $('saveState').textContent=stored?'Saved':'';
  setOutput(editor.getValue());
  drawNav();
  if (!reading) {
    editor.refresh();
    editorTo(place);
  }
  previewTo(place.line);
  loading=false;
}
function savedWorkspace(text) {
  try {
    const data=JSON.parse(localStorage.getItem(storageKey));
    if (data?.markdown===text && isWorkspace(data)) return data;
  } catch {}
  return null;
}
async function openFile(file) {
  if (!file) return;
  try {
    const text=new TextDecoder('utf-8',{ignoreBOM:true}).decode(await file.arrayBuffer());
    const json=/\.json$/i.test(file.name);
    const data=json ? JSON.parse(text.replace(/^\uFEFF/,'')) : savedWorkspace(text);
    if (json && !isWorkspace(data)) throw new Error('Invalid workspace');
    if (dirty && !confirm('Open this file and discard unsaved changes?')) return;
    if (location.hash) history.replaceState(null,'',location.pathname+location.search);
    loadDocument(json?data.markdown:text,data);
    announce(json?'Workspace opened':'Document opened');
  } catch {
    announce('Could not open this file. Choose Markdown or a valid workspace.');
  }
}
$('fileInput').onchange=e=>{
  openFile(e.target.files[0]);
  e.target.value='';
};
$('openbutton').onclick=()=>$('fileInput').click();
$('browsersavebutton').onclick=()=>saveInBrowser();
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>{
  if (!e.dataTransfer.files.length) return;
  e.preventDefault();
  e.stopPropagation();
  openFile(e.dataTransfer.files[0]);
},true);

function save(code, suffix, type) {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([code],{type:type+';charset=utf-8'}));
  link.download=(document.title.replace(/[<>:"/\\|?*\u0000-\u001F]/g,'').trim().slice(0,100) || 'Document')+suffix;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  fileMenu.close();
}
function saveAsMarkdown() {save(sourceText(),'.md','text/markdown');}
function saveAsHtml() {
  const clean=out.cloneNode(true);
  for (const node of clean.querySelectorAll('[data-source-line]')) {
    node.removeAttribute('data-source-line');
    node.removeAttribute('data-chapter');
  }
  clean.querySelector('.land')?.classList.remove('land');
  for (const node of clean.querySelectorAll('[class=""]')) node.removeAttribute('class');
  save('<!doctype html>\n<meta charset="utf-8">\n'+clean.innerHTML,'.html','text/html');
}
function showMenu() {fileMenu.showModal();}
$('savebutton').onclick=showMenu;
$('close-menu').onclick=()=>fileMenu.close();
$('saveas-markdown').onclick=saveAsMarkdown;
$('saveas-html').onclick=saveAsHtml;
$('saveas-workspace').onclick=()=>save(JSON.stringify(workspace(),null,2),'.workspace.json','application/json');

function toggleTools(show) {
  $('tools').classList.toggle('open',show);
  $('more').setAttribute('aria-expanded',show);
  if (show) $('openbutton').focus();
}
$('more').onclick=()=>toggleTools(!$('tools').classList.contains('open'));
document.addEventListener('click',event=>{
  if (!event.target.closest('#more') && $('tools').classList.contains('open')) toggleTools(false);
});
document.addEventListener('keydown',event=>{
  if (fileMenu.open || promptBox.open) return;
  const key=event.key.toLowerCase();
  const inRail=rail.contains(event.target);
  if (key==='tab' && inRail && small.matches) {
    const controls=rail.querySelectorAll('input,button');
    if (event.shiftKey && event.target===controls[0]) controls[controls.length-1].focus();
    else if (!event.shiftKey && event.target===controls[controls.length-1]) controls[0].focus();
    else return;
  } else if (key==='escape') {
    if ($('tools').classList.contains('open')) {
      toggleTools(false);
      $('more').focus();
    } else if (inRail && search.value) {
      search.value='';
      drawNav();
      search.focus();
    } else if (small.matches && !rail.hidden) setRail(false);
    else if (inRail) focusPage();
    else return;
  } else if ((event.ctrlKey || event.metaKey) && key==='s') {
    if (event.shiftKey) showMenu(); else saveInBrowser();
  } else if (event.altKey && key==='o') {
    setRail(true,false);
    search.focus();
    search.select();
  } else if (event.altKey && key==='b') editMark('Add');
  else if (event.altKey && key==='r') toggleReadMode();
  else if (inRail && ['arrowdown','arrowup','home','end'].includes(key)) {
    if (event.target===search && ['home','end'].includes(key)) return;
    const options=Array.from(rail.querySelectorAll('#chapters button,.jump'));
    if (!options.length) return;
    const i=options.indexOf(event.target);
    const n=key==='home'?0:key==='end'?options.length-1:
      key==='arrowdown'?(i+1)%options.length:i<1?options.length-1:i-1;
    options[n].focus();
  } else if (event.target===search && key==='enter') {
    rail.querySelector('#chapters button,.jump')?.click();
  } else return;
  event.preventDefault();
  event.stopPropagation();
},true);

function start() {
  setRail(!small.matches,false);
  let previous=null;
  try {previous=localStorage.getItem('content');} catch {}
  let source=previous ?? editor.getValue();
  const params=new URLSearchParams(location.search);
  let state=savedWorkspace(source);
  if (location.hash) {
    try {
      source=decodeURIComponent(escape(RawDeflate.inflate(atob(location.hash.slice(1).replace(/^view:/,'')))));
      state={reading:true};
      previous=null;
    } catch { announce('Could not open this link.'); }
  }
  if (params.has('reading')) state={...state,reading:params.get('reading')==='true'};
  if (params.get('dark')==='true') toggleNightMode();
  loadDocument(source,state,previous!==null);
  if (!small.matches) focusPage();
}
window.addEventListener('pagehide',storePlace);
window.addEventListener('beforeunload',event=>{
  if (dirty) {
    event.preventDefault();
    event.returnValue='You have unsaved changes.';
  }
});
start();

