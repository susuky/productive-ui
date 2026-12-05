def restore(p=None):
    p=p or page
    p.evaluate("""() => {
      document.querySelector('#review-exact-fonts')?.remove();
      if(window.__reviewFontEntries) for(const o of window.__reviewFontEntries) if(o.e?.isConnected){
        o.f?o.e.style.setProperty('font-size',o.f,o.fp):o.e.style.removeProperty('font-size');
        o.l?o.e.style.setProperty('line-height',o.l,o.lp):o.e.style.removeProperty('line-height');
      }
      window.__reviewFontEntries=null;
      document.querySelector('#review-disable-motion')?.remove();
    }""")
    p.wait_for_timeout(120)
def fonts(name,p=None):
    p=p or page
    p.evaluate("""() => { window.__reviewPreservedScroll=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement && (e.scrollLeft || e.scrollTop)).map(e=>({e,x:e.scrollLeft,y:e.scrollTop})); window.__reviewWindowScroll={x:scrollX,y:scrollY}; }""")
    restore(p)
    p.evaluate("""() => {
      const motion=document.createElement('style');motion.id='review-disable-motion';
      motion.textContent='*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}';document.head.append(motion);
      const font=document.createElement('style');font.id='review-exact-fonts';document.head.append(font);
    }""")
    rounds=[]
    for r in range(6):
        base=p.evaluate("""() => {
          const sheet=document.querySelector('#review-exact-fonts');
          if(sheet.sheet)sheet.sheet.disabled=true;
          const current=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
          const path=e=>{if(e===document.documentElement)return'html';let parts=[];while(e&&e!==document.documentElement){parts.unshift(e.tagName.toLowerCase()+':nth-child('+([...e.parentElement.children].indexOf(e)+1)+')');e=e.parentElement}return'html>'+parts.join('>')};
          const baseline=current.map((e,i)=>{const c=getComputedStyle(e);return{e,i,selector:path(e),font:parseFloat(c.fontSize),line:c.lineHeight==='normal'?null:parseFloat(c.lineHeight),tag:e.tagName,id:e.id,cls:String(e.className).slice(0,160),text:(e.innerText??e.textContent??'').slice(0,90),visible:!!e.getClientRects().length}});
          // Stylesheet rules avoid mutating editable document content.
          window.__reviewCssEntries=baseline;
          sheet.textContent=baseline.map(o=>o.selector+'{font-size:'+o.font*2+'px!important;'+(o.line===null?'':'line-height:'+o.line*2+'px!important;')+'}').join('');
          sheet.sheet.disabled=false;
          for(const o of window.__reviewPreservedScroll || []) if(o.e.isConnected){o.e.scrollLeft=o.x;o.e.scrollTop=o.y;}
          if(window.__reviewWindowScroll)window.scrollTo(window.__reviewWindowScroll.x,window.__reviewWindowScroll.y);
          return baseline.map(({e,...o})=>o);
        }""")
        p.wait_for_timeout(250)
        measured=p.evaluate("""() => {
          const current=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
          const known=new Map(window.__reviewCssEntries.map(o=>[o.e,o]));
          return {current:current.length,replaced:current.filter(e=>!known.has(e)).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,160)})),
            samples:current.map(e=>{const o=known.get(e),c=getComputedStyle(e);return{i:o?.i,tag:e.tagName,id:e.id,cls:String(e.className).slice(0,160),text:(e.innerText??e.textContent??'').slice(0,90),visible:!!e.getClientRects().length,beforeFont:o?.font??null,afterFont:parseFloat(c.fontSize),beforeLine:o?.line??null,afterLine:c.lineHeight==='normal'?null:parseFloat(c.lineHeight)}})};
        }""")
        rounds.append({'round':r,'baseline':base,'measured':measured})
        if not measured['replaced']: break
    exact=not measured['replaced'] and all(s['beforeFont'] is not None and abs(s['afterFont']-s['beforeFont']*2)<.02 and (s['beforeLine'] is None or abs(s['afterLine']-s['beforeLine']*2)<.02) for s in measured['samples'])
    result={'at':now(),'method':'all HTMLElement baseline with external absolute-pixel CSS rules; replacement DOM is rebaselined with sheet disabled within one synchronous task','rounds':rounds,'exact':exact,'replacementCount':len(measured['replaced'])}
    (E/(name+'-font-samples.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    log('font-sample',name=name,rounds=len(rounds),exact=exact,replacementCount=len(measured['replaced']),elements=measured['current'])
    return {'exact':exact,'replacementCount':len(measured['replaced']),'rounds':len(rounds),'elements':measured['current']}
