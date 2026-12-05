from pathlib import Path
from datetime import datetime, timezone
import json, shutil, difflib
repo = Path('/home/nvidia/ping/productive-ui')
out = repo/'docs/reviews/v08/release-checks/home-24'
raw = repo/'evidence/v08/home-24-followup'
out.mkdir(parents=True, exist_ok=True)
raw.mkdir(parents=True, exist_ok=True)
owned = ['docs/demo/demo.js','docs/demo/v08.css','docs/demo/index.html','docs/demo/sw.js']
for version in ['source-before','source-after']:
    for rel in owned:
        target=out/version/rel
        assert not target.exists(), str(target)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(repo/rel,target)
p=out/'source-after/docs/demo/demo.js'
s=p.read_text()
old="let savedNotes = state.notes.map(n=>({...n}));"
new="""let savedNotes = state.notes.map(n=>({...n}));
const recoveredDrafts = Array.isArray(state.noteDrafts) ? state.noteDrafts : [];
const recoveredSelection = state.selectedNote;
const recoveredNotes = new Map([...savedNotes,...recoveredDrafts].map(n=>[n.id,{...n}]));
const recoveredOrder = Array.isArray(state.noteOrder) ? state.noteOrder : [...recoveredNotes.keys()];
state.notes = [...recoveredOrder.filter(id=>recoveredNotes.has(id)).map(id=>recoveredNotes.get(id)),...Array.from(recoveredNotes.values()).filter(n=>!recoveredOrder.includes(n.id))];"""
assert s.count(old)==1;s=s.replace(old,new)
s=s.replace("let selectedNote = state.notes[0]?.id ?? null;","let selectedNote = state.notes.some(n=>n.id===recoveredSelection) ? recoveredSelection : state.notes[0]?.id ?? null;")
old="const histories = new Map(), dirtyNotes = new Set();"
new=old+"""
for(const n of recoveredDrafts){
  const saved=savedNotes.find(item=>item.id===n.id);
  if(!saved||saved.title!==n.title||saved.body!==n.body){
    dirtyNotes.add(n.id);
    histories.set(n.id,[{title:saved?.title??'Untitled',body:saved?.body??''}]);
  }
}"""
assert s.count(old)==1;s=s.replace(old,new)
old="""function persist(notes = savedNotes) {
  try { localStorage.setItem(storageKey,JSON.stringify({tickets:state.tickets,notes})); return true; }
  catch (_) { return false; }
}"""
new="""function persist(notes = savedNotes, working = state.notes, selection = selectedNote) {
  const noteDrafts=working.filter(n=>{const saved=notes.find(item=>item.id===n.id);return !saved||saved.title!==n.title||saved.body!==n.body;}).map(n=>({...n}));
  try { localStorage.setItem(storageKey,JSON.stringify({tickets:state.tickets,notes,noteDrafts,noteOrder:working.map(n=>n.id),selectedNote:selection})); return true; }
  catch (_) { return false; }
}"""
assert s.count(old)==1;s=s.replace(old,new)
s=s.replace("  document.body.dataset.scene=scene;","  document.body.dataset.scene=scene;\n  document.body.classList.toggle('compact-document',mode==='after'&&scene==='editor'&&detailOpen&&matchMedia('(max-width:760px)').matches);")
start=s.index('function placeDocumentMeta(){')
end=s.index('\nfunction fitDocumentTitle()',start)
s=s[:start]+"""function placeDocumentMeta(){
  const status=$('.document-status'),menu=$('.notes-data-menu>div');if(!status||!menu)return;
  const preview=$('#preview-note'),words=$('#word-count'),saved=$('#save-state');
  const compact=mode==='after'&&detailOpen&&matchMedia('(max-width:760px)').matches;
  document.body.classList.toggle('compact-document',compact);
  if(mode==='after'){menu.prepend(preview);menu.append(words,saved);status.hidden=true;}
  else{status.append(words,preview,saved);status.hidden=false;}
  const tools=$('.document-tools'),back=$('#back-notes'),undo=$('#undo-edit'),create=$('#new-note'),actions=$('.heading-actions');
  if(compact){
    $('.workspace-heading').prepend(back);
    actions.prepend(undo);
    menu.prepend(create);
    menu.insertBefore(tools,preview);
  }else{
    tools.prepend(back);
    tools.insertBefore(undo,$('.outline-menu'));
    actions.insertBefore(create,$('#save-note'));
    $('.editor-panel').prepend(tools);
  }
}""" +s[end:]
s=s.replace("  if(dirty)dirtyNotes.add(n.id);else dirtyNotes.delete(n.id);\n  $('#save-state')","  if(dirty)dirtyNotes.add(n.id);else dirtyNotes.delete(n.id);\n  const kept=persist();\n  $('#save-state').title=kept?'Draft kept on this device':'Changes are only in this tab';\n  $('#save-state')")
s=s.replace("detailOpen=true;dirtyNotes.add(id);render();","detailOpen=true;dirtyNotes.add(id);persist();render();")
s=s.replace("  if(!persist(next)){toast('Notes were not imported.","  if(!persist(next,next,next[0]?.id??null)){toast('Notes were not imported.")
s=s.replace("selectedNote=Number(b.dataset.note);detailOpen=true;render();","selectedNote=Number(b.dataset.note);detailOpen=true;persist();render();")
s=s.replace("  if(scene==='editor')fitDocumentTitle();});","  if(scene==='editor'){fitDocumentTitle();placeDocumentMeta();}});")
s=s.replace("const stored=persist(nextNotes);if(stored)savedNotes=nextNotes;","const stored=persist(nextNotes,nextNotes,nextNotes[0]?.id??null);if(stored)savedNotes=nextNotes;")
p.write_text(s)
css=out/'source-after/docs/demo/v08.css'
css.write_text(css.read_text()+"""
/* On a phone, writing owns the viewport and document actions share one bar. */
@media(max-width:760px){
 .mode-after.compact-document .demo-bar{display:none}
 .mode-after.compact-document .workspace-heading{min-height:56px;padding:6px 12px;gap:8px}
 .mode-after.compact-document .workspace-heading>#back-notes{display:inline-flex;flex:none;margin:0}
 .mode-after.compact-document .heading-actions{display:flex;flex-wrap:nowrap;gap:8px;min-width:0}
 .mode-after.compact-document .heading-actions>#undo-edit{flex:none}
 .mode-after.compact-document .notes-data-menu>div{max-height:calc(100svh - 76px);width:min(340px,calc(100vw - 24px));overflow:auto}
 .mode-after.compact-document .notes-data-menu .document-tools{display:flex;flex-wrap:wrap;min-height:44px;height:auto;padding:6px 8px;gap:4px;background:transparent}
 .mode-after.compact-document .notes-data-menu .document-tools>button{display:inline-flex;align-items:center;justify-content:center;flex:0 0 44px;width:44px;min-width:44px;height:44px;min-height:44px;padding:0;text-align:center;border:0}
 .mode-after.compact-document .notes-data-menu .document-tools .separator{display:none}
 .mode-after.compact-document .notes-data-menu .outline-menu{margin:0;position:static}
 .mode-after.compact-document .notes-data-menu .outline-menu>summary{width:44px;min-height:44px}
 .mode-after.compact-document .notes-data-menu .outline-menu>div{position:static;width:100%;max-width:none;box-shadow:none;border:0;padding:4px}
 .mode-after.compact-document .notes-data-menu .outline-menu[open]{flex:1 0 100%}
 .mode-after.compact-document .document-content{padding-top:20px}
}
""")
for rel in ['docs/demo/index.html','docs/demo/sw.js']:
    p=out/'source-after'/rel
    p.write_text(p.read_text().replace('?v=23','?v=24').replace('stillwork-offline-home-23','stillwork-offline-home-24'))
