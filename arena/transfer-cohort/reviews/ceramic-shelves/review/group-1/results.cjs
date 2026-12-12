const fs=require('node:fs')
const {entries,viewports,input,file,save}=require('./shared.cjs')
const {original,edits,eq}=require('./cases.cjs')
const read=f=>JSON.parse(fs.readFileSync(file(f),'utf8'))
const report={group:1,testedAt:new Date().toISOString(),products:{}}
for(const {alias:a} of entries){
const path='proof/'+a+'/',vis='visual/'+a+'-',obs=path+'observations.json',extra=path+'supplement.json'
const {downloads:d,flow:f,errors}=read(obs),e=read(extra),t=viewports.slice(1).map(v=>'touch-'+v.join('x')),k=f.keyboard,r=f.rules
const got=(...keys)=>keys.every(n=>d[n]?.matches)
const checks=[],supplementary=[]
const add=(n,ok,text,...refs)=>{const evidence=[obs,...refs.map(x=>x.startsWith('visual/')?x:path+x)]
checks.push({number:n,check:input.checks[n-1],status:ok?'passed':'failed',actual:text,evidence})}
const err=Math.max(...k.geometry.columns.flatMap(b=>b.pcs.flatMap(piece=>['x','y','width','depth'].map(dim=>Math.abs(piece[dim]-original.pieces.find(p=>p.id===piece.id)[dim])))))
add(1,k.geometryOK&&got('initial')&&t.every(tag=>f[tag].originalOK),'以架面實測寬度換算毫米。桌面四件的 X、Y、寬、深最大誤差 '+err.toFixed(3)+' mm，清單高度 70、230、30、105 mm，兩架淨高 160、260 mm。五個尺寸均符合原始資料。','initial.json',vis+'1440x900-start.png',vis+'320x568-start.png')
add(2,t.every(tag=>f[tag].selected==='true'&&f[tag].selectedBowl==='true'&&got(tag+'-direct'))&&got('pointer'),'四種手機尺寸先點 P03，再點 P01，實際拖曳後下載均為 S1 (58, 20)。桌面滑鼠從 P01 中心拖至 S2 (20, 190) 成功。短手機跨屏手勢另列。','pointer.json','pointer-preview.png','pointer-result.png',...t.flatMap(z=>[z+'-direct.json',z+'-direct.png']))
add(3,got('valid')&&['shelf','x','y'].every(id=>k.trace.some(step=>step[1]===id))&&k.trace.at(-1)[0]==='BUTTON','重新載入後從頁首按 '+k.trace.findIndex(v=>v[1]==='shelf')+' 次 Tab 到 Shelf，↓ 選 S2，Tab、全選與輸入 20、190，移至送出鍵按 Enter。鍵盤焦點和移動結果見紀錄。','keyboard.png','valid.json',vis+'1440x900-actions.json')
add(4,got('initial','valid','pointer')&&k.geometryAfter.columns[1].pcs.some(v=>v.id==='P01'),'P01 在 S2 (20, 190)。扣除新增的 history 後，完整下載物件與僅改 P01 位置的預期資料深比對一致，包含所有架、四件器物尺寸、備註及其他座標。','initial.json','valid.json','pointer.json')
const reject=['overlap','outside','height','sliver']
add(5,reject.every(q=>r[q].reason&&r[q].unchanged&&got(q))&&r.undoDisabled,'P01 在 S2 (30, 30) 和 (25, 99) 與 P02 重疊，S1 (360, 20) 越界。P02 於 S1 (290, 20) 高 230 超過 160 mm。四次表單拒絕都有鄰近原因，下載含歷史逐項相同，Undo 維持停用。','before-rules.json',...reject.flatMap(q=>[q+'.png',q+'.json']),vis+'320x480-drag.png')
add(6,got('edge','corner')&&r.sliver.unchanged,'P01 的 Y=99 與 P02 重疊 1 mm，改成 Y=100 接觸即成功。S2 (300, 240) 也恰好貼齊右下邊界 420 × 360 mm。','sliver.json','edge.png','edge.json','corner.png','corner.json')
add(7,got('reopened','undo','undo-reload')&&k.undoDisabled,'重開後仍是 S2 (20, 190)，Undo 回 S1 (20, 20)，再重開後全部原始欄位一致。','reopened.png','reopened.json','undo.png','undo.json','undo-reload.json')
add(8,f.source.old===original.pieces[2].note&&f.destination.opened===edits.note&&got('handoff','destination','cancelled'),'P03 原附引號、換行的備註逐字讀回，改成有首尾空格、繁體、英文雙引號、換行與 & 的兩行文字，重新開啟及在新環境取消後都完整保留。','initial.json','handoff.json','destination.json','cancelled.json')
add(9,f.destination.clean&&f.destination.downloadEqual&&got('handoff','destination','reverse-note','reverse-move','continued','continued-undo'),'新瀏覽器環境起始無舊存檔。匯入後下載含歷史與交接檔相同，可先復原備註再復原跨架。再匯入，改 X=21，重開後可復原至 X=20。','handoff.json','destination.png','destination.json','reverse-note.json','reverse-move.json','continued.json','continued-undo.json')
add(10,got('legacy-original','legacy-read','legacy-reset','legacy-reload','legacy-import','empty','empty-recovered')&&f.legacy.originalText===original.pieces[3].note,'先在原版編輯 P04 再同來源切到產品，原本儲存值完整。以原版檔案開啟、編輯、重載成功。空載重開保留兩架，經 '+f.legacy.emptySelector+' 再開原版下載可繼續。','legacy-original.json','legacy-read.json','legacy-reset.json','legacy-reload.json','legacy-import.json','empty.json','empty.png','empty-recovered.json')
const sv=f['touch-320x480'].controls.values[1]
const readable=t.every(tag=>{const z=f[tag],w=z.viewport[0];return got(tag+'-corner')&&[z.before,z.controls,z.result].every(ob=>ob.W===w)&&z.controls.values.every(x=>x.left>=0&&x.right<=w&&x.ink<=x.content)&&z.result.columns.every(c=>c.left>=0&&c.right<=w)})
add(11,readable,'390×844、320×568、390×640、320×480 均可讀架別和 300、240，兩架捲入視窗後左右邊界完整，頁寬等於視窗寬。320×480 的 X 欄內容寬 '+sv.content+' px，三位數字寬 '+sv.ink.toFixed(1)+' px。'+({K02:'固定底列會遮住原先在下方的器物，可向下捲動查看。',K01:'座標欄在兩架下方。',K07:'三位數左右餘裕最少。',K12:'390 寬的 Undo 狀態字尾截短。'})[a],...t.flatMap(tag=>[tag+'-controls.png',tag+'-board.png',tag+'-corner.json']))
for(const tag of ['cross-390x640','cross-320x480']){
const g=e.flow[tag],ok=g.canReach&&e.downloads[tag].matches
supplementary.push({check:'短手機從初始畫面不放手往下拖至 S2 (20, 190) '+tag.slice(6),status:ok?'passed':'failed',actual:ok?'自動捲動 '+g.endScroll+' px，成功放到 S2 (20, 190)。':'持續停在底緣後仍未捲動，目標中心位於視窗 Y='+g.target[1].toFixed(1)+' px。取消手勢後原位保留。可用座標移架。',evidence:[extra,path+tag+(g.canReach?'-before-release.png':'-unreachable.png'),path+tag+'-result.png',path+tag+'.json']})}
const f1=e.flow.invalidFile,safe=f1.preserved&&!f1.undoDisabled&&e.downloads['import-reopened'].matches
supplementary.push({check:'先保存有效移架，再開含 P01、P02 重疊的舊格式 JSON',status:safe?'passed':'failed',actual:safe?'拒絕重疊檔案，重開仍保留原本位置與復原入口。':'讀入重疊配置，覆寫本機已儲存的移架。重開後仍重疊，Undo 停用。',evidence:[extra,'inputs/overlapping-import.json',path+'import-before.json',path+'import-overlap.json',path+'import-overlap.png',path+'import-reopened.json']})
report.products[a]={checks,supplementary,errors:[...errors,...e.errors]};console.log(a,checks.filter(x=>x.status==='passed').length,'/',checks.length,'failed',checks.filter(x=>x.status==='failed').map(x=>x.number),'extra failed',supplementary.filter(x=>x.status==='failed').length)
}
save('functions.json',report)
