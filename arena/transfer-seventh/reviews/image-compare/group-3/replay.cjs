const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const {chromium}=require('playwright');
const [mode='visual',attempt='v1',selected='*',dim='*',rootArg]=process.argv.slice(2), root=path.resolve(rootArg||path.join(__dirname,'../..'));
const out=path.join(root,'review/group-3'),stamp=()=>new Date().toISOString(),rel=f=>path.relative(out,f), save=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
const aliases=['W03','W16','W21','W13'], all=[...aliases,'original'];
const server=http.createServer((req,res)=>{
 let url=decodeURIComponent(req.url.split('?')[0]), file=path.resolve(root,'.'+url+(url.endsWith('/')?'index.html':''));
 if(!all.some(x=>file.startsWith(path.resolve(root,x)+'/'))||!fs.existsSync(file)||!fs.statSync(file).isFile()) {res.writeHead(404);res.end();return}
 const ext=path.extname(file).slice(1);res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',mjs:'text/javascript',json:'application/json',css:'text/css',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',gif:'image/gif',ico:'image/x-icon',woff2:'font/woff2',wasm:'application/wasm'})[ext]||'application/octet-stream');fs.createReadStream(file).pipe(res)
});
let origin,browser;
async function test(alias,[w,h]){
 const dir=path.join(out,attempt,alias,w+'x'+h),mobile=w<1000;fs.mkdirSync(dir,{recursive:true});
 if(fs.existsSync(path.join(dir,'record.json')))throw Error('指定新的輸出批次');
 const settings={viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block',acceptDownloads:true};
 const rec={alias,mode,started:stamp(),settings,origin,browser:browser.version(),actions:[],downloads:[],errors:[],external:[],shots:[],contexts:[],observations:{}},obs=rec.observations;
 const log=(kind,data={})=>rec.actions.push({time:stamp(),kind,...data});
 const cfg={
 W03:['start','start','edit','images','divider','export'],W16:['pin','compare','back','preview','divider','export'],W21:['toggle','toggle','edit','image','slider','export'],W13:['pin','compare','exit','image','slider','download']
 }[alias].map(v=>'#proof-'+v);
 const [pinKey,compareKey,backKey,artKey,sliderKey,exportKey]=cfg;
 let c,p,t,site,stage='init'; const L=q=>typeof q=='string'?p.locator(q).first():q, txt=s=>p.getByText(s,{exact:true}).filter({visible:true}).first(), vis=async q=>L(q).isVisible(), box=async q=>L(q).boundingBox(), pause=n=>p.waitForTimeout(n);
 async function start(name=alias){
  if(c)await c.close();site=name;
  c=await browser.newContext(settings);
  await c.route('**/*',r=>{let u=r.request().url();if(u.startsWith(origin+'/')||/^(?:data|blob):/.test(u))return r.continue();rec.external.push(u);return r.abort()});
  p=await c.newPage();p.setDefaultTimeout(3000);
  p.on('pageerror',e=>rec.errors.push([site,stage,'page',e.message]));
  p.on('console',m=>{if(m.type()==='error')rec.errors.push([site,stage,'console',m.text().slice(0,500)])});
  p.on('dialog',d=>{log('dialog',{message:d.message(),action:'accept'});return d.accept()});
  if(mobile)t=await c.newCDPSession(p);await p.goto(origin+'/'+site+(site==='original'?'/product/':'/'),{waitUntil:'load',timeout:30000});await pause(mode==='visual'?1600:1200);
  rec.contexts.push({site,at:stamp(),css:await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,visualViewport.scale,devicePixelRatio,navigator.language])});log('start',{site});
 }
 async function act(q,label){
  let el=L(q);await el.waitFor({state:'visible'});let b=await box(el);
  log(mobile?'tap':'click',{target:label||String(q),box:b});
  await el[mobile?'tap':'click']();await pause(100)
 }
 async function key(k){log('key',{k});await p.keyboard.press(k);await pause(150)}
 async function menu(...names){for(let name of names)await act(txt(name),name)}
 async function open(file){
  await menu('File','Open');
  const [fc]=await Promise.all([p.waitForEvent('filechooser'),act(txt('Open File'),'Open File')]);await fc.setFiles(file);log('file',{file:rel(file)});
  let wait=mode==='visual'?9500:1600;await pause(wait);log('settle',{ms:wait})
 }
 async function shot(name,wait=180){
  await pause(wait);let f=path.join(dir,name+'.png');
  await p.screenshot({path:f,timeout:10000});rec.shots.push({name,path:rel(f),wait,css:await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.scale]),visibleText:(await p.locator('body').innerText()).trim().slice(-700)});
  save(path.join(dir,'record.json'),rec);return rel(f)
 }
 async function take(name,q,label){
   const [d]=await Promise.all([p.waitForEvent('download',{timeout:7000}),act(q,label)]),f=path.join(dir,name+path.extname(d.suggestedFilename()));
   await d.saveAs(f);let info={site,name,suggested:d.suggestedFilename(),file:rel(f),bytes:fs.statSync(f).size};rec.downloads.push(info);log('download',info);return f
 }
 async function drag(name,b,x1,y1,x2,y2){
  const pts=Array.from({length:19},(_,i)=>({x:Math.round((x1+(x2-x1)*i/18)*100)/100,y:Math.round((y1+(y2-y1)*i/18)*100)/100}));
  log(mobile?'touch-drag':'mouse-drag',{name,art:b,pts});
  if(mobile){
    for(let [i,pt] of pts.entries()){await t.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{...pt,id:1,radiusX:1,radiusY:1,force:.5}]});await pause(18);if(i===9&&name.startsWith('05-')){obs[name+'-mid']=await readProof();await shot(name+'-mid',100)}}
    await t.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }else{
   await p.mouse.move(x1,y1);await p.mouse.down();for(let [k,pt] of pts.slice(1).entries()){await p.mouse.move(pt.x,pt.y);await pause(15);if(k===8&&name.startsWith('05-')){obs[name+'-mid']=await readProof();await shot(name+'-mid',100)}}await p.mouse.up();await p.mouse.move(8,h-6)
  }
  await pause(260)
 }


 const fixture=f=>path.join(root,'fixtures',f),draft=fixture('harbor-draft.json');
 const inProof=()=>vis('#proof[open]');
 async function back(){if(await inProof())await act(backKey)}
 async function compare(){if(!await inProof())await act(compareKey);await L('#proof[open]').waitFor({state:'visible'});await pause(190)}
 async function pin(){
   if(alias==='W13'&&!await vis(pinKey)){await compare();await act('#proof-first')}
   else await act(pinKey);
   await pause(260);await back()
 }
 async function divider(name,target){
  const b=await box(artKey),s=await box(sliderKey);
  let before=await readProof();
  const x1=before.knob??s.x+s.width/2,y1=alias==='W03'?s.y+s.height-18:s.y+s.height/2;
  await drag(name,b,x1,y1,b.x+target*b.width,y1);
  const after=await readProof();log('divider',{before,after});return after
 }
 async function readProof(){return p.evaluate(([a,b])=>{
  let art=document.querySelector(a),slider=document.querySelector(b),line=document.querySelector('#proof-line'),r=art.getBoundingClientRect(),s=slider.getBoundingClientRect(),l=line?.getBoundingClientRect();
  return {art:[r.x,r.y,r.width,r.height],slider:[s.x,s.y,s.width,s.height],knob:l?.width>0?l.x+l.width/2:null,px:slider.getAttribute('aria-valuenow'),max:slider.getAttribute('aria-valuemax'),text:document.querySelector('#proof-position,#proof-readout')?.innerText}
 },[artKey,sliderKey])}
 async function onScreen(q){let b=await box(q);return b&&b.x>=0&&b.y>=0&&b.x+b.width<=w+.5&&b.y+b.height<=h+.5}
 async function tool(name){
  let q='#tools_container [title^="'+name+'" i]';
  if(mobile&&!await onScreen(q)){await act('#left_mobile_menu_button');await pause(300)}
  await act(q,name);await pause(230)
 }
 async function brush(){
   await tool('Pencil');await tool('Brush');
   if(mobile&&await onScreen('#tools_container [title^="Brush" i]'))await act('#left_mobile_menu_button');
   log('brush',{color:await p.evaluate(()=>Array.from(document.querySelectorAll('input')).map(i=>i.value).find(v=>/^#[a-f0-9]{6}$/i.test(v)))})
 }
 async function draw(name,f=.70,start=.1,end=.9){
  const bg=await box('#canvas_minipaint_background');const b={...bg,x:Math.round(bg.x+1),y:Math.round(bg.y+1)};log('editor-art',{bg,b});
  await drag(name,b,b.x+start*b.width,b.y+f*b.height,b.x+end*b.width,b.y+f*b.height)
 }
 async function visual(){
  stage='draft';await open(draft);await shot('1-editor');
  stage='pin';await pin();stage='brush';await brush();await draw('paint-70');await compare();await shot('2-split',2400);
  stage='divider';obs.split=await divider('40%',.4);await shot('3-divider',360);
  stage='portable';let file=await take('3-project','#proof-save');
  stage='reopen';await start();await open(file);await compare();obs.restored=await readProof();await shot('4-restored');
  stage='again';await back();await brush();await draw('paint-25',.25);await compare();await shot('5-continue',900);await take('5-project','#proof-save')
 }


 async function native(kind,name){
   const label=kind==='PNG'?'Export':'Save As';
   await menu('File',label);await pause(330);
   let options=await p.locator('select#pop_data_type').evaluateAll(els=>els.flatMap(s=>[...s.options].map(o=>[o.value,o.text,o.selected])));
   if(options.length){
     const target=options.find(o=>o[1].startsWith(kind));
     if(!target)throw Error('No '+kind+' option: '+JSON.stringify(options));
     if(!target[2])throw Error('Check native format '+target[1])
   }else{
     let choice=p.locator('label[for^=pop_data_type]').filter({hasText:new RegExp('^'+kind)});
     if(await choice.count())await act(choice.first(),kind);
   }
   log('native-save-dialog',{site,kind,options,caption:await p.locator('#popups').innerText()});
   await shot(name+'-dialog',100);
   let file=await take(name,'[data-id="popup_ok"]:visible',label+' '+kind+' Ok');await pause(210);return file
 }
 async function editor(label){
   let state=await p.evaluate(()=>({tool:document.querySelector('#tools_container .active')?.id,layers:Array.from(document.querySelectorAll('#layers .layer_name')).map(n=>[n.innerText,n.dataset.id,n.parentElement.className,n.parentElement.querySelector('.visibility')?.title]),art:[...['canvas_minipaint_background','canvas_minipaint'].map(id=>{let b=document.getElementById(id).getBoundingClientRect();return [b.x,b.y,b.width,b.height]})],zoom:document.querySelector('#zoom_100')?.innerText,scroll:[scrollX,scrollY],active:document.activeElement?.id}));
   log('editor-state',{label,...state});obs[label]=state;return state
 }
 async function layerView(toggle=true){
  const q='#layers .visibility';
  if(mobile&&!await onScreen(q)){await act('#mobile_menu_button');await pause(320)}
  if(toggle)await act(q,'layers-eye-first');
  await pause(280);if(mobile&&await onScreen(q)){await act('#mobile_menu_button');await pause(320)}
 }


 async function view(v,name){
   let q='[data-view="'+v+'"]';await act(q);if(name){await shot(name);let geom=await readProof();
    obs[name]={...geom,button:await L(q).getAttribute('aria-pressed'),preview:await p.evaluate(()=>Array.from(document.querySelectorAll('#proof canvas,#proof-images img')).map(n=>[n.tagName,n.width,n.height,n.getBoundingClientRect().width,n.getBoundingClientRect().height,getComputedStyle(n).clipPath]))}}
 }
 async function splitPNG(name){obs[name]=await readProof();return await take(name,exportKey)}
 async function navigate(q,limit=50){
   let trail=[];
   for(let i=0;i<=limit;i++){
    let {id,match}=await p.evaluate(s=>{let n=document.activeElement;return {id:n.id||n.getAttribute('data-view')||n.innerText?.trim().slice(0,18)||n.tagName,match:n.matches(s)}},q);
    trail.push(id);
    if(match){log('tab-route',{q,trail,success:true});return true}
    if(i<limit)await p.keyboard.press('Tab')
   }
   log('tab-route',{q,trail,success:false});return false
 }
 async function hist(which){
  await menu('Edit',which);
  await pause(300)
 }

 async function repin(){
  if(alias==='W16'){await back();await act(pinKey)}
  else if(alias==='W13'){await act('#proof-replace')}
  else await act('#proof-repin');
  await pause(300);
  if(await vis('#proof-confirm[open]')){
   await shot('repin-prompt');await act(({W03:'#proof-confirm [value=replace]',W16:'#proof-yes',W21:'#proof-replace'})[alias]);await pause(270)
  }
  await compare();await pause(350)
 }


 async function layers(label,toggle=false){
   const q='#layers .visibility';
   if(mobile&&!await onScreen(q)){await act('#mobile_menu_button');await pause(360)}
   if(toggle)await act(q,'toggle top layer');
   await pause(210);await editor(label);await shot(label);
   if(mobile&&await onScreen(q)){await act('#mobile_menu_button');await pause(360)}
 }
 async function pair(tag){
  await compare();await view('before',tag+'-before');await view('after',tag+'-after');await view('split',tag+'-split');
  await take(tag+'-proof','#proof-save');await splitPNG(tag+'-comp');
 }
 async function part(label,fn){
  stage=label;
  try{return await fn()}catch(e){
   rec.blockedStages??={};rec.blockedStages[label]=String(e.stack);console.log(alias,w,label,e.message.slice(0,120));await shot('blocked-'+label);
   if(await inProof())await back();
   if(await vis('[data-id="popup_cancel"]:visible'))await act('[data-id="popup_cancel"]:visible')
  }
 }
 async function core(){
  stage='M01-draft';await open(draft);await layers('01-draft');await layers('01-draft-hidden',true);await layers('01-draft-shown',true);
  stage='M01-png';await start();await open(fixture('harbor.png'));await layers('01-png');await brush();await shot('01-brush');
  stage='M02';await draw('02-first',.45);await editor('02-pre-pin');await shot('02-pre-pin');
  await part('M02-reference',()=>native('PNG','02-first'));stage='M02';await pin();await editor('02-post-pin');await shot('02-post-pin');
  await brush();await draw('02-second',.68);await editor('02-second');await shot('02-second');
  await pair('02');await back();await editor('02-back');
  stage='M03';await hist('Undo');await editor('03-undo');await shot('03-undo');await pair('03-undo');await back();
  await hist('Redo');await editor('03-redo');await shot('03-redo');await pair('03-redo');await back();
  stage='M04';await layers('04-hidden',true);await pair('04-hidden');await back();await layers('04-shown',true);await pair('04-shown');await back();
  stage='M05';await editor('05-editor');await compare();await view('split','05-start');
  obs.left=await divider('05-left',.337);await shot('05-left');await splitPNG('05-left-download');
  obs.right=await divider('05-right',.669);await shot('05-right');await splitPNG('05-right-download');
  stage='M06';await view('before','06-before');await view('after','06-after');await view('split');
  if(!mobile){
   obs.keyboard={};obs.keyboard.tab=await navigate(sliderKey,16);await shot('06-tab');
   if(obs.keyboard.tab){obs.keyboard.from=await readProof();await key('ArrowRight');obs.keyboard.right=await readProof();await shot('06-arrow');await key('ArrowLeft');obs.keyboard.back=await readProof()}
   await key('Escape');await pause(160);obs.keyboard.closed=!await inProof()
  }
  await back();await editor('06-return');await shot('06-return');
  await draw('06-third',.28);await editor('06-third');await shot('06-third');await part('M06-reference',()=>native('PNG','06-third-full'));
  stage='M07';await compare();await repin();await view('before','07-new-pin');await back();await brush();await draw('07-fourth',.84);await editor('07-fourth');await shot('07-fourth');await pair('07');
  stage='M08';obs.cut1=await divider('08-cut1',.292);await shot('08-cut1');await splitPNG('08-a');obs.cut2=await divider('08-cut2',.723);await shot('08-cut2');await splitPNG('08-b');
  await back();await editor('09-editor');await part('M09',()=>native('PNG','09-current'));
  const project=await part('M10-save',()=>native('JSON','10-native'));
  stage='M11-save';await compare();await view('split');obs.sent=await readProof();await shot('11-sent');const portable=await take('11-portable','#proof-save');
  if(project)await part('M10-receive',async()=>{
    await start('original');await open(project);await layers('10-original');await shot('10-original-canvas');await native('PNG','10-original-current');
    await layers('10-original-hidden',true);await native('PNG','10-original-hide-png');await layers('10-original-shown',true);await brush();await draw('10-original-new',.14);await editor('10-original-edit');await shot('10-original-edit');
    await native('JSON','10-original-edited');await native('PNG','10-original-edited-image')
  });
  stage='M11';await start();await open(portable);await layers('11-layers');await compare();obs.received=await readProof();await shot('11-received');await pair('11');await back();await part('M11-full',()=>native('PNG','11-full'));
  stage='M12';await brush();await draw('12-edit',.55);await editor('12-edited');await shot('12-edited');await pair('12');await back();
  await part('M12-full',()=>native('PNG','12-full'));await part('M12-native',()=>native('JSON','12-layers'));
  stage='M12-undo';await hist('Undo');await editor('12-undo');await compare();await view('split','12-undo');await splitPNG('12-undo-file');await back();
  stage='M12-redo';await hist('Redo');await editor('12-redo');await compare();await view('split','12-redo');await splitPNG('12-redo-file');await take('12-final','#proof-save')
 }



 try{
  await start();
  if(mode==='visual')await visual();else await core();
  rec.done=true;console.log(alias,w,'done')
 }catch(e){rec.error=String(e.stack);console.log(alias,w,stage,e.message.slice(0,190));
  if(p&&!p.isClosed())try{await shot('blocked');rec.blocked=await p.evaluate(()=>[...document.querySelectorAll('#tools_container [id], #main_menu [id],#layers_base [id],dialog[open] button, .popup button, .popup select, .popup input')].map(n=>[n.id,n.title,n.innerText?.slice(0,50),n.getBoundingClientRect().width]).slice(0,110))}catch{}
 }finally{if(c)await c.close();rec.end=stamp();save(path.join(dir,'record.json'),rec)}
}
(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));origin='http://127.0.0.1:'+server.address().port;
 try{browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  for(let name of aliases.filter(n=>selected==='*'||selected.includes(n)))await Promise.all([[1440,900],[390,640],[320,480]].filter(([w])=>dim==='*'||dim.includes(''+w)).map(sz=>test(name,sz)));
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
