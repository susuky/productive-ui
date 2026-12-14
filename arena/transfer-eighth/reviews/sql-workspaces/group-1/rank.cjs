const {aliases,sizes,read,write,time}=require('./common.cjs')
const visual=read('visual.json'),{costs}=read('actions.json')
const tiers={visual:visual.order,ease:[['Y01'],['Y15'],['Y34'],['Y06']],overall:[['Y15'],['Y01'],['Y34'],['Y06']]}
const reasons={
 ease:{
 Y01:'Note 可直接切開編輯，新增、刪除、Undo、查詢篩選及 .sql 都能由工作面找到。手機更名與復原回 A 的路徑用了 10 次操作，少於其餘三款。新增 B 則要多選一次 Blank editor。',
 Y15:'同一對話框可命名及輸入多行筆記。清單可篩選，手機單檔下載一直可見。移除放在編輯名稱對話框裡，搜尋後按一次 Esc 先清空篩選，需另關閉清單。',
 Y34:'有查詢編號、清單筆記和穩定的名稱入口。接手後一次看到完整六筆結果。手機單獨下載多開一層選單，三筆清單未見篩選欄，復原提示也隨檔傳給接手者。',
 Y06:'掌握 Esc 和反向 Tab 後可快速回到查詢。兩種手機尺寸點關閉鈕中央皆命中標題層，改點目前查詢可回到編輯器。更名與復原回 A 用了 12 次操作，且窄版截短識別名稱。'},
 overall:{
 Y15:'明天再開時能同時核對完整 A 名稱、兩行原筆記與本機儲存狀態。篩選為一筆仍能交出完整 H，手機直接下載當前 SQL，接收端三筆狀態乾淨。',
 Y01:'在工作面直接編輯筆記、開檔與篩選很方便，交接保存完整狀態。320px 及 390px 的標題、功能列與筆記占用較多結果區。',
 Y34:'最容易同屏對照結果，多筆草稿也易辨認。真實 H 匯出另含兩份已刪除 Verification 的 SQL，接收者仍見復原提示；對只想交付三份現役草稿的工作增加整理負擔。',
 Y06:'資料交接完整，進階鍵盤操作很快。窄版點擊關閉鈕中央沒有反應，標題被省略，且 .sql 需再找選單，影響反覆核對草稿與查詢。'}
}
const pairs=aliases.flatMap((a,i)=>aliases.slice(i+1).map(b=>[a,b]))
const comparisons={},scores={}
for(let [dim,order] of Object.entries(tiers)){
 const pos=a=>order.findIndex(t=>t.includes(a))
 comparisons[dim]=pairs.map(([a,b])=>({pair:[a,b],result:pos(a)===pos(b)?'tie':pos(a)<pos(b)?a:b}))
 scores[dim]=Object.fromEntries(aliases.map(a=>[a,{wins:aliases.filter(b=>pos(a)<pos(b)).length,ties:aliases.filter(b=>a!==b&&pos(a)===pos(b)).length,losses:aliases.filter(b=>pos(a)>pos(b)).length,unobserved:0}]))
}
write('rankings.json',{...read('dispatch-request.json'),usage:null,reviewerSelfReport:visual.reviewerSelfReport,reviewOrder:aliases,environment:visual.environment,recordedAt:time(),ease:tiers.ease,overall:tiers.overall,unobservedPairs:{ease:[],overall:[]},reasons,comparisons,scores,actionCosts:costs,method:'SW03、SW04、SW11、SW12 的操作口徑與反向 Tab 次數見 actions.json。最初操作與恢復紀錄見 attempts.json。視覺分層沿用 visual.json 的原判。',orderNotes:'四個產品首次視覺與固定操作均依 Y15、Y01、Y06、Y34。後續兩組補充觀察也依同序。另為 Y06 重走已發現的續接路徑，紀錄與先前受阻分存。'})

