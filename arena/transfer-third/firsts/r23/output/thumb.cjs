const {run,receive,shot,fs,read,assert}=require('./harness.cjs')
const stage=process.argv[2]
run(async({page})=>{
 const p=await page(320,568)
 await receive(p)
 const grid=await p.evaluate(()=>{
  const elements=[...document.querySelectorAll('button:enabled,.choices label,select')]
  return elements.filter(el=>el.offsetWidth>1).map(el=>{
   const {x,y,width,height}=el.getBoundingClientRect()
   let hits=0
   for(let i=0;i<5;i++)for(let j=0;j<5;j++) if(el.contains(document.elementFromPoint(x+4+(width-8)*i/4,y+4+(height-8)*j/4)))hits++
   return {target:el.id||el.dataset.id||el.innerText,height,width,hits}
  })
 })
 await p.locator('#note').tap()
 await p.setViewportSize({width:320,height:256})
 await p.keyboard.press('End')
 await p.keyboard.insertText('，已補。')
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
 await shot(p,stage+'-typing')
 const tiny=await p.evaluate(()=>({top:document.querySelector('#note').getBoundingClientRect().top,bottom:document.querySelector('#save').getBoundingClientRect().bottom,y:scrollY}))
 fs.writeFileSync('output/'+stage+'-touch.json',JSON.stringify({grid,tiny},null,2))
 console.log({tiny,badGrid:grid.filter(a=>a.hits<25),targets:grid.length})
 assert.ok(tiny.top>=0&&tiny.bottom<=256)
 const r=await p.locator('#save').boundingBox()
 await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
 assert.ok((await read(p)).rooms.at(-1).note.includes('，已補。'))
 await p.setViewportSize({width:320,height:568})
 await p.locator('#next').tap()
 assert.equal((await read(p)).selectedId,'f3-301')
 await shot(p,stage+'-next')
})
