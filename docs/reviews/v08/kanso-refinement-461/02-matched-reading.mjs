export default async function(s){
 const native=s.path.join(s.evidence,'input-complete-workspace.zip');
 for(const [name,p]of[['before',s.baselinePage],['after',s.candidatePage]]){
  s.page=p;
  await p.getByRole('button',{name:'設定',exact:true}).click();
  await p.locator('input[type=file]').setInputFiles(native);
  await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor({timeout:30000});
  await p.evaluate(()=>document.fonts.ready);
  await s.shot('02-'+name+'-imported',p);
 }
 const notesBefore=(await(await s.baselinePage.request.get(s.baseline.url+'api/notes')).json()).notes;
 const notesAfter=(await(await s.candidatePage.request.get(s.runtime.url+'api/notes')).json()).notes;
 await s.record('02-matched-note-values.json',{before:notesBefore,after:notesAfter,equal:JSON.stringify(notesBefore)===JSON.stringify(notesAfter)});
 if(JSON.stringify(notesBefore)!==JSON.stringify(notesAfter))throw Error('Native note values differ after import');
 const pairs=[];
 async function capture(name,p,url,width,height,id,state){
  await p.setViewportSize({width,height});await p.goto(url+'?note='+id);
  const body=p.getByRole('textbox',{name:'筆記內容',exact:true});await body.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  const pane=p.locator('.note-workspace.kind-document').filter({visible:true});await pane.hover();await p.mouse.wheel(0,-100000);await p.waitForTimeout(200);await p.mouse.move(0,0);await p.locator('.content-toolbar').click({position:{x:4,y:4}});
  await s.shot('matched/'+name+'-'+state+'-'+width,p);
  const metrics=await p.evaluate(()=>{
   const body=document.querySelector('.bn-editor'),title=document.querySelector('.document-title'),nav=document.querySelector('.mobile-nav');
   const rect=el=>{if(!el)return null;const r=el.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom};};
   const boundary=nav&&nav.getClientRects().length?nav.getBoundingClientRect().top:innerHeight;
   let visibleCharacters=0;const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);
   let node;while(node=walker.nextNode()){for(let i=0;i<node.textContent.length;i++){if(!node.textContent[i].trim())continue;const range=document.createRange();range.setStart(node,i);range.setEnd(node,i+1);const r=range.getBoundingClientRect();if(r.width>0&&r.top>=0&&r.bottom<=boundary&&r.left>=0&&r.right<=innerWidth)visibleCharacters++;}}
   return{viewport:{width:innerWidth,height:innerHeight},overflow:document.documentElement.scrollWidth-innerWidth,body:rect(body),title:rect(title),bottomNavigation:rect(nav),visibleCharacters,paragraphLineHeight:getComputedStyle(body.querySelector('p')).lineHeight,bodyFontSize:getComputedStyle(body).fontSize,scrollTop:document.querySelector('.note-workspace')?.scrollTop};
  });
  return{title:await p.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),body:await body.innerText(),metrics};
 }
 await s.fs.mkdir(s.path.join(s.evidence,'matched'),{recursive:true});
 for(const [width,height]of[[1440,900],[390,844],[320,568]])for(const [state,id]of[['reading','248070a7-c870-4b91-ae22-f84eb4868485'],['structured','f589a00e-d457-414f-b1b9-778178e55090']]){
  const before=await capture('before',s.baselinePage,s.baseline.url,width,height,id,state),after=await capture('after',s.candidatePage,s.runtime.url,width,height,id,state);
  const row={state,width,height,before,after,titleEqual:before.title===after.title,fullBodyEqual:before.body===after.body};pairs.push(row);
  await s.record('02-matched-pairs-progress.json',pairs);
  s.out({matched:state,width,fullBodyEqual:row.fullBodyEqual,bodyWidths:[before.metrics.body.width,after.metrics.body.width],visibleCharacters:[before.metrics.visibleCharacters,after.metrics.visibleCharacters],overflow:[before.metrics.overflow,after.metrics.overflow]});
  if(!row.titleEqual||!row.fullBodyEqual||after.metrics.overflow>0)throw Error('Matched frame content/viewport differs');
 }
 await s.record('02-matched-pairs.json',{nativeInput:native,completeNotesEqual:true,pairs});
 s.page=s.candidatePage;return{pairs:pairs.length};
}