import {open,browser,server,done,work} from '../../../scripts/work-products/helpers.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const report={reason:'Correct only the missing 390 x 568 / hasTouch arguments in the initial independent review. Initial artifacts and error remain unchanged.',observations:[],errors:[]}
async function record(label,p){
 const s=await p.evaluate(()=>({viewport:[innerWidth,innerHeight],touchPoints:navigator.maxTouchPoints,shape:document.querySelector('#task').selectedOptions[0].textContent,result:document.querySelector('#result').textContent,summary:document.querySelector('#summary').textContent,help:document.querySelector('#help').textContent,note:document.querySelector('#note').value,guess:document.querySelector('#guess').value,polygons:[...document.querySelectorAll('#board polygon')].map(x=>x.getAttribute('points')),notebook:JSON.parse(localStorage.getItem('area-studio.notebook')),overflow:document.documentElement.scrollWidth-innerWidth}))
 report.observations.push({label,state:s});console.log(label,JSON.stringify(s));return s
}
async function xy(p,x,y){return p.locator('#board').evaluate((el,[x,y])=>{const pt=new DOMPoint(x,y).matrixTransform(el.getScreenCTM());return {x:pt.x,y:pt.y}},[x,y])}
try{
 const expected=JSON.parse(await readFile(work+'/triangle-independent.json','utf8'))
 const p=await open('area-studio',390,568)
 await p.locator('#files').tap()
 const chooserWait=p.waitForEvent('filechooser')
 await p.locator('#restore').tap()
 const chooser=await chooserWait
 await chooser.setFiles(work+'/triangle-independent.json')
 await p.waitForFunction(()=>document.querySelector('#task').value==='1')
 await p.reload()
 const restored=await record('Actual short phone imports and reopens triangle',p)
 assert.deepEqual(restored.viewport,[390,568])
 assert(restored.touchPoints>0)
 assert.equal(restored.result,'Rectangle complete')
 assert.equal(restored.summary,'My steps (3)')
 assert.equal(restored.note,expected.note)
 assert.equal(restored.guess,expected.guess)
 assert.equal(restored.overflow,0)
 await p.evaluate(()=>scrollTo(0,0))
 await p.screenshot({path:work+'/phone-390x568-board.jpg',type:'jpeg',quality:82})
 await p.locator('#note').scrollIntoViewIfNeeded()
 await p.screenshot({path:work+'/phone-390x568-notebook.jpg',type:'jpeg',quality:82})
 await p.locator('#task').selectOption('0')
 await p.locator('#board').scrollIntoViewIfNeeded()
 const a=await xy(p,4,2),b=await xy(p,4,7)
 await p.touchscreen.tap(a.x,a.y)
 await p.touchscreen.tap(b.x,b.y)
 const cut=await record('Phone two-touch cut of another shape',p)
 assert.equal(cut.polygons.length,2)
 assert.equal(cut.summary,'My steps (1)')
 assert.equal(cut.note,'')
 assert.equal(cut.guess,'')
 for(let i=0;i<7;i++)await p.locator('[data-dx="1"]').tap()
 const completed=await record('Phone seven arrow taps carry B across overlap and finish',p)
 assert.equal(completed.result,'Rectangle complete')
 assert.equal(completed.summary,'My steps (2)')
 await p.locator('#undo').tap()
 const undone=await record('Phone Undo recovers cut before move',p)
 assert.equal(undone.summary,'My steps (1)')
 assert.equal(undone.result,'2 pieces · Area preserved')
 await p.locator('#task').selectOption('1')
 const other=await record('Phone switch back retains imported triangle',p)
 assert.equal(other.result,'Rectangle complete')
 assert.equal(other.summary,'My steps (3)')
 assert.equal(other.note,expected.note)
 await p.locator('#note').fill('Triangle phone continuation: 8 by 3 equals 24.')
 await p.reload()
 const edited=await record('Phone note edit persists through reload',p)
 assert.equal(edited.note,'Triangle phone continuation: 8 by 3 equals 24.')
 assert.equal(edited.result,'Rectangle complete')
 report.pass=true
 await p.context().close()
}catch(e){report.errors.push(e.stack);report.pass=false;console.log('ERROR',e.stack)}
finally{
 try{await done()}catch(e){report.errors.push(e.stack);report.pass=false}
 report.cleanup={browserConnected:browser.isConnected(),serverListening:server.listening}
 await writeFile(work+'/phone-corrected-observations.json',JSON.stringify(report,null,2))
 console.log('PHONE_FINAL',JSON.stringify({pass:report.pass,errors:report.errors,cleanup:report.cleanup}))
 process.exitCode=report.pass?0:1
}
