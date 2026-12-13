require('./run.cjs')(async open=>{
 for (const [w,h] of [[1280,800],[360,640],[320,568],[820,620]]) {
 const p=await open(w,h,w<800)
 await p.waitForTimeout(140)
 console.log(w,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('#info').innerText,document.querySelector('.current-row')?.getBoundingClientRect().top,document.querySelector('div.jsoneditor-tree')?.scrollWidth,document.querySelector('div.jsoneditor-tree')?.offsetWidth]))
 await p.screenshot({path:'output/screen'+w+'.png'})
 await p.close()
 }
})
