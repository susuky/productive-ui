const fs=require('fs'),p=require('path'),http=require('http'),{chromium}=require('playwright'),assert=require('assert').strict,cp=require('child_process')
const E=__dirname,docs=p.resolve('docs'),log=console.log,sleep=ms=>new Promise(r=>setTimeout(r,ms))
const apps=['scope','recall','fieldwork','release-queue','stillwork','subtitle-studio','fairshare','area-studio','work']
const url=a=>a==='stillwork'?'/demo/?scene=inbox&mode=after':a==='work'?'/work/':'/apps/'+a+'/'
const widths={1440:900,390:844,320:568}
const file=(a,s)=>p.join(E,a,s),src=(a,s)=>p.join(docs,'apps',a,s)
const read=f=>fs.readFileSync(f,'utf8'),write=(f,d)=>fs.writeFileSync(f,typeof d==='string'?d:JSON.stringify(d,null,2))
async function snap(g,name,full=false){await g.waitForTimeout(120);await g.screenshot({path:file(g.a,g.w+'-'+name+'.png'),fullPage:full,animations:'disabled'});let st=await g.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,text:document.body.innerText,focus:document.activeElement.outerHTML.slice(0,180),clipped:[...document.querySelectorAll('input,button,select,textarea,a,[role=button],h1,h2,h3')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+2).map(e=>[e.outerHTML.slice(0,100),e.scrollWidth,e.clientWidth])}));write(file(g.a,g.w+'-'+name+'.json'),st);return st}
async function ui(g){return g.evaluate(()=>[...document.querySelectorAll('input,button,select,textarea,a,summary,[contenteditable=true],[role=button]')].filter(e=>e.getBoundingClientRect().width||e.type==='file').map(e=>[e.tagName[0],e.id||e.name,e.getAttribute('aria-label')||e.title,e.innerText?.trim().replaceAll('\n',' ')||e.placeholder||e.value].filter(Boolean).join(':')).join(' | '))}
const body=g=>g.locator('body').innerText()
const btn=(g,name)=>g.getByRole('button',{name,exact:typeof name==='string'}),txt=(g,name)=>g.getByText(name,{exact:typeof name==='string'})
const click=async(g,l)=>g.w===1440?l.click():l.tap(),hit=(g,name)=>click(g,btn(g,name)),key=async(g,l,k='Enter')=>{await l.focus();return g.keyboard.press(k)}
async function download(g,l,f){const [d]=await Promise.all([g.waitForEvent('download'),click(g,l)]);let path=file(g.a,g.w+'-'+(f||d.suggestedFilename()));await d.saveAs(path);return path}
const put=async(g,f,sel='input[type=file]')=>g.locator(sel).setInputFiles(f)
const pdf=async(g,f)=>{await g.waitForTimeout(250);let path=file(g.a,g.w+'-'+f+'.pdf');await g.pdf({path,format:'A4',printBackground:true,preferCSSPageSize:true});let data=cp.execFileSync('pdftotext',['-layout',path,'-'],{encoding:'utf8'});write(path+'.txt',data);return data}
const service=http.createServer((req,res)=>{let u=decodeURIComponent(new URL(req.url,'http://localhost').pathname),f=p.join(docs,u,u.endsWith('/')?'index.html':'');if(!f.startsWith(docs+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}const n=fs.statSync(f).size,m=req.headers.range?.match(/bytes=(\d+)-(\d*)/),start=m?Number(m[1]):0,end=m&&m[2]?Number(m[2]):n-1;res.writeHead(m?206:200,{'Content-Type':({html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',json:'application/json',webm:'video/webm',vtt:'text/vtt',woff2:'font/woff2',svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',csv:'text/csv'})[p.extname(f).slice(1)]||'application/octet-stream','Content-Length':end-start+1,'Accept-Ranges':'bytes',...(m?{'Content-Range':'bytes '+start+'-'+end+'/'+n}:{})});fs.createReadStream(f,{start,end}).pipe(res)})
async function main(){
 await new Promise(r=>service.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+service.address().port
 const browser=await chromium.launch({channel:'chrome',headless:true});log('Chrome '+browser.version())
 async function page(a,w=1440,c=null){fs.mkdirSync(p.join(E,a),{recursive:true});const ctx=c||await browser.newContext({viewport:{width:w,height:widths[w]},isMobile:w<1000,hasTouch:w<1000,locale:'en-US',acceptDownloads:true});const g=await ctx.newPage();g.a=a;g.w=w;g.errors=[];g.dialogs=[];g.on('pageerror',e=>{g.errors.push(e.message);log(a,'error',e.message)});g.on('dialog',d=>{g.dialogs.push(d.message());d.accept(g.prompt||'Quartz')});g.setDefaultTimeout(3700);g.setDefaultNavigationTimeout(12000);await g.goto(base+url(a));await g.waitForTimeout(140);return g}
 async function show(g,name,full=false){let s=await snap(g,name,full);log(g.a,name,s.text.slice(0,1700),'\n',await ui(g))}
 const helpers={page,apps,url,file,src,read,write,log,snap,ui,btn,txt,click,hit,key,download,put,pdf,body,assert,sleep,base,E,fs,p,cp}
 const names=process.argv.slice(2)
 try{for(const name of names){
 if(name==='initial'){for(const a of apps){await Promise.all([1440,390,320].map(async w=>{const g=await page(a,w);const s=await snap(g,'start');await snap(g,'long',true);const fields=await ui(g);write(file(a,w+'-controls.txt'),fields);if(w===1440)log(a,fields);if(s.w>w)log(a,w,'OVERFLOW',s.w);await g.context().close()}))}}
 else if(name==='probe'){await eval('(async()=>{'+read(p.join(E,'probe.txt'))+'})()')}
 else {const run=require('./'+name+'.cjs');await Promise.all([1440,390,320].map(async w=>{let g=await page(name,w);let o={name,w,browser:browser.version(),steps:[]},mark=(k,v)=>o.steps.push([k,v]);try{await run(g,{...helpers,w,mark,show});o.completed=true}catch(e){o.error=e.stack;log(name,w,e.stack);await snap(g,'fault').catch(()=>{})}finally{o.errors=g.errors;o.dialogs=g.dialogs;write(file(name,w+'-result.json'),o);await g.context().close();log(name,w,!!o.completed)}}))}
 }}finally{await browser.close();service.close()}
}
main().catch(e=>{console.error(e);process.exit(1)})
