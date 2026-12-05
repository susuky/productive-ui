const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const readline=require('node:readline');
const root=process.cwd();
const out=path.join(root,'evidence/v08/ordinary-cold-19');
fs.mkdirSync(out,{recursive:true});
const log=(x)=>fs.appendFileSync(path.join(out,'operations.jsonl'),JSON.stringify({at:new Date().toISOString(),...x})+'\n');
log({kind:'preflight',result:'Root AGENTS instructions and workflow skill read; product source and earlier verdicts not read. First absolute-cwd exec rejected; corrected relative cwd succeeded. browser-tools plugin absent; installed Playwright confirmed.'});
global.out=out; global.fs=fs; global.path=path;
global.pages={}; global.contexts={};
global.snap=async(p)=>({url:p.url(),title:await p.title(),body:(await p.locator('body').innerText()).slice(0,24000),controls:await p.locator('button,a,input,textarea,select,[contenteditable]').evaluateAll(es=>es.map(e=>({tag:e.tagName,role:e.getAttribute('role'),text:(e.innerText||e.getAttribute('aria-label')||e.getAttribute('placeholder')||'').slice(0,180),name:e.getAttribute('name'),id:e.id,type:e.type,href:e.getAttribute('href'),value:(e.value||'').slice(0,200)})))});
global.capture=async(p,name,fullPage=false)=>{await p.screenshot({path:path.join(out,name+'.png'),fullPage});const s=await snap(p);fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(s,null,2));return {screenshot:name+'.png',...s};};
global.metrics=async(p)=>p.evaluate(()=>({viewport:{w:innerWidth,h:innerHeight},body:{sw:document.body.scrollWidth,cw:document.body.clientWidth,sh:document.body.scrollHeight},document:{sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,sh:document.documentElement.scrollHeight},overflow:[...document.body.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0 && (r.right>innerWidth+1||r.left<-1)}).slice(0,40).map(e=>({tag:e.tagName,text:(e.innerText||e.value||'').slice(0,100),box:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}}))}));
global.text2x=async(p,label)=>{
const result=await p.evaluate(()=>{
const els=[document.body,...document.body.querySelectorAll('*')];
const original=els.map((e,i)=>{const c=getComputedStyle(e);return {i,tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',text:(e.innerText||e.value||'').slice(0,90),fontSize:parseFloat(c.fontSize),computedLineHeight:c.lineHeight,font:c.font,fontFamily:c.fontFamily,fontWeight:c.fontWeight,fontStyle:c.fontStyle,letterSpacing:c.letterSpacing,fontSizeStyle:e.style.fontSize,lineHeightStyle:e.style.lineHeight};});
for(const r of original){let lh=parseFloat(r.computedLineHeight);if(!Number.isFinite(lh)){const d=document.createElement('div');Object.assign(d.style,{position:'fixed',left:'-10000px',top:'0',fontFamily:r.fontFamily,fontSize:r.fontSize+'px',fontWeight:r.fontWeight,fontStyle:r.fontStyle,lineHeight:'normal',whiteSpace:'nowrap',padding:'0',margin:'0',border:'0'});d.textContent='Ag測試';document.documentElement.append(d);lh=d.getBoundingClientRect().height;d.remove();r.lineHeightMethod='measured normal line box';}else r.lineHeightMethod='computed px';r.lineHeight=lh;}
window.__oc19text={els,original};
els.forEach((e,i)=>{e.style.setProperty('font-size',(original[i].fontSize*2)+'px','important');e.style.setProperty('line-height',(original[i].lineHeight*2)+'px','important');});
return {method:'Snapshot every body element first; resolve numeric line height; then set exactly 2x original absolute px font size and line height. Layout dimensions unscaled.',elements:original,samples:els.map((e,i)=>({i,tag:e.tagName,text:original[i].text,beforeFont:original[i].fontSize,beforeLine:original[i].lineHeight,afterFont:parseFloat(getComputedStyle(e).fontSize),afterLine:parseFloat(getComputedStyle(e).lineHeight)})).filter(r=>r.text).slice(0,30)};
});
fs.writeFileSync(path.join(out,label+'-text2x.json'),JSON.stringify(result,null,2));return {file:label+'-text2x.json',count:result.elements.length,samples:result.samples.slice(0,8)};
};
global.restoreText=async(p)=>p.evaluate(()=>{const s=window.__oc19text;if(s) s.els.forEach((e,i)=>{e.style.fontSize=s.original[i].fontSizeStyle;e.style.lineHeight=s.original[i].lineHeightStyle});});
(async()=>{
global.browser=await chromium.launch({headless:true,args:['--no-sandbox']});
global.newPage=async(key,url)=>{const c=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});contexts[key]=c;const p=await c.newPage();p.setDefaultTimeout(9000);pages[key]=p;p.on('console',m=>log({kind:'console',page:key,type:m.type(),text:m.text()}));p.on('pageerror',e=>log({kind:'pageerror',page:key,message:e.message}));p.on('download',async d=>{const name=Date.now()+'-'+d.suggestedFilename();await d.saveAs(path.join(out,name));log({kind:'download',page:key,name,url:d.url()});});await p.goto(url);return p;};
process.stdout.write('OC19_READY\n');
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
for await(const line of rl){if(!line.trim())continue;let cmd;try{cmd=JSON.parse(line);log({kind:'command',id:cmd.id,code:cmd.code});const result=await eval('(async()=>{'+cmd.code+'})()');log({kind:'result',id:cmd.id,result});process.stdout.write(JSON.stringify({id:cmd.id,ok:true,result})+'\n');}catch(e){const error={name:e.name,message:e.message,stack:e.stack};log({kind:'failure',id:cmd&&cmd.id,error});process.stdout.write(JSON.stringify({id:cmd&&cmd.id,ok:false,error})+'\n');}}
await browser.close();
})().catch(e=>{log({kind:'worker-failure',message:e.message});console.error(e);process.exitCode=1});
