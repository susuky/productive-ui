const test=require('./harness.cjs'),fs=require('node:fs'),assert=require('node:assert/strict')
const {default:Axe}=require('@axe-core/playwright')
const prefix='output/'+(process.argv[2]||'extra')
test(async(client,root,errors)=>{
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 for(const width of [320,390,1280]){
  const height=width<500?550:855
  const p=await client(width,height)
  const go=sel=>p.locator(sel)[width<500?'tap':'click']()
  const geometry=()=>p.evaluate(()=>({
   root:document.documentElement.scrollWidth,body:document.body.scrollWidth,
   dialog:document.querySelector('dialog').scrollWidth,view:document.querySelector('dialog').clientWidth,
   clipped:[...document.querySelectorAll('button,select,input,h1,div')].filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+3).map(el=>[el.tagName,el.id,el.className,el.scrollWidth,el.clientWidth]).slice(0,10)
  }))
  for(const includeRoot of [true,false]){
   const enlarged=await p.evaluate(enlargeText,{factor:2,includeRoot})
   console.log(width,'enlarge',includeRoot,await geometry())
   if(width===320)await p.screenshot({path:prefix+'-entry'+includeRoot+'.jpg',quality:55})
   await p.evaluate(restoreText)
   await go('.contrib[data-index="1"]')
   await p.fill('#lower','-0.045')
   const input=await p.evaluate(enlargeText,{factor:2,includeRoot})
   const box=await geometry()
   console.log(width,'editing',includeRoot,box)
   if(width===320){
    await p.locator('#lower').scrollIntoViewIfNeeded()
    await p.screenshot({path:prefix+'-edit'+includeRoot+'.jpg',quality:55})
    await p.locator('#apply').scrollIntoViewIfNeeded()
    await p.screenshot({path:prefix+'-apply'+includeRoot+'.jpg',quality:55})
   }
   await go('#apply')
   assert.equal(await p.isVisible('dialog'),false)
   assert.equal(await p.innerText('#result .readings>div:last-child b'),'0.310')
   const after=await p.evaluate(observeEnlargedText,'applied')
   fs.writeFileSync(prefix+'-'+width+'-'+includeRoot+'.json',JSON.stringify({enlarged,input,after,box}))
   await p.evaluate(restoreText)
   await go('#undo')
  }
  await go('#files')
  for(const state of ['files','save','error']){
   if(state==='save'){await go('#close');await go('#save')}
   if(state==='error'){await go('#cancel');await go('#add');await go('#apply')}
   const rendered=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24}),axe=await new Axe({page:p}).analyze()
   fs.writeFileSync(prefix+'-'+width+'-'+state+'.json',JSON.stringify({rendered,axe}))
   console.log(width,state,rendered.findings?.map(x=>x.code),axe.violations.map(x=>x.id),axe.incomplete.map(x=>x.id))
  }
  await go('#close')
  await p.context().close()
 }
 const p=await client()
 await p.click('.part[data-index="2"]')
 await p.fill('#nominal','589')
 for(const width of [970,971,790,791,650,651,375,376,320,390,1280]){
  await p.setViewportSize({width,height:560})
  const geom=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('dialog').scrollWidth,document.querySelector('dialog').clientWidth])
  assert(geom[0]<=width && geom[1]<=geom[2])
  assert.equal(await p.inputValue('#nominal'),'589')
  assert.equal(await p.inputValue('#id'),'thrust')
 }
 await p.press('#nominal','Enter')
 assert.equal(await p.innerText('.part[data-index="2"] .measure:nth-child(2)'),'589')
 assert.deepEqual(errors,[])
 console.log('active field crossed all CSS boundaries, retained target and committed')
})
