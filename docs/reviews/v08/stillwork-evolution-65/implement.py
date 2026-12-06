from pathlib import Path
import shutil, json, subprocess
ROOT=Path.cwd()
SRC=ROOT/'docs/studies/stillwork/refinement-37/demo'
DST=ROOT/'docs/studies/stillwork/refinement-38/demo'
ART=Path(__file__).resolve().parent
DST.mkdir(parents=True,exist_ok=True)
for path in SRC.iterdir():
    if path.is_file(): shutil.copy2(path,DST/path.name)
shutil.copytree(SRC.parent/'assets/fonts',DST.parent/'assets/fonts',dirs_exist_ok=True)
s=(SRC/'demo.js').read_text()
def replace(old,new,count=1):
    global s
    assert s.count(old)==count,(old[:90],s.count(old),count)
    s=s.replace(old,new)
replace("const histories = new Map(), dirtyNotes = new Set();","const histories = new Map(), dirtyNotes = new Set();\nlet lastNoteId = Math.max(0,...state.notes.map(n=>n.id));")
replace("clearTimeout(toastTimer);const box=$('#toast');box.replaceChildren();box.dataset.completed=String(completed);","const box=$('#toast');if(completed&&!action&&!box.hidden&&$('button',box))return;\n  clearTimeout(toastTimer);box.replaceChildren();box.dataset.completed=String(completed);")
old=s[s.index("  if(mode==='after'&&!state.tickets.length)return"):s.index("  const active=state.tickets.filter",s.index("function inbox()"))]
new="""  if(mode==='after'&&!state.tickets.length)return heading('New conversation','','')+
    '<section class="inbox-start" aria-label="New conversation"><form id="inbox-start-form" class="start-conversation"><div class="conversation-fields"><label class="entry-name">Name<input name="name" autocomplete="name" placeholder="Full name" value="'+esc(conversationEntry?.name||'')+'" required></label><label class="entry-email">Email<input name="email" type="email" autocomplete="email" placeholder="name@example.com" value="'+esc(conversationEntry?.email||'')+'"></label><label class="entry-subject">Subject<input name="subject" placeholder="Conversation subject" value="'+esc(conversationEntry?.subject||'')+'" required></label><label class="entry-message">Message or call note<textarea name="body" rows="8" placeholder="Write the message…" required>'+esc(conversationEntry?.body||'')+'</textarea></label></div><div class="entry-submit"><button class="btn primary" type="submit">Save</button></div></form></section>';
"""
replace(old,new)
replace('<div class="thread-person"><strong>\'+esc(t.name)+\'</strong><small>\'+esc(t.email)+\'</small></div>', '<button class="thread-person" id="view-contact" type="button" aria-haspopup="dialog" aria-label="View contact: \'+esc(t.name)+\'"><span><strong>\'+esc(t.name)+\'</strong><small>\'+esc(t.email)+\'</small></span>\'+icon(\'chevron\')+\'</button>')
replace('<p class="thread-contact"><strong class="thread-contact-name">\'+esc(t.name)+\'</strong>\'+esc(t.email)+\'</p><button id="edit-conversation"', '\'+linkedDocumentActions(t.id)+\'<button id="new-linked-note" type="button">New linked document</button>\'+(state.notes.length?\'<button id="link-existing-note" type="button">Link existing document…</button>\':\'\')+\'<button id="edit-conversation"')
replace("function bindThread() {\n  fitReply();", """function bindThread() {
  fitReply();
  $('#view-contact')?.addEventListener('click',()=>{
    const t=ticketById();if(!t)return;
    const actions=$('.thread-actions');if(actions)actions.open=false;
    $('#contact-name').textContent=t.name;$('#contact-email').textContent=t.email;
    $('#contact-dialog').showModal();
  });
  $$('[data-open-linked-note]').forEach(button=>button.addEventListener('click',()=>openDocument(Number(button.dataset.openLinkedNote))));
  $('#new-linked-note')?.addEventListener('click',()=>newNote(selectedTicket));
  $('#link-existing-note')?.addEventListener('click',openDocumentLink);
""")
replace("const n=noteById();\n  const rows=", "const n=noteById();\n  const linkedConversation=n&&state.tickets.find(t=>t.id===n.conversationId);\n  const rows=")
replace('<div><button type="button" id="export-notes">Export notes</button>', '<div>\'+(linkedConversation?\'<button type="button" id="open-linked-conversation">Open conversation</button><button type="button" id="unlink-conversation">Unlink conversation</button>\':\'\')+(n?\'<button type="button" id="delete-note">Delete document</button>\':\'\')+\'<button type="button" id="export-notes">Export notes</button>')
replace("function newNote() {\n  rememberWorkspacePosition();\n  notesQuery='';editorPreview=false;\n  const id=Math.max(0,...state.notes.map(n=>n.id),...savedNotes.map(n=>n.id))+1;state.notes.unshift({id,title:'Untitled',body:'',time:'Created just now'});selectedNote=id;detailOpen=true;dirtyNotes.add(id);persist();render();$('#note-title').focus();$('#note-title').select();\n}", """function newNote(conversationId = null) {
  rememberWorkspacePosition();
  notesQuery='';editorPreview=false;
  const conversation=state.tickets.find(t=>t.id===conversationId);
  const id=Math.max(lastNoteId,...state.notes.map(n=>n.id),...savedNotes.map(n=>n.id),...state.activity.filter(e=>e.kind==='document').map(e=>e.recordId))+1;lastNoteId=id;
  state.notes.unshift({id,title:conversation?.subject||'Untitled',body:'',time:'Created just now',...(conversation?{conversationId:conversation.id}:{})});
  selectedNote=id;detailOpen=true;scene='editor';dirtyNotes.add(id);persist();render();$('#note-title').focus();$('#note-title').select();
}""")
extra="""
function linkedDocumentActions(conversationId) {
  return state.notes.filter(n=>n.conversationId===conversationId).map(n=>'<button type="button" data-open-linked-note="'+n.id+'" aria-label="Open document: '+esc(n.title||'Untitled')+'">'+icon('note')+'<span>'+esc(n.title||'Untitled')+'</span></button>').join('');
}
function openDocument(id) {
  if(!state.notes.some(n=>n.id===id))return;
  selectedNote=id;notesQuery='';scene='editor';detailOpen=true;
  render();persist();
  (editorPreview?$('#document-preview'):$('#note-body'))?.focus({preventScroll:true});
}
function openLinkedConversation() {
  const t=state.tickets.find(item=>item.id===noteById()?.conversationId);if(!t)return;
  selectedTicket=t.id;inboxQuery='';inboxFilter=t.status==='archived'?'archived':'active';scene='inbox';detailOpen=true;
  render();$('#view-contact')?.focus({preventScroll:true});
}
function setNoteConversation(id,conversationId) {
  const n=state.notes.find(note=>note.id===id);if(!n)return false;
  const previous=n.conversationId;
  const assign=note=>{const result={...note};if(conversationId===undefined)delete result.conversationId;else result.conversationId=conversationId;return result;};
  const nextSaved=savedNotes.map(note=>note.id===id?assign(note):note);
  if(conversationId===undefined)delete n.conversationId;else n.conversationId=conversationId;
  if(!persist(nextSaved)){if(previous===undefined)delete n.conversationId;else n.conversationId=previous;return false;}
  savedNotes=nextSaved;return true;
}
function relationUndo(id,previous) {
  if(!setNoteConversation(id,previous)){toast('The document link was kept. Browser storage is unavailable.','Retry',()=>relationUndo(id,previous));return;}
  render();($('.notes-data-menu>summary')||$('#view-contact'))?.focus({preventScroll:true});
  toast('Document link restored.');
}
function openDocumentLink() {
  const t=ticketById();if(!t)return;
  $('.thread-actions').open=false;
  const form=$('#document-link-form');form.dataset.conversation=String(t.id);
  $('#link-document-title').textContent='Link document';
  $('#link-note').innerHTML=state.notes.map(n=>'<option value="'+n.id+'">'+esc(n.title||'Untitled')+(n.conversationId&&n.conversationId!==t.id?' — '+esc(state.tickets.find(x=>x.id===n.conversationId)?.name||''):'')+'</option>').join('');
  $('#document-link-error').hidden=true;
  $('#document-link-dialog').showModal();
}
$('#document-link-form').addEventListener('submit',event=>{
  event.preventDefault();
  const id=Number($('#link-note').value),conversationId=Number(event.currentTarget.dataset.conversation),n=state.notes.find(note=>note.id===id);
  if(!n)return;const previous=n.conversationId;
  if(!setNoteConversation(id,conversationId)){$('#document-link-error').hidden=false;return;}
  $('#document-link-dialog').close();openDocument(id);
  toast('Document linked.','Undo',()=>relationUndo(id,previous));
});
$('#cancel-document-link').addEventListener('click',()=>$('#document-link-dialog').close());
function unlinkConversation() {
  const n=noteById();if(!n||n.conversationId===undefined)return;
  const id=n.id,previous=n.conversationId;
  if(!setNoteConversation(id,undefined)){toast('The document link was kept. Browser storage is unavailable.');return;}
  render();$('.notes-data-menu>summary')?.focus({preventScroll:true});
  toast('Document unlinked.','Undo',()=>relationUndo(id,previous));
}
function deleteNote() {
  const n=noteById();if(!n)return;
  const id=n.id,index=state.notes.indexOf(n),savedIndex=savedNotes.findIndex(note=>note.id===id),saved=savedNotes[savedIndex],wasDirty=dirtyNotes.has(id),history=histories.get(id);
  const oldNotes=state.notes;
  state.notes=state.notes.filter(note=>note.id!==id);
  const nextSaved=savedNotes.filter(note=>note.id!==id),nextSelection=state.notes[Math.min(index,state.notes.length-1)]?.id??null;
  if(!persist(nextSaved,state.notes,nextSelection)){state.notes=oldNotes;toast('Document kept. Browser storage is unavailable.');return;}
  savedNotes=nextSaved;selectedNote=nextSelection;dirtyNotes.delete(id);histories.delete(id);detailOpen=selectedNote!==null;render();
  ($('#note-title')||$('#empty-new-note'))?.focus({preventScroll:true});
  const restoreDeleted=()=>{
    state.notes.splice(Math.min(index,state.notes.length),0,n);
    const restoredSaved=[...savedNotes];if(saved)restoredSaved.splice(Math.min(savedIndex,restoredSaved.length),0,saved);
    if(!persist(restoredSaved,state.notes,id)){state.notes=state.notes.filter(note=>note.id!==id);toast('Document could not be restored. Browser storage is unavailable.','Retry',restoreDeleted);return;}
    savedNotes=restoredSaved;selectedNote=id;if(wasDirty)dirtyNotes.add(id);if(history)histories.set(id,history);
    scene='editor';detailOpen=true;render();$('#note-title')?.focus({preventScroll:true});toast('Document restored.');
  };
  toast('Document deleted.','Undo',restoreDeleted);
}

"""
replace("function saveNote() {",extra+"function saveNote() {")
replace("downloadBackup({app:'stillwork-notes',version:1,exportedAt:new Date().toISOString(),notes:state.notes.map(n=>({...n}))},", "downloadBackup({app:'stillwork-notes',version:1,exportedAt:new Date().toISOString(),notes:state.notes.map(n=>({...n})),conversations:state.tickets.filter(t=>state.notes.some(n=>n.conversationId===t.id)).map(t=>({...t,replies:[...t.replies]}))},")
replace("typeof n.time==='string')","typeof n.time==='string'&&(n.conversationId===undefined||Number.isSafeInteger(n.conversationId)))")
old="return new Set(w.tickets.map(t=>t.id)).size===w.tickets.length&&w.tickets.every(t=>Number.isSafeInteger(t.id)&&['name','email','time','subject','preview','body','color','draft'].every(k=>typeof t[k]==='string')&&['open','waiting','archived'].includes(t.status)&&Array.isArray(t.replies)&&t.replies.every(r=>typeof r==='string')&&(t.archivedFrom===undefined||['open','waiting'].includes(t.archivedFrom)));"
new="return validTickets(w.tickets)&&validNoteLinks([...w.notes,...w.noteDrafts],w.tickets);"
replace(old,new)
replace("function validWorkspace(w){", """function validTickets(tickets){
  return Array.isArray(tickets)&&new Set(tickets.map(t=>t.id)).size===tickets.length&&tickets.every(t=>Number.isSafeInteger(t.id)&&['name','email','time','subject','preview','body','color','draft'].every(k=>typeof t[k]==='string')&&['open','waiting','archived'].includes(t.status)&&Array.isArray(t.replies)&&t.replies.every(r=>typeof r==='string')&&(t.archivedFrom===undefined||['open','waiting'].includes(t.archivedFrom)));
}
function validNoteLinks(notes,tickets){
  return notes.every(n=>n.conversationId===undefined||tickets.some(t=>t.id===n.conversationId));
}
function validWorkspace(w){""")
replace("if(p.app==='stillwork-notes'&&validNotes(p.notes)){\n      pendingBackup={kind:'notes',notes:p.notes.map(n=>({id:n.id,title:n.title,body:n.body,time:n.time}))};", """if(p.app==='stillwork-notes'&&validNotes(p.notes)&&validTickets(p.conversations||[])&&validNoteLinks(p.notes,p.conversations||[])){
      pendingBackup={kind:'notes',notes:p.notes.map(n=>({...n})),conversations:(p.conversations||[]).map(t=>({...t,replies:[...t.replies]}))};""")
