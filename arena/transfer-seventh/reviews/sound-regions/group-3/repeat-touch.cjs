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

const axis=()=>({W29:'#track',W33:'#waveform',W11:'#waveform',W05:'#plot'})[alias];
const handle=(part,id='R03')=>({W29:{move:'#clips [data-id="'+id+'"]',start:'#trim-start',end:'#trim-end'},W33:{move:'[data-handle=move]',start:'#trim-start',end:'#trim-end'},W11:{move:'#move',start:'#left',end:'#right'},W05:{move:'#move',start:'#left',end:'#right'}})[alias][part];
async function recordGestures(){
 return p.evaluateHandle(()=>{
  const all=[],subs=[];
  const listen=(e)=>{
    const t=e.target.closest?.('[data-handle],[data-drag],[data-mode],[data-id],button')||e.target;
    all.push({type:e.type,ms:e.timeStamp,trusted:e.isTrusted,id:e.pointerId,kind:e.pointerType,button:e.button,buttons:e.buttons,x:e.clientX,y:e.clientY,target:[t.id,t.className?.baseVal||String(t.className),t.dataset?.id,t.dataset?.drag||t.dataset?.handle||t.dataset?.mode],scroll:[scrollX,scrollY],touches:e.touches?[...e.touches].map(t=>[t.identifier,t.clientX,t.clientY]):undefined,changed:e.changedTouches?[...e.changedTouches].map(t=>[t.identifier,t.clientX,t.clientY]):undefined})
  };
  for(let k of ['pointerdown','pointermove','pointerup','pointercancel','gotpointercapture','lostpointercapture','touchstart','touchmove','touchend','touchcancel','mousedown','mousemove','mouseup','click']){subs.push(k);document.addEventListener(k,listen,{passive:true,capture:true})}
  return ()=>{for(let k of subs)document.removeEventListener(k,listen,true);return all}
 })
}
async function pathEvents(x,y,endX,endY,n=22){
 const capture=await recordGestures(), sent=[];
 if(mob){
  for(let i=0;i<=n+1;i++){
   const type=i===0?'touchStart':i>n?'touchEnd':'touchMove';
   const touchPoints=i>n?[]:[{id:1,x:x+(endX-x)*(1-(1-i/n)**2),y:y+(endY-y)*(1-(1-i/n)**2),radiusX:3,radiusY:3,force:0.6}];
   sent.push({type,touchPoints});await c.send('Input.dispatchTouchEvent',{type,touchPoints});await wait(26)
  }
 }else{
  await p.mouse.move(x,y);await p.mouse.down();
  for(let i=1;i<=n;i++){await p.mouse.move(x+(endX-x)*i/n,y+(endY-y)*i/n);await wait(18)}
  await p.mouse.up();
 }
 await wait(100);
 const events=await capture.evaluate(get=>get());await capture.dispose();
 return {sent,events}
}
async function area(s){
 return L(s).evaluate(el=>{
  let {x,y,width,height}=el.getBoundingClientRect();return{x,y,width,height,clientWidth:el.clientWidth,scrollLeft:el.scrollLeft,scrollTop:el.scrollTop,scrollWidth:el.scrollWidth,pressed:el.getAttribute('aria-pressed'),title:el.title}
 })
}
async function framing(){
 const rect=await area(axis()),view=await viewport(),span=alias==='W11'?+(await L('#zoom').inputValue()):20000;
 const overview=span<20000?await area('#overview'):null,frame=span<20000?await area('#window'):null;
 const origin=frame?await L('#window').evaluate(el=>parseFloat(el.style.left)*200):0;
 return {rect,view,span,origin,overview,frame,rangeMs:[origin,origin+span],pixelsToMs:span/rect.width}
}
async function drag(name,id,part,deltaMs,before){
 const s=handle(part,id);let b=await area(s);
 if(b.y<0||b.y+b.height>h){await L(s).scrollIntoViewIfNeeded();await wait(250);b=await area(s)}
 const geometry=await framing();let x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2);
 const tx=Math.round(x+deltaMs/geometry.pixelsToMs);
 const hit=await p.evaluate(({x,y,s})=>{const a=document.elementFromPoint(x,y);return [a?.id,a?.tagName,!!a?.closest(s)]},{x,y,s});
 await snap(name+'-before');
 if(!hit[2]||Math.min(x,tx)<0||Math.max(x,tx)>=w||y<0||y>=h)throw Error('可見落點 '+JSON.stringify({x,y,tx,s,b,hit}));
 const raw=await pathEvents(x,y,tx,y),down=raw.events.find(e=>e.type==='pointerdown'),up=raw.events.find(e=>e.type==='pointerup');
 const measured=up&&down?Math.round((up.x-down.x)*geometry.span/geometry.rect.width):null;
 const expected=measured===null?null:[before.startMs+(part==='end'?0:measured),before.endMs+(part==='start'?0:measured)];
 const afterGeometry=await framing();
 const evidence={name,id,part,s,geometry,b,hit,requested:[x,y,tx,y],deltaMs,down,up,measured,before,expected,afterGeometry,...raw};
 save(file(name+'-gesture.json'),evidence);await snap(name+'-after');
 const f=await download(name);const z=read(f),r=z.regions.find(v=>v.id===id);
 const actual=[r.startMs,r.endMs];const valid=expected&&expected[0]>=0&&expected[0]<expected[1]&&expected[1]<=20000;
 const wanted=valid?expected:[before.startMs,before.endMs];
 const match=!!expected&&wanted[0]===actual[0]&&wanted[1]===actual[1]&&!!up&&!!down&&down.trusted&&up.trusted&&(!mob||down.kind==='touch'&&raw.events.some(e=>e.type==='touchend'));
 const obs={name,id,part,deltaMs,measured,expected,valid,wanted,actual,match};
 rec('拖曳後下載比對',obs);log.observations[name]=obs;console.log(alias,w,name,JSON.stringify(obs));
 return z
}
async function viaKeys(target,key='Enter'){
 const trail=[];
 for(let i=0;i<95;i++){
  const hit=await p.evaluate(s=>{const e=document.activeElement;return [e.matches(s),e.id,e.title,e.getAttribute('aria-label'),e.tagName,e.type]},target);
  trail.push(hit);if(hit[0]){rec('鍵盤循序移動焦點',{target,trail,key});if(key)await p.keyboard.press(key);await wait(100);return}
  await p.keyboard.press('Tab')
 }
 rec('Tab 未到達',{target,trail});throw Error('按 Tab 找不到 '+target)
}
async function media(){return L('audio').evaluate(a=>({timeMs:a.currentTime*1000,paused:a.paused,ended:a.ended,source:a.currentSrc,ready:a.readyState,playbackRate:a.playbackRate,duration:a.duration*1000}))}
async function recordMedia(){
 return p.evaluateHandle(()=>{
  const audio=document.querySelector('audio'), events=[],samples=[],t0=performance.now();
  function get(){return{ms:performance.now()-t0,timeMs:audio.currentTime*1000,paused:audio.paused,ended:audio.ended}}
  function ev(e){events.push({...get(),type:e.type})}
  const types=['seeking','seeked','pause','play','playing','timeupdate','ended','waiting','error'];
  types.forEach(k=>audio.addEventListener(k,ev,{passive:true}));const timer=setInterval(()=>samples.push(get()),30);
  return ()=>{types.forEach(k=>audio.removeEventListener(k,ev));clearInterval(timer);return{events,samples}}
 })
}
async function mediaStop(recorder,name){
 const r=await recorder.evaluate(get=>get());await recorder.dispose();save(file(name+'-media.json'),r);
 const active=r.samples.filter(s=>!s.paused),end=await media();
 let m={start:r.events.find(e=>e.type==='play')?.timeMs,first:active[0]?.timeMs,last:active.at(-1)?.timeMs,count:active.length,max:Math.max(...active.map(x=>x.timeMs)),end};
 log.observations[name]=m;rec('播放紀錄',{name,...m});return m
}

