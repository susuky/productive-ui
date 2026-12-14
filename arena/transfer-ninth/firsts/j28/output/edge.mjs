import {page,close} from './env.mjs'
import {strict as a} from 'node:assert'
import {readFile} from 'node:fs/promises'
const data=JSON.parse(await readFile('input/inputs/dusk.json','utf8'))
try{
 const p=await page(1440,900)
 const key=k=>p.keyboard.press(k)
 await key('Tab')
 a.equal(await p.evaluate(()=>document.activeElement.id),'plans')
 await key('Enter');await key('Escape')
 a.equal(await p.evaluate(()=>document.activeElement.id),'plans')
 await p.locator('#more-0').focus();await key('Enter')
 await key('Tab');await key('Enter')
 a.equal(await p.locator('#pick-0 .lot small').textContent(),'I07')
 await key('Control+z')
 a.equal(await p.locator('#pick-0 .lot small').textContent(),'C01')
 console.log('Keyboard open, escape return, move down via tab and Enter, undo passed')
 const q=await page(320,480)
 await q.locator('#plans').tap()
 for(const [name,v] of [['syntax','{bad'],['schema',{...data,schema:'other'}],['empty',{...data,stripes:[]}],['noninteger',{...data,stripes:[{yarn:'I09',ends:1.5}]}],['zero',{...data,endsPerCm:0}]]){
  await q.locator('#openFile').setInputFiles({name:name+'.json',mimeType:'application/json',buffer:Buffer.from(typeof v==='string'?v:JSON.stringify(v))})
  await q.waitForFunction(()=>!document.getElementById('openFile').value)
  console.log(name,await q.locator('#fileError').innerText())
 }
 await q.locator('[data-act=close]').tap()
 const add=q.locator('#add')
 await add.scrollIntoViewIfNeeded()
 await add.tap({position:{x:3,y:22}})
 await q.locator('[data-code=M15]').tap()
 await q.locator('#row-6 [data-act=plus]').tap()
 a.equal(await q.locator('#field-stripe6').inputValue(),'5')
 await q.locator('#undo').tap()
 a.equal(await q.locator('#field-stripe6').inputValue(),'4')
 await q.locator('#redo').tap()
 a.equal(await q.locator('#field-stripe6').inputValue(),'5')
 console.log('Bottom edge add, increment and sticky undo/redo passed')
}finally{await close()}
