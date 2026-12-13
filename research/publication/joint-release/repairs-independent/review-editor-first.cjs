const { chromium } = require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),util=require('node:util');
const out=path.resolve(__dirname,process.argv[2]), scope=process.argv[3], mapUrl=process.argv[4], editorUrl=process.argv[5];
fs.mkdirSync(out,{recursive:true});
const evidence={started:new Date().toISOString(),scope,results:[]};
const write=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2)+'\n');
const sample=path.resolve('arena/transfer-fourth/inputs/map-rounds/samples/round.json'), read=name=>JSON.parse(fs.readFileSync(name,'utf8'));
const fixture=path.resolve('arena/mature-extension/judging/editor-versions/review-fixture.json');
const sites={old:'arena/transfer-fourth/follow-up/r12-correction/site',ready:'arena/transfer-fourth/follow-up/r12-ready/site',doc:'docs/arena/candidates/transfer4-r12-corrected',prior:'arena/mature-extension/firsts/u05/site',fixed:'.artifacts/joint-iteration/mature-extension/u05-drop-repair/site'};
let base,browser;
async function scenario(name,fn) {
  const r={name,errors:[],checks:[],start:new Date().toISOString()};
  evidence.results.push(r);
  const contexts=[];
  const open=async(width=1440,height=900)=>{
    const mobile=width===320;
    const c=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,acceptDownloads:true});
    contexts.push(c);
    const p=await c.newPage();
    p.setDefaultTimeout(5000);
    p.on('pageerror',e=>r.errors.push(String(e)));
    p.on('dialog',dialog=>dialog.accept());
    const cd=await c.newCDPSession(p);
    return {c,p,cd,mobile};
  };
  const check=(what,ok,actual)=>r.checks.push({what,ok:!!ok,actual});
  const shot=async(p,phase)=>p.screenshot({path:path.join(out,name+'-'+phase+'.png'),timeout:4000});
  const download=async(p,selector,phase)=>{
    const pending=p.waitForEvent('download');
    await p.locator(selector).click();
    const d=await pending;
    const file=path.join(out,name+'-'+phase+'.json');
    await d.saveAs(file);
    const body=read(file);
    (r.downloads??=[]).push({file:path.basename(file),suggested:d.suggestedFilename()});
    return {body,file};
  };
  try {await fn({r,open,check,shot,download,name})} catch(e){r.halted=String(e.stack);const last=contexts.at(-1)?.pages().at(-1);if(last && !last.isClosed())await shot(last,'halted').catch(()=>{});}
  finally {for (const c of contexts) await c.close().catch(()=>{});}
  r.end=new Date().toISOString();
  r.ok=!r.errors.length && !r.halted && r.checks.every(c=>c.ok);
  write(name+'-checks.json',r);
  console.log(JSON.stringify({name,ok:r.ok,halted:r.halted,errors:r.errors,failed:r.checks.filter(c=>!c.ok),startup:r.startup}));
}
const same=util.isDeepStrictEqual;
const server=http.createServer((req,res)=>{
  const [key,...parts]=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).split('/').slice(1);
  if(!Object.hasOwn(sites,key)||parts.includes('..'))return res.writeHead(404).end();
  const f=path.resolve(sites[key],parts.join('/')||'index.html');
  const m={'.css':'text/css','.html':'text/html','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff','.json':'application/json'};
  if(!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':m[path.extname(f)]||'application/octet-stream','Content-Length':fs.statSync(f).size});
  fs.createReadStream(f).pipe(res);
});
async function run(){
  if(!mapUrl&&!editorUrl){await new Promise(done=>server.listen(0,'127.0.0.1',done));base='http://127.0.0.1:'+server.address().port+'/';}
  try{
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
    evidence.browser=browser.version();
    if(scope.startsWith('edit')||scope==='all')await edits();
    if(scope.startsWith('map')||scope==='all')await maps();
  }finally{
    await browser?.close();if(server.listening)server.close();
    write('checks.json',evidence);
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
async function edits() {
 const pkg=read(fixture);
 const acceptedFile=path.join(out,'import-versions.json');
 write('import-versions.json',pkg);
 const invalid=structuredClone(pkg);invalid.versions[1].id=invalid.versions[0].id;
 invalid.draft='錯誤的進站檔案\n';write('duplicate-ids.json',invalid);
 const initial='# 晨班設備清單\n\n請交給周小姐  \n九樓倉庫 📦\n';
 const md='# 午後公告\n\n- 菜單已備妥  \n- 請各組就座\n';
 fs.writeFileSync(path.join(out,'announcement.md'),md);
 const scratch=initial+'臨時修改，尚未存到瀏覽器。\n';
 const flavor=editorUrl?['live-editor']:scope==='edit-before'?['prior']:scope==='edit-after'?['fixed']:['prior','fixed'];
 for (const variant of flavor){
  await scenario(variant,async({r,open,check,shot,download,name})=>{
   const {p,cd}=await open();
   r.url=editorUrl||base+variant+'/';
   await p.addInitScript(()=>{
    window.drops=[];
    document.addEventListener('drop',e=>window.drops.push({trusted:e.isTrusted,insideEditor:!!e.target.closest('.CodeMirror'),types:[...e.dataTransfer.types],files:[...e.dataTransfer.files].map(file=>file.name),target:e.target.className}),true);
   });
   await p.goto(r.url,{timeout:45000});
   await p.locator('.CodeMirror-lines').waitFor();
   async function edit(text){
    await p.locator('.CodeMirror-lines').click();
    await p.keyboard.press('Control+a');await p.keyboard.insertText(text);
   }
   async function save(phase){
    await p.locator('#versionsButton').click();
    const {body}=await download(p,'#exportJSON',phase);
    await p.locator('#closeVersions').click();
    return body;
   }
   async function drop({file,text}) {
    const pos=await p.locator('.CodeMirror-lines').boundingBox();
    const x=Math.round(pos.x+60),y=Math.round(pos.y+17);
    const data=file?{items:[],files:[file],dragOperationsMask:1}:{items:[{mimeType:'text/plain',data:text}],dragOperationsMask:1};
    for(const type of ['dragEnter','dragOver','drop'])await cd.send('Input.dispatchDragEvent',{type,x,y,data});
    await p.waitForTimeout(250);
    const drops=await p.evaluate(()=>window.drops);
    const item=drops.at(-1);
    check((file?path.basename(file):'純文字')+' 瀏覽器原生拖放到 CodeMirror',item?.trusted&&item?.insideEditor&&(file?item.files[0]===path.basename(file):item.files.length===0 && item.types.includes('text/plain')),item);
   }
   async function respond(accept=false,error=false,phase){
    await p.locator('#transfer[open]').waitFor();
    const title=await p.locator('#transferTitle').innerText(),description=await p.locator('#transferDescription').innerText();
    check(phase+' 對話框',error?title.includes('Invalid')&&!(await p.locator('#replace').isVisible()):title.includes('Replace')&&description.includes('Browser Save')&&await p.locator('#replace').isVisible(),{title,description});
    await shot(p,phase);
    await p.locator(accept?'#replace':'#cancelTransfer').click();
    await p.locator('#transfer[open]').waitFor({state:'hidden'});
    await p.waitForTimeout(180);
   }
   async function openFile(file) {
    const choosing=p.waitForEvent('filechooser');await p.locator('#openbutton').click();await (await choosing).setFiles(file);
   }
   await edit(initial);await p.locator('#browsersavebutton').click();
   await p.locator('.sweet-alert button.confirm').click();
   await p.locator('.sweet-overlay').waitFor({state:'hidden'});
   await p.locator('#versionsButton').click();
   await p.locator('#versionName').fill('晨班原稿');
   await p.locator('#saveVersion button').click();
   await p.locator('#closeVersions').click();
   await edit(scratch);
   const original=await save('start');
   check('Browser Save 後另存版本並留下尚未儲存的改稿',original.draft===scratch&&original.versions.length===1&&original.versions[0].text===initial,original);
   await openFile(acceptedFile);await respond(false,false,'open-cancel');
   check('Open 取消後整包未變',same(await save('open-cancel'),original));
   await drop({file:acceptedFile});await respond(false,false,'drag-cancel');
   const canceled=await save('drag-cancel');await shot(p,'drag-cancel-final');
   check(variant==='prior'?'重現取消後檔案文字混入草稿':'拖放後取消，整包未變',variant==='prior'?canceled.draft.includes('"versions"')&&!same(canceled,original):same(canceled,original),{length:canceled.draft.length,originalLength:original.draft.length,versionsEqual:same(canceled.versions,original.versions)});
   if(variant==='prior')await edit(scratch);
   await drop({file:path.join(out,'duplicate-ids.json')});await respond(false,true,'invalid');
   const rejected=await save('invalid');await shot(p,'invalid-final');
   check(variant==='prior'?'重現無效檔案文字混入草稿':'拒收重複 ID 後整包未變',variant==='prior'?rejected.draft.includes('"versions"')&&!same(rejected,original):same(rejected,original),{length:rejected.draft.length,originalLength:original.draft.length,versionsEqual:same(rejected.versions,original.versions)});
   if(variant==='prior')return;
   await drop({file:acceptedFile});await respond(true,false,'replace');
   const replaced=await save('accepted');
   check('同名版本保留原 ID、次序、每個字元與換行',same(replaced,pkg),replaced.versions.map(v=>v.id));
   await p.locator('#versionsButton').click();
   await p.locator('#versionList .versionRow').last().click();
   await p.locator('#restoreVersion').click();
   await p.waitForFunction(t=>document.querySelector('#out h1')?.textContent===t,pkg.versions[0].text.split('\n')[0].slice(2));
   await shot(p,'restore');
   const restored=await save('restore');
   check('復原最早版本，預覽及標題同步',same(restored,{...pkg,draft:pkg.versions[0].text})&&(await p.title()).includes('Harbor'),await p.title());
   await p.keyboard.press('Control+z');
   await p.waitForTimeout(250);
   check('一般編輯器單次 Ctrl+Z 回到完整匯入稿',same(await save('one-undo'),pkg));
   await drop({file:path.join(out,'announcement.md')});
   const markdown=await save('markdown');
   check('Markdown 拖入後全文替換且保留版本',same(markdown,{...pkg,draft:md}),markdown.draft);
   const added='夾入純文字';
   await drop({text:added});
   const insertion=await save('plain');
   check('一般文字拖入只插入一次',insertion.draft.includes(added)&&same({...insertion,draft:insertion.draft.replace(added,'')},markdown),insertion.draft);
   await shot(p,'plain');
   await p.keyboard.press('Control+z');await p.waitForTimeout(180);
   check('純文字拖放單次 Ctrl+Z 回到 Markdown',same(await save('plain-undo'),markdown));
   await p.reload({timeout:45000});await p.locator('.CodeMirror-lines').waitFor();
   await shot(p,'reload');
   const afterReload=await save('reload');
   check('重載回 Browser Save 原稿，保留最新接受的版本列',same(afterReload,{...pkg,draft:initial}),{draft:afterReload.draft,ids:afterReload.versions.map(v=>v.id)});
  });
 }
}
