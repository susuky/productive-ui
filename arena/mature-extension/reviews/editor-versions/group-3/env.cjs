const fs=require("fs"),path=require("path"),{chromium}=require("playwright")
const base=path.resolve(__dirname,"../.."), read=f=>fs.readFileSync(path.resolve(base,f),"utf8")
const data=JSON.parse(read("review-data.json")), fixture=JSON.parse(read("review-fixture.json"))
const sizes=JSON.parse(read("review.json")).viewports, names=['X07','X09','X05','X02']
const announcement=path.join(base,'original/announcement.md'), intake=path.join(base,'review-fixture.json')
const write=(file,val)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,typeof val==='string'?val:JSON.stringify(val,null,2)+'\n')}
async function run(test){
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
 async function fresh(name,[w,h],prefix,link=''){
  const phone=w<1000, ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:phone,isMobile:phone,deviceScaleFactor:1,acceptDownloads:true,locale:'en-US'})
  const page=await ctx.newPage(), log=[],dialogs=[],errors=[],external=[]
  const origin='http://review.local', folder=path.resolve(base,name)
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin){external.push(url.href.split('?')[0]);return route.abort()}
    const f=path.resolve(folder,'.'+decodeURIComponent(url.pathname))
    if(!f.startsWith(folder+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return route.fulfill({status:404,body:""})
    return route.fulfill({path:f})
  })
  page.setDefaultTimeout(2300)
  const op={name,w,h,ctx,page,prefix,log,dialogs,errors,external,phone,accept:true}
  page.on("dialog",async d=>{dialogs.push([d.type(),d.message(),op.accept]); if(op.accept)await d.accept();else await d.dismiss()})
  page.on("pageerror",e=>errors.push(e.message))
  const wait=async(ms=180)=>{await page.evaluate(()=>document.fonts.ready.then(()=>1));await page.waitForTimeout(ms)}
  const point=async(x,y,action)=>{let hit=await page.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return [e?.tagName,e?.title,e?.innerText?.slice(0,60),e?.getAttribute("aria-label")]},[x,y]);log.push({action,x,y,hit});if(phone)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);await wait()}
  const shot=async f=>{await wait(170);const file=prefix+'/'+f+'.png';await page.screenshot({path:file});return file}
  const aria=()=>page.locator("body").ariaSnapshot()
  const visible=()=>page.evaluate(()=>Array.from(document.querySelectorAll('button,input,a,label,summary,[role],select,[title],[aria-label]')).map(e=>{let r=e.getBoundingClientRect(),x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2);if(r.width<=1||r.height<=1||!e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))return null;const actual=document.elementFromPoint(x,y);return [e.tagName,e.getAttribute('role')||'',e.title||e.getAttribute("aria-label")||e.placeholder||'',(e.innerText||'').trim().slice(0,90),x,y,e.contains(actual)?'ok':actual?'covered':'offscreen']}).filter(Boolean))
  const close=async()=>{write(prefix+'/session.json',{name,w,h,log,dialogs,errors,external});await ctx.close()}
  Object.assign(op,{wait,point,shot,aria,visible,close})
  await page.goto(link||origin+'/index.html',{waitUntil:'load'});await wait(300);return op
 }
 try{await test(fresh,browser.version())}finally{await browser.close()}
}
module.exports={run,write,sizes,base,names,announcement,intake,read,fixture,data,path,fs}
