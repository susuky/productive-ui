const {chromium}=require("playwright"),fs=require("node:fs"),http=require("node:http"),path=require("node:path"),readline=require("node:readline"),{createReadStream}=fs;
const aliases=["Y17","Y08","Y18","Y11"],sizes=[[1440,900],[390,640],[320,480]];
let alias=aliases[0],base,server,browser;
const ext={'.js':'text/javascript','.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.wasm':'application/wasm','.json':'application/json','.png':'image/png','.ico':'image/x-icon','.sql':'text/plain','.sqlite':'application/octet-stream','.woff2':'font/woff2'};
function serve(req,res){
 const root=path.resolve('../..',alias,'site'),s=decodeURIComponent(new URL(req.url,base).pathname);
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
(async()=>{try{await begin(); const lines=readline.createInterface({input:process.stdin,terminal:false});for await(const line of lines){if(line==='quit')break;try{await eval('(async()=>{'+line+'})()')}catch(e){say(e.stack)}say('--DONE--')}}finally{await end()}})();
