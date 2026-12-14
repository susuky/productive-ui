'use strict';
const key='field-notes:v1', $=s=>document.querySelector(s), clone=x=>JSON.parse(JSON.stringify(x));
let session, editing=null;
function say(text){$('#status').textContent=text}
function persist(){localStorage.setItem(key,JSON.stringify(session))}
function rowNode(tag,text,cls){const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n}
function render(){
 $('#session-title').textContent=session.title;
 $('#summary').textContent=session.regions.length+' regions · '+(session.recording.durationMs/1000)+' seconds';
 $('#undo').disabled=!session.history.length;
 const q=$('#find').value.trim().toLocaleLowerCase(),host=$('#regions');host.replaceChildren();
 for(const r of session.regions){
  if(q&&!([r.id,r.label,r.note,...r.tags].join(' ').toLocaleLowerCase().includes(q)))continue;
  const card=document.createElement('article');card.dataset.id=r.id;
  card.append(rowNode('h3',r.label),rowNode('p',r.id+' · '+r.startMs+'–'+r.endMs+' ms','meta'),rowNode('p',r.note));
  const actions=document.createElement('div');actions.className='actions';
  for(const [name,fn] of [['Seek',()=>{$('#recording').currentTime=r.startMs/1000;say('At '+r.id)}],['Edit',()=>edit(r.id)],['Delete',()=>remove(r.id)]]){
   const btn=rowNode('button',name);btn.addEventListener('click',fn);actions.append(btn);
  }
  card.append(actions);host.append(card);
 }
 if(!host.childElementCount)host.append(rowNode('p','No matching regions.','empty'));
}
function edit(id){
 editing=id;const r=session.regions.find(r=>r.id===id);
 $('#edit-title').textContent=r?'Edit '+r.id:'Add region';
 $('#label').value=r?.label||'';$('#start').value=r?.startMs??Math.floor($('#recording').currentTime*1000);$('#end').value=r?.endMs??Math.min(session.recording.durationMs,Math.floor($('#recording').currentTime*1000)+1000);$('#note').value=r?.note||'';$('#error').textContent='';$('#editor').showModal();$('#label').focus();
}
function remove(id){
 const index=session.regions.findIndex(r=>r.id===id),before=clone(session.regions[index]);
 session.regions.splice(index,1);session.history.push({type:'delete',id,index,before});persist();render();say('Deleted '+id);
}
function undo(){
 const change=session.history.pop();if(!change)return;
 if(change.type==='edit'){const i=session.regions.findIndex(r=>r.id===change.id);if(i>=0)session.regions[i]=change.before}
 else if(change.type==='delete')session.regions.splice(change.index,0,change.before);
 else if(change.type==='add')session.regions=session.regions.filter(r=>r.id!==change.id);
 persist();render();say('Undid '+change.type+' '+change.id);
}
function download(name,value){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
$('#form').addEventListener('submit',e=>{
 e.preventDefault();const start=Number($('#start').value),end=Number($('#end').value),label=$('#label').value.trim();
 if(!label||!Number.isInteger(start)||!Number.isInteger(end)||start<0||start>=end||end>session.recording.durationMs){$('#error').textContent='Use a label and a valid range inside the recording.';return}
 let id=editing;
 if(id){const i=session.regions.findIndex(r=>r.id===id),before=clone(session.regions[i]);session.regions[i]={...before,label,startMs:start,endMs:end,note:$('#note').value};session.history.push({type:'edit',id,before,after:clone(session.regions[i])})}
 else{let n=1;while(session.regions.some(r=>r.id==='R'+String(n).padStart(2,'0')))n++;id='R'+String(n).padStart(2,'0');const after={id,label,startMs:start,endMs:end,note:$('#note').value,tags:[]};session.regions.push(after);session.history.push({type:'add',id,after:clone(after)})}
 persist();render();$('#editor').close();say('Saved '+id);
});
$('#cancel').addEventListener('click',()=>$('#editor').close());
$('#add').addEventListener('click',()=>edit(null));$('#undo').addEventListener('click',undo);$('#find').addEventListener('input',render);
$('#save').addEventListener('click',()=>download('field-notes.json',session));$('#open').addEventListener('click',()=>$('#file').click());
$('#file').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 try{const v=JSON.parse(await f.text());if(!v.recording||!Array.isArray(v.regions)||!Array.isArray(v.history))throw new Error('Open a Field Notes session.');session=v;persist();$('#find').value='';render();say('Opened '+f.name)}
 catch(err){say(err.message)}
 e.target.value='';
});
(async()=>{const saved=localStorage.getItem(key);session=saved?JSON.parse(saved):await(await fetch('session.json')).json();render()})();
