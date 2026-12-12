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
 const trip=role('region','Your trip'),firstChange=btn(/Change first|arrives.*Change/).first(),ticket=async l=>log(l,(await trip.innerText()).replaceAll('\n',' ')),status=async l=>log(l,(await snap()).split('\n').filter(v=>/button "S\d|status:|paragraph:|No connection|Unavailable trains|Change|Save trip|Download trip|[Ee]arlier|^ +[-] alert/.test(v)).join(' ')),pressOn=async(l,label)=>{log('Tab count',label,await tabTo(l));await shot('key-'+label);await key('Enter');await pause()};
if(phone){await go(/^M43 /)}else{await pressOn(btn(/^M43 /),'first')}
await status('M43 options');await shot('options');if(side==='B'){await go(bytext(/Unavailable trains/));log('Unavailable list', (await txt()).split('Unavailable trains').pop());await go(bytext(/Unavailable trains/))}
if(phone){await go(/^S08 /)}else{await pressOn(btn(/^S08 /),'onward')}
await ticket('M43 S08');if(phone){await go('Save trip')}else{await pressOn(btn('Save trip'),'save')}
await reload();await ticket('Reload');await shot('reload');await sizecheck();let d=await take(/Download trip/,'trip');log('Trip file',JSON.stringify(d));
await go(/Change onward/);await go(/^S10 /);await ticket('Onward switched');await go(/Change onward/);await go(/^S08 /);await ticket('Back to S08');await go(firstChange);await go(/^M45 /);await status('After M45');log('Stale trip downloadable',await btn(/Download trip/).isEnabled({timeout:400}).catch(()=>false));await shot('m45');
await go(/^S10 /);await ticket('M45 S10');await go(firstChange);await go(/^M47 /);await status('After M47');log('Blocked message',(await txt()).slice(-510));await shot("no-connection");log('No connection downloadable',await btn(/Download trip/).isEnabled({timeout:400}).catch(()=>false));
await go(side==='A'?btn(/earlier/):firstChange);await go(/^M43 /);await go(/^S08 /);await ticket('Recovered');
if(side==='A')await go('Full timetable');
for (let n of ['M41','M43','S08'])await go('Favorite '+n);
let route=role('combobox','Route');await tabTo(route);await key('End');await key('Enter');await pause();await go(role('checkbox','Favorites only'));await pause();log('Onward favorites',(await txt()).replaceAll('\n',' '));await shot('filtered');
let all=await take('Download timetable','timetable');log('Full export',Object.keys(all),all.services?.length,all.favorites,all.services?.map(s=>s.id));
await reload();log('After favorites reload', (await snap()).split('\n').filter(t=>/Favorite .*pressed|Trip saved|Favorite M41|Favorites only/.test(t)));await sizecheck();
 }catch(e){log('ERROR',String(e).slice(0,1300));log((await snap()).slice(-3000))}
 finally{await ctx.close()}
}
;(async()=>{let browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true});console.log(packet,'Chrome',browser.version())
try{for(const side of ["A","B"]){const server=await startSide(side);try{for(const phone of [false,true]){await visit(browser,side,phone,server)}}finally{server.close();server.closeAllConnections()}}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
