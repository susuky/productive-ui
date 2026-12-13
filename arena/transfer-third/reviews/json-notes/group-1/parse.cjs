const {doc,eq,fs}=require('./lib.cjs'),{changed}=require('./after.cjs'),{bookPaths:{east,west}}=require('../../review.json')
let ids=['V25','V29','V17','V28'],sizes=['390x844','320x568','390x640','320x480']
function analyze(id){
 let read=s=>JSON.parse(fs.readFileSync(id+'/'+s+'.json','utf8')),desktop=s=>read('1440x900-'+s)
 let checkWork=(value,n)=>({allDocument:eq(value.document,changed(n)),correctActive:eq(value.selectedPath||value.selection,west),correctBookmarks:eq(value.bookmarks.map(({path,note})=>[path,note]),[[west,n===7?'西區留三本':'西區已取一本'],[east,'東區只展示']]),bookmarks:value.bookmarks,selection:value.selectedPath||value.selection})
 let get=(data,state)=>data.filter(x=>x.name===state).at(-1)?.data||{}
 let visible=(data,k)=>{let d=get(data,k),body=d.body?.replace(/\s+/g,' '),counts=Array.from(body?.matchAll(/copies\s*:\s*(\d+(\.\d+)?)/g)||[]).map(m=>m[1]);return {note:d.note,counts,route:body?.includes('冬日巡迴 📚'),panel:body?.split('contact').pop().slice(0,175)}}
 let d=desktop('desktop'),e=desktop('return')
 let states=(data,names)=>Object.fromEntries(names.split(' ').map(s=>[s,visible(data,s)]))
 return{input:eq(desktop('input-raw'),doc),duringRemoval:eq(desktop('removed-raw'),changed(7)),afterEdits:eq(desktop('updated-raw'),changed(7)),afterTransfer:eq(desktop('return-raw'),changed(8)),desktop:states(d,'search-1 search-2 edit7 undo4 redo7 tree-after-code mark-west mark-east jump-west jump-east removed-east restored-east last-west'),work:checkWork(desktop('work-desktop'),7),received:states(e,'received-first return-east return-west'),phones:Object.fromEntries(sizes.map(size=>{
 let data=read(size+'-phone'),statesPhone=states(data,'received-first phone-east phone-west phone-edit'),metrics=Object.fromEntries(['received-native','east-native','west-native','updated-native'].map(k=>[k,get(data,k)])),additional=size.startsWith('320')?states(data,'phone-undo phone-redo phone-search-1 phone-search-2'):null
 return [size,{...statesPhone,metrics,additional,work:checkWork(read(size+'-work-phone'),8)}]}))}
}
const results=Object.fromEntries(ids.map(id=>[id,analyze(id)]))
fs.writeFileSync('observations.json',JSON.stringify(results,null,2)+'\n')
for(let [id,v] of Object.entries(results)){let ok=x=>x.correctBookmarks&&x.correctActive&&x.allDocument
console.log(id,[v.input,v.duringRemoval,v.afterEdits,v.afterTransfer,ok(v.work)].join('/'),['edit7','undo4','redo7','tree-after-code'].map(s=>v.desktop[s].counts.slice(0,7).join(',')).join(' | '),Object.values(v.received).map(x=>x.note))
for(let [size,e] of Object.entries(v.phones))console.log(size,ok(e.work),['received-first','phone-east','phone-west','phone-edit'].map(s=>e[s].note).join('/'),Object.values(e.metrics).map(x=>Math.floor(x.bounds?.y)).join('/'),e.additional?Object.values(e.additional).map(x=>x.counts.slice(0,6).join(',')).join(' | '):'')}

