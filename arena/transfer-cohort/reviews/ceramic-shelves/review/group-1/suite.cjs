const fs=require('node:fs')
const {ROOT,OUT,entries,viewports,input,save,file,snap,pause,visible,run}=require('./shared.cjs')
const {piece,drag}=require('./practice.cjs')
const {original,edits,changed,core,placed,annotated,empty,legacy,attempt,boards,submit,note,open,form,metrics,fixture,controls,createSession,keyboardCase,ruleCase,transferCase,legacyCase,eq}=require('./cases.cjs')
async function touchCase(s,v){
const {alias,scenario,photo,grab}=s,tag='touch-'+v.join('x')
await scenario(tag,async(p,d)=>{d.before=await metrics(p);d.originalOK=fixture(d.before)
const plate=piece(p,'P03'),bowl=piece(p,'P01')
await plate.tap();await pause(p);d.selected=await plate.getAttribute('aria-pressed')
await bowl.tap();await pause(p);await bowl.scrollIntoViewIfNeeded();d.selectedBowl=await bowl.getAttribute('aria-pressed')
await drag(p,bowl,38,0,d)
d.after=await metrics(p);await photo(p,tag+'-direct');await grab(p,tag+'-direct',changed(original,'P01',{x:58}))
await p.locator('#undo').tap();await pause(p);await bowl.tap();await pause(p)
const x=p.locator('#x'),y=p.locator('#y'),shelf=p.locator('#shelf')
if(!await shelf.isVisible())await p.locator('#mobileEdit').tap()
await shelf.tap();await shelf.selectOption('S2')
for(const [loc,value] of [[x,'300'],[y,'240']]){await loc.tap();await p.keyboard.press('Control+a');await p.keyboard.type(value)}
await pause(p);d.controls=await controls(p);await photo(p,tag+'-controls');await submit(p).tap();await pause(p,250)
d.result=await metrics(p);await photo(p,tag+'-applied');await boards(p).nth(1).evaluate(el=>el.scrollIntoView({block:'center'}));await pause(p,250);await photo(p,tag+'-board')
await grab(p,tag+'-corner',changed(original,'P01',{shelfId:'S2',x:300,y:240}))
},v)}
async function pointerCase(s){const {scenario,photo,grab}=s
await scenario('pointer',async(p,d)=>{const bowl=piece(p,'P01'),r=await bowl.boundingBox(),b=await boards(p).nth(1).boundingBox();const from=[r.x+r.width/2,r.y+r.height/2],to=[b.x+80*b.width/420,b.y+250*b.height/360];d.drag={from,to}
await p.mouse.move(...from);await p.mouse.down();await p.mouse.move(...to,{steps:24});await photo(p,'pointer-preview');await p.mouse.up();await pause(p)
await photo(p,'pointer-result');await grab(p,'pointer',placed)})}
async function runSuite(fresh,url){save('inputs/empty.json',empty);save('inputs/operations.json',{original,edits,attempt:attempt.map(t=>t.slice(0,5)),touch:{deltaX:38,deltaY:0,corner:[300,240]},edge:[25,100],continued:[21,190],expected:{placed,annotated,legacy}})
for(const {alias} of entries){const s=createSession(alias,fresh,url)
await Promise.all([keyboardCase(s),ruleCase(s),transferCase(s),legacyCase(s),pointerCase(s)])
await Promise.all(viewports.slice(1).map(v=>touchCase(s,v)))
save(s.prefix+'observations.json',s.record);console.log(alias,JSON.stringify({errors:s.errors,downloads:Object.keys(s.record.downloads).length,mismatches:Object.entries(s.record.downloads).filter(([,k])=>!k.matches).map(([k])=>k),geometry:s.record.flow.keyboard.geometryOK,rules:s.record.flow.rules}))}}
run(runSuite).catch(e=>{console.error(e);process.exitCode=1})
