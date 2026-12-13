require('./runner.cjs')(async({open,sample})=>{
for (const w of [320,1440,390]){
 const p=await open(w)
 await p.screenshot({path:'output/after-'+w+'.png'})
 console.log(w,await p.locator('body').innerText(),p.url().slice(0,80))
 console.log(await p.evaluate(()=>({rect:document.querySelector('#review > a >svg')?.getBoundingClientRect(),nodes:document.querySelectorAll('g.node').length,content:GraphvizOnline.editor.getValue()})))
}
})
