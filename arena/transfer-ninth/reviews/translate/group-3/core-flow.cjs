
globalThis.json=f=>JSON.parse(fs.readFileSync(f,'utf8'))
globalThis.source=loc=>path.resolve('../../original/catalogs/',loc+'.json')
globalThis.chinese=source('zh-Hant');globalThis.french=source('fr')
globalThis.data=async(label,ms=0,image=false)=>{
 if(ms)await wait(ms)
 let snap=await see(), t=await p.locator('body').innerText()
 if(image) await shotF(label,50)
 store(dir+'/'+label+'.json',{at:now(),text:t,controls:snap,viewport:await viewport()})
 record('read',{label,scroll:await p.evaluate(()=>[scrollX,scrollY])})
 return snap
}
globalThis.combo=()=>p.getByRole("combobox").first()
globalThis.pick=async(name,reverse=false,repeat=false)=>{
 let t=combo()
 if(mob){
 await tap(t);let label=(await t.getByRole('option').allTextContents()).find(v=>v.toLowerCase().startsWith(name.toLowerCase()))
 await t.selectOption({label});record('native select',label);
 }else{
 await tab(t,reverse)
 if(name==='All'&&['Z13','Z20'].includes(alias))await key("Home")
 else if(name==='All') {await key('Home');await key('ArrowDown')}
 else await key(name[0].toLowerCase())
 await key('Enter')
 }
 await wait(110)
}
globalThis.edrow=k=>alias==='Z13'?btn('Edit '+k):alias==='Z27'?btn(new RegExp('^Edit '+k+',')):btn(new RegExp('^'+k+' '))
globalThis.entry=async k=>{await go(edrow(k));await wait(70)}
globalThis.back=async()=>{
 if(!mob||await combo().isVisible())return
 if(alias==='Z27')await go(btn('Back to messages'))
 if(alias==='Z17')await go(btn(/Back|Show.*list|^List|Return to|^Messages|^Entries|^Translations|View list/i))
 await wait(90)
}
globalThis.vo=async(name)=>{
 let b=btn(new RegExp('^'+name,'i'))
 if(await b.isVisible())return b
 let mi=role('menuitem',new RegExp('^'+name,'i'))
 if(await mi.isVisible())return mi
 let trigger=btn(/^Files$|^Catalog actions$|^Catalog$|^Catalog files$|^File menu$|^More actions$/i)
 if(!await trigger.isVisible())trigger=text(alias==='Z13'?'Files':'Catalog')
 await go(trigger,true);await wait(75)
 if(await mi.isVisible())return mi
 if(await b.isVisible())return b
 return text(name)
}
globalThis.fetchcopy=async label=>download(await vo("Save copy"),label)
globalThis.importFile=async f=>{await openfile(await vo("Open catalog"),f);await wait(100)}
globalThis.approve=async()=>{if(mob)await go(btn(/^Approve/));else await key('Control+Enter');await wait(165)}
globalThis.draft=async()=>{if(mob)await go(btn(/^Save draft/i));else await key('Control+s');await wait(155)}
globalThis.readCatalog=(label,file,kind)=>{
 let orig=json(kind==='fr'?french:chinese),actual=json(file)
 let planned={old:{'guide.intro':['館員的備註','draft']},handoff:{'guide.hello':['午安，{guest}！','approved'],'card.title':['冬港明信片','approved'],'tour.progress':['共 {total} 站，目前第 {index} 站','approved']},repeat:{'guide.hello':[null,'approved'],'tour.progress':[null,'approved'],'visit.hint':[null,'approved']}}
 if(kind==='received')planned.received={...planned.handoff,'guide.intro':['港口的三件藏品。','approved']}
 if(kind==='postcard')planned.postcard={'guide.hello':['午安，{guest}！','approved'],'card.title':['冬港明信片','draft']}
 let fields=[],stats={},add=(field,expected,observed)=>fields.push({field,expected,observed,match:expected===observed})
 let rows=actual.entries||[]
 if(kind==='pack'){
 add('locale',orig.locale,actual.locale);add('strings.length',20,Object.keys(actual.strings||{}).length)
 }else{
 for(const f of ['format','project','edition','locale'])add(f,orig[f],actual[f])
 add('entries.length',20,rows.length);for(const r of rows)stats[r.status]=(stats[r.status]||0)+1
 }
 for(let ref of orig.entries){
 let k=ref.key,change=planned[kind==='pack'?'handoff':kind]?.[k]
 let expected={...ref,target:change?.[0]??ref.target,status:change?.[1]??ref.status}
 if(kind==='pack'){add('strings.'+k,expected.status==='approved'?expected.target:expected.source,actual.strings?.[k]);continue}
 let v=rows.find(x=>x.key===k)
 for(const f of ['key','source','note','target','status'])add(k+'.'+f,expected[f],v?.[f])
 }
 let result={at:now(),file,kind,stats,fields,mismatches:fields.filter(z=>!z.match)}
 store(dir+'/'+label+'-readback.json',result);record('readback',{file,kind,mismatches:result.mismatches,stats});log(label,stats,result.mismatches.length)
 return result
}
globalThis.getcopy=async(label,kind)=>{let file=await fetchcopy(label);return readCatalog(label,file,kind)}
globalThis.old1=async()=>{
 await set(edit(),"館員的備註");await go(btn("Save draft"));await data("T01-original",155)
 await open();await data("T01-candidate",60)
 await fts("guide.intro");await entry('guide.intro');await data("T01-draft",120,true)
 if(mob)await tap(edit());else await tab(edit())
 record('draft edit',{text:await edit().inputValue(),focused:await edit().evaluate(e=>document.activeElement===e)})
 if(await btn("Cancel").isVisible())await go(btn("Cancel"),true)
 await back()
 await getcopy("T01-legacy","old")
 if(!mob&&await btn('Keyboard shortcuts').isVisible()){
 await go(btn("Keyboard shortcuts"));let keys=await data('T01-shortcuts',165);log(keys.slice(-1000));await key('Escape')
 }
}
globalThis.clean2=async()=>{
 await fresh();await open();await importFile(chinese)
 await data('T01-loaded',100)
 await getcopy('T01-zh','base')
 await pick('Draft');await data("T02-drafts",120,true)
 await fts('Welcome',true);await data('T02-welcome',70)
 await entry("guide.hello");await data("T02-editor",75)
}
globalThis.fix3=async()=>{
 await set(edit(),"午安！");await approve();await data("T03-rejection",180,true)
 await set(edit(),"午安，{guest}！");await approve();await data('T03-approval',100)
 await back();await data("T03-queue")
}
globalThis.history4=async()=>{
 await go(btn(/^Undo/),true);await wait(140);await back();let u=await data('T04-undo',65,true)
 for(let i=1;i<=3&&!u.includes('嗨，{guest}！')&&await btn(/^Undo/).isEnabled();i++){await go(btn(/^Undo/),true);await back();u=await data('T04-undo'+i,80)}
 await go(btn(/^Redo/));await wait(140);await back();await data('T04-redo')
 await pick("All",false);await data("T04-approved",90,true)
}
globalThis.card5=async()=>{
 await fts('',true);await pick("Empty");await data('T05-empty')
 await entry('card.title');await set(edit(),"冬港明信片");await draft();await back();await data("T05-two")
 await pick("Draft",true);await data('T05-drafts',50,true)
 await getcopy("T05-saved","postcard")
 await entry("card.title");await approve();await back();await data("T05-approved",65)
}
globalThis.progress6=async()=>{
 await entry('tour.progress');await set(edit(),'共 {total} 站，目前第 {index} 站');await data("T06-reordered",100,true)
 await approve();await back();await data('T06-approved',80)
 await getcopy("T06-three","handoff")
}
globalThis.protect7=async()=>{
 await pick('All',true);await fts('card.title',true);await entry('card.title');await go(btn('Clear'),true)
 await wait(170);await back();await data('T07-clear')
 await go(btn(/^Undo/),true);await wait(150);await back();await data('T07-restored',80,true)
 await fts('guide.title');await entry("guide.title");await set(edit(),'temporary');await data('T07-temporary')
 await go(btn("Cancel"),true);await back();await data("T07-cancel",120)
 await open();await data('T07-reopened',200,true)
}
globalThis.handoff8=async()=>{
 state.catalog=(await getcopy('T08-catalog','handoff')).file
 state.previous={ctx,p};ctx=null;p=null
 await fresh();await open("original");await openfile(btn("Open catalog"),state.catalog)
 await data("T08-opened",95)
 await recvSpan();await set(edit(),"港口的三件藏品。");await go(btn("Approve"));await data("T08-next",115,true)
 await getcopy('T08-received','received')
 await ctx.close();({p,ctx}=state.previous)
}
globalThis.pack9=async()=>{
 state.pack=await download(await vo("Language pack"),'T09-pack')
 readCatalog('T09-pack',state.pack,'pack')
}
globalThis.guide10=async()=>{
 state.previous={ctx,p};ctx=null;p=null
 await fresh();await open('original','guide/index.html');let page=await data("T10-guide")
 log(page.slice(0,900))
}
globalThis.steps=()=>['await recvSpan()','await old1()','await clean2()','await fix3()','await history4()','await card5()','await progress6()','await protect7()','await handoff8()','await pack9()','await guide10()']
