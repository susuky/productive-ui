import {open,root,close,issues} from './lab.mjs'
try{
await Promise.all([[1440,900],[390,640],[320,480]].map(async([w,h])=>{
 const p=await open(w,h)
 await p.goto(root)
 await p.waitForSelector('#editNext')
 await p.evaluate(()=>document.fonts.ready)
 console.log(w,await p.evaluate(()=>({viewport:[innerWidth,innerHeight,visualViewport.scale],scrolls:['run','rows','go'].map(id=>[id,...[document.getElementById(id)].flatMap(x=>[x.scrollHeight,x.clientHeight,x.scrollWidth,x.clientWidth])])})))
 await p.screenshot({path:'output/first-'+w+'.png'})
 if(w!==1440){
 await p.tap('#switchView')
 await p.screenshot({path:'output/first-sheet-'+w+'.png'})
 await p.tap('.pencil')
 await p.screenshot({path:'output/first-edit-'+w+'.png'})
 }
}))
}finally{console.log(issues);await close()}
