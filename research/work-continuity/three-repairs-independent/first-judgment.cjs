const {fs,rev}=require('./common.cjs')
const f=require('./frame/result.json').results, m=require('./mend/result.json'), d=require('./mend-discard/result.json'), w=require('./work/result.json').rows
const first={
 revision:rev,
 at:new Date().toISOString(),
 basis:"只看凍結頁面的實際操作、無障礙樹、瀏覽器儲存狀態、下載檔、畫面及點擊測量。尚未檢閱產品原始碼、作者與前輪報告或測試。",
 verdict:"三個原始症狀均未重現。班次草稿捨棄操作仍有一項 P2 缺口。",
 severity:{P0:0,P1:0,P2:1},
 mend:{
 outcome:"關頁、新分頁與完整重啟均保留草稿；原六筆與既有復原紀錄相符。原分頁的兩種 session 草稿移入持久儲存。全新 320×480 接手可繼續、儲存、復原與還原前次 Undo。便箋 Cancel 可捨棄。班次的 Close、×、Escape 均保存，必須手動改回原值才能清除。手機與桌面展開完整欄位及 Files 後均未見直接捨棄入口。",
 functionalChecks:m.checks.filter(c=>c.pass).length,total:m.checks.length,profileRuns:m.runs,discardProbe:d,
 proof:["mend/result.json","mend/04-transfer.json","mend/08-reexport.json","mend/09-original-undo.json","mend/11-migration-restart.json","mend-discard/result.json","mend/07-revert-shift.json"]
 },
 frame:{outcome:"相機圖示配選圖文字足以辨識；10 組可立即上傳、換圖及重開，原圖、報價與交接資料一致。",passed:f.filter(r=>r.pass).length,total:f.length,proof:["frame/result.json","frames-all.jpg","frames-reopen.jpg","frame/en-320x480-rendered-quote.jpg"]},
 work:{outcome:"四尺寸 Files 底部展開，五項連結與標題、Open app 皆命中。已驗證外站路由發出，實際載入本機應用與下載 Sample。Escape 關閉與返回焦點、搜尋、篩選和前後頁恢復正常。",passed:w.filter(e=>e.pass).length,total:w.length,measurements:w.map(e=>({size:e.id,items:e.items.length,allHits:[e.title,e.openApp,...e.items].every(i=>i.hits===9),gap:e.gapToTitle,routes:e.external.length,keyboard:e.keyboard,sample:e.sample.file,title:e.titleTap.status,app:e.openAppTap.status})),proof:["work/result.json","work-open.jpg","work/320x480-match.json","work/320x480-openAppTap.jpg"]},
 observations:["等待 Sample 導航逾時，實際為下載。保留 work-navigation-attempt。","改接下載後，390×844 在從產品返回後一次等待再次開單逾時，畫面中 Files 已落到視窗以下。保留 work-after-download-attempt。重測待字型、圖片穩定且每次確認 Files 貼底，四組通過。"]
}
fs.writeFileSync('first-judgment.json',JSON.stringify(first,null,2),{flag:'wx'})
console.log(first.at,first.mend.functionalChecks,first.frame.passed,first.work.passed,first.work.measurements)
