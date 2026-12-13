module.exports=async({open,sample,assert})=>{
 const p=await open(360,740)
 await p.locator('#file').setInputFiles(sample)
 await p.waitForFunction(()=>document.querySelector('#name').textContent==='交誼廳')
 const stage=process.argv[3]
 const failed=[]
 for(const [width,height] of [[320,295],[360,335],[375,387],[390,460],[430,488]]) {
   await p.setViewportSize({width,height:740})
   await p.reload()
   await p.locator('#note').tap()
   await p.setViewportSize({width,height})
   await p.locator('#note').fill('交班 '+height)
   await p.screenshot({path:'output/'+stage+'-keyboard-'+width+'.png'})
   await p.locator('#save').tap()
   const saved=await p.evaluate(()=>JSON.parse(localStorage['room-ledger/v1']).rooms.at(-1).note)
   if(saved!=='交班 '+height) failed.push(width)
   console.log(width,height,saved==='交班 '+height?'PASS':'FAIL')
 }
 assert.deepEqual(failed,[])
}
