from pathlib import Path
import json,datetime
def get(p):return json.loads(Path(p).read_text())
spec=get('../../checks.json')['checks']
judgment=get('first-judgments.json')
vps=get('../../review.json')['viewports']
products={}
presentation={
 'Q07':'5 種尺寸均可看整張粉星、選框、21 日、111/16 和續編欄。320 寬時新名末尾超出卡片及輸入欄，可由日期與圖樣辨識目標。',
 'Q05':'5 種尺寸均能同時看見整張粉星、選框、兩日期、新名、111/16 與編輯欄。320×480 的粉星顯示高度 25.7/25.7 px。',
 'Q30':'上方紙張在 320×480 自然停點只見粉星下半段 21.8/37.7 px，貼紙頂邊及紙上日期位在視窗上方，要回捲才能完整核對位置。下方日期及座標仍可編輯。',
 'Q04':'320×568 僅見粉星下部 25.6/51.2 px，320×480 完全看不到粉星，剩 0/51.2 px，需回捲才能核對放置結果。21 日與座標欄仍在畫面。'
}
for a in ['Q07','Q05','Q30','Q04']:
 D='tests2/'+a+'/'
 R='revisit/'+a+'/'
 ids=[a+'-'+str(w)+'x'+str(h) for w,h in vps]
 vr=[('visual-fix/' if a=='Q04' and vps[i][0]==390 else 'visual/')+key+'/' for i,key in enumerate(ids)]
 cr=[('continue-fix/' if key=='Q07-1440x900' else 'continue/')+key+'/' for key in ids]
 dates=[v+('stickers.png' if a=='Q04' and i else 'start.png') for i,v in enumerate(vr)]
 mr='focus/'+a+'-390x844/'
 narrow='focus/'+a+'-320x480/'
 source='verified-'+a+'.json'
 verified=get(source)
 checks=[]
 def add(n,status,actual,proof):
  evidence=list(dict.fromkeys(proof+[source]))
  checks.append(dict(number=n,check=spec[n-1],status=status,actual=actual,evidence=evidence))
 def main(*files):return [D+f for f in files]
 add(1,'passed','初開即下載的完整專案與 original/sample.json 逐欄相同。p-front 9 張，p-spare 5 張，頁次、貼紙 ID、文字、日期、色碼、圖樣、大小、位置及角度均保留。',main('initial.json','initial.png','route.json'))
 identify='手機從 Stickers 面板' if a=='Q04' else '手機從橫向標籤列'
 add(2,'passed',identify+'比對藍花 2027-03-20 與粉星 2027-03-21。選粉星並編輯後，兩頁差異只有 studio-21 的 x、y、text，studio-20 與其餘 12 張未動。',dates+[vr[-1]+'selected.png']+main('initial.json','team.json'))
 add(3,'failed' if a in ('Q30','Q04') else 'passed','五次下載都得到 Front studio-21 = (111,16) mm、Studio pass · team B。'+presentation[a],[v+'edited.png' for v in vr]+['focus/'+key+'/commit.json' for key in ids]+main('team.json'))
 add(4,'failed','Guest 拖動本體至 (105,109)，向左拖右緣 2.5 mm 只把 X 改成 102.5，寬仍為 90。390×844 觸控拖右緣也只讓 X 104→99。要求的直接改尺寸未達成。欄位調整至 (110,108)、87.5×39.5 mm 可行，桌面重開、JSON、SVG、手機重開均為 87.5。',main('guest-before.png','guest-drag.json','guest-edge.png','guest-edge.json','edge-undo.json','guest-fields.json','guest-reopen.json','guest/reopen.png','front.svg','phone-reopened.json','route.json')+[mr+k for k in ['route.json','touch-move.json','touch-right-edge.json','touch-undo.json']])
 add(5,'passed','Info 由 0° 順時針轉 90°。SVG 先平移到 (12,106)，以局部 (20,20) 旋轉，紙上中心固定 (32,126) mm。星移到右側、字轉為直向，其他 13 張逐欄相同。Undo 完整還原。',main('info-before.png','guest-reopen.json','info-90.json','info-90.png','info.svg','info-standalone.png','info-undo.json','info-undo.png'))
 mobile='320×480 先顯示紅框與驚嘆號，向上滑後見完整原因。' if a=='Q30' else '320×480 也能直接讀到具體原因。'
 add(6,'passed','studio-21 X=100 與 #1 Studio pass 水平重疊 2 mm，畫面標出兩張。X=117 時右緣 207 mm，越過 205 mm 安全線，標出一張並顯示 5 mm 警告。每次 Undo 回 111，其他貼紙無變。'+mobile,main('overlap.png','overlap.json','overlap-undo.json','outside.png','outside.json','outside-undo.json')+[narrow+k for k in ['overlap.png','outside.png','correction.png']]+(['warning/Q30/overlap/swipe.png','warning/Q30/outside/swipe.png'] if a=='Q30' else []))
 add(7,'passed','Spare 的 Welcome 日期改為 2028-08-12，Undo 回 2027-03-20，Save 後關閉並重開同址。停在 Spare 的 Welcome，五張與原始資料相同，Front 新名、座標與 Guest 寬保留。',main('spare-date.json','spare-undo.json','spare-tab/saved.png','spare-tab/reopen.png','spare-reopen.aria','spare-reopen.json','route.json'))
 add(8,'passed','全新 390×844 瀏覽器環境透過選檔匯入實際下載的 front.json。續編前再匯出，全部欄位、兩頁、14 張及順序相同。再改 Guest 寬 86.5，Undo、儲存重開後為 87.5。',main('front.json','phone-route.json','imported.json','imported.png','phone-guest.png','phone-edit.json','phone-undo.json','phone/reopen.png','phone-reopened.json'))
 add(9,'passed','獨立分頁打開 Front 原始 SVG，XML 解析得到 210×297 mm、viewBox 0 0 210 297。9 張的平移、旋轉中心、角度、大小、字、日期、底色、圖樣路徑與位置相符，Guest 寬 87.5、中心橫座標 43.75，無編輯框。',main('front.svg','front-standalone.json','front-standalone.png','front.json'))
 add(10,'passed','Spare 獨立開啟後五張均與原始輸入相符。Front、Spare 各 1 張 A4，100% 列印，594.96×841.92 pt，畫面與向量尺寸核對一致。首次同分頁第二次按 Print 未觀測到 beforeprint，原 PDF 正常。另開分頁單印 Spare 已觀測到事件，逐頁查看兩次結果。',main('spare.svg','spare-standalone.json','spare-standalone.png','front.pdf','front.pdfinfo','front-pdf-1.png','spare.pdf','spare.pdfinfo','spare-pdf-1.png','route.json')+[R+'edited/'+k for k in ['route.json','spare.pdf','spare.pdfinfo','spare-pdf-1.png']])
 add(11,'passed','桌面 Tab/Enter，另四種手機尺寸以觸控選取及輸入。五種尺寸選取前均能完整對照兩張 Studio pass 與 2027-03-20、2027-03-21。每次都編新名及座標，再試 X=110、Undo 至 111，實際匯出兩頁 JSON 與 Front SVG，內容相符。'+('手機先點 Stickers。' if a=='Q04' else ''),dates+[p+k for p in cr for k in ['route.json','trial.png','undo.png','both.json','front.svg']])
 add(12,'passed','手動拖曳、欄位、Undo、JSON 進出、SVG 及列印均有操作證據。分別在未改版和已改版的 Spare 儲存，匯入合法單頁 New layout，Undo 後重開。兩輪都回到 Spare 且雙頁 14 張與各自保存內容相同。',[R+st+'/'+k for st in ['original','edited'] for k in ['route.json','before.json','new.png','new.json','restored.json','returned.json','returned.aria']]+main('route.json'))
 products[a]={'checks':checks,'passed':sum(c['status']=='passed' for c in checks),'failed':sum(c['status']=='failed' for c in checks),'blocked':0}
 print(a,products[a]['passed'],[c['number'] for c in checks if c['status']=='failed'])
data=dict(group=1,reviewer=judgment['reviewer'],checkedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),products=products,actualTokens=None,costUSD=None)
Path('functions.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')

