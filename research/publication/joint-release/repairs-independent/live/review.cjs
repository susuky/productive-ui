const { chromium } = require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),util=require('node:util');
const out=path.resolve(__dirname,process.argv[2]), scope=process.argv[3], mapUrl=process.argv[4]||'https://susuky.github.io/productive-ui/arena/candidates/transfer4-r12-corrected/index.html', editorUrl=process.argv[5]||'https://susuky.github.io/productive-ui/arena/candidates/mature-u05-corrected/index.html';
fs.mkdirSync(out,{recursive:true});
const evidence={started:new Date().toISOString(),scope,release:{run:'49123124149',head:'1032a51638454c4a72ebc70d53c54e6be25cbfb7',source:'由主代理提供的 GitHub Pages 部署紀錄'},mapUrl,editorUrl,results:[]};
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
    const requestLog={viewport:{width,height},responses:[]};
    (r.contexts??=[]).push(requestLog);
    p.on('response',res=>{if(/\/(index\.html|app\.js|app\.css|leaflet\.js|floor\.svg|index\.js|versions\.js)(\?|$)/.test(res.url()))requestLog.responses.push({url:res.url(),status:res.status(),utc:new Date().toISOString(),lastModified:res.headers()['last-modified']})});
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
    evidence.finished=new Date().toISOString();write('checks.json',evidence);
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
   check('正式 Markdown 入口',p.url()===editorUrl,p.url());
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
   if(variant==='prior'){
    fs.writeFileSync(path.join(out,'scratch.md'),scratch);
    await openFile(path.join(out,'scratch.md'));await p.waitForTimeout(200);
    check('用 Open 回到未儲存草稿，拒收測試前再次下載',same(await save('invalid-start'),original));
   }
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
async function maps(){
 const source=read(sample);
 const modes=scope==='map-both'?['ready','doc']:mapUrl?['live-map']:scope==='map-before'?['old']:(scope==='map-after'||scope==='map-touch')?['ready']:scope==='map-doc'?['doc']:['old','ready'];
 const matrix=(scope==='map-both'||scope==='map-touch')?[[320,480,55000]]:scope==='map-doc'?[[1440,900,165000],[320,480,165000]]:[[1440,900,55000],[320,480,55000],[1440,900,165000],[320,480,165000]];
 const pointClick=async(p,mobile,{x,y})=>mobile?p.touchscreen.tap(x,y):p.mouse.click(x,y);
 const center=e=>{const r=e.getBoundingClientRect();return {x:Math.floor(r.x+r.width/2),y:Math.floor(r.y+r.height/2)};};
 for(const variant of modes)for(const [w,h,bps] of matrix){
  const before=variant==='old';
  const noEarlyPress=bps===165000;
  const more=bps===55000&&!before;
  await scenario(variant+'-'+w+'-'+bps,async({r,open,check,shot,download,name})=>{
   const {p,cd,mobile}=await open(w,h);
   r.url=mapUrl||base+variant+'/';
   r.conditions={width:w,height:h,mobile,latencyMs:240,downloadBps:bps};
   const choosers=[];
   let release,started=false,finished=false;
   const waitForImage=new Promise(done=>release=done);
   if(!before){
    await p.route('**/floor.svg*',async route=>{started=true;await waitForImage;await route.continue().catch(()=>{});});
    p.on('requestfinished',request=>{if(request.url().includes('floor.svg'))finished=true;});
   }
   p.on('filechooser',ch=>choosers.push(ch));
   await cd.send('Network.enable');
   await cd.send('Network.emulateNetworkConditions',{offline:false,latency:240,downloadThroughput:bps,uploadThroughput:bps});
   await p.addInitScript(()=>{
    window.rr=[];
    window.startState=function(){
      return {t:performance.now(),disabled:['import','export','add','home'].map(id=>document.getElementById(id)?.disabled),expand:!!document.getElementById('expand')?.getClientRects().length,hasMarkerMap:!!window.venueMap,loaded:document.readyState};
    };
    for(const type of ['pointerdown','click','DOMContentLoaded','load']){
     (type==='load'?window:document).addEventListener(type,e=>{
      if(e.type==='load'&&e.target!==document)return;
      const btn=e.target.closest?.('button,.point-pin');
      window.rr.push({event:type,target:btn?.id||btn?.getAttribute('aria-label'),trusted:e.isTrusted,...window.startState()});
     },true);
    }
   });
   try{
    const response=await p.goto(r.url,{waitUntil:'commit',timeout:45000});
    check('正式巡點入口',p.url()===mapUrl&&response?.status()===200,{status:response?.status(),url:p.url()});
    const fcp=await p.evaluate(()=>new Promise(resolve=>{
     const observer=new PerformanceObserver(entries=>{
      const f=entries.getEntries().find(e=>e.name==='first-contentful-paint');
      if(f){observer.disconnect();resolve(f.startTime);}
     });
     observer.observe({type:'paint',buffered:true});
    }));
    const button=await p.locator('#import').evaluate(center);
    const painted=await p.evaluate(()=>window.startState());
    r.firstPaintObservation=painted;
    await p.evaluate(f=>new Promise(done=>setTimeout(done,Math.max(0,f+350-performance.now()))),fcp);
    const early=await p.evaluate(()=>window.startState());
    if(!noEarlyPress)await pointClick(p,mobile,button);
    await shot(p,'early');
    const firstEvents=await p.evaluate(()=>window.rr);
    const observed=firstEvents.find(e=>e.event==='pointerdown');
    r.startup={fcpMs:fcp,early,button,attemptAfterFcp:observed?observed.t-fcp:null,chooserCount:choosers.length};
    if(before){
     check('舊版尚未綁定時已可點，實際首擊未開啟選檔器',early.disabled[0]===false&&!early.hasMarkerMap&&choosers.length===0&&firstEvents.some(e=>e.trusted&&e.event==='click'&&e.target==='import'),firstEvents);
     return;
    }
    if(!early.hasMarkerMap){
     check('載入中四個啟動控制皆停用、空清單收合鍵隱藏',early.disabled.every(x=>x===true)&&!early.expand&&choosers.length===0,early);
    }
    await p.waitForFunction(()=>!document.getElementById('import').disabled,null,{timeout:30000});
    const ready=await p.evaluate(()=>window.startState());
    if(!early.hasMarkerMap||noEarlyPress)await pointClick(p,mobile,await p.locator('#import').evaluate(center));
    if(!choosers.length)await p.waitForTimeout(120);
    r.firstEnabled={ready,chooserCount:choosers.length,started,finished};
    if(noEarlyPress){
      const input=await p.evaluate(()=>window.rr.filter(e=>e.event==='pointerdown'||e.event==='click'));
      check('就緒前零次按壓，整個分頁第一個實體動作觸發選檔器',input.filter(e=>e.event==='pointerdown').length===1&&input[0]?.hasMarkerMap&&input[0]?.target==='import'&&input[0]?.trusted&&choosers.length===1,input);
    }
    check('第一次可用點按只開一次選檔器，四個控制已就緒',choosers.length===1&&ready.disabled.every(x=>x===false)&&ready.hasMarkerMap,r.firstEnabled);
    if(!choosers.length)return;
    await choosers[0].setFiles(sample);
    await p.waitForFunction(()=>document.querySelectorAll('.point-pin').length===6);
    await p.locator('#export').click();
    const imported=await download(p,'#json','pending-image');
    const state=await p.evaluate(()=>({loaded:document.readyState,imgReady:!!document.querySelector('img.leaflet-image-layer')?.complete,selected:document.querySelector('.point-pin.active b')?.textContent}));
    r.pendingImage={started,finished,...state};
    check('底圖尚未載完時已能匯入並下載整包',started&&!finished&&!state.imgReady&&state.selected==='4'&&same(imported.body,source),r.pendingImage);
    await shot(p,'pending-image');
    release();
    await p.waitForLoadState('load',{timeout:30000});
    await p.waitForFunction(()=>document.querySelector('img.leaflet-image-layer')?.naturalWidth>0);
    if(!more)return;
    await p.locator('#home').click();
    await shot(p,'all');
    const pins=await p.locator('.point-pin').evaluateAll(nodes=>nodes.map(n=>{
     const rect=n.getBoundingClientRect();const x=Math.round(rect.x+rect.width/2),y=Math.round(rect.y+rect.height/2);
     return {i:Number(n.querySelector('b').textContent),x,y,hit:document.elementFromPoint(x,y)?.closest('.point-pin')?.querySelector('b')?.textContent};
    }));
    check('全館視角能直接命中六個地圖標記',pins.every(n=>Number(n.hit)===n.i),pins);
    const sequence=[6,3,4,2,1,5];const states=[];
    for(const i of sequence){
     await pointClick(p,mobile,pins.find(n=>n.i===i));
     states.push(await p.evaluate(()=>({marker:document.querySelector('.point-pin.active b')?.textContent,list:document.querySelector('#list li.active b')?.textContent,now:performance.now()})));
    }
    const buttonEdit=await p.locator('#list li.active .edit').evaluate(center);
    await pointClick(p,mobile,buttonEdit);
    const stateEdit=await p.evaluate(()=>({title:document.querySelector('#editorTitle').textContent,open:document.querySelector('#editor').open,note:document.querySelector('#note').value,now:performance.now()}));
    check('六站高速連點，標記、清單及立即編輯均指向最後選站',states.every((s,i)=>+s.marker===sequence[i]&&+s.list===sequence[i])&&stateEdit.open&&stateEdit.note===source.points[4].note,{states,stateEdit,buttonEdit});
    await shot(p,'immediate-edit');
    const note='已補 3 個杯子 🌿\n值班員小葵，茶水台再留 2 杯。';
    await p.locator('#note').fill(note);await p.locator('#save').click();
    await p.locator('#export').click();
    const sent=await download(p,'#json','sent');
    const expected=structuredClone(source);expected.points[4].note=note;expected.selectedId='water';expected.view=sent.body.view;
    check('只改第 5 站備註，保留其餘欄位與順序',same(sent.body,expected),sent.body.selectedId);
    const {p:q}=await open(w,h);
    await q.goto(r.url,{timeout:45000});
    const empty=await q.locator('#list li').count();
    const handoff=q.waitForEvent('filechooser');
    await pointClick(q,mobile,await q.locator('#import').evaluate(center));
    await (await handoff).setFiles(sent.file);
    await q.locator('#list li.active').waitFor();
    await shot(q,'received');
    await q.locator('#export').click();
    const received=await download(q,'#json','received');
    check('全新瀏覽器接手，重匯出連同選取、視角與座標完全一致',empty===0&&same(sent.body,received.body)&&same(received.body,expected),{empty,receivedView:received.body.view,sentView:sent.body.view});
    if(!mobile)await adjacent({p,check,shot,download});else await touchAdjacent({p,cd,check,shot,download});
   }finally{
    release();
    r.trustedEvents=await p.evaluate(()=>window.rr).catch(()=>[]);
   }
  });
 }
}
async function adjacent({p,check,shot,download}){
 const status=async()=>p.evaluate(()=>{const c=window.venueMap.getCenter();return {center:[c.lat,c.lng],zoom:window.venueMap.getZoom(),count:document.querySelectorAll('.point-pin').length,selected:document.querySelector('.point-pin.active b')?.textContent,open:document.querySelector('#editor').open};});
 const map=await p.locator('#map').boundingBox();
 const x=Math.round(map.x+map.width*.4),y=Math.round(map.y+map.height*.64);
 const before=await status();
 await p.mouse.dblclick(x,y,{delay:30});await p.waitForTimeout(450);
 const after=await status();
 check('地圖空白處雙擊放大，維持六站與原選站',after.zoom>before.zoom&&after.selected===before.selected&&after.count===6&&!after.open,{before,after});
 await p.mouse.move(x+30,y-50);await p.mouse.down();await p.mouse.move(x+170,y-10,{steps:14});await p.waitForTimeout(140);await p.mouse.up();await p.waitForTimeout(420);
 const pan=await status();
 check('拖曳空白處平移，站數與選取不變',!same(pan.center,after.center)&&pan.selected===before.selected&&pan.count===6&&!pan.open,pan);
 await p.locator('#home').click();
 await p.mouse.click(Math.round(map.x+5),Math.round(map.y+map.height*.50));
 const disabled=await p.locator('#here').evaluate(e=>({visible:!!e.getClientRects().length,disabled:e.disabled,message:e.textContent}));
 check('館外位置仍禁止新增',disabled.visible&&disabled.disabled,disabled);
 await p.locator('#clearPosition').click();await p.keyboard.press('ArrowRight');await p.waitForTimeout(440);
 const k=await status();
 check('方向鍵移動地圖中心',!same(k.center,before.center),k);
 await p.keyboard.press('Enter');await p.locator('#editor[open]').waitFor();await shot(p,'keyboard');
 const a=await p.locator('#editorTitle').innerText();
 check('地圖按 Enter 從中心新增',a==='新增巡點',a);
 await p.keyboard.press('Escape');
 await p.locator('#home').click();
 await p.locator('.point-pin.active').focus();await p.keyboard.press('Enter');
 const editFocused=await p.evaluate(()=>document.activeElement?.getAttribute('aria-label'));
 await p.keyboard.press('Enter');
 const restored=await p.locator('#editorTitle').innerText();
 check('標記 Enter 移交編輯鍵，再按 Enter 開啟正確站別',editFocused?.includes('5 號')&&restored.includes('5 號'),{editFocused,restored});
 await p.keyboard.press('Escape');
 await p.locator('#add').click();const valid=await p.locator('#here').isEnabled();
 check('館內中心允許新增',valid);
 await p.keyboard.press('Escape');
 await p.locator('#export').click();
 const finish=await download(p,'#json','after-adjacent');
 check('相鄰操作與取消後所有巡點資料保持一致',same(finish.body.points,read(finish.file.replace('after-adjacent','sent')).points));
}
async function touchAdjacent({p,cd,check,shot,download}){
 const state=()=>p.evaluate(()=>{const c=window.venueMap.getCenter();return {center:[c.lat,c.lng],zoom:window.venueMap.getZoom(),count:document.querySelectorAll('.point-pin').length,selected:document.querySelector('.point-pin.active b')?.textContent,open:document.querySelector('#editor').open};});
 const before=await state();
 await p.locator('#expand').tap();
 const expanded=await p.locator('#expand').getAttribute('aria-expanded');
 await p.locator('#expand').tap();
 check('手機匯入後清單可展開及收合',expanded==='true'&&await p.locator('#expand').getAttribute('aria-expanded')==='false');
 await p.evaluate(()=>{
   window.runTouch=[];
   for(const type of ['pointerdown','click','dblclick'])document.addEventListener(type,e=>window.runTouch.push({type,x:e.clientX,y:e.clientY,hit:e.target.id||e.target.tagName,button:e.target.closest('button')?.id,trusted:e.isTrusted,time:performance.now()}),true);
 });
 const x=150,y=248;
 const hit=async()=>p.evaluate(([x,y])=>{
   const text=document.querySelector('#position');
   const rect=text.getBoundingClientRect();
   const map=document.querySelector('#map');
   const el=document.elementFromPoint(x,y);
   return {x,y,hit:el?.id||el?.tagName,inMap:map.contains(el),overText:x>=rect.left&&x<rect.right&&y>=rect.top&&y<rect.bottom,text:text.value,rect:[rect.left,rect.top,rect.right,rect.bottom],zoom:window.venueMap.getZoom()};
 },[x,y]);
 const tap=async(selector)=>{
  const pos=await p.locator(selector).evaluate(e=>{const b=e.getBoundingClientRect(),x=(b.left+b.right)/2,y=(b.top+b.bottom)/2;return {x,y,target:document.elementFromPoint(x,y)?.closest('button')?.id,disabled:e.disabled};});
  await p.touchscreen.tap(pos.x,pos.y);return pos;
 };
 await p.waitForTimeout(380);
 const first=await hit();
 await p.touchscreen.tap(x,y);await p.waitForTimeout(70);
 const second=await hit();
 await p.touchscreen.tap(x,y);await p.waitForTimeout(480);
 const after=await state();
 const events=await p.evaluate(()=>window.runTouch);
 const press=events.filter(e=>e.type==='pointerdown');
 check('原生 dblclick 事件由瀏覽器送至地圖',events.some(e=>e.type==='dblclick'&&e.hit==='map'&&e.trusted),events.filter(e=>e.type==='dblclick'));
 check('全館原失敗位置兩次觸控落在地圖，第二下穿過座標文字並原生放大一級',first.hit==='map'&&second.hit==='map'&&!first.overText&&second.overText&&press.length===2&&press.every(e=>e.trusted&&e.hit==='map')&&after.zoom===before.zoom+1&&after.selected===before.selected&&after.count===6&&!after.open,{first,second,after,events});
 await shot(p,'touch-zoom');
 await p.locator('#home').tap();await p.waitForTimeout(380);
 await p.touchscreen.tap(x,y);await p.waitForTimeout(410);
 const origin=await hit();
 const dragBefore=await state();
 await shot(p,'text-before-drag');
 const touch=async(type,px,py)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:px,y:py,id:0,radiusX:1,radiusY:1}]});
 await touch('touchStart',x,y);
 for(let i=1;i<=10;i++){await touch('touchMove',x-i*6,y-i*2);await p.waitForTimeout(23);}
 await p.waitForTimeout(130);await touch('touchEnd');await p.waitForTimeout(450);
 const pan=await state();
 const swipe=await p.evaluate(()=>window.runTouch.filter(e=>e.type==='pointerdown').at(-1));
 check('從座標文字起始觸控拖動會平移，縮放、六筆與選取不變',origin.hit==='map'&&origin.overText&&swipe?.trusted&&swipe?.hit==='map'&&swipe.x===x&&swipe.y===y&&pan.zoom===dragBefore.zoom&&!same(pan.center,dragBefore.center)&&pan.selected===before.selected&&pan.count===6&&!pan.open,{origin,swipe,dragBefore,pan});
 await shot(p,'text-after-drag');
 await p.locator('#home').tap();await p.waitForTimeout(380);
 await p.touchscreen.tap(x,y);await p.waitForTimeout(380);
 const coordinates=(await hit()).text;
 const add=await tap('#here');
 const editor=await p.evaluate(()=>({open:document.querySelector('#editor').open,title:document.querySelector('#editorTitle').textContent,x:document.querySelector('#x').value,y:document.querySelector('#y').value}));
 check('在此新增命中按鈕且帶入選定座標',!add.disabled&&add.target==='here'&&editor.open&&editor.title==='新增巡點'&&coordinates.includes(Number(editor.x).toFixed(3))&&coordinates.includes(Number(editor.y).toFixed(3)),{coordinates,add,editor});
 await shot(p,'add-at-location');
 await p.locator('#cancel').tap();
 const cancel=await state();
 check('編輯視窗取消後保留六站',!cancel.open&&cancel.count===6&&cancel.selected===before.selected,cancel);
 await p.locator('#home').tap();await p.waitForTimeout(380);
 await p.touchscreen.tap(152,215);await p.waitForTimeout(350);
 const other=await hit();
 const clear=await tap('#clearPosition');const hidden=await p.locator('#positionBar').isHidden();
 check('座標列的取消按鈕可清除館內選位',other.overText&&clear.target==='clearPosition'&&hidden&&!(await state()).open,{other,clear,hidden});
 await p.touchscreen.tap(5,230);await p.waitForTimeout(350);
 const disabled=await p.locator('#here').evaluate(e=>({visible:!!e.getClientRects().length,disabled:e.disabled,message:e.textContent}));
 const outside=await tap('#here');
 await p.waitForTimeout(200);
 const noAdd=await state();
 check('館外按鈕明確停用，點擊不開編輯器且不改巡點',disabled.visible&&disabled.disabled&&outside.target==='here'&&outside.disabled&&!noAdd.open&&noAdd.count===6&&(await p.locator('#here').isDisabled()),{disabled,outside,noAdd});
 await shot(p,'out-of-range');
 const clear2=await tap('#clearPosition');
 check('館外取消仍可用',clear2.target==='clearPosition'&&await p.locator('#positionBar').isHidden(),clear2);
 await p.locator('#add').tap();check('手機館內新增可用',await p.locator('#here').isEnabled());
 await p.keyboard.press('Escape');
 await p.keyboard.press('ArrowLeft');await p.waitForTimeout(430);
 const keys=await state();check('手機模擬接鍵盤，方向鍵平移',!same(keys.center,before.center)&&keys.zoom===before.zoom,keys);
 await p.keyboard.press('Enter');await p.locator('#editor[open]').waitFor();
 check('手機 Enter 進入新增',await p.locator('#editorTitle').innerText()==='新增巡點');
 await p.keyboard.press('Escape');await p.locator('#home').tap();
 await p.locator('#export').tap();const finish=await download(p,'#json','after-touch');
 check('手機觸控及取消後六筆紀錄未變',same(finish.body.points,read(finish.file.replace('after-touch','sent')).points));
 write(path.basename(finish.file).replace('after-touch','events'),await p.evaluate(()=>window.runTouch));
}
