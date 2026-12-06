"""DOM-only display measurements for the independent evolution112 UI review."""
async def typography_restore():
    await page.evaluate("""() => {
      for (const r of (window.__evolution112Probe||[])) {
        if (!r.e.isConnected) continue;
        for (const [k,v,p] of r.style) { if(v) r.e.style.setProperty(k,v,p); else r.e.style.removeProperty(k); }
      } window.__evolution112Probe=[];
    }""")
async def display_probe(state,w,h,scale):
    await typography_restore()
    await page.set_viewport_size({'width':w,'height':h})
    await page.evaluate('() => new Promise(requestAnimationFrame)')
    await page.evaluate("""() => {
      window.__evolution112Probe=[...document.body.querySelectorAll('*')].filter(e=>e instanceof HTMLElement && e.checkVisibility() && e.getBoundingClientRect().width>0 &&
        (['INPUT','TEXTAREA','SELECT'].includes(e.tagName)||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))).map(e=>{
        let c=getComputedStyle(e); return {e,tag:e.tagName,name:e.getAttribute('aria-label')||e.getAttribute('name')||e.textContent.trim().slice(0,80),
        before:{font:c.fontSize,line:c.lineHeight,appearance:c.appearance},
        style:['font-size','line-height'].map(k=>[k,e.style.getPropertyValue(k),e.style.getPropertyPriority(k)])};
      });
    }""")
    if scale==2:
        await page.evaluate("""() => {
          for(const r of window.__evolution112Probe) {
            r.e.style.setProperty('font-size',(parseFloat(r.before.font)*2)+'px','important');
            if(r.before.line!=='normal')r.e.style.setProperty('line-height',(parseFloat(r.before.line)*2)+'px','important');
          }
        }""")
    await page.evaluate('() => new Promise(requestAnimationFrame)')
    report=await page.evaluate("""() => {
      let w=innerWidth,h=innerHeight;
      const rows=window.__evolution112Probe.filter(r=>r.e.isConnected).map(r=>{
        const c=getComputedStyle(r.e),b=r.e.getBoundingClientRect();
        return {tag:r.tag,name:r.name,before:r.before,after:{font:c.fontSize,line:c.lineHeight,appearance:c.appearance},
          font_ratio:parseFloat(c.fontSize)/parseFloat(r.before.font),
          line_ratio:r.before.line==='normal'||c.lineHeight==='normal'?null:parseFloat(c.lineHeight)/parseFloat(r.before.line),
          rect:{x:b.x,y:b.y,width:b.width,height:b.height},scrollWidth:r.e.scrollWidth,clientWidth:r.e.clientWidth,
          horizontal_outside:b.left < -1||b.right>w+1};
      });
      return {root:getComputedStyle(document.documentElement).fontSize,browser_zoom:getComputedStyle(document.documentElement).zoom,
        visual_viewport_scale:visualViewport.scale,viewport:{w,h},document_width:document.documentElement.scrollWidth,body_width:document.body.scrollWidth,rows};
    }""")
    report.update(state=state,text_scale=scale)
    with (EVID/'display-matrix.jsonl').open('a') as f:f.write(json.dumps(report,ensure_ascii=False)+'\n')
    print(json.dumps({'probe':state,'size':[w,h],'text_scale':scale,'root':report['root'],'zoom':report['browser_zoom'],'visual_scale':report['visual_viewport_scale'],
      'document_width':report['document_width'],'text_nodes':len(report['rows']),
      'font_ratios':sorted(set(round(x['font_ratio'],3) for x in report['rows'])),
      'numeric_line_ratios':sorted(set(round(x['line_ratio'],3) for x in report['rows'] if x['line_ratio'] is not None)),
      'normal_line_elements':[{'tag':x['tag'],'name':x['name'],'before':x['before'],'after':x['after']} for x in report['rows'] if x['line_ratio'] is None],
      'horizontal_outside':[{'tag':x['tag'],'name':x['name'],'rect':x['rect']} for x in report['rows'] if x['horizontal_outside']]},ensure_ascii=False))
async def reach(locator,label,state):
    await locator.scroll_into_view_if_needed()
    result=await locator.evaluate("""e=>{
      const b=e.getBoundingClientRect(),x=Math.max(0,Math.min(innerWidth-1,b.x+b.width/2)),y=Math.max(0,Math.min(innerHeight-1,b.y+b.height/2)),hit=document.elementFromPoint(x,y);
      return {rect:{x:b.x,y:b.y,width:b.width,height:b.height},in_view:b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight,
        hit:!!hit&&(hit===e||e.contains(hit)),hit_tag:hit?.tagName,hit_name:hit?.getAttribute('aria-label')||hit?.textContent?.slice(0,80),
        font:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight};
    }""")
    result.update(label=label,state=state,viewport=page.viewport_size)
    with (EVID/'control-reachability.jsonl').open('a') as f:f.write(json.dumps(result,ensure_ascii=False)+'\n')
    print(json.dumps(result,ensure_ascii=False))
