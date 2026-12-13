// 只重播會觸發兩個檔案讀取器的拖放路徑，對照原生開啟按鈕及上游。
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=process.cwd(),base=path.resolve('arena/mature-extension'),priv=path.join(__dirname,'../private');
const data=JSON.parse(fs.readFileSync(path.join(priv,'review-data.json'),'utf8'));
const trial=process.argv[2]||'drop-1';
const out=path.join(__dirname,trial);fs.mkdirSync(out);
const save=(name,obj)=>fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(obj,null,2)+'\n');
save('sentinel',{draft:data.sentinelDraft,versions:[data.sentinelVersion]});save('invalid',data.invalid);
const target=path.join(priv,'review-fixture.json'), sentinel=path.join(out,'sentinel.json');
const results={trial,usage:{actualTokens:null,actualCostUSD:null},steps:[]};
function log(phase,val){results.steps.push({at:new Date().toISOString(),phase,val});save('actions',results)}
async function test(b,site,method,valid){
 const name=[site,method,valid?'valid':'invalid'].join('-');
 const env=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 const app=site==='original'?path.join(base,'inputs/editor-versions/app'):path.join(base,'firsts',site,'site');
 const addr='http://127.0.0.1:43106/';
 await env.route('**/*',async r=>{if(!r.request().url().startsWith(addr))return r.abort();const f=path.join(app,new URL(r.request().url()).pathname);if(!fs.existsSync(f))return r.fulfill({status:404,body:''});return r.fulfill({path:f})});
 const p=await env.newPage();p.setDefaultTimeout(2600);p.on('pageerror',e=>log('頁面錯誤',e.message));
 const click=t=>p.locator(t).first().click(),wait=()=>p.waitForTimeout(360);
 const open=async file=>{const fc=p.waitForEvent('filechooser');await click('#openbutton');await (await fc).setFiles(file);await wait()};
 const observe=async phase=>{
  await wait();const state=await p.evaluate(()=>({title:document.title,editor:document.querySelector('.CodeMirror').CodeMirror.getValue(),preview:document.querySelector('#out').innerHTML,dialog:[...document.querySelectorAll('dialog[open]')].map(d=>d.innerText),saved:localStorage.getItem('content')}));
  log(name+'/'+phase,state);await p.screenshot({path:path.join(out,name+'-'+phase+'.png')});return state;
 };
 const exportWork=async phase=>{
  const isOriginal=site==='original';await click(isOriginal?'#savebutton':'#versionsButton');
  const d=p.waitForEvent('download');await click(isOriginal?'#saveas-markdown':'#exportJSON');const f=await d;
  const dest=path.join(out,name+'-'+phase+'-'+f.suggestedFilename());await f.saveAs(dest);
  if(!isOriginal)await click('#closeVersions');await wait();
  const txt=new TextDecoder('utf8',{fatal:true}).decode(fs.readFileSync(dest));log(name+'/下載',path.basename(dest));return isOriginal?txt:JSON.parse(txt);
 };
 try{
  log('開始',name);await p.goto(addr+'index.html');await wait();
  if(site==='original'){await open(path.join(base,'inputs/editor-versions/announcement.md'))}
  else {await open(sentinel);await click('#replace');await wait()}
  const before=await observe('before');const original=await exportWork('before');
  const file=valid?target:path.join(out,'invalid.json');
  if(method==='button')await open(file);
  else {
   const loc=p.locator('.CodeMirror-scroll');const xy=await loc.boundingBox();
   log(name+'/投放位置',xy);
   if(trial==='drop-1')await loc.drop({files:file});
   else {
    const cd=await env.newCDPSession(p),data={items:[],files:[file],dragOperationsMask:1};
    try{for(const type of ['dragEnter','dragOver','drop'])await cd.send('Input.dispatchDragEvent',{type,x:Math.round(xy.x+120),y:Math.round(xy.y+50),data})}
    finally{await cd.detach()}
   }
  }
  const confirm=await observe('confirm');
  if(site!=='original')await p.getByRole('button',{name:valid?'Cancel':'Close',exact:true}).click();
  const final=await observe('after'),after=await exportWork('after');
  log('比對',{name,changedBeforeChoice:before.editor!==confirm.editor,changedAfter:final.editor!==before.editor,exportSame:JSON.stringify(original)===JSON.stringify(after),canUndo:site!=='original'&&final.editor!==before.editor});
  if(site!=='original'&&final.editor!==before.editor){await p.locator('.CodeMirror-lines').click({position:{x:53,y:20}});await p.keyboard.press('Control+z');await observe('undo');const undo=await exportWork('undo');log('單次復原',{name,equal:JSON.stringify(original)===JSON.stringify(undo)})}
 }catch(e){log('首次受阻',{name,error:e.message});await p.screenshot({path:path.join(out,name+'-stopped.png')})}
 finally{await env.close()}
}
(async()=>{let b;try{b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});results.browser=b.version();
 for(const [id,action,valid] of (trial==='drop-1'?[['u05','button',true],['u05','button',false],['u05','editor',true],['u05','editor',false],['original','editor',true]]:[['u05','editor',true],['u05','editor',false],['original','editor',true]]))await test(b,id,action,valid);
 }finally{if(b)await b.close()}console.log(JSON.stringify(results.steps.filter(s=>['首次受阻','比對','單次復原','頁面錯誤'].includes(s.phase))))})();
