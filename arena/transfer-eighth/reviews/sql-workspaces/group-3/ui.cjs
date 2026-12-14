const {chromium}=require('playwright'), fs=require('fs'),path=require('path')
const origin=process.env.TEST_ORIGIN||'http://127.0.0.1:38845', sleep=ms=>new Promise(r=>setTimeout(r,ms))
const sizes=[[1440,900],[390,640],[320,480]]
async function context(b,w,h) {
 const c=await b.newContext({viewport:{width:w,height:h},locale:'en-US',deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500,serviceWorkers:'block',acceptDownloads:true})
 await c.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
 c.setDefaultTimeout(3200)
 return c
}
async function dump(p){ console.log(await p.locator('body').ariaSnapshot());console.log(await p.locator('button:visible,input:visible,textarea:visible,select:visible,a:visible,[contenteditable=true]:visible').evaluateAll(es=>es.map(e=>[e.localName,e.id,e.className,e.title,e.getAttribute("aria-label"),e.placeholder,e.innerText?.slice(0,60),e.value?.slice(0,50)].filter(Boolean).join(' | ')).join('\n'))) }
async function viewport(p){return p.evaluate(()=>({actualViewport:[innerWidth,innerHeight],visualViewportScale:visualViewport.scale}))}
const aName='Attendance — 木刻',bName='Unpaid seats',aSQL='SELECT person_id, name, paid_twd FROM confirmed_roster WHERE workshop_id = 11 ORDER BY person_id;',bSQL='SELECT booking_id, person_id, status FROM bookings WHERE paid_twd = 0 ORDER BY booking_id;'
async function inspect(alias,w,h,fn){
 let b=await chromium.launch(),c=await context(b,w,h),p=await c.newPage()
 let loc=s=>p.locator(s),btn=n=>p.getByRole('button',{name:n,exact:typeof n==='string'}),click=async x=>{let l=typeof x==='string'?loc(x):x;await (w<500?l.tap():l.click());await sleep(150)},key=k=>p.keyboard.press(k),type=t=>p.keyboard.insertText(t),replace=async(l,t)=>{await click(l);await key('Control+a');await type(t)}
 p.on('dialog',async d=>{console.log('dialog',d.message());await d.accept(aName)})
 try{await p.goto(origin+'/'+alias+'/#fixtures/workshop.sqlite');await sleep(1100);console.log(alias,await viewport(p));await fn({p,loc,btn,click,key,type,replace,show:()=>dump(p),wait:sleep})}catch(e){console.log(e.message);await dump(p)}
 finally{await b.close()}
}
module.exports={chromium,fs,path,origin,sleep,sizes,context,dump,viewport,aName,bName,aSQL,bSQL,inspect}

