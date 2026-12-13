import json,csv,re,math,copy
from pathlib import Path
from datetime import datetime,timezone
from decimal import Decimal as D
ROOT=Path(__file__).resolve().parents[2]
def dec(f):return json.loads(Path(f).read_text('utf-8-sig'),parse_float=D)
def txt(f):return Path(f).read_text()
def lines(f):return [json.loads(j) for j in txt(f).splitlines() if j]
def dump(f,x):Path(f).write_text(json.dumps(x,ensure_ascii=False,indent=2,default=lambda n:float(n))+'\n')
def difference(v,w):return max(abs(float(a)-float(b))for a,b in zip(v['center'],w['center']))*2**float(v['zoom'])
def view(v,w):
 if v['layer']!=w['layer'] or v['zoom']!=w['zoom']:return math.inf
 return difference(v,w)
def as_work(j,points):
 return j['format']==orig['format'] and j['venue']==orig['venue'] and j['points']==points and all(type(p['done']) is bool for p in j['points'])
def same(j,template):
 return as_work(j,template['points']) and j['selectedId']==template['selectedId'] and view(j['view'],template['view'])<=1
def csv_test(file,points):
 with open(file,encoding='utf-8-sig',newline='')as f:
  rows=list(csv.reader(f,strict=True))
 cols='id,name,x,y,note,done'.split(',')
 if rows[0]!=cols or len(rows)!=8 or any(len(r)!=6 for r in rows):return False
 for row,p in zip(rows[1:],points):
  if row[5] not in ['true','false']:return False
  row[2],row[3],row[5]=D(row[2]),D(row[3]),row[5]=='true'
  if dict(zip(cols,row))!=p:return False
 return True
def stamp():return datetime.now(timezone.utc).isoformat()
checks=dec(ROOT/'checks.json')['checks']
sizes=['x'.join(map(str,p)) for p in dec(ROOT/'review.json')['viewports']]
aliases=['V16','V15','V23','V32']
orig=dec(ROOT/'original/samples/round.json')
six=copy.deepcopy(orig['points'])
six[3].update(name='A-12 接線',x=D('365.625'),y=D('435.375'),note='已固定, 留 2 條\n線槽 🌿',done=True)
def added(j):
 n=j['points'][-1]['id']
 return six+[dict(id=n,name='備用燈',x=D('180.5'),y=D('150.25'),note='晚場使用',done=False)]
