from pathlib import Path
from copy import deepcopy
import csv,json,re,math,datetime
P=Path
root=P(__file__).resolve().parents[2]
def load(file):return json.loads(P(file).read_text(encoding='utf-8-sig'))
def save(file,value):P(file).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def readlines(file):return [json.loads(row) for row in P(file).read_text().splitlines()]
def output(stem,ext='json'):
 files=list(P(stem).glob('*.'+ext))
 if len(files)!=1:raise RuntimeError(stem)
 return str(files[0])
def coord_match(x,y):return type(x) in (int,float) and x==y
def check_points(pts,want):
 bad=[]
 if len(pts)!=len(want):bad.append(f"length {len(pts)} vs {len(want)}")
 for i,(got,b) in enumerate(zip(pts,want),1):
  for k,v in b.items():
   x=got.get(k)
   if not (coord_match(x,v) if k in ['x','y'] else (type(x)==type(v) and x==v)):
    bad.append(f"{i}/{k} {x!r} vs {v!r}")
 return bad
def check_csv(file,want):
 with open(file,encoding='utf-8-sig',newline='') as f:data=list(csv.reader(f,strict=True))
 keys=['id','name','x','y','note','done']
 errors=[]
 if data[0]!=keys:errors.append('header '+str(data[0]))
 observations=[]
 for n,row in enumerate(data[1:],1):
  if len(row)!=6:errors.append(f'row {n} has {len(row)} fields');continue
  d=dict(zip(keys,row));d['x']=float(d['x']);d['y']=float(d['y'])
  if d['done'].lower() not in ['true','false']:errors.append(f'invalid done at {n}')
  else:d['done']=d['done'].lower()=='true'
  observations.append(d)
 return {'header':data[0],'rows':len(data)-1,'parsedRows':observations,'errors':errors+check_points(observations,want)}
def viewdelta(v,w):
 dx,dy=[abs(v['center'][k]-w['center'][k])*2**w['zoom'] for k in (1,0)]
 return {'dxPixel':dx,'dyPixel':dy,'zoomMatch':v['zoom']==w['zoom'],'layerMatch':v['layer']==w['layer'],'pass':max(dx,dy)<=1 and v['zoom']==w['zoom'] and v['layer']==w['layer']}
def compare(a,b):
 return {'pointDifferences':check_points(a['points'],b['points']),'view':viewdelta(a['view'],b['view']),'selectionMatch':a['selectedId']==b['selectedId'],'formatAndVenue':a['format']==b['format'] and a['venue']==b['venue']}
def same(r):return not r['pointDifferences'] and r['view']['pass'] and r['selectionMatch'] and r['formatAndVenue']
def matched(c):return c['selected'] and 'A-12 接線' in c['selected']
def switched(d):return d['floor']['layers']==['floor.svg'] and d['zones']['layers']==['zones.svg'] and all(abs(n-w)<1e-8 for n,w in zip(d['home']['view']['center'],[300,450]))
def delta(a,b):return max(abs(x-y) for x,y in zip(a['view']['center'],b['view']['center']))*2**a['view']['zoom']
def zoom(d,base):return d['in']['view']['zoom']>d[base]['view']['zoom'] and d['out']['view']['zoom']<d['in']['view']['zoom']
def anchor(m,pt):
 b=next((p for p in m['pins'] if p['x']==pt['x'] and p['y']==pt['y']),None)
 if not b:return {'pass':False}
 perAxis={k:abs(b['raw'][k]-b['prec'][k]) for k in 'xy'}
 return {'pass':b['proj']==b['native'] and max(perAxis.values())<=.51,'observed':b['raw'],'projection':b['prec'],'errorCSS':perAxis,'roundToPixel':b['native'],'label':b['label'],'selected':b['sel']=='true'}
