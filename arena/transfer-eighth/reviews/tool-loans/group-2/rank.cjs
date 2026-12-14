const {save}=require('./runtime.cjs');
const {task,group,requested,actualModel,actualEffort,actualTokens,costUSD,modelSelfReport,actualOrder,environment,actionCosts,visualDecisionTime}=require('./results.json');
save('rankings.json',{task,group,requested,actualModel,actualEffort,actualTokens,costUSD,modelSelfReport,actualOrder,environment,visualDecisionTime,timestamp:new Date().toISOString(),
ease:[['Y07'],['Y23'],['Y02'],['Y16']],
overall:[['Y07'],['Y02'],['Y23'],['Y16']],
unobservedPairs:{ease:[],overall:[]},
actionCosts,
measurement:'TL03 計 New loan 至 Check out 的桌面點擊，日期與備註編輯另計。TL04 計匯入後至送出間的按鍵命令，組合鍵作一個命令，另輸入五組 ID。TL11/12 計 New loan 至接收端最後一次 Return 的網頁觸控點按，含下載後關閉 Files。排除初始匯入與最終取證，原生選檔另計。各數字來自實際成功路徑，方向與焦點起點詳各旅程。',
reasons:{
ease:{
Y07:'桌面雙欄直接核對，5 次點擊送出。重點已選工具保留一件，修訂時 3 次 Tab 就從搜尋到第 2 個移除鍵，再 3 次 Shift+Tab 可改會員。全程 34 次命令，4 份中最少。',
Y23:'5 次點擊送出，會員切換後直接在工具搜尋補選。鍵盤從搜尋逆行到第二個移除鍵途中穿過兩個日期欄，共 46 次命令。黃色資產牌方便核對。',
Y02:'已歸還的工具轉灰，Undo 帶出目標編號。切換會員後回到核對視窗，要再找 Add tools。桌面 6 次點擊，鍵盤路徑 53 次命令。',
Y16:'手機可直接切換五種狀態，鍵盤 49 次命令。桌面也要進 Review loan，換人後再次進 Add tools，同型工具編號較小，Undo 在畫面只寫動作。'},
overall:{
Y07:'明天續用首選。借用清單可同時核對工具與籃子，已入籃的工具保留且停用。改人和改物件時能快速回到搜尋，減少忙碌時誤刪。兩款手機順利完成接手。',
Y02:'同型工具交接時，Undo T-002、Undo T-003 直接標出修正對象，部分歸還後第二筆會員借單仍易辨識。日後接手價值高於桌面較長的改單路徑。',
Y23:'桌面借用快，會員與資產標籤鮮明。320 寬的工具圖、標籤與名稱分行壓縮下一張借單，Undo 顯示文字不含編號。',
Y16:'資料交接同樣完整，手機篩選直接。狀態篩選與搜尋占兩列，資產編號與已還文字淡，連續處理同型工具需逐行核對。'}
},evidence:['results.json','visual.json','review.md','focus.jpg']});
