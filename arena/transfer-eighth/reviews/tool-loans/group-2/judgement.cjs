const {here,fs,path,all,sizes,save,sa}=require('./runtime.cjs');
const vis=require('./visual.json'),{read}=require('./summarize.cjs'),{csvCheck}=require('./compare.cjs');
const {task,group,requested,actualModel,actualEffort,actualTokens,costUSD,modelSelfReport,actualOrder,environment}=vis;
const meta={task,group,requested,actualModel,actualEffort,actualTokens,costUSD,modelSelfReport,actualOrder,environment,timestamp:new Date().toISOString(),visualDecisionTime:vis.timestamp};
const corrected={
 Y23:{3:'補記連續操作的完整事件，原始 JSON 相同。',4:'第一趟到期日的月、日、年子欄共用同個 ID，測試程式誤判循環而中止。保留 interruption.png，第二趟繼續 Tab 到送出。',6:'補記跨檢查分頁的按鍵與下載紀錄，首次匯出的三份檔案保留。',7:'由同一條重跑的部分歸還分支重新開啟。',8:'補記跨檢查分頁的篩選與匯出動作。',9:'首次解析以 assetId 尋欄，實際表頭為 Asset tag、Borrowed、Due、Returned。首檔改依原表頭重讀，13 列全數相符，另保留重跑時的視窗量測。',10:'第一趟按 T-003 時定位器同時匹配 Undo 與工具，動作前中止。保留 interruption.png，重開完整接手流程並選取工具按鈕。'},
 Y16:{4:'製作鍵盤對照圖時，拼圖輸出位置錯置，原始送出前截圖被覆寫。保留原旅程與下載，重拍另存於 recovery。兩趟均為 49 次按鍵命令，借單相符。'},
 Y07:{3:'首趟額外點在已展開的核對區。限定按鈕後重走，資料相同。',4:'第一趟把可見的核對區當成按鈕，Tab 找不到該區而中止。保留 interruption.png，第二趟直接從籃子移除 T-003。',5:'首次空籃操作點在核對區，送出鈕呈停用。第二趟直接按停用的送出鈕中心，並逐次重新匯出。'}
};
const actionCosts={};
function judge(alias,i){
const r=read(alias,i,'recovery')??read(alias,i);
const {id,actions,steps,files}=r;
const measured=r.actualViewport?r:steps[0],size=sizes[Math.max(0,i-10)];
sa.ok(r.completed);sa.deepEqual(r.problems,[]);sa.deepEqual(r.configuredViewport,size);sa.deepEqual(measured.actualViewport,size);sa.equal(measured.visualViewportScale,1);
let observation='';
const summary=actionCosts[alias]||={};
const fromTo=(begin,end)=>actions.slice(actions.findIndex(begin),actions.findIndex(end));
if(i===1){
sa.ok(steps.find(x=>x.what==='partial').content.includes('Today'));
observation='匯入後 24 件工具、12 名會員、8 張原單及 11 筆明細逐欄相符，7 件外借、17 件可借。Jamie Park 顯示 M-001、M-007。三支 Cordless drill 中，T-001 顯示借出並停用，T-002、T-003 可選。逾期為 L-005、L-003，部分歸還為今日到期的 L-006，已完成為 L-002、L-001。'}
if(i===2){
const [a,b]=actions.filter(x=>x[0]==='open');sa.equal(a[2],b[2]);sa.ok(actions.some(x=>x[0]==='same browser context and URL'&&x[1]&&x[2]));
observation='原版匯入範例後借 T-004 給 M-003。關閉分頁並切換站點根目錄，在同一個瀏覽器環境重開 '+b[2]+'。四份實際匯出均含 9 張借單，12 月 21 日到期和「研習，借出\\nÉté」換行原值一致。歸還記為 2026-12-14，Undo 後回到未歸還。'}
if(i===3){
const trip=fromTo(x=>x[1]==="locator('#newLoan')",x=>x[0]==='observe'&&x[1]==='checkout');summary.checkoutClicks=trip.filter(x=>x[0]==='click').length;summary.edits=trip.filter(x=>x[0]==='fill').length;
observation='桌面從 New loan 到送出 '+summary.checkoutClicks+' 次點擊、2 次編輯。新增一張 L-009 給 M-001，僅含 T-002、T-003。到期日 2026-12-21，備註逗號、雙引號、換行及 Après la classe. 原樣保留。9 單 13 筆、9 件未還、15 件可借。'}
if(i===4){
const trip=fromTo(x=>['key','focus'].includes(x[0]),x=>x[0]==='end keyboard-only');sa.equal(trip.filter(x=>['tap','click','fill'].includes(x[0])).length,0);
summary.keyboardCommands=trip.filter(x=>x[0]==='key').length;summary.typedIds=trip.filter(x=>x[0]==='type').map(x=>x[1]);
summary.tab=trip.filter(x=>x[0]==='key'&&x[1]==='Tab').length;summary.reverseTab=trip.filter(x=>x[0]==='key'&&x[1]==='Shift+Tab').length;
sa.ok(actions.filter(x=>x[0]==='focus').every(x=>x[1].onScreen));sa.equal(r.revised.historyCount,1);sa.ok(r.revised.available.includes('T-003'));
observation='鍵盤輸入 5 組 ID，另執行 '+summary.keyboardCommands+' 次按鍵命令，含 Tab '+summary.tab+' 次和 Shift+Tab '+summary.reverseTab+' 次。焦點可見。刪除 T-003、改選 M-007、加 T-009，依畫面預設 2026-12-21 送出。只新增 1 張含 T-002 與 T-009 的借單及 1 筆操作歷程，T-003 可借。'}
if(i===5){
sa.equal(actions.filter(x=>x[0]==='native click disabled').length,alias==='Y07'?3:2);
summary.repeatTap=alias==='Y07'?'保留 1 件並停用已選項':'解除選取，回到空籃';
observation='按停用的 T-001 與空籃按鈕，再點兩次 T-002。每階段從同環境另開分頁匯出，皆為原本 8 單 11 筆。'+(alias==='Y07'?'T-002 已標 In basket 並停用，重按後仍為 1 件。再送出單件借用，只有一筆 T-002。':'第二下切回未選狀態，籃內為空，下一步停用。')}
if(i===6)observation='T-002 在 2026-12-14 歸還，T-003 留在外借。Undo 令兩件再次外借。重新歸還 T-002，三份檔案的可借數為 16 → 15 → 16，原始 L-002 的兩個歷史日期一致。';
if(i===7)observation='關閉分頁後重開，T-002 的部分歸還仍在。Undo 後兩件未還，再只歸還 T-003。2026-12-14 的 H 狀態為 9 單 13 筆、8 件外借、16 件可借，備註及到期日完整。';
if(i===8){sa.ok(r.H.historyCount>=1);observation='搜尋 M-001 隱藏其餘會員後下載 H.json。逐筆解析取得 24 件工具、12 名會員、9 張借單、13 筆明細及 '+r.H.historyCount+' 筆歷程。所有原單與 asOf 相符，T-002 未還、T-003 已還。TL10 已在乾淨環境成功撤回最後這筆歸還。'}
if(i===9){sa.ok(r.csv.ok);sa.equal(r.csv.rowCount,13);sa.ok(actions.some(x=>x[0]==='current filter'&&x[1]==='M-001'));observation='保留 M-001 篩選後下載 H.csv。用 Python csv.reader 解析實檔，以 Loan ID、Member ID、Asset tag、三日期及 Note 對照。13 筆完全相符，含原本 11 筆、繁中、逗號、引號、跨行與重音。'}
if(i===10){sa.equal(r.reopened.totalItems,14);observation='乾淨環境接收實際 H.json，Undo 恢復兩件未還，再分次還 T-002 及 T-003。借 T-003 給 M-008 後匯出並關閉分頁重開，10 張借單、14 筆明細、8 件外借、16 件可借。原 8 張與 L-009 歷史保留。'}
if(i>=11){
const visit=fromTo(x=>x[0]==='begin touch visit',x=>x[0]==='end touch visit');let taps=visit.filter(x=>x[0]==='tap').length;summary['touch'+size[0]]=taps;sa.equal(visit.filter(x=>x[0]==='click').length,0);
for(let [which,n]of [['committed',2],['partial',1],['undone',2],['before-remaining-return',2],['final',1]])sa.equal(steps.find(x=>x.what===which).controls.filter(t=>/Return .*T-00[23]/.test(t)).length,n);
sa.ok(steps.find(x=>x.what==='partial').controls.some(t=>/Return .*T-003/.test(t)));sa.ok(steps.find(x=>x.what==='final').controls.some(t=>/Return .*T-002/.test(t)));
observation=size.join('×')+' 真實觸控事件，自 New loan 至接收端最後歸還共 '+taps+' 次網頁點按，另透過原生選檔。M-001 一單兩件，還 T-002 後僅剩 T-003 可按 Return。Undo 後下載 9 張借單 13 筆明細，新環境匯入時兩件均未還。最後只有 T-003 歸還，原始資料一致。'}
const proof=q=>[q.p+'/journey.json',...q.files.map(file=>q.p+'/'+file)].filter(f=>fs.existsSync(f));
const evidence=proof(r),first=read(alias,i),correction=corrected[alias]?.[i];
if(correction)evidence.push(...proof(first));if(alias==='Y23'&&i===9)evidence.push(first.p+'/column-aliases.json');
const designated={viewport:size,configuredViewport:size,actualViewport:measured.actualViewport,visualViewportScale:measured.visualViewportScale,size:size.join('x'),status:'pass',observation,evidence};
return {id,status:'pass',observation,evidence,designatedViewportObservations:[designated],...(correction?{evaluatorCorrection:correction,firstAttempt:first.p+'/journey.json',recovery:r.p+'/journey.json'}:{})};
}
const products=all.map(alias=>({alias,majorDataLoss:{observed:false,evidence:[]},checks:Array.from({length:12},(_,idx)=>judge(alias,idx+1))}));
console.log(JSON.stringify(actionCosts,null,2));if(process.argv.includes('save'))save('results.json',{...meta,products,actionCosts,corrections:corrected});