replace("$('#notes-import-scope').textContent='This will replace the notes saved in this browser.';","$('#notes-import-scope').textContent=p.conversations?.length?'This will replace the notes and their '+p.conversations.length+' linked conversations. Other conversations are kept.':'This will replace the notes saved in this browser.';")
replace("if(next.kind==='notes'){\n    if(!persist(next.notes,next.notes,next.notes[0]?.id??null)){toast('Notes were not imported. Browser storage is unavailable.');return;}", """if(next.kind==='notes'){
    const previousTickets=state.tickets;
    state.tickets=[...state.tickets.filter(t=>!next.conversations.some(c=>c.id===t.id)),...next.conversations];
    if(!persist(next.notes,next.notes,next.notes[0]?.id??null)){state.tickets=previousTickets;toast('Notes were not imported. Browser storage is unavailable.');return;}""")
replace("function bindEditor() {\n  syncEditorPreview();", """function bindEditor() {
  syncEditorPreview();
  $('#open-linked-conversation')?.addEventListener('click',openLinkedConversation);
  $('#unlink-conversation')?.addEventListener('click',unlinkConversation);
  $('#delete-note')?.addEventListener('click',deleteNote);""")
# A linked example now contains an explicit piece of personal work.
replace("&&!state.activity.some(e=>e.recordId===t.id&&e.kind!=='document')","&&!state.notes.some(n=>n.conversationId===t.id)&&!state.activity.some(e=>e.recordId===t.id&&e.kind!=='document')",2)
replace("&&!dirtyNotes.has(n.id)&&!state.activity.some(e=>e.recordId===n.id&&e.kind==='document')","&&n.conversationId===undefined&&!dirtyNotes.has(n.id)&&!state.activity.some(e=>e.recordId===n.id&&e.kind==='document')",2)
(DST/'demo.js').write_text(s)

