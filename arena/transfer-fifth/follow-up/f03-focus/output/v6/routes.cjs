const {batch,assert}=require('./harness.cjs')
const cycle=async (c,step,reverse=false,preselect=false)=>{
 await c.begin()
 if(preselect)await c.shape('teak')
 await c.history('undo');await c.history('redo');await c.shape('lagoon')
 await c.key(reverse?'Shift+Tab':'Tab',step+'-cycle',true)
 if((await c.read('check')).focus!=='elem_id')await c.via('elem_id')
 return c.read(step+'-focused',true)
}
async function noEdit(c){
 await cycle(c,'first')
 await c.key('Tab');await c.key('Shift+Tab','returned',true)
 await c.save('unchanged')
}
async function edit(c){
 await cycle(c,'first')
 await c.key('End');await c.key('q','typed-q',true);await c.key('Tab','class-focus',true)
 await c.save('append')
 await c.history('undo','undo-append');await c.save('append-undo')
 await c.history('redo','redo-append');await c.save('append-redo')
}
async function reverse(c){
 await cycle(c,'reverse',true,true)
 await c.key('End');await c.key('z','typed-z',true);await c.key('Tab')
 await c.save('reverse')
}
async function attrs(c){
 await cycle(c,'rename')
 await c.key('Control+a');await c.insert('松灣5');await c.key('Tab','to-class',true)
 await c.key('Control+a');await c.insert('岸邊 雲雀');await c.key('Tab','blur-class',true)
 await c.save('id-class')
 await c.history('undo','undo-class');await c.save('class-undo')
 await c.history('undo','undo-id');await c.save('id-undo')
 await c.history('redo','redo-id');await c.save('id-redo')
 await c.history('redo','redo-class');const file=await c.save('class-redo')
 await c.begin(file,'lagoon')
 await c.shape('松灣5')
 await c.act('#elem_class input','click-class',true)
 await c.key('End');await c.key('d','append-d');await c.key('Tab','tab-leave')
 await c.save('more')
 await c.history('undo','undo-more');await c.save('more-undo')
 await c.history('redo','redo-more');await c.save('more-redo')
}
async function history(c){
 await c.begin()
 await c.via('tool_undo');await c.key('Enter','open-undone',true)
 await c.via('tool_redo');await c.key('Space','open-redone',true)
 await c.shape('lagoon');await c.key('ArrowRight','moved',true)
 await c.save('moved')
 await c.via('tool_undo');await c.key('Space','move-undone',true);await c.save('undone')
 await c.via('tool_redo');await c.key('Enter','move-redone',true);await c.save('redone')
}
async function color(c){
 await c.begin();await c.act('#palette-toggle');await c.act('#palette-multi')
 await c.act('#svgcontent #teak');await c.act('#svgcontent #lagoon','multi',true)
 await c.act('[aria-label="Fill with #3F3F3F"]','colored',true)
 await c.act('#palette-multi');await c.act('#palette-toggle')
 await c.history('undo','revert',true);await c.history('redo','reapply',true)
 await c.shape('estuary');await c.act('#elem_class input','class-focus',true)
 await c.key('End');await c.key('v','modified',true);await c.key('Tab')
 const file=await c.save('integrated')
 await c.begin(file);await c.read('integrated-open',true)
}
async function text(c){
 await c.begin();await c.act('#tool_text')
 const b=await c.p.locator('#svgcontent #teak').boundingBox()
 await c.clickAt(b.x+125,b.y+117);await c.p.keyboard.type('D6');await c.read('rapid',true)
 await c.ime('灣','灣澳','ime')
 await c.act('#tool_select','finished-new',true)
 await c.act('#tool_text');await c.act('#svgcontent #pier')
 await c.key('End');await c.key('ArrowLeft');await c.key('ArrowLeft')
 await c.ime('泉','泉水','inside')
 await c.act('#tool_select','finished-existing',true)
 const file=await c.save('texts')
 await c.begin(file);await c.read('text-reopen',true)
 await c.act('#tool_text');await c.act('#svgcontent #pier');await c.key('End')
 await c.key('i','new-suffix',true);await c.act('#tool_select');await c.save('continued')
}

async function observe(c,label){
 await c.p.waitForTimeout(550)
 let row=await c.read(label,true)
 row.hit=await c.p.evaluate(()=>{
   const host=document.activeElement
   let input=host;while(input.shadowRoot?.activeElement)input=input.shadowRoot.activeElement
   const r=input.getBoundingClientRect()
   const visible=[]
   for(let x=Math.floor(r.left);x<Math.ceil(r.right);x++)if(document.elementFromPoint(x,r.top+r.height/2)===host)visible.push(x)
   return {id:host.id,value:input.value,box:[r.left,r.right],uncovered:[visible[0],visible[visible.length-1]],uncoveredWidth:visible.length}
 })
}
async function flow(c){
 await c.begin();await c.history('undo');await c.history('redo')
 await c.shape('lagoon');await c.via('elem_id');await observe(c,'initial')
 await c.key('End');await c.key('q');await observe(c,'appended')
 await c.key('Control+a');await c.p.keyboard.type('Elm');await observe(c,'replaced')
 await c.key('Tab');await observe(c,'class')
 await c.save('rename')
 await c.history('undo','rollback-one');await c.save('rename-undo')
 await c.history('redo','redo-one');const native=await c.save('rename-redo')
 await c.begin(native,'lagoon');await c.shape('Elm')
 await c.act('#elem_id input');await observe(c,'reloaded-click')
 await c.key('End');await c.key('r');await c.key('Tab')
 await c.save('renewed');await c.history('undo');await c.save('renewed-undo')
 await c.history('redo');await c.save('renewed-redo')
}
async function switchShape(c){
 await c.begin();await c.history('undo');await c.history('redo')
 await c.shape('lagoon');await c.via('elem_id');await c.shape('estuary')
 const s=await c.read('after-switch',true)
 if(s.focus==='elem_id'){
  await c.key('End');await c.key('v','suffix',true)
 }else{
  await c.key('ArrowRight','arrow',true)
 }
 await c.save('after-switch')
}

const jobs=[]
for(const [name,fn] of Object.entries({noEdit,edit,reverse,attrs,history,color,text,flow,switchShape})){
  if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
  for(const i of [0,1,2]) jobs.push(['v6',i,name,fn])
}
batch(jobs)
