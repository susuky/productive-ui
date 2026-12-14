const {fs,path,read,save,now,sizes,launch,view,ui,Visit,aliases,actions}=require('./methods.cjs')
const zh=read('../../original/catalogs/zh-Hant.json'),fr=read('../../original/catalogs/fr.json')
const init={key:"guide.intro",target:"館員的備註",status:"draft"},hello={key:"guide.hello",target:"午安，{guest}！",status:"approved"},card={key:"card.title",target:"冬港明信片",status:"approved"},tour={key:"tour.progress",target:"共 {total} 站，目前第 {index} 站",status:"approved"},intro={key:"guide.intro",target:"港口的三件藏品。",status:"approved"}
const change=(...items)=>({...zh,entries:zh.entries.map(row=>({...row,...items.find(i=>i.key===row.key)}))})
const take=change(hello,card,tour),repeat=change(...['guide.hello','tour.progress','visit.hint'].map(key=>({key,status:'approved'})))
const pack={locale:"zh-Hant",strings:Object.fromEntries(take.entries.map(x=>[x.key,x.status==="approved"?x.target:x.source]))}
function compare(actual,expected){
 const rows=[],field=(field,observed,expected)=>rows.push({field,observed,expected,match:observed===expected})
 if(expected.entries){
 for(const k of Object.keys(expected).filter(k=>k!=='entries'))field(k,actual[k],expected[k])
 field('entries.length',actual.entries?.length,expected.entries.length)
 expected.entries.forEach((row,i)=>{const obj=actual.entries?.[i];for(const key of Object.keys(row))field('entries['+i+'].'+key,obj?.[key],row[key])})
 }else{
 field('locale',actual.locale,expected.locale);field('strings.length',Object.keys(actual.strings||{}).length,20)
 for(const [k,v] of Object.entries(expected.strings))field('strings.'+k,actual.strings?.[k],v)
 }
 let counts=actual.entries&&['approved','draft','empty'].map(k=>actual.entries.filter(x=>x.status===k).length)
 return {counts,fields:rows.length,differences:rows.filter(x=>!x.match),rows}
}

const body=async u=>(await u.p.locator('body').innerText()).trim()
async function checkpoint(u,id,photo=false){
 const {p}=u;await p.waitForTimeout(170)
 const data={id,at:now(),viewport:await view(p),body:await body(u),controls:await ui(p),events:u.events.length,active:await p.evaluate(()=>[document.activeElement.tagName,document.activeElement.getAttribute('aria-label')||document.activeElement.placeholder||'',document.activeElement.innerText?.slice(0,55)])}
 const dest=u.dir+'/'+id
 save(dest+'.json',data)
 if(photo)await p.screenshot({path:dest+'.png'})
 u.note('checkpoint',id);return data
}
async function files(u,r){
 const a=actions.for(u)
 if(u.alias==='Z12'&&u.mobile&&await a.loc('select').isVisible()&&await a.button(/^(close (list|translations|translation list)|back to (translation|editor)|return to editor)/i).isVisible())await a.hit(/^(close (list|translations|translation list)|back to (translation|editor)|return to editor)/i)
 if(!(await a.button(r).isVisible())&&u.mobile){
  if(u.alias==='Z16'&&await a.button(/^List/).isVisible())await a.hit(/^List/)
  if(await a.button(/^Files|^Catalog actions/).isVisible())await a.hit(/^Files|^Catalog actions/)
 }
 let trigger=a.button(r)
 if(!await trigger.isVisible())trigger=u.p.locator('button,a,[role=menuitem],[role=button]').filter({hasText:r}).filter({visible:true}).first()
 return trigger
}
async function get(u,id,expected,language=false){
 u.prefix=id+'--';u.last=null
 let l=await files(u,language?/^Language pack/i:/^Save copy/i)
 await u.act(l)
 for(let i=0;i<16&&!u.last;i++)await u.p.waitForTimeout(90)
 if(!u.last)throw Error("missing download "+id)
 await u.down
 let f=u.last,comparison
 try{comparison=compare(read(f),expected)}catch(e){comparison={differences:[{error:e.message}]}}
 save(u.dir+'/'+id+'.readback.json',{path:f,...comparison})
 let ret={id,at:now(),file:f,readback:u.dir+'/'+id+'.readback.json',counts:comparison.counts,fields:comparison.fields,diff:comparison.differences}
 u.note('native',ret);return ret
}

