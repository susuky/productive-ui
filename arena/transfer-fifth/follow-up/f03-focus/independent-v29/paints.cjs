const {main,open,drive,file,save,z,y,Y}=require('./suite-b.cjs')
const {openEditorPage}=require('../replay-support/editor.cjs')
const fs=require('fs')
const record=async(a,n,extra={},shot=false)=>a.mark(n,{...extra,...await a.page.evaluate(()=>{let v=id=>document.getElementById('palette-'+id)
return {palette:v('list')?.value,list:[...v('list').options].map(o=>o.value),scope:v('scope')?.textContent,multi:v('multi').ariaPressed,swatches:[...v('swatches').querySelectorAll('button')].map(b=>b.ariaLabel||b.title||b.textContent).slice(0,4),alert:v('status')?.textContent}})},shot)
const typefield=async(a,sel,value)=>{await a.act(sel);await a.key('Control+a');await a.type(value)}
const hex=(a,i,v)=>typefield(a,'#palette-rows input[aria-label="Hex color '+i+'"]',v)
const pick=(a,i)=>a.act('#palette-swatches button:nth-child('+i+')')
async function create(a,name='Fogbank'){
 await a.act('#palette-new');await typefield(a,'#palette-name',name);await hex(a,1,'#0A9371');await a.act('#palette-add');await hex(a,2,'#9615B2');await a.act('#palette-add');await hex(a,3,'#C76203');await a.act('#palette-save');await record(a,'created',{},true)
}
async function importSwatches(a,filename,label){
 let promise=a.page.waitForEvent('filechooser');await a.act('#palette-import');await(await promise).setFiles(file(filename));await a.page.waitForFunction(()=>document.querySelector('#palette-list').options.length>1);await record(a,label,{},true)
}
async function editor(a){
 let {page,act,key,svg,download}=a
 await open(a);await act('#boxIris');await act('#palette-toggle');let first=await record(a,'start')
 await create(a);await pick(a,1);await record(a,'green');await act('#boxIris');await key('ArrowRight');await record(a,'moved')
 await act('#palette-edit');await typefield(a,'#palette-name','Fogbank II');await act('#palette-save');await record(a,'rename')
 await act('#palette-edit');await hex(a,1,'#2B81CF');await act('#palette-save');await record(a,'change')
 await act('#palette-edit');await act('#palette-rows [aria-label="Move color 1 down"]');await act('#palette-save');await record(a,'reorder')
 await act('#palette-edit');await act('#palette-rows [aria-label="Remove color 3"]');await act('#palette-save');await record(a,'remove')
 let name=await download('#palette-export','pond.json');await record(a,'exported',{name})
 await act('#palette-edit');await act('#palette-save');await record(a,'unchanged')
 await act('#palette-edit');await act('#palette-delete');if(await page.locator('#palette-dialog[open] #palette-delete').isVisible())await act('#palette-delete');await record(a,'delete',{},true)
 let current=await a.state(),steps=current.history[0]-first.history[0]
 for(let i=1;i<=steps;i++){await act('#tool_undo');await record(a,'undo-'+i)}
 for(let i=1;i<=steps;i++){await act('#tool_redo');await record(a,'redo-'+i)}
 await act('#tool_undo');await record(a,'revive')
 await importSwatches(a,a.prefix+'-pond.json','dup');await record(a,'dup-final')
 await act('#arcIris');await pick(a,1);await record(a,'dup-paint');await act('#tool_undo');await record(a,'undo-paint');await act('#tool_undo');await record(a,'undo-import');await act('#tool_redo');await record(a,'redo-import');await act('#tool_redo');await record(a,'redo-paint')
 await record(a,'svg',{name:await svg('painted')})
 let {page:next,act:tap}=await openEditorPage(a.c);await tap('#palette-toggle');save(a.prefix+'-storage.json',await next.locator('#palette-list').evaluate(l=>[l.value,[...l.options].map(o=>o.value)]));await next.close()
}
async function painting(a,source,shift){
 let {page,act,tap,glyph,key,kb}=a
 await open(a);await act('#palette-toggle')
 if(source)await importSwatches(a,source,'import');else await create(a)
 let t=await glyph('aIris',1,.37);await tap(t);await record(a,'text');await pick(a,2);await record(a,'single',{},true);await act('#tool_undo');await record(a,'single-undo');await act('#tool_redo');await record(a,'single-redo')
 await act('#boxIris')
 if(!shift)await act('#palette-multi')
 for(let [k,sel] of [['group','#leafIris'],['text-add','#bIris'],['path','#arcIris'],['group-remove','#fruitIris'],['text-remove','#aIris'],['path-remove','#arcIris'],['group-add','#fruitIris'],['path-add','#arcIris'],['text-return','#bIris'],['box-remove','#boxIris']]){
 await act(sel,shift?{modifiers:['Shift']}:{})
 await record(a,k)
 }
 await pick(a,1);await record(a,'all',{},true);await act('#tool_undo');await record(a,'before-all');await act('#tool_redo');await record(a,'redo-all')
 await record(a,'svg',{name:await a.svg('multi')})
}
main(async(work,b,sizes)=>{for(let s of sizes){
 await work('palette',s,editor)
 let source=s[0]+'-palette-pond.json'
 for(let flag of [false,true])await drive(work,s,flag?'shift':'multi',a=>painting(a,fs.existsSync(file(source))?source:null,flag),'multi','twinIris')
}})
