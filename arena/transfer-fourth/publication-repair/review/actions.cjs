const {base,study,launch,shot,links,info,save}=require("./visit.cjs")
const {hit,route}=require("./entries.cjs"),{fixture}=require('./valid.cjs')
const fs=require('node:fs'),eq=require('node:util').isDeepStrictEqual
const json=f=>JSON.parse(fs.readFileSync(f,'utf8'))
async function importUI(p,w,f){
 const choose=p.waitForEvent('filechooser',{timeout:10000});await hit(p.locator('#import'),w)
 await (await choose).setFiles(f)
 await p.waitForTimeout(420)
 if(await p.locator('#replace').isVisible())await hit(p.locator('#replace'),w)
}
async function download(p,w,fn,log,isMap=true){
 await hit(p.locator(isMap?'#export':'#files'),w)
 let recv=p.waitForEvent('download',{timeout:13000})
 await hit(p.locator(isMap?'#json':'#export'),w)
 let d=await recv; await d.saveAs(fn)
 ;(log.downloads??=[]).push({fn,name:d.suggestedFilename(),bytes:fs.statSync(fn).size})
 return json(fn)
}
async function keys(p){return p.evaluate(()=>Object.keys(localStorage))}
const size=w=>w===1440?900:w===320?480:844
module.exports={importUI,download,keys,hit,route,fixture,json,eq,size}
if(require.main===module)launch(async visit=>{
 const w=390,log={run:'r11',w},file='evening.json',input=json(file)
 const text='已改至走道旁, 保留 "翻譯" 席\n第二排第 3 位，散場取件。'
 let p=await visit(study,w),step='入口'
 try{
  const a=await route(p,w,'r11','study',log,false);await hit(a,w)
  await p.locator('#import').waitFor();const url=p.url()
  log.fresh=await keys(p)
  step='匯入';await importUI(p,w,file);await shot(p,'event-import')
  const person=p.locator('button.open[title*="C111"]')
  log.ticket=await person.innerText()
  await hit(person,w);await p.locator('#notes').waitFor()
  log.before=await p.locator('#notes').inputValue()
  step='輸入';await hit(p.locator('#notes'),w);await p.locator('#notes').fill(text);await shot(p,'event-note')
  await hit(p.locator('#save'),w);await p.waitForTimeout(430)
  log.afterKeys=await keys(p)
  await shot(p,"event-save")
  step='重開';let ctx=p.context();await p.close();p=await ctx.newPage();await p.goto(url);await shot(p,'event-reopen')
  log.reopened=await p.locator('button.open[title*="C111"]').innerText()
  step='下載';let f1='event-reopened.json',one=await download(p,w,f1,log,false)
  const expected=structuredClone(input),t=expected.attendees.find(a=>a.id==='p011')
  expected.undo={id:t.id,previous:{checkedIn:t.checkedIn,notes:t.notes}};t.notes=text
  log.ordered=eq(one.attendees.map(a=>a.id),input.attendees.map(a=>a.id))
  log.onlyChanged=input.attendees.filter((a,i)=>!eq(a,one.attendees[i])).map(a=>a.id)
  log.expectedComplete=eq(one,expected)
  log.allOtherRecordsUnchanged=one.attendees.length===14&&eq(log.onlyChanged,['p011'])
  log.filters=one.filters
  log.undo=one.undo
  step='同來源不同試玩';const sibling=await ctx.newPage();await sibling.goto(base+'candidates/transfer4-r18/index.html');await sibling.waitForLoadState('load')
  log.sibling={url:sibling.url(),text:(await sibling.locator('body').innerText()).slice(0,300),keys:await keys(sibling)}
  await shot(sibling,"event-sibling");await ctx.close()
  step='新瀏覽器';p=await visit(url,320);log.freshReceiver=await keys(p);await importUI(p,320,f1);await shot(p,'event-received')
  log.receiver=await p.locator('button.open[title*="C111"]').innerText()
  let two=await download(p,320,'event-received.json',log,false)
  log.receivedComplete=eq(two,one)&&eq(two,expected)
  log.total=two.attendees.length
  log.allFieldsChecked=Object.keys(two)
 }catch(e){log.error={step,reason:String(e)};if(!p.isClosed())await shot(p,'event-stop')}finally{save('event.json',log);delete log.links;delete log.detail;console.log(log)}
})
