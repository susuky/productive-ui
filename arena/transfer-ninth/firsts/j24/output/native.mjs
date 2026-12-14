import {session, sizes, api} from './harness.mjs'
import assert from 'node:assert/strict'
await session(async open=>Promise.all([sizes[0],sizes[2]].map(async size=>{
 const {page,context,action,id,go,shot,paste,text,width,height,phone,errors}=await open(size)
 if (phone) {
  await go('tool-freeform')
  await page.touchscreen.tap(119,260)
  console.log('touch dot',await text())
  await action(page.getByTitle('Undo'))
  await go('tool-boxes')
  await paste(api)
 }else{
  await go('tool-boxes')
  await page.mouse.move(576,369)
  await page.mouse.down()
  await page.mouse.move(733,451,{steps:12})
  await page.mouse.up()
  await go('tool-text')
  await page.mouse.click(600,405)
  await page.keyboard.type('API <&>')
  await page.keyboard.press('Enter')
 }
 console.log('native',width,await text())
 await go('export-button')
 await action(page.getByText('[preview]',{exact:true}))
 assert.equal(await id('export-text').textContent(),await text())
 await shot('native')
 await action(page.getByText('none',{exact:false}).first())
 if(phone)await shot('native-wrap')
 await action(page.getByText('# hash',{exact:false}).first())
 const wrapped=await id('export-text').textContent()
 await go('copy-to-clipboard')
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),wrapped)
 console.log('copied',width,wrapped,'errors',errors)
 await go('export-button')
 if(!phone){await action(page.getByTitle('Undo')); console.log('undo',await text());await action(page.getByTitle('Redo'));console.log('redo',await text())}
 await context.close()
})))
