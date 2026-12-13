from pathlib import Path
import json,re,copy
from datetime import datetime,timezone
def load(p):return json.loads(Path(p).read_text())
def write(p,d): Path(p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def now():return datetime.now(timezone.utc).isoformat().replace('+00:00','Z')
base=Path(__file__).resolve().parent
C=load(base/'../../checks.json')['checks']
initial=load(base/'../../original/samples/evening-shift.json')
def alter(src,rid,status,note,remember=True):
 obj=copy.deepcopy(src)
 r=next(x for x in obj['rooms'] if x['id']==rid)
 obj['undo']={k:r[k] for k in ['id','status','note']} if remember else None
 obj['selectedId']=rid
 r.update(status=status,note=note)
 return obj
old=alter(initial,'f3-303','待檢','補水',False)
changed=alter(initial,'f3-lounge','待修','補杯子，剩 3 個\n窗邊 🌿')
restored=dict(initial,undo=None)
lounge=alter(restored,'f3-lounge','完成','已補杯子')
both=alter(lounge,'f3-306','完成','門窗正常')
after=dict(lounge,selectedId='f3-306',undo=None)
apart=dict(alter(changed,'f3-306','完成','門窗正常'),selectedId='f3-lounge')
sizes=['390x844','320x568','390x640','320x480']
seen={}
def describe(p,expected):
 obj=load(p)
 diff=[k for k in list(expected)+[k for k in obj if k not in expected] if k not in expected or k not in obj or obj[k]!=expected[k]]
 changed_ids=[r['id'] for i,r in enumerate(obj['rooms']) if r!=initial['rooms'][i]]
 seen[p]=dict(format=obj['format'],roomCount=len(obj['rooms']),roomOrderMatches=[r['id'] for r in obj['rooms']]==[r['id'] for r in initial['rooms']],roomsChangedFromFixture=changed_ids,filters=obj['filters'],selectedId=obj['selectedId'],undo=obj['undo'],fieldsDifferentFromExpected=diff)
 return not diff
def shown(prefix,*labels):
 roles=load(prefix+'.json')['roles']
 return all(s in roles for s in labels)
def filtered(prefix,expected):
 return re.findall(r'button "選取 (2F|3F) (\d{3}|交誼廳)',load(prefix+'.json')['roles'])==expected
def ui(prefix,room,status,note=''):
 return shown(prefix,'heading "'+room+'"','radio "'+status+'" [checked]','textbox "備註"',note,'button "儲存"','button "下一間')
def pair(p):return [p+'.png',p+'.json']
def judge(a):
 d='work-repaired' if a in ['V15','V34'] else 'work'
 w=d+'/'+a+'-1440x900-'
 acc='acceptance/'+a+'-1440x900-'
 orig='acceptance/original-1440x900-'+a+'-'
 r=[]
 def put(results,actual,proof):
  n=len(r)+1
  bad=[i+1 for i,z in enumerate(results) if not z]
  if bad: print(a,'issue',n,bad)
  r.append(dict(number=n,check=C[n-1],status='failed' if bad else 'passed',actual=actual if not bad else '檢查未符，詳見 parse-results.json 和對應畫面。',evidence=proof))
 prev='茶水櫃少一個杯子 請晚班補上'
 new='補杯子，剩 3 個 窗邊 🌿'
 put([describe(acc+'upgrade-export.json',initial),ui(acc+'upgrade','3F 交誼廳','待檢',prev)],
 '在頁面啟動前寫入 room-ledger/v1，首次開啟即選中 3F 交誼廳，狀態待檢，兩行原文完整。匯出與晚班檔逐欄相符，含 14 間順序、3F/all、選房與原復原紀錄。',pair(acc+'upgrade')+[acc+'upgrade-export.json','acceptance.cjs'])
 put([describe(w+'original-export.json',initial),ui(w+'desktop-import','3F 交誼廳','待檢',prev)],
 '新情境透過「匯入」選 evening-shift.json 後立即「匯出」。14 間順序與內容、格式、篩選、選房、復原均與原物件相同。',pair(w+'desktop-import')+[w+'original-export.json'])
 fix=['work/attempts.jsonl','work/'+a+'-1440x900-failure-original-export.png','operations-repair.cjs'] if d=='work-repaired' else []
 put([describe(w+'imported-undo-export.json',old),ui(w+'imported-undo','3F 303','待檢','補水')],
 '按復原後選到 3F 303，從完成／已補 2 瓶水回到待檢／補水，其餘 13 間未變。重新匯入晚班檔繼續。'+('首次精確匹配「復原」未命中含房名的按鈕，改為前綴匹配後可操作。' if fix else ''),pair(w+'imported-undo')+[w+'imported-undo-export.json',d+'/operations.jsonl']+fix)
 e2=dict(initial,filters={'floor':'2F','status':'待修'},selectedId='f2-203')
 e3=dict(initial,filters={'floor':'3F','status':'待檢'},selectedId='f3-301')
 put([describe(acc+'filter-2F-export.json',e2),describe(acc+'filter-3F-export.json',e3),filtered(acc+'filter-2F',[('2F','203'),('2F','交誼廳')]),filtered(acc+'filter-3F',[('3F','301'),('3F','306'),('3F','交誼廳')])],
 '鍵盤依次選 2F／待修、3F／待檢。前者顯示 203 和 2F 交誼廳，後者顯示 301、306 和 3F 交誼廳。兩次匯出的 14 間均未修改。',sum([pair(acc+'filter-'+f)+[acc+'filter-'+f+'-export.json'] for f in ['2F','3F']],[]))
 put([describe(acc+'lounge-2F-export.json',dict(e2,selectedId='f2-lounge')),describe(acc+'lounge-3F-export.json',dict(e3,selectedId='f3-lounge')),ui(acc+'lounge-2F','2F 交誼廳','待修','西窗卡住'),ui(acc+'lounge-3F','3F 交誼廳','待檢',prev)],
 '在各自樓層的篩選結果按交誼廳。編輯區分別顯示 2F 待修／西窗卡住、3F 待檢／茶水櫃少一個杯子\n請晚班補上，匯出分別選中 f2-lounge、f3-lounge。',sum([pair(acc+'lounge-'+f)+[acc+'lounge-'+f+'-export.json'] for f in ['2F','3F']],[]))
 put([describe(w+'saved-export.json',changed),ui(w+'saved','3F 交誼廳','待修',new)],
 '重匯晚班檔，在 3F／全部狀態選中交誼廳，改待修，備註「補杯子，剩 3 個\n窗邊 🌿」，按儲存。匯出只更動 f3-lounge，選房、換行、空格與圖符均保留。',pair(w+'saved')+[w+'saved-export.json',d+'/operations.jsonl'])
 put([describe(w+'undone-export.json',restored),describe(w+'to-phone.json',changed),describe(w+'reopened-undo-export.json',restored),ui(w+'undone','3F 交誼廳','待檢',prev),ui(w+'reopened','3F 交誼廳','待修',new),ui(w+'reopened-undo','3F 交誼廳','待檢',prev)],
 '復原還原原狀態與兩行原文，再儲存相同修改。關閉分頁，在同一瀏覽器情境重開，14 間及 3F/all、選房與復原仍在。匯出後再次按復原，3F 交誼廳回到待檢和原備註。',pair(w+'undone')+pair(w+'reopened')+pair(w+'reopened-undo')+[w+'undone-export.json',w+'to-phone.json',w+'reopened-undo-export.json'])
 put([describe(w+'to-phone.json',changed),load(w+'to-phone.json')['rooms'][:7]==initial['rooms'][:7]],
 '重開後下載的 room-ledger/v1 含原序 14 間與隱藏的七間 2F，3F/all、f3-lounge、待修與兩行新備註正確，undo 記錄該房原待檢與原備註。',[w+'to-phone.json',w+'reopened.png','parse-results.json'])
 leg='legacy-return/'+a+'-'
 put([describe(leg+'received-export.json',changed),describe(leg+'undo-export.json',restored),ui(leg+'1440x900-received','3F 交誼廳','待修',new),ui(leg+'1440x900-undo','3F 交誼廳','待檢',prev),describe(acc+'original-received-export.json',changed),describe(acc+'original-undo-export.json',restored),shown(orig+'original-received','heading "3F 交誼廳"','option "待修" [selected]',new),shown(orig+'original-undo','heading "3F 交誼廳"','option "待檢" [selected]',prev)],
 '原版新情境匯入重開後下載檔，正確顯示 3F／全部、交誼廳、待修及兩行新備註。原版再匯出內容一致。原版按復原後回到待檢及原兩行，另存的 14 間資料均與晚班檔相符。這兩份原版輸出再交回各自全新新版，重新匯出的物件逐欄一致。',[w+'to-phone.json']+pair(orig+'original-received')+pair(orig+'original-undo')+[acc+'original-received-export.json',acc+'original-undo-export.json',leg+'received-export.json',leg+'undo-export.json',leg+'1440x900-received.png',leg+'1440x900-undo.png','legacy-return.cjs'])
 q10=[];q11=[];q12=[];ev10=[w+'to-phone.json'];ev11=[];ev12=[]
 for s in sizes:
  m=d+'/'+a+'-'+s+'-'
  q10.extend([ui(m+'received-first','3F 交誼廳','待修',new),shown(m+'received-first','option "3F" [selected]','option "全部狀態" [selected]','button "復原')])
  ev10+=pair(m+'received-first')
  q11.extend([describe(m+'phone-undo-export.json',restored),describe(m+'to-desktop.json',both),ui(m+'phone-undo','3F 交誼廳','待檢',prev),ui(m+'phone-lounge','3F 交誼廳','完成','已補杯子'),ui(m+'phone-306','3F 306','待檢'),ui(m+'phone-306-saved','3F 306','完成','門窗正常')])
  ev11 += [m+'phone-undo.png',m+'phone-undo-export.json',m+'phone-lounge.png',m+'phone-306.png',m+'phone-306-saved.png',m+'to-desktop.json']
  ret=w+'return-'+s
  q12.extend([describe(ret+'-export.json',both),describe(ret+'-undo-export.json',after),ui(ret,'3F 306','完成','門窗正常'),ui(ret+'-undo','3F 306','待檢')])
  ev12.extend([m+'phone-306-saved.png',m+'to-desktop.json',ret+'.png',ret+'-export.json',ret+'-undo.png',ret+'-undo-export.json'])
 paths={'V12':'底部直接寫明上一間 306 和下一間 301，並有儲存並前往下一間。','V15':'橫列完整露出 306 與當前交誼廳，頂端復原標明房名。','V26':'編輯區內可直接儲存、上一間和下一間。','V34':'復原標明房名，位於備註旁，房卡清單之前就能操作。'}
 put(q10,'四個獨立觸控情境（390×844、320×568、390×640、320×480）各自匯入桌面下載檔，匯入完畢後先截圖。逐張可見 3F 交誼廳、待修、第一行「補杯子，剩 3 個」、第二行「窗邊 🌿」與儲存按鈕。'+paths[a],ev10+[d+'/operations.jsonl'])
 put(q11,'四種手機均點復原，3F 交誼廳回到待檢和原始兩行。改完成／已補杯子並儲存，點上一間到 3F 306，再存完成／門窗正常。四份手機下載檔各保留兩筆修改，2F 交誼廳維持待修／西窗卡住。',ev11+[d+'/operations.jsonl'])
 put(q12,'每支手機檔各自匯入一個新桌面情境，選中 3F 306，3F/all、14 間順序及 2F 均正確。復原只把 306 還原為待檢／空白，交誼廳仍為完成／已補杯子。四手機與桌面均可見目前房名與儲存、換房。',ev12+[d+'/operations.jsonl'])
 describe('steps/'+a+'-after-next.json',apart)
 if fix:describe('work/'+a+'-1440x900-original-export.json',initial)
 return {'checks':r}
v=load(base/'visual-first.json')
products={a:judge(a) for a in ['V15','V26','V12','V34']}
write('parse-results.json',seen)
res=dict(reviewer=v['reviewer'],judgedAt=now(),group=1,task='room-ledger',products=products,actualTokens=None,costUSD=None)
write('functions.json',res)
print('Parsed downloads',len(seen),'differing',[(k,v['fieldsDifferentFromExpected']) for k,v in seen.items() if v['fieldsDifferentFromExpected']])
print([(a,sum(c['status']=='passed' for c in info['checks'])) for a,info in products.items()])

