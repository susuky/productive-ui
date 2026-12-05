
await page.goto('http://127.0.0.1:37003/',{waitUntil:'networkidle'});
await scale('home');await helpers.shot(label+'-home');
const entry=await page.getByRole('link',{name:'Open workspace',exact:true}).boundingBox();
const noScroll=entry.y>=0&&entry.y+entry.height<=page.viewportSize().height;
if(!noScroll)throw new Error('Workspace entry is outside first viewport');
await Promise.all([page.waitForURL('**/demo/?scene=inbox&mode=after'),page.mouse.click(entry.x+entry.width/2,entry.y+entry.height/2)]);
await page.waitForLoadState('networkidle');await scale('empty');
await helpers.shot(label+'-empty');
const choose=async(scene)=>{
 if(await page.locator('.scene-picker>summary').isVisible()){
  await page.locator('.scene-picker>summary').click();await scale('navigation');
  await page.locator('.scene-picker[open] [data-scene='+scene+']').click();
 }else await page.locator('.scenes [data-scene='+scene+']').click();
 await scale(scene);
};
await page.getByRole('button',{name:'New conversation',exact:true}).click();await scale('conversation-form');
await helpers.textInput(page.locator('#conversation-form [name=name]'),'Léa Martin・閱讀日');
await helpers.textInput(page.locator('#conversation-form [name=email]'),'lea@example.test');
await helpers.textInput(page.locator('#conversation-form [name=subject]'),inputs.H.title);
await helpers.textInput(page.locator('#conversation-form [name=body]'),inputs.H.long);
await helpers.shot(label+'-conversation-form');
await page.getByRole('button',{name:'Save conversation',exact:true}).click();await scale('conversation');
await helpers.textInput(page.locator('#reply-text'),inputs.H.long);await scale('reply-long');
await page.locator('#send-reply').click();await scale('saved-reply');
const replyExact=await page.locator('.sent-message p').textContent()===inputs.H.long;
const replyDownload=page.waitForEvent('download');await page.getByRole('button',{name:'Download reply 1',exact:true}).click();
const replyFile=await (await replyDownload).path(),replyNative=fs.readFileSync(replyFile,'utf8');
await page.getByRole('button',{name:'Edit conversation',exact:true}).click();await scale('edit-conversation');
const bodyExact=await page.locator('#conversation-form [name=body]').inputValue()===inputs.H.long;
await helpers.textInput(page.locator('#conversation-form [name=subject]'),inputs.H.revised);
await page.getByRole('button',{name:'Save conversation',exact:true}).click();await scale('edited-conversation');
await page.getByRole('button',{name:'Archive conversation',exact:true}).click();await scale('archive');
await page.getByRole('button',{name:'Undo',exact:true}).click();await scale('undo');
await helpers.textInput(page.locator('#reply-text'),inputs.H.short);
await choose('editor');await page.locator('#new-note').click();await scale('document-new');
await helpers.textInput(page.locator('#note-title'),inputs.H.title);
await helpers.textInput(page.locator('#note-body'),inputs.H.long);await scale('document-long');
await page.locator('#save-note').click();await scale('document-saved');
await page.evaluate(()=>navigator.serviceWorker.ready);
await context.setOffline(true);
await helpers.textInput(page.locator('#note-body'),inputs.H.long+'\n'+inputs.H.revisionNote);
await page.reload({waitUntil:'domcontentloaded'});await scale('offline-reload');
await page.locator('[data-note]').filter({hasText:inputs.H.title}).first().click();await scale('offline-document');
const offlineDraft=await page.locator('#note-body').inputValue();
await helpers.shot(label+'-offline-document');await helpers.geometry(label+'-offline-document');
if(await page.locator('#back-notes').isVisible())await page.locator('#back-notes').click();
await choose('inbox');
if(await page.locator('[data-ticket]').count())await page.locator('[data-ticket]').first().click();
await scale('offline-conversation');const replyDraft=await page.locator('#reply-text').inputValue();
await helpers.shot(label+'-offline-conversation');await helpers.geometry(label+'-offline-conversation');
await choose('analytics');await page.locator('#date-range').selectOption('7');await scale('analytics-seven');
const metrics=await page.locator('.metric-value').allTextContents();
await page.locator('[data-view=table]').click();await scale('analytics-table');
const tableRows=await page.locator('tbody tr').allTextContents();
const csvDownload=page.waitForEvent('download');await page.locator('#export-data').click();
const csvFile=await(await csvDownload).path(),csv=fs.readFileSync(csvFile,'utf8');
await helpers.shot(label+'-analytics-table');await helpers.geometry(label+'-analytics-table');
await page.locator('.demo-options>summary').click();await scale('workspace-menu');
const backupDownload=page.waitForEvent('download');await page.locator('#export-workspace').click();
const nativePath=await(await backupDownload).path(),native=JSON.parse(fs.readFileSync(nativePath,'utf8'));
const backup=path.join(pub,'downloads',label+'-workspace-native.json');fs.copyFileSync(nativePath,backup);
const w=native.workspace,checks={
 homeEntryNoScroll:noScroll,conversationOriginal:bodyExact,replyOriginal:replyExact,replyFileOriginal:replyNative===inputs.H.long,
 savedDocumentOriginal:w.notes.some(n=>n.body===inputs.H.long),documentDraftOriginalAndRevision:offlineDraft===inputs.H.long+'\n'+inputs.H.revisionNote,
 replyDraftOriginal:replyDraft===inputs.H.short,exportReplyOriginal:w.tickets[0].replies[0]===inputs.H.long,
 exportBodyOriginal:w.tickets[0].body===inputs.H.long,exportIntentionalSubject:w.tickets[0].subject===inputs.H.revised,
 activityCount:w.activity.length===6,metricsFromActions:JSON.stringify(metrics)===JSON.stringify(['1','1','1']),
 csvFromActions:csv.split('\n').slice(1).reduce((sum,line)=>sum+Number(line.split(',').at(-1)||0),0)===6
};
const result={label,two,viewport:page.viewportSize(),entry,checks,backup:path.relative(process.cwd(),backup),nativeOriginalFields:w,metrics,tableRows,csv};
fs.writeFileSync(path.join(pub,label+'-result.json'),JSON.stringify(result,null,2));
fs.appendFileSync(path.join(pub,'H28-matrix-results.jsonl'),JSON.stringify({label,two,viewport:page.viewportSize(),entry,checks,backup:result.backup})+'\n');
await context.setOffline(false);
if(Object.values(checks).some(x=>!x))throw new Error('H28 field comparison failed: '+JSON.stringify(checks));
return {label,checks,backup:result.backup};