patch=''.join(''.join(difflib.unified_diff((out/'source-before'/r).read_text().splitlines(True),(out/'source-after'/r).read_text().splitlines(True),fromfile='a/'+r,tofile='b/'+r)) for r in owned)
(out/'owned.patch').write_text(patch)
preview=repo/'.artifacts/home24-preview'
for version,src in [('before','source-before'),('after','source-after')]:
    for rel in owned+['docs/demo/demo.css','docs/demo/finish.css','docs/assets/mark.svg','docs/assets/fonts/manrope-latin.woff2']:
        target=preview/version/rel.removeprefix('docs/')
        target.parent.mkdir(parents=True,exist_ok=True)
        source=out/src/rel if rel in owned else repo/rel
        shutil.copy2(source,target)
(raw/'implementation.json').write_text(json.dumps({'createdAt':datetime.now(timezone.utc).isoformat(),'baselineCommit':'7be558d473c33377634a8820382b47b574acd056','ownedFiles':owned,'draftContract':'Saved notes stay explicit; unsaved working copies survive reload and offline. Saving one note keeps all other drafts. Restored Undo starts at the prior saved content, or blank for a new draft.','layout':'One contextual action row in mobile document detail. Back returns to Documents and workspace navigation; formatting remains in Document actions.','originalReview':'docs/reviews/v08/ordinary-cold-22/first-verdict.md'},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'home24':'implemented isolated candidate','ownedFiles':owned,'previewRoot':str(preview)},ensure_ascii=False))
