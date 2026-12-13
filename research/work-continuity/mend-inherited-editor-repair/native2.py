from pathlib import Path
p=Path('tx2/docs/apps/mend/assets/app.js')
s=Path('transaction/docs/apps/mend/assets/app.js').read_text()
def sub(a,b):
 global s
 assert a in s,repr(a)
 s=s.replace(a,b)
def section(a,b,data):
 global s
 i=s.index(a);j=s.index(b,i)
 s=s[:i]+data+s[j:]
sub("createObjectStore('workspace',{autoIncrement:true})","createObjectStore('workspace')")
section('// Closing a tab','  const tx=db.transaction(\'workspace\',\'readwrite\'),store=', """// During pagehide an asynchronous transaction can be cancelled. Hand off only
// the queued commands synchronously, as in the previous localStorage version.
const pendingPrefix=KEY+'-pending-';
addEventListener('pagehide',()=>{
  if(!pending.size)return;
  localStorage.setItem(pendingPrefix+crypto.randomUUID(),JSON.stringify([...pending]));
  pending.clear();
});
function withWorkspace(done,command,initial=false){
  if(!db){opening.addEventListener('success',()=>withWorkspace(done,command,initial),{once:true});return}
""")
sub("const read=store.getAll();","const read=store.get('current');")
sub("    const [state,...waiting]=read.result;","    const state=read.result;")
sub("if(done===render)moved=migrateWorkspace(!state);","if(initial)moved=migrateWorkspace(!state);")
sub("""    for(const commands of waiting)for(const item of commands)apply(item);
    if(waiting.length)store.delete(IDBKeyRange.lowerBound(1,true));""","""    for(const key of Object.keys(localStorage)){
      if(!key.startsWith(pendingPrefix))continue;
      for(const item of JSON.parse(localStorage.getItem(key)))apply(item);
      moved.push([localStorage,key]);
    }""")
sub("store.put(workspaceData(),1);","store.put(workspaceData(),'current');")
sub("updates.onmessage=event=>withWorkspace(()=>{","""addEventListener('storage',event=>{
  if(event.key?.startsWith(pendingPrefix)&&event.newValue)withWorkspace(()=>{refreshOpenEditors(sessions);render()});
});
updates.onmessage=event=>withWorkspace(()=>{""")
sub("db=opening.result;withWorkspace(render)","db=opening.result;withWorkspace(render,null,true)")
p.write_text(s)
