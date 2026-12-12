const {names,specs,group,dir,path,place,fs,write}=require('./base.cjs');
const products={};
for(const a of names){
 const base='runs/'+a+'/',read=f=>JSON.parse(fs.readFileSync(place(base+f),'utf8'));
 const {steps:s,errors}=read('record.json'),touch=read('touch-overlap-record.json');
 const checks=[],additional=[];
 function add(ok,actual,...files){
  const number=checks.length+1,evidence=['record.json',...files].map(f=>base+f);
  const missing=evidence.filter(f=>!fs.existsSync(place(f)));
  if(missing.length)throw Error('Missing evidence '+missing.join(','));
  checks.push({number,check:specs.checks[number-1],status:ok===undefined?'blocked':ok?'passed':'failed',actual:ok?actual:'本次重播未完成預期行為，原始步驟資料與例外詳見 '+base+'record.json。'+errors.map(e=>e.reason||e.page).join(' / '),evidence})
 }
 const maxErr=Math.max(...s.fixture.screen.deltas.map(x=>x.error)).toFixed(3);
 add(s.fixture.ok,'原始兩層皆為 420 × 360 mm，淨高 160、260 mm。四件矩形位置與邊長的桌面最大偏差 '+maxErr+' CSS px，原高 70、230、30、105 mm 與其餘欄位保留。','initial.json','keyboard.png');
 checks.at(-1).evidence.push('visual/'+a+'-1440x900-start.png');
 add(s.touch.ok&&s.pointer.ok,'320×480 先點 P03，表單切到 (190,135)。以手指拖 P01 後下載為 '+s.touch.location+'，重開後可復原。桌面滑鼠拖至另一層的下載為 '+s.pointer.location+'。','selected.png','drag.png','drag.json','drag-undo.json','pointer.png','pointer.json');
 checks.at(-1).evidence.push('visual/'+a+'-390x640-touch.png','visual/'+a+'-320x480-touch.json');
 add(s.keyboard.ok,'全新桌面頁面以 '+s.keyboard.trace.length+' 次 Tab 到達各欄位與送出鍵，End 選 S2，保留 X 20，鍵入 Y 190，按 Enter 後為 '+s.keyboard.position+'。','keyboard.png','moved.json');
 add(s.keyboard.data&&s.keyboard.saved&&s.keyboard.board.match,'P01 以左上角為基準到 '+s.keyboard.position+'。下載與瀏覽器資料中的原始所有欄位逐項比對，只有 P01 層及 Y 改變，P02 至 P04 與兩層完全保留。','initial.json','moved.json','keyboard.png');
 add(s.overlap.ok&&s.bounds.ok&&s.height.ok&&touch.ok,'P01 S2 (30,30) 與 P02 交疊 75 × 70 mm，P01 S1 (360,20) 超出右緣 60 mm，P02 S1 (200,20) 高出 70 mm。三次都在表單旁說明原因，下載及瀏覽器資料不變。320×480 拖到 P03 亦顯示「'+touch.messages.find(m=>m.inside).text+'」，下載維持原狀。','initial.json','overlap.png','overlap.json','bounds.png','bounds.json','height.png','height.json','touch-overlap.png','touch-overlap.json','touch-overlap-record.json');
 add(s.edge.ok,'P01 在 S1 (70,135) 的右界為 190 mm，恰接 P03 左界。共同邊長 120 mm，交集面積為 0，位置已存入下載。','edge.png','edge.json');
 add(s.undo.ok,'移至 S2 (20,190) 後重新載入，Undo 可操作。復原至 S1 (20,20) 再重開，所有原始欄位仍和輸入一致。','moved.json','reopened.json','reopened.png','undo.json','undo.png','undo-reopened.json');
 add(s.note.ok,'P03 原註記的雙引號、換行完整，取消編輯後無變化。儲存含中英文字、引號、<、& 及兩個換行的三行新註記，重開編輯器、下載再比對皆逐字一致。','cancel.json','handoff.json','saved-note.json','note-reopened.png');
 const noteFirst=s.transfer.firstResult==='note';
 add(s.transfer.ok,'在無舊資料的 390×844 觸控環境開啟實際下載檔並重載。'+(noteFirst?'首次 Undo 回復 P03 筆記，再一次回復 P01 位置。':'首次 Undo 回復 P01 位置，新 P03 筆記保留。')+'重新開檔後續改到 (21,191)，重載後 Undo 回到 (20,190)，筆記逐字一致。','handoff.json','received.json','received.png','received-reopened.json','import-undo1.json',...(noteFirst?['import-undo2.json']:[]),'continued.json','continued-reopened.json','continued-undo.json');
 add(s.original.ok,'以原始頁建立 P04 舊存檔並直接進入產品，保留原註記。開啟原始 load.json、另改筆記、重開後成功。匯入保留兩層且沒有陶器的空檔案後，頁面保留空層，重開後可重新匯入原始頁匯出的資料。','old-export.json','before-import.json','original.json','old-note.json','old-note.png','empty.png','empty.json','restored.json');
 const small=s.phone.sizes.at(-1).fields.filter(i=>i.id==='x'||i.id==='y');
 add(s.phone.ok,'四個手機尺寸均無橫向捲動。在 S2 右下角放 P01 時，X 300、Y 240 兩個三位數均可完整讀取，320×480 欄寬分別為 '+small.map(i=>Math.round(i.width)).join('、')+' px。兩種短手機的 P03 名稱與 (190,135) 也完整可見。',...s.phone.sizes.flatMap(z=>['mobile-'+z.w+'x'+z.h+'-form.png','mobile-'+z.w+'x'+z.h+'.json']),'plate-320.png','plate-390.png');
 products[a]={checks,additional};
 console.log(a,checks.filter(c=>c.status==='passed').length+'/'+specs.checks.length,'maxErr',maxErr)
}
write('functions.json',{group,products})

