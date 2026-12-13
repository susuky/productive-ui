from pathlib import Path
d=Path('transaction/docs/apps/mend')
p=d/'assets/app.js'
s=Path('final/docs/apps/mend/assets/app.js').read_text()
def swap(a,b):
 global s
 assert a in s,repr(a)
 s=s.replace(a,b)
def section(a,b,data):
 global s
 i=s.index(a);j=s.index(b,i)
 s=s[:i]+data+s[j:]
section('function readSaved(){','const viewParams=', '')
section('function save(){','function peopleHTML', '')
swap('storageError=false,loadedSaved=false,lastChange=null','storageError=false,lastChange=null')
swap('let draftStorageError=false,editorBase=null;', 'let editorBase=null;')
swap('storageError||draftStorageError','storageError')
swap('!storageError&&!draftStorageError','!storageError')
section('function readDrafts(){','function setDrafts(', '')
section('function migrateDrafts(){','function onSave(','''// One transaction reads and updates the rota, its history and both draft editors.
// Other tabs receive a notification, then read the same committed workspace.
const pending=new Set(),updates=new BroadcastChannel(KEY);
const opening=indexedDB.open(KEY,1);
let db;
opening.onupgradeneeded=()=>opening.result.createObjectStore('workspace',{autoIncrement:true});
function workspaceData(){
  return {sessions,history,sessionDrafts:[...sessionDrafts],noteDrafts:[...noteDrafts]};
}
function loadWorkspace(data){
  sessions=data.sessions;history=data.history;
  setDrafts(data.sessionDrafts,data.noteDrafts);
}
function migrateWorkspace(first){
  const moved=[];
  function take(storage,key){
    const raw=storage.getItem(key);
    if(raw===null)return;
    const value=JSON.parse(raw);
    moved.push([storage,key]);
    return value;
  }
  if(first){
    const saved=take(localStorage,KEY);
    if(saved?.sessions?.length===6){sessions=saved.sessions;history=saved.history||[]}
    setDrafts(take(localStorage,DRAFT_KEY)||[],take(localStorage,NOTE_DRAFT_KEY)||[]);
  }
  for(const [id,draft] of take(sessionStorage,DRAFT_KEY)||[])sessionDrafts.set(id,{...sessionDrafts.get(id),...draft});
  for(const [id,text] of take(sessionStorage,NOTE_DRAFT_KEY)||[])noteDrafts.set(id,text);
  return moved;
}
// Closing a tab can interrupt a queued read. Commit only its unprocessed inputs.
// Key 1 holds the workspace. The next transaction consumes any later entries.
addEventListener('pagehide',()=>{
  if(!pending.size)return;
  const tx=db.transaction('workspace','readwrite');
  tx.objectStore('workspace').add([...pending]);
  tx.commit();
  pending.clear();
  updates.postMessage(null);
});
function withWorkspace(done,command){
  if(!db){opening.addEventListener('success',()=>withWorkspace(done,command),{once:true});return}
  const tx=db.transaction('workspace','readwrite'),store=tx.objectStore('workspace');
  const read=store.getAll();
  let before,result,changed=false,moved=[],saved=false;
  read.onsuccess=()=>{
    const [state,...waiting]=read.result;
    before=state;
    if(state)loadWorkspace(state);
    if(done===render)moved=migrateWorkspace(!state);
    const apply=item=>{
      const previous=sessions;
      const outcome=applyChange(item);
      if(sessions!==previous)saved=true;
      setDrafts([...sessionDrafts],[...noteDrafts]);
      changed=true;
      return outcome;
    };
    for(const commands of waiting)for(const item of commands)apply(item);
    if(waiting.length)store.delete(IDBKeyRange.lowerBound(1,true));
    if(command&&pending.delete(command))result=apply(command);
    if(!state||changed||moved.length)store.put(workspaceData(),1);
    tx.commit();
  };
  tx.oncomplete=()=>{
    for(const [storage,key] of moved)storage.removeItem(key);
    storageError=false;
    if(changed||moved.length)updates.postMessage(saved?sessions:null);
    if(command)updateSaveStatus();
    done?.(result);
  };
  tx.onabort=()=>{
    if(before)loadWorkspace(before);
    storageError=true;
    if(command){pending.delete(command);done?.(false)}
    render();
  };
}
function changeWorkspace(command,done){
  pending.add(command);
  withWorkspace(done,command);
}
''')
swap('    readSaved();try{readDrafts()}catch{}refreshOpenEditors(sessions);','    refreshOpenEditors(sessions);')
section('function storeDrafts(){','function applyChange(', '')
swap('    return storeDrafts();','    return true;')
swap('  const before=sessions,beforeHistory=history;', '  const before=sessions;')
swap('// Discard can win the lock after submit but before this save runs.', '// Another tab may withdraw a resumed field while this save is queued.')
swap('if(!Object.keys(changedFields(updated,current)).length){storeDrafts();return}', 'if(!Object.keys(changedFields(updated,current)).length)return;')
swap('  if(!save()){sessions=before;history=beforeHistory;return false}\n','')
swap('  storeDrafts();\n  return true;','  return true;')
section("addEventListener('storage',event=>{",'function rememberEditorDraft(','''updates.onmessage=event=>withWorkspace(()=>{
  if(event.data)lastChange=null;
  if(event.data||inherited.size)refreshOpenEditors(event.data||sessions);
  updateSaveStatus();
  if(!$('#editor').open&&!$('#note-editor').open)render();
});
''')
swap('  readSaved();try{readDrafts()}catch{}\n','')
swap('  readSaved();overlapCover.clear();','  overlapCover.clear();')
swap("$('#export-csv').onclick=()=>withWorkspace(()=>{readSaved();", "$('#export-csv').onclick=()=>withWorkspace(()=>{")
swap("$('#export-html').onclick=()=>{readSaved();", "$('#export-html').onclick=()=>withWorkspace(()=>{")
swap("'mend-saturday-rota.html')};$('#print')","'mend-saturday-rota.html')});$('#print')")
section('withWorkspace(()=>{\n  try{\n    migrateDrafts();','// Carry the editable', '''opening.onsuccess=()=>{db=opening.result;withWorkspace(render)};
opening.onerror=()=>{storageError=true;render()};

''')
swap("return {format:'mend-workspace',version:1,sessions,history,sessionDrafts:[...sessionDrafts],noteDrafts:[...noteDrafts],view:currentView()};", "return {format:'mend-workspace',version:1,...workspaceData(),view:currentView()};")
p.write_text(s)
p=d/'index.html';p.write_text(p.read_text().replace('v=resumed-fields','v=workspace-transaction'))
p=d/'README.md';p.write_text(p.read_text().replace('in local storage.', 'in IndexedDB in this browser.'))
p=Path('mend-test.mjs')
p.write_text(Path('fields-test.mjs').read_text().replace('storageState:await context.storageState()', 'storageState:await context.storageState({indexedDB:true})'))
p=Path('maintained-transaction.py');p.write_text(Path('maintained.py').read_text().replace("'final'","'transaction'"))
