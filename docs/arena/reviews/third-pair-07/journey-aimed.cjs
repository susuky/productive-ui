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
 const dialog=page.getByRole('dialog'),choice=n=>dialog.getByRole('button',{name:n}),state=async message=>log(message,(await snap()).split('\n').filter(t=>t.includes('button')&&/Kim Moss|Inez Park|Ari Lee|Ravi Shah|H4|W4/.test(t)||t.includes('seated')).map(l=>l.trim()).join(' '));
await state('Initial');const kim=btn(/Kim Moss/);
if(!phone){log('Tabs to Kim',await tabTo(kim));await shot('retake-focus-guest');await key('Enter');await pause()}else await go(kim);
log('Kim choices',await snap(dialog));log('Tabs to only open aisle',await tabTo(choice(/G1/)));await shot('retake-focus-aisle');if(!phone){await key('Enter');await pause()}else await go(choice(/G1/));await state('Seated Kim at G1');log('Focus after seating',await focus());
await go(/H4/);log('H4 guest menu',await snap(dialog));await go(choice(/Ari Lee.*Choir/));await state('Seated Choir Ari at H4');
await go(/^Move or swap at Window W3/);if(side==='B')await go(choice(/Swap places/));log('Swap options',await snap(dialog));await shot('retake-swap');log('Reverse restriction',await choice(/W1/).isDisabled(),await choice(/G1/).isDisabled());await go(choice(/H2/));await state('Swapped W3 and H2');
await go(/^Move or swap at Window W3/);await go(choice(/W4/));await state('Moved W3 to W4');
await go(/^Move or swap at Window W4/);await go(choice(/Move to waiting/));await state('Sent Ravi to waiting');await reload();await state('After reload');log('Undo enabled',await btn(/Undo/).isEnabled());await go(/Undo/);await state('After undo');await shot('retake-undo');await sizecheck();
let plan=await take(/Download/,'plan');log('Downloaded plan data',JSON.stringify(plan))
const fresh=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone});try{
const p2=await fresh.newPage();p2.setDefaultTimeout(2800);await p2.goto(origin+'/index.html');let open=p2.getByRole('button',{name:/Open/});const [files]=await Promise.all([p2.waitForEvent('filechooser'),phone?open.tap():open.click()]);await files.setFiles(tag+'-plan.json');await p2.waitForTimeout(370);log('Fresh browser after opening file',await p2.locator('body').innerText());
let who=p2.getByRole('button',{name:/Sam O/});await(phone?who.tap():who.click());let to=p2.getByRole('dialog').getByRole('button',{name:/W3/});await(phone?to.tap():to.click());await p2.waitForTimeout(300);await p2.reload();log('Transferred Sam to W3 after reopen',await p2.locator('body').innerText());await p2.screenshot({path:'observed-'+tag+'-handoff.png'})
} finally{await fresh.close()}
 }catch(e){log('ERROR',String(e).slice(0,1300));log((await snap()).slice(-3000))}
 finally{await ctx.close()}
}
;(async()=>{let browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true});console.log(packet,'Chrome',browser.version())
try{for(const side of ["A"]){const server=await startSide(side);try{for(const phone of [false,true]){await visit(browser,side,phone,server)}}finally{server.close();server.closeAllConnections()}}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
