const {here,source,snap,read,run}=require('./runner.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const trial=process.argv[2]||'responsive'
const data={draft:'# New heading\n\nFinal review.  \n',versions:Array.from({length:25},(_,i)=>({id:'item-'+i,name:'Approved',text:source.replace('18:00','18:'+String(i).padStart(2,'0'))}))}
const fixture={name:'review.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))}
async function importData(p){await p.click('#versionsbutton');await p.setInputFiles('#json-file',fixture);await p.click('#replace');assert.equal(await read(p),data.draft)}
const tapTarget=async(p,selector,edge=.5)=>p.evaluate(([s,dx])=>{const t=document.querySelector(s),r=t.getBoundingClientRect();const x=r.left+dx*r.width,y=r.top+r.height/2;return {s,x,y,hit:t.contains(document.elementFromPoint(x,y)),w:r.width,h:r.height}},[selector,edge])
const tap=async(p,s,edge=.5)=>{const b=await tapTarget(p,s,edge);assert.ok(b.hit,JSON.stringify(b));await p.touchscreen.tap(b.x,b.y);return b}
run(async({open})=>{
 for(const [w,h] of [[320,320],[390,480],[479,412],[480,412],[740,440],[741,440],[1024,620],[1025,620],[1366,768]]){
 const p=await open(w,h,w<=741)
 const toolbar=await p.evaluate(()=>({viewport:innerWidth,bar:document.querySelector('#navcontent').scrollWidth,height:document.querySelector('#in').getBoundingClientRect().height,preview:getComputedStyle(document.querySelector('#out')).visibility}))
 assert.equal(toolbar.viewport,w);assert.equal(toolbar.bar,w)
 await importData(p)
 await p.click('#versionsbutton')
 const b=await p.evaluate(()=>['#versions','#workbench','#version-list','#library','#comparison','#diff'].map(s=>{const n=document.querySelector(s);return [s,n.scrollWidth-n.clientWidth,n.clientHeight]}))
 console.log(w,h,JSON.stringify(toolbar),JSON.stringify(b))
 assert.ok(b.every(a=>a[1]<=1))
 if(w===320||w===741||w===390)await snap(p,trial+'-list-'+w)
 if(w===320){
   await p.setViewportSize({width:w,height:216})
   await tap(p,'#version-name');await p.keyboard.insertText('Approval for 18:01')
   assert.equal(await p.evaluate(()=>document.activeElement.id),'version-name')
   await snap(p,trial+'-reduced-height')
   console.log('Reduced-height tap',await tap(p,'#new-version button',.04))
   assert.equal(await p.locator('#version-list button').count(),26)
   await p.setViewportSize({width:w,height:h})
   await tap(p,'#version-name');await p.keyboard.insertText('Approval for 18:02')
   console.log('Right edge',await tap(p,'#new-version button',.96))
   assert.equal(await p.locator('#version-list button').count(),27)
   const cdp=await p.context().newCDPSession(p)
   const y=await p.evaluate(()=>document.querySelector('#version-list').getBoundingClientRect().bottom-12)
   for(let step=0;step<3;step++){
    for(let i=0;i<=8;i++){
     await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:160,y:y-10*i}]})
     await p.waitForTimeout(23)
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await p.waitForTimeout(360)
   }
   const visible=async()=>p.evaluate(()=>{const list=document.getElementById('version-list'),{top,bottom}=list.getBoundingClientRect(),btn=[...list.children].find(x=>{const r=x.getBoundingClientRect();return r.top>=top&&r.bottom<=bottom});if(!btn)return null;const r=btn.getBoundingClientRect();return {scroll:list.scrollTop,id:btn.dataset.id,num:btn.querySelector('.serial').textContent,x:r.left+90,y:r.top+r.height/2}})
   const before=await visible();console.log('After user scroll',before);assert.ok(before.scroll>0)
   await p.touchscreen.tap(before.x,before.y)
   await snap(p,trial+'-detail')
   await tap(p,'#back-to-list')
   const after=await visible();console.log('After return',after)
   assert.equal(after.id,before.id)
   await p.touchscreen.tap(before.x,before.y)
   assert.ok((await p.innerText('#selected-name')).startsWith(before.num+' '))
   await tap(p,'#restore')
   const draft=await read(p);assert.equal(draft,data.versions.find(v=>v.id===before.id).text)
   await tap(p,'#revert');assert.equal(await read(p),data.draft)
   await tap(p,'#morebutton');await tap(p,'#nightbutton')
   await tap(p,'#morebutton');await tap(p,'#spellbutton')
   await tap(p,'#readbutton')
   assert.equal(await p.isVisible('#out'),true)
   await snap(p,trial+'-reading')
   await tap(p,'#readbutton');assert.equal(await p.isVisible('#in'),true)
   console.log('Touch scroll, return, first ordinary tap, restore, undo, modes: PASS')
 }
 if(w===741){
   await p.click('#version-list button:nth-child(4)')
   await p.fill('#version-name','Pending value 1234')
   const title=await p.innerText('#selected-name')
   await p.setViewportSize({width:320,height:380})
   assert.equal(await p.innerText('#selected-name'),title)
   await p.tap('#back-to-list')
   assert.equal(await p.inputValue('#version-name'),'Pending value 1234')
   await p.setViewportSize({width:900,height:525})
   assert.equal(await p.innerText('#selected-name'),title)
   assert.equal(await p.inputValue('#version-name'),'Pending value 1234')
   console.log('Resize retained selection and name')
 }
 await p.context().close()
 }
}).catch(e=>{console.error(e);process.exitCode=1})
