'use strict';

const $ = id => document.getElementById(id);
const out = $('out'), nav = $('navigator'), drawerMode = matchMedia('(max-width: 959px)');
const storeKey = 'markdown-editor.workspace.v1';
let chapters = [], anchors = [], marks = [], reading = false, loading = false;
let original = '', originalLF = '', lineEnding = '\n', current = {line:0,ch:0};
let lastReadTop = 0, wantedEditorTop = null, active = null, noticeTimer, draftTimer;
let draftStarted = false, selectedMark = null, returnTo, request = 0;

document.querySelectorAll('button i').forEach(icon => icon.setAttribute('aria-hidden','true'));
editor.getInputField().setAttribute('aria-label','Edit Markdown');
editor.getInputField().setAttribute('spellcheck','false');
editor.getScrollerElement().tabIndex = 0;
editor.getScrollerElement().setAttribute('aria-label','Markdown source');


function elem(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text != null) el.textContent = text;
  return el;
}
function button(label, icon, action) {
  const el = elem('button','');
  el.setAttribute('aria-label', label);
  el.title = label;
  if (icon) {
    const symbol = elem('i','',icon);
    symbol.setAttribute('aria-hidden','true');
    el.append(symbol);
  }
  el.onclick = action;
  return el;
}
function notify(text, action, handler) {
  const box = $('notice'), btn = box.querySelector('button');
  box.firstElementChild.textContent = text;
  box.hidden = false;
  btn.hidden = !action;
  btn.textContent = action || '';
  btn.onclick = () => { box.hidden = true; handler(); };
  clearTimeout(noticeTimer);
  if (action !== 'Retry') noticeTimer = setTimeout(()=>box.hidden = true,action ? 8000 : 2600);
}
function markdownText() {
  const text = editor.getValue();
  return text === originalLF ? original : text.replace(/\n/g,lineEnding);
}
function exportHTML() {
  const clone = out.cloneNode(true);
  clone.querySelectorAll('[data-source]').forEach(n => n.removeAttribute('data-source'));
  return clone.innerHTML;
}

