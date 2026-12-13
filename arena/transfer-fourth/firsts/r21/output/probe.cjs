const check=require('./check.cjs')
check(async open=>{
 for (const [w,h] of [[1330,820],[360,550],[320,480]]) {
  const p=await open(w,h,w<500)
  const snap=async mode=>{
   await p.waitForTimeout(125)
   console.log(w,mode, await p.evaluate(()=>{
    const a=JSON.parse(localStorage.getItem(localStorage.key(0)))
    return [a?.work?.view,document.body.scrollWidth,document.querySelector('#map').offsetHeight,window.venueMap?.getZoom(), [...document.querySelectorAll('.map-pin')].map(x=>x.innerText),[...document.querySelectorAll('.fields')].map(x=>[x.clientHeight,x.scrollHeight])]
   }))
   await p.screenshot({path:'output/'+mode+w+'.png'})
  }
  await snap('start')
  await p.locator('#file').setInputFiles('input/samples/round.json')
  await snap('import')
  await p.locator('#save').click();await p.locator('#home').click();await snap('list')
 }
})
