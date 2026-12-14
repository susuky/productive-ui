const {chromium}=require('playwright'), http=require('node:http'), fs=require('node:fs'), path=require('node:path');
module.exports=async function run(fn){
 const s=http.createServer((q,r)=>{
    const u=decodeURIComponent(new URL(q.url,'http://127.0.0.1').pathname);
    const host=u.startsWith('/native/')?'input/product/':'site/';
    const file=host+(u.replace(/^\/(native|paint)\//,'')||'index.html');
    if(!fs.existsSync(file)||!fs.statSync(file).isFile())return r.writeHead(404).end();
    r.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.wasm':'application/wasm'})[path.extname(file)]||'application/octet-stream');
    fs.createReadStream(file).pipe(r);
 });
 let b;
 try{
 await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+s.address().port;
 b=await chromium.launch({headless:true,args:['--disable-gpu']});
 async function open(w=1440,native=false){
  const mobile=w!==1440, height=({1440:900,320:480,390:640})[w];
  const context=await b.newContext({viewport:{width:w,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
  const page=await context.newPage();
  await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():(console.log('BLOCKED',route.request().url().slice(0,60)),route.abort()));
  page.on('pageerror',e=>console.log('PAGEERROR',String(e)));
  page.setDefaultTimeout(3500);
  const cd=await context.newCDPSession(page);
  const tap=async sel=>{const loc=typeof sel==='string'?page.locator(sel):sel;const rect=await loc.boundingBox();if(!rect||rect.x+rect.width/2>w||rect.y+rect.height/2>height||rect.y+rect.height/2<0)throw Error('offscreen '+sel+' '+JSON.stringify(rect));await page[mobile?'touchscreen':'mouse'][mobile?'tap':'click'](rect.x+rect.width/2,rect.y+rect.height/2)};
  const drag=async(x,y,X,Y,steps=10,cancel=false)=>{
    if(mobile){const touch=(type,n)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:n===null?[]:[{x:x+(X-x)*n/steps,y:y+(Y-y)*n/steps,id:1}]});
    await touch('touchStart',0);for(let j=1;j<=steps;j++)await touch('touchMove',j);await touch(cancel?'touchCancel':'touchEnd',null)}
    else {await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(X,Y,{steps});await page.mouse.up()}
  };
  const menu=s=>tap(page.locator('.main_menu .trn').getByText(s,{exact:true}).or(page.locator('.main_menu .trn').filter({hasText:new RegExp('^'+s+'$')})).first());
  const pick=async(file,button)=>{if(!button&&mobile){await menu('File');await menu('Open')}
  const [chooser]=await Promise.all([page.waitForEvent('filechooser'),button?tap(button):mobile?menu('Open File'):page.keyboard.press('o')]);await chooser.setFiles(file);await page.waitForTimeout(200)};
  const shot=name=>page.screenshot({path:'output/'+name+'-'+w+'.png'});
  const info=()=>page.evaluate(()=>({size:[innerWidth,innerHeight],art:[AppConfig.WIDTH,AppConfig.HEIGHT],selected:AppConfig.layer.id,tool:AppConfig.TOOL.name,layers:AppConfig.layers.map(l=>[l.id,l.name,l.visible,l.data?.length]),history:[State.action_history_index,...State.action_history.map(a=>a.action_id)],focus:document.activeElement.id}));
  await page.goto(base+(native?'/native/':'/paint/'));await page.waitForFunction(()=>window.AppConfig?.layer);await page.waitForTimeout(120);
  return {page,context,cd,tap,menu,drag,pick,info,shot,mobile,w}
 }
 await fn(open)
 }finally{if(b) await b.close();s.close()}
}
