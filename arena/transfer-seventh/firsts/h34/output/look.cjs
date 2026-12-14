const tag=process.env.TAG||'first'
require('./host.cjs')(async open=>{
 for (const [w,h] of [[1440,900],[320,480],[390,640]]) {
   const p=await open(w,h)
   const shot=async name=>p.screenshot({path:'output/'+tag+'-'+w+'-'+name+'.png'})
   await shot('start')
   const hit=async id=> w===1440 ? p.locator('#'+id).click() : p.locator('#'+id).tap()
   await hit('PAY-903');await hit('INV-2403');await hit('amount')
   await p.keyboard.type('170.07')
   await shot('edit')
   await hit('allocate')
   await shot('result')
   console.log('status',await p.locator('#result').innerText(),await p.evaluate(()=>[innerHeight,document.documentElement.scrollHeight]))
   await p.context().close()
 }
})
