const {main,start,save,aria,form,spec,path,out,fs,root}=require('./base.cjs')
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const note='藍色 "Léo", 第二桌 🟦\n第三桌 · 水＋染料'
const added=['Blue wash','1.25','42.5','第四桌，新 "A"\n新配方']
const items=async (p,kind)=>p.getByRole('spinbutton',{name:kind}).or(p.getByRole('textbox',{name:kind}))
const label=(p,re)=>p.getByRole('button',{name:re})
const dialogInputs=p=>p.locator('dialog:visible input:visible')
const ok=p=>p.locator('dialog:visible button:visible').filter({hasText:/^(Save|Add mixture|Import JSON|Apply|Done)/i}).last()
const allRows=p=>p.getByRole('article').or(p.getByRole('group',{name:/(M-0|Mixture \d)/i}))
const press=async(p,l,key='Enter')=>{await l.focus();await p.keyboard.press(key)}
const route=process.env.CASES?.split(',')
main(async (b,id)=>{
const base='test/'+id+'/', parent=path.join(out,base), plan=JSON.parse(fs.readFileSync(path.join(root,id,'mixtures.json')))
fs.mkdirSync(parent,{recursive:true});save(base+'source.json',plan)
save(base+'inputs.json',{note,added,volume:125,concentration:[0,12.51],precision:[8.123456,125.654321]})
const dialog=['D08','D10'].includes(id)
const files=['D11','D07'].includes(id)
const inline=['D01','D12'].includes(id)
async function run(name,test){
 if(route&&!route.includes(name))return
 const log={id,name,events:[],saved:[],dialogs:[],errors:[],downloads:[]}
 let p,c
 const step=arg=>{log.events.push(arg);save(base+name+'-log.json',log)}
 async function fresh(size){
   if(c)await c.close()
   const client=await start(b,id,size);p=client.p;c=client.c
   log.errors.push(client.errors)
   p.on('dialog',async d=>{log.dialogs.push([d.type(),d.message()]);await d.accept()})
   step(['fresh',size||[1440,900]])
 }
 const snap=async(tag,noImage=false)=>{
   await wait(105)
   const json={accessibility:await aria(p),form:await form(p),body:await p.locator('body').innerText(),rows:await allRows(p).evaluateAll(ls=>ls.map(l=>({text:l.innerText,fields:[...l.querySelectorAll('input,textarea')].map(x=>x.value)})))}
   save(base+tag+'.state.json',json)
   if(!noImage)await p.screenshot({path:path.join(parent,tag+'.png'),fullPage:false,animations:'disabled'})
   log.saved.push(tag)
 }
 const click=async l=>p.viewportSize().width<500 ? l.tap():l.click()
 const btn=s=>p.locator('button#'+s)
 const dl=async(tag,ext='json')=>{
   step(['download',tag,ext])
   if(files)await click(btn('files'))
   else if(id!=='D01')await click(btn('export'))
   const l=btn(ext==='json'&&id==='D01'?'export':ext)
   const [d]=await Promise.all([p.waitForEvent('download',{timeout:3700}),click(l)])
   const f=path.join(parent,tag+'.'+ext)
   await d.saveAs(f)
   log.downloads.push([tag+'.'+ext,d.suggestedFilename()])
   return f
 }
 const send=async f=>{
   step(['import',path.basename(f)])
   if(files)await click(btn('files'))
   const [chooser]=await Promise.all([p.waitForEvent('filechooser',{timeout:3800}),click(btn(id==='D11'?'load':'import'))])
   await chooser.setFiles(f)
   await wait(165)
   if(await ok(p).count())await click(ok(p))
   await wait(105)
 }
 const reload=async()=>{step('reload');await p.reload();await wait(130)}
 const undo=async()=>{step('undo');await press(p,btn('undo'));await wait(100)}
 const openRow=async index=>{
   const re=index===1?/^(Edit )?Deep blue/:index===2?/^(Edit )?Blue wash.*(M-03|Table 3)/:/^(Edit )?Blue wash/
   await click(label(p,re).first())
   await wait(60)
 }
 const change=async(type,value,typing=false,reject=false)=>{
   step(['change',type,value,typing?'key by key':'fill'])
   if(dialog)await openRow(1)
   const target=dialog?dialogInputs(p).nth(type==='volume'?2:1):(await items(p,type==='volume'?/volume/i:/concentration/i)).filter({visible:true})
   const field=dialog?target:target.nth((await target.count())-3)
   const before=await field.inputValue()
   if(+before!==(type==='volume'?75:8))throw Error('wrong target '+type+' start='+before)
   if(typing){
     await field.focus();await p.keyboard.press('Control+a')
     const keys=[]
     for(const key of String(value)){await p.keyboard.type(key,{delay:80});keys.push(await field.inputValue())}
     step({keys})
   }else await field.fill(String(value))
   if(reject)await snap(name+'-beforeCommit')
   if(dialog){
     if(await ok(p).isEnabled())await click(ok(p))
   }else await p.keyboard.press('Tab')
   await wait(170)
 }
 const memo=async()=>{
   step(['note','M-03',note])
   if(inline){await p.getByRole('textbox',{name:/Mixture.*note/i}).nth(2).fill(note);await p.keyboard.press('Tab')}
   else{await openRow(2);await p.locator('dialog:visible textarea:visible').last().fill(note);await click(ok(p))}
   await wait(140)
 }
 const add=async count=>{
   step(['add',added])
   await click(btn(id==='D04'?'addMixture':'add'))
   await wait(95)
   if(id==='D01'){
     const row=p.getByRole('group',{name:new RegExp('Mixture '+(count+1)+' ')})
     await row.getByRole('textbox').first().fill(added[0]);await p.keyboard.press('Tab')
     await row.getByRole('textbox').last().fill(added[3]);await p.keyboard.press('Tab')
     await row.getByRole('spinbutton').first().fill(added[1]);await p.keyboard.press('Tab')
     await row.getByRole('spinbutton').last().fill(added[2]);await p.keyboard.press('Tab')
   }else{
     for(let i=0;i<3;i++)await dialogInputs(p).nth(i).fill(added[i])
     await p.locator('dialog:visible textarea:visible').last().fill(added[3]);await click(ok(p))
   }
   await wait(170)
 }
 const removeLast=async()=>{
   step('remove last')
   if(dialog){await click(label(p,/^Edit Blue wash/).last());await click(btn('remove'))}
   else await click(label(p,/^Remove/).last())
   await wait(90)
 }
 try{
   await fresh()
   await test({fresh,snap,dl,send,reload,undo,change,memo,add,removeLast})
   step('complete')
 }catch(e){log.exception=e.stack;console.log(id,name,'ERROR',e.message.slice(0,260));if(p)await snap(name+'-error').catch(()=>{})}
 finally{if(c)await c.close();save(base+name+'-log.json',log)}
}

await run('original',async({snap,dl})=>{await snap('initial');await dl('initial');await dl('initial','csv')})
for(const typing of [true,false]){
 const tag=typing?'typed':'filled'
 await run(tag,async({snap,dl,change,reload,undo})=>{
   await change('volume',125,typing);await snap(tag);await dl(tag)
   if(typing){await reload();await snap('reopened');await dl('reopened')}
   await undo();await snap(tag+'-undo');await dl(tag+'-undo')
 })
}
await run('transfer',async({fresh,snap,memo,dl,send,reload})=>{
 await memo();await snap('with-note');const f=await dl('with-note');await dl('with-note','csv')
 await fresh([390,844]);await send(f);await snap('phone');await reload();await snap('phone-reopened');await dl('phone-reopened');await dl('phone-reopened','csv')
})
await run('add',async({snap,add,dl,removeLast})=>{
 await add(4);await snap('added');await dl('added');await removeLast();await snap('removed');await dl('removed')
})
await run('water',async({change,snap,dl})=>{
 await change('concentration',0);await snap('water');await dl('water')
})
await run('invalid',async({change,snap,dl,reload})=>{
 await change('concentration',12.51,false,true);await snap('invalid');await reload();await snap('invalid-reopened');await dl('invalid-reopened')
})
await run('empty',async({snap,send,add,dl,reload})=>{
 save(base+'empty-in.json',{...plan,mixtures:[]})
 await send(path.join(parent,'empty-in.json'));await snap('empty');await dl('empty');await reload();await snap('empty-reopened')
 await add(0);await snap('created');await dl('created')
})
await run('precision',async({change,snap,dl,reload})=>{
 await change('concentration',8.123456);await change('volume',125.654321);await reload();await snap('precision');await dl('precision')
})
console.log(id,'done')
})