// Use the very same token stream to render both panes. A fence is one block,
// regardless of the number of example headings in its contents.
function render() {
  const env = {};
  const source = editor.getValue().replace(/<equation>([\s\S]*?)<\/equation>/gi,(_,formula) =>
    '<img alt="' + md.utils.escapeHtml(formula) + '" src="https://latex.codecogs.com/png.latex?' + encodeURIComponent(formula) + '" />');
  const tokens = md.parse(source,env);
  for (const t of tokens) {
    if (!t.map || t.hidden || t.nesting < 0) continue;
    if (t.tag && !['li','tr','th','td'].includes(t.tag)) {
      t.attrPush(['data-source',String(t.map[0])]);
    }
  }
  out.innerHTML = md.renderer.render(tokens,md.options,env);
  emojify.run(out);
  out.innerHTML = render_tasklist(out.innerHTML);
  for (const box of out.querySelectorAll('li > input[type=checkbox]')) {
    box.setAttribute('aria-label',box.parentNode.textContent.trim());
  }
  anchors = Array.from(out.querySelectorAll('[data-source]'),node => ({node,line:+node.dataset.source}));
  chapters = anchors.filter(a => /^H[1-6]$/.test(a.node.tagName)).map(a => {
    const copy = a.node.cloneNode(true);
    copy.querySelectorAll('img').forEach(img=>img.replaceWith(img.alt || img.title || ''));
    return {...a,level:+a.node.tagName[1],title:copy.textContent.trim() || 'Untitled'};
  });
  let chapter, headingIndex = 0;
  for (const block of anchors) {
    if (/^H[1-6]$/.test(block.node.tagName)) chapter = chapters[headingIndex++];
    else if (chapter && block.node.tagName === 'P' && !chapter.sample) chapter.sample = block.node.textContent.trim();
  }
  const title = chapters.find(c=>c.level===1)?.title || 'Markdown Editor';
  if (document.title !== title) document.title = title;
  drawChapters();
  drawMarks();
}
function chapterAt(line) {
  let found = null;
  for (const c of chapters) {
    if (c.line > line) break;
    found = c;
  }
  return found;
}
function drawChapters() {
  const list = $('chapters');
  const counts = new Map();
  for (const c of chapters) counts.set(c.title,(counts.get(c.title)||0)+1);
  const rows = chapters.map((c,index)=>{
    const line = c.line + 1;
    const jump = button(c.title + ', line ' + line,null,()=>go({line:c.line,ch:0}));
    jump.removeAttribute('aria-label');
    jump.className = 'jump' + (c.level === 1 ? ' root' : '');
    jump.style.setProperty('--indent',c.level-1);
    const title = elem('span','',c.title);
    if (counts.get(c.title)>1) {
      const sample = c.sample;
      if (sample) title.append(elem('small','',sample.length>65 ? sample.slice(0,62)+'…' : sample));
    }
    jump.append(title,elem('span','ln',line));
    c.button = jump;
    return jump;
  });
  $('count').textContent = rows.length;
  list.replaceChildren(...rows);
  if (!rows.length) list.append(elem('p','empty','Start a line with # and a space to add a chapter.'));
  active = null;
  highlight();
}
function highlight() {
  const match = chapterAt(current.line);
  if (match !== active) {
    active?.button.removeAttribute('aria-current');
    active = match;
    if (match) {
      match.button.setAttribute('aria-current','location');
      if (!nav.hidden && !nav.contains(document.activeElement)) match.button.scrollIntoView({block:'nearest'});
    }
  }
  for (const m of marks) {
    if (!m.jump) continue;
    const p = markPoint(m);
    if (p.line === current.line && p.ch === current.ch) m.jump.setAttribute('aria-current','location');
    else m.jump.removeAttribute('aria-current');
  }
}
function markPoint(m) {
  return m.anchor.find() || m.last;
}
function makeMark(name,p) {
  return {name,last:p,anchor:editor.setBookmark(p)};
}
function drawMarks() {
  const list = $('marks');
  list.replaceChildren();
  if (!marks.length) {
    const empty = button('Bookmark this position','bookmark_border',()=>nameMark());
    empty.className = 'empty';
    empty.append('Bookmark this position');
    list.append(empty);
    return;
  }
  for (const m of marks) {
    const row = elem('div','record');
    const line = markPoint(m).line + 1;
    m.jump = button(m.name+', line '+line,'bookmark',()=>go(markPoint(m)));
    m.jump.removeAttribute('aria-label');
    m.jump.className = 'jump';
    const label = elem('span','',m.name);
    label.append(elem('small','','Line '+line));
    m.jump.append(label);
    m.rename = button('Rename '+m.name,'edit',()=>nameMark(m));
    const remove = button('Remove '+m.name,'delete',()=>removeMark(m));
    row.append(m.jump,m.rename,remove);
    list.append(row);
  }
  highlight();
}
function removeMark(m) {
  const index = marks.indexOf(m);
  marks.splice(index,1);
  drawMarks();
  persist();
  (marks[Math.min(index, marks.length-1)]?.jump || $('pin')).focus();
  notify('Removed “'+m.name+'”','Undo',()=>{
    marks.splice(index,0,m);
    drawMarks();
    persist();
    m.jump.focus();
  });
}
function nameMark(mark = null) {
  selectedMark = mark;
  returnTo = document.activeElement;
  const p = mark ? markPoint(mark) : current;
  const chapter = chapterAt(p.line);
  $('where').textContent = 'Line '+(p.line+1)+(chapter?' · '+chapter.title:'');
  $('name-title').textContent = mark?'Rename bookmark':'Add bookmark';
  $('commit').textContent = mark?'Save name':'Add bookmark';
  $('name').value = mark?.name ?? '';
  $('name').placeholder = chapter?.title || 'Name this position';
  $('naming').showModal();
  $('name').select();
}
$('bookmark-form').onsubmit = e => {
  e.preventDefault();
  const name = $('name').value.trim();
  if (!name) return;
  const mark = selectedMark || makeMark(name,current);
  if (selectedMark) mark.name = name;
  else marks.push(mark);
  $('naming').close();
  drawMarks();
  if (persist()) notify((selectedMark?'Renamed to ':'Bookmarked as ')+name);
  if (selectedMark) mark.rename.focus();
  else if (!nav.hidden && nav.contains(returnTo)) mark.jump.focus();
  else focusDocument();
};
$('pin').onclick = $('add').onclick = ()=>nameMark();

