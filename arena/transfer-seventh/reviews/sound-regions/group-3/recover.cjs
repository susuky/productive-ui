const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../..')), out=__dirname;
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')), save=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n');
const aliases=['W29','W33','W11','W05'], sizes=[[1440,900],[390,640],[320,480]];
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'), name=decodeURIComponent(u.pathname.slice(1));
 if(!/^(W29|W33|W11|W05|original\/product)\/[\w.-]+$/.test(name)){res.writeHead(404);res.end();return}
 const f=path.join(root,name);
 if(!fs.existsSync(f)){res.writeHead(404);res.end();return}
 const n=fs.statSync(f).size;let a=0,b=n-1;
 const t=path.extname(f).slice(1);
 const headers={'Content-Type':({html:'text/html;charset=utf-8',js:'text/javascript;charset=utf-8',css:'text/css',svg:'image/svg+xml',json:'application/json',wav:'audio/wav'})[t]||'application/octet-stream','Accept-Ranges':'bytes'};
 const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);
 if(range){a=Number(range[1]);if(range[2])b=Math.min(+range[2],b);headers['Content-Range']='bytes '+a+'-'+b+'/'+n}
 headers['Content-Length']=b-a+1;res.writeHead(range?206:200,headers);fs.createReadStream(f,{start:a,end:b}).pipe(res)
});
let browser,base,alias,w,h,mob,dir,log,ctx,p,c;
const L=s=>p.locator(s),wait=ms=>p.waitForTimeout(ms),file=x=>path.join(dir,x), rec=(op,x={})=>log.events.push({utc:new Date().toISOString(),op,...x});
function begin(a,wh,folder){
 alias=a;[w,h]=wh;mob=w<500;
 dir=path.join(out,folder,alias+'-'+w);fs.mkdirSync(dir,{recursive:true});
 log={alias,viewport:wh,chromium:browser.version(),contexts:[],events:[],downloads:[],errors:[],requestsBlocked:[],failed:[],observations:{}};
}
async function visit(a){
 await p.goto(base+'/'+a+'/index.html');
 if(a!=='original/product')await L('article').first().waitFor();
 await wait(250);
 rec('載入',{a,actual:await viewport()})
}
async function fresh(a=alias){
 if(ctx) await ctx.close();
 const settings={viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mob,hasTouch:mob,serviceWorkers:'block',locale:'en-US',acceptDownloads:true};
 ctx=await browser.newContext(settings);
 await ctx.route('**/*',r=>{let url=r.request().url();if(new URL(url).origin===base)return r.continue();log.requestsBlocked.push(url);return r.abort()});
 p=await ctx.newPage();p.setDefaultTimeout(3400);c=await ctx.newCDPSession(p);
 p.on('pageerror',e=>log.errors.push(String(e)));
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())});
 p.on('dialog',async d=>{rec('確認',{message:d.message()});await d.accept()});
 log.contexts.push(settings);rec('新的瀏覽環境',{context:log.contexts.length});
 await visit(a)
}
async function viewport(){return p.evaluate(()=>({css:[innerWidth,innerHeight],scale:visualViewport.scale,visual:[visualViewport.width,visualViewport.height],scroll:[scrollX,scrollY],dpr:devicePixelRatio,maxTouchPoints:navigator.maxTouchPoints}))}
async function snap(name,delay=150){
 await wait(delay);await p.screenshot({path:file(name+'.png')});
 rec('畫面',{name,delay,actual:await viewport(),state:await p.evaluate(()=>({selection:[...document.querySelectorAll('article [aria-pressed=true],#markers [aria-pressed=true],#clips [aria-pressed=true]')].map(v=>v.getAttribute('title')),status:document.querySelector('#status')?.innerText,form:document.querySelector('#start')?.offsetWidth?[...document.querySelectorAll('#form input,#form textarea')].map(v=>v.value):null,preview:document.querySelector('#preview')?.innerText,active:document.activeElement?.id,rows:[...document.querySelectorAll('article')].filter(x=>x.offsetWidth).map(x=>x.innerText)}))})
}
async function act(s){
 rec(mob?'觸碰':'點擊',{s});const x=L(s);if(mob)await x.tap();else await x.click();await wait(mob?150:55)
}
async function enter(s,v){
 await act(s);
 if(!await L(s).evaluate(el=>el===document.activeElement)){
  rec('初次點選後無焦點',{s});await snap('focus-'+log.events.length);await act(s)
 }
 if(!await L(s).evaluate(el=>el===document.activeElement))throw Error('未聚焦 '+s);
 await p.keyboard.press('Control+a');await p.keyboard.press('Backspace');if(String(v).length)await p.keyboard.insertText(String(v));
 let seen=await L(s).inputValue();rec('鍵盤輸入',{s,v,seen});
 if(seen!==String(v))throw Error('輸入結果 '+s+' = '+seen+' 預期 '+v)
}
const row=id=>'article[data-id="'+id+'"]';
async function pick(id){await act(row(id)+' > button:first-child')}
async function action(id,op){
 if(alias==='W29'&&mob)await act(row(id)+' .more');
 await act(row(id)+' [aria-label^="'+op+'"][aria-label$="'+id+'"]')
}
async function edit(id='R03'){
 if(alias==='W05'){
  if(mob){if(!await L('#start').isVisible())await act('#expand')}
 }else if(alias==='W33')await act('#detail');
 else await action(id,'Edit')
}
async function command(s){
 if(alias==='W33'&&mob&&!(await L(s).isVisible()))await act('#files');await act(s)
}
async function download(name,format='json'){
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:6500}),command(format==='json'?'#save':'#csv')]);
 const f=name+'.'+format;await d.saveAs(file(f));log.downloads.push(f);rec('下載',{f,sourceName:d.suggestedFilename()});return file(f)
}
async function openFile(f){
 const [chooser]=await Promise.all([p.waitForEvent('filechooser',{timeout:6000}),command('#open')]);
 await chooser.setFiles(f);rec('以檔案選擇器開啟',{f:path.relative(dir,f)});await wait(270)
}
const submit=()=>act('#form button[type=submit]');
async function focusRegion(){
 if(alias==='W05'||alias==='W33')await act('#markers [data-id="R03"]');
 else await pick('R03');
 await wait(240)
}
async function visual(){
 let step=1;
 try{
  await fresh();await snap('step-1',600);step++;
  await focusRegion();await snap('step-2');step++;
  await edit();await enter('#start',9401);await enter('#end',10670);await snap('step-3');step++;
  await submit();const f=await download('sender');
  await fresh();await openFile(f);await snap('step-4',3500);step++;
  await focusRegion();await edit();await enter('#end',10725);await submit();await snap('step-5',3500);
  await download('next');
  for(let k of ['sender','next'])console.log(alias,w,k,read(file(k+'.json')).regions.filter(r=>r.id==='R03').map(r=>[r.startMs,r.endMs]));
 }catch(e){log.failed.push({step,error:String(e)});console.log('受阻',alias,w,step,String(e).slice(0,450));await snap('step-'+step)}
}
async function run(job,folder){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;
 try{browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  for(const a of aliases)for(const wh of sizes){
   if(process.env.ALIAS&&!process.env.ALIAS.includes(a)||process.env.SIZE&&!process.env.SIZE.includes(''+wh[0]))continue;
   begin(a,wh,folder);
   try{await job()}catch(e){log.failed.push({error:e.stack});console.log(a,w,'受阻',String(e).slice(0,500));await snap('blocked').catch(()=>{})}
   finally{save(file('trace.json'),log);if(ctx)await ctx.close();ctx=null}
  }
 }finally{if(browser)await browser.close();server.close()}
}

