const fs=require('node:fs'),p=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const stamp=()=>new Date().toISOString(), put=(name,x)=>fs.writeFileSync(name,JSON.stringify(x,null,2)+'\n'), read=name=>JSON.parse(fs.readFileSync(name)),allowed=['Z34','Z32','Z05','Z22','original'],root=p.resolve('../../../..');
let br,port,orig,cur,ctx,page,dev,alias,view,mob,base,folder,meta,proc,path,stage=process.argv[2], seq=0;
const s=http.createServer((req,res)=>{
 const fn=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname),dst=p.resolve(root,'.'+fn);
 if(!allowed.includes(fn.split('/')[3])||!dst.startsWith(root+'/blind/svg/'+fn.split('/')[3]+'/')||!fs.statSync(dst,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.jpeg':'image/jpeg','.json':'application/json','.ico':'image/x-icon','.wasm':'application/wasm'})[p.extname(dst)]||'application/octet-stream');fs.createReadStream(dst).pipe(res)
});
const save=()=>put(folder+'/observed.json',meta);
function log(...items){meta.actions.push([stamp(),...items]); save()}
async function wait(ms){log('wait',ms);await page.waitForTimeout(ms)}
async function newCtx(){const c=await br.newContext({viewport:view,hasTouch:mob,isMobile:mob,locale:'en-US',deviceScaleFactor:1,permissions:['clipboard-read','clipboard-write'],acceptDownloads:true,serviceWorkers:'block'});await c.route('**/*',r=>new URL(r.request().url()).origin===orig||r.request().url().startsWith('file:')?r.continue():r.abort());return c}
async function open(url){page=await ctx.newPage();page.setDefaultTimeout(2500);dev=await ctx.newCDPSession(page);log('open',url);await page.goto(url,{waitUntil:'load'});}
const vp=()=>page.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale,width:visualViewport.width,height:visualViewport.height}));
async function start(a,w,sub=''){if(ctx)await ctx.close();alias=a;view={width:w,height:({1440:900,390:640,320:480})[w]};mob=w!==1440;base=stage+'/'+alias+'/'+w+'x'+view.height;folder=base+sub;fs.mkdirSync(folder,{recursive:true});meta={startedAt:stamp(),alias,configuredViewport:view,isMobile:mob,hasTouch:mob,actualViewport:null,steps:[],actions:[],origin:orig};console.log('start',alias,w,sub);ctx=await newCtx();path=orig+'/blind/svg/'+a+(a==='original'?'/asciiflow-original-site':'')+'/index.html';await open(path);await wait(3550);meta.actualViewport=await vp();save()}
async function key(k){log('key',k);await page.keyboard.press(k)}
async function type(t){log('text',t);await page.keyboard.type(t,{delay:65})}
async function tap(x,y,d=380){log(mob?'touch':'click',x,y);if(mob)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);if(d)await wait(d)}
async function drag(x,y,u,v){log(mob?'touch drag':'mouse drag',x,y,u,v,8);if(!mob){await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(u,v,{steps:8});await page.mouse.up();await wait(150);return}
 const t=(type,i)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:i===null?[]:[{x:x+(u-x)*i/8,y:y+(v-y)*i/8}]});await t('touchStart',0);for(let i=1;i<=8;i++){await page.waitForTimeout(48);await t('touchMove',i)}await t('touchEnd',null);await wait(1100)}
async function shot(fn='sample'){await page.screenshot({path:fn+'.png'})}
async function look(){console.log(await vp());console.log((await page.locator("body").ariaSnapshot()).slice(0,3000));await shot()}
async function capture(i,ob,status='observed',w=2000){await wait(w);let screenshot='SV'+i+'.png';await page.screenshot({path:folder+'/'+screenshot});meta.steps.push({step:i,state:'SV'+i,status,screenshot,waitMs:w,observation:ob,capturedAt:stamp(),actualViewport:await vp()});save();console.log(alias,view.width,i,status)}
async function work(){
 await new Promise(r=>s.listen(0,'127.0.0.1',r));port=s.address().port;orig='http://127.0.0.1:'+port;
 br=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
 console.log(stamp(),orig,br.version());
 for(let i=1;;i++){
 const name=stage+'-'+i+'.js';let count=0;while(!fs.existsSync(name)){await new Promise(r=>setTimeout(r,80));if(count++>11250)return}
 const code=fs.readFileSync(name,'utf8');if(code.trim()==='quit')return;
 try{await eval('(async()=>{'+code+'\n})()')}catch(e){console.log(e.stack);if(page&&!page.isClosed())await look().catch(()=>{})}
 fs.writeFileSync(name+'.done',stamp());console.log('done',i);
 }}
work().catch(console.error).finally(async()=>{if(br)await br.close();s.close()})
