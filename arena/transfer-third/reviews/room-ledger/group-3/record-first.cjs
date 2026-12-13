const {aliases,sizes,write}=require('./runner.cjs')
const {reviewer,visualOrder,visualReason}=require('./visual-first.json')
write('first-judgments.json',{reviewer,judgedAt:new Date().toISOString(),groups:[{
 group:3,visualOrder,visualReason,
 easeOrder:[['V11'],['V21'],['V23'],['V03']],
 easeReason:'最小畫面上 V11 與 V21 可直點 306，復原鍵都先說明會改哪間房。V11 的下一間還寫 3F 301，從交誼廳回到 306 時可直接排除錯的方向。V21 在 306 完成後會連名顯示已儲存 3F 306。V23 與 V03 在 320×480 都靠上一間到 306、復原只寫動作；V23 從匯入鍵到巡檢狀態只需兩次正向 Tab，且儲存回饋附房名。V03 有文字上一間，最小畫面只見一筆清單，較難預判會換到哪間。', 
 overallOrder:[['V11'],['V21'],['V23'],['V03']],
 overallReason:'明天會保留 V11。同事匯入晚班檔停在交誼廳，復原指向 303。接收修改檔後，復原改指交誼廳。到了 306，儲存前後又能分辨復原對象，並同時看見下一間名稱與本層三種數量。V21 的復原也精確、桌面有逐房備註，少了下一間目的地與分類數。V23 的鍵盤路徑短、桌面有摘要，手機恢復前欠房名。V03 同樣能接班，320×480 選房區僅重複目前紀錄，查鄰間所需的線索最少。', 
 evidence:['visual-first.json',...aliases.flatMap(a=>['visual/'+a+'-1440x900-events.json','visual/'+a+'-320x480-initial.png','workflow/'+a+'/desktop/08-reopened-download.json','workflow/'+a+'/original/09-original-undo.png',...sizes.slice(1).map(s=>'workflow/'+a+'/phone-'+s.join('x')+'/10-received-first.png'),'workflow/'+a+'/phone-320x480/11-select-306.png','workflow/'+a+'/phone-320x480/11-finished.png','workflow/'+a+'/phone-320x480/actions.json','workflow/'+a+'/phone-320x480/back/12-undo-download.json'])]
}]})
