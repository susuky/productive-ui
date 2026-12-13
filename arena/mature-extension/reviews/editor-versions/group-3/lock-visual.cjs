const {write,names,sizes,fs}=require('./env.cjs')
const evidence=names.flatMap(x=>sizes.flatMap(s=>['open/initial','transfer/received-first','transfer/active'].map(v=>'visual/'+x+'/'+s.join('x')+'/'+v+'.png')))
const judgedAt=new Date().toISOString()
const g={group:3,visualOrder:[['X05'],['X09'],['X07'],['X02']],visualReason:'X05 的海軍藍與青綠把版本入口、編輯標題及還原動作串起來，桌面左右起點對齊，320×480 省掉重複標頭，從標題到 17:45 與最後一行都收進首屏。代價是 320 寬比較標頭的長名被截斷，列表只給編號與名稱。X09 以行側色線和字內底色突出 Rope／Light 及分鐘，列表同時呈現編號和文件首行，320 的公告標題保持一行。中文被紅底標記，最矮比較頁看不到新時間。X07 編輯正文較大、拼字底線較低調，完整保留兩次 Tide，但桌面版本名稱的最後一字換行，手機頂部重複 Versions 與比較說明。X02 明示空白行、末尾換行和尾空格，比較內容清楚；桌面編輯字小，淡藍清單難讀，浮窗上、下都設返回入口，320×568 和 320×480 的新時間落在下方動作列外。',evidence}
fs.writeFileSync('visual-first.json',JSON.stringify({reviewer:'第 3 組匿名獨立評審',judgedAt,order:names,...g,groups:[g],tokens:null,cost:null},null,2)+'\n',{flag:'wx'})
