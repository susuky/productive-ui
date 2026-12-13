const fs=require('fs'),assert=require('node:assert/strict')
const tag=process.argv[2]||'native1'
require('./serve.cjs')(async(make,url)=>{
const p=await make(), open=async()=>{await p.goto(url);await p.waitForSelector('g.node[role=button]')}
const run=async(label,fn)=>{try{await open(); await fn();console.log('PASS',label)}catch(err){console.log('FAIL',label,err.message);await p.screenshot({path:'output/'+tag+'-'+label+'.png'})}}
const click=selector=>p.locator(selector).click()
const source=()=>p.evaluate(()=>GraphvizOnline.editor.getValue())
const tick=(ms=470)=>p.waitForTimeout(ms)
await run('ace',async()=>{
 const dot=await source()
 await p.locator('#editor').click()
 await p.keyboard.press("Control+Home");await p.keyboard.insertText('// review note\n')
 await tick()
 assert((await source()).startsWith('//'))
 await p.keyboard.press("Control+z");await tick()
 assert.equal(await source(),dot)
 await p.keyboard.press("Control+f");await p.waitForSelector('.ace_search')
 await p.keyboard.insertText('check_west')
 await p.keyboard.press('Enter');await p.keyboard.press('Escape')
 console.log('find selected',await p.evaluate(()=>GraphvizOnline.editor.getSelectedText()))
 await tick(150);await p.locator('#editor').click();await tick(120);await p.keyboard.press('Control+,')
 await p.waitForSelector('#ace_settingsmenu'); console.log('settings',await p.locator('#ace_settingsmenu select').count())
 await p.keyboard.press('Escape')
 await p.waitForSelector('#ace_settingsmenu',{state:'hidden'});await tick(100)
 await p.locator('[data-key="check_west"]').focus()
 await p.keyboard.press('Enter')
 assert.equal(await p.locator('#nodes').inputValue(),'check_west')
 await p.keyboard.press('Tab')
 await p.keyboard.press('Space')
 assert.equal(await p.locator('#nodes').inputValue(),'records')
})

})
