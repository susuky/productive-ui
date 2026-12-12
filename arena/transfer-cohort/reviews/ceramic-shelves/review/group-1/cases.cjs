const fs=require('node:fs'), path=require('node:path'), {isDeepStrictEqual:eq}=require('node:util')
const {ROOT,OUT,entries,viewports,input,save,file,snap,pause,visible,run}=require('./shared.cjs')
const {active,piece,keyTo,shift,drag}=require('./practice.cjs')
const original=JSON.parse(fs.readFileSync(path.join(ROOT,'original/load.json')))
const edits={note:'  試燒 "Morrow" — 藍釉\n第二行「底圈」 & handle  ',prior:'原有筆記 "窯"\nKeep me.'}
const changed=(data,id,fields)=>({...data,pieces:data.pieces.map(p=>p.id===id?{...p,...fields}:p)})
const core=({history,...v})=>v
const placed=changed(original,'P01',{shelfId:input.valid.shelf,x:input.valid.x,y:input.valid.y})
const annotated=changed(placed,'P03',{note:edits.note})
const empty={...original,title:'Empty load',pieces:[]}
const legacy=changed(original,'P04',{note:edits.prior})
const boards=p=>p.locator('#shelves .surface,#shelves .board')
const submit=p=>p.getByRole('button',{name:/^(Apply position|Move( piece)?)$/i})
const attempt=[['overlap','P01','S2',30,30,/overlaps.*P02|overlaps.*Tall vase/i],['outside','P01','S1',360,20,/outside/i],['height','P02','S1',290,20,/230.*160/i],['sliver','P01','S2',25,99,/overlaps.*P02|overlaps.*Tall vase/i]]
async function note(p,id,text,saveIt=true){await p.locator('[data-note="'+id+'"]').click();const field=p.locator('#note textarea');const old=await field.inputValue();await field.fill(text);await p.locator('#note button[value="'+(saveIt?'save':'cancel')+'"]').click();await pause(p,90);return old}
async function open(p,f,emptySelector){const control=emptySelector||await p.locator('#open').isVisible()&&'#open'||'#import'
const chooser=p.waitForEvent('filechooser');await p.locator(control).click();await (await chooser).setFiles(f);await pause(p,220)}
async function form(p,id,shelf,x,y){await piece(p,id).click();if(!await p.locator('#shelf').isVisible())await p.locator('#mobileEdit').tap()
await p.locator('#shelf').selectOption(shelf);await p.locator('#x').fill(String(x));await p.locator('#y').fill(String(y));await submit(p).click();await pause(p,85)}
async function metrics(p){return p.evaluate(()=>{const W=document.documentElement.scrollWidth
const columns=Array.from(document.querySelectorAll('#shelves .surface,#shelves .board')).map((b,i)=>{const r=b.getBoundingClientRect(),scale=420/r.width
const pcs=Array.from(b.querySelectorAll('button')).map(btn=>{const t=btn.getBoundingClientRect();return {id:btn.innerText.trim(),x:(t.left-r.left)*scale,y:(t.top-r.top)*scale,width:t.width*scale,depth:t.height*scale}})
return {id:b.dataset.shelf||b.dataset.shelfId,left:r.left,right:r.right,width:r.width,depth:r.height,aspect:r.width/r.height,pcs}})
return {W,columns,text:document.body.innerText,box:document.querySelector('#pieces').innerText}})}
function fixture(d){return d.columns.length===2&&original.shelves.every(s=>{const b=d.columns.find(a=>a.id===s.id)
const pieces=original.pieces.filter(p=>p.shelfId===s.id)
return b&&b.pcs.length===pieces.length&&Math.abs(b.aspect-s.width/s.depth)<0.002&&d.text.includes(s.clearance+' mm')&&pieces.every(p=>{const x=b.pcs.find(q=>q.id===p.id);return x&&['x','y','width','depth'].every(k=>Math.abs(x[k]-p[k])<0.3)&&d.box.includes([p.width,p.depth,p.height].join(' × '))})})}
async function controls(p){return p.evaluate(()=>{const W=document.documentElement.scrollWidth,values=Array.from(document.querySelectorAll('#shelf,#x,#y')).map(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);const text=el.selectedOptions?.[0]?.text||el.value
const ctx=document.createElement('canvas').getContext('2d');ctx.font=[s.fontWeight,s.fontSize,s.fontFamily].join(' ')
return {id:el.id,value:el.value,text,width:r.width,left:r.left,right:r.right,y:r.y,height:r.height,content:el.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),ink:ctx.measureText(text).width,font:s.fontSize}})
return {W,values,scrollY,innerHeight}})}
function createSession(alias,fresh,url){
const prefix='proof/'+alias+'/',errors=[],record={alias,errors,downloads:{},flow:{}}
async function grab(p,label,expected){const rel=prefix+label+'.json',download=p.waitForEvent('download');await p.locator('#download').click();const d=await download;await d.saveAs(file(rel));const raw=JSON.parse(fs.readFileSync(file(rel)));record.downloads[label]={rel,suggestedFilename:d.suggestedFilename(),matches:expected===undefined?null:eq(core(raw),expected)};return raw}
async function photo(p,label){await snap(p,prefix+label)}
async function scenario(name,fn,viewport=viewports[0],product=alias){const info=record.flow[name]={viewport,product}
let p;try{p=await fresh(product,viewport,errors);await fn(p,info);info.finished=true}
catch(e){info.error=e.stack||String(e);errors.push({name,error:info.error});if(p)await photo(p,name+'-failed').catch(()=>{})}
finally{if(p)await p.context().close()}}
return {alias,fresh,url,prefix,errors,record,grab,photo,scenario}}
async function keyboardCase(s){const {scenario,photo,grab}=s
await scenario('keyboard',async(p,d)=>{
d.trace=[];d.geometry=await metrics(p);d.geometryOK=fixture(d.geometry);await grab(p,'initial',original)
await p.reload();await keyTo(p,'shelf',d.trace);await p.keyboard.press('ArrowDown')
await shift(p,'x',20,false,d.trace);await shift(p,'y',190,false,d.trace);await p.keyboard.press('Tab');d.trace.push(await active(p));await p.keyboard.press('Enter');await pause(p)
d.aria=await piece(p,'P01').getAttribute('aria-label');d.geometryAfter=await metrics(p);await photo(p,'keyboard');await grab(p,'valid',placed)
await p.reload();await pause(p);d.afterReload=await metrics(p);await photo(p,'reopened');await grab(p,'reopened',placed)
await p.locator('#undo').click();await pause(p);await photo(p,'undo');await grab(p,'undo',original);d.undoDisabled=await p.locator('#undo').isDisabled()
await p.reload();await pause(p);await grab(p,'undo-reload',original)})}
async function ruleCase(s){const {scenario,photo,grab}=s
await scenario('rules',async(p,d)=>{const before=await grab(p,'before-rules',original)
for(const [key,id,shelf,x,y,re] of attempt){await form(p,id,shelf,x,y)
const msg=await p.locator('#invalid,#feedback,#position-error,#placement-error').first().innerText()
await photo(p,key);const raw=await grab(p,key,original);d[key]={id,shelf,x,y,msg,reason:re.test(msg),unchanged:eq(raw,before)}}
d.undoDisabled=await p.locator('#undo').isDisabled()
await form(p,'P01','S2',25,100);await photo(p,'edge');await grab(p,'edge',changed(original,'P01',{shelfId:'S2',x:25,y:100}))
await form(p,'P01','S2',300,240);await photo(p,'corner');await grab(p,'corner',changed(original,'P01',{shelfId:'S2',x:300,y:240}))})}
async function transferCase(s){const {scenario,photo,grab,prefix}=s
await scenario('source',async(p,d)=>{await form(p,'P01','S2',20,190)
d.old=await note(p,'P03',edits.note);await p.reload();await pause(p);await photo(p,'source');await grab(p,'handoff',annotated)})
await scenario('destination',async(p,d)=>{d.clean=await p.evaluate(()=>localStorage.getItem('ceramic-shelves-v1')===null)
await open(p,file(prefix+'handoff.json'));await photo(p,'destination');const a=await grab(p,'destination',annotated);d.downloadEqual=eq(a,JSON.parse(fs.readFileSync(file(prefix+'handoff.json'))))
d.opened=await note(p,'P03','Cancel this',false);await grab(p,'cancelled',annotated)
await p.reload();await pause(p);await p.locator('#undo').click();await grab(p,'reverse-note',placed);await p.locator('#undo').click();await grab(p,'reverse-move',original)
await open(p,file(prefix+'handoff.json'));await form(p,'P01','S2',21,190);await p.reload();await pause(p)
await photo(p,'continued');await grab(p,'continued',changed(annotated,'P01',{x:21}));await p.locator('#undo').click();await grab(p,'continued-undo',annotated)})}
async function legacyCase(s){const {alias,scenario,photo,grab,url,prefix}=s
await scenario('legacy',async(p,d)=>{await note(p,'P04',edits.prior);await grab(p,'legacy-original',legacy)
await p.goto(url+alias+'/index.html');await pause(p);await photo(p,'legacy-read');await grab(p,'legacy-read',legacy)
await open(p,path.join(ROOT,'original/load.json'));await grab(p,'legacy-reset',original)
d.originalText=await note(p,'P04',edits.prior);await p.reload();await pause(p);await grab(p,'legacy-reload',legacy)
await open(p,file(prefix+'legacy-original.json'));await p.reload();await pause(p);await grab(p,'legacy-import',legacy)
await open(p,file('inputs/empty.json'));await p.reload();await pause(p);await photo(p,'empty');d.empty=await visible(p)
await grab(p,'empty',empty);const entry=p.locator('#load-empty,#open-empty,#empty-open');d.emptySelector=await entry.isVisible()?'#'+await entry.getAttribute('id'):'#import';await open(p,file(prefix+'legacy-original.json'),d.emptySelector);await grab(p,'empty-recovered',legacy)
},viewports[0],'original')}
module.exports={original,edits,changed,core,placed,annotated,empty,legacy,attempt,boards,submit,note,open,form,metrics,fixture,controls,createSession,keyboardCase,ruleCase,transferCase,legacyCase,eq}
