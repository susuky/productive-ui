const {session,sleep,save,actions,cp,path,D,fs}=require('./helpers.cjs');
const {chromium}=require('playwright');
session(async({sport})=>{
 const url='http://palette.test:'+sport+'/index.html';
 let all=[];
 async function run(n,remember){
 let out=D+'/restart-'+n+'-'+Number(remember);fs.mkdirSync(out,{recursive:true});let profile=fs.mkdtempSync(out+'/temporary-profile-');
 let opts={headless:true,viewport:{width:320,height:480},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'en-US',args:['--no-proxy-server','--host-resolver-rules=MAP palette.test 127.0.0.1','--disable-dev-shm-usage']};
 const open=async()=>{let c=await chromium.launchPersistentContext(profile,opts),p=c.pages()[0];await p.goto(url,{waitUntil:'domcontentloaded',timeout:20000});await sleep(1450);return {p,c}};
 let {p,c}=await open(),o={choice:n,remember};
 try{await p.touchscreen.tap(177,263);await sleep(200);await p.keyboard.press('Home');for(let j=0;j<n;j++)await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await sleep(300);
 if(!remember)await p.touchscreen.tap(186,314);await p.screenshot({path:out+'/preference.png'});o.mode=await p.locator('select#se-storage-pref').inputValue();o.checked=await p.locator('#se-remember').isChecked();
 await p.touchscreen.tap(124,374);await sleep(420);o.choiceCookieType=(await c.cookies(url)).filter(e=>e.name==='svgeditstore').map(e=>e.expires===-1?'session':'persistent');
 await c.close();({p,c}=await open());o.dialogAfterFullRestart=await p.locator('select#se-storage-pref').isVisible();await p.screenshot({path:out+'/restart.png'});save(out+'/restart.json',o);all.push(o);console.log(JSON.stringify(o))
 }finally{await c.close().catch(()=>{});fs.rmSync(profile,{recursive:true})}
 }
 for(let n of [0,1,2])await Promise.all([false,true].map(v=>run(n,v)));save(D+'/restarts.json',all)
})
