const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const base=path.resolve('arena/mature-extension'),out=path.join(__dirname,process.argv[2]||'neighbors-fixed');fs.mkdirSync(out);
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),D=read(path.join(__dirname,'inputs/review-data.json')),F=read(path.join(__dirname,'inputs/review-fixture.json'));
const sentinel={draft:D.sentinelDraft,versions:[D.sentinelVersion]},text='# Dropped announcement\n\n直接開檔：漢字、逗號與兩個空格。  \n',payload='〔拖入文字〕';
fs.writeFileSync(path.join(out,'sentinel.json'),JSON.stringify(sentinel));fs.writeFileSync(path.join(out,'announcement.md'),text);
const cases=[];let browser;
async function run(phase,action){
 const dir=path.join(out,phase+'-'+action);fs.mkdirSync(dir);const events=[],log=(kind,value)=>{events.push({at:new Date().toISOString(),kind,value});fs.writeFileSync(path.join(dir,'events.json'),JSON.stringify(events,null,2)+'\n')};
 const ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const addr='http://127.0.0.1:43108/',app=phase==='after'?path.join(__dirname,'site'):path.join(base,'firsts/u05/site');
 await ctx.route('**/*',r=>{if(!r.request().url().startsWith(addr))return r.abort();const file=path.join(app,new URL(r.request().url()).pathname);return fs.existsSync(file)?r.fulfill({path:file}):r.fulfill({status:404,body:''})});
 const p=await ctx.newPage();p.setDefaultTimeout(3500);p.on('dialog',async d=>{log('dialog',d.message());await d.accept()});const wait=()=>p.waitForTimeout(300);
 const open=async file=>{const e=p.waitForEvent('filechooser');await p.locator('#openbutton').click();await(await e).setFiles(file);await wait()};
 const peek=()=>p.evaluate(()=>({draft:document.querySelector('.CodeMirror').CodeMirror.getValue(),saved:localStorage.getItem('content'),title:document.title,preview:document.querySelector('#out').innerText}));
 const download=async label=>{await p.locator('#versionsButton').click();const e=p.waitForEvent('download');await p.locator('#exportJSON').click();const d=await e,file=path.join(dir,label+'-'+d.suggestedFilename());await d.saveAs(file);await p.locator('#closeVersions').click();const result=read(file);log('native-download',{file:path.basename(file),data:result});return result};
 const result={phase,action,passed:false};
 try{
  await p.goto(addr+'index.html');await wait();await open(path.join(out,'sentinel.json'));await p.locator('#replace').click();await wait();await p.getByRole('button',{name:'Browser Save',exact:true}).click();await p.getByRole('button',{name:'OK',exact:true}).click();await wait();
  const before=await download('before');assert.deepEqual(before,sentinel);log('before',await peek());
  const loc=p.locator('.CodeMirror-scroll');
  if(action==='text'){
   const box=await loc.boundingBox(),cd=await ctx.newCDPSession(p),data={items:[{mimeType:'text/plain',data:payload}],files:[],dragOperationsMask:1};
   for(const type of ['dragEnter','dragOver','drop'])await cd.send('Input.dispatchDragEvent',{type,x:Math.round(box.x+120),y:Math.round(box.y+50),data});await cd.detach();
  }else{
   await loc.drop({files:action==='accept'?path.join(__dirname,'inputs/review-fixture.json'):path.join(out,'announcement.md')});await wait();if(action==='accept')await p.locator('#replace').click();
  }
  await wait();log('after',await peek());await p.screenshot({path:path.join(dir,'after.png')});const after=await download('after');assert.equal((await peek()).saved,sentinel.draft);
  if(action==='accept')assert.deepEqual(after,F);
  if(action==='markdown'){assert.equal(after.draft,text);assert.deepEqual(after.versions,sentinel.versions)}
  if(action==='text'){
   assert.equal(after.draft.split(payload).length-1,1);assert.equal(after.draft.replace(payload,''),sentinel.draft);assert.deepEqual(after.versions,sentinel.versions);
   await p.locator('.CodeMirror-lines').click({position:{x:55,y:20}});await p.keyboard.press('Control+z');await wait();assert.deepEqual(await download('undo'),sentinel);
  }
  await p.reload();await wait();const reopened=await download('reload');assert.equal(reopened.draft,sentinel.draft);assert.deepEqual(reopened.versions,action==='accept'?F.versions:sentinel.versions);result.passed=true;
 }catch(e){result.error=e.stack;log('first-failure',e.stack);await p.screenshot({path:path.join(dir,'failure.png')})}finally{cases.push(result);fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({cases,actualTokens:null,costUSD:null},null,2)+'\n');await ctx.close();console.log(JSON.stringify(result))}
}
(async()=>{try{browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});for(const phase of ['before','after'])for(const action of ['accept','markdown','text'])await run(phase,action)}finally{if(browser)await browser.close()}if(cases.some(x=>!x.passed))process.exitCode=1})();
