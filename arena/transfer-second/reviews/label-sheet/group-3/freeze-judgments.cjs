const {products,sizes,fs}=require('./harness.cjs')
const v=require('./visual-first.json')
const evidence=['visual-first.json',...products.flatMap(a=>['session/'+a+'/steps.json','session/'+a+'/reopened.png','session/'+a+'/project.json','session/'+a+'/roundtrip.json','session/'+a+'/continued.json','session/'+a+'/continued.png','session/'+a+'/opened.png','session/'+a+'/prints.png','touch/'+a+'/actions.json','corners/'+a+'/390x844-after.png'])]
for(let path of evidence)if(!fs.existsSync(path))throw Error(path)
const g={group:3,visualOrder:v.visualOrder,easeOrder:[['Q25'],['Q02'],['Q01'],['Q21']],overallOrder:[['Q25'],['Q01'],['Q02'],['Q21']],visualReason:v.visualReason,easeReason:'Q25 點右邊的日期就能改票，Undo 旁有 Redo，320×480 匯入後接著選 Guest 也能同看圖、寬度與座標。Q02 直接點橫排票列，不必展開選單，Project 入口清楚，短螢幕改 X 後要捲回看位置。Q01 開 Stickers 才能並讀兩票日期，接著修改可一直對照版面。Q21 的清單收在當前票名下，最矮手機改完得回上方找紙張與輸出。',overallReason:'我會留 Q25。四款關閉重開後 Guest 都是 87.5 mm，跨瀏覽器移轉與接續編輯後兩頁資料完整，兩張 A4 的輸出也都看得到正確圖文。Q25 在 320×480 仍能邊改邊核對日期、選框與資料，省下最容易改錯票的回查。Q01 也能同看紙張和位置欄，另有選取放大入口。Q02 有好讀的雙票清單，矮螢幕提交後要捲回看位置，拖選框右下角也沒改變尺寸。Q21 連工具列也捲走。',evidence}
fs.writeFileSync('first-judgments.json',JSON.stringify({reviewer:v.reviewer,judgedAt:new Date().toISOString(),token:null,tokens:null,cost:null,groups:[g]},null,2)+'\n',{flag:'wx'})
console.log(require('./first-judgments.json').judgedAt)
