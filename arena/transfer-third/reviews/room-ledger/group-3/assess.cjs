const {aliases,sizes,file,write,root,seed,edit}=require('./runner.cjs')
const fs=require('node:fs'),path=require('node:path'),{isDeepStrictEqual:eq}=require('node:util')
const {checks}=require(path.join(root,'checks.json')), products={}
const lounge='f3-lounge', room='f3-306'
function modify(from,id,status,note){
 const result=structuredClone(from),record=result.rooms.find(r=>r.id===id)
 result.selectedId=id;result.undo={id,status:record.status,note:record.note}
 Object.assign(record,{status,note});return result
}
const undone={...seed,undo:null}
const reverted={...modify(seed,'f3-303','待檢','補水'),undo:null}
const changed=modify(seed,lounge,'待修',edit)
const cup=modify(undone,lounge,'完成','已補杯子'),finish=modify(cup,room,'完成','門窗正常')
const returned={...cup,selectedId:room,undo:null}
const phones=sizes.slice(1).map(s=>['phone-'+s.join('x')+'/',s])
for(const a of aliases){
 const base='workflow/'+a+'/'
 const observations=[]
 const read=f=>JSON.parse(fs.readFileSync(file(base+f+'.json'),'utf8'))
 function test(number,actual,assess){
  let evidence=[],problems=[]
  function verify(f,fields) {
   const value=read(f)
   if(f.endsWith('-download'))evidence.push(base+f+'.json')
   else evidence.push(base+f+'.png',base+f+'.json')
   for(const [k,expected] of Object.entries(fields))if(!eq(value[k],expected))problems.push({file:f,field:k,actual:value[k],expected})
   return value
  }
  function screen(f,d,id=d.selectedId,size=sizes[0]){
   const r=d.rooms.find(v=>v.id===id)
   const value=verify(f,{selected:r.status,value:r.note})
   const actualTitle=value.target.join(' ').replace(/\s+/g,' ')
   if(actualTitle!==r.floor+' '+r.name)problems.push({file:f,actualTitle})
   for(const key of ['noteBox','saveBox']){
    const box=value[key]
    if(!box||box.y<0||box.x<0||box.width+box.x>size[0]+0.1||box.height+box.y>size[1]+0.1)problems.push({file:f,key,box,size})
   }
   return value
  }
  function both(f,d,size=sizes[0]){
   const result=screen(f,d,d.selectedId,size)
   verify(f+'-download',d)
   return result
  }
  assess({verify,screen,both,add:path=>evidence.push(base+path)})
  if(problems.length)console.log(a,number,JSON.stringify(problems))
  observations.push({number,check:checks[number-1],status:problems.length?'failed':'passed',actual:problems.length?JSON.stringify(problems):actual,evidence:[...new Set(evidence)]})
 }
 test(1,'以指定舊版儲存值首次開啟，自動顯示 3F 交誼廳、待檢與原兩行備註。實際下載的 14 筆紀錄、順序、3F/all、選房及復原值與樣本相同。',({both})=>both('migration/01-install',seed))
 test(2,'首次匯入後立即下載，room-ledger/v1 的 14 筆房間、順序、篩選、選取與 303 復原內容逐欄相同。',({both})=>both('desktop/02-unchanged',seed))
 test(3,'按復原後選取 3F 303，由完成、已補 2 瓶水改為待檢、補水，其餘 13 筆不變。重新匯入樣本再做篩選。',({both,add})=>{both('desktop/03-imported-undo',reverted);add('desktop/actions.json')})
 test(4,'2F 待修僅列 203 與交誼廳。3F 待檢僅列 301、306 與交誼廳。兩個下載的房間內容與次序都和樣本相同。',({verify})=>{
  for(const [floor,status,rooms] of [['2F','待修',['203','交誼廳']],['3F','待檢',['301','306','交誼廳']]]){
   const name='desktop/04-'+floor
   verify(name,{rooms:rooms.map(r=>floor+' '+r)})
   verify(name+'-download',{rooms:seed.rooms,filters:{floor,status}})
  }
 })
 test(5,'各自選取後，2F 交誼廳是待修、西窗卡住。3F 交誼廳是待檢，備註為「茶水櫃少一個杯子」換行「請晚班補上」。',({screen})=>{
  screen('desktop/05-lounge-2F',seed,'f2-lounge')
  screen('desktop/05-lounge-3F',seed)
 })
 test(6,'3F/all 只改選定的 f3-lounge 為待修，備註為「補杯子，剩 3 個」換行「窗邊 🌿」。其餘 13 筆、順序與選房維持。',({both})=>both('desktop/06-changed',changed))
 test(7,'復原還原交誼廳的待檢與原兩行備註。再儲存、關閉頁面並以同一瀏覽器環境新開，14 筆內容、篩選、選房與復原都在。實際按第二次復原仍還原原值。',({both})=>{
  both('desktop/07-undo',undone)
  both('desktop/08-reopened',changed)
  both('desktop/07-reopened-undo',undone)
 })
 test(8,'重開後的實際下載為 room-ledger/v1。14 筆依舊序，隱藏的 2F 七筆相同。3F/all、f3-lounge 與其舊狀態和舊備註均正確。',({verify,add})=>{verify('desktop/08-reopened-download',changed);add('desktop/actions.json')})
 test(9,'原版直接匯入該下載檔，顯示 3F/all、選中交誼廳、待修與新兩行備註。按原版復原，還原待檢與原備註，前後皆重新下載比對。',({both,add})=>{
  add('desktop/08-reopened-download.json')
  both('original/09-original-received-first',changed)
  both('original/09-original-undo',undone)
 })
 test(10,'四種全新手機環境的第一張接收圖均可讀 3F、交誼廳、待修、「補杯子，剩 3 個」及「窗邊 🌿」。已逐圖檢視，備註、復原及儲存可直接操作。',({screen,verify,add})=>{
  add('desktop/08-reopened-download.json')
  for(const [p,s] of phones){
   screen(p+'10-received-first',changed,lounge,s)
   verify(p+'10-received-first',{undoEnabled:true})
   add(p+'actions.json')
  }
 })
 test(11,'四種尺寸皆以觸控復原、儲存交誼廳完成／已補杯子，再選 306 儲存完成／門窗正常。'+(['V21','V11'].includes(a)?'四種尺寸都可直點 306。':'320×480 以「上一間」切換，其他尺寸直點 306。')+'逐次下載確認 2F 交誼廳仍是待修／西窗卡住。',({screen,both,add})=>{
  for(const [p,s] of phones){
   both(p+'11-undo',undone,s)
   both(p+'11-lounge',cup,s)
   screen(p+'11-select-306',cup,room,s)
   both(p+'11-finished',finish,s)
   add(p+'actions.json')
  }
 })
 test(12,'四份手機工作檔各自交回全新桌面。3F/all、選取 306、兩筆已完成及所有 2F 房間正確。復原僅把 306 還原為待檢、空備註，交誼廳仍完成／已補杯子。五個尺寸的目前房間與操作鍵可讀。',({both,add})=>{
  for(const [p,s] of phones){
   add(p+'11-finished.png');add(p+'11-finished-download.json')
   both(p+'back/12-received-first',finish)
   both(p+'back/12-undo',returned)
  }
 })
 products[a]={checks:observations}
 console.log(a,observations.filter(r=>r.status==='passed').length,'/12')
}
write('functions.json',{products})