async function checkFocus(){
 if(w!==320||alias!=='W33')return;
 const origin=path.join(root,'host-visual/W33/attempt-03/320x480/first-session.json');
 for(const [route,delay] of [['list-recovery',0],['list-recovery-2',0]]){
  await fresh();await openFile(origin);await snap(route+'-received',3500);
  const readFocus=await p.evaluateHandle(()=>{
   const items=[];
   const write=(phase,e)=>{const s=getSelection(),input=document.getElementById('end');items.push({phase,at:performance.now(),target:e?.target?.id,active:document.activeElement.id,type:e?.type,key:e?.key,detail:e?.detail,point:e?.clientX===undefined?undefined:[e.clientX,e.clientY],selection:String(s),range:s.type,value:input.value,source:e?.inputType,trusted:e?.isTrusted})};
   for(const ev of ['touchstart','touchend','pointerdown','pointerup','click','dblclick','select','selectionchange','focusin','focusout','beforeinput','input','keydown','keyup'])document.addEventListener(ev,e=>write('事件',e),{capture:true,passive:true});
   return phase=>{write(phase);return items}
  });
  let events;const mark=async label=>{events=await readFocus.evaluate((f,x)=>f(x),label);return events.at(-1)};
  const paths=route==='marker'?['#markers [data-id="R03"]','#detail','#end']:['article[data-id="R03"] .pick','article[data-id="R03"] .edit','#end'];
  for(const s of paths){
   await L(s).scrollIntoViewIfNeeded();const box=await L(s).boundingBox();rec('觸碰',{s,route,box});
   await L(s).tap();if(delay)await wait(delay)
  }
  const before=await mark('欄位觸碰後');
  if(before.active!=='end'){rec('未聚焦',{route,before});await wait(480);await L('#end').tap();await wait(220)}
  await p.keyboard.press('Control+a');let selected=await mark('全選後');
  await p.keyboard.press('Backspace');let cleared=await mark('退格後');
  let extra=null;
  await snap(route+'-cleared',120);
  if(cleared.value){
   log.failed.push({name:route,error:'鍵盤全選、退格後仍有 '+cleared.value,active:cleared.active,selection:selected.selection});
   await wait(500);await p.keyboard.press('Shift+Tab');await wait(240);await mark('退到起點');await p.keyboard.press('Tab');await wait(280);await mark('回到終點');
   await p.keyboard.press('Control+a');await mark('全選終點數字');await p.keyboard.press('Backspace');extra=await mark('重試退格後');
   if(extra.value){
    await act('#cancel');await wait(500);await act('article[data-id="R03"] .edit');await wait(410);
    await L('#end').tap();await wait(320);await mark('重新開啟編輯欄位');
    await p.keyboard.press('Control+a');await mark('再次全選');await p.keyboard.press('Backspace');extra=await mark('重新開啟後清空')
   }
  }
  const ready=await mark('待輸入');
  if(ready.active==='end'&&ready.value===''){
   await p.keyboard.type('10725',{delay:44});await mark('輸入後');await snap(route+'-typed');await submit();await wait(500);
   const after=read(await download(route+'-next')).regions.find(r=>r.id==='R03');rec('另存確認',{route,after})
  }
  await mark('完成');save(file(route+'-focus.json'),events);await readFocus.dispose();
  log.observations[route]={before,selected,cleared,extra,ready};console.log(route,JSON.stringify(log.observations[route]))
 }
}
run(checkFocus,process.env.DEST||'focus-'+new Date().toISOString().replace(/\D/g,'').slice(0,14))

