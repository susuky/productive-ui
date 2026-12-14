const {aliases,sizes,write,read,time,fs}=require('./common.cjs'),{file,record,cost,checks}=require('./stats.cjs')
const visual=read('visual.json'),common={...read('dispatch-request.json'),reviewerSelfReport:visual.reviewerSelfReport,usage:null,environment:visual.environment,reviewOrder:aliases,recordedAt:time()}
const host={fileToolbar:"原始 Sqlime 的窄版會隱藏檔案工具列。SW01 手機使用共同的 site/#fixtures/workshop.sql、site/#fixtures/workshop.sqlite 與 site/settings.html。桌面用兩次乾淨環境原生選檔。新增工作區均由可見控制實際匯入。",database:"原始程式只在記憶體保有上傳資料。以同一瀏覽器環境關閉頁籤後，不帶來源片段重開 site/index.html，另在完全乾淨的接收端匯入實際下載檔，分開比對目前工作區與 SQLite 記錄。",settings:'只開啟設定並返回原生編輯器。使用本機虛構資料，未進行 GitHub 發布。'}
const recoveries={
 Y15:{SW01:"原始表名按鈕含排版空白，初次核對沒有去除空白。原始物件已記錄三表與五個欄位，另經新環境重做。",SW05:"初次讀表名包含縮排，原生執行及欄位已可見。後續只對表名移除外側空白，選取與資料輸出不變。",SW08:"清單內按 Esc 先清空篩選。改在篩選後點清單關閉鈕，再匯出。",SW09:"首次操作因前一個清單仍開啟而受阻。正確關閉後以可見 .sql 下載。"},
 Y06:{SW01:"最初兩種格式皆通過。有一次重測在返回設定頁後 150 ms 過早讀取編輯器。改等頁面顯示後重新操作。",SW08:"關閉按鈕中央被清單標題擋住。按 Esc 可關閉，點目前 A 亦可關閉。",SW09:"首次的查詢清單尚開啟，後續先關閉，再由查詢選單下載。",SW10:"手機在首次 SW08 尚未產出 H.json。實際匯出後以新環境完成接手。",SW11:"從編輯器按 Esc，依所在位置使用 Shift+Tab 回查詢，或 Tab 往右到手機的查詢動作。保留初次循環和後續操作。",SW12:"手機在首次 SW08 尚未產出 H.json。其後另開兩個全新環境完成實際觸控交接。"}
}
const prior=[],costs=[]
function obs(a,v,id){
 const size=v.join('x'),ev=record(a,v,id),probe='rename-only/'+a+'/'+size+'/observed.json',m='close-list/'+a+'/'+size+'/observed.json'
 let evidence=ev.evidence.slice(),observation=ev.observation
 let history=['core','replay','keyboard','navigation','continued'].map(d=>d+'/'+a+'/'+size+'/'+id+'.json').filter(f=>fs.existsSync(f)).map(f=>{let x=read(f);return {time:x.started,rawStatus:x.status,observation:x.observation,evidence:f}})
 let bad=history.filter(h=>h.rawStatus!=='pass')
 if(bad.length){const fix=recoveries[a][id];prior.push({alias:a,size,id,history,recovery:fix});evidence.push(...bad.map(e=>e.evidence));observation+=' '+fix}
 if(id==='SW04'){let x=read(probe);evidence.push(probe,...x.evidence);observation+=' 另從 SW03 真實匯出檔只改名稱，不重填筆記，復原與比對結果為 '+x.status+'。'}
 if(id==='SW08'){
  if(a==='Y06'||a==='Y34')observation='三份草稿時清單無可見篩選欄。A 為目前查詢，匯出 JSON 內三份名稱、原文、筆記及 SQLite 全部資料相符。'+(bad.length?' '+recoveries[a][id]:'')
  if(a==='Y34')observation+=' removed 另含兩筆已刪除的 Verification，接收端顯示 Undo。'
  if(v[0]<500)evidence.push(m,'close-list-method.md')
 }
 if(id==='SW11')observation=observation.replace('實際 Tab ','實際 Tab／Shift+Tab ')
 if(['SW01','SW02','SW06','SW07','SW08','SW09','SW10','SW12'].includes(id))evidence.push('independent.json')
 return {viewport:v,size,configuredViewport:ev.configuredViewport,actualViewport:ev.actualViewport,visualViewportScale:ev.visualViewportScale,status:ev.status,observation,evidence:[...new Set(evidence)],started:ev.started,finished:ev.finished,firstAttempt:history[0],recovery:bad.length?recoveries[a][id]:null}
}
function product(a){
 for(let v of sizes)costs.push(cost(a,v))
 return {alias:a,majorDataLoss:{observed:false,evidence:[]},checks:checks.map(id=>{
 let all=sizes.map(v=>obs(a,v,id)),status=all.every(x=>x.status==='pass')?'pass':all.some(x=>x.status==='fail')?'fail':all.some(x=>x.status==='blocked')?'blocked':'unobserved'
 let observation=all.every(t=>t.observation===all[0].observation)?all[0].observation:all.map(x=>x.size+' '+x.observation).join('\n')
 return {id,status,observation,evidence:[...new Set(all.flatMap(x=>x.evidence))],designatedViewportObservations:all}
 })}
}
const products=aliases.map(product),all=products.flatMap(p=>p.checks),views=all.flatMap(c=>c.designatedViewportObservations)
const tally=obs=>Object.fromEntries(['pass','fail','blocked','unobserved'].map(s=>[s,obs.filter(t=>t.status===s).length]))
const totals={cores:tally(all),designated:tally(views)}
write('results.json',{...common,hostLimitations:host,products,totals,firstAttempts:'attempts.json',method:'原始產品保持固定，觀察來自三尺寸實際操作。結果檔採可完成指定意圖的原始產品操作，首次受阻與評估器讀值修正保存在各項 firstAttempt、recovery 及 attempts.json。重作不增加固定分母。'})
write('attempts.json',{task:common.task,group:1,recordedAt:time(),notes:'各次原始紀錄分開保存。rawStatus 為個別腳本嘗試的檢測結果，含受阻與觀測錯誤。正式判斷取自未改動成品上完整實際操作。',detail:prior})
write('actions.json',{scope:'SW03 計新增 B 到返回 A2，SW04 計選 B 至 Undo 後回到 A，兩者略去為閱卷而做的匯出。SW12 包括兩次原生選檔開啟、真實改稿、交接與在新環境切回 A 和 B，略去最後供比對的匯出。每個可見按鍵點擊、觸控或欄位編輯算一次，不計系統選檔器和文字長度。SW11 為成功路徑的 Tab 及 Shift+Tab 次數，屬實際走法，非最短次數。',costs})
console.log(totals,prior.length,views.filter(x=>x.evidence.some(f=>!fs.existsSync(f))).length)

