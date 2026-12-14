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
  let wait=mode==='visual'?9500:1700;await pause(wait);log('settle',{ms:wait})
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
    for(let [i,pt] of pts.entries()){await t.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{...pt,id:1,radiusX:1,radiusY:1,force:.5}]});await pause(18)}
    await t.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }else{
   await p.mouse.move(x1,y1);await p.mouse.down();for(let pt of pts.slice(1)){await p.mouse.move(pt.x,pt.y);await pause(15)}await p.mouse.up();await p.mouse.move(8,h-6)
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
