const fs=require('node:fs'),cp=require('node:child_process')
const input=require('../input/show.json')
const note='\nLine one, "hold"\n\n全暗再降下。 après  \n'
const patched={trigger:'The bridge glows',action:'Gold crossfade over 9 seconds',note}
const expected=input.cues.map(c=>c.id==='C-018'?{...c,...patched}:c)
expected.splice(15,0,...expected.splice(17,1))
let failed=0
require('./runner.cjs')(async({context,dims,getSaved,ready,assert})=>{
 for(const dim of dims){
 const width=dim[0],mobile=width<800
 const original=await context(dim)
 let p=original.p
 let second
 const key=k=>p.keyboard.press(k)
 const tap=async (id,innerEdge=false)=>{
   const loc=p.locator(id)
   if(mobile){
     if(innerEdge) await loc.tap({position:{x:4,y:6}})
     else await loc.tap()
   } else {
     for(let i=0;i<80;i++) {
       if(await loc.evaluate(el=>el===document.activeElement))return key('Enter')
       await key('Tab')
     }
     throw Error('Tab order never reached '+id)
   }
 }
 const sheet=async()=>{if(mobile && await p.isVisible('#sheetButton'))await tap('#sheetButton')}
 const choose=async id=>{await sheet();await tap('[data-next="'+id+'"]')}
 const val=async id=>p.inputValue('#'+id)
 const title=()=>p.locator('#active h2').innerText()
 const editText=async (id,v)=>{
   if(mobile)await p.tap('#'+id)
   else {
     for(let i=0;i<16;i++){if(await p.locator('#'+id).evaluate(el=>el===document.activeElement)) break;await key('Tab')}
     assert.equal(await p.evaluate(()=>document.activeElement.id),id)
   }
   await key('Control+a')
   if(id==='note')await p.keyboard.insertText(v)
   else await p.keyboard.type(v)
   assert.equal(await val(id),v)
 }
 const file=async ext=>{
   await tap('#files')
   const [dl]=await Promise.all([p.waitForEvent('download'),tap(ext==='json'?'#download':'#csv')])
   const path='output/show-'+width+'.'+ext
   await dl.saveAs(path)
   return path
 }
 const getFiles=async ()=>(await getSaved(p)).cues
 const go=async()=>mobile?tap('#go',true):key('g')
 const undo=async()=>mobile?tap('#undo'):key('Control+z')
 const redo=async()=>mobile?tap('#redo'):key('Control+Shift+z')
 try {
   console.log(width,await p.evaluate(()=>[innerWidth,innerHeight,navigator.language,devicePixelRatio,navigator.maxTouchPoints]))
   assert.deepEqual(await getSaved(p),input)
   await go()
   assert.equal(await title(),'SND 1')
   await undo()
   assert.equal(await title(),'LX 1')
   await redo()
   assert.equal(await title(),'SND 1')
   if(!mobile){
     await p.keyboard.down('g');await p.keyboard.down('g');await p.keyboard.up('g')
     assert.equal(await title(),'LX 2')
     await undo()
   }
   console.log(width,'GO and undo, redo passed')
   await sheet()
   await editText('search','g settings')
   assert.deepEqual((await getSaved(p)).calledCueIds,['C-001'])
   await editText('search','12')
   assert.equal(await p.locator('.row').count(),4)
   await choose('C-018')
   assert.equal(await title(),'LX 12.5')
   assert.deepEqual((await getSaved(p)).calledCueIds,['C-001'])
   assert.ok((await p.locator('#coming').innerText()).includes('Actor sits'))
   await tap('#activeEdit')
   for(const [f,v] of Object.entries(patched)) await editText(f,v)
   assert.equal((await getSaved(p)).nextCueId,'C-018')
   if(!mobile){
     await key('Escape');await tap('#activeEdit')
     assert.equal(await val('note'),note)
   }
   await tap('.apply',true)
   assert.deepEqual((await getFiles())[17],expected[15])
   await undo()
   assert.deepEqual(await getFiles(),input.cues)
   await redo()
   await tap('#activeEdit')
   assert.equal(await val('note'),note)
   await tap('#up');await tap('#up')
   assert.equal(await val('position'),'15')
   await tap('.apply')
   assert.deepEqual(await getFiles(),expected)
   assert.equal((await getSaved(p)).nextCueId,'C-018')
   assert.ok((await p.locator('#coming').innerText()).includes('Hand leaves the rail'))
   await undo()
   assert.deepEqual((await getFiles())[17],expected[15])
   await redo()
   await tap('#activeEdit')
   await tap('.apply')
   assert.equal((await getSaved(p)).history.at(-1).label,'move LX 12.5')
   console.log(width,'jump, correction incl multiline, undo, redo, move, identity, unchanged save passed')
   await sheet()
   if(mobile) {
     await p.tap('#department')
     await key('Escape')
     await p.selectOption('#department','SND')
   } else {
     await editText('search','12')
     await key('Tab')
     await key('s')
     await key('Tab')
   }
   assert.equal(await p.locator('.row').count(),2)
   assert.equal((await getSaved(p)).nextCueId,'C-018')
   if(mobile)await tap('#back')
   await go()
   assert.equal(await title(),'LX 12')
   const current=await getSaved(p)
   assert.deepEqual(current.calledCueIds,['C-001','C-018'])
   assert.equal(current.nextCueId,'C-016')
   assert.deepEqual(current.cues,expected)
   const jsonPath=await file('json')
   const exported=JSON.parse(fs.readFileSync(jsonPath,'utf8'))
   assert.deepEqual(current,exported)
   const csvPath=await file('csv')
   const csv=JSON.parse(cp.execFileSync('python3',['-c','import csv,json,sys;print(json.dumps(list(csv.DictReader(open(sys.argv[1],newline="",encoding="utf-8")))))',csvPath],{encoding:'utf8'}))
   assert.deepEqual(csv,expected)
   console.log(width,'filtered native JSON + CSV downloads match all 24 complete records')
   await p.close()
   p=await original.page()
   assert.deepEqual(await getSaved(p),current)
   assert.equal(await title(),'LX 12')
   await undo()
   assert.equal(await title(),'LX 12.5')
   await p.reload();await ready(p);await redo()
   assert.deepEqual((await getSaved(p)).calledCueIds,current.calledCueIds)
   console.log(width,'page close/open and redo after reload passed')
   second=await context(dim);p=second.p
   await tap('#files')
   await p.setInputFiles('#pick',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')})
   await p.locator('#fileError').waitFor({state:'visible'})
   assert.deepEqual(await getSaved(p),input)
   const [chooser]=await Promise.all([p.waitForEvent('filechooser'),tap('#open')])
   await chooser.setFiles(jsonPath)
   await p.locator('#fileMenu').waitFor({state:'hidden'})
   assert.deepEqual(await getSaved(p),current)
   await undo()
   assert.equal(await title(),'LX 12.5')
   assert.deepEqual((await getSaved(p)).calledCueIds,['C-001'])
   assert.deepEqual(await getFiles(),expected)
   await go();await go()
   assert.equal(await title(),'SND 12')
   assert.deepEqual((await getSaved(p)).calledCueIds,['C-001','C-018','C-016'])
   if(width===1440)await p.screenshot({path:'output/handoff.png'})
   console.log(width,'bad file recovery, import to fresh context, undo then continue passed')
   await choose('C-024')
   assert.equal(await title(),'SND 21')
   await go();assert.ok(await p.isDisabled('#go'))
   await undo()
   assert.equal(await title(),'SND 21')
   await go()
   await tap('#first')
   assert.equal(await title(),'LX 1')
   await go();await undo()
   assert.deepEqual((await getSaved(p)).calledCueIds,['C-001','C-018','C-016','C-024'])
   await sheet()
   await tap('[data-row="C-024"] [data-edit]')
   await editText('note','Edge cue g\n' +note)
   await tap('.apply',true)
   assert.equal((await getFiles()).at(-1).note,'Edge cue g\n'+note)
   if(mobile)await tap('#sheetUndo');else await undo()
   assert.deepEqual(await getFiles(),expected)
   console.log(width,'end of show, repeat previous call, undo and last-row edit all passed')
 } catch(e) {
   console.log('FAILED',width,e.stack)
   if (!p.isClosed()){
    console.log('focus',await p.evaluate(()=>document.activeElement?.outerHTML.slice(0,180)))
    if(!fs.existsSync('output/failure'+width+'.png'))await p.screenshot({path:'output/failure'+width+'.png'})
   }
   failed++
 } finally {await original.c.close();if(second)await second.c.close()}
 }
 if(failed)process.exitCode=1
})
