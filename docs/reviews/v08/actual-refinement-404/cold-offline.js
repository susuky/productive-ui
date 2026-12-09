
await C.contexts.main.close();delete C.contexts.main;delete C.pages.main;
const stopped=await C.stop('atlas-main');
let reachable=false;try{reachable=(await fetch(C.origin.main)).ok}catch{}
C.contexts.cold=await C.pw.chromium.launchPersistentContext(C.mainProfile,{executablePath:C.chromium,headless:false,offline:true,viewport:{width:390,height:844},acceptDownloads:true,env:C.env,args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1000']});
C.page=C.contexts.cold.pages()[0]||await C.contexts.cold.newPage();C.pages.cold=C.page;C.page.setDefaultTimeout(10000);
await C.page.goto(C.origin.main+'/#/plans?program='+C.programId,{waitUntil:'domcontentloaded'});
await C.page.getByRole('button',{name:'Resume draft: Wednesday — Upper B',exact:true}).waitFor();
await C.capture('31-cold-offline-plan-rows',C.page);
await C.page.getByRole('button',{name:'Resume draft: Wednesday — Upper B',exact:true}).click();
await C.page.locator('dialog[open] details.plan-metadata > summary').click();
const editor=C.page.locator('dialog[open] textarea[name="note"]');
const before=await editor.inputValue(),matches=before===C.continuedPlanNote;
await editor.press('Control+End');await C.page.keyboard.type('\nOffline check: keep the narrow neutral handle in the lower drawer and confirm bench 3 on arrival.',{delay:3});
C.coldPlanNote=await editor.inputValue();
await C.page.getByText('Draft saved',{exact:true}).waitFor();
await C.capture('32-cold-offline-plan-continued',C.page);
await C.page.locator('dialog[open] button[aria-label="Close"]').click();
const links=[...C.mediaTargets].sort((a,b)=>Number(b.kind==='sessions')-Number(a.kind==='sessions'));
const unique=[...new Map(links.map(item=>[item.asset,item])).values()];
C.coldMedia=[];
for(const item of unique){
 let target=C.originalRows.find(row=>row.id===item.id);
 if(target.kind==='sets')target=C.originalRows.find(row=>row.id===target.data.blockId);
 const sessionId=target.kind==='sessions'?target.id:target.data.sessionId;
 await C.page.goto(C.origin.main+'/#/train?session='+sessionId,{waitUntil:'domcontentloaded'});
 const attachments=C.page.getByRole('button',{name:/^Workout attachments · /});await attachments.waitFor();await attachments.click();
 const preview=C.page.getByRole('button',{name:'Preview attachment '+item.asset,exact:true}).first();await preview.click();
 const image=C.page.getByRole('img',{name:item.asset,exact:true});await image.waitFor();
 await C.page.getByRole('button',{name:'Show actual size',exact:true}).click();
 const dimensions=await image.evaluate(e=>({naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight,complete:e.complete,renderedWidth:e.getBoundingClientRect().width}));
 C.coldMedia.push({asset:item.asset,sessionId,...dimensions});
 await C.capture('33-cold-original-'+C.coldMedia.length,C.page);
 await C.page.getByRole('button',{name:'Close image',exact:true}).click();
 await C.page.locator('dialog[open] button[aria-label="Close"]').click();
}
C.save('raw/cold-offline-complete-work.json',{stopped,serverReachable:reachable,networkDisabledBeforeNavigation:true,online:await C.page.evaluate(()=>navigator.onLine),planBefore:before,planExpected:C.continuedPlanNote,planMatches:matches,continued:C.coldPlanNote,media:C.coldMedia});
const exported=await C.exportBackup('cold-offline-complete.atlas','34-cold');
C.coldOutput=exported.output;C.coldNative=C.parseNative(C.coldOutput);
return {stopped,serverReachable:reachable,online:await C.page.evaluate(()=>navigator.onLine),planMatches:matches,media:C.coldMedia,exported,native:C.nativeSummary(C.coldNative)};
