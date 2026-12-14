const {spawn}=require('node:child_process'), fs=require('node:fs'), {chromium}=require('playwright');
const path=__dirname;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function main(fn,log){
 const server=process.env.PUBLIC_ARENA_URL?null:spawn("python3",["-u","-c","import http.server as s,os; os.chdir('docs'); h=s.ThreadingHTTPServer(('127.0.0.1',0), s.SimpleHTTPRequestHandler); print(h.server_port); h.serve_forever()"],{stdio:['ignore','pipe',fs.openSync(path+'/'+log+'.http.log','a')]});
 let browser;
 try{
 const base=process.env.PUBLIC_ARENA_URL||'http://127.0.0.1:'+await new Promise(r=>server.stdout.once('data',d=>r(d.toString().trim())))+'/arena/index.html';
 browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 const setup=async (width,b=browser)=>{
 const height=({1440:900,390:640,320:480})[width], mobile=width!==1440;
 const context=await b.newContext({locale:'en-US',viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage();page.setDefaultTimeout(3500);return {page,context,width,height,mobile,base,browser:b};
 };
 await fn({base,setup,browser,chromium});
 }finally{try{await browser?.close()}finally{if(server){server.kill('SIGTERM');await new Promise(r=>server.exitCode===null && !server.signalCode ?server.once('exit',r):r())}console.log('closed own browser',server?.signalCode)}}
}
const shot=(page,name)=>page.screenshot({path:path+'/'+name+'.png'});
const snap=async page=>page.evaluate(()=>{
 const describe=e=>{
 const {x,y,width:w,height:h}=e.getBoundingClientRect(),cx=x+w/2,cy=y+h/2;
 const hit=document.elementFromPoint(cx,cy);
 return {tag:e.tagName,id:e.id,label:(e.getAttribute('aria-label')||e.placeholder||(e.tagName==='SELECT'?e.selectedOptions[0]?.text:e.innerText)||e.title||'').trim().replace(/\s+/g,' ').slice(0,100),value:e.value,href:e.href,target:e.target,selected:e.getAttribute('aria-pressed')||e.getAttribute('aria-selected')||e.getAttribute('aria-current')||undefined,rect:[x,y,w,h].map(n=>+n.toFixed(1)),full:x>=-0.01&&y>=-0.01&&x+w<=innerWidth+.01&&y+h<=innerHeight+.01,hit:hit===e||e.contains(hit),focus:e===document.activeElement}
 };
 return {url:location.href,title:document.title,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,locale:navigator.language,touch:navigator.maxTouchPoints,scroll:[scrollX,scrollY],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],focus:describe(document.activeElement),text:document.body.innerText.slice(0,20000),items:[...document.querySelectorAll('a,button,input,select,textarea,[role=button],[role=option],[role=tab],summary,h1,h2,h3,[tabindex]')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(describe)}
});
const save=(name,obj)=>fs.writeFileSync(path+'/'+name+'.json',JSON.stringify(obj,null,2)+'\n');
const brief=s=>console.log(s.url,s.viewport,s.focus.label,s.scroll,s.doc,s.text.slice(0,1500),s.items.slice(0,55).map(e=>[e.focus?'*':'',e.tag,e.label,e.selected,e.rect.join(','),e.href?.replace(/^https?:\/\/[^/]+/,'')].join(' ')).join('\n'));
module.exports={main,path,pause,shot,snap,save,brief};
