const fs=require('fs');process.chdir(__dirname)
let widths=[1440,390,320],all={},interrupted=[],issues=[]
for(let w of widths){
let data=name=>JSON.parse(fs.readFileSync(name+'-'+w+'.json')),record=name=>Object.fromEntries(data(name).logs.map(x=>[x.label,x])),stats={double:[],text:[],menu:[],stale:[]}
for(let type of ['compact','native','export']){
for(let [id,i] of Object.entries({plain:6,carmine:7,root:5,sure:2,off:6})){
let name='dbl-'+type+'-'+id,z=record(name),r=z['dbl-entry'];let first=r.objs.find(o=>o.id===id).text,ix=r.entry[0].indexOf(first)+i+1
let expected=first.slice(0,i+1)+'Q橋W2ua'+first.slice(i+1),actual=z.continued.objs.find(o=>o.id===id).text
let checks=[r.mode==='textedit'&&r.entry[1]===ix,z.typed.history[0]===3,z.ime2.history[0]===5,z.undo.history[0]===4,JSON.stringify(z.ime2.entry)===JSON.stringify(z.redo.entry)&&JSON.stringify(z.ime2.entry)===JSON.stringify(z.redoShift.entry),JSON.stringify(z.backwards.entry)===JSON.stringify(z.cancel.entry),JSON.stringify(z.backwards.entry)===JSON.stringify(z.afterUndo.entry),z.afterSave.history[0]===8,z.undoSave.history[0]===7,z.redoSave.history[0]===8,z.continued.history[0]===9,actual===expected]
stats.double.push({name,expected,actual,checks});if(checks.includes(false))issues.push([w,name,checks,ix,r.entry,expected,actual])}
for(let [id,i] of Object.entries({plain:5,root:6,off:7})){
let name='text-'+type+'-'+id,z=record(name),r=z.single,first=r.objs.find(o=>o.id===id).text,ix=r.entry[0].indexOf(first),word=id==='off'?'dune':'noon',sel=z.double.entry,selected=sel[0].slice(sel[1],sel[2])
let checks=[r.entry[1]===ix+i,z.navigation.history[0]===1,z.right.entry[1]===ix+3,word===selected,z.triple.entry[1]===0&&z.triple.entry[2]===r.entry[0].length,z.drag.entry[3]==='forward',z.reverse.entry[3]==='backward',JSON.stringify(z.reverse.entry)===JSON.stringify(z.reverseUndo.entry),z.branch.history[1]===0]
stats.text.push({name,word,selected,drag:z.drag.entry,reverse:z.reverse.entry,checks});if(checks.includes(false))issues.push([w,name,checks,r.entry,z.right.entry,sel])}}
for(let name of ['folders','escapeas','escapesave','directsave','menu0','menu1','menu2','menu3','menuupstream']){let d=data(name);let ev=JSON.parse(fs.readFileSync(name+'-'+w+'.events.json'));stats.menu.push({name,files:d.files,events:ev.filter(y=>y[1]==='click'||y[1]==='keydown'&&y[5]==='Escape').map(y=>[y[0],y[3],y[5]]),visibility:d.logs.filter(r=>r.visible!==undefined).map(r=>r.visible),err:d.failed[0]?.split('\n')[0]})}
for(let name of ['stale-plain','stale-atoms','stale-root','stale-tool']){let d=data(name);stats.stale.push({name,mode:d.logs[0].mode,history:d.logs.map(x=>x.history[0]),focus:d.logs[0].focus})}
stats.movement=record('chars')['drag'].mode;stats.palettes=data('palette').logs.map(x=>[x.label,x.history[0],x.palette.slice(0,2)]);stats.files=data('ab').files
stats.native=JSON.parse(fs.readFileSync('secure4-'+w+'/native.json')).logs.map(x=>[x.label,x.name,x.history[0]])
all[w]=stats}
fs.writeFileSync('preliminary.json',JSON.stringify({verdict:'需修正。三尺寸快速 Escape 再開主選單曾無法另存，手機跨工具列的單點誤判雙點。新文字直接輸入與調色盤交錯另見逐項判斷。',all,issues},null,1))
console.log('text mismatches',issues.length,JSON.stringify(issues.slice(0,5)));console.log('menu',widths.map(w=>all[w].menu.map(x=>[x.name,x.files.length,x.visibility])));console.log('native',widths.map(w=>all[w].native))
