const {chromium}=require("playwright"),fs=require("node:fs"),http=require("node:http"),path=require("node:path"),readline=require("node:readline"),{createReadStream}=fs;
const aliases=["Y17","Y08","Y18","Y11"],sizes=[[1440,900],[390,640],[320,480]];
let alias=aliases[0],base,server,browser;
const ext={'.js':'text/javascript','.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.wasm':'application/wasm','.json':'application/json','.png':'image/png','.ico':'image/x-icon','.sql':'text/plain','.sqlite':'application/octet-stream','.woff2':'font/woff2'};
function serve(req,res){
 const root=path.resolve('../..',alias,alias==='original'?'product':'.'),s=decodeURIComponent(new URL(req.url,base).pathname);
 const file=path.resolve(root,'.'+s.replace(/^\/site\//,'/')+(s.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+'/')||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
 res.setHeader("Content-Type",ext[path.extname(file)]||'application/octet-stream');res.setHeader("Cache-Control","no-store");createReadStream(file).pipe(res)
}
let c,p,w,h,dir,mob,events=[],steps=[],meta,step,source,src,recv;
const save=(file,x)=>fs.writeFileSync(file,JSON.stringify(x,null,2)+'\n'),say=(...x)=>console.log(...x),sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),log=(action,data)=>events.push({action,data,at:new Date().toISOString()});
async function begin(){
 server=http.createServer(serve);await new Promise(ok=>server.listen(0,'127.0.0.1',ok));base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']});
 say(base,browser.version());
}
async function open(url='site/#fixtures/workshop.sqlite'){
 if(c)await c.close();mob=w!==1440;
 c=await browser.newContext({viewport:{width:w,height:h},isMobile:mob,hasTouch:mob,deviceScaleFactor:1,locale:"en-US",serviceWorkers:'block',acceptDownloads:true});
 await c.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 p=await c.newPage();p.setDefaultTimeout(2000);p.on("pageerror",e=>log('pageerror',e.message));p.on("dialog",async d=>{log("dialog",d.message());await d.accept()});
 log('fresh context',url);
 await p.goto(base+'/'+url);await sleep(480);
 return await measure()
}
async function measure(){return await p.evaluate(()=>({actualViewport:{width:innerWidth,height:innerHeight},visualViewportScale:visualViewport.scale,locale:navigator.language,dpr:devicePixelRatio,touch:navigator.maxTouchPoints}))}
const L=sel=>typeof sel==='string'?p.locator(sel):sel,txt=(t,exact=true)=>p.getByText(t,{exact}),btn=(name,exact=true)=>p.getByRole('button',{name,exact}),press=async key=>{log('key',key);await p.keyboard.press(key)},click=async sel=>{const l=L(sel);log(mob?'tap':'click',l.toString());await (mob?l.tap():l.click());await sleep(70)},input=async str=>{log('insert',str);await p.keyboard.insertText(str)},write=async(sel,str)=>{await click(sel);await press("Control+a");await input(str)};
async function inspect(){say(await p.locator('body').innerText().then(t=>t.slice(0,1500)));say(await p.evaluate(()=>Array.from(document.querySelectorAll('input,select,button,textarea,[contenteditable],a,[role="button"],[tabindex],summary')).filter(e=>e.getClientRects().length).map(e=>[e.tagName,e.id,e.title,e.getAttribute("aria-label"),e.getAttribute("placeholder"),e.innerText?.slice(0,50),e.value?.slice(0,95),e.disabled?'disabled':''].filter(Boolean).join(" ")).join("\n")))}
async function start(prod,idx=0,root='visual'){alias=prod;[w,h]=sizes[idx];dir=root+'/'+alias+'/'+w+'x'+h;fs.mkdirSync(dir,{recursive:true});events=[];steps=[];step=1;meta={alias,configuredViewport:{width:w,height:h},...await open(),steps};say(alias,w,meta)}
async function end(){if(browser)await browser.close();if(server)server.close()}
const an="Attendance — 木刻",bn="Unpaid seats",at="SELECT person_id, name, paid_twd FROM confirmed_roster WHERE workshop_id = 11 ORDER BY person_id;",bt="SELECT booking_id, person_id, status FROM bookings WHERE paid_twd = 0 ORDER BY booking_id;",at2=at.replace('11','12'),anote="Morning roster",bnote="Call back";
async function dload(el,n){const future=p.waitForEvent("download",{timeout:4000});const [down]=await Promise.all([future,click(el)]);const file=dir+"/"+n+down.suggestedFilename();await down.saveAs(file);log('download',file);return file}
async function choose(el,file){const future=p.waitForEvent('filechooser',{timeout:4000});const [pick]=await Promise.all([future,click(el)]);await pick.setFiles(file);log("file",file);await sleep(300)}
async function snap(ms=3600){if(!mob)await p.mouse.move(2,2);await sleep(ms);const body=await p.locator("body").innerText();const filename="step-"+step+".png";if(fs.existsSync(dir+"/"+filename))throw Error('already captured');await p.screenshot({path:dir+"/"+filename});steps.push({step,status:'observed',actions:events,screenshot:filename,settleMs:ms,observedAt:new Date().toISOString(),...await measure(),text:body});say(alias,w,step,body.slice(0,500));save(dir+"/observed.json",meta);events=[];step++}

async function create17(n,t){await click(mob?'#phone-create':'#create');await write('#query-name',n);await write('#new-note',t);await click('#submit-name')}
async function visual(create,sw,exp,imp,second){
 try{
 await start(alias,idx);await snap();await write('#editor',at);await create(an,anote);await click('#execute');await snap();
 if(second)await second(bn,bnote);else{await create(bn,bnote);await write('#editor',bt);}await sw(an);await write('#editor',at2);await sw(bn);await sw(an);await snap();
 let file=await exp();await open('site/index.html');await imp(file);await sw(bn);await click('#execute');await snap();await c.close()
 }catch(e){say(alias,w,e.stack);let f=dir+'/attempt-'+Date.now();await p.screenshot({path:f+'.png'});save(f+'.json',{step,events,reason:e.message,text:await p.locator('body').innerText()});await inspect();await c.close()}
}
async function sw17(n){if(mob)await click('#switcher');await click(btn(new RegExp(n)).last())}
async function exp17(){await click('#workspace');return dload('#export','matched-')}
async function imp17(file){await click('#workspace');await choose('#import',file)}

async function create08(n,t){await click('#save-query');await write('#query-name',n);await write('#query-note',t);await click('#submit-query')}
async function new08(n,t){if(mob)await click("#switch-query");await click("#new-query");await write("#editor",bt);await create08(n,t)}
async function sw08(n){if(mob)await click('#switch-query');await click(btn(new RegExp(n)).last())}
async function exp08(){await click('#workspace');return dload('#export-workspace','matched-')}
async function imp08(file){await click('#workspace');await choose('#import-workspace',file)}
async function ui(){say(w,await p.evaluate(()=>Array.from(document.querySelectorAll('input,select,button,textarea,[contenteditable],a,[role="button"],[tabindex],summary')).filter(e=>e.getClientRects().length&&!e.matches('a,db-name,sqlime-result')).map(e=>[e.id||e.tagName,e.getAttribute("aria-label"),e.innerText?.slice(0,24),e.value?.slice(0,35)].filter(Boolean).join(" ")).join(" | ")))}
async function create18(n,t){await click('#create-query');await write('#query-name',n);await write('#query-note',t);await click('#submit-query')}
async function sw18(n){if(mob)await click('#choose-query');await click(btn(new RegExp(n)).first())}
async function exp18(){await click('#workspace-toggle');return dload('#export-workspace','matched-')}
async function imp18(file){await click('#workspace-toggle');await choose('#open-workspace',file)}
async function note11(t){if(!await L('#note').isVisible())await click('#note-button');await write('#note',t)}
async function create11(n,t){await click('#save-query');await write('#query-name',n);await click(btn('Save query').last());await note11(t)}
async function new11(n,t){if(mob)await click('#choose');await click('#new');await write('#query-name',n);await click(btn('Create'));await write('#editor',bt);await note11(t)}
async function sw11(n){if(mob)await click('#choose');await click(btn(new RegExp(n)).last())}
async function imp11(f){await click('#workspace');await choose('#import',f)}
