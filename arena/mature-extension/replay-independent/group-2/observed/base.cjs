const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright');
process.chdir(__dirname);
const root=path.resolve('../../..'),aliases=['X12','X04','X10','X01'],json=f=>JSON.parse(fs.readFileSync(f,'utf8')),D=json('../../../review-data.json'),F=json('../../../review-fixture.json'),V=json('../../../review.json').viewports,now=()=>new Date().toISOString();
function write(file,data){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,typeof data==='string'?data:JSON.stringify(data,null,2)+'\n')}
const server=http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1));
 if(![...aliases,'original'].includes(name.split('/')[0])||name.includes('..'))return res.writeHead(404).end();
 const file=path.join(root,name);
 fs.readFile(file,(e,data)=>e?res.writeHead(404).end():res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.woff2':'font/woff2'})[path.extname(name)]||'application/octet-stream'}).end(data))
});
let b,origin;
async function main(run){
 await new Promise(r=>server.listen(0,'127.0.0.1',r)); origin='http://127.0.0.1:'+server.address().port;
 try {b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});await run()}finally{if(b)await b.close();server.close()}
}
async function fresh(a,dim,dir,link,override={}){
 const [width,height]=dim,phone=width<1000,ctx=await b.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:1,acceptDownloads:true,permissions:['clipboard-read','clipboard-write'],...override});
 const events=[],log=(type,details)=>{events.push({at:now(),type,details});write(dir+'/events.json',events)};
 await ctx.route('**/*',r=>{let url=r.request().url();if(url.startsWith(origin)||!url.startsWith('http'))return r.continue();log('offline',url);return r.abort()});
 const p=await ctx.newPage();p.setDefaultTimeout(1700);
 const s={a,dim,dir,p,ctx,phone,events,log,wait:ms=>p.waitForTimeout(ms||200),close:()=>ctx.close()};
 p.on('dialog',async d=>{log('dialog',[d.type(),d.message(),s.reject?'cancel':'accept']); if(s.reject)await d.dismiss();else await d.accept(s.answer)});
 p.on('pageerror',e=>log('page-error',e.message));
 s.shot=async(name,wait=150)=>{await p.evaluate(()=>document.fonts.ready);await s.wait(wait);let file=dir+'/'+name+'.png';await p.screenshot({path:file,timeout:4500});log('screen',file)};
 s.text=()=>p.locator('body').innerText();
 s.roles=()=>p.locator('body').ariaSnapshot();
 s.buttons=()=>p.locator('button:visible, [title]:visible, [role=button]:visible, a:visible, input:visible, select:visible, label:visible').evaluateAll(items=>items.map(t=>{const r=t.getBoundingClientRect();return [t.tagName,t.title||t.getAttribute('aria-label'),(t.innerText||t.getAttribute('placeholder')||'').slice(0,100),...[r.x,r.y,r.width,r.height].map(Math.round)]}));
 s.desc=()=>p.evaluate(()=>{let e=document.activeElement,r=e.getBoundingClientRect();return [e.tagName,e.getAttribute('aria-label')||e.title||e.placeholder||'',e.tagName==='BODY'?'':(e.innerText||e.value||'').slice(0,70),[r.x,r.y,r.width,r.height].map(Math.round)]});
 s.key=async key=>{await p.keyboard.press(key);log('key',key)};
 s.act=async(t,mode='auto')=>{
   if(typeof t==='string')t=p.getByText(t,{exact:true}).first();
   await t.waitFor({state:'visible'});const bb=await t.boundingBox(),label=await t.evaluate(n=>[n.title||n.getAttribute('aria-label'),n.innerText?.slice(0,100)]);
   log('target',[label,bb]);
   if(phone&&mode!=='key'){
    let x=bb.x+bb.width/2,y=bb.y+bb.height/2;
    if(x>=0&&y>=0&&x<width&&y<height){
     const hit=await t.evaluate((n,[x,y])=>{const h=document.elementFromPoint(x,y);return {onTarget:n.contains(h),hit:[h?.tagName,h?.title,h?.innerText?.slice(0,45)]}},[x,y]);
     log('tap',[x,y,hit]);await p.touchscreen.tap(x,y);
    }else{log('locator-assisted-scroll-tap',label);await t.tap()}
   }else if(mode==='mouse'||await t.evaluate(n=>n.tagName!=='BUTTON')){log('mouse',label);await t.click()}
   else if((await s.desc())[0]==='TEXTAREA'){
    if(s.a==='X10'&&label[0]==='Versions (Alt+V)'){await s.key('Alt+v')}
    else {log('toolbar-click-from-editor',label);await t.click()}
   }else {
    for(let i=0;i<30;i++){
     if(await t.evaluate(n=>n===document.activeElement||n.contains(document.activeElement))){log('tab-sequence',[i,await s.desc()]);await s.key('Enter');await s.wait();return}
     await p.keyboard.press('Tab');
     if(i===12||(await s.desc())[0]==='TEXTAREA')break
    }
    log('tab sequence left panel or target unavailable: desktop click',label);await t.click()
   }
   await s.wait()
 };
 s.choose=async(t,file)=>{
   let event=p.waitForEvent('filechooser',{timeout:3000}).catch(()=>null);await s.act(t);
   const chooser=await event;if(!chooser)throw Error('No file chooser');
   await chooser.setFiles(path.resolve(file));log('file-selected',file);await s.wait(350)
 };
 s.top=t=>p.getByTitle(t,{exact:true}).first();
 s.txt=t=>p.getByText(t,{exact:true}).first();
 s.btn=t=>p.getByRole('button',{name:t,exact:typeof t==='string'}).first();
 await p.goto(link||origin+'/'+a+'/index.html');await s.wait(350);log('start',[a,dim,phone,'Chromium '+b.version(),await p.title()]);return s
}
module.exports={main,fresh,aliases,D,F,V,write,json,now,path,fs};
