const { chromium } = require('playwright');
const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.resolve(__dirname,'../..'), OUT=__dirname;
const data=name=>JSON.parse(fs.readFileSync(path.join(ROOT,name+'.json'),'utf8'));
const {groups,viewports}=data('comparison'), products=groups.find(g=>g.group===3).entries;
const inputs=['standards','unknowns'].map(name=>path.join(ROOT,'original/samples',name+'.csv'));
const ensure=p=>fs.mkdirSync(p,{recursive:true});
const write=(p,d)=>{ensure(path.dirname(p));fs.writeFileSync(p,typeof d==='string'?d:JSON.stringify(d,null,2)+'\n')};
const settle=async(p,ms=220)=>{await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(ms)};
const play=async go=>{
 const server=http.createServer((req,res)=>{
 let key=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1),f=path.resolve(ROOT,key);
 if(!products.some(x=>f.startsWith(path.join(ROOT,x.alias)+'/')) || !fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',({'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream');
 fs.createReadStream(f).pipe(res);
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const base='http://127.0.0.1:'+server.address().port+'/';
 let b;
 try {b=await chromium.launch({headless:true,args:['--disable-gpu']});
 const open=async(alias,[width,height],dir)=>{
 const mobile=width!==1440,ctx=await b.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile,acceptDownloads:true});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const p=await ctx.newPage();p.setDefaultTimeout(2700);
 ensure(dir);
 const events=[],log=(what,details={})=>{events.push({what,...details});write(path.join(dir,'events.json'),events)};
 p.on('dialog',async d=>{log('dialog',{text:d.message()});await d.accept()});
 p.on('pageerror',e=>log('pageerror',{error:e.message}));
 const snap=async (name,ms=260)=>{
 await settle(p,ms);
 await p.screenshot({path:path.join(dir,name+'.png')});
 write(path.join(dir,name+'.aria'),await p.locator('body').ariaSnapshot());
 write(path.join(dir,name+'.txt'),await p.locator('body').innerText());
 log(name,await p.evaluate(()=>({x:scrollX,y:scrollY,width:innerWidth,pageWidth:document.documentElement.scrollWidth,focus:document.activeElement?.tagName})));
 };
 await p.goto(base+products.find(x=>x.alias===alias).entry);await settle(p);
 return {alias,mobile,p,ctx,dir,snap,log,events};
 };
 await go(open);
 }finally{if(b)await b.close();server.close();}
};
module.exports={ROOT,OUT,products,viewports,inputs,write,ensure,play,settle};

