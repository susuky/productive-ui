const {entries,sizes,fs,path,file,root,target}=require('./common.cjs')
const {isDeepStrictEqual:same}=require('node:util')
const load=s=>JSON.parse(fs.readFileSync(s,'utf8'))
const {east,west}=load(path.join(root,'review.json')).bookPaths
const input=load(path.join(root,'original/samples/bookmobile.json'))
input.onDuty='詠芯'; input.extraStops=[{open:true,name:'書店',copies:1.25}]
const expected=count=>{
 const data=structuredClone(input)
 if(count!==4)data.route='冬日巡迴 📚'
 data.branches[1].stops[1].books[0].copies=count
 return data
}
const D=process.env.FROM||'desktop',R=process.env.STAGE||'receive'
const report={inputMatches:same(load(target),input),files:{}}
function check(rel,count,work){
 const data=load(file(rel)), doc=work?data.document:data
 const result={documentExactlyMatches:same(doc,expected(count)),route:doc.route,west:doc.branches[1].stops[1].books[0].copies,east:doc.branches[0].stops[0].books[1].copies,shelf:doc.branches[1].stops[1].books[0].shelf}
 if(work){
  const selected=data.selected||data.selection||data.selectedPath
  result.selectedWest=same(selected,west)
  result.twoBookmarks=data.bookmarks.length===2
  for(const [side,p,note] of [['west',west,count===7?'西區留三本':'西區已取一本'],['east',east,'東區只展示']]){
   const item=data.bookmarks.find(b=>same(b.path,p))
   result[side+'Note']=item?.note
   result[side+'Match']=item?.note===note
  }
 }
 report.files[rel]=result
 console.log(rel,Object.values(result).includes(false)?JSON.stringify(result):'OK')
}
for(const {alias} of entries){
 const a=D+'/'+alias+'-1440x900-', b=(alias==='V19'?'tap2':R)+'/'+alias+'-'
 check(a+'raw-initial.json',4);check(a+'raw-removed.json',7);check(a+'raw-edited.json',7)
 check(a+'work.json',7,true)
 for(const sz of sizes.slice(1))check(b+sz.join('x')+'-back.json',8,true)
 check(b+'1440x900-raw-final.json',8)
 if(['V07','V08'].includes(alias)){check('retry/'+alias+'-320x480-back.json',8,true);check('retry/'+alias+'-1440x900-raw-final.json',8)}
}
fs.writeFileSync(file('downloads.json'),JSON.stringify(report,null,2)+'\n')
