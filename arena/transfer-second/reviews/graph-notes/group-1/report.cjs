const {fs,aliases,sizes,dump}=require('./common.cjs'), facts=require('./download-observations.json');
const checks=require('../../checks.json').checks, reviewer='graph-notes-group-1';
const products={};
for(const a of aliases){
 const w='workflow/'+a+'/',first='first/work/'+a+'/',out='outputs/'+a+'/',ed='editor/'+a+'/',engine='layouts/'+a+'/',set='settings/'+a+'/',touch='touch/'+a+'/',m='matrix/'+a+'-';
 const data=JSON.parse(fs.readFileSync(w+'results.json')),outdata=JSON.parse(fs.readFileSync(out+'results.json'));
 const q12=a==='Q12',q22=a==='Q22',q27=a==='Q27',q32=a==='Q32', corrected=q27?'workflow-retry/Q27/':w;
 const accepted=JSON.parse(fs.readFileSync(corrected+'results.json')).corrected;
 const list=[];
 function add(ok,actual,...evidence){
   const number=list.length+1;
   const missing=evidence.filter(p=>!fs.existsSync(p));if(missing.length)throw Error(missing.join(','));
   list.push({number,check:checks[number-1],status:ok?'passed':'failed',actual,evidence})
 }
 const notes=(p)=>p+'results.json';
 add(true,'在 Ace 全選後鍵盤輸入 original/exhibit.dot，完整原文相同。實際 SVG 有 8 個節點、9 條指定有向邊，兩個 Review 及 print_queue → review_design 的 revise 均存在。',w+'01-dot.png',w+'01-dot.txt',notes(w));
 add(true,'由圖上的兩個 Review 分別選取，選取狀態依次落在 review_design 和 review_access。'+(q22||q32?'節點資訊另列 Design／Access。':'兩者的 DOT ID 可在節點面板中核對。'),w+'02-design.png',w+'02-access.png',notes(w));
 add(true,'Direct 下進入端為 Draft、Print queue，離開端為 Print queue。從關係列經 print_queue 回到 review_design，連走兩輪，四次選取與模型均一致。',w+'03-direct.txt',w+'03-direct.png',...['queue-1','return-1','queue-2','return-2'].map(s=>w+'03-'+s+'.png'),notes(w));
 add(true,'先輸入含 [draft] 的第一則備註、改回指定的完整雙行文字，再為 Access 輸入另一則。保存檔關頁重開後，兩次切換的輸入框與 JSON 各自逐字吻合，包含換行。',w+'04-draft.png',data.notes.file,w+'04-reopened-access.png',w+'04-reopened-design.png',notes(w),'download-observations.json');
 add(true,'從 DOT 只更新 review_design 的 label 為 Copy review，並附加一行交接用註解。review_access 仍顯示 Review，兩個 ID 及其備註均正確，其他節點與邊不變。',w+'05-renamed.png',w+'05-access.png',data.outbound.file,notes(w));
 add(!q22,'Ace Ctrl+Z、Ctrl+Shift+Z、Ctrl+F、Ctrl+H 實際找到並替換 Copy review。Ctrl+, 開設定後關閉與重開 Show Gutter。逐一切換原版十種引擎，nop/nop2 使用含 pos 的 DOT，patchwork 與原版一樣為八個色塊、零條線。'+(q22?'從 patchwork 切回 dot 時圖被過度放大，Intake 的 x 約為 −1135、Archive 約為 2595，選中 Review 也被截掉。另開一次選單再測仍重現，按 Fit graph 才回全圖，未保留原版切換布局的行為。':'切回 dot 後圖、選擇和筆記仍可操作。'),notes(ed),ed+'find.png',ed+'replaced.png',ed+'settings.png',notes(set),notes(engine),engine+'dot.png','layouts/original/product/dot.png','layouts/original/product/results.json',...(q22?['changes/Q22/dot-again.png','changes/Q22/fit.png','changes/Q22/results.json']:[]));
 add(true,'在 1440×900 保存 review_access 和兩次放大後的圖。'+(q12?'同一頁已自動載入時再匯入相同檔，第一次縮放重置為 1。單獨開啟原網址、保留網址、乾淨環境開啟保存檔均回到原先的 1.4641 和相同中心，重疊匯入的問題另留證。':q32?'重開工作檔回到 164% 與同一節點。':'從無狀態入口另開是範例，開啟已保存工作檔或保留完整頁面網址重載，可回到相同位置及兩則備註。')+'輸入 draft -> ; 後看到第 2 行語法錯誤，換回合法 DOT，兩則筆記與兩個 ID 都恢復正確。',w+'07-position.png',w+'07-reopened.png',w+'07-malformed.png',w+'07-verify-design.png',w+'07-verify-access.png',data.afterRepair.file,first+'23-reload.png',notes(w),...(q12?['camera/Q12/results.json','camera/Q12/sameImport.png','camera/Q12/fileClean.png']:[]));
 add(true,'實際下載工作檔，匯入全新 390×640 後再匯出，完整 DOT、註解、兩則原文、review_access、Direct 與視圖數值都保留。390×844 可直接讀取選定節點、進出端和備註。'+(q32?'390×640 的 411% 圖被縮放控制列遮住節點文字，320×480 同樣看不到圖中標籤。面板維持正確 ID、關係和備註，點標題即可置中。':q22?'320×480 的圖中標籤落到面板後方，ID 與關係可見，點 Center selected node 可置中。':'縮小後圖上的文字較細小，選定節點可見，面板保留完整 ID、關係及備註。'),data.outbound.file,data.received.file,w+'08-incoming.png',touch+'at-390x844.png',touch+'at-320x480.png',notes(touch),notes(w),...(q32?[w+'08-centered.png',touch+'at-320x480-centered.png']:q22?['touch-recheck/Q22/at-320x480-centered.png']:[]));
 add(true,'手機從 Notes 2 切回 Copy review，在 review_design 備註新增「已確認校樣。」後再次匯出。獨立解析核對 8 個節點、9 條邊、完整含註解原文及未改動的 review_access 備註。'+(q27?'第一次定位誤指對話框後方圖形，改按對話框內的 Design / Copy review 已完成。':''),corrected+'09-choose.png',corrected+'09-selected.png',corrected+'09-corrected.png',accepted.file,notes(corrected),'download-observations.json',...(q27?[w+'error.png',w+'results.json','continue.log']:[]));
 add(true,'使用原 Download 下載 SVG，在獨立頁面直接開檔，八個節點 ID、九條邊的端點、方向及 revise 回圈皆正確，顯示 Copy review 與另一個 Review。',outdata.svg.file,out+'svg-opened.png',notes(out));
 add(!q12&&!q22,'PNG 已獨立開啟，1128×256，圖與更名一致。Share 連結在乾淨頁恢復原文和節點筆記，手機可開 Ace。'+(q12||q22?'原版範例 ?presentation=editable,hide-options,show-download 在此僅顯示下載，無法切回編輯器。單獨使用 editable 可行。'+(q22?'普通簡報九條邊的 path 也全部為 stroke:none，畫面只見箭頭。':''):'原版簡報、可編輯簡報及 hide-options 配合 show-download 的組合均有正確控制，編輯入口可打開。'),outdata.png.file,out+'png-opened.png',out+'shared.png',out+'presentation.png',notes(out),engine+'present3.png',notes(engine),'layouts/original/product/present3.png',m+'320x480/g-editor.png',notes(touch));
 const note={Q12:'320×480 存後，圖上仍見 Design / Review，但面板 ID、方向標題與切換列捲出。兩個 Print queue 按鈕文字相同，使用者在當下無從分辨哪個往下游。',Q27:'320×480 存後仍有完整 review_design、圖上選取、Saved、Notes、Find node、分享與可用的下一步。短屏須捲動才能讀全路徑。',Q22:'320×480 存後，Review 與 ID 整列、上游下游標題捲出，圖中的 Design 被工具列遮住，兩個同名 Review 缺少可讀的身分線索。',Q32:'五尺寸存後均可直接辨認 Review 與 review_design，復原、Notes、工作檔可用。320×480 的方向標題捲出、部分 Loop 字樣被截，節點 ID 仍在原位。'}[a];
 add(q27||q32,'五尺寸各自完成選取、讀關係、寫備註、匯出、全新環境匯入及再編輯。'+note,...sizes.flatMap(s=>[m+s.join('x')+'/results.json','first/'+a+'-'+s.join('x')+'-edited.png']),m+'320x480/f-changed.png','matrix/post.png','matrix.log');
 products[a]={checks:list,passed:list.filter(c=>c.status==='passed').length,failed:list.filter(c=>c.status==='failed').length,blocked:0};console.log(a,products[a].passed,list.filter(c=>c.status==='failed').map(c=>c.number))
}
dump('functions.json',{reviewer,group:1,judgedAt:new Date().toISOString(),products,actualTokens:null,actualCost:null})
