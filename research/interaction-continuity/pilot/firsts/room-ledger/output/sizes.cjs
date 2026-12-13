require('./runner.cjs')(async({pageAt,fs})=>{
 const p=await pageAt(320,568)
 const sample=JSON.parse(fs.readFileSync('input/samples/evening-shift.json'))
 await p.evaluate(data=>localStorage.setItem(data.format,JSON.stringify(data)),sample)
 await p.reload()
 for(const [width,height] of [[320,568],[320,540],[320,520],[375,667],[360,640],[390,844],[412,915],[320,392],[320,360],[320,320],[320,283],[320,255],[768,1024],[844,390],[1280,720],[1024,768],[1440,900]]) {
   await p.setViewportSize({width,height})
   await p.waitForTimeout(75)
   const out=await p.evaluate(()=>{const box=id=>document.getElementById(id).getBoundingClientRect()
    return [innerWidth,innerHeight,document.body.scrollWidth,document.body.scrollHeight,scrollY,Math.round(box('save').bottom),Math.round(box('note').top),Math.round(box('note').height),Math.round(document.querySelector('[aria-current]').getBoundingClientRect().left)]})
   console.log(out.join(' '))
   if([320,360,392,283,390,667,844,1024,520,768].includes(height))await p.screenshot({path:'output/measure-'+height+'.png'})
 }
 await p.setViewportSize({width:320,height:568})
 await p.locator('#overview').tap()
 await p.screenshot({path:'output/measure-board.png'})
})
