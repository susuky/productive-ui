const {aliases,sizes,fs}=require('./common.cjs')
const {reviewer,group,visualOrder,visualReason,evidence}=require('./visual-first.json')
const easeOrder=[['V12'],['V01'],['V13'],['V10']]
const overallOrder=[['V01'],['V12'],['V13'],['V10']]
const easeReason='V12 接手最快。320×480 匯入便顯示第 04 筆的名稱、精確座標、兩行備註、勾選與儲存，直接觸碰備註就能寫，短編輯的四種手機都不用滑表單；桌面倒是把完成放在名稱之前，我從備註連按 Tab 繞過 26 個焦點才回到它。V01 首次匯入提示暫時蓋住第 4 列，須展開再編輯，之後能用緊鄰的第 5 列來回，無須關閉編輯器再找另一列。V13 匯入先見所選列與座標，點開後小畫面要滑一次才看到完成。V10 首屏選中列有備註，座標得打開，320×480 的短編輯滾動了三次。四款首次欄位輸入皆正確。V12、V13、V10 返回時測試手勢方向判錯，改由定位器捲到第 4 列，這些多餘手勢未算進產品負擔。'
const overallReason='明天我會留 V01。關頁再開仍選到第 4 點，分區圖和七筆都在，所選列同時顯示換行、精確位置、完成及編輯，茶水台與接線處可直接來回。刪除第 2 筆時有明確的復原按鈕，還原後工具列能再往前復原。V12 的交接編輯最快，儲存後小螢幕清單約一列，換點要多滑動。V13 的精確座標在清單可核對，切換工作時編輯面板佔整區。V10 初始範例與篩選清楚，接手時要重開並滑動紀錄才看齊讀值，持續核對兩個相鄰點最費事。'
for(const a of aliases){
 let stem=(a==='V12'?'first/':'retry1/')+a
 evidence.push('first/'+a+'.jsonl',stem+'.jsonl',...['deleted','undone','settled','reopened','received-first','entry','checked','saved','water','returned','desktop-received-first','reserve','cycle'].map(s=>stem+'-'+s+'.png'))
}
for(const f of evidence)if(!fs.existsSync(f))throw new Error(f)
const v={reviewer,judgedAt:new Date().toISOString(),groups:[{group,visualOrder,easeOrder,overallOrder,visualReason,easeReason,overallReason,evidence:[...new Set(evidence)]}],tokens:null,cost:null}
fs.writeFileSync('first-judgments.json',JSON.stringify(v,null,2)+'\n',{flag:'wx'})
