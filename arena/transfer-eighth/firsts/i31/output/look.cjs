
const run=require('./fixture.cjs')
const prefix=process.argv[2] || 'v1'
run(async({p,press,snap,touch,width})=>{
  const read=async selectors=>console.log(JSON.stringify(await p.evaluate(sel=>Object.fromEntries(sel.map(s=>{const e=document.querySelector(s),b=e.getBoundingClientRect();return [s,[b.x,b.y,b.width,b.height,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight].map(Math.round)]})),selectors)))
  await read(['header','#title','.sequence','#next','.banner','#upcoming','#go'])
  await snap(p,prefix+'-desk')
  if(touch){await press(p,'#sheetTab');await snap(p,prefix+'-sheet')}
  await read(['#sheet','#rows','.row','.row .line','.row .what','.set'])
  await press(p,'.row:nth-child(3) .editRow')
  await read(['#editor','.fields','#save'])
  if(width===320)await snap(p,prefix+'-edit')
}).catch(e=>{console.error(e);process.exitCode=1})

