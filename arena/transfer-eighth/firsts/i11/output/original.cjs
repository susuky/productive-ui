const run=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
run(async ({p,shot})=>{
const key='northbank:/lib/',get=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
const click=async id=>p.locator('#'+id).click()
await p.getByRole('button',{name:/Return Garden fork.*016/}).click()
assert.equal((await get()).loans[0].items[0].returnedOn,'2026-12-14')
await click('undo')
assert.deepEqual(await get(),JSON.parse(fs.readFileSync('input/sample.json')))
console.log('Returned T-016 and undid to full original sample')
await click('newLoan')
for(let [id,index] of [['member','M-001'],['asset','T-002']]){
  await click(id)
  await p.locator('#find').fill(index)
  await p.keyboard.press('Tab')
  await p.keyboard.press('Enter')
}
await p.locator('#note').fill('Café "A", très chaud.\nNext member')
await click('submitLoan')
await p.reload()
let legacy=await get()
assert.equal(legacy.loans[0].id,'L-009')
console.log('Existing checkout',legacy.loans[0],legacy.history)
fs.writeFileSync('output/legacy.json', JSON.stringify(legacy,null,2))
await click('filesButton')
for(let btn of ['exportWork','exportRows']){
const [dl]=await Promise.all([p.waitForEvent('download'),click(btn)])
console.log(dl.suggestedFilename(),(await dl.failure()))
}
},[[1440,900]])