const filePath=id=>'../../original/catalogs/'+id+'.json'
const pause=async u=>u.p.waitForTimeout(140)
const compact=x=>x.replace(/\s+/g," ").trim()
async function original(u,url='index.html'){
 u.ctx=await u.open(...u.size);await u.page(url,'original');u.obs.actualViewport=await view(u.p);u.flush();return u
}
async function originalIntro(u,draft){
 const p=u.p,a=actions.for(u)
 await a.type("input[type=search]","guide.intro")
 await a.hit(/^Edit$/);await a.type("textarea",draft?init.target:intro.target);await a.hit(draft?/^Save draft/i:/^Approve/i);await pause(u)
}
async function loadFile(u,f){
 const l=await files(u,/^Open catalog/i)
 await u.choose(l,f);await pause(u)
 const yes=u.p.getByRole('dialog').getByRole('button',{name:/^(?:replace|open|load|continue|confirm)/i}).first()
 if(await yes.isVisible())await u.act(yes)
 await pause(u)
}
async function menu(u){
 const a=actions.for(u)
 if(u.alias==='Z16'&&u.mobile&&await a.button(/^List/).isVisible())await a.hit(/^List/)
 if(u.alias==='Z12'&&u.mobile&&!(await a.loc("select").isVisible()))await a.hit(/translation list|^back/i)
}
async function filter(u,val,query){
 const a=actions.for(u);await menu(u)
 await a.select(val)
 let l=a.loc('input[type=search]')
 if(query!==undefined&&await l.inputValue()!==query)await u.fill(l,query)
 await pause(u)
}
async function pick(u,key,value='All',query=key){
 await filter(u,value,query)
 const a=actions[u.alias](u)
 await a.edit(key);await pause(u)
}
async function endEdit(u){
 if(['Z21','Z36'].includes(u.alias)&&await actions.for(u).loc('textarea').isVisible())await actions[u.alias](u).cancel()
 await pause(u)
}
async function scenario(open,base,alias,size,root){
 const dir=root+'/'+alias+'/'+size.join('x');fs.mkdirSync(dir,{recursive:true})
 const all={},v=()=>new Visit(open,base,alias,size,root)
 let u,step,scope
 const stage=async (id,who,fn)=>{
  step=id;scope=who
  let record=all[id]={id,start:now(),dir:who.dir,beginEvent:who.events.length}
  save(dir+'/record.json',all)
  try{
   let data=await fn();Object.assign(record,{data,end:now(),endEvent:who.events.length});console.log(alias,size[0],id,JSON.stringify(data).slice(0,360))
  }catch(e){
   record.error=e.message;record.end=now();record.endEvent=who.events.length
   console.log('INTERRUPTION',alias,size[0],id,e.message.slice(0,330))
   if(who.p&&!who.p.isClosed()){let fail=await checkpoint(who,id+'-first-stop',true);console.log(fail.body.slice(-470),fail.controls.slice(-8))}
  }
  save(dir+'/record.json',all)
 }
 let legacy=new Visit(open,base,alias,size,root+'/legacy')
 await stage('T01',legacy,async()=>{
  await original(legacy)
  let source=await checkpoint(legacy,'T01-original')
  await originalIntro(legacy,true)
  let originalSaved=await checkpoint(legacy,'T01-old-saved',true)
  await legacy.p.close();legacy.note('close tab')
  await legacy.page()
  let initial=await checkpoint(legacy,'T01-inherited')
  let received=await get(legacy,'T01-received',change(init))
  await pick(legacy,init.key,'Draft')
  let field=actions.for(legacy).loc('textarea'),actual=await field.inputValue(),editable=await field.isEditable()
  await checkpoint(legacy,'T01-draft',true)
  return {source:source.body.includes('12 of 20 approved'),originalSaved:originalSaved.body.includes(init.target),actual,editable,received}
 })
 if(legacy.ctx)await legacy.close()
 u=await v().start()
 const a=actions[alias](u),{hit,translate,approve,draft,cancel,button,loc}=a
 let json,lang
 await stage('T02',u,async()=>{
  let first=await checkpoint(u,'T02-start')
  if(!first.body.includes('Beacon House')||!first.body.includes('guide.hello'))await loadFile(u,filePath("zh-Hant"))
  let originalCatalog=await get(u,'T02-initial',zh)
  await filter(u,"Draft","")
  let five=await checkpoint(u,'T02-five',true)
  await a.search("Welcome");await pause(u)
  let query=await checkpoint(u,'T02-query')
  await a.edit('guide.hello')
  let edit=await checkpoint(u,'T02-welcome',true)
  return {five:zh.entries.filter(r=>r.status==='draft'&&five.body.includes(r.key)).map(r=>r.key),search:query.body.includes('guide.hello'),source:compact(edit.body).replace(/ /g,'').includes('Welcome,{guest}!'),note:edit.body.includes('guest supplies a first name'),target:await loc('textarea').inputValue(),originalCatalog}
 })
 await stage('T03',u,async()=>{
  await translate('午安！');await approve()
  let wrong=await checkpoint(u,'T03-missing',true)
  let rejected=await loc('textarea').isVisible(),explanation=/missing\s*\{guest\}/i.test(wrong.body)
  await translate(hello.target);await approve();await pause(u)
  let state=await checkpoint(u,'T03-after',true)
  if(alias!=='Z12'||!u.mobile)await menu(u);let query=await checkpoint(u,'T03-queue')
  if(alias==='Z12'&&u.mobile&&await loc('select').isVisible())await hit(/^(close|back|return)/i).catch(()=>{})
  let approved=await get(u,'T03-approved',change(hello))
  return {rejected,explanation,queue:query.body.slice(0,330),approved}
 })
 await stage('T04',u,async()=>{
  await hit(/^Undo\b/);let back=await checkpoint(u,'T04-undo',true)
  let undo=await get(u,'T04-original',zh)
  let advance=1
  if(undo.diff.length&&await button(/^Undo\b/).isEnabled()){await hit(/^Undo\b/);advance++;undo=await get(u,'T04-original-again',zh)}
  for(let n=0;n<advance;n++)await hit(/^Redo\b/)
  let after=await checkpoint(u,'T04-redo',true)
  let redo=await get(u,'T04-approved',change(hello))
  return {advance,undo,redo,queryBefore:back.body.slice(-200),queryAfter:after.body.slice(-200)}
 })
 await stage('T05',u,async()=>{
  await filter(u,'Empty','');await checkpoint(u,'T05-empty')
  await a.search(card.key);await a.edit(card.key)
  await translate(card.target);await draft();await pause(u)
  let saved=await get(u,'T05-saved',change(hello,{...card,status:'draft'}))
  await filter(u,'Draft','');let drafts=await checkpoint(u,'T05-draft-list',true)
  await a.search(card.key);await a.edit(card.key);let actual=await loc('textarea').inputValue()
  await approve();await pause(u)
  let approved=await get(u,'T05-approved',change(hello,card))
  return {found:drafts.body.includes(card.key),actual,saved,approved}
 })
 await stage('T06',u,async()=>{
  await pick(u,tour.key,'Draft');await translate(tour.target);await checkpoint(u,'T06-reordered',true)
  await approve();await pause(u)
  let updated=await get(u,'T06-approved',take)
  return {updated}
 })
 await stage('T07',u,async()=>{
  await pick(u,card.key);await hit(/^Clear\b/);await pause(u)
  await checkpoint(u,'T07-clear',true)
  let cleared=await get(u,'T07-empty',change(hello,tour))
  await hit(/^Undo\b/);await pause(u)
  let undone=await get(u,'T07-restored',take)
  await pick(u,'guide.title');await translate('temporary');await checkpoint(u,'T07-temporary')
  await cancel();await pause(u)
  let dismissed=await checkpoint(u,'T07-cancel')
  await u.reopen()
  await checkpoint(u,'T07-reopened',true)
  let kept=await get(u,'T07-reopened',take)
  return {cleared,undone,temporary:dismissed.controls.some(v=>v.includes('temporary')),kept}
 })

 const rec=new Visit(open,base,alias,size,root+'/receiver')
 await stage('T08',rec,async()=>{
  json=await get(u,'T08-output',take)
  await original(rec)
  await loadFile(rec,json.file)
  let loaded=await checkpoint(rec,'T08-loaded',true)
  let before=await get(rec,'T08-imported',take)
  await originalIntro(rec,false)
  let next=await checkpoint(rec,'T08-next',true)
  let continued=await get(rec,'T08-continued',change(hello,card,tour,intro))
  return {json,loaded:loaded.body.includes('15 of 20 approved'),before,approved16:next.body.includes('16 of 20 approved'),continued}
 })
 if(rec.ctx)await rec.close()
 await stage('T09',u,async()=>{
  lang=await get(u,'T09-pack',pack,true);return {lang}
 })
 const guide=new Visit(open,base,alias,size,root+'/visitor')
 await stage('T10',guide,async()=>{
  if(!lang)throw Error('T09 missing')
  await original(guide,'guide/index.html')
  const b=actions.for(guide)
  await guide.choose(b.button(/^Language pack/),lang.file)
  await b.type('input:not([type=file])','Mina')
  await b.hit(/閱讀故事/)
  let first=await checkpoint(guide,'T10-stop-1',true)
  await b.hit(/下一件/);let second=await checkpoint(guide,'T10-stop-2',true)
  await b.hit(/下一件/);let third=await checkpoint(guide,'T10-stop-3',true)
  await b.hit(/上一件/);let returned=await checkpoint(guide,'T10-return',true)
  let full=[first,second,third,returned].map(x=>x.body)
  save(guide.dir+'/guide-readback.json',full)
  const two=x=>['冬港明信片','共 3 站，目前第 2 站','紙上的墨與鹽。'].every(v=>x.includes(v))
  return {mina:first.body.includes('午安，Mina！'),story:first.body.includes('The keeper lit this lantern for the last ferry home.'),second:two(second.body),third:third.body.includes('黃銅鐘')&&third.body.includes('End of tour'),back:two(returned.body)}
 })
 if(guide.ctx)await guide.close()
 await stage('T11',u,async()=>{
  await loadFile(u,filePath('fr'))
  let opened=await checkpoint(u,'T11-french',true)
  let switched=await get(u,'T11-fr',fr)
  await filter(u,'All','');let list=await checkpoint(u,'T11-all')
  await a.search('guide.hello');let query=await checkpoint(u,'T11-query',true)
  await a.edit('guide.hello')
  let helloFR=await checkpoint(u,'T11-hello',true)
  return {locale:/\bfr\b|French/.test(opened.body+list.body+helloFR.body),noChinese:!/[一-鿿]/.test(list.body+query.body+helloFR.body),target:await loc('textarea').inputValue(),switched}
 })
 await u.close()
 let fast=await new Visit(open,base,alias,size,root+'/three').start()
 await stage('T12',fast,async()=>triple(fast))
 await fast.close()
 return all
}

