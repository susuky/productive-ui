const {run,upstream}=require('./kit.cjs')
const jobs={}
let units=['px','mm','cm','in','pt','pc','%'],factors=[1,96/25.4,96/2.54,96,96/72,16,0]
let attrs={x:'selected_x',y:'selected_y',width:'rect_width',height:'rect_height',rx:'rect_rx',angle:'angle',opacity:'opacity',blur:'blur'}
function value(a,k){let v=a.shapes.reef;if(!v)return NaN
 if(k==='rx')return parseFloat(v.rx||0)
 if(k==='opacity')return +(v.opacity||'1')*100
 if(k==='angle')return +(v.transform?.match(/rotate\(([^,\s)]+)/)?.[1]||'0')
 return v.box[['x','y','width','height'].indexOf(k)]}
const near=(x,y)=>Math.abs(x-y)<.08
async function number(t,k,draft,end,method,ideal,n,save=false,stay=false){
 let {by,key,act,snap,check,history,field,type,shot,goto}=t
 if(!(await t.state()).sel.includes('reef'))await by('reef')
 let before=await snap('起點'+n)
 let id=attrs[k]
 if(method==='paste'){await act('#'+id+' input');await key('Control+a');await type(draft);await key('Control+a');await key('Control+c');await key('Escape')}
 await field(id,draft,end,method)
 let s=await snap('提交'+n,{k,draft,end,method,ideal})
 let actual=value(s,k),origin=value(before,k)
 if(ideal!==null)check(n+'值',near(actual,ideal),actual,ideal)
 if(stay){await key(stay);await snap('再'+stay)}
 if(save)await shot('提交'+n)
 let [u,r]=await history(n)
 check(n+'復原重做',near(value(u,k),origin)&&near(value(r,k),actual)&&u.h[0]===before.h[0]&&r.h[0]===before.h[0]+1,[value(u,k),value(r,k),u.h,r.h],[origin,actual,before.h])
 if(save){let file=await t.save('test'+n);await goto(file,'reef');let a=await snap('重開'+n);check(n+'重開',near(value(a,k),actual),value(a,k),actual)}
}
const lengths=[8.72,2.45,.295,.12,6.35,.62,4.3]
for(let [idx,unit] of units.entries()){
 jobs['單位'+idx]=async t=>{
 await t.goto()
 let fact=factors[idx],v=lengths[idx]
 for(let [j,k]of ['width','height','x','y','rx'].entries()){
  let n=v*(j===0?3:j===1?2:j===4?.73:1)
  n=+n.toFixed(4)
  let ideal=n*(fact||((k==='height'||k==='y')?1.8:2.4))
  await number(t,k,n+unit,['Enter','Tab','away'][(idx+j)%3],['type','insert','paste'][(idx+2*j)%3],ideal,k)
 }
 await t.shot('結果');let f=await t.save('units');await t.goto(f,'reef');let a=await t.snap('重開')
 for(let k of ['x','y','width','height','rx']){let prior=t.log.steps.find(s=>s.k===k);t.check('重開'+k,near(value(a,k),prior.ideal),value(a,k),prior.ideal)}
 await t.by('reef');await t.key('ArrowRight');await t.snap('續編');await t.save('units-more','save')
 }}
const special=[
 ['width','0.63','ArrowDown','type',.63],['height','0.78px','#downButton','insert',.78],['width','0.13mm','ArrowDown','type',.13*96/25.4],['height','0.015cm','#downButton','type',.015*96/2.54],
 ['x','-5.74','ArrowUp','type',-4.74],['x','-8.36','#downButton','type',-9.36],['x','-0.45','ArrowDown','type',-1.45],['y','-4.33px','#upButton','type',-3.33],
 ['angle','179.25','ArrowUp','type',179.25],['angle','-179.6','#downButton','type',-179.6],['opacity','98.47','#upButton','type',98.47],['opacity','2.34','ArrowDown','type',2.34],
 ['rx','0.44','ArrowDown','type',.44],['rx','0.21px','#downButton','type',.21],
 ['rx','5.17px','ArrowUp','type',6.17],['rx','3.65','#downButton','type',2.65],
 ['width','21.44px','#upButton','type',22.44],['height','17.79','ArrowDown','type',16.79],
 ['rx','1.35mm','ArrowUp','type',null],['rx','0.21cm','#downButton','type',null],['width','8.35mm','ArrowUp','type',null],['height','2.35pc','#downButton','type',null],
 ['width','0.27','Enter','type',.27],['y','0','Tab','type',0],['width','0','away','type',0],['x','-6.21','Enter','type',-6.21]]
for(let [i,args]of special.entries())jobs['邊界'+i]=async t=>{await t.goto();await number(t,...args,''+i,true,['Enter','Tab',false][i%3])}
jobs['負尺寸與取消']=async t=>{
 let {goto,by,field,snap,save,check}=t;await goto();await by('reef')
 for(const [k,draft,end]of [['width','-4.35','Enter'],['height','-1.3mm','Tab'],['width','0.63cm','Escape'],['rx','-4.31px','away']]){
 let before=await snap('前'+k);await field(attrs[k],draft,end);let s=await snap('後'+k);check(k+draft,near(value(s,k),value(before,k))&&s.h[0]===before.h[0],value(s,k),value(before,k));if(!s.sel.includes('reef'))await by('reef')
 }
 await save('reject')}
jobs['偏好單位']=async t=>{
 let {goto,act,menu,by,snap,save,check,q,settle}=t;await goto()
 for(const [base,d,amount] of [['mm','2.54',9.6],['cm','0.254',9.6],['in','0.1',9.6]]){
 await menu('#tool_editor_prefs');await act('#tool_editor_prefs');await q('#base_unit').selectOption(base);await act('#tool_prefs_save');await settle();await by('reef');await snap('單位'+base)
 await number(t,'rx',d,'Enter','type',amount,base)
 await number(t,'rx','6.91px','Tab','type',6.91,base+'px')
 await save('basis-'+base)
 } }
jobs['上游對照']=async t=>{await t.goto('lagoon.svg','reef',upstream);await t.by('reef');await t.snap('上游原值');for(let [field,val,end]of [['rect_width','25.56','ArrowUp'],['selected_x','-5.73','#downButton'],['rect_rx','2.1mm','Enter'],['rect_width','0.77','ArrowDown']]){await t.field(field,val,end);await t.snap(field+end)}await t.save('upstream')}
let kind=process.argv[2]
run('num'+kind,Object.fromEntries(Object.entries(jobs).filter(([k])=>kind==='unit'?k.startsWith('單位'):kind==='low'?k.startsWith('邊界')&&+k.slice(2)<13:!k.startsWith('單位')&&(!k.startsWith('邊界')||+k.slice(2)>=13))))