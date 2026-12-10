export default async function(s){
 const beforeRaw=await(await s.baselinePage.request.get(s.baseline.url+'api/notes')).json(),afterRaw=await(await s.candidatePage.request.get(s.runtime.url+'api/notes')).json();
 const beforeNotes=beforeRaw.notes,afterNotes=afterRaw.notes,originalIDs=new Set(beforeNotes.map(n=>n.id));const originalsAfter=afterNotes.filter(n=>originalIDs.has(n.id));
 const originalEqual=beforeNotes.length===originalsAfter.length&&beforeNotes.every(n=>JSON.stringify(n)===JSON.stringify(originalsAfter.find(a=>a.id===n.id)));
 await s.record('29-original-note-values.json',{before:beforeNotes,after:originalsAfter,additionalNotes:afterNotes.filter(n=>!originalIDs.has(n.id)),originalEqual});if(!originalEqual)throw Error('An original note value changed');
 await s.fs.mkdir(s.path.join(s.evidence,'final-pairs'),{recursive:true});const pairs=[];
 async function capture(name,p,url,width,height,id,state){
  await p.setViewportSize({width,height});await p.goto(url+'?note='+id);const content=p.getByRole('textbox',{name:'筆記內容',exact:true});await content.waitFor();await p.evaluate(()=>document.fonts.ready);
  const pane=p.locator('.note-workspace.kind-document').filter({visible:true});await pane.hover();await p.mouse.wheel(0,-100000);await s.delay(200);await p.mouse.move(0,0);await p.locator('.content-toolbar').click({position:{x:4,y:4}});
  await s.shot('final-pairs/'+name+'-'+state+'-'+width,p);
  const metrics=await p.evaluate(()=>{
   const body=document.querySelector('.bn-editor'),title=document.querySelector('.document-title');const rect=e=>e?e.getBoundingClientRect().toJSON():null;
   const mobile=[...document.querySelectorAll('button')].find(e=>e.getAttribute('aria-label')==='筆記總覽'&&e.getClientRects().length);
   let nav=mobile;while(nav&&getComputedStyle(nav).position!=='fixed')nav=nav.parentElement;
   let visibleCharacters=0;const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);let node;
   while(node=walker.nextNode()){let offset=0;for(const char of node.textContent){const start=offset;offset+=char.length;if(!char.trim())continue;const r=document.createRange();r.setStart(node,start);r.setEnd(node,offset);const box=r.getBoundingClientRect();if(box.width<=0||box.top<0||box.bottom>innerHeight||box.left<0||box.right>innerWidth)continue;const hit=document.elementFromPoint((box.left+box.right)/2,(box.top+box.bottom)/2);if(hit&&body.contains(hit))visibleCharacters++;}}
   return{viewport:{width:innerWidth,height:innerHeight},overflow:document.documentElement.scrollWidth-innerWidth,body:rect(body),title:rect(title),bottomNavigation:rect(nav),navigationClass:nav?.className??null,visibleCharacters,visibleCharacterMethod:'Non-whitespace Unicode characters whose full range is inside the viewport and whose centre hit-tests to the editor; fixed headers/navigation therefore occlude text.',paragraphLineHeight:getComputedStyle(body.querySelector('p')).lineHeight,bodyFontSize:getComputedStyle(body).fontSize,scrollTop:document.querySelector('.note-workspace')?.scrollTop};
  });
  return{title:await p.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),body:await content.innerText(),metrics};
 }
 for(const[width,height]of[[1440,900],[390,844],[320,568]])for(const[state,id]of[['reading','248070a7-c870-4b91-ae22-f84eb4868485'],['structured','f589a00e-d457-414f-b1b9-778178e55090']]){
  const before=await capture('before',s.baselinePage,s.baseline.url,width,height,id,state),after=await capture('after',s.candidatePage,s.runtime.url,width,height,id,state);const row={state,width,height,before,after,titleEqual:before.title===after.title,fullBodyEqual:before.body===after.body};pairs.push(row);await s.record('29-final-pairs-progress.json',pairs);
  s.out({finalPair:state,width,fullBodyEqual:row.fullBodyEqual,bodyWidths:[before.metrics.body.width,after.metrics.body.width],visibleCharacters:[before.metrics.visibleCharacters,after.metrics.visibleCharacters],navigation:[before.metrics.navigationClass,after.metrics.navigationClass],overflow:[before.metrics.overflow,after.metrics.overflow]});if(!row.titleEqual||!row.fullBodyEqual||after.metrics.overflow)throw Error('Matched content/viewport differs');
 }
 await s.record('29-final-matched-pairs.json',{input:'input-complete-workspace.zip',originalNotes:beforeNotes.length,originalEqual,additionalAuthorNotes:afterNotes.length-beforeNotes.length,source:s.source,baselineSource:s.baselineSource,pairs});s.page=s.candidatePage;return{pairs:pairs.length,originalNotes:beforeNotes.length,originalEqual};
}