const {chromium}=require('playwright'),fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path'),{D,A,S}=process.env;
const sizes=[[1440,900],[390,640],[320,480]],sleep=ms=>new Promise(ok=>setTimeout(ok,ms)),record=(file,item)=>fs.appendFileSync(file,JSON.stringify(item)+'\n'),save=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2));
async function session(exec,headed=false){
const servers=[];
async function server(dir){
 const s=cp.spawn('python3',['-u','-m','http.server','0','--directory',dir,'--bind','127.0.0.1'],{stdio:['ignore','pipe','ignore']});servers.push(s);return new Promise(ok=>s.stdout.on('data',d=>{const m=String(d).match(/port (\d+)/);if(m)ok(Number(m[1]))}));
}
const sport=await server(S),aport=await server('docs'),browsers=[];
const fresh=async()=>{let b=await chromium.launch({headless:!headed,args:['--no-proxy-server','--host-resolver-rules=MAP palette.test 127.0.0.1','--disable-dev-shm-usage']});browsers.push(b);return b};
async function tab(b,i,dir,kind='svg',url=''){
 const [width,height]=sizes[i],mobile=i>0,out=(kind==='arena'?A:D)+'/'+dir,base=kind==='arena'?'http://localhost:'+aport+'/arena/':'http://'+(kind==='native'?'localhost':'palette.test')+':'+sport+'/index.html';fs.mkdirSync(out,{recursive:true});
 let c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true,...(kind==='arena'?{permissions:['clipboard-read','clipboard-write']}:{})}),p=await c.newPage();
 p.setDefaultTimeout(3500);
 let log=(...args)=>record(out+'/trace.jsonl',[new Date().toISOString(),...args]);p.on('pageerror',e=>log('pageerror',e.message));p.on('console',m=>{if(m.type()==='error')log('console',m.text().slice(0,500))});p.on('download',d=>log('download',d.suggestedFilename()));p.on('dialog',async d=>{log('dialog',d.type(),d.message());await d.dismiss()});
 let k=async(...keys)=>{for(const key of keys){log('key',key);await p.keyboard.press(key)}},hit=async(x,y,ms=180)=>{log(mobile?'touch':'click',x,y);if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);await sleep(ms)},inspect=async()=>await p.evaluate(()=>{let e=document.activeElement;return [e.tagName,e.id,e.getAttribute('aria-label'),e.title,e.innerText?.slice(0,60),e.value,e.checked,document.hasFocus(),Math.round(scrollY)]}),snap=async name=>{await sleep(130);let state=await inspect();log('frame',name,state,p.url());await p.screenshot({path:out+'/'+name+'.png'});return state},view=async(selector='button,a,input,select,[role=button],[tabindex]')=>await p.evaluate(s=>Array.from(document.querySelectorAll(s)).flatMap(e=>{let r=e.getBoundingClientRect();return r.width&&r.height&&r.y<innerHeight&&r.bottom>0&&r.x<innerWidth&&r.right>0&&getComputedStyle(e).visibility==='visible'?[[e.tagName,e.id,(e.getAttribute('aria-label')||e.title||e.innerText||e.value||'').trim().slice(0,50),...[r.x,r.y,r.width,r.height].map(Math.round)]]:[]}),selector);
 const cd=await c.newCDPSession(p);
 const drag=async(x,y,a,b,steps=14)=>{log(mobile?'touch-drag':'drag',x,y,a,b,steps);if(!mobile){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(a,b,{steps});await p.mouse.up()}else{const send=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});await send('touchStart',x,y);for(let n=1;n<=steps;n++){await send('touchMove',x+(a-x)*n/steps,y+(b-y)*n/steps);await sleep(17)}await sleep(60);await send('touchEnd',a,b)}await sleep(290)};
 await p.goto(url||base,{waitUntil:'domcontentloaded',timeout:20000});await sleep(kind==='arena'?450:1150);
 const metrics=await p.evaluate(()=>({url:location.href,css:[innerWidth,innerHeight],visual:[visualViewport.width,visualViewport.height],dpr:devicePixelRatio,touch:navigator.maxTouchPoints,language:navigator.language,secure:isSecureContext,fsa:typeof showOpenFilePicker,ua:navigator.userAgent}));
 log('browser',b.version(),metrics);save(out+'/browser.json',{browser:b.version(),...metrics});
 return {width,height,i,mobile,out,c,p,k,log,hit,inspect,snap,view,drag,base}
}
try{await exec({fresh,tab,sport,aport})}catch(e){console.error(e);process.exitCode=1}finally{await Promise.all(browsers.map(b=>b.close().catch(()=>{})));servers.forEach(s=>s.kill())}
}
module.exports={session,sleep,save,record,fs,cp,path,D,A,S};