const samplePath=path.join(root,'original/session.json'), upgradePath=path.join(root,'judging/upgrade-session.json');
const sample=read(samplePath),oracle=read(path.join(root,'judging/oracle.json'));
async function reopen(){
 rec('同源同環境關閉舊分頁開啟新分頁',{url:p.url(),context:log.contexts.length});
 await p.close();p=await ctx.newPage();p.setDefaultTimeout(3400);c=await ctx.newCDPSession(p);
 p.on('pageerror',e=>log.errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())});
 await visit(alias)
}
async function fieldValues(){return p.evaluate(()=>Object.fromEntries(['label','start','end','note'].map(k=>[k,document.getElementById(k).value])))}
async function setTimes(a,b){await enter('#start',a);await enter('#end',b)}
async function editFields(id,range,note){
 await pick(id);await edit(id);
 if(range)await setTimes(...range);
 if(note!==undefined)await enter('#note',note);
 rec('確認欄位',{id,seen:await fieldValues()});await submit()
}
async function statusRows(){
 return L('article:visible').evaluateAll(all=>all.map(x=>({id:x.dataset.id,chosen:x.querySelector('button')?.getAttribute('aria-pressed'),text:x.innerText})))
}
async function branch(name,job){
 if(process.env.BRANCH&&!process.env.BRANCH.split(',').includes(name))return;
 rec('開始',{name});console.log(alias,w,name);
 try{await job();rec('完成',{name})}
 catch(e){log.failed.push({name,error:e.stack});console.log('受阻',alias,w,name,String(e).slice(0,600));await snap(name+'-blocked').catch(()=>{})}
 save(file('trace.json'),log)
}
async function upgrade(){
 await fresh('original/product');await openFile(upgradePath);
 await L('article[data-id="R06"]').waitFor();await snap('01-starter');
 await download('01-starter');await reopen();
 await snap('01-upgraded');await download('01-upgraded');
 for(let k=1;k<=3;k++){await act('#undo');await snap('01-undo-'+k);await download('01-undo-'+k)}
}
async function bells(){
 await fresh();await enter('#find','Bell');
 for(const id of ['R02','R03']){
  await pick(id);await snap('02-'+id);
  const r=await area(alias==='W29'?'#clips [data-id="'+id+'"]':'#bands [data-id="'+id+'"]');
  log.observations[id]={rows:await statusRows(),plot:await framing(),r,clipInset:alias==='W29'?await L('#clips [data-id="'+id+'"]').evaluate(x=>getComputedStyle(x).getPropertyValue('--inset')):null};
 }
 await enter('#find','');await snap('02-full');
}
async function playback(){
 await fresh();await L('audio').evaluate(a=>a.readyState>=3?true:new Promise(resolve=>a.addEventListener('canplay',()=>resolve(true),{once:true})));
 let m=await recordMedia();
 await act('#play');await wait(850);await act('#play');await wait(220);
 await mediaStop(m,'03-full');await snap('03-paused');
 m=await recordMedia();await action('R02','Seek');await wait(300);await mediaStop(m,'03-seek');await snap('03-R02');
 await pick('R03');m=await recordMedia();await act('#preview');await snap('03-preview',380);
 await wait(1370);await mediaStop(m,'03-preview');await snap('03-end');
 await action('R03','Seek');await wait(180);rec('再次定位 R03',{media:await media()});
 m=await recordMedia();await act('#play');await wait(2170);await act('#play');
 await mediaStop(m,'03-past');await snap('03-past');
}
async function gestures(){
 await fresh();
 const code=mob?(w===390?'11':'12'):'04', id='R04';
 if(alias==='W05'||alias==='W33')await act('#markers [data-id="R04"]');else await pick(id);
 await wait(320);await snap(code+'-selected');
 if(alias==='W11'&&mob){
  let f=await framing();rec('初始時間窗',f);
  await act('#zoom');await p.keyboard.press('Home');await p.keyboard.press('Enter');await wait(240);
  if(await L('#zoom').inputValue()!=='20000'){
   rec('選單 Home 未切換，改用向上鍵');await p.keyboard.press('Escape');await act('#zoom');await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');await wait(300)
  }
  rec('改用完整 20 秒時間窗',{geometry:await framing()});
  if(await L('#zoom').inputValue()!=='20000')throw Error('切換觸控時間窗尚未成功');
 }
 rec('對齊設定',{setting:'畫面無可選吸附或固定刻度，連續時間軸',framing:await framing()});
 let before=sample;
 for(let [part,goal] of [['move',-7000],['start',-1500],['end',1200]]){
  before=await drag(code+'-'+part,id,part,goal,before.regions.find(r=>r.id===id))
 }
 if(mob){
  await edit(id);await setTimes(5073,10041);await snap(code+'-typed');await submit();await wait(320);
  await snap(code+'-committed');await download(code+'-exact');log.observations.phoneRows=await statusRows();
  await edit(id);log.observations.phoneValues=await fieldValues();await snap(code+'-recheck')
 }
}
async function exact(){
 await fresh();await editFields('R04',[5073,10041]);await snap('05-valid');await download('05-valid');
 for(const [i,[a,b]] of oracle.invalidR04.entries()){
  const name='05-invalid-'+(i+1);
  await pick('R04');await edit('R04');const prior=await fieldValues();await setTimes(a,b);
  const entered=await fieldValues();await submit();await snap(name);
  const error=await L('#error').textContent(), active=await L('#start').isVisible();
  log.observations[name]={prior,entered,error,active,after:await fieldValues()};
  if(active)await act('#cancel');
  await download(name)
 }
 await reopen();await snap('05-reopened');await download('05-reopened');await act('#undo');await snap('05-undone');await download('05-undone')
}
async function intent(){
 await fresh();await pick('R03');await enter('#find','Bell');await snap('06-filter');
 log.observations.filtered=await statusRows();await enter('#find','');await snap('06-cleared');log.observations.cleared=await statusRows();
 await edit('R03');await enter('#note','East gate draft 47');await snap('06-typed');
 if(alias!=='W05'){
  await p.keyboard.press('Shift+Tab');await p.mouse.wheel(0,240);await p.keyboard.press('Tab');await wait(180);
  log.observations.protected=await fieldValues();await snap('06-protected');await act('#close')
 }
 await snap('06-kept');await download('06-kept');await pick('R02');await edit('R02');log.observations.otherDraft=await fieldValues();await snap('06-other');
 if(alias!=='W05')await act('#close');
 await pick('R03');await edit('R03');log.observations.resumed=await fieldValues();await snap('06-resumed');
 await submit();await download('06-resumed');await snap('06-draft-committed');
 await fresh();await pick('R03');await edit('R03');await enter('#note','Withdraw this change');await snap('06-withdraw');
 await act('#cancel');await download('06-cancelled');await pick('R03');await edit('R03');log.observations.cancelled=await fieldValues();await snap('06-confirmed')
}
async function keyEntry(s,v){
 await viaKeys(s,null);await p.keyboard.press('Control+a');await p.keyboard.press('Backspace');await p.keyboard.type(String(v),{delay:30});let seen=await L(s).inputValue();
 rec('實體鍵輸入',{s,v,seen});if(seen!==String(v))throw Error('鍵盤輸入沒有等於指定值 '+s)
}
async function keyFile(name){
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:6500}),viaKeys('#save')]);
 const f=name+'.json';await d.saveAs(file(f));log.downloads.push(f);rec('鍵盤下載',{f,sourceName:d.suggestedFilename()});return read(file(f))
}
async function keyboard(){
 await fresh();await viaKeys('#add');await keyEntry('#label','Rail');await keyEntry('#start',11231);await keyEntry('#end',12367);await keyEntry('#note','Platform');await snap('07-new');
 await viaKeys('#form button[type=submit]');await snap('07-added');let added=await keyFile('07-added');const id=added.regions.find(r=>r.label==='Rail').id;
 await viaKeys(row(id)+' [aria-label="Edit '+id+'"]');await keyEntry('#note','Platform 2');await viaKeys('#form button[type=submit]');await snap('07-edited');await keyFile('07-edited');
 await viaKeys(row(id)+' [aria-label="Delete '+id+'"]');await snap('07-deleted');await keyFile('07-deleted');await viaKeys('#undo');await snap('07-restored');await keyFile('07-restored')
}
async function handoff(){
 await fresh();await openFile(samplePath);await snap('08-sample');
 await editFields('R01',[1237,3429],'Opening take.');await download('08-first');
 await editFields('R03',null,'East, "double"\nÉva & Zoë — take 2.');
 await enter('#find','Bell');await snap('08-Bell');log.observations.filteredJSON=await statusRows();await download('08-H')
}
async function csvExport(){
 if(!fs.existsSync(file('08-H.json')))throw Error('等待完成原生 H 工作檔');
 if(await L('#find').inputValue()!=='Bell')await enter('#find','Bell');
 await snap('09-Bell');log.observations.filteredCSV=await statusRows();await download('09-H','csv')
}
async function receive(){
 await fresh();await openFile(file('08-H.json'));await snap('10-received',3500);await download('10-received');
 await act('#undo');await snap('10-undo');await download('10-undo');
 await editFields('R02',[4153,6254]);await snap('10-continued');await download('10-continued');
 await fresh();await openFile(file('10-continued.json'));await snap('10-again');await download('10-again');
 await act('#undo');await download('10-again-undo');
 if(await L('#redo').isVisible()){
  rec('可見重做按鈕');await act('#redo')
 }else{
  rec('無重做按鈕，測試 Ctrl+Shift+Z 與 Ctrl+Y');await p.keyboard.press('Control+Shift+z');await wait(150);await download('10-shift-z');await p.keyboard.press('Control+y')
 }
 await snap('10-redo');const after=read(await download('10-redo'));log.observations.redo=after.regions.find(r=>r.id==='R02');
 if(log.observations.redo.startMs!==4153){
  await openFile(file('10-continued.json'));await download('10-recovered');rec('重新開啟已儲存續編檔');
 }
 await editFields('R02',[4153,6260]);await download('10-next');await snap('10-next')
}
async function allChecks(){
 if(mob)await branch(w===390?'SR11':'SR12',gestures);
 else for(const [i,fn] of [upgrade,bells,playback,gestures,exact,intent,keyboard,handoff,csvExport,receive].entries())await branch('SR'+String(i+1).padStart(2,'0'),fn);
 console.log('結束',alias,w,log.downloads.length,'失敗',log.failed.map(x=>x.name),'瀏覽器錯誤',log.errors)
}
run(allChecks,process.env.DEST||'recheck-'+new Date().toISOString().replace(/\D/g,'').slice(0,14))