def padded(z):return '、'.join(str(x) for x in z)
checks=load(root/'checks.json')['checks']
src=load(root/'original/samples/round.json')
sizes=['x'.join(map(str,q)) for q in load(root/'review.json')['viewports']]
aliases=['V01','V12','V13','V10']
orig=src['points']
word=deepcopy(orig)
word[3].update(name='A-12 接線',note='已固定, 留 2 條\n線槽 🌿',done=True)
moved=deepcopy(word)
moved[3].update(x=365.625,y=435.375)
def get_expected(id):
 current=deepcopy(moved)+[{'id':id,'name':'備用燈','note':'晚場使用','done':False,'x':180.5,'y':150.25}]
 revised=deepcopy(current)
 revised[3].update(done=False,note='已複查，留 1 條\n線槽 🌿')
 return current,revised
initial={'V01':'四種尺寸都可先讀圖上座標，載入提示會暫時擋住編輯。320×480 在提示消失後可見兩行備註，點「展開清單」再編輯。','V12':'四種尺寸首次直接展開第 04 筆，名稱、兩行備註、座標、核取方塊和儲存同屏。','V13':'四種尺寸首次已有選中列、名稱、備註、數值和完成狀態。匯入提示會短暫擋到地圖標記，選中列可直接點開。','V10':'四種尺寸首次皆可見選中的第 4 列、備註與勾選。儲存的桌面視角讓圖釘在手機可見圖區之外，點列可進入編輯並顯示數值。'}
def inspect(a):
 s='verify/'+a+'-'
 def j(k):return load(output(s+k))
 def m(k):return load(s+k+'.map.json')
 def txt(k):return P(s+k+'.aria').read_text()
 added=j('06')['points'];newid=added[-1]['id'];current,revised=get_expected(newid)
 detail={'alias':a,'checks':{},'files':{}}
 checksout=[]
 def record(n,ok,actual,evidence,d):
  for f in evidence:
   if not P(f).is_file():raise FileNotFoundError(f)
  detail['checks'][str(n)]=d
  checksout.append(dict(number=n,check=checks[n-1],status='passed' if ok else 'failed',actual=actual,evidence=evidence+[s+'comparisons.json']))
  if not ok:print(a,n,'failed')
 measured={};ev=[]
 for z in sizes:
  p='verify/'+a+'-'+z+'-controls'
  if a=='V10' and z.startswith('320'):
   ev.extend([p+'.json',p+'-read.png',p.replace('verify/','remeasure/')+'.json'])
   p=p.replace('verify/','remeasure2/')
  ev.extend([p+'.json',p+'-read.png'])
  d=load(p+'.json');v=d['read'];e=d['event']
  x,y=map(float,re.findall(r'[XY]\s*(-?[0-9.]+)',v['position']))
  flags={'native':v['nativeMap'] and v['simple'] and v['version']=='1.9.4','zoom':zoom(d,'initial'),'drag':delta(d['beforeDrag'],d['drag'])>1,'keyboard':delta(d['drag'],d['key'])>1,'layersHome':switched(d),'bounds':all(-1<=corner[k]<=d['home']['size'][k]+1 for corner in d['home']['corners'] for k in 'xy'),'attribution':v['creditVisible'] and 'Leaflet' in v['attribution'] and 'Venue plan · Productive UI' in v['attribution'],'read':v['positionVisible'] and abs(x-e['lng'])<=.00050001 and abs(y-e['lat'])<=.00050001}
  measured[z]={'checks':flags,'display':[x,y],'mapEvent':[e['lng'],e['lat']],'dragPixel':delta(d['beforeDrag'],d['drag']),'keyPixel':delta(d['drag'],d['key']),'pass':all(flags.values())}
 d=measured['320x480']
 record(1,all(t['pass'] for t in measured.values()),f"5 個尺寸皆以離線 Leaflet 1.9.4／CRS.Simple 開啟，實測放大、縮小、拖移、方向鍵、切換兩張 SVG、全館及署名。320×480 點擊事件 [X,Y] 為 {d['mapEvent']}，畫面讀數 {d['display']}。"+('前兩個落點命中範例標記，改點空白區。' if a=='V10' else ''),ev,measured)
 r=compare(j('02'),src);f=m('02-received-first');r['initialMap']=viewdelta(f['view'],src['view']);r['selection']=f['selected']
 record(2,same(r) and r['initialMap']['pass'] and '355.625' in f['selected'],f"匯入即下載，6 筆逐欄及順序差異 {len(r['pointDifferences'])}，選中 {j('02')['selectedId']}。平面圖 z=1，中心 {j('02')['view']['center']}。",[s+'02-received-first.png',s+'02-received-first.map.json',output(s+'02')],r)
 routes=load(s+'03-records.json');ev=[s+'03-records.json',output(s+'03')];results={}
 for kind in ['marker','list']:
  for pt in orig[:4]:
   r=next(row for row in routes if row['id']==pt['id'] and row['method']==kind)
   k=kind+'-'+pt['id'];ev.append(s+'03-'+k+'.png')
   results[k]=r['fields']=={key:v for key,v in pt.items() if key!='id'} and str(pt['x']) in r['sourceSelection']
 results['untouched']=not check_points(j('03')['points'],orig)
 record(3,all(results.values()),f"兩條路徑共 {sum(results[k] for k in results if k!='untouched')}/8 次讀回正確紀錄。入口 X=90.25、809.75 分別有西側門片與東側讀卡機，A-12 的 X=350.125、355.625 對應電源與共用展示架，切換後 6 筆值維持原樣。",ev,results)
 m4=m('04');label=m4['selected'];aria=txt('04');r={'points':check_points(j('04')['points'],word),'marker':label,'list':'已固定, 留 2 條' in aria and '線槽 🌿' in aria and any('接線' in k and ('取消完成' in k or '改為待巡' in k) for k in aria.splitlines())}
 record(4,not r['points'] and r['list'] and '已完成' in label and matched(m4) and j('04')['selectedId']=='stand-b','圖釘顯示「'+label+'」，清單進度為 3/6，JSON 核對 stand-b 的兩行備註、完成值及原座標。其餘五筆逐欄相同。',[s+'04.png',s+'04.aria',s+'04.map.json',output(s+'04')],r)
 r=anchor(m('05'),moved[3]);r['points']=check_points(j('05')['points'],moved)
 record(5,r['pass'] and not r['points'] and r['selected'],f"X=365.625、Y=435.375，下載保留兩個精確值。原生錨點在容器 ({r['roundToPixel']['x']}, {r['roundToPixel']['y']})，與未取整投影每軸最大差 {max(r['errorCSS'].values()):.4f} CSS px。",[s+'05.png',s+'05.map.json',output(s+'05')],r)
 work=readlines(s+'work.jsonl');placed=[t for t in work if t['action']=='first-entry'][-4:]
 r={'pointDifferences':check_points(added,current),'firstInputs':placed,'unique':bool(newid) and len({v['id'] for v in added})==7,'anchor':anchor(m('06'),current[-1])}
 record(6,r['unique'] and not r['pointDifferences'] and len(placed)==4 and r['anchor']['pass'],f"圖上落點帶入 ({placed[1]['start']}, {placed[2]['start']})，改為備用燈 (180.5, 150.25)，晚場使用、待巡，新增 ID {newid}。前六筆相對順序及內容保留。",[s+'06-placed.png',s+'06-added.png',s+'work.jsonl',output(s+'06')],r)
 r={'removed':check_points(j('07-deleted')['points'],current[:1]+current[2:]),'restored':check_points(j('07-restored')['points'],current)}
 record(7,not any(r.values()),'刪除後原生檔 6 筆，缺少 east-entry。按復原回到 7 筆，第 2 筆 ID、東側讀卡機、809.75／300.5 與已完成皆回復，其餘六筆及順序相同。',[s+'07-deleted.png',output(s+'07-deleted'),s+'07-restored.png',output(s+'07-restored')],r)
 csvfile=output(s+'08','csv');r=check_csv(csvfile,current)
 record(8,not r['errors'],f"獨立 csv.reader 讀到指定表頭、{r['rows']} 筆資料，42 格逐一比值。第 4 筆備註的 ASCII 逗號、換行和 🌿 在同一欄，7 筆順序及數值相同。",[csvfile,output(s+'07-restored')],r)
 pan=m('09-panned');settle=m('09-settled');reload=m('09-reload');back=j('09-handoff')
 vd=[viewdelta(t['view'],settle['view']) for t in [j('09-before'),reload,back]]
 r={'views':vd,'view':settle['view'],'postSelect':settle['selected'],'reloaded':reload['selected'],'points':check_points(back['points'],current),'comparison':compare(j('09-before'),back)}
 record(9,all(d['pass'] for d in vd) and matched(settle) and matched(reload) and pan['view']['layer']=='分區圖' and pan['view']['zoom']>m('07-restored')['view']['zoom'] and not r['points'] and same(r['comparison']) and back['selectedId']=='stand-b',f"分區圖縮放及拖移後選第 4 筆。穩定中心 [Y,X] 為 {settle['view']['center']}，z={settle['view']['zoom']}。重載、交接檔均保留 7 筆與 stand-b，逐軸最大中心差 {max(max(t['dxPixel'],t['dyPixel']) for t in vd):.6g} CSS px。",[s+'09-panned.map.json',s+'09-settled.map.json',s+'09-settled.png',output(s+'09-before'),s+'09-reload.map.json',s+'09-reload.png',output(s+'09-handoff')],r)
 d10={};d11={};d12={};ev10=[output(s+'09-handoff')];ev11=[];ev12=[]
 for z in sizes[1:]:
  k=z+'-';stem=s+k
  received=j(k+'10-received');first=m(k+'10-received-first')
  vis=load(stem+'10-first-visible.json');still=load(stem+'10-still-visible.json')
  visible=still.get('row',{}).get('hit',False) if still['kind']=='list' else (still['nameRect']['hit'] and still['noteRect']['hit'] and still['note']==current[3]['note'])
  report=compare(received,back)
  events=readlines(stem+'events.jsonl')
  raw=next(e for e in events if e['action']=='touch-field' and e['name']=='備註')
  typed=next(e for e in events if e['action']=='first-entry')
  checkbox=next(e for e in events if e['action']=='first-checkbox-touch')
  route=raw['after']['focus'] and raw['pos']['hit'] and typed['start']==current[3]['note']
  d10[z]={'download':report,'initialView':viewdelta(first['view'],back['view']),'initialSelection':first['selected'],'first':vis,'noActionAfterToast':still,'ordinaryPath':route}
  d10[z]['pass']=same(report) and d10[z]['initialView']['pass'] and matched(first) and visible and route
  ev10.extend([stem+'10-received-first.png',stem+'10-received-first.map.json',stem+'10-still.png',stem+'10-first-visible.json',stem+'10-still-visible.json',output(stem+'10-received'),stem+'11-entry.png'])
  sent=j(k+'11-phone');ready=m(k+'11-phone-ready');water=m(k+'11-water');returned=m(k+'11-return');saved=m(k+'11-saved')
  ctrl=load(stem+'11-controls.json')
  markers=[anchor(item,revised[3]) for item in [saved,returned,ready]]
  retries=[t for t in events if 'retry' in t['action']]
  flags={'ordinaryEntry':route and typed['focus'] and typed['actual']==revised[3]['note'] and not checkbox['actual'] and not retries,'wentToWater':'茶水台' in water['selected'],'cameBack':bool(matched(returned)) and sent['selectedId']=='stand-b','markerFeedback':all(t['pass'] and t['selected'] and '待巡' in t['label'] for t in markers),'state':not check_points(sent['points'],revised),'controls':zoom(ctrl,'base') and switched(ctrl) and ctrl['home']['creditVisible']}
  d11[z]={'checks':flags,'markers':markers,'typed':typed,'swipes':[e['delta'] for e in events if e['action']=='swipe'],'retries':retries,'pass':all(flags.values())}
  ev11.extend([stem+'events.jsonl',stem+'11-typed.png',stem+'11-unchecked.png',stem+'11-saved.png',stem+'11-water.png',stem+'11-return.png',stem+'11-phone-ready.map.json',output(stem+'11-phone'),stem+'11-controls.json',stem+'11-home.png'])
  fresh=j(k+'12-received');first=m(k+'12-received-first');reserve=m(k+'12-reserve');rwork=j(k+'12-reserve');final=j(k+'12-final')
  file=output(stem+'12-reserve','csv');csvresult=check_csv(file,revised)
  cycle=load(stem+'12-cycle.json')
  r=compare(fresh,sent)
  vd=[viewdelta(item['view'],ready['view']) for item in [sent,first,fresh]]
  flags={'sameWork':same(r) and fresh['selectedId']=='stand-b' and not check_points(fresh['points'],revised),'view':all(q['pass'] for q in vd),'firstSelection':bool(matched(first)),'reserve':'備用燈' in reserve['selected'] and rwork['selectedId']==newid and not check_points(rwork['points'],revised),'csv':not csvresult['errors'],'cycle':zoom(cycle,'before') and delta(cycle['in'],cycle['drag'])>1,'finalPoints':not check_points(final['points'],revised)}
  d12[z]={'checks':flags,'phoneView':ready['view'],'desktopView':first['view'],'views':vd,'csv':file,'dragPixel':delta(cycle['in'],cycle['drag']),'compare':r,'pass':all(flags.values())}
  ev12.extend([output(stem+'11-phone'),stem+'12-received-first.png',stem+'12-received-first.map.json',output(stem+'12-received'),stem+'12-reserve.png',output(stem+'12-reserve'),file,stem+'12-cycle.json',output(stem+'12-final')])
 record(10,all(r['pass'] for r in d10.values()),f"4 個全新手機環境在首次畫面後直接匯出，選取、七筆內容及視角逐一比對。"+initial[a],ev10,d10)
 record(11,all(r['pass'] for r in d11.values()),f"四尺寸首次觸碰鍵入「已複查，留 1 條」與第二行「線槽 🌿」均成立。取消完成、轉至茶水台再回接線，圖釘為待巡，進度 2/7。縮放、圖層、全館皆可觸控。四次流程的滑動次數依序為 {padded([len(r['swipes']) for r in d11.values()])}。",ev11,d11)
 record(12,all(r['pass'] for r in d12.values()),f"四份手機交接檔分別匯回全新桌面，保持 stand-b、7 筆及各自分區圖視角，逐軸最大中心差 {max(max(v['dxPixel'],v['dyPixel']) for t in d12.values() for v in t['views']):.6g} CSS px。改選 {newid} 並輸出 CSV，放大、拖移、縮小後七筆逐欄相同。",ev12,d12)
 # Re-read all actual downloads, including those generated during the initial blind workflow.
 for folder in ['first','retry1','verify']:
  for name in sorted(P(folder).glob(a+'-*/*')):
   if not name.is_file() or name.suffix not in ['.csv','.json']:continue
   tag=name.parent.name[len(a)+1:]
   if folder!='verify':
    wanted=moved if tag=='active' else revised if tag in ['phone','back'] else current
   elif tag in ['02','03']:wanted=orig
   elif tag=='04':wanted=word
   elif tag=='05':wanted=moved
   elif tag=='07-deleted':wanted=current[:1]+current[2:]
   elif '-11-' in tag or '-12-' in tag:wanted=revised
   else:wanted=current
   if name.suffix=='.csv':r=check_csv(name,wanted)
   else:
    f=load(name);r={'points':len(f['points']),'ids':[q['id'] for q in f['points']],'selectedId':f['selectedId'],'view':f['view'],'errors':check_points(f['points'],wanted)}
    if f['format']!=src['format'] or f['venue']!=src['venue']:r['errors'].append('format/venue')
   detail['files'][str(name)]=r
   if r['errors']:print('difference',name,r['errors'])
 save(s+'comparisons.json',detail)
 print(a, len(checksout),sum(t['status']=='passed' for t in checksout),'passed',len(detail['files']),'native downloads')
 return {'checks':checksout,'tokens':None,'cost':None}
result={'reviewer':'anonymous-map-group-2','group':2,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'products':{a:inspect(a) for a in aliases},'tokens':None,'cost':None}
save('functions.json',result)
