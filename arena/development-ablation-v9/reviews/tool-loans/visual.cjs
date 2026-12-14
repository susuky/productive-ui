const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright')
const dir=path.resolve('review'),now=()=>new Date().toISOString(),filepath=f=>path.resolve(dir,f),json=(f,x)=>fs.writeFileSync(filepath(f),JSON.stringify(x,null,2)+'\n'),loadJSON=f=>JSON.parse(fs.readFileSync(filepath(f),'utf8')),views=loadJSON('../comparison.json').viewports;
const delay=ms=>new Promise(r=>setTimeout(r,ms))
let server,base,browser,product,origin,context,p,mobile,alias,width,run,events=[],activeTag=''
const log=(type,details={})=>{let event={at:now(),type,...details}; events.push(event);fs.appendFileSync(filepath(run+'/events.ndjson'),JSON.stringify(event)+'\n');return event}
const selectProduct=name=>{product=path.resolve(name);log('serve',{name})}
const init=async fn=>{
 server=http.createServer((req,res)=>{let f=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).slice(1)||'index.html';let fp=path.resolve(product,f)
 if(!fp.startsWith(product+'/'))return res.writeHead(403).end()
 fs.readFile(fp,(e,data)=>{if(e){res.writeHead(404).end();return}
 res.writeHead(200,{'Cache-Control':'no-store','Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png'})[path.extname(fp)]||'application/octet-stream'});res.end(data)})})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));origin='http://127.0.0.1:'+server.address().port;base=origin+'/index.html'
 try{browser=await chromium.launch({headless:true,args:['--disable-gpu']});await fn()}
 catch(e){if(p&&!p.isClosed()){await shot('interrupted-'+Date.now());await inspect()};console.error(e);process.exitCode=1}
 finally{if(browser)await browser.close();server.closeAllConnections?.();await new Promise(r=>server.close(r))}
}
async function setup(name,item,w=1440,original=false){if(context)await context.close();alias=name;run=item;events=[];width=w;mobile=width<1000;fs.mkdirSync(filepath(item),{recursive:true});selectProduct(original?'original':name);await clean()}
async function clean(){if(context)await context.close();let {width:w,height}=views.find(v=>v.width===width);context=await browser.newContext({viewport:{width:w,height},isMobile:mobile,hasTouch:mobile,locale:'en-US',deviceScaleFactor:1,acceptDownloads:true,serviceWorkers:'block'});log('fresh context',{url:base,alias,width:w,height,mobile,locale:'en-US',scale:1,browser:browser.version()});await context.route('**/*',r=>{let url=r.request().url();if(new URL(url).origin===origin)return r.continue();log('external blocked',{url});return r.abort()});await newPage()}
async function newPage(){p=await context.newPage();p.setDefaultTimeout(2400);p.on('pageerror',e=>log('pageerror',{error:e.message}));p.on('dialog',async d=>{log('dialog',{text:d.message()});await d.accept()});await p.goto(base);await p.waitForTimeout(100);log('open',{url:p.url()})}
const loc=s=>p.locator(s),txt=s=>p.getByText(s,{exact:true}),button=s=>p.getByRole('button',{name:s,exact:true}),role=(r,s)=>p.getByRole(r,{name:s,exact:true})
async function inspect(){console.log(await loc('body').ariaSnapshot())}
async function shot(name){await p.waitForTimeout(240);let file=run+'/'+name+'.png';await p.screenshot({path:filepath(file),animations:'allow'});log('screenshot',{name,file})}
async function tap(l,what){if(typeof l==='string')l=txt(l);log(mobile?'tap':'click',{target:what||String(l)});if(mobile)await l.tap();else await l.click()}
async function openFile(l,filename){let promise=p.waitForEvent('filechooser',{timeout:4000});await tap(l);let c=await promise;log('select file',{filename});await c.setFiles(path.resolve(filename));await p.waitForTimeout(200)}
async function download(l,label){let promise=p.waitForEvent('download',{timeout:4000});await tap(l);let d=await promise;let file=run+'/'+label+'-'+path.basename(d.suggestedFilename());await d.saveAs(filepath(file));log('download',{file});return 'review/'+file}
async function key(k){log('key',{k});await p.keyboard.press(k)}
async function fill(l,v){await tap(l);log('input',{target:String(l),value:v});await l.fill(v)}

const btn=s=>p.getByRole('button',{name:s}),hit=async s=>tap(btn(s)),files=async()=>hit(/^Files$/),open=async name=>{await files();await openFile(btn(/Import workspace/),name)};
const runVisual=async(name,w,attempt='')=>{
await setup(name,'visual/'+name+'-'+w+attempt,w);await open('sample.json');await shot('01-desk')
await hit(/^New loan/);await hit(/M-001/);await hit(/^Add T-002/);await hit(/^Add T-003/);await hit(/^Review/);
let due=role('textbox','Due date');let d=await due.inputValue();log('due date visible',{d});if(d!=='2026-12-21')await fill(due,'2026-12-21')
await fill(role('textbox','Note'),'Bench repair');await shot('02-basket')
await hit(/^Check out 2/);await hit(/^Return .*T-002/);await fill(role('searchbox','Search loans'),'M-001');await shot('03-partial')
await files();let exported=await download(btn(/Export workspace/),'editable')
await clean();await open(exported);await hit(/^Return .*T-003/);await shot('04-transfer')
console.log(name,w,'done',events.filter(e=>e.type==='dialog'||e.type==='pageerror'))
}
init(async()=>{for(let {width} of views)await runVisual('G83',width)})
