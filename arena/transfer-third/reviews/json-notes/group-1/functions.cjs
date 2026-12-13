const fs=require('fs'),{checks}=require('../../checks.json'),observations=require('./observations.json'),v=require('./visual-first.json'),{reviewer}=v
let products={},viewports=v.viewports.slice(1)
for(const [id,res] of Object.entries(observations)){
 let d=s=>id+'/1440x900-'+s, f=s=>id+'/320x480-'+s, all=(...xs)=>viewports.flatMap(s=>xs.map(x=>id+'/'+s+'-'+x))
 let c=[],put=(actual,evidence,status='passed')=>{let n=c.length;c.push({number:n+1,check:checks[n],status,actual,evidence})}
 put('離線用「載入 JSON」選 judging-input.json，下載後以 JSON.parse 逐層比對原輸入，全部相符。onDuty 為詠芯，extraStops 保留書店、布林 true 與數字 1.25，西區 shelf 為字串 "4"，reserved 保留 true、false、null，陣列順序及 Unicode 一致。',[d('initial.png'),d('input-raw.json'),'parse.cjs','observations.json'])
 put('原生搜尋輸入「夜班手記」，等高亮後按兩次 Enter。第一張深黃落在西區 books[0]，copies 4、shelf 4，第二張移至東區 books[1]，copies 1、shelf 04。',[d('search-1.png'),d('search-2.png'),d('desktop.json')])
 put('在 Tree 編輯 branches[1].stops[1].books[0].copies 的數值，Tab 提交。原生復原與重做依序為 7→4→7，各階段東區 branches[0].stops[0].books[1].copies 維持 1。西區下一列 shelf 為字串 "4"。',[d('edit7.png'),d('undo4.png'),d('redo7.png'),d('desktop.json'),'observations.json'])
 put('桌面 Tree 切 Code，在 Ace 第三行將 route 改為「冬日巡迴 📚」，切回 Tree。重新展開讀到新路線、西區 7，純 JSON 型別一致。',[d('code.png'),d('tree-after-code.png'),d('updated-raw.json'),'ops.cjs','desktop.cjs'])
 put('先點西區 copies 7 加「西區留兩本」，再點東區 copies 1 加「東區只展示」。書名及站名相同，兩條書籤皆顯示區別、冊數與不同陣列索引。',[d('mark-west.png'),d('mark-east.png'),d('desktop.json')])
 put('從東區選西區書籤，Tree 高亮夜班手記的 copies 7，筆記為「西區留兩本」。改筆記後從西區選東區，原生編輯列移至 copies 1，對應「東區只展示」。',[d('jump-west.png'),d('jump-east.png'),d('desktop.json')])
 put('更新西區為「西區留三本」，移除東區後只剩西區書籤。此時下載文件完整相符。重新加入東區與「東區只展示」，回西區讀到更新後筆記。',[d('removed-east.png'),d('removed-raw.json'),d('restored-east.png'),d('last-west.png')])
 put('下載後解析全部鍵、值、陣列與型別。相對 judging-input.json 只有 route 為「冬日巡迴 📚」及西區 copies 為數字 7 兩處改動，無額外欄位。',[d('updated-raw.json'),'observations.json','parse.cjs'])
 put('最後建立東區，再從清單重選西區匯出。工作檔 document 與修改後輸入相符，bookmarks 依序為西區「西區留三本」和東區「東區只展示」，'+(['V25','V17'].includes(id)?'selectedPath':'selection')+' 指向 branches[1].stops[1].books[0].copies。',[d('restored-east.png'),d('last-west.png'),d('work-desktop.json'),'observations.json'])
 let y=viewports.map(s=>s+' 的 y='+Math.round(res.phones[s].metrics['received-native'].bounds.y)).join('、')
 put('四個全新觸控環境匯入後，未重新選取或捲動，第一畫面同時顯示西區、活動中心、夜班手記、原生 copies 7 及可直接修改的「西區留三本」。原生列頂端分別為 '+y+' CSS px。',[...all('received-first.png','phone.json'),'phone.cjs'])
 put('四尺寸各點東區書籤，原生 copies 為 1 且筆記為「東區只展示」。回西區點 Tree 內的數字 7 改 8，再將筆記改成「西區已取一本」。四份手機工作檔逐一比對，文件、書籤、選取路徑和筆記均相符。',[...all('phone-east.png','phone-west.png','phone-edit.png','work-phone.json'),'observations.json'])
 let issue=id==='V28',v29=id==='V29'
 let note=issue?'320×568 觸控已完成模式切換與復原、重做。320×480 的產品缺陷是搜尋框整排蓋住 Tree 模式、展開、復原和重做，中央點中搜尋框，只剩 y=72 一列像素可命中。復原實際點按失敗，重做接著維持停用；模式切換靠鍵盤才完成。此尺寸未完成原生觸控流程，故第 12 項失敗。':v29?'兩個 320 寬尺寸均觸控完成復原 8→7 與重做 7→8。產品缺陷出現在從 Code 返回 Tree 時。Code ▾ 的中央由 powered by ace 連結接收，初次中央點擊受阻，34px 高的按鈕實測僅下緣 y=86–89 的 4px 可點。實測先觸控 Tree ▾，在 Code 選項內偏移 (15,10) 點入，再點 Code ▾ 內偏移 (20,27)，含 5px 邊框換算約螢幕 (275,88)，觸控 Tree 選項內偏移 (15,10) 返回。以實際全程原生觸控完成為可用，故通過且記錄遮擋；V28 同尺寸需鍵盤且復原觸控失敗。':'手機可切換 Tree 與 Code，在 320×568、320×480 觸控原生復原 8→7、重做 7→8。'
 put('320×480 匯出的工作檔在全新桌面先呈現西區 8／西區已取一本，跳到東區 1／東區只展示，再回西區正確。桌面重新下載純 JSON 比對所有內容與型別相符，保留冬日巡迴 📚、shelf 字串、布林、null 與 extraStops。兩端原生搜尋均可切換兩筆。'+note,[d('received-first.png'),d('return-east.png'),d('return-west.png'),d('return-raw.json'),id+'/320x568-phone-undo.png',id+'/320x568-phone-redo.png',f('phone-undo'+(issue?'-blocked':'')+'.png'),f('phone-redo'+(issue?'-blocked':'')+'.png'),f('phone-search-1.png'),f('phone-search-2.png'),f('active.txt'),'phone.log','return.log',...(issue||v29?[f('hit.json'),'specific.log']:[]),...(v29?[f('code-touch.png'),f('return-touch.png'),id+'/320x568-hit.json',id+'/320x568-code-touch.png',id+'/320x568-return-touch.png','V29/320x480-error-1797136833474.png','probe4.log','specific.cjs']:[])],issue?'failed':'passed')
 products[id]={checks:c}
}
fs.writeFileSync('functions.json',JSON.stringify({reviewer,group:1,judgedAt:new Date().toISOString(),tokens:null,cost:null,products},null,2)+'\n')
for(let [id,obj] of Object.entries(products))console.log(id,obj.checks.length,obj.checks.filter(t=>t.status==='passed').length,obj.checks.flatMap(t=>t.evidence).filter(p=>!fs.existsSync(p)))

