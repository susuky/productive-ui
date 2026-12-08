export async function verifyFinalCue(g){
 await g.startServer('cue');await g.startChrome('cue-empty-fixed');await g.page.goto(g.url('cue'));
 const empty=[];
 for(const [width,height] of [[1440,1000],[390,844],[320,568]]){
  await g.page.setViewportSize({width,height});await g.page.reload();
  await g.page.waitForSelector('#empty-create',{state:'visible'});await g.snap('cue-after-empty-fixed-'+width);
  const rect=await g.page.locator('#empty-create').boundingBox();empty.push({width,height,visible:!!rect,rect});
 }
 for(const mode of ['font200','root-spacing200']){
  await g.page.reload();const initial=await g.page.evaluate(g.textTools.enlargeText,{factor:2,includeRoot:mode==='root-spacing200'});
  if(mode==='root-spacing200')await g.page.evaluate(()=>{const s=new CSSStyleSheet();s.replaceSync('body * {line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p {margin-block-end:2em!important}');document.adoptedStyleSheets=[...document.adoptedStyleSheets,s]});
  const observed=await g.page.evaluate(g.textTools.observeEnlargedText,'empty-fixed');g.save('cue-after-empty-fixed-'+mode+'-fonts',{initial,observed});
  await g.snap('cue-after-empty-fixed-320-'+mode);await g.page.locator('#empty-create').scrollIntoViewIfNeeded();
  const control=await g.page.evaluate(g.measure.measureWorkspace,{workspace:'#empty-create'});g.save('cue-after-empty-fixed-'+mode+'-control',control);
  g.cueFlow.check(g,'empty create reachable '+mode,control.workspace.fullyVisible);
 }
 await g.page.reload();await g.tap('#empty-create');
 for(const field of ['title','date','doors','start','lead','notes'])await g.page.locator('[name="'+field+'"]').fill(g.cueInputs.source[field]);
 await g.tap('#form button[type="submit"]');await g.page.waitForSelector('#editor',{state:'hidden'});
 const created=await g.cueFlow.state(g);g.cueFlow.check(g,'mobile empty entry creates complete show',created.shows.length===1&&created.shows[0].notes===g.cueInputs.source.notes);
 const task=await g.cueFlow.createTask(g,g.cueInputs.source.tasks[0],{label:'cue-empty-entry-task'});await g.cueFlow.completeKeyboard(g,task.id,'cue-empty-entry-complete');
 const emptyNative=await g.cueFlow.exportCue(g,'cue-empty-entry-native');g.save('cue-empty-entry-fixed-result',{empty,nativeBytes:emptyNative.row.bytes,shows:emptyNative.state.shows.length,tasks:emptyNative.state.shows[0].tasks.length});
 await g.closeChrome();
 await g.startChrome('cue-fresh-b',{fresh:false});await g.page.goto(g.url('cue'));await g.page.reload();
 g.cueLatestBeforeCold=await g.cueFlow.exportCue(g,'cue-final-source-r2-native');await g.closeChrome();await g.stopServer();
 await g.startChrome('cue-fresh-b',{fresh:false,offline:true});await g.page.goto(g.url('cue'));await g.page.waitForSelector('.cue');
 const loaded=await g.cueFlow.state(g),comparison=g.cueFlow.compare(g.cueLatestBeforeCold.state,loaded);g.cueFlow.check(g,'final source whole cold exact state',comparison.equal);
 await g.pcdp.send('Network.setBypassServiceWorker',{bypass:true});
 const uncached=await g.page.evaluate(async()=>{const url=location.href+'offline-final-'+Date.now();try{const r=await fetch(url,{cache:'no-store'});return {url,ok:r.ok,status:r.status}}catch(e){return {url,ok:false,error:String(e)}}});
 await g.pcdp.send('Network.setBypassServiceWorker',{bypass:false});
 const proof={serverListening:await g.port(g.serverPort),nativeOnlineAfter:await g.page.evaluate(()=>navigator.onLine),uncached,comparison};g.save('cue-final-whole-cold-proof',proof);
 g.cueFlow.check(g,'final source unique bypass no-store fails',!proof.serverListening&&!uncached.ok&&!!uncached.error);
 const show=loaded.shows.find(s=>s.id===loaded.view.selected),last=show.tasks.at(-1);
 await g.page.locator('[data-edit-task="'+last.id+'"]').click();const updated=last.notes+'\n\n離線重開簽認：原始全文與器材交班已再次讀回。';
 await g.page.locator('[name="notes"]').fill(updated);await g.page.locator('#form button[type="submit"]').click();await g.page.waitForSelector('#editor',{state:'hidden'});await g.page.reload();
 g.cueFlow.check(g,'final source full offline correction saved', (await g.cueFlow.state(g)).shows.find(s=>s.id===show.id).tasks.find(t=>t.id===last.id).notes===updated);
 await g.snap('cue-final-cold-offline');g.cueLatestCold=await g.cueFlow.exportCue(g,'cue-final-cold-r2-native');await g.closeChrome();
 await g.startServer('cue');await g.startChrome('cue-fresh-c');await g.page.goto(g.url('cue'));
 g.save('cue-final-first-blank-proof',{localStorage:await g.page.evaluate(()=>localStorage.length),shows:await g.page.locator('.show-item').count()});
 await g.cueFlow.importCue(g,g.cueLatestCold.row.copy);const first=g.cueFlow.compare(g.cueLatestCold.state,await g.cueFlow.state(g));g.save('cue-final-first-restore-comparison',first);g.cueFlow.check(g,'final source first empty restore all values',first.equal);
 const work=await g.cueFlow.createTask(g,g.cueInputs.offlineTask,{draft:true,label:'cue-final-fresh-new-work'});await g.cueFlow.completeKeyboard(g,work.id,'cue-final-new-work-complete');await g.snap('cue-final-new-complete-work');
 g.cueLatestFinal=await g.cueFlow.exportCue(g,'cue-final-r2-native');await g.closeChrome();
 await g.startChrome('cue-fresh-d');await g.page.goto(g.url('cue'));
 g.save('cue-final-second-blank-proof',{localStorage:await g.page.evaluate(()=>localStorage.length),shows:await g.page.locator('.show-item').count()});
 await g.cueFlow.importCue(g,g.cueLatestFinal.row.copy);
 g.cueLatestRead=await g.cueFlow.exportCue(g,'cue-final-second-r2-native');const second=g.cueFlow.compare(g.cueLatestFinal.state,g.cueLatestRead.state);
 g.save('cue-final-second-restore-comparison',second);g.cueFlow.check(g,'final source second empty restore all values',second.equal);
 const original=await g.cueFlow.originalPreserved(g,g.cueOriginal,g.cueLatestRead.state,'cue-original-preserved-final-r2');
 await g.snap('cue-final-second-restore-r2');await g.closeChrome();await g.stopServer();
 const cleanup={chrome:g.ownedChrome(),serverListening:await g.port(g.serverPort),cdpListening:await g.port(g.cdpPort),children:g.children.map(x=>({label:x.label,pid:x.cp.pid,exitCode:x.cp.exitCode,signalCode:x.cp.signalCode}))};
 g.save('cue-final-cleanup-before-shoe',cleanup);
 const result={empty,proof,first,second,original,shows:g.cueLatestRead.state.shows.length,tasks:g.cueLatestRead.state.shows.reduce((n,s)=>n+s.tasks.length,0),nativeBytes:g.cueLatestRead.row.bytes,cleanup};
 g.save('cue-final-results',result);return result;
}
