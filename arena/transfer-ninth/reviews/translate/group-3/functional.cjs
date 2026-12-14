const {chromium}=require("playwright"),fs=require("node:fs"),http=require("node:http"),path=require("node:path"),readline=require('node:readline');
const root=path.resolve('../..'),prefix='/blind/translate/',entries=JSON.parse(fs.readFileSync('../../comparison.json')).groups[2].entries,aliases=entries.map(t=>t.alias),now=()=>new Date().toISOString(),store=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,2)+'\n'),log=console.log,wait=t=>new Promise(r=>setTimeout(r,t)),dims=[[1440,900],[390,640],[320,480]];
let browser,server,origin,ctx,p,w,h,mob,alias,operate=[],dir,events=[],obs,dl=[],auto=1,seq=0;
const options=()=>({viewport:{width:w,height:h},deviceScaleFactor:1,locale:'en-US',isMobile:mob,hasTouch:mob,acceptDownloads:true,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
async function start(){
 server=http.createServer((req,res)=>{
 const loc=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 let rel=loc.slice(prefix.length);
 if(!loc.startsWith(prefix)||!aliases.concat("original").includes(rel.split('/')[0])||rel.includes('..')){res.writeHead(403);return res.end()}
 if(rel.endsWith('/'))rel+='index.html';
 let f=path.join(root,rel);
 let type=({html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',json:'application/json',mjs:'text/javascript',svg:'image/svg+xml',ico:'image/x-icon',woff2:'font/woff2',jpg:'image/jpeg',png:'image/png'})[f.split('.').pop()]||'application/octet-stream';
 fs.readFile(f,(e,v)=>{res.writeHead(e?404:200,{'Content-Type':type});res.end(e?'404':v)})
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
 log(browser.version(),origin)
}
function record(type,value){let v={at:now(),type,value};events.push(v);fs.appendFileSync(dir+'/actions.ndjson',JSON.stringify(v)+'\n')}
async function fresh(){if(ctx)await ctx.close();ctx=await browser.newContext(options());
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')||/^(blob:|data:)/.test(r.request().url())?r.continue():r.abort());
 record("new context",options())}
async function open(a=alias,sub='index.html'){
 if(p&&!p.isClosed())await p.close();
 p=await ctx.newPage();p.setDefaultTimeout(1700);
 p.on('dialog',async d=>{record(d.type(),[d.message(),auto?'accept':'dismiss']);log('dialog',d.message());await(auto?d.accept():d.dismiss())});
 let url=origin+prefix+a+'/'+sub;record('open',url);
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:10000});await wait(310);record('viewport',await viewport());
}
const viewport=()=>p.evaluate(()=>({width:innerWidth,height:innerHeight,scale:visualViewport.scale,visualWidth:visualViewport.width,visualHeight:visualViewport.height}));
const ax=async()=>log(await p.locator("body").ariaSnapshot());
async function init(a,n=0,phase='visual'){
 alias=a;[w,h]=dims[n];mob=!!n;dir=phase+'/'+alias+'/'+w+'x'+h;fs.mkdirSync(dir,{recursive:true});events=[];dl=[];seq=0;
 obs={startedAt:now(),configuredViewport:options().viewport,actualViewport:null,steps:[]};operate.push([alias,w,h]);
 await fresh();await open();obs.actualViewport=await viewport();log(obs.actualViewport);
}
async function shot(step,observation,status='observed',ms=2600){
 let start=Date.now();await wait(ms);let waitMs=Date.now()-start;
 let screenshot='TV'+step+'.png';await p.screenshot({path:dir+'/'+screenshot});
 let info={step,state:'TV'+step,status,screenshot,waitMs,observation,actualViewport:await viewport(),at:now()};
 obs.steps.push(info);record("capture",info);store(dir+'/observed.json',obs);log('shot',dir,screenshot)
}
async function stop(){if(ctx)await ctx.close();await browser.close();server.close();process.exit(0)}
const key=async(k)=>{record('key',k);await p.keyboard.press(k)},type=async(s)=>{record('input',s);await p.keyboard.insertText(s)},focus=()=>p.locator(':focus').first(),foc=async()=>log(await focus().ariaSnapshot({timeout:500}).catch(()=>'-')),text=(s)=>p.getByText(s,{exact:true}).filter({visible:true}).first(),role=(r,name)=>p.getByRole(r,{name,exact:true}).first(),btn=s=>role('button',s),edit=()=>p.getByRole('textbox').last(),view=async()=>log((await p.locator('body').innerText()).slice(0,1300));
async function tab(t,back=false,lim=90){await t.waitFor({state:'visible'});let desc=(await t.ariaSnapshot()).slice(0,130);let n=0;
 while(!await t.evaluate(e=>e===document.activeElement||e.contains(document.activeElement)||document.activeElement?.contains(e)&&document.activeElement!==document.body)){
 if(n++===lim){record('Tab blocked',desc);throw Error('No focus on '+desc)}await p.keyboard.press(back?'Shift+Tab':'Tab')}
 record('tab',{n,back,desc});return n}
async function tap(t){await t.waitFor({state:'visible'});let b=await t.boundingBox();if(mob && b){let y=b.y+b.height/2;for(let i=0;i<8&&(y<0||y>h);i++){let ys=y>h?h*0.79:h*.29;await gesture(w*.38,ys,w*.38,y>h?Math.max(h*.23,ys-(y-h*.65)):Math.min(h*.81,ys+(h*.35-y)),285);let n=await t.boundingBox();if(!n||Math.abs(n.y-b.y)<4)break;b=n;y=b.y+b.height/2}}record('tap',{button:(await t.ariaSnapshot()).slice(0,120),b});await t.tap()}
async function go(t,back=false){if(typeof t==='string')t=text(t);
 if(mob)await tap(t);else {await tab(t,back);await key('Enter')}await wait(65)}
async function set(t,s,back=false){if(mob)await tap(t);else await tab(t,back);await key("Control+a");if(s)await type(s);else await key("Backspace");await wait(45)}

const vis=async(l)=>l.isVisible(),get=async(l)=>l.ariaSnapshot({timeout:800}).catch(()=>'∅'),see=async()=>await p.locator('body').ariaSnapshot();
const shotF=async(label,delay=200)=>{await wait(delay);let f=dir+'/'+label+'.png';await p.screenshot({path:f});record('observed',{f,view:await viewport()});return f};
async function openfile(target,file){const promise=p.waitForEvent('filechooser',{timeout:5000}).catch(()=>null);await go(target);let chooser=await promise;if(!chooser)throw Error("未開啟選檔器");await chooser.setFiles(file);record('choose file',file);await wait(280)}
async function download(target,name){const promise=p.waitForEvent('download',{timeout:5000}).catch(()=>null);await go(target);let d=await promise;if(!d)throw Error("未取得下載");let f=dir+'/'+name+'/'+d.suggestedFilename();await d.saveAs(f);record('download',f);dl.push(f);return f}
async function gesture(x,y,toX,toY,ms=400){const c=await ctx.newCDPSession(p);let act=(type,X,Y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:X,y:Y}]});await act('touchStart',x,y);for(let i=1;i<=12;i++){await act('touchMove',x+(toX-x)*i/12,y+(toY-y)*i/12);await wait(ms/12)}await act('touchEnd');await c.detach();await wait(220);record('swipe',[x,y,toX,toY])}

const startCase=async(a,i)=>{alias=a;[w,h]=dims[i];mob=!!i;dir='core/'+a+'/'+w+'x'+h;fs.mkdirSync(dir,{recursive:true});events=[];dl=[];seq=0;operate.push([a,w,h]);record("case", [a,w,h]);await fresh();await open('original')};
let checkId,state={},proc=[],op='',running=false;
const runScript=s=>eval('(async()=>{'+s+'})()');
async function batch(){
 while(proc.length){
 let s=proc.shift();op=s;log('>',s,now());record('part',s);
 try{await runScript(s)}catch(e){
 log(e.stack.slice(0,600));let a=(await see());log(a.slice(0,900),a.slice(-780));record('first interruption',{error:e.message,visible:a});await shotF('blocked-'+Date.now());break
 }
 }
 log('next',proc[0],now());
}
async function main(){await start();await startCase('Z13',0);log((await see()).slice(0,1350));
 for await (const line of readline.createInterface({input:process.stdin})){
 try{await runScript(line)}catch(e){log(e.message.slice(0,450));if(dir)record('exception',e.message.slice(0,450))}log('end')
 }}
main().catch(e=>{console.error(e);process.exit(1)})
