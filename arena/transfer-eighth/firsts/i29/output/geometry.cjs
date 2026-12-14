require('./serve.cjs')(async ({launch})=>{
 for (const [w,h] of [[320,480],[390,640]]) {
  const p=await launch(w,h)
  console.log(await p.evaluate(()=>[...document.querySelectorAll('table,tbody,tr:is(:first-child,:nth-child(4)),tr:is(:first-child,:nth-child(4))>*')].map(el=>{
   const style=getComputedStyle(el), r=el.getBoundingClientRect()
   return [el.tagName,el.className,r.x,r.width,style.display,style.width,style.gridTemplateColumns,style.gridArea,style.minWidth,style.padding,el.scrollWidth]})))
 }
})
