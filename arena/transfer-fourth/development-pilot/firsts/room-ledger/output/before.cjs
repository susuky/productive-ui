require('./runner.cjs')(async({pageAt})=>{
 for(const [w,h] of [[1280,800],[320,568]]){
   const p=await pageAt(w,h,'input/')
   const read=async label=>console.log(label,await p.evaluate(()=>({width:innerWidth,y:scrollY,room:room.innerText,roomTop:Math.round(room.getBoundingClientRect().top),noteTop:Math.round(note.getBoundingClientRect().top),firstPick:Math.round(document.querySelector('#list button').getBoundingClientRect().top),height:document.body.scrollHeight})))
   await read('initial')
   await p.locator('#file').setInputFiles('input/samples/evening-shift.json')
   await p.waitForFunction(()=>room.innerText.includes('交誼廳'))
   await read('after import')
   await p.screenshot({path:'output/original-'+w+'.png'})
   await p.locator('#note').fill('已補上')
   await p.locator('button[type="submit"]').click()
   await read('after save')
   await p.locator('#list button').first().click()
   await read('first visible room')
   await p.close()
 }
})