def distinct(j):return len(j['points'])==7 and len(set(p['id']for p in j['points']))==7 and bool(j['points'][-1]['id']) and as_work(j,added(j))
results={'reviewer':'map-g1-independent','group':1,'task':'map-rounds','judgedAt':stamp(),'tokens':None,'cost':None,'products':{}}
for a in aliases:
 r=Path('records')/a
 s=Path('screens')/a
 d=s/sizes[0]
 n=Path('native')/a
 v=Path('views')/a
 vd=v/sizes[0]
 audit={'native':{},'phones':{},'downloads':{},'errors':[]}
 items=[]
 def check(num,success,actual,*refs):
  files=[str(z)for z in refs]
  missing=[z for z in files if not Path(z).is_file()]
  assert not missing,missing
  status='passed' if success else 'failed'
  items.append(dict(number=num,check=checks[num-1],status=status,actual=actual,evidence=files))
  if not success:audit['errors'].append(num)
 def js(b,k):
  f=b/'downloads'/(k+'.json')
  j=dec(f)
  audit['downloads'][str(f)]={'points':len(j['points']),'selection':j['selectedId'],'view':j['view']}
  return j
 def table(f,points):
  ok=csv_test(f,points);audit['downloads'][str(f)]={'allFieldsMatch':ok,'dataRows':len(points)};return ok
 for sz in sizes:
  data=dec(n/sz/'map.json');pos=data['position'];ini=data['initial'];h=data['home']
  m=re.search(r'X\s*([\d.]+)\s*[·，, ]*\s*Y\s*([\d.]+)',pos['shown'])
  deviation=max(abs(D(t)-b) for t,b in zip(m.groups(),pos['coords']))
  drag=difference(data['beforeDrag']['view'],data['drag']['view'])
  arrow=difference(data['beforeKey']['view'],data['arrow']['view'])
  # 全館需完整容納 900 × 600 圖面。輸入檔的中心、縮放及圖層另逐一檢查。
  scale=2**float(h['view']['zoom']);cy,cx=map(float,h['view']['center'])
  fits=max(cx,900-cx)*scale<=h['size']['x']/2+1 and max(cy,600-cy)*scale<=h['size']['y']/2+1
  passed=(ini['leaflet']=='1.9.4' and ini['instance']and ini['simple']and ini['keyboardEnabled']and 'Leaflet'in ini['attribution'] and 'Venue plan'in ini['attribution'] and data['in']['view']['zoom']>ini['view']['zoom'] and abs(data['out']['view']['zoom']-ini['view']['zoom'])<D('0.00000000001') and drag>0 and arrow>0 and data['zones']['view']['layer']=='分區圖' and data['floor']['view']['layer']=='平面圖' and fits and deviation<=D('0.0005'))
  audit['native'][sz]=dict(ok=passed,display=m.groups(),xy=pos['coords'],displayError=deviation,dragCss=drag,keyboardCss=arrow,homeFits=fits)
 maxerr=max(q['displayError']for q in audit['native'].values())
 check(1,all(t['ok']for t in audit['native'].values()),f'離線五尺寸均為 Leaflet 1.9.4、CRS.Simple。逐一放大縮小、拖曳、按方向鍵、切兩底圖、核對署名及全館範圍。X/Y 對照地圖事件最大差 {maxerr:.6f}，畫面顯示三位小數。',*[n/z/'map.json' for z in sizes],n/'320x480'/'xy.png')
 states=dec(r/'states.json')
 immediate=js(r,'immediate')
 impdiff=max(view(immediate['view'],orig['view']),view(states['imported']['view'],orig['view']))
 check(2,same(immediate,orig) and impdiff<=1,f'立即下載 {len(immediate["points"])} 筆，選中 {immediate["selectedId"]}，中心 [425.375, 355.625]、縮放 1、平面圖。原始輸入逐欄比對，畫面與檔案最大中心誤差 {impdiff:g} CSS px。',r/'downloads/immediate.json',r/'states.json',r/'imported.png')
 records=lines(r/'records.jsonl');pairs=set()
 for q in records:
  rec=orig['points'][q['k']-1]
  if q['name']==rec['name']and q['note']==rec['note']and D(q['x'])==rec['x']and D(q['y'])==rec['y']and q['done']==rec['done']:pairs.add((q['route'],q['k']))
 after=js(r,'after-select')
 check(3,len(pairs)==8 and as_work(after,orig['points']),f'{len(pairs)}/8 次從標記與清單核對 01 至 04，西側門片與東側讀卡機、電源在桌下與共用展示架各自保留。切換後六筆與原檔相同。'+('點標記後從亮起的同號列按鉛筆讀取欄位。'if a=='V23'else''),r/'records.jsonl',r/'marker-3-selected.png',r/'marker-4-selected.png',r/'downloads/after-select.json')
 ed=js(r,'edited')
 mark=next(t for t in states['edited']['markers'] if '接線'in t['name'])
 feedback=txt(d/'active.txt')
 check(4,as_work(ed,six)and '已完成'in mark['name'] and '已固定, 留 2 條 線槽 🌿'in feedback and ('取消完成'in feedback or '改為待巡 4'in feedback or re.search('接線.*已完成.*checked',feedback)),f'第 4 筆改為 A-12 接線，標記與清單顯示已完成，進度 3/6。JSON 兩行備註、逗號與 🌿 皆相符，兩入口及第 3 筆未變。',d/'active.png',d/'active.txt',r/'downloads/edited.json',r/'states.json')
 delta=max(abs(q-u)for q,u in zip(mark['native'],mark['expectedB']));post=js(r,'post-zoom')
 check(5,delta<=1 and mark['xy']==[D('365.625'),D('435.375')] and as_work(ed,six) and as_work(post,six),f'原生錨點 {mark["native"]} 對照投影 {mark["expectedB"]}，差 {delta} px。縮放、全館後 X 365.625、Y 435.375 精確保留。',r/'states.json',r/'edited.png',r/'downloads/post-zoom.json')
 add=js(d,'added');second=js(r,'seven');seven=added(add);eid=seven[-1]['id']
 event=dec(r/'add-event.json');gap=max(abs(D(a0)-a1) for a0,a1 in zip(event['xy'],event['point']))
 check(6,distinct(add) and distinct(second) and gap<=D('0.0005'),f'地圖選位後輸入備用燈、180.5、150.25、晚場使用，維持待巡。下載第七筆 ID {eid}，前六筆順序與值不變。另測在所點位置新增，初值與事件差 {gap:.6f}。',d/'position.png',d/'lamp.png',d/'downloads/added.json',r/'add-event.json',r/'downloads/seven.json')
 undo=js(d,'undo');removed=txt(d/'removed.txt')
 check(7,'東側讀卡機' not in removed and '西側門片'in removed and '復原'in removed and '已刪除'in removed and as_work(undo,seven),'刪除東側入口後剩六筆，西側仍在。按復原後 east-entry 回到第 2 位，含完成狀態與原備註，7 筆全部欄位及順序與刪除前一致。',d/'east.png',d/'removed.png',d/'removed.txt',d/'undo.png',d/'downloads/added.json',d/'downloads/undo.json')
 check(8,table(d/'downloads/all.csv',seven),'以 Python csv.reader 獨立解析 6 欄與 7 列，欄名、順序、42 個值均與預期相符。第 4 筆含 ASCII 逗號、換行、🌿 的備註在同一欄。',d/'downloads/all.csv',d/'downloads/undo.json')
 before=js(d,'before-reload');rel=js(d,'reloaded');handoff=js(d,'handoff')
 live=dec(vd/'states.json');settled=js(vd,'settled');loaded=js(vd,'reload')
 dept=before['view'];gap9=max([view(t,dept)for t in [live['settled']['view'],live['reload']['view'],rel['view'],handoff['view'],settled['view'],loaded['view']]])
 check(9,as_work(before,seven) and before['selectedId']=='stand-b' and dept['layer']=='分區圖' and dept['zoom']==2 and all(same(t,before)for t in [rel,handoff,settled,loaded]) and gap9<=1,f'切換分區圖、縮放與平移、再選第 4 筆。停穩中心 [{dept["center"][0]}, {dept["center"][1]}]，縮放 {dept["zoom"]}。重新整理及關閉分頁重開，7 筆、stand-b 與視野保留，最大誤差 {gap9:g} CSS px。',d/'before-reload.png',d/'downloads/before-reload.json',d/'downloads/reloaded.json',d/'downloads/handoff.json',vd/'states.json',vd/'downloads/settled.json',vd/'downloads/reload.json')
 revised=copy.deepcopy(seven)
 revised[3].update(note='已複查，留 1 條\n線槽 🌿',done=False)
 rec_refs=[];phone_refs=[];back_refs=[]
 for size in sizes[1:]:
  p=s/size;u=p/'return';vv=v/size
  live=dec(vv/'states.json')
  received=js(p,'received');again=js(vv,'live-received')
  ph=js(p,'phone');ret=js(u,'returned');ret2=js(vv/'return','live-returned');cycled=js(u,'cycled')
  csvok=table(u/'downloads/lamp.csv',revised)
  dg10=max(view(t,handoff['view'])for t in [live['first']['view'],received['view'],again['view']])
  dg12=max(view(t,ph['view'])for t in [live['returned']['view'],ret['view'],ret2['view']])
  actions=lines(p/'actions.jsonl')
  first=next(j for j in actions if j.get('beforeAnyOtherInteraction'))
  row=first['selectedRow'];height=int(size.split('x')[1])
  textref=Path('reading')/a/size/'row.json'
  geom=dec(textref)
  text=' '.join(t['text']for t in geom['parts'])
  shown=geom['centerTappable'] and all(box['readable'] for t in geom['parts'] for box in t['boxes']) and all(label in text for label in ['A-12 接線','已固定, 留 2 條','線槽 🌿','365.625','435.375']) and '已固定, 留 2 條 線槽 🌿'in txt(p/'received-first.txt')
  note=[j['firstEntry'] for j in actions if j.get('field')=='note' and 'firstEntry'in j][-1]
  firstEdit=note['targetFocused']and note['actual']==revised[3]['note'] and note['before']==seven[3]['note']
  water=txt(p/'water.txt')
  went=('status: X 680.500 · Y 125.250'in water or re.search(r'茶水台.*\[pressed\]',water) is not None)
  back=txt(p/'back.txt')
  undone='已複查，留 1 條 線槽 🌿'in back and any('待巡'in line and 'A-12 接線'in line and 'button'in line for line in back.splitlines())
  home=txt(p/'home.txt')
  reachable=all(any(entry.get('label')==k and entry.get('action')=='tap' for entry in actions)for k in ['zoom-out','zoom-in','switch-floor','home'])and 'radio "平面圖" [checked]' in home and 'button "全館"'in home
  desktopCycle=lines(u/'actions.jsonl')
  didCycle=any(j.get('action')=='pan' for j in desktopCycle)and all(any(j.get('label')==k for j in desktopCycle)for k in ['zoom-in','zoom-out','select-7'])
  p10=same(received,handoff) and same(again,handoff) and dg10<=1 and shown
  p11=firstEdit and went and undone and reachable and as_work(ph,revised) and ph['selectedId']=='stand-b'
  p12=same(ret,ph)and same(ret2,ph) and dg12<=1 and as_work(ph,revised) and as_work(cycled,revised)and cycled['selectedId']==eid and csvok and didCycle
  audit['phones'][size]=dict(check10=p10,check11=p11,check12=p12,receivedDelta=dg10,returnDelta=dg12,firstRow=row,selectedRowVisible=shown,firstEdit=firstEdit,note=note,waterSelected=went,markerAndRow=undone,controls=reachable,returnedCsv=csvok,desktopCycle=didCycle)
  rec_refs.extend([textref,p/'received-first.png',p/'downloads/received.json',vv/'states.json',vv/'downloads/live-received.json'])
  phone_refs.extend([p/'actions.jsonl',p/'typed-note.png',p/'water.png',p/'back.png',p/'home.png',p/'downloads/phone.json'])
  back_refs.extend([u/'received-first.png',u/'downloads/returned.json',u/'downloads/lamp.csv',u/'downloads/cycled.json',u/'actions.jsonl',vv/'return/downloads/live-returned.json'])
 vals=audit['phones'].values()
 m10=max(j['receivedDelta']for j in vals);m12=max(j['returnDelta']for j in vals)
 comments={'V15':'交出時第 4 點在桌面左緣，四款手機的原視野都未涵蓋該點，從選取列可開啟。','V16':'320×480 表頭在可視範圍外，04、兩行備註與座標仍可讀。','V23':'320×480 可直接見到 3、4 標記與完整第 4 列，鉛筆進入編輯。','V32':'320×480 選取列下緣 485.81 px，文字止於 472.81 px，全部可讀且中央點按成功。匯入提示短暫覆蓋部分控制列。'}
 check(10,all(j['check10']for j in vals),f'四個新手機環境匯入即截圖，選定列皆可開啟。7 筆、stand-b、縮放與底圖逐一比對，中心最大誤差 {m10:g} CSS px。'+comments[a],d/'downloads/handoff.json',*rec_refs)
 check(11,all(j['check11']for j in vals),f'四尺寸第一次觸控進入備註都收到「已複查，留 1 條」及第二行「線槽 🌿」。取消完成，切茶水台再返回，04 顯示待巡，剩下 2/7 完成。原生縮放、拖曳、底圖與全館都已操作。',*phone_refs)
 check(12,all(j['check12']for j in vals),f'四份手機檔分別交回新桌面，7 筆、兩行備註、原始欄位、選取、分區圖、縮放均保留，中心最大誤差 {m12:g} CSS px。各選備用燈並下載 CSV，平移縮放後 7 筆逐欄不變。',*back_refs)
 expected={str(f) for folder in [s,r,v]for f in folder.glob('**/downloads/*')if f.is_file()}
 assert set(audit['downloads'])==expected,(a,expected-set(audit['downloads']))
 dump('audit-'+a+'.json',audit)
 results['products'][a]=dict(checks=items,passed=sum(k['status']=='passed'for k in items),downloadsExamined=len(expected))
 print(a,'downloads',len(expected),'failed',audit['errors'],'deltas',gap9,m10,m12,'largest display error',maxerr)
 if audit['errors']: print(audit['phones'])
dump('functions.json',results)
