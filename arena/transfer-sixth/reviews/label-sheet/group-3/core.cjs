const {main,ROOT,path,save,fs}=require('./lib.cjs')
async function drag(t,selector,dx,dy) {
 const {q,p,mobile,act,context}=t
 const r=await q(selector).boundingBox()
 const x=r.x+r.width/2,y=r.y+r.height/2
 const target=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[data-id]')?.dataset.id,[x,y])
 act(['drag',target,x,y,dx,dy,mobile?'touch':'mouse'])
 if (mobile){
  const c=await context.newCDPSession(p)
  const touch=(type,i)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx*i/8,y:y+dy*i/8,id:1}]})
  await touch('touchStart',0)
  for(let i=1;i<=8;i++){await touch('touchMove',i);await p.waitForTimeout(18)}
  await touch('touchEnd',8);await c.detach()
 } else {
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:8});await p.mouse.up()
 }
}
async function typeText(t,text) {
 const {mobile,alias,q,hit,act,press}=t
 const opener=({Y17:'#edit-words',Y33:'#toggle'})[alias]||'#mode'
 if(mobile)await hit(opener)
 await hit('#text')
 act(['type','text',text]);await q('#text').fill(text)
 if(mobile)await hit(alias==='Y17'?'#done':opener);else await press('Tab')
}
async function tabTo(t,s) {
 for(let i=0;i<48;i++) {
  if(await t.q(s).evaluate(e=>document.activeElement===e))return
  await t.press('Tab')
 }
 throw Error('Tab sequence did not reach '+s)
}
async function run(t) {
 const {open,upload,download,page,choose,inspect,edit,hit,mobile,press,alias,act,rec,q}=t
 const snap=async (name,photo=true)=>{await inspect(name,photo);return download('#export',name+'.json')}
 const undo=async()=>await hit('#undo')
 await open();await inspect('empty-profile',true)
 await upload(path.join(ROOT,'judging/label-project.json'));await snap('L02-import')
 await page('Back');await choose('2027-05-11');await snap('L02-back')
 await page('Front');await choose('2027-05-09');await inspect('L03-a',true)
 await choose('2027-05-10');await inspect('L03-b',true)
 for (const text of ['Crew','Stage','Guide']){await choose(text);await inspect('L03-'+text,true)}
 for (const id of ['touch-a','touch-b']){await hit('#paper [data-id="'+id+'"]');await inspect('L03-'+id,true)}
 await choose('2027-05-10')
 await edit('x',90)
 await snap('L04-move')
 await choose('Stage')
 await edit('rotation',35);await snap('L05-rotate')
 await edit('width',44.5);await snap('L05-width')
 await edit('height',23.25);await snap('L05-shape')
 await edit('y',85);await snap('L05-y85')
 await undo();await snap('L05-y103')
 await edit('x',72);await snap('L05-x72')
 await undo();await snap('L05-x64')
 await choose('2027-05-10')
 await inspect('L06-start',true)
 await drag(t,'#paper [data-id="ticket-b"]',19,14);await snap('L06-drag')
 await undo();await snap('L06-undoDrag')
 await typeText(t,'Entry, 北門');await snap('L06-text')
 await undo();await snap('L06-undoText')
 await choose('Stage');await inspect('L07-stage',true)
 await choose('Crew');await inspect('L07-crew',true)
 await choose('Stage');await inspect('L07-return',true)
 if(!mobile){
   await tabTo(t,'input[name=x]')
   await inspect('L07-focus-x',true)
   await press('Control+a');await t.p.keyboard.type('64.75',{delay:37});act(['typed','64.75']);await press('Tab')
   await inspect('L07-focus-y',true)
   await press('Control+z')
 }else {
   await edit('x',64.75);await inspect('L07-focus-y',true);await undo()
 }
 await inspect('L07-undone',true)
 if(!mobile){
   await tabTo(t,'input[name=y]');await press('Control+a');await t.p.keyboard.type('102.5',{delay:37});act(['typed','102.5']);await press('Tab')
 } else await edit('y',102.5)
 await snap('L07-next')
 await undo();await snap('L07-restored')
 const files={}
 for(const key of ['Front','Back']){
   if(key==='Back'){await page('Back');await choose('2027-05-11')}
   await hit('#save');await inspect('L08-save-'+key,true)
   act(['reload',t.p.url()]);await t.p.reload();await q('#pages button').first().waitFor();await t.p.waitForTimeout(120)
   await snap('L08-open-'+key)
   files[key]=await download('#export','L09-'+key+'.json')
 }
 for(const key of ['Front','Back']){
   await open();await upload(files[key]);await snap('L09-received-'+key)
   if(key==='Front'){
     await edit('x',64.25);await snap('L10-edit')
     await undo();await inspect('L10-undo',true)
     await hit('#save');await snap('L10-saved')
   }
 }
}
module.exports={run,typeText,tabTo,drag}
if(require.main===module)main(process.argv[2]||'core',run)
