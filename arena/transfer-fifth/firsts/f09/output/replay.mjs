import {start,browser} from './browser.mjs'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const svg=(await fs.readFile('input/samples/harbor.svg','utf8')).replace('fill="#FFFEF5"','fill-opacity=".37" fill="#FFFEF5"').replace('fill="#E55D4F"','fill-opacity="0" fill="#E55D4F"')
await fs.writeFile('output/opacity.svg',svg)
const pass=process.argv[2]||'replay'
for (let [w,h] of [[1280,800],[320,480]]){
  const name=pass+w
  let p
  try {
    p=await start(w,h,name)
    const act=id=>p.press('#palette #'+id)
    await p.open('output/opacity.svg')
    await p.hit(80,77)
    if (w<500) await p.press('#multi_select')
    await p.hit(115,75,true)
    const before=await p.paint()
    console.log(name,'before',before)
    await act('toggle')
    await p.shot('base')
    await p.press('#palette #swatches [data-rgb="#007fff"]')
    const after=await p.paint()
    console.log(name,'colored',after)
    assert.equal(after.paint[0][0],'#007fff')
    assert.equal(after.paint[0][1],'1')
    assert.equal(after.paint[1][1],before.paint[1][1])
    if (w>500){
      await p.locator('#tool_undo').focus()
      await p.keyboard.press('Space')
    }else await p.press('#tool_undo')
    assert.deepEqual((await p.paint()).paint,before.paint)
    if (w>500){
      await p.keyboard.press('Tab')
      await p.keyboard.press('Enter')
    }else await p.press('#tool_redo')
    assert.deepEqual((await p.paint()).paint,after.paint)
    await p.press('#palette #js-se-palette [data-rgb=none]')
    assert.equal((await p.paint()).paint[1][0],'none')
    await p.press('#tool_undo')
    assert.deepEqual((await p.paint()).paint,after.paint)
    await act('toggle')
    await act('new')
    await p.locator('#palette #name').fill('Testing color arrangements with a very long name')
    await p.locator('#palette .row input[type=text]').fill('#007FFF')
    await act('append')
    await p.locator('#palette .row:last-child input[type=text]').fill('#1A44DF')
    await act('save')
    await p.shot('long')
    await act('close')
    const custom=p.locator('#palette #js-se-palette [data-rgb="#007FFF"]')
    await custom.focus()
    await p.keyboard.press('Enter')
    assert.equal((await p.paint()).stack[1],1)
    await p.keyboard.press('ArrowRight')
    await p.keyboard.press('Enter')
    assert.equal((await p.paint()).stack[1],0)
    assert.equal((await p.paint()).paint[0][0],'#1A44DF')
    await p.shot('color')
    const downloads=[]
    p.on('download',d=>downloads.push(d.suggestedFilename()))
    await p.press('#main_button')
    await p.press('#tool_save_as')
    await p.waitForTimeout(600)
    console.log(name,'Save As',downloads)
    assert.equal(downloads.length,1)
    console.log(name,'PASS')
  }catch(e){console.log(name,'FAIL',e);await p?.shot('failure');process.exitCode=1}
  finally{await p?.context().close()}
}
await browser.close()
