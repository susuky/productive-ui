const {run,art,screens,util,orig,fs}=require('./util.cjs')
const mode=process.argv[2]||'num'
const nmap={rect_width:'width',rect_height:'height',rect_rx:'rx',selected_x:'x',selected_y:'y',opacity:'opacity',angle:'transform',stroke_width:'stroke-width'}
const tests=[
 ['rect_rx','2.41mm','Enter','type',2.41*96/25.4],['rect_rx','0.083in','Tab','insert',7.968],['rect_rx','3.81%','#svgcontent #lake','paste',236*.0381],['rect_rx','4.173pt','Enter','paste',4.173*4/3],['rect_rx','0.371pc','Tab','type',.371*16],['rect_rx','0.193cm','Enter','insert',.193*96/2.54],['rect_rx','6.981px','ArrowDown','type',5.981],['rect_rx','7.458','upButton','insert',8.458],
 ['rect_width','0.49','ArrowDown','type',.49],['rect_width','0.117mm','downButton','type',.117*96/25.4],['rect_height','0','ArrowDown','type',0],['rect_height','-1.09','Enter','type','reject'],['rect_height','0.173px','Enter','type',.173],['rect_width','18.73%','Tab','paste',236*.1873],['rect_height','13.82%','Enter','insert',242*.1382],
 ['selected_x','-4.517','ArrowUp','type',-3.517],['selected_x','-2.517','downButton','type',-3.517],['selected_y','0','Tab','type',0],['selected_y','-.193cm','ArrowDown','type',-.193*96/2.54-1],['selected_x','16.598mm','Escape','type','reject'],['selected_x','1.371cm','#svgcontent #lake','paste',1.371*96/2.54],
 ['opacity','98.4','ArrowUp','type',.984],['opacity','2.3','downButton','type',.023],['opacity','100','upButton','type',1],['opacity','0','ArrowDown','type',0],['opacity','72.65','Tab','type',.7265],['opacity','86.47','ArrowDown','type',.8147],
 ['stroke_width','98.65','upButton','type',98.65],['stroke_width','0.45','ArrowDown','type',.45],['stroke_width','1.57','Enter','type',1.57],['rect_width','37.418px','upButton','type',38.418],['rect_height','2.315pc','ArrowDown','paste',2.315*16-1],['angle','32.59','Enter','type','rotate']]
async function test(e){let {p,w,ctx,say,open,act,settle,record,key,shape,state,field,download,reopen,loc,hist,sel,history,ss,menu,touch,focus}=util(e)
await open(art,'fir');if(await loc('#tool_open').isVisible())await act('#main_button')
if(mode==='base'){await menu('#tool_editor_prefs');await loc('#base_unit').selectOption('mm');await act('#tool_prefs_save');await settle();if(await loc('#tool_open').isVisible())await act('#main_button')}
async function check(id){let a=await p.evaluate(([attr,id])=>{let e=document.querySelector('#svgcontent #fir'),r=e.getBBox(),field=document.getElementById(id),c=window.svgEditor.svgCanvas;return {v:e.getAttribute(attr),geom:r[attr],value:field?.value,ry:e.getAttribute('ry'),undo:c.undoMgr.getUndoStackSize(),redo:c.undoMgr.getRedoStackSize(),xml:e.outerHTML,focus:document.activeElement.id,sel:c.getSelectedElements().filter(Boolean).map(e=>e.id)}},[nmap[id],id]);return a}
let list=mode==='base'?[['rect_rx','2.619','Enter','type',2.619*96/25.4],['rect_rx','6.981px','Tab','type',6.981],['rect_rx','0.193cm','Enter','insert',.193*96/2.54],['rect_rx','7.173pt','Enter','paste',7.173*4/3],['rect_rx','0.231in','Enter','type',.231*96],['rect_rx','2.189mm','upButton','type',3.189*96/25.4]]:mode==='vendor'?tests.filter((x,i)=>[0,2,6,8,12,15,21,25,27,32].includes(i)):tests
for(let i=0;i<list.length;i++){let [id,v,commit,how,exp]=list[i]
try{
if(!(await sel()).includes('fir'))await shape('fir')
let start=await check(id)
await field(id,v,commit.endsWith('Button')?null:commit,how);if(commit.endsWith('Button'))await act('#'+id+' #'+commit)
let current=await check(id);let good=exp==='reject'?current.v===start.v:exp==='rotate'?current.v?.includes('rotate'):Math.abs(Number(current.v)-exp)<.00001
let undone,redone
if(mode!=='vendor'&&current.undo>start.undo){await history('undo');undone=await check(id);await history('redo');redone=await check(id)}
let ok=good&&(mode==='vendor'||(exp==='reject'?current.undo===start.undo:current.undo===start.undo+1&&undone?.v===start.v&&redone?.v===current.v))
record('numeric',{i,id,v,commit,how,exp,start,current,undone,redone,ok});say(i,id,v,commit,current.v,current.value,current.undo-start.undo,ok?'OK':'CHECK')
if(!ok||[0,2,8,11,21,32].includes(i))await ss('num'+i)
if(mode!=='vendor'&& (i%2===0||!ok||['opacity','rect_rx'].includes(id)))await download('num'+i,i%3?'#tool_save':'#tool_save_as')
}catch(err){say('case',i,String(err).slice(0,360));await ss('err'+i);record('case-error',{i,error:String(err)});if(i>0&&i<4)break}}
}
run(test,{sizes:mode==='vendor'?[screens[0]]:screens,base:mode==='vendor'?orig:undefined,name:'paste-'+mode})
