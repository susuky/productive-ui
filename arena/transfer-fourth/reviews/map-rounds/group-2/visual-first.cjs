const {aliases,sizes,fs}=require('./common.cjs')
const visualOrder=[['V01'],['V12'],['V10'],['V13']]
const visualReason='V01 的場館箭頭、地點圖示和深綠／橙色編號把圖與列接起來，五個畫面都看得到第 4 點原本的兩行備註、數值和操作；320 寬展開時全館會壓到 4 的外圈。V12 的橙色待巡與綠色已完成、深色選取環和緊湊的單列進度最容易在小畫面掃讀，但初始手機只見圖和工具，390×844 留白較多。V10 的全館格線、入口方向和範例很有辨識度，兩個 A-12 清楚分開，320×480 的上下工具及篩選卻擠到清單只剩一筆完整資料，列上也缺少座標。V13 的列表資訊清楚，然而 320×480 儲存當下同時有獨立進度列及覆蓋地圖的提示，僅露出一列，03 的標籤暫時被遮住。'
const evidence=aliases.flatMap(a=>sizes.flatMap(size=>['initial','active'].map(s=>'visual/'+a+'-'+size.join('x')+'-'+s+'.png')))
const v={reviewer:'anonymous-map-group-2',group:2,judgedAt:new Date().toISOString(),visualOrder,visualReason,evidence,tokens:null,cost:null}
for(const f of evidence)if(!fs.existsSync(f))throw new Error(f)
fs.writeFileSync('visual-first.json',JSON.stringify(v,null,2)+'\n',{flag:'wx'})
