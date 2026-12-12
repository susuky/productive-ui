const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const packet=path.basename(process.cwd()),isPalette=packet.endsWith('09');
const startSide=async side=>{
 const base=path.resolve(side,isPalette?'upstream':'');
 const server=http.createServer((req,res)=>{
  let file=path.resolve(base,'.'+new URL(req.url,'http://127.0.0.1').pathname);
  if(file===base) file+='/index.html';
  if(!file.startsWith(base+'/')){res.writeHead(404);return res.end()}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon'})[path.extname(file)]||'application/octet-stream')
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
 const pair=n=>role(side==='A'?'button':'link',n),palette=pair('Palette'),field=n=>role('textbox',n),bg=field('Background'),fg=field('Text color'),hex=field('Hex color'),dlg=page.getByRole('dialog'),summary=async label=>log(label,(await snap()).split('\n').filter(t=>/cell "(Muted on|.* on Notice)|status: .*pass|Edit Muted.*text color|Edit Notice.*surface color|Edit Muted color|Edit Notice color/.test(t)&&!/row |columnheader/.test(t)).join(' ')),calc=async label=>log(label,await bg.inputValue(),await fg.inputValue(),decodeURIComponent(page.url()).slice(origin.length),(await snap()).split('\n').filter(t=>/status/.test(t)).join(" ")),download=async n=>{let d=await take("Download JSON",n);log(n,d.project,JSON.stringify(d.text),JSON.stringify(d.surfaces),d.results.length,JSON.stringify(d.results.filter(r=>r.textId==='muted')))},select=async (locator,tag)=>{if(phone){await go(locator)}else{log('Tabs to '+tag,await tabTo(locator));await shot("focus-"+tag);await key("Enter");await pause()}};
await summary('Initial');await select(pair(/^Muted on Page/),'pair');await calc('Pair');await enter(fg,'#767676');await pause();await calc('Trial');await shot('trial');await sizecheck();await go('Swap colors');await calc('Swapped');await go('Swap colors');await calc('Reversed');await download('trial');
await enter(fg,'rgba(20,40,60,0.7)');await key('Home');for(let i=0;i<6;i++)await key('ArrowRight');await key('ArrowUp');await pause();await calc('Alpha arrow');await shot('alpha');let url=page.url();
const fresh=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone});try{const q=await fresh.newPage();q.setDefaultTimeout(1800);await q.goto(url);await q.waitForTimeout(350);log("Fresh link", (await q.locator("body").ariaSnapshot()).split('\n').filter(t=>/textbox|Precise contrast/.test(t)))}finally{await fresh.close()}
await go(palette);await summary('After scratch');await select(btn(/^Edit Muted/),'edit');log('Editor',await snap(dlg));await enter(hex,'#77');await key('Enter');await pause();log('Incomplete',await snap(dlg));await shot("error");await enter(hex,'#XX5555');await key("Enter");await pause();log('Invalid',await snap(dlg));await go('Cancel');await summary('After cancel');
await go(/^Edit Muted/);await enter(hex,'#77767C');await pause();log('Near boundary draft',await snap(dlg));await go('Save color');await summary('Boundary');await download('boundary');await reload();await summary('Reload boundary');
await go(/^Edit Muted/);await enter(hex,'#525252');await pause();log('Corrected draft',await snap(dlg));await shot('corrected-draft');await key('Enter');await pause();await summary("Corrected row");await go(/^Edit Notice/);await enter(hex,'#222222');await go('Save color');await summary('Corrected column');await reload();await summary('Reload both');await shot('restored');await sizecheck();
await go(pair(/^Link on Notice/));await calc('Reopen Link on Notice');await enter(fg,'#FFFFFF');await pause();await calc('Another trial');await download('results');
 }catch(e){log('ERROR',String(e).slice(0,1300));log((await snap()).slice(-3000))}
 finally{await ctx.close()}
}
;(async()=>{let browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true});console.log(packet,'Chrome',browser.version())
try{for(const side of ["A","B"]){const server=await startSide(side);try{for(const phone of [false,true]){await visit(browser,side,phone,server)}}finally{server.close();server.closeAllConnections()}}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
