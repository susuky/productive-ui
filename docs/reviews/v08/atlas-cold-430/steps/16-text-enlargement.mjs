export default async g=>{
 const p=g.source.page;await p.setViewportSize({width:390,height:844});await p.evaluate(()=>scrollTo(0,0));
 const resize=async()=>p.evaluate(()=>{
   const elements=[...document.querySelectorAll('body,body *')].filter(e=>e instanceof HTMLElement);
   const baselines=elements.map(e=>({e,style:e.getAttribute('style'),font:parseFloat(getComputedStyle(e).fontSize),line:getComputedStyle(e).lineHeight}));
   window.__review430Text=baselines;
   for(const x of baselines){x.e.style.setProperty('font-size',x.font*2+'px','important');if(x.line.endsWith('px'))x.e.style.setProperty('line-height',parseFloat(x.line)*2+'px','important');}
   return {method:'200% computed typography and pixel line-height, user-style stress test',count:baselines.length,body:getComputedStyle(document.body).fontSize};
 });
 const method=await resize();const active=await g.capture('22-text-200-active-390',p);
 await p.getByRole('button',{name:'Workout notes',exact:true}).click();
 await p.evaluate(()=>{for(const x of window.__review430Text||[]){if(x.style===null)x.e.removeAttribute('style');else x.e.setAttribute('style',x.style);}delete window.__review430Text;});
 const noteMethod=await resize();const notes=await g.capture('23-text-200-notes-390',p);
 const note=await p.getByRole('dialog',{name:'Notes',exact:true}).getByRole('textbox',{name:'Workout notes',exact:true}).inputValue();
 const closeBox=await p.getByRole('dialog',{name:'Notes',exact:true}).getByRole('button',{name:'Close',exact:true}).boundingBox();
 await p.getByRole('dialog',{name:'Notes',exact:true}).getByRole('button',{name:'Close',exact:true}).click();
 await p.reload({waitUntil:'networkidle'});
 const input=await g.fs.readFile(g.path.join(g.evidence,'inputs/00-complete-input.atlas'));
 const result={method,noteMethod,images:[active.image,notes.image],activeScroll:active.state.scroll,notesScroll:notes.state.scroll,noteMatches:note===g.daily.noteCorrected,closeBox,nativePrefix:input.subarray(0,240).toString('utf8')};
 await g.fs.writeFile(g.path.join(g.evidence,'22-text-enlargement-result.json'),JSON.stringify(result,null,2));return result;
};