const run=require('./host.cjs')
const stamp=process.argv[2]||'v1'
run(async launch=>{
 for(const [w,h] of [[1152,770],[390,700],[320,510],[840,660],[925,730]]){
  const p=await launch(w,h,w<=390)
  const shot=state=>p.screenshot({path:'output/'+stamp+'-'+w+'-'+state+'.png'})
  console.log(w,await p.evaluate(()=>({viewport: [innerWidth,innerHeight],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],header:document.querySelector('header').clientHeight,css:getComputedStyle(document.querySelector('#entries tr')).display,clipped:[...document.querySelectorAll('body *')].filter(x=>x.clientWidth>2&&x.scrollWidth>x.clientWidth+1).map(x=>[x.tagName,x.id,x.className])})))
  await shot('entry')
  await p.locator('[data-id=h-6] button').click()
  console.log('editor',w,await p.evaluate(()=>[document.activeElement.id,document.querySelector('.fields').scrollTop,document.querySelector('#editor').getBoundingClientRect().toJSON(),document.querySelector('#preview').innerText]))
  await shot('edit')
  await p.context().close()
 }
})
