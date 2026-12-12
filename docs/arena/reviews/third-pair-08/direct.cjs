const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const packet=path.basename(process.cwd()),isPalette=packet.endsWith('09');
const startSide=async side=>{
 const base=path.resolve(side,isPalette?'upstream':'');
 const server=http.createServer((req,res)=>{
  let file=path.resolve(base,'.'+new URL(req.url,'http://127.0.0.1').pathname);
  if(file===base) file+='/index.html';
  if(!file.startsWith(base+'/')){res.writeHead(404);return res.end()}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon'})[path.extname(file)]||'application/octet-stream')
  res.end(data)})})
 await new Promise(r=>server.listen(0,'127.0.0.1',r));return server
}
async function visit(browser,side,phone,server,mode){
 const size=phone?'short':'desktop',width=phone?320:1440,height=phone?480:900,tag=side+'-'+size,origin='http://127.0.0.1:'+server.address().port;
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,acceptDownloads:true});
 const page=await ctx.newPage();page.setDefaultTimeout(2800)
 const log=(...a)=>console.log(tag,...a),txt=()=>page.locator('body').innerText(),snap=(l=page.locator('body'))=>l.ariaSnapshot(),role=(r,name)=>page.getByRole(r,{name,exact:typeof name==='string'}),btn=n=>role('button',n),bytext=t=>page.getByText(t,{exact:typeof t==='string'}),shot=async label=>{await page.screenshot({path:'observed-'+tag+'-'+label+'.png'})},key=k=>page.keyboard.press(k),pause=async()=>page.waitForTimeout(180),go=async control=>{let l=typeof control==='string'||control instanceof RegExp?btn(control):control;await (phone?l.tap():l.click());await pause()},focus=async()=>page.locator(':focus').ariaSnapshot({timeout:600}).catch(()=>'-'),tabTo=async(l,n=50)=>{for(let i=0;i<=n;i++){if(await l.and(page.locator(':focus')).count())return i;await key('Tab')}throw Error('No tab target '+l)},take=async(control,name)=>{const [download]=await Promise.all([page.waitForEvent('download'),go(control)]);log('Downloaded',download.suggestedFilename());let saved=tag+'-'+name+'.json';await download.saveAs(saved);return JSON.parse(fs.readFileSync(saved,'utf8'))},sizecheck=async()=>log('viewport and scroll area',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight])),enter=async(l,s)=>{await go(l);await key('Control+a');await page.keyboard.type(s,{delay:10})},reload=async()=>{await page.reload();await pause()};
 page.on('pageerror',e=>log('Visible interaction error',e.message))
 try{
 await page.goto(origin+'/index.html');await pause();log('START',new Date().toISOString());await sizecheck()
 log('Tabs to M43',await tabTo(btn(/^M43 /)));await key('Enter');await pause();log('focus after M43',await focus());log('Tabs from M43 to S08',await tabTo(btn(/^S08 /)));await key('Enter');await pause();log('Tabs to save',await tabTo(btn('Save trip')));await key('Enter');await pause();await go(/Change onward/);await go(/^S12 /);await shot('alternate');log('After alternative',(await snap()).split('\n').filter(e=>/Save trip|Restore|Trip saved|S12.*pressed/.test(e)));if(await btn(/Restore/).count()){await go(/Restore/);log('Restored',(await role('region','Your trip').innerText()).replaceAll('\n',' '))};await reload();log('After reload',(await role('region','Your trip').innerText()).replaceAll('\n',' '));if(side==='A')await go('Full timetable');await go('Favorite M43');await go('Favorite M41');await reload();if(side==='A'&&await btn('Full timetable').count())await go('Full timetable');log('Favorite reload',(await snap()).split('\n').filter(e=>/Favorite M4[13]/.test(e)))
 }catch(e){log('ERROR',String(e).slice(0,1300));log((await snap()).slice(-3000))}
 finally{await ctx.close()}
}
;(async()=>{let browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true});console.log(packet,'Chrome',browser.version())
try{for(const side of ["A","B"]){const server=await startSide(side);try{for(const phone of [false,true]){await visit(browser,side,phone,server)}}finally{server.close();server.closeAllConnections()}}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
