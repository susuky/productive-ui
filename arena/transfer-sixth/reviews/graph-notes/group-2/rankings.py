from readers import *
from datetime import datetime,timezone
vis=read('visual.json')
orders={'visual':vis['order'],'ease':[['Y28'],['Y34'],['Y14'],['Y22']],'overall':[['Y28'],['Y14'],['Y34'],['Y22']]}
reasons={'visual':vis['reasons'],'ease':{
'Y28 > Y34':'Y28 一開始並列 DOT，圖中 east 和對應行同步。Y34 需先開 Split，換掉範例後面板保留 Node removed / a0，須重選。看各自的 02-loaded.png。',
'Y28 > Y14':'兩者的同名 ID 都直觀。Y28 直接 Save review，320 也保留 west。Y14 從 Share 取工作檔，Export 給圖檔，320 的 west 下緣被裁。見 navigation/Y14-320/export-menu.png 及 04-west.png。',
'Y28 > Y22':'Y28 圖內有 east、west，手機直接切 neato。Y22 從面板確認 ID，手機改引擎、存檔都要再開 More options。見 03-east.png 與 trace.json。',
'Y34 > Y14':'Y34 的 Open、Save review 及 Nodes → Notes 各有直達入口。Y14 從標誌或 Share 尋找檔案功能。見 preview 與 navigation 兩組原畫面。',
'Y34 > Y22':'Y34 手機保留引擎、保存、節點清單，可篩選已有註記者。Y22 多一層選單，節點名稱在選取前相同。見 navigation/Y34-320/picker.png。',
'Y14 > Y22':'Y14 在圖上能直接辨別同名物件，Show in DOT 會定位並反白 west。Y22 的面板可以確認選取 ID，圖上缺副標。見 navigation/Y14-320/show-in-DOT.png。'},
'overall':{
'Y28 > Y14':'要在圖與原碼之間重複比對，Y28 保留 DOT 對應行與完整小螢幕圖，工作檔直達。兩者皆能另開原版 Share。Y14 手機定位原碼出色，寫註後被裁的下排增加回查成本。',
'Y28 > Y34':'Y28 的圖、原碼與筆記標記在同一視野，另附能運作的舊入口。Y34 的長筆記及註記篩選有利批次整理，本題更常交替核對兩個 Review 和原碼。',
'Y28 > Y22':'資料往返均正確。Y28 在節點選取前即顯示 ID，工作交回時能立即確認兩筆筆記的位置，另有完整原版回退。',
'Y14 > Y34':'續用時 Y14 一鍵回到對應 DOT 宣告，亦可用原版回退。Y34 的工作檔較易取得，筆記側欄較寬裕，但桌面分割模式縮小圖中 ID。',
'Y14 > Y22':'Y14 圖中同名 ID、註記圓點、原碼定位及舊 Share 入口皆有實際用途。Y22 大畫布在手機有利，仍要點後確認選取。',
'Y34 > Y22':'兩者原版頁均白屏，但主入口都能續用。Y34 按 ID 或 Notes 篩選及雙色對應，可直接從同名節點中找回工作。Y22 接收提示短暫蓋圖。'}}
out={'task':'graph-notes','group':2,'judgedAt':datetime.now(timezone.utc).isoformat(),'visualSavedAt':vis['savedAt'],**orders,'unobservedPairs':{k:[]for k in orders},'reasons':reasons,'pairwise':{},'counts':{}}
for key,order in orders.items():
 flat=[a for row in order for a in row]
 out['pairwise'][key]=[{'winner':a,'loser':b,'reason':reasons[key][a+' > '+b]}for i,a in enumerate(flat)for b in flat[i+1:]]
 out['counts'][key]={a:{'wins':3-i,'ties':0,'losses':i,'unobserved':0}for i,a in enumerate(flat)}
dump('rankings.json',out)
