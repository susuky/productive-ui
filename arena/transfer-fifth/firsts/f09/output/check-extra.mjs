import {start,browser} from './browser.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const prefix=process.argv[2]||'extra'
async function extra(w,h) {
  const name=prefix+w, mobile=w<600
  let p
  try {
    p=await start(w,h,name)
    await p.open()
    await p.hit(78,75)
    const act=id=>p.press('#palette #'+id)
    const colors=p.locator('#palette #rows input[type=text]')
    const nameField=p.locator('#palette #name')
    async function audit(state){
      const result=await p.evaluate(auditInterface,{root:'#tools_bottom'})
      const adapted=new Function('return '+auditInterface.toString().replace('const host = document.querySelector(root);','const host = document.querySelector("#palette").shadowRoot.querySelector(root);'))()
      const surface=await p.evaluate(adapted,{root:'#palette_popup'})
      const axe=await new AxeBuilder({page:p}).include('#palette').analyze()
      const violations=axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])
      console.log(name,state,'audit',result.findings.length,surface.observed,surface.findings.map(f=>f.rule).slice(0,12),'axe',violations.map(v=>v[0]))
      await fs.writeFile('output/'+name+'-'+state+'.json',JSON.stringify({result,surface,violations},null,2))
    }
    if(!mobile){
      await p.locator('#palette #toggle').focus()
      await p.keyboard.press('Enter')
      await p.keyboard.press('Tab')
      console.log('tab landed',await p.evaluate(()=>document.querySelector('#palette').shadowRoot.activeElement?.id))
      await p.keyboard.press('Enter')
    }else{
      await p.press('#palette #toggle',{position:{x:5,y:16}})
      await act('new')
    }
    await nameField.fill('Blue')
    await colors.first().fill('#Z19')
    await act('save')
    assert.match(await p.locator('#palette #error').textContent(),/hex/)
    await colors.first().fill('#148')
    await act('append')
    await colors.last().fill('#EB6910')
    await p.press('#palette .row:last-child [aria-label="Move color up"]')
    await p.evaluate(()=>{window.restoreStorage=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='svgedit.palettes')throw new DOMException('Quota exceeded','QuotaExceededError');window.restoreStorage.call(this,k,v)}})
    await act('save')
    assert.match(await p.locator('#palette #error').textContent(),/Could not save/)
    await p.shot('write-failed')
    await p.evaluate(()=>{Storage.prototype.setItem=window.restoreStorage})
    await audit('form')
    for (const [label,factor] of [['large',2],['fixed',{factor:2,includeRoot:false}]]){
      await p.evaluate(enlargeText,factor)
      await p.shot(label)
      await p.evaluate(restoreText)
    }
    await act('save')
    assert.equal(await p.locator('#palette #active').textContent(),'Blue')
    await audit('saved')
    await act('new')
    await nameField.fill('Red')
    await colors.first().fill('#c82d31')
    await act('save')
    await p.locator('#palette #choice').selectOption({label:'Blue'})
    await p.press('#palette #swatches [data-rgb="#EB6910"]')
    assert.equal((await p.paint()).paint[0][0],'#EB6910')
    if(!mobile){
      const quick=p.locator('#palette #js-se-palette [data-rgb="#114488"]')
      await quick.focus()
      await p.keyboard.press('Shift+Enter')
      assert.equal((await p.paint()).paint[0][0],'#EB6910')
      assert.equal(await p.locator('#mainsail').getAttribute('stroke'),'#114488')
      await p.keyboard.press('Control+z')
      assert.equal(await p.locator('#mainsail').getAttribute('stroke'),'#173949')
      await p.keyboard.press('Control+y')
      assert.equal(await p.locator('#mainsail').getAttribute('stroke'),'#114488')
    }else {
      await p.press('#toggle_paint')
      assert(await p.locator('#zoom').isVisible())
      await p.shot('tools')
      await p.press('#toggle_paint')
    }
    await act('toggle')
    await p.locator('#palette #file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"name":"Hi","colors":["red"]}')})
    await p.locator('#palette #error').waitFor()
    assert.equal(await p.locator('#palette #active').textContent(),'Blue')
    await act('edit')
    await act('remove')
    await act('keep')
    await act('remove')
    await act('delete')
    assert.equal(await p.locator('#palette #choice option').count(),2)
    await act('close')
    await p.press('#tool_line')
    const box=await p.locator('#svgcontent').boundingBox()
    const x=box.x+20,y=box.y+60
    if(!mobile){
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+65,y+50,{steps:4});await p.mouse.up()
    }else {
      const c=await p.context().newCDPSession(p)
      for (const [type,i] of [['touchStart',0],['touchMove',1],['touchMove',2],['touchEnd',3]]) await c.send('Input.dispatchTouchEvent',{type,touchPoints:i<3?[{x:x+i*30,y:y+i*25}]:[]})
    }
    assert.equal(await p.locator('#svgcontent line').count(),1)
    await p.shot('line')
    console.log(name,'EXTRAS PASS')
  } catch(e){console.log(name,'FAIL',e);try{await p?.shot('failure')}catch{} process.exitCode=1}
  finally{await p?.context().close()}
}
await Promise.all([[320,480],[1280,800]].map(d=>extra(...d)))
await browser.close()
