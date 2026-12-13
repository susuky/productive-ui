const {read,fs,names}=require('./env.cjs')
const visual=JSON.parse(fs.readFileSync('visual-first.json','utf8'))
const group={...visual.groups[0],
 easeOrder:[['X07'],['X09'],['X02'],['X05']],
 easeReason:'X07 同名列直接寫 Compare，還原後 Undo 保持單行。第三版在同標題的舊稿旁改顯示「進度更新」，從列表就能挑到目標。X09 的編號、完整名稱與首行排得最緊湊，能展開所有行，320 寬的 Undo 會折成 Un／do，實點仍成功。X02 的末行註記、返回及 Undo 清楚，但同名列截字，桌面來回看兩份要經 Back。X05 在 320×480 看全段很快，挑同名稿時須靠 v1／v2 記順序或打開看；還原提示只提供 Ctrl+Z，觸控接續時得用鍵盤。',
 overallOrder:[['X09'],['X07'],['X02'],['X05']],
 overallReason:'明天接手我會留 X09。要核的是 17:00 變 17:45 的分鐘、Rope 變 Light 和最後一個換行。它能先看字內差異、展開兩個 Tide，再從桌面列表直接跳到 B 看到 Final newline；手機也能點 Undo。X07 第三稿最好認，顯示整行差異，A 的時間要我自己找變動的字。X02 雖然多一次返回，空格及文末換行一眼可核，手機能點回草稿。X05 畫面最清楚，但換機隔天要從兩份完全同名的記錄辨認哪份是港口公告，又要在短手機還原後反悔，我較重視列表首行和可點的 Undo。',
 evidence:visual.groups[0].evidence.concat(['flow/select.png','flow/A-restored.png','flow/A-scrolled.png','flow/phone-first-input.png','flow/phone-name.png','flow/phone-saved.png','observations.json'],names.flatMap(n=>['desktop2/'+n+'/A-comparison.png','desktop2/'+n+'/B-comparison.png','touch/'+n+'/320x480/B-restored.png','touch/'+n+'/320x480/B-undo.png','desktop2/'+n+'/reload.png','flow/'+n+'/320x480/return/return-received-first.png']))}
fs.writeFileSync('first-judgments.json',JSON.stringify({reviewer:visual.reviewer,judgedAt:new Date().toISOString(),visualAt:visual.judgedAt,groups:[group],tokens:null,cost:null},null,2)+'\n',{flag:'wx'})