// All document movement uses a source position. Pixel offsets only matter
// within the current layout, and are recalculated after a view change.
function placePreview(line) {
  let target = null;
  for (const block of anchors) {
    if (block.line <= line && (!target || block.line > target.line)) target = block;
  }
  out.scrollTop = target ? out.scrollTop + target.node.getBoundingClientRect().top - out.getBoundingClientRect().top - 20 : 0;
  lastReadTop = out.scrollTop;
}
function revealEditor() {
  const top = editor.cursorCoords(current,'local').top;
  editor.scrollTo(null,Math.max(0,top-26));
  wantedEditorTop = editor.getScrollInfo().top;
}
function focusDocument() {
  if (reading) out.focus({preventScroll:true});
  else editor.focus();
}
function go(p) {
  if (drawerMode.matches) toggleNav(false);
  current = {line:p.line,ch:p.ch};
  editor.setCursor(current);
  focusDocument();
  if (!reading) revealEditor();
  placePreview(current.line);
  highlight();
  schedule();
}
function switchView(next) {
  if (drawerMode.matches && !nav.hidden) toggleNav(false);
  reading = next;
  document.body.classList.toggle('reading',reading);
  $('readbutton').setAttribute('aria-pressed',String(reading));
  $('readbutton').setAttribute('aria-label',reading?'Edit Markdown':'Read document');
  $('readbutton').title = (reading?'Edit Markdown':'Read document')+' (Alt+R)';
  $('readbutton').firstElementChild.textContent = reading?'edit':'chrome_reader_mode';
  $('readbutton').lastElementChild.textContent = reading?'Edit':'Read';
  if (!reading) {
    editor.refresh();
    const old = editor.getCursor();
    if (old.line !== current.line || old.ch !== current.ch) editor.setCursor(current);
    revealEditor();
  }
  placePreview(current.line);
  focusDocument();
  highlight();
  schedule();
}
function toggleNav(open,focus=false) {
  nav.hidden = !open;
  $('navtoggle').setAttribute('aria-expanded',String(open));
  const modal = drawerMode.matches && open;
  $('shade').hidden = !modal;
  document.querySelector('main').inert = modal;
  $('navbar').inert = modal;
  if (!drawerMode.matches && !reading) editor.refresh();
  if (open && focus && $('notice').querySelector('button').hidden) $('notice').hidden = true;
  if (!drawerMode.matches && !loading) {
    if (!reading) revealEditor();
    placePreview(current.line);
  }
  if (open && focus) (active?.button || $('pin')).focus();
  else if (!open && focus) $('navtoggle').focus();
}
$('navtoggle').onclick = ()=>toggleNav(nav.hidden,true);
$('shade').onclick = $('dismiss').onclick = ()=>toggleNav(false,true);
$('readbutton').onclick = ()=>switchView(!reading);
drawerMode.onchange = ()=>toggleNav(!drawerMode.matches);
window.addEventListener('resize',()=>{
  if (!reading) { editor.refresh(); revealEditor(); }
  placePreview(current.line);
});
nav.addEventListener('keydown',e=>{
  if (!['ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
  e.preventDefault();
  const rows = [...nav.querySelectorAll('.jump')];
  if (!rows.length) return;
  const i = rows.indexOf(e.target);
  const next = e.key==='Home'?0:e.key==='End'?rows.length-1:i+(e.key==='ArrowDown'?1:-1);
  rows[Math.max(0,Math.min(rows.length-1,next))].focus();
});
out.onscroll = ()=>{
  if (!reading || loading || out.scrollTop===lastReadTop) return;
  lastReadTop = out.scrollTop;
  let best = 0;
  const edge = out.getBoundingClientRect().top+40;
  for (const a of anchors) {
    if (a.node.getBoundingClientRect().top <= edge) best = a.line;
  }
  current = {line:best,ch:0};
  highlight();
  schedule();
};
editor.on('cursorActivity',()=>{
  if (loading || reading) return;
  current = editor.getCursor();
  highlight();
  schedule();
});
editor.on('scroll',()=>{
  if (loading || reading) return;
  const info = editor.getScrollInfo();
  if (wantedEditorTop === info.top) return;
  const pos = editor.cursorCoords(current,'local');
  if (pos.bottom >= info.top && pos.top < info.top+info.clientHeight) return;
  current = {line:editor.lineAtHeight(info.top+25,'local'),ch:0};
  schedule();
  highlight();
  placePreview(current.line);
});
editor.on('change',(cm,change)=>{
  if (loading) return;
  current = editor.getCursor();
  for (const m of marks) {
    if (!m.anchor.find()) m.anchor = editor.setBookmark(change.from);
    m.last = m.anchor.find();
  }
  render();
  placePreview(current.line);
  draftStarted = true;
  schedule();
});

function workspace() {
  return {
    format:'markdown-editor',version:1,
    markdown:markdownText(),
    bookmarks:marks.map(m=>({name:m.name,...markPoint(m)})),
    position:{line:current.line,ch:current.ch},
    reading,night:document.body.classList.contains('nightmode')
  };
}
function parseWorkspace(text) {
  const data = JSON.parse(text);
  if (data.format !== 'markdown-editor' || data.version !== 1 || typeof data.markdown !== 'string' || !Array.isArray(data.bookmarks)) throw Error();
  const lines = data.markdown.split(/\r\n?|\n/);
  const valid = p => p && Number.isInteger(p.line) && Number.isInteger(p.ch) &&
    p.line >= 0 && p.line < lines.length && p.ch >= 0 && p.ch <= lines[p.line].length;
  if (!data.bookmarks.every(m => valid(m) && typeof m.name==='string' && m.name.trim()) || !valid(data.position)) throw Error();
  return data;
}
function persist(explicit=false) {
  draftStarted = true;
  clearTimeout(draftTimer);
  try {
    const data = workspace();
    localStorage.setItem(storeKey,JSON.stringify(data));
    if (explicit) localStorage.setItem('content',data.markdown);
    return true;
  } catch {
    notify('Browser save failed. Download a workspace or retry.','Retry',saveInBrowser);
    return false;
  }
}
function saveInBrowser() {
  if (persist(true)) notify('Document and bookmarks saved in this browser');
}
function schedule() {
  if (!loading && draftStarted) {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(()=>persist(),240);
  }
}
window.addEventListener('pagehide',()=>{if (draftStarted) persist();});
document.addEventListener('visibilitychange',()=>{if(document.hidden && draftStarted) persist();});
function night(on) {
  document.body.classList.toggle('nightmode',on);
  $('nightbutton').setAttribute('aria-pressed',String(on));
  schedule();
}
function load(data) {
  loading = true;
  clearTimeout(draftTimer);
  for (const m of marks) m.anchor.clear();
  marks = [];
  original = data.markdown;
  lineEnding = original.match(/\r\n?|\n/)?.[0] || '\n';
  editor.setValue(original);
  originalLF = editor.getValue();
  editor.clearHistory();
  marks = (data.bookmarks || []).map(m=>makeMark(m.name,{line:m.line,ch:m.ch}));
  current = data.position || {line:0,ch:0};
  editor.setCursor(current);
  if (data.night !== undefined) night(!!data.night);
  render();
  switchView(!!data.reading);
  loading = false;
}
async function openFile(file) {
  if (!file) return;
  const id = ++request;
  let data;
  try {
    const text = new TextDecoder('utf-8',{ignoreBOM:true}).decode(await file.arrayBuffer());
    if (id !== request) return;
    data = /\.json$/i.test(file.name) ? parseWorkspace(text) : {markdown:text};
  } catch {
    notify('Could not open this file. Choose a Markdown or workspace file.');
    return;
  }
  if (location.hash) history.replaceState(null,'',location.href.split('#')[0]);
  $('notice').hidden = true;
  load(data);
  persist();
}
$('openbutton').onclick = ()=>$('fileInput').click();
$('fileInput').onchange = e=>{ openFile(e.target.files[0]); e.target.value=''; };
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>{
  if (e.dataTransfer.files.length) {
    e.preventDefault(); e.stopPropagation();
    openFile(e.dataTransfer.files[0]);
  }
},true);
function showMenu() { $('menu').showModal(); }
function hideMenu() { $('menu').close(); }
$('savebutton').onclick = showMenu;
$('browsersavebutton').onclick = saveInBrowser;
$('saveas-workspace').onclick = ()=>{
  save(JSON.stringify(workspace(),null,2),'markdown.workspace.json');
  hideMenu();
};
$('more').onclick = ()=>$('options').showModal();
$('nightbutton').onclick = ()=>{
  night(!document.body.classList.contains('nightmode'));
  $('options').close();
};
$('spellbutton').onclick = ()=>{
  const enabled = editor.getOption('mode') !== 'spell-checker';
  editor.setOption('mode',enabled?'spell-checker':'gfm');
  $('spellbutton').setAttribute('aria-pressed',String(enabled));
  $('options').close();
};
$('sharebutton').onclick = ()=>{
  updateHash();
  $('options').close();
  notify('Copy the document link from the address bar.');
};
for (const dlg of document.querySelectorAll('dialog')) {
  dlg.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>dlg.close());
  dlg.onclick = e=>{
    if (e.target===dlg) {
      const r = dlg.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dlg.close();
    }
  };
}
document.addEventListener('keydown',e=>{
  if (e.isComposing || document.querySelector('dialog[open]')) return;
  const key = e.key.toLowerCase();
  if (key==='escape' && !nav.hidden && (drawerMode.matches || nav.contains(e.target))) {
    e.preventDefault();
    toggleNav(false,true);
  } else if (e.altKey && !e.ctrlKey && !e.metaKey && ['c','b','r'].includes(key)) {
    e.preventDefault();
    e.stopPropagation();
    if (key==='c') toggleNav(!nav.contains(e.target),true);
    if (key==='b') nameMark();
    if (key==='r') switchView(!reading);
  } else if ((e.ctrlKey || e.metaKey) && key==='s') {
    e.preventDefault();
    if (e.shiftKey) showMenu();
    else saveInBrowser();
  }
},true);
function start() {
  let data = null;
  if (location.hash) {
    try {
      const encoded = location.hash.slice(1).replace(/^view:/,'');
      data = {markdown:decodeURIComponent(escape(RawDeflate.inflate(atob(encoded)))),reading:true};
    } catch {}
  }
  if (!data) {
    try {
      const saved = localStorage.getItem(storeKey);
      if (saved) data = parseWorkspace(saved);
      draftStarted = !!data;
    } catch {}
  }
  if (!data) {
    let source;
    try { source = localStorage.getItem('content'); } catch {}
    data = {markdown:source ?? editor.getValue()};
    draftStarted = source != null;
  }
  const params = new URLSearchParams(location.search);
  if (params.has('dark')) data.night = params.get('dark')==='true';
  if (params.has('reading')) data.reading = params.get('reading')==='true';
  loading = true;
  toggleNav(!drawerMode.matches);
  load(data);
}
start();
