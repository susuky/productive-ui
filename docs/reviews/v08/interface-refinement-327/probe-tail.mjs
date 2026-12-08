
const observations={phase:process.env.PROBE_PHASE,startedAt:new Date().toISOString(),outline:[],inbox:[]};
async function recordOutline(page,width,height){
 const information=await page.evaluate(()=>{
  const el=document.querySelector('.outline-menu summary'),r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
  const ancestors=[];for(let a=el;a;a=a.parentElement){const s=getComputedStyle(a);const z=a.getBoundingClientRect();ancestors.push({tag:a.tagName,id:a.id,className:a.className,position:s.position,zIndex:s.zIndex,transform:s.transform,contain:s.contain,isolation:s.isolation,rect:{x:z.x,y:z.y,width:z.width,height:z.height}});}
  return {target:{x:r.x,y:r.y,width:r.width,height:r.height},hitStack:document.elementsFromPoint(x,y).slice(0,12).map(n=>({tag:n.tagName,id:n.id,className:n.className,text:n.innerText?.slice(0,120)})),ancestors,viewport:{width:innerWidth,height:innerHeight,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}};
 });
 await page.screenshot({path:resolve(output,'outline-'+width+'x'+height+'.png'),fullPage:false});
 return information;
}
try{
 browser=await chromium.launch({channel,headless:true,args:['--disable-dev-shm-usage']});
 observations.browser=browser.version();
 for(const [width,height] of [[390,844],[320,568],[390,480]]){
  const {context,page}=await session({width,height},false,true);
  try{
   await open(page,demoURL('editor'));await selectDocument(page,'1');await editSavedDocument(page);
   const original=await page.locator('#note-body').inputValue();
   await fillDocumentSource(page,original+'\nAccidental edit');
   await page.locator('#note-body').press('Control+z');
   assert.equal(await page.locator('#note-body').inputValue(),original);
   await page.locator('#note-body').press('Control+Shift+z');
   assert.equal(await page.locator('#note-body').inputValue(),original+'\nAccidental edit');
   await page.locator('#note-body').press('Control+z');
   await page.locator('#note-body').press('Control+y');
   assert.equal(await page.locator('#note-body').inputValue(),original+'\nAccidental edit');
   await page.locator('#note-body').press('Control+z');
   await textIncludes(page,'#save-state','Saved');
   await page.getByLabel('Document actions',{exact:true}).click();
   const result={width,height,...await recordOutline(page,width,height)};
   try{
    await page.locator('.outline-menu summary').click({timeout:1500});
    await page.locator('.outline-menu-items button').filter({hasText:'Ready to ship'}).click({timeout:1500});
    result.operated=true;result.selectionStart=await page.locator('#note-body').evaluate(el=>el.selectionStart);
    result.originalTextPreserved=await page.locator('#note-body').inputValue()===original;
   }catch(error){result.operated=false;result.error=String(error);}
   observations.outline.push(result);
  }finally{await context.close();}
 }
 for(const [width,height] of [[320,568],[390,480],[768,768],[1024,600],[1440,900]]){
  const {context,page}=await session({width,height},false,width<=760);
  try{
   await open(page,demoURL('inbox','after',true));
   const before={replyVisible:await page.locator('#jump-reply').isVisible(),firstTicketVisible:await page.locator('[data-ticket]').first().isVisible()};
   await page.screenshot({path:resolve(output,'inbox-initial-'+width+'.png'),fullPage:false});
   if(!before.replyVisible)await page.locator('[data-ticket]').first().click();
   await page.locator('#jump-reply').waitFor({state:'visible'});await page.locator('#jump-reply').click();await page.locator('#reply-text').fill('A reply reached through the visible Reply action.');
   const after={replyVisible:await page.locator('#jump-reply').isVisible(),send:await page.locator('#send-reply').boundingBox(),text:await page.locator('#reply-text').inputValue()};
   await page.screenshot({path:resolve(output,'inbox-reply-'+width+'.png'),fullPage:false});
   observations.inbox.push({width,height,before,after});
  }finally{await context.close();}
 }
}catch(error){observations.fatal=String(error.stack||error);process.exitCode=1;}
finally{
 observations.completedAt=new Date().toISOString();observations.consoleErrors=consoleErrors;
 await writeFile(resolve(output,'observations.json'),JSON.stringify(observations,null,2)+'\n');
 if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));
 console.log(JSON.stringify({phase:observations.phase,outline:observations.outline.map(x=>({width:x.width,height:x.height,operated:x.operated,hit:x.hitStack[0]})),inbox:observations.inbox,fatal:observations.fatal},null,2));
}
