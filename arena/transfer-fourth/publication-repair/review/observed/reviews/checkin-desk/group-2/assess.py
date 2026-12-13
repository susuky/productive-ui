from pathlib import Path as P
import json,re,runpy,datetime
parser=runpy.run_path('parse-downloads.py')
load,seed,delta,expected=[parser[k] for k in ('load','seed','delta','expect')]
checks=load('../../checks.json')['checks']
order=['V29','V35','V26','V33']
sizes=['390x844','320x568','390x640','320x480']
sessions={'V29':'「換成這份活動」','V35':'「確認取代」','V26':'「取代目前活動」','V33':'「確認匯入」'}
received={'V29':'四種尺寸頂端都有鉛筆 C111，點一次讀到兩行。320×480 首屏有票號與姓名，第二行單位在下方。','V35':'390×844、320×568、390×640 的選取列可直接點開。320×480 首屏僅露選取列上緣，滑一次找到 C111。','V26':'四種尺寸第一屏都看得到 C111 與姓名。320×480 的兩行備註在下緣外，點擊該列可完整讀取。','V33':'390×844、320×568、390×640 可直接點選。320×480 首屏只露選取列上緣，先滑一次。'}
adapt={'V29':'初次重新匯入停在「切換活動」，測試腳本漏按「換成這份活動」。補按這個按鈕後完整重跑。','V26':'初次重新匯入時，檔案選單與確認視窗同時存在，測試腳本未選到「取代目前活動」。改用最上層對話框按鈕後完整重跑。','V33':'初次復原叫出「復原上次修改？」視窗，測試腳本尚未按「確認復原」即尋找活動檔。從首次儲存的 JSON 重開，按確認後完成，固定順序再完整重跑。'}
def write(f,v):P(f).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def analyze():
 parser['main']()
 db=load('parsed-downloads.json')['files']
 products={}
 for a in order:
  fixed=P('corrected' if a in ('V29','V26') else 'fixed')/a
  w=fixed/'work';up=fixed/'upgrade';v=P('visual')/a/'1440x900';d=P('repair')/a/'1440x900' if a=='V33' else v
  trans=P('transfer')/a;legacy=trans/'09-original'
  phone=[trans/s for s in sizes];saved=[P('saved')/a/s for s in sizes]
  def native(folder,stage):return next((folder/'downloads'/stage).iterdir())
  def add(actual,Ev,ok=True):
   n=len(results)+1;files=[str(path) for path in Ev];unread=[f for f in files if not P(f).is_file()]
   bad=[f for f in files if '/downloads/' in f and not db.get(f,{}).get('matches')]
   state='blocked' if unread else 'failed' if bad or not ok else 'passed'
   if state!='passed':print(a,'check',n,'review',state,unread,bad)
   results.append(dict(number=n,check=checks[n-1],status=state,actual=actual,evidence=files+['parsed-downloads.json']))
  results=[]
  rec=load(up/'01-upgrade.json')
  add('既有 checkin-desk/v1 進入即開啟海岸開放日。14 人順序與原檔相同，下午／全部／空白查詢，選定 p011，原備註含完整換行，含 p012 的復原資料也相同。',[up/'01-upgrade.png',up/'01-upgrade.json',native(up,'01-upgrade')],delta(rec['stored'],seed))
  add('全新環境匯入 evening.json 後直接下載，整份物件與原檔一致。上午 7 人完整，undo.id=p012，前值為未報到、空備註。',[w/'02-received-first.png',native(w,'02-unchanged')])
  details=[w/'03-undo.png',native(w,'03-undo'),w/'03-reimport-first.png',w/'03-restored.json']
  if a in ('V29','V26'):details+=[P('fixed')/a/'work'/'failed-26.png',P('fixed')/a/'work'/'steps.json']
  add('復原後僅 p012 回到未報到、空備註，下午／全部／空白查詢與 p011 選取均保留，undo=null。重新匯入按'+sessions[a]+'後回到原始資料。'+(adapt[a] if a in ('V29','V26') else ''),details,delta(load(w/'03-restored.json')['stored'],seed))
  filters=[('04-pending','下午','waiting','',[109,110,111,113,114]),('04-jordan','下午','waiting','Jordan',[109]),('04-harbor','下午','waiting','hARboR',[109]),('04-jordan-all','all','all','Jordan',[102,109])]
  good=True; paths=[]
  for step,se,st,q,codes in filters:
   rec=load(w/(step+'.json'));paths.extend([w/(step+'.json'),w/(step+'.png')])
   good=good and [re.search(r'C\d+',row)[0] for row in rec['rows']]==['C'+str(n) for n in codes] and rec['stored']['filters']==dict(session=se,status=st,query=q) and delta(rec['stored']['attendees'],seed['attendees'])
  add('下午未報到名單及 CSV 依序為 p009、p010、p011、p013、p014。Jordan 和 hARboR 各只見 C109。全部場次／全部狀態的 Jordan 得 C102、C109。四次篩選後 14 人資料均未改動。',paths+[native(w,'04-pending'),native(w,'04-all')],good)
  rec=load(w/'05-same-name.json')
  labels=[('李佳怡','台灣開放資料社群','C103','上午'),('李佳怡','海岸公民研究社','C111','下午')]
  ok=len(rec['rows'])==2 and all(all(x in row for x in context) for context,row in zip(labels,rec['rows']))
  add('兩位李佳怡均顯示票號、場次與單位。上午 C103／台灣開放資料社群是 p003，下午 C111／海岸公民研究社是 p011。開啟 C111 後 selectedId=p011，p003 完整不變。',[w/'05-same-name.png',w/'05-same-name.json',w/'05-selected.png',native(w,'05-selected')],ok)
  details=[v/'active.png',native(v,'06-active'),d/'06-undo.png',native(d,'06-undo'),d/'06-redo.png',native(w,'06-active'),native(w,'06-undo'),w/'steps.json']
  if a=='V33':details.extend([v/'failed-23.png',v/'steps.json',d/'06-undo-confirm.png'])
  edits=[e for e in load(w/'steps.json') if e.get('type')=='first entry' and e['label']=='備註 C111']
  add('首次儲存只將 p011 改成已報到，備註逐字為「已到場，2 人\n請備字幕」，undo.id=p011。復原恢復原本未報到及「請保留靠走道座位\n帶一位手語翻譯」，再存後能接著搜尋 C109。'+(adapt[a] if a=='V33' else ''),details,len(edits)==2 and all(e['received']==parser['N1'] and e['focused'] for e in edits))
  add('已存 p009 報到與「已領證件」，隨後復原只將 p009 退回未報到、空備註。p011 維持更動，下午／全部與查詢 C109 保留，undo=null。',[d/'07-C109-saved.png',d/'07-undo.png',native(d,'07-saved'),native(d,'07-undo'),native(w,'07-saved'),native(w,'07-undo')])
  add('CSV 按原順序只有 p008、p011、p012，七欄依規格，姓名、單位、場次、票號、true 及備註均相符，p011 換行仍在同一格。完整 JSON 保留其餘 11 人。',[d/'08-filtered.png',native(d,'08-filtered'),native(d,'08-all'),native(w,'08-filtered'),native(w,'08-all')])
  add('重載並關閉分頁重開後仍為下午／全部／空白查詢的 p011。交班 JSON 有 14 人，p009 未報到、p011 已更改，undo=null。原版匯入後可開 C111、搜尋 C109、下載完整活動及目前 7 人 CSV。',[d/'09-reloaded.png',d/'09-reopened.png',native(d,'09-handoff'),native(w,'09-handoff'),legacy/'received-first.png',legacy/'09-legacy-open.png',legacy/'09-legacy-search.png',native(legacy,'returned'),native(legacy,'list',)],'C109' in (legacy/'09-legacy-search.txt').read_text())
  evidence=[];ok=True
  for p,s,h in zip(phone,saved,[844,568,640,480]):
   log=load(p/'steps.json')
   first=next(e for e in log if e.get('type')=='view')
   note=next(e for e in log if e.get('type')=='read selected note')
   typed=next(e for e in log if e.get('type')=='first entry')
   ok=ok and first['stem']=='received-first' and note['value']==parser['N1'] and note['box']['top']>=0 and note['box']['bottom']<=h and typed['focused'] and typed['received']==parser['N2'] and delta(load(s/'10-corrected-state.json'),expected['10-corrected'])
   evidence.extend([p/'received-first.png',p/'10-edit.png',p/'10-corrected.png',p/'steps.json',s/'10-corrected-state.json'])
  add(received[a]+' 4/4 在更正前讀到原兩行，實際觸控欄位後一次輸入「已到場，3 人\n已備字幕」並儲存，p011 維持已報到。',evidence,ok)
  evidence=[];ok=True
  for p,s in zip(phone,saved):
   typed=[e for e in load(p/'steps.json') if e.get('type')=='first entry']
   ok=ok and [e['received'] for e in typed[1:]]==['C114','補發票卡'] and all(e['focused'] for e in typed) and delta(load(s/'11-C114-saved-state.json'),expected['11-saved']) and delta(load(s/'11-undone-state.json'),expected['11-phone'])
   evidence.extend([p/'11-C114-found.png',p/'11-C114-edit.png',p/'11-C114-saved.png',p/'11-undone.png',p/'steps.json',native(p,'11-phone'),native(s,'11-saved'),native(s,'11-phone')])
   if a=='V33':evidence.append(p/'11-undone-confirm.png')
  add('4/4 搜到 C114，開啟 p014 後已儲存報到與「補發票卡」，復原後 p014 未報到且備註清空，p011 的 3 人備註完整，上午場 7 人不變。'+{'V29':'更正後四種尺寸都能直接搜尋。','V35':'最小尺寸回滑一次才露出搜尋框。','V26':'最小尺寸需回滑一次才能再搜尋。','V33':'點復原後再按確認復原。'}[a],evidence,ok)
  evidence=[]
  for p in phone:
   for app in ['12-desktop','12-original']:
    r=p/app;evidence.extend([r/'received-first.png',native(r,'returned'),native(r,'list'),r/'12-next-saved.png',native(r,'next')])
  add('四份手機工作各自回到全新桌面與原版，共 8 次。14 人所有欄位與順序相同，p011 備註為 3 人版本，查詢 C114、選取 p014、undo=null 均保留。可見 CSV 僅 p014。下一筆為 p014 報到並存「接班完成」，新 undo.id=p014。',evidence)
  products[a]={'checks':results,'counts':{s:sum(r['status']==s for r in results) for s in ('passed','failed','blocked')},'adapter':adapt.get(a),'tokens':None,'cost':None}
  print(a,products[a]['counts'])
 write('functions.json',dict(reviewer='checkin-desk-independent-2',group=2,task='checkin-desk',observedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),products=products,tokens=None,cost=None))
if __name__=='__main__':analyze()
