def fonts(name,p=None):
    p=p or page
    restore(p)
    p.evaluate("""() => { let s=document.createElement('style');s.id='review-disable-motion';s.textContent='*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}';document.head.append(s);window.__reviewFontEntries=[]; }""")
    rounds=[]
    for r in range(8):
        sample=p.evaluate("""() => {
          const entries=window.__reviewFontEntries;
          const known=new Set(entries.map(o=>o.e));
          const current=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
          const added=current.filter(e=>!known.has(e));
          // Restore normal values only within this synchronous task, so responsive
          // rendering does not oscillate while replacement nodes are baselined.
          for(const o of entries) if(o.e.isConnected){
            o.f?o.e.style.setProperty('font-size',o.f,o.fp):o.e.style.removeProperty('font-size');
            o.l?o.e.style.setProperty('line-height',o.l,o.lp):o.e.style.removeProperty('line-height');
          }
          const fresh=added.map((e,j)=>{const c=getComputedStyle(e);return{
            e,i:entries.length+j,f:e.style.getPropertyValue('font-size'),fp:e.style.getPropertyPriority('font-size'),
            l:e.style.getPropertyValue('line-height'),lp:e.style.getPropertyPriority('line-height'),
            font:parseFloat(c.fontSize),line:c.lineHeight==='normal'?null:parseFloat(c.lineHeight),
            tag:e.tagName,id:e.id,cls:String(e.className).slice(0,160),text:(e.innerText??e.textContent??'').slice(0,90),visible:!!e.getClientRects().length
          }});
          entries.push(...fresh);
          for(const o of entries) if(o.e.isConnected){
            o.e.style.setProperty('font-size',o.font*2+'px','important');
            if(o.line!==null)o.e.style.setProperty('line-height',o.line*2+'px','important');
          }
          return {newBaseline:fresh.map(({e,...o})=>o)};
        }""")
        p.wait_for_timeout(250)
        measured=p.evaluate("""() => {
          const current=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
          const known=new Map(window.__reviewFontEntries.map(o=>[o.e,o]));
          return {current:current.length,replaced:current.filter(e=>!known.has(e)).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,160)})),
            samples:current.map(e=>{const o=known.get(e),c=getComputedStyle(e);return{
              i:o?.i,tag:e.tagName,id:e.id,cls:String(e.className).slice(0,160),text:(e.innerText??e.textContent??'').slice(0,90),visible:!!e.getClientRects().length,
              beforeFont:o?.font??null,afterFont:parseFloat(c.fontSize),beforeLine:o?.line??null,afterLine:c.lineHeight==='normal'?null:parseFloat(c.lineHeight)
            }})};
        }""")
        rounds.append({'round':r,**sample,'measured':measured})
        if not measured['replaced']: break
    exact=not measured['replaced'] and all(s['beforeFont'] is not None and abs(s['afterFont']-s['beforeFont']*2)<.02 and (s['beforeLine'] is None or abs(s['afterLine']-s['beforeLine']*2)<.02) for s in measured['samples'])
    result={'at':now(),'rounds':rounds,'exact':exact,'replacementCount':len(measured['replaced'])}
    (E/(name+'-font-samples.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    log('font-sample',name=name,rounds=len(rounds),exact=exact,replacementCount=len(measured['replaced']),elements=measured['current'])
    return {'exact':exact,'replacementCount':len(measured['replaced']),'rounds':len(rounds),'elements':measured['current']}
