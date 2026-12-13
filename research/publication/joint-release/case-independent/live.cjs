const { chromium }=require('playwright')
const fs=require('fs')
const url='https://susuky.github.io/productive-ui/cases/'
const path=__dirname+'/'
const rev=JSON.parse(fs.readFileSync(path+'build.json')).revision
const raw='https://raw.githubusercontent.com/susuky/productive-ui/'+rev+'/docs/cases/'
const src=JSON.parse(fs.readFileSync('docs/cases/product-data.js','utf8').replace(/^export const cases = /,'').replace(/;\s*$/,''))
const index=src.flatMap(p=>p.views.map(v=>({p,v})))
const exp=(v,ph)=>v[ph].startsWith('products/')?raw+v[ph]:new URL(v[ph],url).href
const size=(v,ph)=>[v[ph+'Dimensions']?.width??v.width,v[ph+'Dimensions']?.height??v.height]
const results={version:null,site:url,revision:rev,entries:[],requests:{},errors:[],anomalies:[],aria:[],screen:[],original:[],reopens:[]}
function check(test,data){if(!test){results.anomalies.push(data); console.log('mismatch',JSON.stringify(data).slice(0,300))}}
const save=()=>fs.writeFileSync(path+'public.json',JSON.stringify(results,null,2)+'\n')
const snapshot=async page=>page.evaluate(async()=>{
  const el=id=>document.getElementById(id)
  await document.fonts.ready
  const pair=await Promise.all(['before','after'].map(async ph=>{
    const img=el(ph+'-image')
    await img.decode()
    const r=img.getBoundingClientRect()
    return {src:img.currentSrc,link:el(ph+'-link').href,natural:[img.naturalWidth,img.naturalHeight],declared:[Number(img.getAttribute('width')),Number(img.getAttribute('height'))],visible:r.width>0&&r.height>0,alt:img.alt}
  }))
  const controls=Array.from(document.querySelectorAll('.product-selects select, .product-modes button')).map(c=>c.getBoundingClientRect())
  return {id:el('product-select').value,view:el('view-select').value,opts:el('view-select').options.length,mode:el('product-shots').dataset.mode,pressed:[...document.querySelectorAll('.product-modes button[aria-pressed=true]')].map(b=>b.dataset.mode),reveal:!el('reveal-control').hidden,pair,full:el('full-size-link').href,overflow:document.documentElement.scrollWidth-innerWidth,controlsFit:controls.every(r=>r.left>=0&&r.right<=innerWidth&&r.width>0&&r.height>=40),mark:document.querySelector('.brand img').naturalWidth,font:[...document.fonts].filter(f=>f.family==='Manrope'&&f.status==='loaded').length,href:location.href}
})
const verify=async(page,n,mode,label)=>{
 const {p,v}=index[n-1], st=await snapshot(page), u=new URL(st.href)
 const correct=st.id===p.id&&st.view===v.id&&st.opts===p.views.length&&st.mode===mode&&st.pressed.join()==mode&&st.reveal===(mode==='compare')&&st.full===exp(v,mode==='before'?'before':'after')&&st.mark>0&&st.font>0&&st.overflow===0&&st.controlsFit&&['case','view','mode'].every((k,i)=>u.searchParams.get(k)===[p.id,v.id,mode][i])&&st.pair.every((b,i)=>{
   const ph=['before','after'][i]
   return b.src===exp(v,ph)&&b.link===b.src&&b.natural.join()===size(v,ph).join()&&b.declared.join()===b.natural.join()&&b.visible===(mode===ph||mode==='compare')&&b.alt.length>15
 })
 check(correct,{n,mode,label,st});return st
}
const original=async(page,n,phase,via)=>{
 const {p,v}=index[n-1],dest=exp(v,phase),want=size(v,phase)
 const [popup]=await Promise.all([page.waitForEvent('popup'),page.locator(via).click()])
 try{
   await popup.waitForLoadState('load')
   const got=await popup.evaluate(async()=>{const img=document.images[0];await img.decode();return {href:location.href,dims:[img.naturalWidth,img.naturalHeight],type:document.contentType}})
   const record={n,via,phase,expected:[dest,want],actual:got}
   check(got.href===dest&&got.dims.join()===want.join()&&got.type.startsWith('image/'),record);results.original.push(record)
 }finally{await popup.close()}
}
const aria=page=>page.locator('#reveal-position').evaluate(e=>({value:e.value,css:e.closest('#product-shots').style.getPropertyValue('--reveal'),aria:e.getAttribute('aria-valuetext')}))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 results.version=browser.version()
 try{
 for(const [width,height,ns] of [[1440,900,[1,306,426,764,767,773,779,782]],[390,844,[213,392,425,593,655,759,760,766,769,775,781]],[320,568,[187,393,617,717,765,768,774,780,783]]]) {
  const context=await browser.newContext({viewport:{width,height},isMobile:width<700,hasTouch:width<700,deviceScaleFactor:1})
  try{
   const page=await context.newPage()
   page.setDefaultTimeout(18000)
   page.on('pageerror',e=>results.errors.push(['page',e.message]))
   page.on('requestfailed',r=>results.errors.push(['request',r.url(),r.failure().errorText]))
   page.on('response',r=>{results.requests[r.url()]=r.status();if(r.status()>=400)results.errors.push(['http',r.url(),r.status()])})
   await page.goto(url,{waitUntil:'load'})
   const initial=await snapshot(page)
   check(initial.id==='atlas'&&initial.view==='atlas522-journal-'+(width>700?'1440':'390')&&initial.mode==='after'&&initial.overflow===0,{width,initial})
   const activate=async sel=>width<700?page.locator(sel).tap():page.locator(sel).click()
   for (const n of ns) {
    const {p,v}=index[n-1],row={n,width,height,id:p.id,view:v.id,states:[]}
    if(await page.inputValue('#product-select')!==p.id){await page.selectOption('#product-select',p.id);await snapshot(page)}
    await page.selectOption('#view-select',v.id)
    for(const mode of ['before','compare','after']){
      await activate('button[data-mode="'+mode+'"]')
      const st=await verify(page,n,mode,'mode')
      row.states.push([st.mode,st.overflow,st.pair.map(k=>k.visible)])
      row.pair=st.pair.map(i=>[i.src,i.natural])
      if(mode==='compare'&&[1,392,783].includes(n)){
        await page.evaluate(()=>scrollTo(0,0))
        const file='live-'+width+'-'+n+'.png'
        await page.screenshot({path:path+file})
        results.screen.push(file)
        const slider=page.locator('#reveal-position')
        await slider.focus();await slider.press('End')
        const moved=await aria(page)
        check(moved.value==='100'&&moved.css==='100%',{n,moved})
        await activate('button[data-mode="before"]')
        await activate('button[data-mode="compare"]')
        const reset=await aria(page)
        results.aria.push({n,width,moved,reset})
      }
      if([1,392,783].includes(n)){
        if(mode==='before')await original(page,n,'before','#before-link')
        if(mode==='after')await original(page,n,'after','#after-link')
        if(mode==='compare'){
          await activate('details.product-method > summary')
          await original(page,n,'after','#full-size-link')
          await activate('details.product-method > summary')
        }
      }
      if(([1,392,783].includes(n))||(mode==='compare'&&[187,306,593,717,759,767,774,779].includes(n))){
        const href=page.url(),reopened=await context.newPage()
        try{
          await reopened.goto(href,{waitUntil:'load'})
          const restored=await verify(reopened,n,mode,'reopen')
          results.reopens.push({n,width,href,restored:restored.view+' / '+restored.mode})
        }finally{await reopened.close()}
      }
    }
    results.entries.push(row);save();console.log(width,n,p.id,v.id)
   }
  }finally{await context.close()}
 }
 }finally{await browser.close();save();console.log(JSON.stringify({cases:results.entries.length,opens:results.original.length,reopens:results.reopens.length,anomalies:results.anomalies.length,errors:results.errors,aria:results.aria}).slice(0,2500))}
})().catch(e=>{console.log(e.message.slice(0,800),e.stack?.split('\n').slice(-3));process.exitCode=1})