html=(SRC/'index.html').read_text().replace('experience.css?v=56','experience.css?v=65').replace('demo.js?v=56','demo.js?v=65')
html=html.replace('</body>','''<dialog id="contact-dialog" class="work-dialog" aria-labelledby="contact-name"><form method="dialog"><div class="contact-title"><h2 id="contact-name"></h2><button class="btn contact-close" value="close" aria-label="Close contact"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12 M18 6 6 18"/></svg></button></div><p id="contact-email"></p></form></dialog>
<dialog id="document-link-dialog" class="work-dialog" aria-labelledby="link-document-title"><form id="document-link-form"><h2 id="link-document-title">Link document</h2><label for="link-note">Document</label><select id="link-note" name="note"></select><p id="document-link-error" role="status" hidden>Link not saved. Browser storage is unavailable.</p><div class="dialog-actions"><button class="btn" type="button" id="cancel-document-link">Cancel</button><button class="btn primary" type="submit">Link document</button></div></form></dialog>
</body>''')
(DST/'index.html').write_text(html)
css=(SRC/'experience.css').read_text()
route=(ART/'entry-direction-a.css').read_text()
route=route.replace(".mode-after .start-conversation{max-width:1160px}",".mode-after .start-conversation{max-width:1160px;background:linear-gradient(to right,#284f45 280px,#fffef9 280px);border-top:3px solid #284f45}")
route=route.replace("position:relative;background:#fffef9;border-top:3px solid #284f45","position:relative;background:transparent")
route=route.replace('.mode-after .start-conversation .conversation-fields:before{content:"";grid-column:1;grid-row:1/4;background:#284f45}', '')
css+='\n'+route+'\n'+(ART/'evolution-controls.css').read_text()
(DST/'experience.css').write_text(css)
sw=(SRC/'sw.js').read_text().replace('stillwork-experience-56-candidate','stillwork-evolution-65').replace('demo.js?v=56','demo.js?v=65').replace('experience.css?v=56','experience.css?v=65')
(DST/'sw.js').write_text(sw)
check=subprocess.run(['node','--check',str(DST/'demo.js')],capture_output=True,text=True)
print(check.stdout+check.stderr)
assert check.returncode==0
print('STILLWORK65_IMPLEMENTED')
