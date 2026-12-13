const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve('../../..'), config=require('../../../review.json'), order=require('../../../comparison.json').groups[0].entries, aliases=order.map(a=>a.alias), sizes=config.viewports;
const dot=fs.readFileSync('../../../original/exhibit.dot','utf8'), {review_design:design,review_access:access}=config.noteInputs;
const dump=(p,obj)=>fs.writeFileSync(p,JSON.stringify(obj,null,2)+'\n');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const snap=async p=>p.locator('body').ariaSnapshot();
const visible=async p=>p.locator('body').innerText();
async function boot(run){
 const srv=http.createServer((req,res)=>{
  const f=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).slice(1);
  if((!aliases.includes(f.split('/')[0])&&!f.startsWith('original/product/'))||f.includes('..')){res.writeHead(404).end();return;}
  const file=path.join(root,f.endsWith('/')?f+'index.html':f);
  fs.readFile(file,(e,b)=>{if(e)return res.writeHead(404).end();res.writeHead(200,{'Content-Type':({'.css':'text/css','.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream'}).end(b)});
 });
 await new Promise(done=>srv.listen(0,'127.0.0.1',done));
 const base='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu','--disable-dev-shm-usage']});
 async function open(alias,size,ctx=null,href=null){
   const [width,height]=size,mobile=width<700, id=alias+'-'+size.join('x'),url=base+alias+'/index.html';
   if(!ctx){
    ctx=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,acceptDownloads:true,locale:'en-US'});
    await ctx.route('**/*',r=>/^(http:\/\/127\.0\.0\.1:|data:|blob:|file:)/.test(r.request().url())?r.continue():r.abort());
   }
   const p=await ctx.newPage();p.setDefaultTimeout(2200);
   p.on('dialog',async d=>{console.log('DIALOG',id,d.type(),d.message().slice(0,120));await d.accept()});
   await p.goto(href||url,{waitUntil:'load'}); await p.evaluate(()=>document.fonts.ready); await wait(550);
   const role=(r,name)=>p.getByRole(r,name===undefined?{}:{name,exact:typeof name==='string'});
   const act=async l=>{if(mobile)return l.tap();await l.focus();await p.keyboard.press('Enter')};
   const photo=async(f,aria=true)=>{await p.evaluate(()=>document.fonts.ready);await wait(180);await p.screenshot({path:f+'.png'});if(aria){fs.writeFileSync(f+'.txt',await snap(p)+'\n\n'+await visible(p))}};
   return {alias,size,ctx,p,id,url,role,act,photo,mobile}
 }
 try{await run(open,browser)}finally{await browser.close();srv.closeAllConnections();srv.close()}
}
module.exports={fs,path,config,order,aliases,sizes,dot,design,access,dump,wait,snap,visible,boot};
