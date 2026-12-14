import {open,close,issues,root} from './lab.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=JSON.parse(fs.readFileSync('input/show.json'))
const tag=process.argv[2]
let p
const key=k=>p.keyboard.press(k)
const type=s=>p.keyboard.type(s)
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:/preview/')).data)
async function tabTo(selector,back=false){
  for(let i=0;i<90;i++){
    if(await p.evaluate(s=>document.activeElement?.matches(s),selector))return
    await key(back?'Shift+Tab':'Tab')
  }
  throw Error('Could not tab to '+selector)
}
async function activate(s,back=false){await tabTo(s,back);await key('Enter')}
async function find(id){
 await key('/')
 await key('Control+a')
 await type(id)
 assert.equal(await p.locator('.row').count(),1)
}
async function check(id,called,message){
 const current=await state()
 assert.equal(current.nextCueId,id);assert.deepEqual(current.calledCueIds,called)
 if(id){
   const c=current.cues.find(x=>x.id===id)
   assert.equal(await p.locator('.identity .cue').textContent(),c.department+' '+c.number)
 }
 console.log(message,JSON.stringify({next:id,called,history:current.history.length,redo:current.redoHistory.length}))
}
async function download(s,name){
 await activate('#fileButton',true)
 await tabTo(s)
 const file=p.waitForEvent('download')
 await key('Enter')
 const d=await file
 await d.saveAs('output/'+name)
 console.log('Downloaded',d.suggestedFilename(),name)
}
async function upload(file){
 await activate('#fileButton',true);await tabTo('#open')
 const selected=p.waitForEvent('filechooser')
 await key('Enter');await (await selected).setFiles(file)
}
async function launch(ctx){
 p=await open(1440,900,ctx);p.on('filechooser',()=>{});await p.goto(root)
 await p.waitForSelector('#editNext');await p.evaluate(()=>document.fonts.ready)
 console.log(await p.evaluate(()=>({size:[innerWidth,innerHeight],scale:visualViewport.scale,dpr:devicePixelRatio,touch:navigator.maxTouchPoints,locale:navigator.language,logo:document.images[0].naturalWidth})))
}
try{
 await launch()
 await check('C-001',[],'cold open')
 assert.deepEqual((await state()).cues,src.cues)
 await p.screenshot({path:'output/desk.png'})
 await tabTo('#go')
 await p.keyboard.down('Space');await p.keyboard.down('Space');await p.keyboard.up('Space')
 await check('C-002',['C-001'],'keyboard Space, held once')
 await activate('#undo',true)
 await check('C-001',[],'button undo')
 await key('Control+Shift+z');await check('C-002',['C-001'],'redo')
 await key('Control+z')
 await find('C-016')
 await activate('[data-jump="C-016"]')
 await check('C-016',[],'jump to LX 12')
 await key('Space');await check('C-017',['C-016'],'advance to SND 12 with rows filtered')
 await key('Control+z')
 await find('C-018')
 await activate('.row [data-edit="C-018"]')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'trigger')
 const trigger='Go on the last word',action='Glow to 42%, hold',note='Wait for "Go", après the line.\n待全暗再降下。\nSecond line, G 12.5'
 await key('Control+a');await type(trigger)
 await key('Tab');await key('Control+a');await type(action)
 await key('Tab');await key('Control+a');await p.keyboard.insertText(note)
 await key('End');await type(' go');await key('Control+z')
 assert.equal(await p.locator('#note').inputValue(),note)
 await key('Control+Shift+z')
 assert.equal(await p.locator('#note').inputValue(),note+' go')
 await key('Control+z')
 await check('C-016',[],'field typing, native text undo/redo')
 await p.reload();await p.waitForSelector('#editor[open]')
 assert.equal(await p.locator('#note').inputValue(),note)
 await activate('.primary')
 const edited=structuredClone(src.cues); Object.assign(edited[17],{trigger,action,note})
 assert.deepEqual((await state()).cues,edited)
 await check('C-016',[],'draft after reload, keyboard save')
 await key('Control+z');assert.deepEqual((await state()).cues,src.cues)
 await key('Control+Shift+z');assert.deepEqual((await state()).cues,edited)
 await activate('.row [data-edit="C-018"]')
 console.log(await p.evaluate(()=>[document.activeElement.id,document.querySelector("#editor").open,document.querySelector("#moveUp").disabled,getSelection().toString()]))
 await activate('#moveUp');await activate('.primary')
 const moved=structuredClone(edited)
 moved.splice(16,0,moved.splice(17,1)[0])
 assert.deepEqual((await state()).cues,moved)
 await check('C-016',[],'reordered C-018 with filter active')
 await key('Control+z');assert.deepEqual((await state()).cues,edited)
 await key('Control+Shift+z');assert.deepEqual((await state()).cues,moved)
 await key('g');await check('C-018',['C-016'],'advance in revised order')
 await key('g');await check('C-017',['C-016','C-018'],'call revised cue')
 const ctx=p.context(),prior=await state()
 await p.close();await launch(ctx)
 assert.deepEqual(await state(),prior)
 assert.equal(await p.locator('#search').inputValue(),'C-018')
 await download('#csv','sheet.csv')
 await download('#download','handoff.json')
 const json=JSON.parse(fs.readFileSync('output/handoff.json'))
 assert.deepEqual(json,prior);assert.deepEqual(json.cues,moved)
 console.log('Full ordered JSON matches all cues, show, calls and history; reopening in independent client')
 await launch()
 const before=await state()
 await upload({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"show":0}')})
 await p.waitForSelector('#fileError:not(:empty)')
 assert.deepEqual(await state(),before)
 await key('Escape')
 await upload('output/handoff.json')
 await p.waitForSelector('#files',{state:'hidden'})
 assert.deepEqual(await state(),prior)
 await key('Control+z')
 await check('C-018',['C-016'],'undo after transfer')
 assert.deepEqual((await state()).cues,moved)
 await p.screenshot({path:'output/received.png'})
 await key('Space')
 await check('C-017',['C-016','C-018'],'continue transferred show')
 await find('C-016');await activate('[data-jump="C-016"]');await key('g');await key('Control+z')
 await check('C-016',['C-016','C-018'],'undo repeated call keeps original check')
 await key('Control+z');await check('C-017',['C-016','C-018'],'undo jump')
 await find('C-024');await activate('[data-jump="C-024"]');await key('Space')
 await check(null,['C-016','C-018','C-024'],'end')
 assert.equal(await p.locator('#go').isDisabled(),true)
 await key('Control+z');await check('C-024',['C-016','C-018'],'undo last cue')
 await key('g');await key('Control+z')
 await download('#download','continued.json')
 const resumed=await state()
 await launch()
 await upload('output/continued.json');await p.waitForSelector('#files',{state:'hidden'})
 assert.deepEqual(await state(),resumed)
 await key('Control+Shift+z');await check(null,['C-016','C-018','C-024'],'redo after second transfer')
 assert.deepEqual(issues,[])
 console.log('PASS. No external requests or page errors.')
}catch(e){
 console.error(e,issues)
 await p?.screenshot({path:'output/failure-desktop-'+tag+'.png'})
 process.exitCode=1
}finally{await close()}
