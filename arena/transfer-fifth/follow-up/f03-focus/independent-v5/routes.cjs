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
 await c.key('Control+a');await c.insert('海濱 雲朵');await c.key('Tab','blur-class',true)
 await c.save('id-class')
 await c.history('undo','undo-class');await c.save('class-undo')
 await c.history('undo','undo-id');await c.save('id-undo')
 await c.history('redo','redo-id');await c.save('id-redo')
 await c.history('redo','redo-class');const file=await c.save('class-redo')
 await c.begin(file,'lagoon')
 await c.shape('松灣5')
 await c.act('#elem_class input','click-class')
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
 await c.clickAt(b.x+125,b.y+117);await c.p.keyboard.type('N8');await c.read('rapid',true)
 await c.ime('沙','沙洲','ime')
 await c.act('#tool_select','finished-new',true)
 await c.act('#tool_text');await c.act('#svgcontent #pier')
 await c.key('End');await c.key('ArrowLeft');await c.key('ArrowLeft')
 await c.ime('晴','晴灣','inside')
 await c.act('#tool_select','finished-existing',true)
 const file=await c.save('texts')
 await c.begin(file);await c.read('text-reopen',true)
 await c.act('#tool_text');await c.act('#svgcontent #pier');await c.key('End')
 await c.key('i','new-suffix',true);await c.act('#tool_select');await c.save('continued')
}
async function double(c){
 await c.begin()
 await c.p.locator('#svgcontent #pier').dblclick();await c.read('double-click',true)
 await c.key('End');await c.key('ArrowLeft');await c.key('k','edited')
 await c.act('#tool_select','committed',true)
 await c.history('undo','undo',true);await c.save('undone')
 await c.history('redo','redo',true);await c.save('redone')
}
async function openUndo(c){
 await c.begin(); await c.history('undo','just-undo',true);await c.save('after-undo')
 await c.history('redo','just-redo',true);await c.save('after-redo')
}
const jobs=[]
const all={noEdit,edit,reverse,attrs,history,color,text,double,openUndo}
for(const [name,fn] of Object.entries(all)){
 if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
 for(const v of ['double','openUndo'].includes(name)?['v5','v4','upstream']:['noEdit','edit','reverse'].includes(name)?['v5','v4']:['v5']){
  for(const i of name==='double'?[0]:[0,1,2])jobs.push([v,i,name,fn])
 }
}
batch(jobs)

