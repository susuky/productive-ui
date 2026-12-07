# Read-only browser geometry and actual native control coverage.
async def layout_evidence(pg, name):
    data=await pg.evaluate("""() => {
      const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
      const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
      const textRects=e=>{const out=[],w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode;if(!n.textContent.trim()||!visible(n.parentElement))continue;const r=document.createRange();r.selectNodeContents(n);for(const b of r.getClientRects())out.push({text:n.textContent.trim(),x:b.x,y:b.y,right:b.right,bottom:b.bottom,font:getComputedStyle(n.parentElement).fontSize});}return out};
      const nav=[...document.querySelectorAll('.sidebar nav a,.sidebar nav summary,.mobile-nav a,.mobile-nav button')].filter(visible).map(e=>{const box=rect(e),texts=textRects(e);return {label:e.innerText,box,texts,horizontalClipping:texts.some(t=>t.x<box.x-.5||t.right>box.right+.5||t.x<-.5||t.right>innerWidth+.5)}});
      const canvas=document.createElement('canvas'),context=canvas.getContext('2d');
      const top=document.querySelector('.topbar')?.getBoundingClientRect().bottom||0;
      const mobile=document.querySelector('.mobile-nav'),bottom=mobile&&visible(mobile)?mobile.getBoundingClientRect().top:innerHeight;
      const rows=[...document.querySelectorAll('.routine-set-table tr.pending-set')].filter(visible).map(e=>{
        const values=[...e.querySelectorAll('.metric-cell input,.set-effort-cell select')].filter(visible).map(input=>{
          const style=getComputedStyle(input),box=rect(input);context.font=style.font;
          const contentWidth=input.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-(input.tagName==='SELECT'?18:0);
          const valueWidth=context.measureText(input.value||'—').width;
          const hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
          return {name:input.getAttribute('aria-label'),value:input.value,box,font:style.fontSize,lineHeight:style.lineHeight,contentWidth,valueWidth,valueFits:valueWidth<=contentWidth+.5,insideHorizontalViewport:box.x>=-.5&&box.right<=innerWidth+.5,centerReceivesPointer:hit===input||input.contains(hit),fullyInWorkspace:box.y>=top&&box.bottom<=bottom};
        });
        const overlaps=[];
        for(let i=0;i<values.length;i++)for(let j=i+1;j<values.length;j++){const a=values[i].box,b=values[j].box;if(Math.min(a.right,b.right)-Math.max(a.x,b.x)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>.5)overlaps.push([values[i].name,values[j].name]);}
        const action=e.querySelector('.set-number button');
        return {values,overlaps,fullyVisible:values.length>0&&values.every(v=>v.fullyInWorkspace&&v.centerReceivesPointer),action:action?{name:action.getAttribute('aria-label'),visibleText:action.innerText,box:rect(action),icons:action.querySelectorAll('svg').length}:null};
      });
      return {viewport:{width:innerWidth,height:innerHeight},root:{font:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom},workspace:{top,bottom},navigation:nav,rows};
    }""")
    (E/'raw'/(name+'-layout.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
    await snap(pg,name,False)
    summary={'name':name,'navLabels':len(data['navigation']),'navClipped':[n['label'] for n in data['navigation'] if n['horizontalClipping']],'overlappingRows':sum(bool(r['overlaps']) for r in data['rows']),'valuesTooNarrow':[v['name'] for r in data['rows'] for v in r['values'] if not v['valueFits']],'valuesOutsideViewport':[v['name'] for r in data['rows'] for v in r['values'] if not v['insideHorizontalViewport']],'fullyVisibleRows':sum(r['fullyVisible'] for r in data['rows'])}
    print('LAYOUT',json.dumps(summary))
    return data
