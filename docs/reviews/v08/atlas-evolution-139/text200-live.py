async def install_text200(p,width,height):
 await p.set_viewport_size({'width':width,'height':height})
 await p.wait_for_timeout(200)
 await p.evaluate("""() => {
  window.__atlasText200?.stop();
  const root=document.documentElement, props=['font-size','line-height','zoom'];
  const state={nodes:new Map(),history:[],generation:0,nextId:1};
  const restore=(e,values)=>{for(const [k,v,p] of values){if(v)e.style.setProperty(k,v,p);else e.style.removeProperty(k);}};
  const remember=e=>props.map(k=>[k,e.style.getPropertyValue(k),e.style.getPropertyPriority(k)]);
  const rootStyles=remember(root);
  const apply=()=>{
   state.generation++;
   for(const [e,r] of state.nodes)if(e.isConnected)restore(e,r.styles);
   root.style.setProperty('font-size','16px','important');root.style.setProperty('zoom','1','important');
   const all=[...document.querySelectorAll('*')].filter(e=>e!==root);
   const rows=all.map(e=>{
    let r=state.nodes.get(e);
    if(!r){r={id:state.nextId++,styles:remember(e),mountedGeneration:state.generation};state.nodes.set(e,r);}
    const c=getComputedStyle(e);r.baseFont=parseFloat(c.fontSize);r.baseLine=/^[0-9.]+px$/.test(c.lineHeight)?parseFloat(c.lineHeight):null;r.baseLineText=c.lineHeight;
    return {e,r};
   });
   for(const {e,r} of rows){
    if(Number.isFinite(r.baseFont))e.style.setProperty('font-size',(r.baseFont*2)+'px','important');
    if(r.baseLine!==null)e.style.setProperty('line-height',(r.baseLine*2)+'px','important');
    if(r.mountedGeneration===state.generation)state.history.push({id:r.id,generation:state.generation,tag:e.tagName,role:e.getAttribute('role'),text:(e.innerText||e.value||'').slice(0,120),baseFont:r.baseFont,baseLine:r.baseLineText});
   }
  };
  apply();
  const observer=new MutationObserver(changes=>{if(changes.some(c=>c.type==='childList'))apply();});
  observer.observe(document.body,{childList:true,subtree:true});
  state.audit=()=>({generation:state.generation,rootFont:getComputedStyle(root).fontSize,zoom:getComputedStyle(root).zoom,viewport:{width:innerWidth,height:innerHeight},documentWidth:root.scrollWidth,history:state.history,rows:[...state.nodes].filter(([e])=>e.isConnected).map(([e,r])=>{const c=getComputedStyle(e),b=e.getBoundingClientRect();return {id:r.id,tag:e.tagName,role:e.getAttribute('role'),text:(e.innerText||e.value||e.getAttribute('aria-label')||'').slice(0,160),mountedGeneration:r.mountedGeneration,baseFont:r.baseFont,font:parseFloat(c.fontSize),baseLine:r.baseLine,line:c.lineHeight,visible:!!(b.width&&b.height),rect:{x:b.x,y:b.y,width:b.width,height:b.height},scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}})});
  state.stop=()=>{observer.disconnect();for(const [e,r] of state.nodes)restore(e,r.styles);restore(root,rootStyles);delete window.__atlasText200;};
  window.__atlasText200=state;
 }""")
 await p.wait_for_timeout(150)

async def audit_text200(label,p=None):
 p=p or page
 data=await p.evaluate('()=>window.__atlasText200.audit()')
 bad=[r for r in data['rows'] if abs(r['font']-r['baseFont']*2)>.02]
 data['fontMismatchCount']=len(bad)
 data['finiteLineMismatchCount']=sum(r['baseLine'] is not None and abs(float(r['line'].replace('px',''))-r['baseLine']*2)>.05 for r in data['rows'])
 (E/(label+'-text200.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 await snap(label,p)
 assert data['rootFont']=='16px' and data['zoom']=='1'
 assert not bad and data['finiteLineMismatchCount']==0
 print({'label':label,'elements':len(data['rows']),'newMounted':sum(r['mountedGeneration']>1 for r in data['rows']),'fontMismatch':len(bad),'documentWidth':data['documentWidth'],'viewport':data['viewport']})
 return data

async def stop_text200(p=None):
 await (p or page).evaluate('()=>window.__atlasText200?.stop()')
