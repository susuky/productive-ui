const {fs,save,entries,sizes}=require('./base.cjs')
const visual=require('./visual-first.json')
const evidence=[...visual.evidence]
for(const {alias:a} of entries){
const desk=(a==='V02'?'retry':'views')+'/'+a+'/1440x900'
for(const s of ['correctSecondA1','revert-s2','correctS3','reloaded','reopened'])evidence.push(desk+'/'+s+'.png')
for(const s of sizes){let d=(['V02','V24'].includes(a)?'received-retry':'receive')+'/'+a+'/'+s.join('x')
evidence.push(d+'/received-first.png',d+'/actions.json','other/'+a+'/natural-'+s.join('x')+'/actions.json')}
for(const s of ['back','undo-receive','redo-receive'])evidence.push('return/'+a+'/'+s+'.png')
evidence.push('other-retry/'+a+'/empty-1440x900/received-first.png')
}
const easeOrder=[["V02"],["V24"],["V06"],["V08"]]
const overallOrder=[["V02"],["V24"],["V08"],["V06"]]
const easeReason="V02 的三個手機捷徑一次跳到標準品、未知樣本或曲線；點響應會選取原值，輸入後回到剛才那列，且接收檔案後復原的名稱寫明是把 s3 改回 0.70。開檔分選檔和確認兩步。V24 能同時選兩份 CSV，直接打字就能改值，下一筆到 s4 再上一筆能返回 s3，短機型表格與頁面要分開滑。V06 點一次也能覆寫，放大縮小可回原工作，但兩張表各自匯入、320 寬的表格下緣裁到 s5，第一次碰到相應位置沒有改變勾選。V08 的六列和檔案操作最容易摸到，桌面 Tab 可覆寫，四個手機尺寸直接點按並鍵入 0.76 卻都插進原值，320 寬得到 00.76.70、390 寬得到 0.760.70，清空才正常。"
const overallReason="明天接著做我保留 V02。收到完整工作後，圖上標示 s3，表格保留排除的 s5，第一次復原回到 0.70 時仍只用五點，u01 恢復 20，重做又到 19.417476。V24 的首屏把斜率、殘差和選中目標放在一起，能快速逐筆核對，接收後第一次復原會退回開啟工作檔以前的六點狀態，短螢幕提示也暫時蓋住選中項。V08 保留檔內復原和緊密的兩張表，這對隔日修訂比多清一次欄位重要，但匯入後名稱仍是『示範分析』，較易誤認。V06 的圖形清楚且檔案可重開，交接時只看到最大殘差標記，第一次復原也是回到六點，狹窄畫面另得處理表內滑動。"
const group={group:1,visualOrder:visual.visualOrder,visualReason:visual.visualReason,easeOrder,easeReason,overallOrder,overallReason,evidence}
if(!fs.existsSync("first-judgments.json"))save("first-judgments.json",{reviewer:visual.reviewer,judgedAt:new Date().toISOString(),groups:[group],tokens:null,cost:null})
