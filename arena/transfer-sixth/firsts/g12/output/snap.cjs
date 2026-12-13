const tag=process.argv[2]||'first'
require('./serve.cjs')(async(make,url)=>{
await Promise.all([[1440,900],[390,640],[320,480]].map(async ([w,h])=>{
const p=await make(w,h);await p.goto(url)
await p.waitForTimeout(700)
console.log(w,await p.evaluate(()=>({view:[innerWidth,innerHeight,devicePixelRatio],error:document.querySelector('#error').textContent,nodes:document.querySelectorAll('g.node').length,graph:document.querySelector('#review')?.getBoundingClientRect(),inspector:[document.querySelector('#inspector').clientHeight,document.querySelector('#inspector').scrollHeight]})))
await p.screenshot({path:'output/'+tag+'-'+w+'.png'})
}))
})
