const run=require('./harness.cjs'), assert=require('node:assert/strict')
const tag=process.argv[2]
run(async(open,sizes)=>{
 for(const size of sizes){
  const t=await open(size)
  const {page:p,shot,click,mobile}=t
  try {
   await click('#source')
   await click('#editor .ace_content')
   await p.keyboard.press('Control+a')
   await p.keyboard.insertText('digraph with_positions { check_east [pos="0,0!", label="Check"]; check_west [pos="120,130!", label="Check"]; check_east->check_west }')
   await p.waitForTimeout(540)
   await click('#toggle-btn')
   await click('#review [data-node-id="check_east"]')
   await click('#note')
   await p.keyboard.insertText('Keep pinned\n@13.5')
   const engine=p.locator('#engine select')
   const choices=await engine.locator('option').allTextContents()
   for(const name of choices) {
     if(mobile)await click('#engine select')
     await engine.selectOption(name)
     await p.waitForTimeout(200)
     const err=await p.locator('#error').isVisible()
     console.log(size[0],name,err?await p.locator('#error').innerText():'ok',await p.evaluate(()=>[innerWidth, document.documentElement.scrollWidth]))
     if(err){process.exitCode=1;await shot(tag+'-engine-'+name);continue}
     assert.equal(await p.locator('#pick').inputValue(),'check_east')
     assert.equal(await p.locator('#note').inputValue(),'Keep pinned\n@13.5')
     if(name==='patchwork')await shot(tag+'-patchwork')
   }
   await engine.selectOption('dot')
   await p.waitForTimeout(180)
   await click('#file-menu')
   await click('#dependencies')
   await p.locator('#review [data-node-id="records"]').waitFor()
   await click('#review [data-node-id="publish"]')
   assert.equal(await p.locator('#outgoing').innerText(),'None')
   await click('#review [data-node-id="intake"]')
   assert.equal(await p.locator('#incoming').innerText(),'None')
   await click('#note')
   await p.keyboard.insertText('要處理\n1. Say "hello"\n2. €20 + $8\n3. A < B & B > C\n4. Final line.')
   await shot(tag+'-long')
   await click('#share')
   await shot(tag+'-sharing')
   await click('#dismiss')
   await click('#file-menu')
   await shot(tag+'-menu')
   const event=p.waitForEvent('filechooser')
   await click('#open-file')
   const message=p.waitForEvent('dialog')
   await (await event).setFiles('output/invalid.json')
   const alert=await message
   console.log('invalid review import',alert.message())
   await alert.accept()
   assert.match(await p.locator('#note').inputValue(),/Final line/)
   console.log('PASS',size[0])
  } catch(e){console.log('FAIL',size,e);await shot(tag+'-failed');process.exitCode=1}
  finally{await t.ctx.close()}
 }
})
