'use strict'
const {file,id,shot,wait,btn,choose,center,series,root,fs,path}=require('./common.cjs')
const source=path.join(root,'inputs','room-ledger','samples','evening-shift.json')
async function state(p){
 return p.evaluate(()=>{
  const visible=s=>document.querySelector(s)?.innerText.trim().replace(/\s+/g,' ')
  const next=document.querySelector('#next')
  const items=[...document.querySelectorAll('#list button')].map(b=>{
    const {x,y,width,height}=b.getBoundingClientRect()
    const points=[[x+3,y+3],[x+width-3,y+height-3]].map(([nx,ny])=>b.contains(document.elementFromPoint(nx,ny)))
    return {name:b.innerText.trim().replace(/\s+/g,' '),box:[x,y,width,height],corners:points}
  })
  return {room:visible('#room'),state:document.querySelector('#status input:checked')?.value,note:document.querySelector('#note').value,undo:visible('#undo'),next:visible('#next'),hint:next.title,fullCount:items.filter(i=>i.corners.every(Boolean)).length,items}
 })
}
async function edit(p,txt){
 await p.locator('#status label').filter({hasText:'完成'}).tap()
 await p.locator('#note').tap()
 await p.keyboard.press('Control+a');await p.keyboard.insertText(txt)
 await wait(p)
}
async function journey(p,r,key){
 await choose(p,p.locator('#open'),source)
 const capture=async stage=>{r[stage]=await state(p);await shot(p,key+'-'+stage)}
 await capture('received')
 await edit(p,'已補杯子')
 await capture('edited')
 await center(p,p.locator('#save'))
 const room=p.locator('#list button').filter({hasText:'306'}).first()
 r.to306=await center(p,room)
 await capture('306')
 await edit(p,'門窗正常')
 await capture('beforeAdvance')
 r.advance=await center(p,p.locator('#next'))
 await capture('advanced')
 const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#export').tap()])
 const destination=file(key+'-export.json')
 await download.saveAs(destination)
 const saved=JSON.parse(fs.readFileSync(destination))
 r.download={selectedId:saved.selectedId,undo:saved.undo,changed:saved.rooms.filter(i=>['f3-306','f3-lounge'].includes(i.id))}
}
series('room',[['V21','original'],['V11','original'],['V31','original']],journey,r=>JSON.stringify({received:[r.received.room,r.received.undo,r.received.next,r.received.hint,r.received.fullCount],beforeAdvance:[r.beforeAdvance.room,r.beforeAdvance.next,r.beforeAdvance.hint],after:[r.advanced.room,r.advanced.next,r.advanced.undo],download:r.download})).catch(e=>{console.error(e);process.exitCode=1})
