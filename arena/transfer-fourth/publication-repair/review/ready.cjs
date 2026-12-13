const {base,study,launch,shot,info,save}=require('./visit.cjs')
const {importUI,download,keys,hit,route,fixture,json,eq,size}=require('./actions.cjs')
async function measure(el){return el.evaluate(e=>{
 const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,under=document.elementFromPoint(x,y)
 return {name:e.title||e.id,tag:e.getAttribute('aria-label'),x,y,visible:e.offsetWidth>0&&b.left>=0&&b.top>=0&&b.bottom<=innerHeight&&b.right<=innerWidth,receives:!!under&&e.contains(under),under:under?.outerHTML.slice(0,120),scroll:[scrollX,scrollY],time:performance.now()}
})}
async function clickAt(p,w,b){if(w<500)await p.touchscreen.tap(b.x,b.y);else await p.mouse.click(b.x,b.y)}
async function marker(p){return p.locator('.leaflet-marker-icon.active').evaluateAll(els=>els.map(e=>e.innerText.trim()).join(','))}
async function openMap(visit,w,log){
 const p=await visit(study,w,size(w));await route(p,w,'r12','study',log,false)
 let repair=p.getByRole('link',{name:'Open corrected preview'})
 await repair.scrollIntoViewIfNeeded()
 await shot(p,"followup-"+w);await hit(repair,w);await p.locator('#import').waitFor();await p.locator('.leaflet-container img.leaflet-image-layer').first().waitFor();await p.waitForLoadState('load')
 return p
}
async function select(visit,w,prefix='map'){
 const stem=prefix+'-'+w,log={w,attempts:[],retries:[],extraScroll:[]};let p,step='入口'
 try{
  p=await openMap(visit,w,log)
  const url=p.url(),file='valid-six-'+w+'.json',initial=fixture(w);save(file,initial)
  log.url=url;log.storage=await keys(p)
  step='匯入';await importUI(p,w,file);await p.locator('.leaflet-marker-icon').first().waitFor()
  await p.waitForTimeout(460)
  await shot(p,stem+'-start')
  log.keys=await keys(p)
  log.initial=await marker(p)
  p.on('console',msg=>{if(msg.text().startsWith('USER_EVENT '))(log.events??=[]).push(JSON.parse(msg.text().slice(11)))})
  await p.evaluate(()=>{for(const type of ['pointerdown','click','dblclick'])document.addEventListener(type,e=>{let el=e.target.closest('.leaflet-marker-icon,button');if(el)console.log('USER_EVENT '+JSON.stringify({type:e.type,target:el.title||el.id,n:el.innerText.slice(0,8),at:e.timeStamp,trusted:e.isTrusted}))},true)})
  step='連續點按';for(const i of [1,2,3,4,5,6]){
   const el=p.locator('.leaflet-marker-icon[title^="'+i+' 號"]'),point=await measure(el)
   await clickAt(p,w,point)
   const received=await marker(p)
   log.attempts.push({target:i,point,received,ok:received===String(i)})
  }
  const edit=p.locator('button.edit[aria-label^="編輯 6 號"]')
  step='編輯';log.lastMarked=await marker(p)
  log.editBox=await measure(edit)
  await clickAt(p,w,log.editBox)
  await p.waitForTimeout(170)
  log.firstEdit=await p.locator('#note').isVisible()
  if(!log.firstEdit){
    await shot(p,stem+'-first-edit')
    if(!log.editBox.receives){await edit.scrollIntoViewIfNeeded();log.extraScroll.push(await measure(edit))}
    await hit(edit,w);log.retries.push('第六站編輯');await p.waitForTimeout(200)
  }
  log.openName=await p.locator('#name').inputValue()
  log.openNote=await p.locator('#note').inputValue()
  log.beforeTargetOK=log.openName===initial.points[5].name&&log.openNote===initial.points[5].note
  if(!log.beforeTargetOK)throw Error('wrong edit form')
  const text='金棗攤, 交班 "確認"\n補貼 6 張標籤'
  log.fieldBox=await measure(p.locator('#note'))
  await clickAt(p,w,log.fieldBox)
  log.firstFocus=await p.locator('#note').evaluate(e=>e===document.activeElement)
  if(!log.firstFocus){await hit(p.locator('#note'),w);log.retries.push('備註')}
  await p.keyboard.press('Control+a');await p.keyboard.insertText(text)
  await shot(p,stem+'-editing')
  log.saveBox=await measure(p.locator('#save'))
  if(!log.saveBox.receives){await p.locator('#save').scrollIntoViewIfNeeded();log.extraScroll.push(await measure(p.locator('#save')))}
  await hit(p.locator('#save'),w)
  await p.waitForTimeout(340)
  await shot(p,stem+'-saved')
  step='下載';let f1=stem+'-out.json',one=await download(p,w,f1,log)
  const expected=structuredClone(initial);expected.selectedId=expected.points[5].id;expected.points[5].note=text
  log.changed=one.points.filter((t,i)=>!eq(t,initial.points[i])).map(t=>t.id)
  log.allPointsExpected=eq(one.points,expected.points)
  log.selected=one.selectedId;log.view=one.view
  log.fullExpected=eq(one,expected)
  log.sameView=eq(one.view,initial.view)
  step='隔離';let s=await p.context().newPage();await s.goto(base+"candidates/transfer4-r12/index.html")
  log.original={url:s.url(),fresh:await s.locator('.leaflet-marker-icon').count(),text:(await s.locator("body").innerText()).slice(0,230)}
  await shot(s,stem+'-original')
  await p.context().close()
  step='新瀏覽器';p=await visit(url,w,size(w));log.receiverKeys=await keys(p);await importUI(p,w,f1)
  await p.waitForTimeout(420)
  log.receiverMarker=await marker(p)
  await shot(p,stem+'-received')
  let two=await download(p,w,stem+'-received.json',log)
  log.receivedPoints=eq(two.points,expected.points)
  log.receivedComplete=eq(two,one)
  log.receiverView=two.view
 }catch(e){log.error={step,reason:String(e)};if(p&&!p.isClosed())await shot(p,stem+'-stop')}finally{
  save(stem+'.json',log)
  for(const k of ['events','links','detail'])delete log[k]
  console.log(stem,JSON.stringify(log))
 }
}
module.exports={measure,clickAt,openMap,select}
if(require.main===module)launch(async visit=>{await select(visit,1440,'map-ready')})
