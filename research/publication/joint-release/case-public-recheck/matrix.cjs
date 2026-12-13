const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const fs=require('node:fs')
const url='https://susuky.github.io/productive-ui/cases/'
const revision='39c6a521218d512d9e928c7320981a9a5dbb2914'
const products=[
 ['銀鹽 Silver Room','silver-room','narrow',320,844,'silver-room/'],
 ['Training Atlas','atlas','phone',390,640,'atlas/'],
 ['Kanso','kanso','kanso512-overview-1440',1440,900,'kanso/'],
 ['Training Atlas','atlas','atlas522-journal-390',390,844,'training-atlas/']
]
const devices=[[320,false],[390,false],[320,true],[390,true],[1440,false]]
const dir=process.argv[2]||'matrix'
const pilot=process.argv.includes('--pilot')
fs.mkdirSync(dir,{recursive:true})
const save=(k,data)=>fs.writeFileSync(dir+'/'+k+'.json',JSON.stringify(data,null,2)+'\n')
const cli={headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']}
const nextFrame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
const slider=p=>p.getByRole('slider')
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const prod=p=>p.getByRole('combobox',{name:'Product'})
const view=p=>p.getByRole('combobox',{name:'Viewport and task'})
async function readImages(p){
 const figures=p.getByRole('figure')
 await figures.first().waitFor({state:'visible'})
 return await figures.evaluateAll(fs=>Promise.all(fs.map(async f=>{
  const img=f.querySelector('img');const a=f.querySelector('a')
  await img.decode()
  return {alt:img.alt.split(':')[0],caption:f.textContent.trim().replace(/\s+/g,' '),src:img.currentSrc,href:a.href,natural:[img.naturalWidth,img.naturalHeight],target:a.target}
 })))
}
async function bounds(p){
 return p.evaluate(async ()=>{
   const d=document.documentElement,body=document.body,sc=document.scrollingElement
   const x0=scrollX
   sc.scrollTo({left:99999,behavior:'instant'})
   await new Promise(resolve=>requestAnimationFrame(resolve))
   const max=scrollX
   sc.scrollTo({left:0,behavior:'instant'})
   return {width:innerWidth,viewport:visualViewport.width,client:d.clientWidth,root:d.scrollWidth,body:body.scrollWidth,x0,max}
 })
}
async function readRange(p,cdp){
 const r=slider(p)
 const sliderData=await r.evaluate(r=>{
   const fig=[...document.querySelectorAll('figure')].find(f=>f.getBoundingClientRect().width>0&&getComputedStyle(f).clipPath.includes('0px 0px 0px'))
   const clip=fig?getComputedStyle(fig).clipPath:''
   const v=Number(r.value)
   const b=r.getBoundingClientRect()
   const knobs=[...document.querySelectorAll('main span')].map(el=>[el,el.getBoundingClientRect()]).filter(([el,t])=>t.width>=32&&t.width<65&&Math.abs((t.top+t.bottom-b.top-b.bottom)/2)<3)
   const knob=knobs.map(([el,t])=>{const s=getComputedStyle(el);return {left:t.left,right:t.right,width:t.width,outline:s.outline,pad:s.outlineStyle==='none'?0:parseFloat(s.outlineOffset)+parseFloat(s.outlineWidth),shadow:s.boxShadow}})
   return {value:v,text:r.getAttribute('aria-valuetext'),clip,split:clip?Number(clip.match(/([\d.]+)%\)$/)?.[1]):null,focused:r===document.activeElement,focusVisible:r.matches(':focus-visible'),knob,box:[b.left,b.right,b.width,b.height]}
 })
 const {nodes}=await cdp.send('Accessibility.getFullAXTree')
 const ax=nodes.find(n=>n.role?.value==='slider')
 sliderData.ax={name:ax?.name?.value,value:ax?.value?.value,text:ax?.properties?.find(t=>t.name==='valuetext')?.value?.value}
 return sliderData
}
async function move(p,cdp,touch,destination){
 const r=slider(p)
 await r.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
 await nextFrame(p)
 const b=await r.boundingBox()
 const y=b.y+b.height/2
 const x0=b.x+b.width*.5
 const x1=b.x+b.width*destination
 if(touch){
   const point=x=>({x,y,id:0,radiusX:2,radiusY:2,force:.8})
   const dispatch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   await dispatch('touchStart',[point(x0)])
   for(let i=1;i<=6;i++)await dispatch('touchMove',[point(x0+(x1-x0)*i/6)])
   await dispatch('touchEnd',[])
 }else{
   await p.mouse.move(x0,y)
   await p.mouse.down()
   await p.mouse.move(x1,y,{steps:7})
   await p.mouse.up()
 }
 await nextFrame(p)
}
async function test(browser,w,mobile){
 const context=await browser.newContext({viewport:{width:w,height:w===1440?1000:844},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1})
 const p=await context.newPage()
 const cdp=await context.newCDPSession(p)
 const key=String(w)+(mobile?'-mobile':'-window')
 const events=[]
 const failures=[]
 const errors=[]
 const originals=[]
 const restored=[]
 const out={key,width:w,isMobile:mobile,browser:browser.version(),revision,events,failures,errors,originals,restored}
 const record=()=>save(key,out)
 const check=(flag,item,what)=>{if(!flag){failures.push([item,what]);console.log('FAIL',key,item,what)}}
 p.setDefaultTimeout(14000)
 p.on('pageerror',error=>errors.push(String(error)))
 try{
   out.status=(await p.goto(url,{waitUntil:'domcontentloaded',timeout:38000})).status()
   check(out.status===200,'index','HTTP')
   for(const [name,slug,chosen,width,height,folder] of products){
    const tag=slug+'-'+chosen
    const entry=(p)=>new URL(p.url()).searchParams
    const linkOK=async (p,m)=>entry(p).get('case')===slug&&entry(p).get('view')===chosen&&entry(p).get('mode')===m.toLowerCase()&&await view(p).inputValue()===chosen&&await prod(p).inputValue()===slug&&await button(p,m).getAttribute('aria-pressed')==='true'
    await prod(p).selectOption({label:name})
    await view(p).selectOption(chosen)
    const refs={}
    const mode=async m=>{await button(p,m).click();await nextFrame(p)}
    async function sample(step,m,expected,pg=p,session=cdp){
      await nextFrame(pg)
      const label=tag+'-'+step
      const data={label,mode:m,url:pg.url(),bounds:await bounds(pg)}
      events.push(data)
      const b=data.bounds
      check([b.width,b.client,b.root].every(x=>x===w)&&b.body<=w&&b.max===0&&b.x0===0&&Math.abs(b.viewport-w)<.01,label,'width')
      check(await linkOK(pg,m),label,'selection')
      if(m==='Compare'){
       const s=data.slider=await readRange(pg,session)
       check(s.value===s.split&&s.ax.value===s.value&&s.text===s.value+' percent before, '+(100-s.value)+' percent after'&&s.ax.text===String(s.value),label,'range')
       if(expected!=null)check(s.value===expected,label,'expected '+expected)
       if(['Home','End','ArrowRight'].includes(step))check(s.focused&&s.focusVisible,label,'keyboard focus')
       check(s.knob.length===1&&s.knob[0].left-s.knob[0].pad>=0&&s.knob[0].right+s.knob[0].pad<=w,label,'thumb')
      }else{check(await slider(pg).count()===0,label,'single mode')}
      if((mobile&&w===320&&slug==='silver-room'||mobile&&w===390&&slug==='atlas'&&chosen==='phone'||w===1440&&slug==='kanso')&&['Home','End','BackAfter','DragLeft','DragRight'].includes(step))await pg.screenshot({path:dir+'/'+key+'-'+label+'.jpg',quality:78})
      return data
    }
    for(const m of ['Before','After']){
     await mode(m)
     const images=await readImages(p)
     const img=images[0]
     refs[m]=img
     const s=await sample(m,m)
     s.image=img
     check(images.length===1&&img.alt===m&&img.src===img.href&&img.href.startsWith('https://raw.githubusercontent.com/susuky/productive-ui/'+revision+'/docs/cases/products/'+folder)&&img.natural[0]===width&&(!height||img.natural[1]===height)&&img.caption.includes(img.natural.join(' × ')),s.label,'image')
     if(w===1440||mobile&&w===320){
       const link=p.getByRole('link',{name:'Open '+m.toLowerCase()+' screenshot at full size',exact:true})
       const popupPromise=p.waitForEvent('popup')
       if(mobile)await link.tap()
       else await link.click()
       const popup=await popupPromise
       await popup.waitForLoadState('domcontentloaded')
       const size=await popup.locator('img').first().evaluate(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight]})
       originals.push({label:s.label,url:popup.url(),size})
       check(popup.url()===img.href&&size.join()===img.natural.join(),s.label,'new original')
       await popup.close()
     }
    }
    await mode('Compare')
    const pair=await readImages(p)
    const samePair=imgs=>imgs.length===2&&imgs.every((i,n)=>i.alt===['Before','After'][n]&&i.src===refs[i.alt].src&&i.href===i.src&&i.natural.join()===refs[i.alt].natural.join())
    check(samePair(pair),tag,'pair')
    await sample('Compare','Compare',50)
    await slider(p).press('Home')
    await sample('Home','Compare',0)
    await slider(p).press('ArrowRight')
    await sample('ArrowRight','Compare',1)
    await slider(p).press('End')
    await sample('End','Compare',100)
    await mode('Before')
    await sample('EndBefore','Before')
    await mode('Compare')
    await sample('BackBefore','Compare',50)
    await slider(p).press('Home')
    await mode('After')
    await sample('HomeAfter','After')
    await mode('Compare')
    await sample('BackAfter','Compare',50)
    await move(p,cdp,mobile,.25)
    const left=await sample('DragLeft','Compare')
    await move(p,cdp,mobile,.75)
    const right=await sample('DragRight','Compare')
    check(left.slider.value>=20&&left.slider.value<=30&&right.slider.value>=70&&right.slider.value<=80,tag,'drag')
    await move(p,cdp,mobile,.002)
    await sample('DragHome','Compare',0)
    await move(p,cdp,mobile,.998)
    await sample('DragEnd','Compare',100)
    const reopened=await context.newPage()
    const newCDP=await context.newCDPSession(reopened)
    const response=await reopened.goto(p.url(),{waitUntil:'domcontentloaded',timeout:38000})
    const newImages=await readImages(reopened)
    const back=await sample('Reopen','Compare',null,reopened,newCDP)
    restored.push({label:tag,status:response.status(),url:reopened.url(),images:newImages.map(i=>i.href)})
    check(response.status()===200&&back.url===p.url()&&samePair(newImages),tag,'reopen')
    await reopened.close()
    console.log(key,tag,refs.Before.natural,refs.After.natural,left.slider.value,right.slider.value,back.slider.value,failures.length)
    record()
   }
 }catch(e){out.exception=String(e.stack);console.log(key,'exception',out.exception);await p.screenshot({path:dir+'/'+key+'-exception.jpg'}).catch(()=>{})}
 finally{record();await context.close()}
 return out
}
;(async()=>{
 const browser=await chromium.launch(cli)
 try{
   for(const [w,m] of pilot?[[320,true]]:devices){
    const r=await test(browser,w,m)
    if(r.failures.length||r.exception||r.errors.length)process.exitCode=1
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

