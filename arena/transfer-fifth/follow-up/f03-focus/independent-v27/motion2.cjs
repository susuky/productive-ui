const {run,A,B,U,N,fs}=require('./common.cjs')
const eq=(s)=>s.objects?.jetty
async function cycle(t,tag,fn,extract,expect){
let {check,mark,undo,redo}=t
let s=await mark(tag+'-before')
await fn()
let a=await mark(tag+'-after')
if(expect!==undefined)check(tag,extract(a),expect)
check(tag+'-step',a.history[0],s.history[0]+1)
if(s.history[0]!==a.history[0]){await undo();let u=await mark(tag+'-undo');check(tag+'-undo',extract(u),extract(s));await redo();let r=await mark(tag+'-redo');check(tag+'-redo',extract(r),extract(a))}
}
async function draw(t){
let {act,k,key,point,drag,abs,check,mark,download,shape,undo,redo,field}=t
await mark('empty')
await act('#tools_rect')
await drag(await abs(19,26),await abs(83,82));let a=await mark('draw-rect',true), id=Object.keys(a.objects)[0];check('rectangle',!!a.objects[id]?.width,true)
await act('#tool_line');await drag(await abs(104,35),await abs(181,92));let l=await mark('draw-line',true),line=Object.keys(l.objects).at(-1);check('line',!!l.objects[line]?.x2,true)
await act('#tool_select');await shape(id);await shape(line,true);let m=await mark('multi');check('shift',m.selected.sort(),[id,line].sort())
await cycle(t,'group',()=>act('#tool_group_elements'),s=>Object.keys(s.objects).sort())
let g=(await mark('grouped',true)).selected[0]
await point(await abs(47,49));await cycle(t,'nudge-group',()=>key('ArrowRight'),s=>s.objects[id]?.bounds.slice(0,2))
await point(await abs(48,49));await act('#tool_ungroup');await mark('ungroup',true)
await point(await abs(62,190));await shape(id);await cycle(t,'rotate',()=>field('angle','27'),s=>s.objects[id]?.transform)
await mark('rotated',true);await download('rotated')
await act('se-text#sidepanel_handle');await act('se-button#layer_new')
let q=await mark('new-layer',true);check('layer-created',q.layers.map(x=>x[0]),['Layer 1','Iris Coast'])
await act('se-text#sidepanel_handle');await act('#tools_rect');await drag(await abs(44,121),await abs(139,172));let r=await mark('layer-rect',true);check('layer-draw',Object.keys(r.objects).length,Object.keys(q.objects).length+1);await download('two-layers')
await undo();await undo();await mark('undo-layer');await redo();await redo();await mark('redo-layer');await download('layers-redone','#tool_save')
}
async function layers(t){let {act,key,point,drag,abs,mark,check,download,undo,redo}=t;await act("se-text#sidepanel_handle");await act('se-button#layer_new');let s=await mark('created',true);check('layer',s.layers.map(x=>x[0]),['Layer 1','Iris Coast']);await act("se-text#sidepanel_handle");await act('#tools_rect');await drag(await abs(24,46),await abs(152,119));let z=await mark('drawn',true);await download('newlayer');await undo();await undo();check('undo',(await mark('undone')).layers.length,1);await redo();await redo();check('redo',(await mark('redone')).layers,z.layers);await download('redone')}
async function identifiers(t){
let {open,act,key,k,shape,mark,check,field,download,undo,redo,loc}=t
await open();await shape('jetty');let id0='jetty'
for(let [id,val,end] of [['elem_id','dawn_harbor','Enter'],['elem_id','dawn_jetty','Tab'],['elem_class','cedar','Enter'],['elem_class','cedar-bay','Tab'],['selected_x','23.625','Enter'],['selected_y','19.5','Tab']]){
let attr=({elem_id:'id',elem_class:'class',selected_x:'x',selected_y:'y'})[id]
if(!(await t.read()).selected.includes(id0))await shape(id0);let before=await mark('prior-'+val);await act('#'+id+' input');await key('Control+a');let selected=await loc('#'+id+' input').evaluate(e=>[e.value,e.selectionStart,e.selectionEnd]);check('Ctrl-a-'+val,selected.slice(1),[0,selected[0].length]);await k.type(val);await key(end)
let a=await mark('after-'+val);let v=attr==='id'?val:id0;check('field-'+val,a.objects[v]?.[attr],val);check('one-'+val,a.history[0],before.history[0]+1)
if(a.history[0]>before.history[0]){await undo();let u=await mark('undo-'+val);check('undo-'+val,u.objects[id0]?.[attr],before.objects[id0]?.[attr]);await redo();let r=await mark('redo-'+val);check('redo-'+val,r.objects[v]?.[attr],val)}
id0=v
if(end==='Tab'){await shape('sail');let s=await mark('select-sail-'+val);await key('ArrowDown');let d=await mark('move-sail-'+val);check('nudge-'+val,+d.objects.sail.y,+s.objects.sail.y+1);await field('selected_x',String(+s.objects.sail.x-2),'Enter');let n=await mark('edit-sail-'+val);check('re-edit-'+val,+n.objects.sail.x,+s.objects.sail.x-2);await shape(id0)}
}
if(!(await t.read()).selected.includes(id0))await shape(id0);let before=await mark('before-dupe');await field('elem_id','sail','Enter');let s=await mark('dupe',true);check('dupe',[!!s.objects[id0],s.history],[true,before.history]);await download('identifiers')
}
async function keyboard(t){
let {act,open,shape,key,mark,check,read,drag,mobile,loc,download}=t
await open();await shape('jetty');await key('ArrowRight');await key("ArrowDown");let a=await mark('moved')
if(mobile){let u=await loc('#tool_undo').boundingBox();await drag([u.x+16,u.y+16],[43,u.y+16]);let s=await mark('swipe',true);check('swipe',s.history,a.history)}
let path=[]
for(let i=0;i<80;i++){await key("Tab");let f=(await read()).focus;path.push(f);if(f[0]==='tool_undo')break}
t.out.tabpath=path;let f=await mark("tab",true);check("undo-focus",f.focus[0],"tool_undo")
if(f.focus[0]!=='tool_undo')return
for(let [k,n,id] of [['Enter',-1,'tool_undo'],['Space',-2,'tool_undo'],['Tab',-2,'tool_redo'],['Space',-1,'tool_redo'],['Enter',0,'tool_redo']]){
await key(k);let x=await mark(k+n);check('key-'+k+n,[x.focus[0],x.history[0]],[id,a.history[0]+n])}
await key("Escape");await key('ArrowRight');let e=await mark('escape');check('move-after-escape',+e.objects.jetty.x,+a.objects.jetty.x+1)
await act('#tool_undo');await act('#tool_redo');await key('ArrowDown');let y=await mark('move-after-toolbar');check('move-after-toolbar',+y.objects.jetty.y,+e.objects.jetty.y+1);await download("keys")
}
run({draw2:draw,ids2:identifiers})
