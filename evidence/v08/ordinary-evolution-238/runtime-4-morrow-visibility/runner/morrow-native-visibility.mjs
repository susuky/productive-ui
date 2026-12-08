export async function observeMorrowNativeVisibility(c,pointer) {
  const page=c.page, prefix='supplemental-morrow-root2x';
  const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  async function measure() {
    return page.evaluate(pointer=>{
      const notes=document.querySelector('#notes'), work=document.querySelector('.work-body');
      const rect=el=>{const r=el.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
      const nr=rect(notes), ns=getComputedStyle(notes);
      const clip={left:Math.max(0,nr.left),top:Math.max(0,nr.top),right:Math.min(innerWidth,nr.right),bottom:Math.min(innerHeight,nr.bottom)};
      const clippingAncestors=[];
      for(let el=notes.parentElement;el;el=el.parentElement) {
        const style=getComputedStyle(el), r=rect(el), x=/(auto|scroll|hidden|clip)/.test(style.overflowX), y=/(auto|scroll|hidden|clip)/.test(style.overflowY);
        if(!x&&!y)continue;
        const box={left:r.left+el.clientLeft,top:r.top+el.clientTop,
          right:Math.min(r.right,r.left+el.clientLeft+el.clientWidth),bottom:Math.min(r.bottom,r.top+el.clientTop+el.clientHeight)};
        if(x){clip.left=Math.max(clip.left,box.left);clip.right=Math.min(clip.right,box.right);}
        if(y){clip.top=Math.max(clip.top,box.top);clip.bottom=Math.min(clip.bottom,box.bottom);}
        clippingAncestors.push({tag:el.localName,id:el.id,className:el.className,overflowX:style.overflowX,overflowY:style.overflowY,box,scrollTop:el.scrollTop});
      }
      const occluders=['.masthead','.work-heading','.save-area','#save'].map(selector=>{
        const el=document.querySelector(selector), r=rect(el), style=getComputedStyle(el);
        // The existing Save button has a solid 0.6rem spread shadow, which also covers notes.
        const shadow=(style.boxShadow.match(/-?(?:\d*\.)?\d+px/g)||[]).map(parseFloat);
        const [dx=0,dy=0,blur=0,spread=0]=shadow, extent=Math.max(0,blur)+Math.max(0,spread);
        return {selector,position:style.position,display:style.display,boxShadow:style.boxShadow,rect:r,
          visualRect:{left:r.left+dx-extent,top:r.top+dy-extent,right:r.right+dx+extent,bottom:r.bottom+dy+extent}};
      }).filter(item=>item.display!=='none'&&item.rect.width>0&&item.rect.height>0);
      let bands=clip.bottom>clip.top&&clip.right>clip.left?[{top:clip.top,bottom:clip.bottom}]:[];
      for(const blocker of occluders) {
        const b=blocker.visualRect;
        if(b.right<=clip.left||b.left>=clip.right)continue;
        bands=bands.flatMap(part=>{
          if(b.bottom<=part.top||b.top>=part.bottom)return [part];
          const rest=[];
          if(b.top>part.top)rest.push({top:part.top,bottom:Math.min(b.top,part.bottom)});
          if(b.bottom<part.bottom)rest.push({top:Math.max(b.bottom,part.top),bottom:part.bottom});
          return rest;
        });
      }
      const unobscuredHeight=bands.reduce((sum,part)=>sum+part.bottom-part.top,0);
      const xs=[nr.left+8,(nr.left+nr.right)/2,nr.right-8], ys=[nr.top+8,(nr.top+nr.bottom)/2,nr.bottom-8];
      const hitChecks=xs.flatMap(x=>ys.map(y=>{
        const hit=x>=0&&x<innerWidth&&y>=0&&y<innerHeight?document.elementFromPoint(x,y):null;
        return {x,y,hit:hit?{tag:hit.localName,id:hit.id,className:hit.className}:null,notesReceivesHit:hit===notes||!!hit&&notes.contains(hit)};
      }));
      const hit=document.elementFromPoint(pointer.x,pointer.y);
      const fullyUnobscured=clip.left<=nr.left+.25&&clip.right>=nr.right-.25&&unobscuredHeight>=nr.height-.25&&hitChecks.every(item=>item.notesReceivesHit);
      return {viewport:{width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth},
        notes:{rect:nr,fontSize:ns.fontSize,lineHeight:ns.lineHeight,appearance:ns.appearance,value:notes.value,
          selectionStart:notes.selectionStart,selectionEnd:notes.selectionEnd,focused:document.activeElement===notes},
        clip,clippingAncestors,occluders,unobscuredBands:bands,unobscuredHeightAcrossFieldWidth:unobscuredHeight,
        fullyUnobscured,hitChecks,work:{rect:rect(work),scrollTop:work.scrollTop,clientHeight:work.clientHeight,scrollHeight:work.scrollHeight},
        pointer:{...pointer,hit:hit?{tag:hit.localName,id:hit.id,className:hit.className}:null,inWork:!!hit&&work.contains(hit)}};
    },pointer);
  }
  const sameLayout=(a,b)=>['left','top','right','bottom','width','height'].every(key=>a.notes.rect[key]===b.notes.rect[key])&&a.work.scrollTop===b.work.scrollTop&&a.unobscuredHeightAcrossFieldWidth===b.unobscuredHeightAcrossFieldWidth&&a.notes.fontSize===b.notes.fontSize&&a.notes.lineHeight===b.notes.lineHeight;
  async function settledMeasurement() {
    let previous, current;
    const samples=[];
    for(let i=0;i<4;i++) {
      await settle(); current=await measure();
      samples.push({noteTop:current.notes.rect.top,noteBottom:current.notes.rect.bottom,workScrollTop:current.work.scrollTop,
        unobscuredHeight:current.unobscuredHeightAcrossFieldWidth});
      if(previous&&sameLayout(previous,current))return {...current,stable:true,stabilitySamples:samples};
      previous=current;
    }
    return {...current,stable:false,stabilitySamples:samples};
  }
  const baseline=await settledMeasurement();
  await c.fact(prefix+'-before',baseline);
  await c.screen(prefix+'-before');
  const steps=[];
  let final=baseline;
  for(let i=1;i<=2&&!final.fullyUnobscured;i++) {
    // The supplied pointer is unchanged from the preceding successful work-pane wheel.
    await page.mouse.wheel(0,240);
    final=await settledMeasurement();
    steps.push({step:i,nativeWheel:{deltaX:0,deltaY:240},measurement:final});
  }
  await c.screen(prefix+'-final');
  const afterScreenshot=await settledMeasurement();
  const checks=[
    {name:'wheel starts in the same right work pane',passed:baseline.pointer.inWork},
    {name:'whole note remains inside the clipped visible region and outside headers and Save shadow',passed:final.fullyUnobscured},
    {name:'all nine note hit points reach the native textarea',passed:final.hitChecks.every(item=>item.notesReceivesHit)},
    {name:'complete native input remains unchanged',passed:final.notes.value===baseline.notes.value&&afterScreenshot.notes.value===baseline.notes.value},
    {name:'exact 200% text and native appearance remain unchanged',passed:[final,afterScreenshot].every(sample=>['fontSize','lineHeight','appearance'].every(key=>sample.notes[key]===baseline.notes[key]))&&final.notes.fontSize==='30px'},
    {name:'native note keeps focus',passed:baseline.notes.focused&&final.notes.focused&&afterScreenshot.notes.focused},
    {name:'final screenshot geometry is stable',passed:final.stable&&afterScreenshot.stable&&sameLayout(final,afterScreenshot)},
    {name:'work pane moves through additional native wheel',passed:steps.length>0&&final.work.scrollTop>baseline.work.scrollTop},
    {name:'page stays within viewport width',passed:final.viewport.documentWidth<=final.viewport.width+1}
  ];
  const report={baseline,steps,final,afterScreenshot,checks,passed:checks.every(item=>item.passed)};
  await c.fact(prefix+'-result',report);
  c.record.supplemental={file:prefix+'-result.json',passed:report.passed,checks};
  if(!report.passed)throw Error('Morrow supplemental full-note visibility failed');
}
