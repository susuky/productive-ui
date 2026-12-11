
export const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function mergeValues(base,current,desired,path='',conflicts=[]){
 if(same(desired,base))return structuredClone(current);
 if(same(current,base)||same(current,desired))return structuredClone(desired);
 if(base&&current&&desired&&!Array.isArray(base)&&typeof base==='object'&&typeof current==='object'&&typeof desired==='object'){
  const out={};for(const k of new Set([...Object.keys(current),...Object.keys(desired),...Object.keys(base)])){
   const p=path?path+'.'+k:k,b=base[k],c=current[k],d=desired[k];
   if(!(k in desired)){if(!(k in base))out[k]=structuredClone(c);else if(!same(c,b)&&k in current){conflicts.push(p);out[k]=structuredClone(c)}}
   else if(!(k in current)){if(!(k in base)||!same(d,b))out[k]=structuredClone(d)}
   else if(!(k in base)){if(!same(c,d))conflicts.push(p);out[k]=structuredClone(d)}
   else out[k]=mergeValues(b,c,d,p,conflicts);
  }return out;
 }
 if(Array.isArray(base)&&Array.isArray(current)&&Array.isArray(desired)){
  const all=[...base,...current,...desired];if(all.length&&all.every(x=>x&&typeof x==='object'&&'id'in x)){
   const map=a=>Object.fromEntries(a.map(x=>[x.id,x])),r=mergeValues(map(base),map(current),map(desired),path,conflicts);
   return [...new Set([...current,...desired].map(x=>x.id))].filter(id=>id in r).map(id=>r[id]);
  }
  return [...current.filter(x=>!base.includes(x)||desired.includes(x)),...desired.filter(x=>!current.includes(x)&&!base.includes(x))];
 }
 conflicts.push(path);return structuredClone(desired);
}
const parts=s=>Object.fromEntries(['orders','history','undo','redo'].map(k=>[k,structuredClone(s[k]||[])]));
const empty=()=>({orders:[],history:[],undo:[],redo:[]});
const dataURL=blob=>new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(blob)});
export async function connectWorkspace(h){
 let meta=await h.metaRead(),busy=false,again=false,timer,mode='連線中…';
 function say(t){mode=t;h.status(t)}
 async function accept(remote,submitted,initial=false,conflicting=[]){
  const local=h.read(),base=structuredClone(local.state),remoteParts=parts(remote.state),conflicts=[];
  let next=mergeValues(submitted||parts(local.state),remoteParts,parts(local.state),'',conflicts);
  if(conflicting.length){next=remoteParts;for(const id of new Set(conflicting.filter(x=>x.startsWith('orders.')).map(x=>x.split('.')[1]))){
   const own=local.state.orders.find(o=>o.id===id),fresh=remoteParts.orders.find(o=>o.id===id),base=meta.base.orders.find(o=>o.id===id);
   if(own){local.state.drafts[id]=mergeValues(base||{},fresh||{},own);local.state.draftBases??={};local.state.draftBases[id]=structuredClone(fresh);local.state.conflicts??={};local.state.conflicts[id]=conflicting.filter(x=>x.startsWith('orders.'+id+'.')).map(x=>x.slice(('orders.'+id+'.').length))}
  }}
  if(initial&&!local.state.orders.length&&!Object.keys(local.state.drafts).length)local.state=structuredClone(remote.state);
  const present=new Set(local.files.map(f=>f.id)),updates=[];
  for(const f of remote.files||[])if(!present.has(f.id)){const r=await fetch('/api/file/'+encodeURIComponent(f.id),{cache:'no-store'});if(!r.ok)throw Error('原始檔下載未完成');updates.push({...f,blob:await r.blob()})}
  meta={base:remoteParts,revision:remote.revision,fileIds:(remote.files||[]).map(f=>f.id)};await h.apply({...local.state,...next},updates,base);await h.metaWrite(meta);
  say(conflicting.length?'有修改待確認':'工作室已同步');
 }
 async function sync(){
  if(busy){again=true;return}busy=true;
  try{
   if(meta?.pending){
    const r=await fetch('/api/workspace',{cache:'no-store'});if(!r.ok)throw Error('工作室連線未完成');const remote=await r.json(),remoteParts=parts(remote.state);
    if(same(mergeValues(meta.base,remoteParts,meta.pending),remoteParts))await accept(remote,meta.pending);
    else {delete meta.pending;await h.metaWrite(meta)}
   }
   if(!meta){const r=await fetch('/api/workspace',{cache:'no-store'});if(!r.ok)throw Error('工作室連線未完成');const remote=await r.json();
    if(!h.read().state.orders.length){meta={base:empty(),revision:0,fileIds:[]};await accept(remote,empty(),true)}
    else {meta={base:empty(),revision:0,fileIds:[]};await h.metaWrite(meta)}
   }
   const local=h.read(),candidate=parts(local.state);
   if(!same(candidate,meta.base)){
    say('正在同步…');const originals=await Promise.all(local.files.filter(f=>!meta.fileIds.includes(f.id)).map(async({blob,...f})=>({...f,data:await dataURL(blob)})));
    meta={...meta,pending:candidate};await h.metaWrite(meta);
    const r=await fetch('/api/workspace',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({base:meta.base,next:candidate,files:originals}),cache:'no-store'});
    const remote=await r.json();if(!r.ok&&r.status!==409)throw Error(remote.error||'工作室儲存未完成');
    await accept(remote,candidate,false,remote.conflicts||[]);
   }else{
    const r=await fetch('/api/workspace?since='+meta.revision,{cache:'no-store'});if(!r.ok)throw Error('工作室連線未完成');const remote=await r.json();
    if(!remote.unchanged)await accept(remote,candidate);else say(Object.keys(local.state.conflicts||{}).length?'有修改待確認':'工作室已同步');
   }
  }catch(e){say('已存本機 · 等待連線')}
  finally{busy=false;if(again){again=false;queue()}}
 }
 function queue(){clearTimeout(timer);timer=setTimeout(sync,180)}
 window.addEventListener('online',sync);window.addEventListener('offline',()=>say('已存本機 · 等待連線'));
 const interval=setInterval(sync,2500);await sync();
 return {queue,sync,status:()=>mode,reset:async()=>{meta={base:empty(),revision:0,fileIds:[]};await h.metaWrite(meta);queue()},stop:()=>{clearInterval(interval);clearTimeout(timer)}};
}
