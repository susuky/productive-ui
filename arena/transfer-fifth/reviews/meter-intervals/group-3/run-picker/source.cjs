const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'), id=process.argv[2]||String(Date.now()),runs=path.join(__dirname,'run-'+id);
const aliases=['Z15','Z35','Z07','Z14'],viewports=[[1440,900],[390,640],[320,480]];
const note='照片, "北門"\n已核', edit='button[aria-label="Edit 2026-06-05 18:00"]', save='#entry button.primary', origin='https://readings.test/index.html';
const when=()=>new Date().toISOString(), write=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2));
fs.mkdirSync(runs);fs.copyFileSync(__filename,path.join(runs,'source.cjs'));
const log=(...args)=>{fs.appendFileSync(path.join(runs,'progress.txt'),[when(),...args].join(' ')+'\n');console.log(...args)};
async function run(browser,alias,[width,height]){
 const phone=width<500,dir=path.join(runs,alias+'-'+width);fs.mkdirSync(dir);
 const env={alias,width,height,browser:browser.version(),locale:'en-US',timezoneId:'Asia/Taipei',isMobile:phone,hasTouch:phone,deviceScaleFactor:1,started:when()};
 const results={...env,checkpoints:[],browserErrors:[],downloads:[],failures:[],recoveries:[]}, contexts=[];
 let ctx,p,phase,branch,originFolder,keys=false;const q=sel=>p.locator(sel);
 function event(action,data={}){
  const record={at:when(),phase,branch,action,...data};
  fs.appendFileSync(path.join(dir,'events.jsonl'),JSON.stringify(record)+'\n');
 }
 const persist=()=>write(path.join(dir,'run.json'),results);
 async function reportFocus(){return p.evaluate(()=>{let a=document.activeElement;return [a.id||a.getAttribute('aria-label')||a.innerText?.slice(0,13)||a.tagName,Math.round(a.getBoundingClientRect().top),Math.round(a.getBoundingClientRect().bottom),scrollY]})}
 async function fresh(name,folder=alias){
  branch=name;originFolder=folder;
  ctx=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:1,locale:'en-US',timezoneId:'Asia/Taipei',acceptDownloads:true});
  contexts.push(ctx);const map={folder};ctx.myMap=map;
  await ctx.route('**/*',async route=>{
   let url=new URL(route.request().url()),file=url.pathname.slice(1);
   if(url.origin!=='https://readings.test'||!['index.html','log.css','log.js'].includes(file))return route.abort();
   event('serve',{file,folder:map.folder,origin:url.origin});await route.fulfill({path:path.join(root,map.folder,file),headers:{'Cache-Control':'no-store'}});
  });
  p=await ctx.newPage();p.setDefaultTimeout(3500);
  p.on('pageerror',e=>results.browserErrors.push({name,phase,error:String(e)}));p.on('console',m=>{if(m.type()==='error')results.browserErrors.push({name,phase,error:m.text()})});
  event('fresh',{folder,origin});await p.goto(origin)
 }
 async function close(){await ctx.close();contexts.splice(contexts.indexOf(ctx),1)}
 async function state(name){
  await p.waitForTimeout(90);
  const data=await p.evaluate(()=>{
   const rect=a=>{const r=a.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
   const active=document.activeElement;
   const visible=n=>n.getClientRects().length;
   return {url:location.href,w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sx:scrollX,sy:scrollY,
    active:active.id||active.getAttribute('aria-label')||active.innerText?.slice(0,12)||active.tagName,dialog:document.querySelector('dialog[open]')?.id,
    body:document.body.innerText,options:[...document.querySelectorAll('#meter option')].map(n=>[n.value,n.textContent]),
    meter:document.querySelector('#meter')?.value,
    rows:[...document.querySelectorAll('tbody tr')].filter(visible).map(n=>({label:n.querySelector('button[aria-label^=Edit]')?.getAttribute('aria-label'),text:n.innerText,box:rect(n)})),
    controls:[...document.querySelectorAll('button,select,input,textarea')].filter(visible).map(el=>{const [x,y,w,h]=rect(el);let hit=document.elementFromPoint(x+w/2,y+h/2);return {id:el.id||el.getAttribute('aria-label')||el.innerText,box:[x,y,w,h],enabled:!el.disabled,center:el===hit||el.contains(hit),value:el.value,validation:el.validationMessage}})};
  });
  write(path.join(dir,name+'.json'),data);await p.screenshot({path:path.join(dir,name+'.png')});
  results.checkpoints.push(name);event('state',{name,meter:data.meter,focus:data.active,sy:data.sy});persist();return data;
 }
 async function seek(s,reverse=false){
  let pathKeys=[];
  for(let count=0;count<50;count++){
   if(await q(s).evaluate(a=>document.activeElement===a)){event('tabs',{s,reverse,count,pathKeys});return}
   await p.keyboard.press(reverse?'Shift+Tab':'Tab');pathKeys.push(await reportFocus());
  }
  event('tabs-failed',{s,reverse,pathKeys});throw Error('鍵盤未能到達 '+s)
 }
 async function hit(s,reverse=false){
  const a=q(s);const before=await reportFocus();
  const box=await a.boundingBox();event('input',{type:keys?'Enter':phone?'tap':'click',s,before,box});
  if(keys){await seek(s,reverse);await p.keyboard.press('Enter')}
  else if(phone)await a.tap();else await a.click();
  event('after',{s,focus:await reportFocus()})
 }
 async function select(s,value){
  const a=q(s);event('select',{s,value,mode:keys?'keyboard':phone?'tap and native option':'native option'});
  if(keys){
   await seek(s);const vals=await a.locator('option').evaluateAll(nodes=>nodes.map(n=>n.value));const from=vals.indexOf(await a.inputValue()),to=vals.indexOf(value);
   if(to<0)throw Error('未見 '+value);
   for(let i=0;i<Math.abs(to-from);i++)await p.keyboard.press(to<from?'ArrowUp':'ArrowDown');
  }else{if(phone){await a.tap();if(phase==='M12')await state('12-options-'+value)}await a.selectOption(value);if(phone){await p.waitForTimeout(50);const opened=await a.evaluate(el=>el.matches(':open'));event('native-picker',{s,value,opened});if(opened)await a.tap()}}
  if(await a.inputValue()!==value)throw Error('未切至 '+value);
  event('selection',{s,value,focus:await reportFocus()})
 }
 const meter=v=>select('#meter',v)
 async function fill(s,value){
  event('field',{s,value,mode:keys?'keyboard':phone?'tap and entry':'entry'});
  if(keys){await seek(s);await p.keyboard.press('Control+a');if(s==='#note'){let [a,b]=value.split('\n');await p.keyboard.insertText(a);await p.keyboard.press('Enter');await p.keyboard.insertText(b)}else await p.keyboard.type(value)}
  else{if(phone&&s!=='#at')await q(s).tap();await q(s).fill(value)}
  event('entered',{s,value:await q(s).inputValue(),focus:await reportFocus()})
 }
 async function files(s){if(!await q(s).isVisible())await hit('button:is(#files,#fileButton,#fileToggle):visible')}
 async function open(file,ok=true,name=''){
  await files('#open');const [picker]=await Promise.all([p.waitForEvent('filechooser'),hit('#open')]);
  event('pick',{file:path.relative(dir,file),ok});await picker.setFiles(file);
  if(ok==='conflict'){await p.waitForTimeout(170);return}
  await q('#replace').waitFor({state:'visible'});
  if(name)await state(name);
  await hit(ok?'#replace button[value=replace]':'#replace button:is([value=cancel],#keep)');
  await q('#replace').waitFor({state:'hidden'});await p.waitForTimeout(75)
 }
 const sample=file=>path.join(root,'judging','meter',file+'.json');
 async function download(name,fmt='json'){
  const s=fmt==='csv'?'#csv':'#backup';await files(s);const [d]=await Promise.all([p.waitForEvent('download'),hit(s)]);
  const file=name+'-'+d.suggestedFilename();await d.saveAs(path.join(dir,file));const record={phase,branch,name,file,fmt,suggested:d.suggestedFilename()};
  results.downloads.push(record);event('download',record);persist();return path.join(dir,file)
 }
 async function change(name,action='save',val='435.485'){
  await hit(edit);await state(name+'-opened');await fill('#total',val);if(val==='435.485')await fill('#note',note);await state(name+'-pending');await hit(action==='cancel'?'#cancel':save);
  await q('#editor').waitFor({state:'hidden'});await state(name)
 }
 async function undo(name){await hit('#undo',keys);await state(name)}
 async function reload(name){event('reload',{folder:ctx.myMap.folder});await p.reload();await state(name)}
 async function current(){if(await q('#meter').inputValue()!=='N-7')await meter('N-7')}
 async function check(c,fn){phase=c;event('check');try{await fn();event('done');persist();return true}catch(e){const record={phase,branch,error:String(e),trace:e.stack};event('failure',record);results.failures.push(record);log(alias,width,c,'STOP',String(e).slice(0,180));await state('stop-'+c).catch(()=>{});persist();return false}}
 log(alias,width,'start');
 await check('M01',async()=>{
  await fresh('legacy','original/baseline');await state('01-baseline');await open(sample('garden'),true,'01-select');await current();await state('01-old-original');
  await change('01-old-cancel','cancel');await change('01-old-saved');await undo('01-old-undone');await change('01-old-fixed');await download('01-old');
  ctx.myMap.folder=alias;event('remap',{from:'original/baseline',to:alias,origin});await reload('01-migrated');await current();await state('01-found');await download('01-migrated');
  await meter('P-5');await state('01-empty');await close();
 });
 await check('M01-sample',async()=>{
  await fresh('samples');await state('01-house');await meter('G1');await state('01-garden');await download('01-sample');await close()
 });
 const ok=await check('M02',async()=>{
  await fresh('main');await open(sample('garden'),true,'02-open');await current();await state('02-n7');await download('02-original');
  for(const m of ['N-8','L-4','P-5','N-7']){await meter(m);await state('02-'+m)}
 });
 if(ok){
 await check('M03',async()=>{
  await hit(edit);await state('03-neighbors');await hit('#cancel');await state('03-return')
 });
 await check('M04',async()=>{
  await state('04-times');const main=[ctx,p,branch];await fresh('independent-house');await state('04-house');await download('04-house');await close();[ctx,p,branch]=main;await state('04-retained')
 });
 const fixed=await check('M05',async()=>{
  await change('05-cancel','cancel');await download('05-cancel');await change('05-save');await download('05-save');await undo('05-undo');await download('05-undo');await current();await change('05-fixed');await download('05-fixed')
 });
 if(fixed){
 await check('M06',async()=>{
  await hit('#add');await fill('#at','2026-06-03T06:00');await fill('#total','408.625');await state('06-preview');await hit(save);await state('06-split');await download('06-split');await undo('06-undo');await download('06-undo');
  await hit('#add');await fill('#at','2026-06-05T18:00');await fill('#total','444.444');await hit(save);await state('06-duplicate');if(await q('#editor').isVisible())await hit('#cancel');await download('06-duplicate');
 });
 await check('M07',async()=>{
  await current();await hit(edit);await select('#target','N-8');await fill('#at','2026-06-05T18:23');await state('07-moving');await hit(save);await state('07-move');await download('07-move');
  if(await q('#meter').inputValue()!=='N-8')await meter('N-8');await state('07-n8');await current();await state('07-n7');await undo('07-unmove');await download('07-unmove');await current();
  await hit(edit);await hit('#remove');await state('07-delete');await download('07-delete');await undo('07-undelete');await download('07-undelete')
 });
 const primary=[ctx,p,branch];
 await check('M08',async()=>{
  await fresh('new-pump');await open(sample('empty'));await state('08-empty');await hit('#add');await state('08-new');
  await fill('#newId','PV-2');await fill('#newName','Pump');await fill('#at','2026-07-12T15:24');await fill('#total','0');await hit(save);await state('08-first');await reload('08-reopen');await download('08-first');
  await hit('#add');await fill('#at','2026-07-13T15:24');await fill('#total','1.275');await hit(save);await state('08-second');await download('08-second');await close()
 });
 [ctx,p,branch]=primary;
 await check('M09',async()=>{
  await open(sample('garden'),false,'09-asking');await state('09-cancel');await download('09-cancel');
  await open(sample('conflict'),'conflict');await state('09-conflict');await download('09-conflict');await open(sample('empty'));await state('09-empty');await download('09-empty');await hit('#add');await state('09-can-add');await hit('#cancel');await undo('09-undo');await download('09-undo')
 });
 await check('M10',async()=>{await reload('10-reloaded');await current();await download('10-send','csv')});
 await check('M11',async()=>{
  const json=await download('11-send');await fresh('receiver');await state('11-fresh');await open(json,true,'11-import');await current();await state('11-received');await reload('11-reloaded');await current();await meter('P-5');await state('11-empty');await current();await download('11-before');
  await change('11-next','save','403.485');await download('11-next');await undo('11-undo');await download('11-reexport');await download('11-reexport','csv');await close()
 });
 }
 }
 await check('M12',async()=>{
  keys=!phone;await fresh('access');await open(sample('garden'));await meter('N-8');await state('12-twin');await meter('N-7');await state('12-target');
  await change('12-return','cancel');await change('12-saved');await undo('12-undo');await current();await change('12-repeat');await meter('L-4');await state('12-minimum');if(phone){await q('tbody tr').first().scrollIntoViewIfNeeded();await state('12-read')}keys=false;await download('12-complete');await close()
 });
 keys=false;
 await check('inspection',async()=>{
  await fresh('reading-alerts');await open(sample('garden'));await current();await state('inspect-original');
  const s={Z15:'#filter',Z35:'#flags',Z07:'#jump',Z14:'#check'}[alias];await hit(s);await state('inspect-alerts');
  const info={Z15:'#about',Z35:'#help',Z07:'#about',Z14:'#method'}[alias];await hit(info);await state('inspect-info');await close();
 });
 for(const c of contexts)await c.close();results.finished=when();persist();log(alias,width,'done',results.checkpoints.length,results.downloads.length,results.failures.length);
}
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
 try{for(const alias of aliases){if(process.argv[3]&&process.argv[3]!=='all'&&alias!==process.argv[3])continue;
  const sizes=viewports.filter(([w])=>!process.argv[4]||(process.argv[4]==='phones'?w<500:w===Number(process.argv[4])));await Promise.all(sizes.map(d=>run(browser,alias,d)))
 }}finally{await browser.close()}})().catch(e=>{log(String(e));process.exitCode=1});
