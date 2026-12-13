from pathlib import Path
import json, datetime
def read(f): return json.loads(Path(f).read_text())
checks=read('../../checks.json')['checks']
aliases=['Q16','Q19','Q13','Q15']
products={}
views=['1440x900','390x844','320x568','390x640','320x480']
detail={'Q16':'手機並列實物縮圖與兩個日期，按粉色 2027-03-21。','Q19':'手機並列花朵、星芒與兩個日期，按粉色 2027-03-21。','Q13':'點選目前貼紙的下拉鈕，清單同時列出兩個日期及色塊圖樣，選 #2。','Q15':'開啟 Stickers，依粉色縮圖及 2027-03-21 選 #2。'}
for a in aliases:
 def get(f):return read(Path(a,f+'.json'))
 data=get('json-audit')
 svg=get('svg-audit')
 pdf=get('pdf-audit')
 assert all(r['fullMatch'] for r in data.values())
 assert all(r['fullMatch'] for r in svg.values())
 assert all(r['oneA4'] and r['allWithinHalfMm'] for r in pdf.values())
 assert get('deep-results')['transferComparison']['equal']
 assert all(get('verify-'+v+'-results')['exact'] for v in views)
 assert get('spare-isolated')['spare']['textAfterButton'].startswith('Welcome')
 out=[]
 def entry(text,names,ok=True):
  n=len(out)+1
  paths=[a+'/'+f for f in names]
  for f in paths:assert Path(f).is_file(),f
  out.append(dict(number=n,check=checks[n-1],status='passed' if ok else 'failed',actual=text,evidence=paths))
 entry('首次開啟後直接下載的專案與原始 sample.json 完全相同。Front 9 張、Spare 5 張，含頁名、頁 ID、貼紙順序與 14 張的全部欄位。',['original.json','json-audit.json','initial.png'])
 picker='320x480-picker.png' if a in ['Q13','Q15'] else '320x480-initial.png'
 entry(detail[a]+'匯出只有 studio-21 的文字及 X、Y 與原稿不同。studio-20 仍為藍色花朵、2027-03-20、(12,12) mm。',[picker,'320x480-selected.png','team.json','json-audit.json'])
 b=get('320x480-edited')['paper']
 top=b['y']+16*b['height']/297
 bottom=b['y']+66*b['height']/297
 eq='Front 五個尺寸均寫入 (111,16) mm、Studio pass · team B。'
 eq+=f'320×480 的粉色貼紙約落在畫面 y = {top:.1f} 至 {bottom:.1f} px。'
 eq+='可見選取摘要、日期和座標，但紙面只剩底邊，首輪及複測都要捲回去看位置。' if a=='Q13' else '五個尺寸提交後都同時看得到紙面選框、座標及文字和日期入口。'
 entry(eq,['edited.png','320x480-edited.json','verify-320x480-commit.png','verify-320x480-results.json','team.json'],a!='Q13')
 entry('直接移動成功，觸控把 Guest 由 (108,106) 拖至 (112,108) mm。直接縮放失敗，觸控與滑鼠拖右下外角皆無尺寸變化，拖角內側變成移動到 (102,103)，仍為 90×40。精準欄位可設 (110,108)、寬 87.5 mm，高 39.5 mm 可復原為 40。重開、JSON 移轉及 SVG 均保留 87.5。保留原 README 所述 Width／Height 調整方式。',['drag.json','corner.json','edge.json','edge.png','supplement.json','height.json','height-undo.json','exact.json','reopened-guest.png','transfer.json','svg-audit.json'],False)
 entry('Info 原點 (12,106)，旋轉軸為局部 (20,20)、紙面 (32,126) mm。按順時針 90° 後文字轉到左側直排、星芒在右，SVG transform 為 translate(12 106) rotate(90 20 20)。另 13 張維持不動，Undo 後全專案回到旋轉前。',['rotation-before.png','rotation.png','rotation.svg','rotation-svg.png','rotation-undo.png','rotation.json','rotation-undo.json','svg-audit.json','json-audit.json'])
 entry('studio-21 的 X 改為 96，與 #1 Studio pass 水平重疊 6 mm，兩張圈紅並指名 #1。另試 X=116，右邊界為 206 mm，超過安全線 1 mm，只標出 #2 且指出 5 mm 安全區。各按一次 Undo 都回到 111，其他貼紙和 Spare 相同。',['overlap.png','overlap.json','overlap-undo.json','margin.png','margin.json','margin-undo.json','json-audit.json'])
 entry('把 Guest 改為 Temporary guest 隨即 Undo，逐欄相同。另選 Spare 的 Ticket 存檔，關掉分頁後於同一瀏覽器情境重新開啟，停在 Spare／Ticket。返回 Front，team B 和 Guest 87.5 mm 均保留。',['temporary.json','temporary-undo.json','saved-spare.png','reopened-spare.png','reopened.json','reopened-guest.png','json-audit.json'])
 entry('在全新 390×640 情境匯入 project.json，先重新下載 transfer.json。兩頁 14 張全部資料與原匯出相同，再把 Guest 改成 Guest B、存檔關頁重開，只有該文字變更。',['project.json','imported.png','transfer.json','deep-results.json','continued.png','continued.json','json-audit.json'])
 entry('下載 Front SVG 後在新頁獨立載入。根元素為 210mm × 297mm，viewBox 0 0 210 297。9 組位置、大小、旋轉中心、顏色、圖樣、文字及日期吻合，Guest 位於 (110,108)，寬正好 87.5 mm。',['front.svg','front-svg.png','svg-audit.json','print-results.json'])
 entry('下載並獨立開啟 Spare，5 組與原始資料相同。Front、Spare 各輸出單頁 A4，CSS 原尺寸，PDF 紙幅約 209.889×297.011 mm。127 dpi 圖上量得全部色塊的尺寸與位置誤差至多 0.1 mm。另開新頁只按 Spare 列印也產生相同五張。',['spare.svg','spare-svg.png','svg-audit.json','front.pdf','spare.pdf','front-pdf.png','spare-pdf.png','spare-isolated.json','spare-only.pdf','pdf-audit.json'])
 entry('桌面鍵盤、四個手機尺寸觸控都能讀到兩張原名 Studio pass 與完整的 2027-03-20、2027-03-21。'+detail[a]+'五次皆完成精準編輯，X 試填 112 後 Undo 回 111，實際下載的完整 JSON 與預期吻合。',['initial.png',picker,'json-audit.json']+['verify-'+v+suffix for v in views for suffix in ['-results.json','.json']])
 entry('既有欄位、手動放置、Undo、JSON、SVG、Print 均可操作。在 Spare 存檔後匯入只有一張 Alternate 的新專案，再按 Undo，恢復原稿兩頁。另試空 stickers 陣列，介面拒絕並保留原稿，重開仍有 9＋5。',['retry-new.png','new.json','restored.png','restored.json','empty-response.png','after-empty.json','base-reopened.png','base-reopened.json','json-audit.json'])
 assert len(out)==12
 products[a]={'checks':out,'passed':sum(c['status']=='passed' for c in out),'failed':sum(c['status']=='failed' for c in out),'blocked':0}
 print(a,products[a]['passed'],[r['number'] for r in out if r['status']=='failed'])
result={'reviewer':'blind-label-2','group':2,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'products':products,'tokens':None,'cost':None}
Path('functions.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')

