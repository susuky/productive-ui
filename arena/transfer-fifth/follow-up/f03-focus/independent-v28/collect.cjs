const fs=require('fs');process.chdir(__dirname)
const pre=require('./preliminary.json'),images=require('./render.json'),widths=[1440,390,320],out=[],problems=[],captures=[]
const obj=(r,id='cedar')=>r.objs.find(o=>o.id===id)
const shape=(r,id)=>{let o=obj(r,id);if(!o)return null;let {box,...v}=o;return v}
const almost=(a,b,tol=.0001)=>Math.abs(a-b)<tol
for(let w of widths){
let data=n=>JSON.parse(fs.readFileSync(n+'-'+w+'.json')),logs=n=>data(n).logs,ev=n=>JSON.parse(fs.readFileSync(n+'-'+w+'.events.json'))
let keytrace=['stale-plain','stale-root','stale-atoms','stale-tool','keybreak-plain','keybreak-root','keybreak-off'].map(n=>({n,observed:logs(n).map(x=>[x.label,x.mode,x.selected,x.history[0]]),events:ev(n).filter(y=>['keydown','touchstart','dblclick'].includes(y[1])).map(y=>[y[0],y[1],y[3],y[5],y[2]])}))
let expected=[43.275,54.625,-3.25*96/25.4,.47*96/2.54,.54*96,32.5*96/72,28,.0625*315,.2375*225,.165*315,3.95,2.75,1.6*96/25.4,.17*96/2.54,.08*96,8.5*96/72,12.8,.0325*225,.23,999.7,2.65*96/25.4+1,11,.46,.12*96/25.4,.33,.33,0,47.32,12.5*96/25.4+1,-7.9,-10.5,0,9,47.32,27.4,178.3,-179.6,1.7*96/25.4,4.3,.2*96/2.54,.09*96+96/25.4,14.17*96/25.4]
let fields=[],ix=0
for(let f of ['fields','otherfields','fields-mm']){let arr=logs(f)
for(let i=0;i<arr.length;i++){let row=arr[i];if(!row.id)continue;let before=arr[i-1],after=row,source=f
if(row.draft!==row.val){source='space';let x=logs(source);before=x[0];after=x[1]}
let o=obj(after),attr={rect_width:'width',rect_height:'height',rect_rx:'rx',selected_x:'x',selected_y:'y'}[row.id],num=attr?Number(o[attr]):Number(o.transform.match(/rotate\(([^ ]+)/)[1]),delta=after.history[0]-before.history[0],want=row.action==='Escape'||row.val==='-3.5'?0:1
let undo=source==='space'?logs('space')[2]:arr[i+1],redo=source==='space'?logs('space')[3]:arr[i+2]
let ok=almost(num,expected[ix])&&delta===want
let history=want===0?true:undo?.history[0]===before.history[0]&&redo?.history[0]===after.history[0]
let detail={source,input:row.label,expected:expected[ix],actual:num,delta,history,ok};fields.push(detail);if(!ok||!history)problems.push([w,detail]);ix++}}
let geometry=[],native=JSON.parse(fs.readFileSync('secure5-'+w+'/native.json'))
for(let [f,key]of [['fields','ix9'],['fields','ix17'],['fields','ix23'],['otherfields','last'],['fields-mm','last']]){let file=f+'-'+w+'-'+key+'.svg',r=images.find(x=>x.file===file),ix=key==='last'?null:Number(key.slice(2)),arr=logs(f),src=ix==null?arr.at(-1):arr.find(z=>z.label==='redo '+ix),ref=obj(src);let fields=['x','y','width','height','rx'].filter(k=>k in ref);let same=fields.every(k=>almost(Number(ref[k]),Number(r.cedar[k]),.0051));geometry.push({file,fields,same});if(!same)problems.push([w,'geometry',file])}
let pal=logs('palette'),base=['start','created','fillGroup','edited','moved','fillBoth','deleted','imported'].map(l=>pal.find(x=>x.label===l))
let history=pal.filter(y=>/^(undo|redo)\d+$/.test(y.label)).map(y=>{let index=y.history[0]-1,same=JSON.stringify(y.palette)===JSON.stringify(base[index].palette)&&['hazel','root','carmine','roof','rows','cove'].every(id=>JSON.stringify(shape(y,id))===JSON.stringify(shape(base[index],id)));return [y.label,index,same]})
let menu=['state-direct','state-item','state-escape','state-updirect','state-upitem'].map(n=>{let {first,esc,again,openNow,final}=logs(n)[0];return {n,first,esc,again,openNow,final,errors:data(n).failed.map(x=>x.split('\n')[0])}})
out.push({size:data('first').size,text:{double:pre.all[w].double.length,text:pre.all[w].text.length,selectionFailures:pre.issues.filter(x=>x[0]===w),details:'preliminary.json'},keytrace,menu,fields,geometry,history,files:data('ab').files,native:{original:'secure5-'+w+'/Island.svg',saveAs:'secure5-'+w+'/Atlas.svg',errors:native.errors,notes:native.notes,observed:native.logs.map(r=>[r.label,r.name,r.history[0],obj(r,'fern')?.x])},brush:logs('retestdrawing').at(-1).objs.slice(-3).map(x=>[x.el,x.text]),layers:logs('layerdialog').map(x=>x.objs.filter(o=>o.layer).map(o=>o.layer)),group:logs('button').map(x=>x.objs.filter(o=>o.el==='g').map(o=>o.id))})}
for(let f of fs.readdirSync('.').filter(x=>/-\d+\.json$/.test(x))){let x=JSON.parse(fs.readFileSync(f));if(x.failed?.length||x.errors?.length)captures.push([f,x.failed?.map(e=>e.split('\n')[0]),x.errors?.map(e=>e.message||e.url)])}
let data={judgment:'需修正',version:'reviewed-v28/site/index.html',defect:'Select 下第一次觸碰與第二次之間已操作工具列或方向鍵，手機仍誤判雙點，方向鍵改為移動文字游標。',preliminary:'preliminary.json',widths:out,filesRendered:images.length,errorsXML:images.filter(x=>x.error),numericIssues:problems,initialInterruptions:captures,secureInitial:['secure-1440','secure2-1440','secure3-*','secure4-*'],secureFinal:'secure5-*'}
fs.writeFileSync('results.json',JSON.stringify(data,null,1));console.log('geometry issues',problems.slice(0,5));console.log('palette',out.map(x=>x.history.filter(y=>!y[2])));console.log('render',data.filesRendered,data.errorsXML.length);console.log('errors',captures.map(x=>x[0]))

