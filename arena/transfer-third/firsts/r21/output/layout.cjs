module.exports = async ({open,sample,assert})=>{
 const stage=process.argv[3]
 const p=await open(320,568)
 await p.locator('#file').setInputFiles(sample)
 await p.waitForFunction(()=>document.querySelector('#name').textContent==='交誼廳')
 let failures=[]
 for (const [width,height] of [[320,480],[320,568],[360,640],[375,667],[375,812],[390,844],[412,915],[430,932],[568,320],[667,375],[768,1024],[820,1180],[1024,768],[1280,720],[1440,900]]) {
   await p.setViewportSize({width,height})
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   const report=await p.evaluate(()=>{
     const list=document.querySelector('#rooms'),note=document.querySelector('#note')
     const off=[]
     for(const sel of ['#open','#undo','#export','#floor','.segment:last-child','#level','#name','#status input:checked','#note','#prev','#next','#save','.room-button[aria-pressed=true]']) {
       const el=document.querySelector(sel)
       const box=el.getBoundingClientRect()
       if(box.width===0||box.top<0||box.bottom>innerHeight+.5||box.right>innerWidth+.5||!el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))) off.push(sel)
     }
     if(document.documentElement.scrollWidth>innerWidth||scrollX||scrollY) off.push('window')
     if(note.scrollHeight>note.clientHeight) off.push('2 lines clipped')
     return {off,list:list.clientHeight,note:note.clientHeight}
   })
   console.log(width+'×'+height,report.off.length ? report.off : 'PASS',report.list,report.note)
   if(report.off.length) failures.push([width,report.off])
   if(report.off.length || [375,768,568,1440].includes(width)) await p.screenshot({path:'output/'+stage+'-size-'+width+'x'+height+'.png'})
 }
 assert.deepEqual(failures,[])
}

