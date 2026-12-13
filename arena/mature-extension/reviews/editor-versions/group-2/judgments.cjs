const {aliases,V,write,fs,now,json}=require('./base.cjs');
const {visualOrder,visualReason,evidence:images,judgedAt:visualAt}=json('visual-first.json');
const easeOrder=[['X01'],['X10'],['X12'],['X04']];
const overallOrder=[['X01'],['X10'],['X12'],['X04']];
const easeReason='在 320×480 重新打開同名清單，X01 直接露出 Harbor 港口、Boardwalk 週報，輸入手機稿名能看全，存完回到編輯器，Undo 除了還原提示也在更多選單。X10 同名列只列序號和名稱，進入後整段差異、末行換行說明、還原都在首屏，桌面能用 Alt+V，下載選單也有整份 JSON。X12 在比較內可點左右箭頭，從 #1 到 #2 再返回各只點一次，還原有編號，行內變字易辨識；清單兩份預覽同為 - Tide，短手機須再滑一次看時間，舊下載選單的鍵盤焦點會回到編輯區。X04 的 Open JSON 和 Download JSON 清楚，原下載也可選版本，兩份摘要同樣是 - Tide，換版本要回清單，320×480 也得滑到最後才看全。四份第一次點按輸入的手機名稱與追加內容皆確實存入。';
const overallReason='明天要靠內容找出同名核准稿，再修改並移交，我會留下 X01。重開仍可直接憑兩個不同標題選稿，短螢幕連尾端新增換行都在畫面內；存新版本後立即能繼續寫，也能從更多工具叫出 Undo、Redo。X10 的長處是從寫作、比對到下載整份工作的切換快，重開要靠版號找同名稿。X12 對逐字來回核稿尤其有效，但在短屏選稿和看完時間兩步都要額外確認。X04 具備完整移轉與清楚的底部還原，辨別同名稿與切換比較的步驟較多。四份都能回到 Browser Save 基準、原生下載並在另一個瀏覽器接續，排序差距主要來自找稿和再編輯。';
const evidence=['visual-first.json','switch-list.png','switch-second.png','switch-time.png','switch-again.png','phone-time.png','phone-restore-first.png','phone-undo-first.png','phone-edited-first.png','phone-name-phone.png','phone-saved-phone.png','phone-reopened.png','desk-compare-A.png','desk-compare-B.png','desk-equal.png',...aliases.flatMap(a=>['history/'+a+'/result.json','switch/'+a+'/result.json','transfer/'+a+'/fixture/result.json',(['X12','X01'].includes(a)?'corrections/close/':'transfer/')+a+'/native/result.json',...V.map(dim=>(a==='X12'&&dim[0]===1440?'corrections/download/':'resume/')+a+'/'+dim.join('x')+'/result.json')])];
for(const file of evidence)if(!fs.existsSync(file))throw Error(file);
const result={reviewer:'editor-versions-g2',judgedAt:now(),visualAt,groups:[{group:2,visualOrder,easeOrder,overallOrder,visualReason,easeReason,overallReason,evidence}],tokens:null,cost:null};
if(!fs.existsSync('first-judgments.json'))write('first-judgments.json',result);
console.log(result.judgedAt,result.groups[0].evidence.length)