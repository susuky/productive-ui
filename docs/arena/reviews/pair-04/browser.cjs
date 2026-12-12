const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'review.json'),'utf8'));
async function run(journey,sizes=process.argv.slice(2).length?process.argv.slice(2):['desktop','short','mobile']){
 const browser=await chromium.launch({headless:true});
 console.log('Chromium',browser.version());
 try{
 for(const side of ['A','B']){
  const root=path.resolve(__dirname,side);
  const server=http.createServer((req,res)=>{
   const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
   const mime={'.js':'application/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.html':'text/html','.wav':'audio/wav','.svg':'image/svg+xml','.json':'application/json','.wasm':'application/wasm','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf'};
   if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
   res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
   fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const prefix='http://127.0.0.1:'+server.address().port+'/';
  try{for (const size of sizes){
    const [width,height]=manifest.viewports[size];
    const ctx=await browser.newContext({viewport:{width,height},hasTouch:size!=='desktop',isMobile:size!=='desktop',acceptDownloads:true,serviceWorkers:'block'});
    await ctx.route('**/*',r=>r.request().url().startsWith(prefix)?r.continue():r.abort());
    const p=await ctx.newPage();
    p.setDefaultTimeout(2200);
    const key=k=>p.keyboard.press(k);
    const focus=()=>p.evaluate(()=>{const e=document.activeElement;return [e.tagName,e.getAttribute('aria-label')||e.getAttribute('placeholder')||e.textContent.trim().slice(0,35),e.value,Math.round(e.getBoundingClientRect().y)].join(' ')});
    const tab=async(n=1)=>{const seq=[];while(n--){await key('Tab');seq.push(await focus())}console.log('TAB',seq.join(' | '))};
    const body=()=>p.locator('body').innerText().then(t=>t.replace(/\s+/g,' '));
    const read=async()=>console.log(await p.locator('body').ariaSnapshot());
    const snap=async name=>{await p.waitForTimeout(180);await p.screenshot({path:path.join(__dirname,side+'-'+size+'-test-'+name+'.png')})};
    const button=name=>p.getByRole('button',{name});
    const act=async l=>size==='desktop'?l.click():l.tap();
    const download=async(l,filename)=>{const [d]=await Promise.all([p.waitForEvent('download'),act(l)]);const target=path.join(__dirname,side+'-'+size+'-test-'+filename);await d.saveAs(target);return fs.readFileSync(target,'utf8')};
    console.log('\n',side,size);
    try{
     await p.goto(prefix+manifest.sides[side].entry.slice(2));
     await journey({side,size,p,ctx,key,tab,focus,body,read,snap,button,act,download,root,width,height});
    }catch(e){console.log('FLOW STOP',e.message.slice(0,700));console.log(await body());await snap('stop')}
    finally{await ctx.close()}
  }}finally{server.closeAllConnections();await new Promise(r=>server.close(r))}
 }
 }finally{await browser.close()}
}
module.exports=run;

