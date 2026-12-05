from pathlib import Path
from datetime import datetime, timezone
import json
repo=Path('/home/nvidia/ping/productive-ui')
raw=repo/'evidence/v08/home-25-followup'
path=repo/'docs/demo/demo.js'
s=path.read_text()
def once(old,new):
    global s
    assert s.count(old)==1,(old[:120],s.count(old))
    s=s.replace(old,new,1)
def function(name,new):
    global s
    start=s.index('function '+name+'(')
    end=s.find('\nfunction ',start+1)
    assert end>start,name
    s=s[:start]+new.rstrip()+'\n'+s[end:]
once("let inboxQuery = '', inboxFilter = 'active', detailOpen = false;","let inboxQuery = '', inboxFilter = 'active', detailOpen = false, notesQuery = '';")
function('persist',r"""
function workspaceSnapshot(notes = savedNotes, working = state.notes, selection = selectedNote) {
  const noteDrafts=working.filter(n=>{const saved=notes.find(item=>item.id===n.id);return !saved||saved.title!==n.title||saved.body!==n.body;}).map(n=>({...n}));
  return {tickets:state.tickets,notes,noteDrafts,noteOrder:working.map(n=>n.id),selectedNote:selection};
}
function persist(notes = savedNotes, working = state.notes, selection = selectedNote) {
  try { localStorage.setItem(storageKey,JSON.stringify(workspaceSnapshot(notes,working,selection))); return true; }
  catch (_) { return false; }
}
""")
function('editor',r"""
function editor() {
  const n=noteById();
  const rows=state.notes.map(note=>'<button class="note-row '+(note.id===selectedNote?'selected':'')+'" data-note="'+note.id+'" data-record aria-pressed="'+(note.id===selectedNote)+'"><strong>'+esc(note.title||'Untitled')+'</strong><small>'+esc(dirtyNotes.has(note.id)?'Draft':note.time)+'</small><p>'+esc(noteExcerpt(note.body))+'</p></button>').join('');
  return heading('Documents','Create, organize, and manage your documents in your personal workspace.','<button class="btn" id="new-note">'+icon('plus')+'New</button><button class="btn primary" id="save-note"'+(!n?' disabled':'')+'>'+icon('check')+'<span class="save-label">'+(dirtyNotes.has(n?.id)?'Save':'Saved')+'</span></button><details class="notes-data-menu"><summary aria-label="Document actions" title="Document actions">•••</summary><div><button type="button" id="export-notes">Export notes</button><button type="button" id="import-notes">Import notes</button></div></details>',state.notes.length+' notes')+
    banner('A home for your ideas','Capture your thoughts, bring your notes together, and keep your team on the same page.')+
    '<div class="editor-workspace '+(detailOpen?'mobile-detail':'')+'" data-workspace data-role="workspace-content"><section class="notes-panel" aria-label="Documents"><div class="notes-list-head"><label class="note-search">'+icon('search')+'<span class="visually-hidden">Search notes</span><input type="search" id="notes-search" placeholder="Search notes" value="'+esc(notesQuery)+'"></label></div>'+rows+'<p class="notes-empty" hidden>No notes found.</p></section><section class="editor-panel" aria-label="Document editor">'+(n?'<div class="document-tools"><button class="btn mobile-back" id="back-notes" aria-label="Back to documents">'+icon('arrow')+'</button><button class="icon-btn" data-format="heading" aria-label="Insert heading" title="Heading"><strong>H</strong></button><span class="separator"></span><button class="icon-btn" data-format="bold" aria-label="Make selection bold" title="Bold"><strong>B</strong></button><button class="icon-btn" data-format="italic" aria-label="Make selection italic" title="Italic"><em>I</em></button><button class="icon-btn" data-format="list" aria-label="Insert list" title="List">'+icon('list')+'</button><span class="separator"></span><button class="icon-btn" id="undo-edit" aria-label="Undo edit" title="Undo">'+icon('undo')+'</button><details class="outline-menu"><summary aria-label="Document outline" title="Document outline">'+icon('list')+'</summary><div class="outline-menu-items">'+outline(n.body)+'</div></details></div><div class="document-content"><label class="visually-hidden" for="note-title">Document title</label><textarea class="document-title" id="note-title" rows="1" placeholder="Untitled">'+esc(n.title)+'</textarea><label class="visually-hidden" for="note-body">Document text</label><textarea class="document-text" id="note-body"'+(editorPreview?' hidden':'')+' spellcheck="false" placeholder="Start writing…">'+esc(n.body)+'</textarea><article class="document-preview" id="document-preview" aria-label="Document preview"'+(editorPreview?'':' hidden')+'>'+renderMarkdown(n.body)+'</article></div><div class="document-status"><span id="word-count">'+words(n.body)+' words · Markdown</span><button type="button" class="preview-toggle" id="preview-note" aria-controls="document-preview" aria-pressed="'+editorPreview+'">'+(editorPreview?'Write':'Preview')+'</button><span class="'+(dirtyNotes.has(n.id)?'':'saved')+'" id="save-state">'+(dirtyNotes.has(n.id)?'Unsaved changes':'Saved')+'</span></div>':'<div class="empty"><strong>Create your first note</strong><button class="btn" id="empty-new-note">New document</button></div>')+'</section><aside class="outline" aria-label="Document outline"><strong>On this page</strong><div id="outline-links">'+outline(n?.body||'')+'</div></aside></div>';
}
function filterNotes() {
  const query=notesQuery.trim().toLocaleLowerCase();
  let count=0;
  for(const row of $$('[data-note]')){
    const note=state.notes.find(n=>n.id===Number(row.dataset.note));
    const matches=!query||(note.title+'\n'+note.body).toLocaleLowerCase().includes(query);
    row.hidden=!matches;if(matches)count++;
  }
  $('.notes-empty').hidden=!query||count>0;
}
""")
function('placeDocumentMeta',r"""
function placeDocumentMeta(){
  const status=$('.document-status'),details=$('.notes-data-menu'),menu=$('.notes-data-menu>div');
  if(!menu)return;
  const compact=mode==='after'&&detailOpen&&matchMedia('(max-width:760px)').matches;
  const phoneList=mode==='after'&&!detailOpen&&matchMedia('(max-width:760px)').matches;
  document.body.classList.toggle('compact-document',compact);
  const create=$('#new-note'),actions=$('.heading-actions'),listHead=$('.notes-list-head');
  if(phoneList)listHead.append(create,details);
  else {actions.append(details);if(!compact)actions.insertBefore(create,$('#save-note'));}
  syncDocumentOutline();
  if(!status)return;
  const preview=$('#preview-note'),words=$('#word-count'),saved=$('#save-state');
  if(mode==='after'){menu.prepend(preview);menu.append(words,saved);status.hidden=true;}
  else{status.append(words,preview,saved);status.hidden=false;}
  const tools=$('.document-tools'),back=$('#back-notes'),undo=$('#undo-edit');
  if(compact){
    $('.workspace-heading').prepend(back);
    actions.prepend(undo);
    menu.prepend(create);
    menu.insertBefore(tools,preview);
  }else{
    tools.prepend(back);
    tools.insertBefore(undo,$('.outline-menu'));
    $('.editor-panel').prepend(tools);
  }
}
function syncDocumentOutline(){
  const show=mode==='before'||/^#{1,3} /m.test(noteById()?.body||'');
  $('.editor-workspace')?.classList.toggle('without-outline',!show);
  const outline=$('.outline'),menu=$('.outline-menu');
  if(outline)outline.hidden=!show;
  if(menu)menu.hidden=!show;
}
""")
once("function words(s){return s.trim()?s.trim().split(/\\s+/).length:0;}","const wordSegmenter=new Intl.Segmenter(undefined,{granularity:'word'});\nfunction words(s){let count=0;for(const part of wordSegmenter.segment(s))if(part.isWordLike)count++;return count;}")
once("$('#word-count').textContent=words(n.body)+' words · Markdown';$('#outline-links').innerHTML=outline(n.body);$('.outline-menu-items').innerHTML=outline(n.body);bindOutline();","$('#word-count').textContent=words(n.body)+' words · Markdown';$('#outline-links').innerHTML=outline(n.body);$('.outline-menu-items').innerHTML=outline(n.body);syncDocumentOutline();bindOutline();")
once("function newNote() {","function newNote() {\n  notesQuery='';")
start=s.index('function exportNotes(){');end=s.index('function bindEditor()',start)
s=s[:start]+r"""
function downloadBackup(payload,prefix,message){
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=prefix+'-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast(message);
}
function exportNotes(){
  downloadBackup({app:'stillwork-notes',version:1,exportedAt:new Date().toISOString(),notes:state.notes.map(n=>({...n}))},'stillwork-notes','Notes exported.');
  $('.notes-data-menu').open=false;
}
function exportWorkspace(){
  downloadBackup({app:'stillwork-workspace',version:1,exportedAt:new Date().toISOString(),workspace:workspaceSnapshot()},'stillwork-workspace','Workspace exported.');
  $('.demo-options').open=false;
}
function validNotes(notes){
  return Array.isArray(notes)&&notes.every(n=>Number.isSafeInteger(n.id)&&typeof n.title==='string'&&typeof n.body==='string'&&typeof n.time==='string')&&new Set(notes.map(n=>n.id)).size===notes.length;
}
function validWorkspace(w){
  if(!w||!validNotes(w.notes)||!validNotes(w.noteDrafts)||!Array.isArray(w.noteOrder)||!w.noteOrder.every(Number.isSafeInteger)||new Set(w.noteOrder).size!==w.noteOrder.length||!Array.isArray(w.tickets))return false;
  const ids=new Set([...w.notes,...w.noteDrafts].map(n=>n.id));
  if(w.noteOrder.length!==ids.size||!w.noteOrder.every(id=>ids.has(id))||(w.selectedNote!==null&&!ids.has(w.selectedNote)))return false;
  return new Set(w.tickets.map(t=>t.id)).size===w.tickets.length&&w.tickets.every(t=>Number.isSafeInteger(t.id)&&['name','email','time','subject','preview','body','color','draft'].every(k=>typeof t[k]==='string')&&['open','waiting','archived'].includes(t.status)&&Array.isArray(t.replies)&&t.replies.every(r=>typeof r==='string')&&(t.archivedFrom===undefined||['open','waiting'].includes(t.archivedFrom)));
}
let pendingBackup=null;
async function readNotesImport(file){
  if(!file)return;
  try{
    const p=JSON.parse(await file.text());
    if(p?.version!==1)throw new Error('format');
    if(p.app==='stillwork-notes'&&validNotes(p.notes)){
      pendingBackup={kind:'notes',notes:p.notes.map(n=>({id:n.id,title:n.title,body:n.body,time:n.time}))};
      $('#notes-import-title').textContent='Import notes?';
      $('#notes-import-description').textContent=p.notes.length+' notes from '+file.name;
      $('#notes-import-scope').textContent='This will replace the notes saved in this browser.';
      $('#confirm-notes-import').textContent='Import notes';
    }else if(p.app==='stillwork-workspace'&&validWorkspace(p.workspace)){
      pendingBackup={kind:'workspace',workspace:p.workspace};
      $('#notes-import-title').textContent='Import workspace?';
      $('#notes-import-description').textContent=p.workspace.tickets.length+' conversations and '+p.workspace.noteOrder.length+' notes from '+file.name;
      $('#notes-import-scope').textContent='This will replace conversations, replies, notes and drafts saved in this browser.';
      $('#confirm-notes-import').textContent='Import workspace';
    }else throw new Error('format');
    $('#notes-import-dialog').showModal();
  }catch{pendingBackup=null;toast('Choose a Stillwork workspace or notes backup.');}
  finally{$('#notes-import-file').value='';}
}
$('#notes-import-file').addEventListener('change',e=>readNotesImport(e.target.files[0]));
$('#notes-import-dialog').addEventListener('close',()=>{
  const dialog=$('#notes-import-dialog');
  if(dialog.returnValue!=='import'||!pendingBackup){pendingBackup=null;return;}
  const next=pendingBackup;pendingBackup=null;
  if(next.kind==='notes'){
    if(!persist(next.notes,next.notes,next.notes[0]?.id??null)){toast('Notes were not imported. Browser storage is unavailable.');return;}
    state.notes=next.notes;savedNotes=next.notes.map(n=>({...n}));selectedNote=next.notes[0]?.id??null;histories.clear();dirtyNotes.clear();scene='editor';
  }else{
    const w=next.workspace;
    try{localStorage.setItem(storageKey,JSON.stringify(w));}catch{toast('Workspace was not imported. Browser storage is unavailable.');return;}
    state={...w,tickets:w.tickets.map(t=>({...t,replies:[...t.replies]}))};
    savedNotes=w.notes.map(n=>({...n}));
    const recovered=new Map([...savedNotes,...w.noteDrafts].map(n=>[n.id,{...n}]));
    state.notes=w.noteOrder.map(id=>recovered.get(id));
    selectedNote=w.selectedNote;
    selectedTicket=state.tickets.find(t=>t.status!=='archived')?.id??null;
    histories.clear();dirtyNotes.clear();
    for(const n of w.noteDrafts){
      const saved=savedNotes.find(item=>item.id===n.id);
      if(!saved||saved.title!==n.title||saved.body!==n.body){dirtyNotes.add(n.id);histories.set(n.id,[{title:saved?.title??'Untitled',body:saved?.body??''}]);}
    }
    inboxQuery='';inboxFilter='active';undoArchive=null;scene='inbox';
  }
  notesQuery='';positions.clear();renderedScene=null;editorPreview=false;detailOpen=false;render();
  toast(next.kind==='notes'?'Imported '+next.notes.length+' notes.':'Workspace imported.');
});
""" +s[end:]
once("function bindEditor() {\n  syncEditorPreview();","function bindEditor() {\n  syncEditorPreview();\n  filterNotes();\n  $('#notes-search').addEventListener('input',e=>{notesQuery=e.target.value;filterNotes();});")
once("$('#reply-text')?.addEventListener('input',e=>{const t=ticketById();t.draft=e.target.value;","$('#reply-text')?.addEventListener('input',e=>{fitReply();const t=ticketById();t.draft=e.target.value;")
once("function bindThread() {","function fitReply(){\n  const field=$('#reply-text');if(!field)return;\n  if(mode!=='after'){field.style.removeProperty('height');return;}\n  field.style.height='auto';field.style.height=Math.min(field.scrollHeight,Math.max(54,Math.min(320,innerHeight*.34)))+'px';\n}\nfunction bindThread() {\n  fitReply();")
once("if(scene==='editor'){fitDocumentTitle();placeDocumentMeta();}});","if(scene==='editor'){fitDocumentTitle();placeDocumentMeta();}\n  if(scene==='inbox')fitReply();});")
once("inboxQuery='';inboxFilter='active';detailOpen=false;histories.clear();","inboxQuery='';inboxFilter='active';notesQuery='';detailOpen=false;histories.clear();")
once("$('#reset-data').addEventListener('click',","$('#export-workspace').addEventListener('click',exportWorkspace);\n$('#import-workspace').addEventListener('click',()=>{$('.demo-options').open=false;$('#notes-import-file').click();});\n$('#reset-data').addEventListener('click',")
html=(repo/'docs/demo/index.html').read_text()
assert html.count('<button id="reset-data" type="button">')==1
html=html.replace('<button id="reset-data" type="button">','<button id="export-workspace" type="button">Export workspace</button><button id="import-workspace" type="button">Import backup</button><button id="reset-data" type="button">',1)
html=html.replace('<p>This will replace the notes saved in this browser.</p>','<p id="notes-import-scope">This will replace the notes saved in this browser.</p>',1).replace('?v=24','?v=25')
css=(repo/'docs/demo/v08.css').read_text()+r"""

/* Working space follows the content; secondary actions stay in their menu. */
.mode-after .editor-workspace.without-outline{grid-template-columns:255px minmax(0,1fr)}
.outline[hidden],.outline-menu[hidden],.note-row[hidden],.notes-empty[hidden]{display:none!important}
.notes-list-head{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:6px;padding:8px 12px;background:#f4f6fa;border-bottom:1px solid #dce3ed}
.note-search{display:flex;align-items:center;gap:8px;flex:1;min-width:0;color:#68788d}
.note-search>.icon{flex:0 0 16px;width:16px;height:16px}
.note-search input{width:100%;min-width:0;min-height:44px;padding:8px 0;border:0;outline-offset:2px;background:transparent;color:#253951;font:inherit;font-size:14px}
.note-search input::placeholder{color:#68788d;opacity:1}
.notes-list-head>.btn{flex:0 0 auto;padding-inline:10px}
.notes-list-head>.notes-data-menu{flex:0 0 44px}
.notes-empty{margin:18px 16px;color:#68788d;font-size:14px}
.mode-before .notes-list-head{display:none}
.mode-after .table-wrap th:first-child,.mode-after .table-wrap td:first-child{position:sticky;left:0;z-index:1;background:#fff;box-shadow:1px 0 #e0e6ee}
.mode-after .table-wrap th:first-child{z-index:2;background:#f5f7fa}
@media(max-width:1180px){
 .mode-after .editor-workspace.without-outline{grid-template-columns:225px minmax(0,1fr)}
}
@media(max-width:760px){
 body.mode-after[data-scene="editor"]:not(.compact-document) .workspace-heading{display:none}
 .notes-list-head{padding:6px 14px;min-height:56px}
 .notes-list-head .notes-data-menu>div{right:0;width:min(340px,calc(100vw - 28px));max-height:calc(100svh - 130px)}
}
"""
sw=(repo/'docs/demo/sw.js').read_text().replace('stillwork-offline-home-24','stillwork-offline-home-25').replace('?v=24','?v=25')
path.write_text(s)
(repo/'docs/demo/index.html').write_text(html)
(repo/'docs/demo/v08.css').write_text(css)
(repo/'docs/demo/sw.js').write_text(sw)
(raw/'implementation-start.json').write_text(json.dumps({'createdAt':datetime.now(timezone.utc).isoformat(),'baseline':'Home 24 at main 30618517','changes':['whole workspace backup including saved baselines and recovered drafts','search within note titles and complete text','one phone notes-list row','conditional document outline','content-sized reply composer','language-aware word counting','sticky date column']},indent=2)+'\n')
print('HOME25_SOURCE_WRITTEN')
