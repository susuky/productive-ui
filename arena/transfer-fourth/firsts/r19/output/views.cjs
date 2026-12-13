const run=require('./run.cjs')
run(async({page})=>{
let p=await page()
for(let [width,height] of [[1440,900],[1280,720],[1024,768],[768,940],[390,844],[320,568]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(130)
 console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,...['#curve','#plot','#standards','#unknowns','.table-wrap','#unknowns .table-wrap'].map(s=>{const e=document.querySelector(s);return [e.clientWidth,e.clientHeight,e.scrollHeight]})]))
 await p.screenshot({path:'output/'+process.argv[2]+width+'.png',fullPage:true})
}
})
