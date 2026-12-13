const fs=require('fs'), path=require('path'),http=require('http'),{chromium}=require('playwright');
process.chdir(__dirname);
const input=JSON.parse(fs.readFileSync('../../review.json'));
const entries=JSON.parse(fs.readFileSync('../../comparison.json')).groups.find(g=>g.group===1).entries;
const names=entries.map(e=>e.alias),ports=input.viewports;
const mkdir=p=>fs.mkdirSync(p,{recursive:true}), write=(p,v)=>{mkdir(path.dirname(p));fs.writeFileSync(p,typeof v==='string'?v:JSON.stringify(v,null,2)+'\n')};
const make=async fn=>{
 const server=http.createServer((req,res)=>{
 const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1);
 if(!names.includes(p.split('/')[0])||p.includes('..')){res.writeHead(404);res.end();return;}
 fs.readFile(path.resolve('../..',p),(err,data)=>{if(err){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'})[path.extname(p)]||'application/octet-stream'); res.end(data)})
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let b;
 try{
 b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 const open=async(name,[w,h])=>{
 const url='http://127.0.0.1:'+server.address().port+'/'+entries.find(e=>e.alias===name).entry;
 const touch=w<1000,ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:touch,isMobile:touch,acceptDownloads:true,locale:'en-US'});
 ctx.setDefaultTimeout(3800);
 const load=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>console.log(name,e.message));await p.goto(url);await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);return p};
 return {name,w,h,touch,url,ctx,load,p:await load(),id:name+'-'+w+'x'+h};
 };
 await fn(open,b)
 }finally{if(b)await b.close();server.closeAllConnections();server.close()}
};
async function shot(p,file){await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(230); mkdir(path.dirname(file));await p.screenshot({path:file+'.png',animations:'disabled'});write(file+'.aria',await p.locator('body').ariaSnapshot());write(file+'.txt',await p.locator('body').innerText())}
module.exports={names,ports,shot,make,write,mkdir,fs,path};
