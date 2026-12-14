const fs=require('node:fs'), path=require('node:path'),http=require('node:http'), readline=require('node:readline');
const {chromium}=require('playwright');
const root=path.resolve('../..'), order=['Z09','Z29','Z10','Z04'], vp=[[1440,900],[390,640],[320,480]], base='http://127.0.0.1:39783', sub='/blind/warp/';
let log=(...xs)=>fs.appendFileSync('task.out',require('node:util').format(...xs)+'\n');const now=()=>new Date().toISOString(), ui=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
const srv=http.createServer((req,res)=>{
 let file=path.resolve(root, '.'+decodeURIComponent(new URL(req.url,base).pathname).slice(sub.length-1));
 if(req.url.startsWith(sub)&&[...order,'original'].some(a=>file.startsWith(root+'/'+a+'/'))&&fs.existsSync(file)&&fs.statSync(file).isFile()){
 let type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.csv':'text/csv','.png':'image/png'}[path.extname(file)]||'application/octet-stream';
 res.setHeader('Content-Type',type);fs.createReadStream(file).pipe(res);
 }else{res.statusCode=404;res.end();}
});
let b,c,p,a,w,h,m,d,obs,phase=process.argv[2]||'visual',actions=[],cdp;
let orig=f=>path.join(root,'original',f),perms=['clipboard-read','clipboard-write'];
let add=(act,extra={})=>{actions.push({utc:now(),act,...extra});if(d)fs.appendFileSync(d+'/actions.ndjson',JSON.stringify(actions.at(-1))+'\n')};
let wait=async ms=>new Promise(r=>setTimeout(r,ms)), view=()=>p.evaluate(()=>({width:innerWidth,height:innerHeight,scale:visualViewport.scale,visualWidth:visualViewport.width,visualHeight:visualViewport.height}));
let show=async (start=0,end=7000)=>log((await p.locator('body').ariaSnapshot()).slice(start,end));
let body=async()=>p.locator('body').innerText();
let tab=async()=>{p=await c.newPage(); cdp=await c.newCDPSession(p); p.setDefaultTimeout(2200);p.on('dialog',async dl=>{add('dialog',{type:dl.type(),message:dl.message()});await dl.accept()});await p.goto(base+sub+a+'/index.html'); await wait(400); add('open',{url:p.url(),viewport:await view()})};
let fresh=async()=>{if(c)await c.close(); c=await b.newContext({viewport:{width:w,height:h},locale:'en-US',deviceScaleFactor:1,isMobile:m,hasTouch:m,acceptDownloads:true,permissions:perms,serviceWorkers:'block'});await c.route('**/*',route=>{let u=route.request().url();return u.startsWith(base+'/')||/^(blob:|data:)/.test(u)?route.continue():route.abort()});add('new context');await tab()};
let reopen=async()=>{add('reopen');await p.close();await tab()};
let begin=async(i,j)=>{a=order[i];[w,h]=vp[j];m=j>0; d=phase+'/'+a+'/'+w+'x'+h;fs.mkdirSync(d,{recursive:true});actions=[];obs={startedAt:now(),configuredViewport:{width:w,height:h,isMobile:m,hasTouch:m},steps:[]};await fresh();obs.actualViewport=await view();log(a,w,obs.actualViewport)};
let shot=async(name,ms=500)=>{await wait(ms);await p.screenshot({path:d+'/'+name+'.png',fullPage:false});add('capture',{name,waitMs:ms,viewport:await view()});return name+'.png'};
let cap=async(step,observation,status='observed',ms=2200)=>{let state='WV'+step,screenshot=await shot(state,ms);obs.steps.push({step,state,status,screenshot,waitMs:ms,observation,recordedAt:now(),viewport:await view(),actionCount:actions.length});ui(d+'/observed.json',obs);log(a,w,state,status)};
let role=(r,name)=>p.getByRole(r,{name,exact:typeof name==='string'}),btn=s=>role('button',s),txt=s=>p.getByText(s,{exact:typeof s==='string'}),label=s=>p.getByLabel(s,{exact:typeof s==='string'}), box=s=>role('spinbutton',s),loc=l=>typeof l==='string'||l instanceof RegExp?btn(l):l;
let focused=()=>p.evaluate(()=>{let e=document.activeElement;return [e.tagName,e.getAttribute('aria-label')||e.title||e.innerText.slice(0,50),e.value].join('|')});
let key=async(k)=>{await p.keyboard.press(k);add('press',{k,focused:await focused()})};
let focus=async(l,max=135)=>{l=loc(l);await l.waitFor({state:'visible'});let n=0;while(!(await l.evaluate(e=>document.activeElement===e||e.contains(document.activeElement)))){if(n>=max)throw new Error('Tab limit '+l);await p.keyboard.press('Tab');n++} add('keyboard navigation',{tabs:n,to:l.toString(),focused:await focused()})};
let hit=async(l)=>{l=loc(l);if(m){await l.tap();add('tap',{target:l.toString()})}else{await focus(l);await key('Enter')}await wait(100)};
let edit=async(l,v,commit='Tab')=>{l=loc(l);if(m){await l.tap();add('tap field',{target:l.toString()})}else await focus(l); await p.keyboard.press('Control+a');await p.keyboard.type(''+v,{delay:50});add('typed',{target:l.toString(),v,focused:await focused()});if(commit)await key(commit);await wait(120)};
let file=async(l,f)=>{let name=f.includes('/')?f:orig(f);let ev=p.waitForEvent('filechooser',{timeout:4400}).catch(()=>null);await hit(l);let fc=await ev;if(!fc)throw new Error('選檔器未開');await fc.setFiles(path.resolve(name));add('filechooser',{name});await wait(450)};
let down=async(l,prefix='')=>{let ev=p.waitForEvent('download',{timeout:5500}).catch(()=>null);await hit(l);let dl=await ev;if(!dl)throw new Error('未下載');let name=d+'/'+prefix+dl.suggestedFilename();await dl.saveAs(name);add('download',{name,suggested:dl.suggestedFilename()});log(name);return name};
let close=async()=>{if(c)await c.close();await b.close();srv.close()};
let api={};
async function run(s){fs.appendFileSync(phase+'-commands.ndjson',JSON.stringify({utc:now(),s})+'\n');try{await eval('(async()=>{'+s+'\n})()')}catch(e){log(e.stack.slice(0,1600));add('interruption',{message:e.message.slice(0,1000)})}log('READY',now())}
(async()=>{srv.listen(39783,'127.0.0.1');b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});log(process.version,require('playwright/package.json').version,b.version());for(;;){if(!fs.existsSync('next.in')){await wait(80);continue}let src=fs.readFileSync('next.in','utf8');fs.unlinkSync('next.in');if(src.trim()==='END')break;await run(src);fs.appendFileSync('task.out','--DONE--\n')}await close()})().catch(async e=>{console.error(e);await close()})

