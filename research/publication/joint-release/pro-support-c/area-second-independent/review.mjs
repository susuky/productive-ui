import {open,browser,server,done,work,origin} from '../../../scripts/work-products/helpers.mjs'
import {writeFile,readFile} from 'node:fs/promises'

const report={scope:'Area Studio independent adjacent-workflow review',viewports:{desktop:[1440,900],phone:[390,568]},observations:[],findings:[],errors:[]}
let shot=0
async function saveReport(){await writeFile(work+'/observations.json',JSON.stringify(report,null,2))}
async function state(p){
 return p.evaluate(()=>({
  shape:document.querySelector('#task').selectedOptions[0].textContent,
  mode:document.querySelector('#cut').getAttribute('aria-pressed')==='true'?'cut':'move',
  help:document.querySelector('#help').textContent,
  result:document.querySelector('#result').textContent,
  summary:document.querySelector('#summary').textContent,
  steps:[...document.querySelectorAll('#steps li')].map(x=>x.textContent),
  polygons:[...document.querySelectorAll('#board polygon')].map(x=>x.getAttribute('points')),
  overlayLines:document.querySelectorAll('#board > line').length,
  overlayDots:document.querySelectorAll('#board > circle').length,
  guess:document.querySelector('#guess').value,
  note:document.querySelector('#note').value,
  saved:document.querySelector('#saved').textContent,
  undoDisabled:document.querySelector('#undo').disabled,
  notebook:JSON.parse(localStorage.getItem('area-studio.notebook')),
  overflow:document.documentElement.scrollWidth-innerWidth
 }))
}
async function record(label,p){const s=await state(p);report.observations.push({label,state:s});console.log(label,JSON.stringify(s));await saveReport();return s}
async function photo(p,name){const path=work+'/'+name+'.jpg';await p.screenshot({path,type:'jpeg',quality:82});return path}
function verify(label,condition,actual){report.observations.push({label,pass:!!condition,actual});console.log(condition?'PASS':'FAIL',label,JSON.stringify(actual));return !!condition}
function finding(id,title,steps,expected,actual,evidence){report.findings.push({id,title,steps,expected,actual,evidence});console.log('FINDING',id,title);return saveReport()}
async function xy(p,x,y){return p.locator('#board').evaluate((el,[x,y])=>{const point=new DOMPoint(x,y).matrixTransform(el.getScreenCTM());return {x:point.x,y:point.y}},[x,y])}
async function tap(p,x,y){const at=await xy(p,x,y);await p.mouse.click(at.x,at.y)}
async function startDrag(p,a,b){await p.locator('#board').scrollIntoViewIfNeeded();const x=await xy(p,...a),y=await xy(p,...b);await p.mouse.move(x.x,x.y);await p.mouse.down();await p.mouse.move(y.x,y.y,{steps:6})}
async function drag(p,a,b){await startDrag(p,a,b);await p.mouse.up()}
async function group(label,fn,width=1440,height=900){
 const p=await open('area-studio',width,height)
 try{await fn(p)}catch(e){report.errors.push({label,message:e.stack});console.log('ERROR',label,e.stack);await photo(p,label+'-unexpected-error')}
 finally{await p.context().close();await saveReport()}
}
try{
 await group('reset-pending-cut',async p=>{
  await photo(p,'desktop-initial')
  await tap(p,4,2)
  await record('Fresh shape after first cut endpoint',p)
  await p.locator('#reset').click()
  const reset=await record('Reset after first cut endpoint',p)
  const before=await photo(p,'reset-still-pending')
  await tap(p,4,7)
  const after=await record('First board tap after Reset',p)
  const proof=await photo(p,'reset-next-tap-completes-stale-cut')
  if(after.polygons.length!==1||after.summary!=='My steps (0)'){
   await finding('A2-RESET-PENDING','Reset retains an unfinished cut on an otherwise empty notebook',
    ['Open a fresh parallelogram notebook.','Tap grid point (4, 2) once.','Choose Reset.','Tap (4, 7) once.'],
    'Reset cancels the unfinished cut; the next single tap starts a fresh cut and records no construction step.',
    {afterReset:reset,afterNextTap:after},[before,proof])
  }else verify('Reset cancels unfinished initial cut',true,after)
 })
 await group('pointer-keyboard',async p=>{
  await startDrag(p,[4,2],[4,7])
  await p.keyboard.press('Escape')
  await p.mouse.up()
  const cancelled=await record('Escape during held cut, after mouse release',p)
  verify('Escape cancels held cut',cancelled.polygons.length===1&&cancelled.summary==='My steps (0)'&&cancelled.overlayLines===0,cancelled)
  await drag(p,[4,2],[4,7])
  const first=await record('Next cut after Escape',p)
  verify('Next cut after Escape saves one step',first.polygons.length===2&&first.summary==='My steps (1)',first)
  const cutPolygons=first.polygons
  await startDrag(p,[3,6],[3,7])
  await p.keyboard.press('Escape')
  await p.mouse.up()
  const moveCancel=await record('Escape during held piece move',p)
  verify('Escape restores held move and leaves cut saved',JSON.stringify(moveCancel.polygons)===JSON.stringify(cutPolygons)&&moveCancel.summary==='My steps (1)',moveCancel)
  await drag(p,[3,6],[10,6])
  const solved=await record('Next move after cancellation solves rectangle',p)
  verify('Next move after Escape succeeds',solved.result==='Rectangle complete'&&solved.summary==='My steps (2)',solved)
  await startDrag(p,[10,6],[10,7])
  await p.keyboard.press('Control+z')
  await p.mouse.up()
  const undone=await record('Ctrl+Z during held move then mouse release',p)
  verify('Undo during held move removes last saved move once',undone.summary==='My steps (1)'&&JSON.stringify(undone.polygons)===JSON.stringify(cutPolygons),undone)
  await drag(p,[3,6],[10,6])
  const next=await record('Next move after held-drag Undo',p)
  verify('Next action after held-drag Undo succeeds',next.result==='Rectangle complete'&&next.summary==='My steps (2)',next)
  await p.locator('#reset').click()
  await p.locator('#undo').click()
  const restored=await record('Reset then Undo restores completed rectangle',p)
  verify('Reset Undo restores saved construction',restored.result==='Rectangle complete'&&restored.summary==='My steps (2)',restored)
 })
 await group('enter-during-cut',async p=>{
  await startDrag(p,[4,2],[4,7])
  await p.keyboard.press('Enter')
  await record('Enter while held cut before mouse release',p)
  await p.mouse.up()
  const after=await record('Enter-completed cut after mouse release',p)
  const proof=await photo(p,'enter-cut-leaves-phantom-endpoint')
  if(after.mode==='move'&&after.overlayLines>0&&after.help.includes('Choose the other end')){
   await finding('A2-ENTER-RELEASE','Completing a held cut with Enter leaves a new phantom cut endpoint on release',
    ['Open a fresh parallelogram.','Press and hold at (4, 2), drag to (4, 7).','While still holding the mouse, press Enter to finish the cut.','Release the mouse at (4, 7).'],
    'The finished cut leaves Move mode ready to move B; no unfinished cutting endpoint or cut guidance remains.',
    after,[proof])
  }else verify('Enter-completed held cut leaves ready Move state',true,after)
  await drag(p,[3,6],[10,6])
  const next=await record('Move immediately following Enter-completed held cut',p)
  verify('Next piece drag after Enter release can solve',next.result==='Rectangle complete'&&next.summary==='My steps (2)',next)
  await p.locator('#undo').click()
  await startDrag(p,[3,6],[3,7])
  await p.keyboard.press('ArrowDown')
  const keyboard=await record('ArrowDown during held one-square-down move',p)
  await p.keyboard.press('Escape')
  await p.mouse.up()
  const cancelled=await record('Escape after ArrowDown in same held move',p)
  const proof2=await photo(p,'arrow-during-drag-persists-after-escape')
  verify('Observed keyboard action during held move persists after Escape',cancelled.summary==='My steps (2)',{beforeCancel:keyboard,afterCancel:cancelled,evidence:proof2})
 })
 await group('notebooks',async p=>{
  await drag(p,[4,2],[4,7])
  await drag(p,[3,6],[10,6])
  await p.locator('#guess').fill('35')
  await p.locator('#note').fill('Parallelogram: every original piece covers the 7 by 5 rectangle once.')
  await p.locator('#answer button').click()
  verify('Parallelogram answer check',await p.locator('#reply').textContent()==='Correct! 7 × 5 = 35 square units. The same pieces fill the rectangle.',await p.locator('#reply').textContent())
  await p.locator('#task').selectOption('1')
  await p.locator('#board').focus()
  for(let i=0;i<3;i++)await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  for(let i=0;i<4;i++)await p.keyboard.press('ArrowRight')
  await p.keyboard.press('Enter')
  await p.locator('#turn').click()
  await drag(p,[5,3],[9,6])
  await p.locator('#guess').fill('24')
  await p.locator('#note').fill('Triangle: keep base 8 and halve height to 3.')
  const tri=await record('Triangle solved using keyboard cut, turn and drag',p)
  verify('Triangle keyboard cut then piece completion',tri.result==='Rectangle complete'&&tri.summary==='My steps (3)',tri)
  await p.locator('#files').click()
  const downloadWait=p.waitForEvent('download')
  await p.locator('#transfer').click()
  const download=await downloadWait
  await download.saveAs(work+'/triangle-independent.json')
  const exported=JSON.parse(await readFile(work+'/triangle-independent.json','utf8'))
  verify('Triangle JSON contains current shape construction answer and note',exported.task===1&&exported.actions.length===3&&exported.guess==='24'&&exported.note===tri.note,exported)
  await p.locator('#task').selectOption('2')
  await drag(p,[3,4],[3,6])
  await p.locator('#cut').click()
  await drag(p,[9,4],[9,6])
  for(const id of [1,2]){
   await p.locator('[data-piece="'+id+'"]').click()
   await p.locator('#turn').click()
   await p.locator('[data-dy="-1"]').click()
   await p.locator('[data-dy="-1"]').click()
   await p.locator(id===1?'[data-dx="1"]':'[data-dx="-1"]').click()
  }
  await p.locator('#guess').fill('24')
  await p.locator('#note').fill('Trapezoid: average base is 6 and height is 4.')
  const trapezoid=await record('Trapezoid solved with two cuts and two turned corners',p)
  verify('Trapezoid complete',trapezoid.result==='Rectangle complete'&&trapezoid.summary==='My steps (10)',trapezoid)
  const expected=trapezoid.notebook.pages
  for(let i=0;i<3;i++){
   await p.locator('#task').selectOption(String(i))
   await p.reload()
   const s=await record('Shape '+i+' restored after switch and reload',p)
   verify('Shape '+i+' separate notebook persistence',s.note===expected[i].note&&s.guess===expected[i].guess&&s.summary==='My steps ('+expected[i].actions.length+')'&&s.result==='Rectangle complete',s)
  }
  await p.locator('#task').selectOption('0')
  const second=await p.context().newPage()
  await second.goto(origin+'/apps/area-studio/?shape=triangle')
  await second.locator('#note').fill('Triangle: revised in another lesson tab.')
  await p.locator('#note').fill('Parallelogram: revised in the original lesson tab.')
  await p.locator('#task').selectOption('1')
  const across=await record('Other shape saved in another tab then current tab saved',p)
  verify('Saving one shape preserves another tab shape edit',across.note==='Triangle: revised in another lesson tab.',across)
  await second.close()
  await p.locator('#task').selectOption('0')
  const beforeImport=await state(p)
  const confirmWait=p.waitForEvent('dialog')
  p.once('dialog',dialog=>dialog.dismiss())
  await p.locator('#files').click()
  const chooserWait=p.waitForEvent('filechooser')
  await p.locator('#restore').click()
  const chooser=await chooserWait
  await chooser.setFiles(work+'/triangle-independent.json')
  await confirmWait
  await p.waitForFunction(()=>document.querySelector('#load').value==='')
  const afterImport=await record('Cancel replacing an existing triangle notebook',p)
  verify('Cancel JSON replacement preserves active and other notebooks',JSON.stringify(beforeImport.notebook)===JSON.stringify(afterImport.notebook)&&afterImport.shape==='Parallelogram',afterImport)
  await photo(p,'desktop-completed-notebook')
  report.transferExpected=exported
 })
 await group('phone-transfer',async p=>{
  await p.locator('#files').click()
  const chooserWait=p.waitForEvent('filechooser')
  await p.locator('#restore').click()
  const chooser=await chooserWait
  await chooser.setFiles(work+'/triangle-independent.json')
  await p.waitForFunction(()=>document.querySelector('#task').value==='1')
  await p.reload()
  const restored=await record('390 x 568 fresh phone context imports and reopens triangle JSON',p)
  const expected=report.transferExpected
  verify('Fresh context JSON replay restores triangle',restored.shape==='Triangle'&&restored.result==='Rectangle complete'&&restored.summary==='My steps (3)'&&restored.note===expected.note&&restored.guess===expected.guess,restored)
  verify('Short phone no horizontal overflow',restored.overflow===0,restored.overflow)
  await p.evaluate(()=>scrollTo(0,0))
  await photo(p,'phone-restored-board')
  await p.locator('#note').scrollIntoViewIfNeeded()
  await photo(p,'phone-restored-notebook')
  await p.locator('#task').selectOption('0')
  await p.locator('#board').scrollIntoViewIfNeeded()
  const a=await xy(p,4,2),b=await xy(p,4,7)
  await p.touchscreen.tap(a.x,a.y)
  await p.touchscreen.tap(b.x,b.y)
  const cut=await record('Phone two-touch cut after imported other shape',p)
  verify('Phone touch starts next shape independently',cut.polygons.length===2&&cut.summary==='My steps (1)'&&cut.guess===''&&cut.note==='',cut)
  await p.locator('#task').selectOption('1')
  const retained=await state(p)
  verify('Phone switching back retains imported construction',retained.result==='Rectangle complete'&&retained.note===expected.note&&retained.summary==='My steps (3)',retained)
 })
}finally{
 try{await done()}catch(e){report.errors.push({label:'cleanup-or-pageerror',message:e.stack})}
 report.cleanup={browserConnected:browser.isConnected(),serverListening:server.listening}
 await saveReport()
 console.log('REVIEW_FINAL',JSON.stringify({findings:report.findings.map(f=>({id:f.id,title:f.title})),errors:report.errors,checks:report.observations.filter(o=>'pass' in o).map(o=>({label:o.label,pass:o.pass})),cleanup:report.cleanup}))
 process.exitCode=report.findings.length||report.errors.length||report.observations.some(o=>o.pass===false)?1:0
}
