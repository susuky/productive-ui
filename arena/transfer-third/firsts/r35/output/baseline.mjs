import {run,shot,state,example} from './session.mjs'
import assert from 'node:assert/strict'
await run(async({make})=>{
 for(const [w,h] of [[320,568],[1366,768]]){
 const p=await make(w,h,'input/')
 await shot(p,'original-'+w)
 await p.locator('#file').setInputFiles('input/samples/evening-shift.json')
 await p.getByText(/已匯入/).waitFor()
 await shot(p,'original-import-'+w)
 console.log(w,'first view rects',await p.evaluate(()=>['room','status','note','details button'].map(id=>{let b=document.querySelector('#'+id).getBoundingClientRect();return [id,b.top,b.bottom]})))
 assert.deepEqual(await state(p),example)
 await p.selectOption('#status','完成')
 await p.fill('#note','已補')
 await p.click('#details button')
 assert.equal((await state(p)).rooms.at(-1).note,'已補')
 await p.click('#undo')
 assert.equal((await state(p)).rooms.at(-1).note,example.rooms.at(-1).note)
 await p.getByRole('button',{name:'選取 3F 306'}).click()
 await p.reload()
 assert.equal((await state(p)).selectedId,'f3-306')
 console.log('OK',w)
 }
})
