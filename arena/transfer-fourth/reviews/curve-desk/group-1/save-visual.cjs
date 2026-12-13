const {save,fs,sizes,entries}=require('./base.cjs')
const visualOrder=[["V24"],["V02"],["V08"],["V06"]]
const visualReason="V24 在 320×480 的第一屏同時呈現方程、兩張同軸圖、橘色最大殘差及 u01 的反推虛線和 18.666667 mg/L。改 s3 後藍色選列、橘色偏差與灰色 s5 分工清楚，390×844 可就地對照殘差柱與資料列。V02 的橘線、殘差柱和編輯焦點辨識最好，320×480 編輯後仍看見含欄名的六筆標準品，雙排工具佔去初畫面高度，小螢幕先看到擬合而看不到未知濃度。V08 把量測框與綠色結果排得最直接，320 寬仍有獨立 ID 與名稱，桌面也可對照未知點；四種手機初畫面皆沒有圖形，短機型方程亦在下方。V06 的圖點、刻度和最大殘差標示清楚，但視覺重心在 R²，320×480 首屏殘差圖還在下方，編輯後只以數值顏色區分 s3，復原提示一度遮住下方讀值。"
const evidence=entries.flatMap(e=>sizes.flatMap(sz=>['initial','active'].map(tag=>'views/'+e.alias+'/'+sz.join('x')+'/'+tag+'.png')))
const judgedAt=new Date().toISOString()
if(!fs.existsSync("visual-first.json"))save('visual-first.json',{reviewer:"匿名審查員 curve-desk 1",group:1,judgedAt,visualOrder,visualReason,evidence,groups:[{group:1,visualOrder,visualReason,evidence}],tokens:null,cost:null})
