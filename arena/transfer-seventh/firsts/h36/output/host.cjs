const {chromium}=require('playwright'),http=require('node:http'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert').strict;
async function run(script){
 const host=http.createServer((req,res)=>{
  const u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve('.'+u+(u.endsWith('/')?'index.html':''));
  if(!['site','input/product'].some(a=>file.startsWith(path.resolve(a)+'/'))||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',({html:'text/html',js:'application/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',json:'application/json'})[path.extname(file).slice(1)]||'application/octet-stream');
  fs.createReadStream(file).pipe(res)
 });await new Promise(ok=>host.listen(0,'127.0.0.1',ok));let browser;
 try{
  const origin='http://127.0.0.1:'+host.address().port;
  browser=await chromium.launch({args:['--disable-gpu']});
  const make=async(w,dest='site')=>{
   const h=w===1440?900:w===390?640:480,m=w<500;
   const context=await browser.newContext({viewport:{width:w,height:h},locale:'en-US',isMobile:m,hasTouch:m,deviceScaleFactor:1,acceptDownloads:true});
   await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
   const p=await context.newPage(),errors=[];p.on('pageerror',err=>{console.log('pageerror',err.message);errors.push(err.message)});
   p.setDefaultTimeout(2300);
   await p.goto(origin+'/'+dest+'/');await p.waitForFunction(()=>window.AppConfig&&AppConfig.layer);await p.waitForTimeout(220);
   const viewport=await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,devicePixelRatio,navigator.maxTouchPoints]);
   console.log(dest,w,viewport); const tap=async loc=>{if(typeof loc==='string')loc=p.locator(loc);m?await loc.tap():await loc.click()};
   const shot=async name=>p.screenshot({path:'output/'+name+w+'.png',animations:'disabled'});
   const choose=async (action,file)=>{const [dialog]=await Promise.all([p.waitForEvent('filechooser'),action()]);await dialog.setFiles(file);await p.waitForTimeout(420)};
   const record=async()=>p.evaluate(()=>({canvas:[AppConfig.WIDTH,AppConfig.HEIGHT],tool:AppConfig.TOOL.name,active:AppConfig.layer.id,layers:AppConfig.layers.map(l=>[l.id,l.type,l.visible]),zoom:AppConfig.ZOOM,history:[State.action_history_index,State.action_history.length],rect:document.querySelector('#canvas_minipaint').getBoundingClientRect().toJSON()}));
   const drag=async(x,y,x2,y2)=>{
    if(m){
     const cdp=await context.newCDPSession(p);
     for(let i=0;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:x+(x2-x)*i/12,y:y+(y2-y)*i/12}]});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
    }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x2,y2,{steps:12});await p.mouse.up()}
    await p.waitForTimeout(180)
   };
   return {context,p,tap,shot,choose,record,drag,viewport,errors}
  };
  await script(make)
 }finally{await browser?.close();host.closeAllConnections();host.close()}
}
module.exports={run,fs,assert};
