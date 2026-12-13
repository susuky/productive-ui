import {run,shot,state,example,key} from './session.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
await run(async({make,base})=>{
 const p=await make(320,568)
 const work=structuredClone(example)
 work.selectedId=null
 work.filters={floor:'2F',status:'待修'}
 work.rooms.forEach(r=>{if(r.floor==='2F' && r.status==='待修') r.status='完成'})
 await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,work])
 await p.reload()
 await p.locator('#empty').waitFor()
 assert.equal(await p.locator('#details').isVisible(),false)
 assert.deepEqual(await state(p),work)
 await shot(p,'null-selected')
 const [download]=await Promise.all([p.waitForEvent('download'),p.tap('#export')])
 await download.saveAs('output/no-selection.json')
 assert.deepEqual(JSON.parse(await readFile('output/no-selection.json','utf8')),work)
 await p.tap('#undo')
 assert.deepEqual(await state(p),{...work,rooms:work.rooms.map(r=>r.id===work.undo.id?{...r,...work.undo}:r),selectedId:work.undo.id,undo:null})
 await p.tap('#reset')
 assert.equal((await state(p)).selectedId,'f3-303')
 console.log('PASS old storage null selection, empty filter, full download, hidden undo target and selection on reset')
 const strings=structuredClone(example)
 strings.rooms.at(-1).note='  text \r\n  𠮷 \r\n '
 strings.rooms.at(-1).name='003'
 await p.locator('#file').setInputFiles({name:'literal.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(strings))})
 await p.getByText(/已匯入/).waitFor()
 await p.tap('#save')
 assert.deepEqual(await state(p),strings)
 await p.getByRole('radio',{name:'待修'}).tap()
 await p.tap('#save')
 assert.equal((await state(p)).rooms.at(-1).note,strings.rooms.at(-1).note)
 await p.tap('#undo')
 assert.deepEqual(await state(p),{...strings,undo:null})
 console.log('PASS exact string room names, CRLF unchanged-save and status edit, undo')
})
