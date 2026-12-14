const run=require('./host.cjs')
run(async({visit,fixtures})=>{
 let {page,press}=await visit(320)
 await press('#proof-pin')
 await press('#proof-compare')
 await page.waitForTimeout(180)
 console.log(await page.evaluate(()=>{
   const sels=['#proof','#proof-picture','#proof-preview','#proof-divider','#proof-divider svg','#proof-divider::before','.proof-stage','.proof-modes']
   return [document.activeElement.outerHTML.slice(0,340),[innerWidth,innerHeight],document.elementsFromPoint(180,275).map(el=>el.localName+'#'+el.id),sels.map(s=>{
    const [base,pseudo]=s.split('::')
    const el=document.querySelector(base), styles=getComputedStyle(el,pseudo?'::'+pseudo:undefined)
    return [s,el.getBoundingClientRect(),Object.fromEntries(['position','visibility','display','opacity','zIndex','color','backgroundColor','transform','pointerEvents','overflow','width','height','clip','top','left','bottom','content','mixBlendMode','filter'].map(k=>[k,styles[k]]))]
   })]
 }).then(a=>JSON.stringify(a,null,2)))
 console.log(await page.locator('#action_attributes').innerHTML())
 console.log(await page.locator('#proof-divider').evaluate(el=>[...document.styleSheets].flatMap(ss=>[...ss.cssRules].filter(r=>r.selectorText&&el.matches(r.selectorText)).map(r=>r.cssText))))
}).catch(e=>console.error(e))
