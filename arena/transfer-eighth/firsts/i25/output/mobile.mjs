import {open,close,issues,root} from './lab.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=JSON.parse(fs.readFileSync('input/show.json'))
const tag=process.argv[2]
async function test(w,h){
 const p=await open(w,h)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:/preview/')).data)
 const tap=s=>p.tap(s)
 const key=k=>p.keyboard.press(k)
 const type=s=>p.keyboard.type(s)
 const edge=async(s,side)=>{
   const r=await p.locator(s).boundingBox()
   const x=side==='left'?r.x+5:r.x+r.width-5,y=r.y+r.height/2
   assert.ok(x>0&&x<w&&y>0&&y<h)
   await p.touchscreen.tap(x,y)
   console.log(w,'edge tap',s,side,x,y)
 }
 const shot=async name=>{await p.waitForTimeout(300);await p.screenshot({path:'output/'+name+'-'+w+'.png'})}
 const verify=async(id,called,message)=>{
   const d=await state()
   assert.equal(d.nextCueId,id);assert.deepEqual(d.calledCueIds,called)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
   console.log(w,message,id,called,d.history.length)
 }
 try{
 await p.goto(root);await p.waitForSelector('#editNext');await p.evaluate(()=>document.fonts.ready)
 const viewport=await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,devicePixelRatio,visualViewport.scale,navigator.maxTouchPoints,navigator.language])
 console.log(w,viewport)
 assert.deepEqual(viewport,[w,h,w,h,1,1,1,'en-US'])
 await tap('#go');await verify('C-002',['C-001'],'GO')
 await edge('#go','left');await verify('C-003',['C-001','C-002'],'GO')
 await edge('#go','right');await verify('C-004',['C-001','C-002','C-003'],'GO')
 await tap('#undo');await verify('C-003',['C-001','C-002'],'undo')
 await tap('#switchView');await tap('#search');await type('C-018')
 await tap('.row [data-jump="C-018"]')
 await verify('C-018',['C-001','C-002'],'jump')
 await shot('call')
 await tap('#editNext')
 await tap('#trigger');await key('Control+a');await type('Go on morning')
 await tap('#action');await key('Control+a');await type('Warm to 80%')
 await tap('#note');await key('Control+a');await type('Wait for G, "go"')
 await key('Enter');await p.keyboard.insertText('待全暗再降下。')
 await verify('C-018',['C-001','C-002'],'typing')
 await tap('#moveUp')
 if(w===320)await shot('correction')
 await edge('.primary','right')
 await verify('C-018',['C-001','C-002'],'move active')
 const revised=structuredClone(src.cues)
 Object.assign(revised[17],{trigger:'Go on morning',action:'Warm to 80%',note:'Wait for G, "go"\n待全暗再降下。'})
 revised.splice(16,0,revised.splice(17,1)[0])
 assert.deepEqual((await state()).cues,revised)
 await tap('#undo');assert.deepEqual((await state()).cues,src.cues)
 await tap('#redo');assert.deepEqual((await state()).cues,revised)
 await tap('#go');await verify('C-017',['C-001','C-002','C-018'],'GO after move')
 await p.reload();await p.waitForSelector('#editNext')
 await tap('#undo');await verify('C-018',['C-001','C-002'],'resume Undo')
 assert.deepEqual((await state()).cues,revised)
 await tap('#switchView');await tap('#search');await key('Control+a');await type('12')
 if(w===390)await shot('sheet')
 await tap('[data-filter="SND"]')
 await tap('.row [data-edit="C-017"]')
 await tap('#note');await key('Control+a');await type('go cancelled')
 await tap('.dialogBottom [data-close]')
 assert.deepEqual((await state()).cues,revised)
 await tap('#back')
 await tap('#go');await verify('C-017',['C-001','C-002','C-018'],'GO after filter')
 await tap('#fileButton')
 const download=p.waitForEvent('download')
 await tap('#download');const d=await download
 assert.deepEqual(JSON.parse(fs.readFileSync(await d.path())).cues,revised)
 console.log(w,'PASS touch correction, cancellation and complete download')
 }catch(e){await shot('failure-mobile-'+tag);console.error(w,e);process.exitCode=1}
}
try{await Promise.all([test(320,480),test(390,640)]);console.log('issues',issues);assert.deepEqual(issues,[])}finally{await close()}
