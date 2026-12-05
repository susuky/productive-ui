globalThis.typography = async function(p, name, complete=false) {
 const result=await p.evaluate(({complete})=>{
  const els=()=>Array.from(document.querySelectorAll('*')).filter(e=>e instanceof HTMLElement);
  const snap=(e,id)=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return {id,tag:e.tagName,role:e.getAttribute('role'),label:e.getAttribute('aria-label'),text:(e.innerText||'').slice(0,80),fontSize:c.fontSize,lineHeight:c.lineHeight,appearance:c.appearance,rect:{x:r.x,y:r.y,width:r.width,height:r.height},scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight};};
  if(!window.__dc25Typography)window.__dc25Typography={map:new Map(),next:0};
  const state=window.__dc25Typography;
  const current=els();
  const originalObservation=current.map(e=>{const a=state.map.get(e);return {...snap(e,a?.id??null),newNode:!a};});
  if(complete)for(const [e,a]of state.map)if(e.isConnected){for(const k of ['font-size','line-height']){const v=a.inline[k];if(v.value)e.style.setProperty(k,v.value,v.priority);else e.style.removeProperty(k);}}
  const batch=current.map(e=>{let a=state.map.get(e);if(!a){a={id:state.next++,original:snap(e,state.next-1),inline:Object.fromEntries(['font-size','line-height'].map(k=>[k,{value:e.style.getPropertyValue(k),priority:e.style.getPropertyPriority(k)}]))};state.map.set(e,a);}return {e,a};});
  for(const {e,a}of batch){e.style.setProperty('font-size',String(parseFloat(a.original.fontSize)*2)+'px','important');const lh=a.original.lineHeight;e.style.setProperty('line-height',lh==='normal'?'normal':String(parseFloat(lh)*2)+'px','important');}
  const records=batch.map(({e,a})=>({id:a.id,tag:a.original.tag,role:a.original.role,label:a.original.label,text:a.original.text,newNode:originalObservation.find(o=>o.id===a.id)?.newNode??true,original:a.original,requested:{fontSize:String(parseFloat(a.original.fontSize)*2)+'px',lineHeight:a.original.lineHeight==='normal'?'normal':String(parseFloat(a.original.lineHeight)*2)+'px',appearance:a.original.appearance},actual:snap(e,a.id)}));
  return {method:'simultaneous all-HTMLElement including HTML baseline; exact 2x individual computed font-size and numeric line-height; normal and appearance preserved',viewport:{width:innerWidth,height:innerHeight},complete,originalObservation,records,htmlIncluded:records.some(x=>x.tag==='HTML'),fontMismatches:records.filter(x=>Math.abs(parseFloat(x.actual.fontSize)-parseFloat(x.requested.fontSize))>.02).map(x=>x.id),lineMismatches:records.filter(x=>x.requested.lineHeight==='normal'?x.actual.lineHeight!=='normal':Math.abs(parseFloat(x.actual.lineHeight)-parseFloat(x.requested.lineHeight))>.02).map(x=>x.id),appearanceMismatches:records.filter(x=>x.original.appearance!==x.actual.appearance).map(x=>x.id),documentWidth:document.documentElement.scrollWidth};
 },{complete});
 await fs.writeFile(ev+'/'+name+'-typography.json',JSON.stringify(result,null,2));
 await shot(name,p);
 return {name,nodes:result.records.length,newNodes:result.originalObservation.filter(x=>x.newNode).length,htmlIncluded:result.htmlIncluded,fontMismatches:result.fontMismatches.length,lineMismatches:result.lineMismatches.length,appearanceMismatches:result.appearanceMismatches.length,documentWidth:result.documentWidth,viewport:result.viewport};
};
globalThis.normalCapture=async function(p,name){
 const r=await p.evaluate(()=>({viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,elements:Array.from(document.querySelectorAll('*')).filter(e=>e instanceof HTMLElement).map((e,id)=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return{id,tag:e.tagName,label:e.getAttribute('aria-label'),role:e.getAttribute('role'),text:(e.innerText||'').slice(0,80),fontSize:c.fontSize,lineHeight:c.lineHeight,appearance:c.appearance,rect:{x:r.x,y:r.y,width:r.width,height:r.height},clientWidth:e.clientWidth,scrollWidth:e.scrollWidth};})}));
 await fs.writeFile(ev+'/'+name+'-normal-dom.json',JSON.stringify(r,null,2));await shot(name+'-normal',p);return {name,nodes:r.elements.length,documentWidth:r.documentWidth,viewport:r.viewport};
};
