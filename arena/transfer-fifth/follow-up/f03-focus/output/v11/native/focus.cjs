const {suite,by}=require('./h2.cjs')
const tests={}
for(let end of ['Tab','Enter']){
tests[end]=async d=>{
const {choose,tap,prop,state,key,settle,ok,undo,redo,save,fresh}=d
await choose('Cove.svg')
let id='drum',fields=[['elem_id','mast'],['elem_class','north'],['selected_x',19],['selected_y',21]],turn=0
for(let [field,value] of fields){
 await tap('#svgcontent #'+id);await prop(field,value,end);let a=await state(field+'-after')
 if(field==='elem_id'&&by(a,'mast'))id='mast'
 let attr={elem_id:'id',elem_class:'class',selected_x:'x',selected_y:'y'}[field],v=attr==='id'?id:by(a,id)?.attr[attr]
 ok('property '+field,String(v)===String(value),[v,a.active]);await tap('#svgcontent #bar');let p=await state(field+'-switch',false);await key('ArrowRight');await settle();let m=await state(field+'-move')
 ok('nudge '+field,by(m,'bar')?.rect[0]===by(p,'bar')?.rect[0]+1&&m.selection[0]==='bar',[m.active,by(m,'bar')?.rect])
 await prop('elem_class','hull'+(++turn),'Enter');const t=await state(field+'-class',false)
 ok('retype '+field,by(t,'bar')?.attr.class==='hull'+turn,by(t,'bar')?.attr)
}
await tap('#svgcontent #'+id);await prop('rect_width',58);await prop('rect_height',32);await prop('angle',15);let g=await state('dims')
ok('size angle',by(g,id).rect[2]===58&&by(g,id).rect[3]===32&&by(g,id).attr.transform?.includes('15'),by(g,id).attr)
let file=await save('edited',true);await fresh();await choose(file,id);await tap('#svgcontent #'+id);await key('ArrowDown');await state('again')
},
tests['dup'+end]=async d=>{
 await d.choose('Cove.svg');await d.tap('#svgcontent #drum');await d.prop('elem_id','bar',end);const a=await d.state('first')
 d.ok('unique id',a.shape.filter(s=>s.id==='bar').length===1,a.shape.map(x=>x.id))
 await d.tap('#svgcontent #bar');await d.key('ArrowRight');const q=await d.state('nudge')
 d.ok('next nudge',by(q,'bar')?.rect[0]===88,by(q,'bar')?.rect)
 await d.save('unique',true)
}}
tests.tools=async d=>{
 let {choose,tap,key,state,undo,redo,ok,drag,w,m}=d
 await choose('Cove.svg');await tap('#svgcontent #drum');await key('ArrowRight');let start=await state('start')
 if(m){
 await drag([128,21],[62,21]);let sw=await state('swipeUndo');ok('swipe Undo',sw.undo===start.undo&&sw.redo===start.redo&&by(sw,'drum').rect[0]===13,sw.toolbar)
 }
 let u=await undo('undo');if(m){await drag([165,22],[80,21]);let sw=await state('swipeRedo');ok('swipe Redo',sw.undo===u.undo&&sw.redo===u.redo,sw.toolbar)}
 let r=await redo('redo');ok('tap history',by(u,'drum')?.rect[0]===12&&by(r,'drum')?.rect[0]===13,[u.active,r.active])
 if(!r.selection.length)await tap('#svgcontent #drum')
 await key('ArrowRight');let k=await state('move');ok('keyboard after tap',by(k,'drum').rect[0]===14,k.active)
 let reach=async name=>{let log=[];for(let n=0;n<42;n++){await key('Tab');let hit=await d.p.evaluate(()=>document.activeElement.id||document.activeElement.tagName);log.push(hit);if(hit===name)break}d.notes.push([name,log]);return log.at(-1)===name}
 for(let [id,action] of [['tool_undo','Enter'],['tool_redo','Space']]){if(await reach(id)){await state(id+'-ready');await key(action);let q=await state(id+'-after');ok('key '+id,by(q,'drum')?.rect[0]===(id==='tool_undo'?13:14),[q.active,q.selection])}else ok('Tab '+id,false)}
 await tap('#svgcontent #bar');await key('ArrowDown');const a=await state('post-key');ok('nudge after keyboard history',by(a,'bar')?.rect[1]===14,a.active)
}
suite('focus',tests)
