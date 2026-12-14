import {run,download} from './harness.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {AxeBuilder} from '@axe-core/playwright'
const fr=JSON.parse(await readFile('input/inputs/catalogs/fr.json','utf8'))
const cat=structuredClone(fr)
cat.meta={source:'museum'}
cat.entries[3].vendorNote='KEEP'
cat.entries[3].source='Stop {index} of {total} · Stop {index}'
cat.entries[3].target='Étape {index} sur {total}'
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('gallery-desk/current-v1')))
await run(async open=>{
 const p=await open()
 await p.setInputFiles('#file',{name:'dup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(cat))})
 await p.waitForFunction(()=>document.getElementById('languages').textContent.includes('fr'))
 await p.keyboard.press('Control+Enter')
 assert.match(await p.innerText('#problem'),/Missing.*index/)
 assert.deepEqual(await saved(p),cat)
 await p.fill('#target','Sur {total}, étape {index} · ???')
 await p.locator('#target').evaluate(t=>t.setSelectionRange(t.value.length-3,t.value.length))
 await p.locator('#slots button:enabled').click()
 assert.equal(await p.inputValue('#target'),'Sur {total}, étape {index} · {index}')
 console.log('pending issues',(await p.evaluate(auditInterface,{root:'#desk'})).findings,(await new AxeBuilder({page:p}).analyze()).violations.map(i=>i.id))
 await p.keyboard.press('Control+Enter')
 cat.entries[3].target='Sur {total}, étape {index} · {index}'
 cat.entries[3].status='approved'
 assert.deepEqual(await saved(p),cat)
 await p.fill('#target','Suivant')
 await p.keyboard.press('Alt+ArrowDown')
 await p.fill('#target','Fermez')
 await p.keyboard.press('Escape')
 await p.keyboard.press('End')
 assert.equal(await p.innerText('#key'),'card.caption')
 await p.keyboard.press('Home')
 assert.equal(await p.inputValue('#target'),'Suivant')
 await p.keyboard.press('Enter')
 await p.keyboard.press('Control+s')
 assert.equal(await p.inputValue('#target'),'Fermez')
 await p.reload()
 await p.waitForSelector('#target')
 assert.equal(await p.inputValue('#target'),'Fermez')
 await p.click('#cancel')
 await p.click('#shortcuts')
 assert(await p.locator('dialog').isVisible())
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'shortcuts')
 cat.entries[6].status='draft'
 cat.entries[6].target='Suivant'
 const output=await download(p,'#copy','duplicates.json')
 assert.deepEqual(output,cat)
 console.log('PASS duplicate slots, substitution selection, unknown metadata, simultaneous buffers, Home/End and keyboard dialog')
})

