from pathlib import Path
from datetime import datetime, timezone
import json,os
here=Path(__file__).resolve().parent
os.chdir(here)
def j(file):return json.loads(Path(file).read_text())
q=j('../../checks.json')['checks']
first=j('first-judgments.json')
result=dict(task='graph-notes',group=3,reviewer=first['reviewer'],judgedAt=datetime.now(timezone.utc).isoformat(),token=None,tokens=None,cost=None,products={})
for a in ['Q29','Q34','Q33','Q36']:
    records=[]
    p='journey/'+a+'/'
    s=('settled/' if a=='Q33' else 'screens/')+a+'/'
    c='compat/'+a+'/'
    d='details/'+a+'/'
    m='matrix/'+a+'/'
    u='revisit/'+a+'/'
    def add(actual,evidence,passed=True):
        n=len(records)+1
        records.append(dict(number=n,check=q[n-1],status='passed' if passed else 'failed',actual=actual,evidence=evidence))
    add('以 Open 載入原始 exhibit.dot，Ace 顯示原稿。圖中 Design 與 Access 各有一個 Review，8 個節點、9 條有向邊含反向 revise。由工作檔讀回原稿逐字相同。',[s+'1440x900-initial.png',p+'start.txt',m+'1440x900/transfer.json',d+'parsed.json'])
    add({'Q29':'節點下拉與 Note 標頭可讀 DOT ID。','Q34':'圖上按鈕有 Design 或 Access，選取標頭列名稱與 DOT ID。','Q33':'Nodes 清單把群組、名稱和 ID 並列，進入單節點後標頭沿用群組與 ID。','Q36':'節點選擇器及筆記標頭顯示 DOT ID。'}[a]+'同名 Review 各自選到 review_design 和 review_access，寫入後兩節點各自有標記。',[p+'design.png',p+'access.png',p+'steps.json'])
    add('Direct／雙向檢視下，Draft、帶 revise 的 Print queue 為兩個來源，Print queue 是唯一去向。循 Outgoing 到 print_queue，再循 revise 回 review_design，完整走兩輪；兩次回來都能繼續編輯。',[p+x for x in ['start.png','queue-0.png','back-0.png','queue-1.png','back-1.png','steps.json']])
    add('先將 Design 筆記多打一個問號，'+('以 Edit 和 Save changes 覆寫同一則' if a=='Q33' else '編輯原筆記移除問號')+'，再替 Access 寫另一則。關頁後重開工作檔，兩個 ID 的中英文、標點與換行逐字相符。',[p+'design.json',p+'access.json',p+'reload-file.json',p+'access-again.json',p+'transfer.json',d+'parsed.json'])
    add('在 Ace 內把 review_design 的 label 改為 Copy review，另添中英文來源註解。圖中 review_access 仍名 Review，兩節點的 ID 與筆記均如原先。',[p+'relabel.png',p+'access-again.png',p+'transfer.json',d+'parsed.json'])
    add('Ace Ctrl+Z 復原語法錯誤，Ctrl+Shift+Z 重現。Ctrl+F 找到 Copy review，Ctrl+H 換成 Copy ready 後重繪，Ctrl+, 關閉再開啟行號。Raw 可切回預覽。原版十種引擎均實測；無座標稿的 nop、nop2 各繪 1 線，patchwork 0 線，與原版一致。以實際下載的 xdot 帶座標重試 nop、nop2，兩者都繪 8 點 9 邊。',[d+x for x in ['events.json','undo.png','redo.png','find.png','replace-result.png','raw.png','preview.png','output.xdot']]+[c+'settings-1440.json',c+'positioned-1440.json','compat/baseline/engines.json'])
    reopen={'Q29':'關頁後在相同尺寸重開已存的完整工作網址，恢復選取、雙語筆記與 2.25 倍視圖。直接開首頁回示例，開 JSON 會回全圖。','Q34':'重開同一瀏覽器首頁及匯入 JSON，均回到 1.7487 的閱讀視圖。','Q33':'重開同一瀏覽器首頁及匯入 JSON，均回到 1.8225 的閱讀視圖。','Q36':'重開已存網址或工作檔時回到 1.1011 的閱讀視圖。直接開首頁回示例。'}[a]
    add(reopen+'同尺寸保留 Copy review、選取和兩則筆記。輸入不完整邊後顯示語法錯誤，復原、重做再貼回有效 DOT，兩個 ID 均讀回精確原文。',[p+'zoom.png',p+'reopen.png',p+'reload-file.png',u+'address-1440.png',u+'link-1440.png',d+'broken.png',d+'repair.png',d+'after-design.json',d+'after-access.json',d+'events.json'])
    arrival={'Q29':'工作檔記錄 zoom 2.25，同尺寸和 390×844 匯入後立即再匯出卻為 1.00。手機整幅縮到所選文字約 7 px 高，放大的閱讀位置消失。另走分享連結能復原局部視圖。','Q34':'位置數值保留，但 390×844 圖中 Copy review 的文字橫跨 x = −136.3 至 −2.2 px，整個標籤都在左側畫布外。按 Center selected node 才能看見。','Q33':'390×844 將 1.8225 倍視圖等比帶入，Copy review、Print queue 和 revise 皆在畫面內，選取及雙語筆記可直接續讀。','Q36':'390×844 保留 zoom 1.1011 和正規化中心 (0.5, 0.5)，所選節點、相鄰流程、完整筆記及關係標頭皆可見。圖上字高約 8 px，細讀可用置中鍵。'}[a]
    add('獨立解析實際工作檔與全新手機接手檔，完整 DOT、來源註解、兩則筆記及 review_design 選取正確。'+arrival,[p+'transfer.json',p+'received.png',c+'file-390.json',c+'file-390-echo-transfer.json',c+'file-1440-echo-transfer.json',u+'link-390.png',d+'parsed.json']+([c+'file-390-centered.png'] if a=='Q34' else []),a in ('Q33','Q36'))
    add('手機轉到 review_access，將原文加上第三行「已交接」，再選回 review_design 並匯出。獨立解析第二份工作檔，Access 只多指定一行，Design 原文、八個節點、九條邊、註解及整份 DOT 均精確一致。',[p+x for x in ['phone-access.png','phone-revised.png','phone-design.png','phone-transfer.json']]+[d+'parsed.json'])
    add('從原下載入口存 SVG，另頁開啟。XML 依節點 title、text 與 edge title 配對，全數 8 個 ID、兩個 Review 的新舊標籤、9 條有向邊及 revise 相符。第一次擷取無障礙樹等待 HTML body 逾時，已另存開圖證據，改用文件根重測成功。',[p+'steps.json',p+'output.svg',u+'svg-opened.png',d+'output.svg',d+'svg-opened.png',d+'parsed.json'])
    detail={'Q29':'範例可開回原編輯器。單用 presentation 隱藏 DOT，仍有筆記面板。','Q34':'範例保留下載與編輯切換，按 Editor 可回 Ace。','Q33':'原版範例只顯示 Download。hide-options 一併隱藏了 editable 指定的編輯切換。','Q36':'範例保留 Download 及節點列，hide-options 一併隱藏了 editable 指定的 DOT 編輯切換。'}[a]
    add('PNG 真下載後另頁可讀 Copy review、Review 和回圈。原版壓縮網址可開，Copy link 可回讀，手機能從一般模式進入 Ace，show-* 引擎及格式選項可見。原版範例為 presentation=editable,hide-options,show-download。'+detail,[d+'output.png',d+'png-opened.png',c+'sharing-1440.json',c+'sharing-1440.dot',c+'legacy-1440.json',c+'legacy-1440-editable.png',m+'320x480/editor.png',d+'parsed.json']+([c+'legacy-1440-editor.png'] if a in ('Q29','Q34') else []),a in ('Q29','Q34'))
    small={'Q29':'320×480 存後只見來源列末端 Print queue 和 revise 片段，方向、Draft 和去向列離開可見區，圖又縮成極小字。雖能看到 ID、Saved 和 Share，追下一步需回捲面板或另行放大。','Q34':'320×480 自然停留處雖裁去部分圖面，節點 ID、三個方向項目、完整雙語筆記、Saved 與下個操作仍同時可讀。','Q33':'320×568、320×480 存後只見空白新筆記欄，已存內容和 Edit 需另捲。走完回圈的 320×480 畫面還把方向清單截成 Print 和 print_queue 零碎文字，不能直接讀回筆記再改。','Q36':'320×480 關係卡片在底部截斷，圖中仍清楚顯示 Draft、選取 Review、Print queue 及回修方向；完整 ID、雙語筆記、Undo、Share 均可直接操作。'}[a]
    add('五尺寸各以原稿追 Print queue 和 revise 返回，寫入指定筆記，交接至同尺寸全新環境，檔案與筆記五次皆完整。'+small,[m+x+'/events.json' for x in ['1440x900','390x844','320x568','390x640','320x480']]+[s+'320x480-edited.png',s+'320x568-edited.png',m+'320x480/saved.png',m+'320x480/received.png',d+'parsed.json'],a in ('Q34','Q36'))
    result['products'][a]=dict(checks=records)
    print(a,len(records),[x['number'] for x in records if x['status']!='passed'])
    print('missing', [k for x in records for k in x['evidence'] if not Path(k).exists()])
Path('functions.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')

