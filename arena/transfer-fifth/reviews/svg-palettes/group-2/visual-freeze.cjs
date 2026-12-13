const fs=require('fs'),p=require('path')
const inputs=[]
for(const a of ['Z02','Z04','Z36','Z30']) for(const size of ['1440x900','390x640','320x480']){
 const dir=p.join(__dirname,'../../visual',a,size)
 const o=JSON.parse(fs.readFileSync(p.join(dir,'observed.json')))
 inputs.push({alias:a,size,states:o.states.map(s=>{fs.accessSync(p.join(dir,s.name+'.png'));return s.name}),captureError:o.error})
}
fs.writeFileSync(p.join(__dirname,'visual.json'),JSON.stringify({
 task:'svg-palettes',group:2,savedAt:new Date().toISOString(),order:[['Z36'],['Z04'],['Z30'],['Z02']],unobservedPairs:[],inputs,
 basis:'逐張讀取共同畫面。主看 03-pa-s2-ready 的候選色、目標、編輯階層，再對照 01、02、04 與實際啟動的預設色盤。視覺只以畫面能直接讀出的資訊判斷。三個尺寸均能從選框看清紅帆變藍。共同素材每尺寸提供四幀，手機修正過程留給後續操作檢查。',
 reasons:{
 'Z02/Z04':'Z04 勝。兩者桌機都靠右下，Z04 的三格下有逐色色碼、上方另有原填色與選取數。Z02 的兩種藍只能靠位置，390 能多看到帆，320 遮住帆腳。',
 'Z02/Z36':'Z36 勝。桌機的底列有勾號表示使用第二格，手機 390 和 320 均將完整圖面與三格色碼分開排。Z02 的圖面蒙灰，320 面板還疊到選框。',
 'Z02/Z30':'Z30 勝。兩者皆缺候選色碼，Z30 的原色、選取數及存檔色數同時可讀，深色底襯托三個等寬色塊。390 完整保留圖，320 只擋底下水面。Z02 只在左下集中三小格，320 底列只能見兩藍。',
 'Z04/Z36':'Z36 勝。桌機 Z04 清楚標出原色與 JSON 用途，但手機面板 390 已蓋過帆、320 蓋住全圖。Z36 兩款手機均可同看帆與兩個只差最後一碼的藍，三個次要操作共用一列。代價是圖面上下移約 80 像素。',
 'Z04/Z30':'Z04 勝。Z30 保留手機帆的位置，深色面板與原工具列連貫，但連桌機都缺候選兩藍的文字線索。Z04 三尺寸的三個色碼位置完全一致，所選形狀的原填色亦單獨標示，輸出格式明確。',
 'Z36/Z30':'Z36 勝。Z30 焦點黃框醒目，手機同時看得到原填色與帆。Z36 多了候選色碼，桌面收起後第二格還有勾號，手機最窄也留出完整水面。'},
 live:'visual-live/ 與 visual-confirm/ 保存三尺寸的實際初始畫面、展開內建色盤與文字尺寸。Z02 入口 12px，其餘 13px。第一次精確文字選擇器在 Z04、Z30 逾時，改按入口可見位置後均展開。原始輸出見 live-first.log 和 live-confirm.log。',
 },null,2),{flag:'wx'})
