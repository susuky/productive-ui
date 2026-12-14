const {run,A}=require('./harness.cjs')
const factors={'':1,px:1,mm:96/25.4,cm:96/2.54,in:96,pt:96/72,pc:16}
const attrs={x:'selected_x',y:'selected_y',width:'rect_width',height:'rect_height',rx:'rect_rx',angle:'angle'}
function px(v,attr,unit="px"){if(!v)return 0;let a=String(v).trim().match(/^([+-.\d]+)([a-z%]*)$/);if(!a)return NaN;return Number(a[1])*(a[2]==='%'?(['height','y'].includes(attr)?304:218)/100:factors[a[2]||unit])}
const U=['px','mm','cm','in','pt','pc','%'],finish=['Enter','Tab','leave'],input=['type','insert','paste']
async function edits(t,rows,unit='px'){
let {check,mark,open,shape,act,read,field,undo,redo,loc,download,events,key,point,abs}=t
await open()
if(unit!=='px'){await act('#main_button');await act('#tool_editor_prefs');await loc('#base_unit').selectOption(unit);await act('#tool_prefs_save')}
let i=0;t.out.unit=unit;t.out.measure=[]
for(let [attr,v,k='Enter',type='type',expected] of rows){
let id=attrs[attr],tag=++i+'-'+attr+'-'+v+'-'+k,s=await read()
if(!s.selected.includes('jetty'))await shape('jetty')
let prior=await mark(tag+'-start'),readv=s=>attr==="angle"?(parseFloat((s.objects.jetty.transform||'').replace(/rotate\(/,''))||0):px(s.objects.jetty[attr],attr)
let start=readv(prior),base=px(v,attr,unit),step={'ArrowUp':1,'ArrowDown':-1,'inc':1,'dec':-1}[k]||0,exp=expected==='old'?start:expected??base+step*factors[unit]
let action={leave:()=>shape('sail'),inc:()=>act('#'+id+' #upButton'),dec:()=>act('#'+id+' #downButton')}[k]||k
await field(id,v,action,type)
let q=await mark(tag+'-commit'),actual=readv(q),display=await loc('#'+id+' input').inputValue()
let m={tag,type,attr,v,k,start,base,exp,actual,display,step:q.history[0]-prior.history[0]}
const eq=(tag,a,e)=>check(tag,a,e,Math.abs(a-e)<0.0005)
eq(tag,actual,exp)
if(k!=='leave'&&expected!=='old'&&attr!=='angle')eq(tag+'-display',px(display,attr,unit),exp)
if(attr==='rx')eq(tag+'-ry',px(q.objects.jetty.ry,'ry'),exp)
check(tag+'-step',m.step,Math.abs(exp-start)>0.00001?1:0)
if(m.step){await undo();let u=await mark(tag+'-undo');m.undo=readv(u);eq(tag+'-undo',m.undo,start);await redo();let r=await mark(tag+'-redo');m.redo=readv(r);eq(tag+'-redo',m.redo,actual)}
if(type==='paste')check(tag+'-paste',events.slice(prior.ev,q.ev).some(e=>e[1]==='input'&&e[5]==='insertFromPaste'&&e[2]),true)
if(expected!=='old'){m.file=await download(tag,i%2?'#tool_save_as':'#tool_save')}
t.out.measure.push(m)
}
await mark('complete',true)
}
let rows=U.map((u,i)=>[['x','width','height','y','width','height','x'][i],['19.625','17.421','1.138','0.15625','45.375','2.59375','6.25'][i]+u,finish[i%3],input[i%3]])
rows.push(['height','11.375%','Tab','paste'],['width','28.875%','leave','insert'],['y','5.3125%','Enter','type'],['x','0','Tab'],['x','-3.25','Enter'],['x','14.35mm','Escape','type','old'])
let step=[['width','53.75','ArrowUp'],['height','11.125mm','dec'],['x','-2.875','ArrowDown'],['x','-0.09375in','inc'],['y','3.5mm','ArrowUp'],['height','29.75px','ArrowDown'],['width','0.87','ArrowDown','type',.87],['width','63.75','Tab'],['height','0.13mm','dec','type',.13*factors.mm],['height','39.875','Enter'],['height','-13.2','Tab','type','old'],['height','0.495','leave'],['height','32.9','Enter'],['width','13.375mm','inc'],['x','18.75','Tab'],['y','12.375','leave']]
let rad=U.map((u,i)=>['rx',['6.47','2.375','0.272','0.109375','7.375','0.638','4.625'][i]+u,finish[(i+1)%3],input[(i+2)%3]])
rad.push(['rx','3.375','Enter'],['rx','1.17mm','ArrowUp'],['rx','0.0625in','ArrowDown'],['rx','0.352cm','inc'],['rx','6.625pt','dec'],['rx','.47px','ArrowDown','type',.47],['rx','999.438','ArrowUp','type',999.438],['rx','999.719px','inc','type',999.719],['rx','0.011pc','dec','type',.176],['rx','0','leave'],['rx','8.4375','Tab'])
let tasks={units2:t=>edits(t,rows),step:t=>edits(t,step),radius2:t=>edits(t,rad)}
for(let base of ['cm','mm','pt','pc','in'])tasks['base-'+base]=t=>edits(t,[['rx',String(9/factors[base]),'Enter'],['rx','2.9mm','Tab'],['rx','11.875px','leave'],['rx','0.125in','ArrowUp'],['rx','4.85%','inc'],['rx','2.31mm','Enter']],base)
run(tasks)
