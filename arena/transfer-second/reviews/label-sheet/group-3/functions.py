from pathlib import Path
from datetime import datetime, timezone
from contact import products, sizes
import json
def load(file):return json.loads(Path(file).read_text())
checks=load('../../checks.json')['checks']
visual=load('visual-first.json')
judgment=load('first-judgments.json')
assert judgment['groups'][0]['visualOrder']==visual['visualOrder']
out={'reviewer':judgment['reviewer'],'group':3,'judgedAt':datetime.now(timezone.utc).isoformat(),'token':None,'tokens':None,'cost':None,'products':{}}
for a in products:
    v='visual/'+a+'/'
    t='touch/'+a+'/'
    c='cases/'+a+'/'
    r='recovery/'+a+'/'
    d='session/'+a+'/'
    z='corners/'+a+'/'
    q='five/'+a+'/'
    p=load(d+'independent.json')
    assert all(p['json'].values()) and all(v['allMatch'] for v in p['svg'].values())
    assert all('button "Spare" [pressed]' in Path(r+name+'.txt').read_text() for name in ('saved-spare','undo-import','back-to-saved'))
    phone={'Q21':'點選目前票名旁的箭頭展開清單','Q25':'在右側票列直接點日期','Q02':'在紙張下方的橫列直接點日期','Q01':'點 Stickers 展開縮圖清單'}[a]
    pos={'Q21':'320×480 提交後只剩紙張下半部，粉紅票與頂部工具列已離開視窗，票名也省略尾端。其餘四尺寸保有選框。','Q25':'五尺寸均能同看右上選框、座標與下一個編輯欄位。320×480 的清單將完整票名折行。','Q02':'320×480 提交後上方只見紙張空白底部，選取卡與座標仍在，須往上捲才看得到粉紅票的位置。其餘四尺寸保有選框。','Q01':'五尺寸均能同看右上粉紅票、選框、座標與後續欄位。320×480 的紙張縮小，點 Stickers 可看票券明細。'}[a]
    rot={'Q21':'紙上文字轉向，右欄角度 90°。','Q25':'紙上圖文轉向，右側獨立圖樣仍正向。','Q02':'紙上圖文轉向，右側獨立圖樣仍正向。','Q01':'紙上與右側預覽都同步轉向。'}[a]
    rows=[]
    def record(actual,evidence,ok=True):
        for path in evidence:
            assert Path(path).is_file(),path
        i=len(rows)
        rows.append({'number':i+1,'check':checks[i],'status':'passed' if ok else 'failed','actual':actual,'evidence':evidence})
    record('新瀏覽器首次匯出的 JSON 與原始 sample.json 逐欄相等，Front 9 張、Spare 5 張，兩頁順序、所有 ID、文字、日期、顏色、圖案、位置、尺寸與角度都相同。',[d+'initial.json',d+'independent.json',v+'1440x900-initial.png'])
    record(phone+'。藍花票 2027-03-20 與粉紅星芒票 2027-03-21 可辨。以 3 月 21 日選中第二張，匯出比較只有 studio-21 的 x、y 和 text 改變。',[v+'1440x900-pick.png',d+'phone-selection.png',d+'edited.json',d+'independent.json'])
    record('五尺寸都成功提交 studio-21 為 111、16 mm 及 Studio pass · team B。'+pos,[v+s+'-edited.png' for s in sizes]+[d+'edited.json'],a not in ('Q21','Q02'))
    record('390×844 觸控拖 Guest，(108,106) 變 (113,110)。Undo 後拖右下角內側變 (99,100)，右邊內側變 (98,106)，兩次均維持 90×40 mm。另在桌機與手機拖右下角外框，尺寸均未變。'+('四角方塊位於不接收指標事件的圖層。' if a=='Q02' else '')+'毫米欄位設成 (109,107) 與 87.5×39 mm 後，保存重開及匯出均精確。缺少直接縮放。',[t+'actions.json',t+'selected.png',t+'drag.png',t+'corner.png',t+'edge.png',z+'1440x900.json',z+'390x844.json',t+'reopen.png',t+'full.json',d+'Front.svg','source-observations.md'],False)
    record('Info 順時針轉 90°，SVG 先平移 (12,106) 並以局部 (20,20) 為旋轉中心，紙上中心 (32,126) mm 固定。'+rot+'其餘 13 張逐欄不變，Undo 全檔回原值。',[c+'rotated.png',c+'rotated.svg',c+'rotated-viewer.png',c+'rotated.json',c+'unrotated.json',d+'independent.json'])
    record('將第二張 X 改成 99 mm，與第一張重疊 3 mm，兩張亮警示並指出 #1 Studio pass'+(' 及 2027-03-20' if a=='Q02' else '')+'。Undo 後改 Y 為 4 mm，提示超出 5 mm 安全線，僅一張受影響。改回 12 mm 即復原，其他 13 張不變。',[c+'overlap.png',c+'overlap.json',c+'overlap-undone.json',c+'margin.png',c+'margin.json',c+'repaired.png',c+'repaired.json',d+'independent.json'])
    record('短改標題為 Draft A 再 Undo 回 Studio pass · team B。儲存重開仍在 Front，選中 Guest 87.5 mm。另改日期到 2027-04-21 再復原，切到 Spare 儲存，關頁重開仍選 Spare，14 張均與原始資料一致。',[d+'draft.png',d+'undo.png',d+'reopened.png',d+'project.json',r+'new-date.json',r+'undone-date.json',r+'saved-spare.png',r+'saved-spare.json'])
    record('另開 Chrome 進程的空白 320×480 手機環境，匯入原始下載的 project.json。再匯出與來源兩頁、14 張全欄相等，之後只改 Guest X 為 109 mm，續編後其餘值均相同。',[d+'project.json',d+'clean-phone.png',d+'imported.png',d+'roundtrip.json',d+'continued.png',d+'continued.json',d+'independent.json'])
    record('獨立頁面打開 Front.svg，XML 尺寸 210×297 mm。9 組的平移、旋轉中心、寬高、文字、日期、底色和圖案形狀逐組相符，Guest 寬度為 87.5 mm。',[d+'Front.svg',d+'Front-viewer.png',d+'independent.json',d+'project.json'])
    record('獨立頁面打開 Spare.svg，5 張與原始內容全符。兩頁分別按 Print 並用瀏覽器 100% 列印樣式保存 PDF，各 1 頁，209.889×297.011 mm。144 dpi 彩色邊界量測與原排版最大差 0.22 mm，無選框與導線。',[d+'Spare.svg',d+'Spare-viewer.png',d+'independent.json',d+'Front.pdf',d+'Spare.pdf',d+'prints.png',d+'print-measurements.json'])
    files=[]
    for s in sizes:
        f='five-recheck/Q02/'+s if (a,s)==('Q02','1440x900') else q+s
        e=load(f+'-result.json')
        assert (e['edited']['X'],e['change']['X'],e['restore']['X'],e['exactJSON'])==('111','112','111',True)
        files.extend([f+'-result.json',f+'.json',f+'.svg'])
    record('桌機用鍵盤、四個手機尺寸用觸控選票，'+phone+'，兩個 Studio pass 與日期均可完整閱讀。五尺寸均完成指定編輯、把 X 改為 112 後 Undo 至 111，再匯出 JSON 與 SVG。'+('桌機改用鍵盤焦點所屬的選單入口後重測通過。' if a=='Q02' else ''),[v+'1440x900-pick.png',d+'phone-selection.png',d+'phone-correction.png',d+'five-svgs.png',d+'independent.json']+files)
    record('手動排版、欄位、Undo、JSON、SVG 與 Print 皆操作成功。從已存的 Spare 匯入單頁新專案 New print run，先用 Undo 回原兩頁，再次匯入後關頁重開亦回到原來的 Spare。重新匯入先前的 JSON 同樣保留 14 張。',[r+'new-project.json',r+'new-import.png',r+'new-roundtrip.json',r+'undo-import.json',r+'back-to-saved.png',r+'back-to-saved.json',r+'reimport.json',r+'results.json',d+'independent.json'])
    assert len(rows)==len(checks)==12
    out['products'][a]={'checks':rows}
    print(a,sum(r['status']=='passed' for r in rows),[r['number'] for r in rows if r['status']=='failed'])
Path('functions.json').write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n')

