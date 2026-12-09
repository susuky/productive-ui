
C.settleRecipient=async(label,port)=>{
 const result=C.recipientResults.find(row=>row.label===label);
 const name='recipient-'+label,state=path.join(C.runtime,'runtime-'+name),profile=path.join(C.runtime,'profile-'+name),origin='http://127.0.0.1:'+port;
 const serverName='atlas-'+name+'-settle';
 C.spawn(serverName,'/home/nvidia/ping/markword/.venv/bin/python',[C.launcher,'--dist',C.outputDist,'--state',state,'--backend-root',C.base,'--port',String(port)],{env:{NODE_BINARY:C.node}});
 for(let i=0;i<60;i++){try{if((await fetch(origin)).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 const context=await C.pw.chromium.launchPersistentContext(profile,{executablePath:C.chromium,headless:false,viewport:{width:390,height:844},acceptDownloads:true,env:C.env,args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1000']});
 C.contexts['settle-'+label]=context;C.page=context.pages()[0]||await context.newPage();C.page.setDefaultTimeout(10000);
 await C.page.goto(origin+'/#/train?session='+C.noteSession,{waitUntil:'networkidle'});
 await C.page.getByRole('button',{name:'Workout notes',exact:true}).waitFor();await C.page.getByRole('button',{name:'Workout notes',exact:true}).click();
 const restored=await C.page.getByRole('textbox',{name:'Workout notes',exact:true}).inputValue();
 await C.capture('41-'+name+'-recovered-pending-note',C.page);
 await C.page.getByRole('button',{name:'Save notes',exact:true}).click();
 await C.page.locator('dialog[open] .workout-form').waitFor({state:'hidden'});
 await C.page.reload({waitUntil:'networkidle'});await C.page.getByRole('button',{name:'Workout notes',exact:true}).waitFor();await C.page.getByRole('button',{name:'Workout notes',exact:true}).click();
 const saved=await C.page.getByRole('textbox',{name:'Workout notes',exact:true}).inputValue();
 await C.capture('42-'+name+'-settled-saved-reloaded',C.page);await C.page.locator('dialog[open] button[aria-label="Close"]').click();
 const exported=await C.exportBackup(name+'-settled-final-complete.atlas','43-'+name+'-settled-final');
 const document=C.parseNative(exported.output);
 result.initialExport=result.exported;result.initialNative=result.native;
 result.exported=exported;result.native=C.nativeSummary(document);result.saved=saved;result.noteSavedMatches=saved===result.noteAfter;
 const observation={label,restoredPendingMatches:restored===result.noteAfter,savedMatches:saved===result.noteAfter,saveCompletion:'Waited for the form dialog to close after Save notes before reloading',initialExport:result.initialExport,finalExport:exported,native:result.native};
 C.save('raw/'+name+'-settled-save.json',{...observation,restored,saved});C.save('raw/'+name+'-continuation-final.json',result);
 await context.close();delete C.contexts['settle-'+label];const stopped=await C.stop(serverName);
 return {...observation,stopped};
};
return {a:await C.settleRecipient('a',27564),b:await C.settleRecipient('b',27566)};
