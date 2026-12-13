const work=require('./env.cjs')
work(async open=>{
 for(const width of [1240,390,320,840,660]){
   const p=await open(width,width===320?540:870)
   await p.snap('view'+width,true)
   await p.locator('.bar.high').click()
   await p.snap('high'+width)
   await p.locator('.endpoint').last().click()
   await p.snap('modal'+width)
   console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('#editor').scrollHeight,document.querySelector('#editor').clientHeight]))
 }
})
