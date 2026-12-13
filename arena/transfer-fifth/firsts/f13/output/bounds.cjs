const assert=require('node:assert/strict')
const {run}=require('./run.cjs')
run(async(browser,url)=>{
 const p=await browser.newPage({viewport:{width:320,height:780},hasTouch:true})
 p.setDefaultTimeout(1800)
 await p.goto(url)
 const q=s=>p.locator(s)
 const cases=[
 [0,0,0,'Just touching'],
 [0,0,1,'May touch'],
 [0,-1,0,'Interference or touch'],
 [0,-1,1,'May interfere'],
 [-5,-2,-1,'Interference'],
 [5,1,2,'Always clear'],
 [255000,-5,50,'Always clear'],
 ]
 for(let i=0;i<cases.length;i++){
   const [nom,l,h,label]=cases[i]
   const data={id:'b'+i,name:'Boundary '+i,dimensions:[
     {id:'frame',name:'Frame',direction:1,unit:'µm',nominal:5000+nom,lower:l,upper:h},
     {id:'bar',name:'Frame',direction:-1,unit:'mm',nominal:5,lower:0,upper:0}]}
   await q('#file').setInputFiles({name:'boundary.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await p.waitForFunction(n=>assembly().name===n,data.name)
   assert.equal(await q('.status').textContent(),label)
   const display=x=>(x/1000).toFixed(3)
   assert.deepEqual(await q('.values strong').allTextContents(),[display(nom+l),display(nom),display(nom+h)])
   assert.equal(await q('.bar code').count(),2)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320)
   if(i===3||i===6)await p.screenshot({path:'output/boundary-'+i+'.png'})
 }
 console.log('320px contacts, mixed sign, positive, negative and one-sided offsets, duplicate contributor names OK')
})