async function triple(u){
 const alias=u.alias,single=['Z21','Z36'].includes(alias),a=actions[alias](u),{hit,loc,button}=a
 const start=await checkpoint(u,'T12-initial',true)
 const steps=[],verified=[],keys=['guide.hello','tour.progress','visit.hint'],base=u.mobile?8:24
 const mark=()=>u.events.length
 const metrics=(i,j)=>u.events.slice(i,j).flatMap(([time,t,v,l])=>t==='Tab'||t==='Shift+Tab'?Array.from({length:v},()=>t):["key","drag","tap","choice"].includes(t)?[t==='key'?v:t==='tap'?v:t==='choice'?'choose '+v:'drag']:[])
 const begin=mark()
 if(single||!u.mobile){
  let sel=loc("select")
  if(u.mobile){
   await u.touch(sel)
   const label=await sel.evaluate(e=>[...e.options].find(o=>o.textContent.trim().startsWith('Draft')).textContent)
   await sel.selectOption({label})
   u.note("choice",label)
   await u.p.keyboard.press('Escape');u.note("native select close","Escape")
  }else{
   if(alias==='Z21'){await u.key('/');await pause(u)}
   await u.focus(sel,start.active[0]==='TEXTAREA')
   await u.key('d');await u.key('Enter')
  }
  await pause(u)
  let selected=await sel.evaluate(e=>e.selectedOptions[0].textContent)
  if(!selected.startsWith("Draft"))throw Error('status remained '+selected)
  await checkpoint(u,'T12-draft-list',true)
  if(single){
   if(u.mobile)await hit(/Review.*(?:draft|unfinished)/i)
   else {await u.key('r');await pause(u);if(!await loc("textarea").isVisible())await hit(/Review.*(?:draft|unfinished)/i,{back:true})}
  }else if(!u.mobile){await a.edit(keys[0])}
 }else if(alias==='Z16')await hit(/^Review/)
 await pause(u)
 const entered=mark()
 steps.push({phase:"entry",actions:metrics(begin,entered)})
 for(let i=0;i<3;i++){
  const key=keys[i],wanted=zh.entries.find(x=>x.key===key)
  let s=mark()
  if(u.mobile&&!single&&i>0&&await button(/^Next translation/).isVisible()&&await loc('textarea').inputValue()!==wanted.target)await hit(/^Next translation/)
  if(!await loc('textarea').isVisible()){
   await a.edit(key)
  }
  await pause(u)
  const actual=await loc('textarea').inputValue(),text=await body(u)
  let verify={key,source:wanted.source,translation:actual,targetMatches:actual===wanted.target,keyShown:text.includes(key),sourceShown:text.replace(/\s+/g,'').includes(wanted.source.replace(/\s+/g,''))}
  const rect=await loc('textarea').boundingBox()
  verify.rect=rect;verified.push(verify)
  await checkpoint(u,'T12-review-'+(i+1),true)
  if(!verify.targetMatches||!verify.keyShown||!verify.sourceShown)throw Error('unable to review '+key+': '+JSON.stringify(verify))
  if(u.mobile)await hit(/^Approve\b/i)
  else{await u.key("Control+Enter");await pause(u);if(await loc('textarea').isVisible()&&await loc('textarea').inputValue()===actual&&await button(/^Approve\b/i).isVisible())await hit(/^Approve\b/i)}
  await pause(u)
  steps.push({phase:key,actions:metrics(s,mark())})
 }
 const end=mark(),n=metrics(begin,end).length,entry=metrics(begin,entered).length
 await checkpoint(u,'T12-after',true)
 const report={verified,steps,base,entry,processing:n-entry,total:n,saved:base-n}
 save(u.dir+'/T12-actions.json',report)
 await u.reopen()
 await checkpoint(u,'T12-reopened',true)
 let final=await get(u,'T12-kept',repeat),retained=final
 return {base,entry,processing:n-entry,total:n,saved:base-n,final,retained}
}
const args=process.argv.slice(2)
launch(aliases,async(open,base)=>{
 for(const alias of ['Z16','Z12'])for(const size of sizes){
  let prev='core/'+alias+'/'+size.join('x')+'/record.json'
  if(!fs.existsSync(prev))continue
  let rec=read(prev)
  if(!rec.T07?.data?.temporary)continue
  let f=rec.T06.data.updated.file
  let u=await new Visit(open,base,alias,size,'cancel-followup').start()
  try{
   const a=actions[alias](u)
   await loadFile(u,f)
   const before=await get(u,'T07-before',take)
   await pick(u,card.key);await a.hit(/^Clear\b/);await pause(u)
   const cleared=await get(u,'T07-cleared',change(hello,tour))
   await a.hit(/^Undo\b/);await pause(u)
   const undo=await get(u,'T07-undo',take)
   await pick(u,'guide.title');await a.translate("temporary");await checkpoint(u,'T07-before-cancel',true)
   await a.hit(/^Cancel\b/i)
   await pause(u)
   let first=await checkpoint(u,'T07-cancel-click',true)
   if(first.controls.some(x=>x.includes("temporary"))&&await a.button(/^(discard|confirm|yes|revert)/i).isVisible())await a.hit(/^(discard|confirm|yes|revert)/i)
   let after=await checkpoint(u,'T07-after-cancel',true)
   await u.reopen()
   await checkpoint(u,'T07-reopened',true)
   const kept=await get(u,'T07-kept',take)
   let data={alias,size,input:f,before,cleared,undo,removed:!after.controls.some(v=>v.includes("temporary")),after:after.controls.filter(v=>v.includes('TEXTAREA')),kept}
   save(u.dir+'/T07-recovery.json',data)
   console.log(alias,size,data)
  }finally{await u.close()}
 }
}).catch(e=>{console.error(e);process.exitCode=1})

