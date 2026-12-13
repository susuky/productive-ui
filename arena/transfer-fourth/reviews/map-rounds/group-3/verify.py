from pathlib import Path
from datetime import datetime, timezone
from decimal import Decimal
from copy import deepcopy
from survey import tags,sizes
import json,csv,re,sys,math

def load(f):
 return json.loads(Path(f).read_text('utf-8-sig'),parse_float=Decimal)
def save(f,d):
 Path(f).write_text(json.dumps(d,ensure_ascii=False,indent=2,default=float)+'\n')
root=Path(__file__).resolve().parents[2]
sample=load(root/'original/samples/round.json')
checks=load(root/'checks.json')['checks']
header=['id','name','x','y','note','done']
orig=sample['points']
edited=deepcopy(orig)
edited[3].update(name='A-12 接線',note='已固定, 留 2 條\n線槽 🌿',x=Decimal('365.625'),y=Decimal('435.375'),done=True)
def compare(c,d):
 actual=[abs(float(a-b))*2**float(c['zoom']) for a,b in zip(c['center'],d['center'])]
 return dict(centerPx=actual,zoomEqual=c['zoom']==d['zoom'],layerEqual=c['layer']==d['layer'],passed=max(actual)<=1 and c['zoom']==d['zoom'] and c['layer']==d['layer'])
def parsecsv(f):
 with f.open('r',encoding='utf-8-sig',newline='') as h:
  it=csv.reader(h,strict=True); headings=next(it); rows=[]
  for r in it:
   assert len(r)==6
   assert r[5] in ['true','false']
   rows.append(dict(zip(header,[r[0],r[1],Decimal(r[2]),Decimal(r[3]),r[4],r[5]=='true'])))
 return headings,rows
def exact(a,b):
 return a==b and all(type(p['done']) is bool for p in a)
def seven(p):
 n=next(r for r in p if r['name']=='備用燈')
 expect=deepcopy(edited)
 expect.insert(p.index(n),dict(id=n['id'],name='備用燈',x=Decimal('180.5'),y=Decimal('150.25'),note='晚場使用',done=False))
 return expect
def revised(points):
 x=deepcopy(points);next(r for r in x if r['id']=='stand-b').update(note='已複查，留 1 條\n線槽 🌿',done=False);return x
def actions(d,label):
 return next(v for v in d if v['action']==label)
def ms(d):
 return {v['what']:v for v in d if v['action']=='measurement'}
def view(m,k):
 return m[k]['view']
def marker(m,k):
 return next((v for v in m[k]['ms'] if (v['label'] or '').startswith('04 ')),None)
def trial_folder(a,s):
 return Path('first-run' if a=='V30' else 'adjusted')/a/s
def within(a,b):
 n=len(b.partition('.')[2])
 return abs(Decimal(a)-Decimal(b))<=Decimal(5)*Decimal('0.1')**(n+1)
def controls(a):
 results={}
 for s in ['1440x900']+sizes:
  f=Path('xy-fields' if a=='V30' else 'native-final',a,'native',s,'work.json')
  d=load(f); m=ms(d); t=actions(d,'readback')
  xy=re.search(r'X\s*([0-9.]+)\s*·\s*Y\s*([0-9.]+)',t['text'])
  shown=list(xy.groups()) if xy else [v['value'] for v in t.get('xyFields',[]) if v['visible']['ok']]
  ok=bool(t['event'] and len(shown)==2 and all(within(t['event'][k],n) for k,n in zip(['x','y'],shown)))
  views={k:x['view'] for k,x in m.items()}
  v=views['beforeControls']
  count=lambda k: views[k]['center']
  flags={
   'map':m['initial']['real'] and m['initial']['simple'] and m['initial']['leaflet']=='1.9.4',
   'attribution':'Leaflet' in m['initial']['attribution'] and 'Venue plan' in m['initial']['attribution'],
   'XY':ok,
   'zoom':views['zoomIn']['zoom']>v['zoom'] and views['zoomOut']['zoom']<views['zoomIn']['zoom'],
   'drag':count('drag')!=count('zoomOut'),
   'keyboard':count('arrow')[1]>count('drag')[1],
   'layers':views['分區圖']['layer']=='分區圖' and views['平面圖']['layer']=='平面圖',
   'home':count('home')!=count('arrow') and max(compare(views['initial'],views['home'])['centerPx'])<=1 and math.isclose(float(views['initial']['zoom']),float(views['home']['zoom']),abs_tol=1e-12)
  }
  results[s]=dict(event=t['event'],displayed=shown,views=views,controls=flags,passed=all(flags.values()))
 return results
def archive(a):
 result={}
 for folder in ['first-run','adjusted','audit','access','access2']:
  fs=sorted((Path(folder)/a).rglob('*.json'))+sorted((Path(folder)/a).rglob('*.csv'))
  for f in fs:
   if not (f.stem[:2].isdigit() or f.name=='same.json'):continue
   key=f.name[:2]
   if f.suffix=='.csv':h,p=parsecsv(f); obj={'header':h,'points':p}
   else:obj=load(f);p=obj['points']
   t={'count':len(p),'match':False}
   reference=Path(folder)/a/'desk/07-add.json'
   if folder=='adjusted':reference=Path('first-run')/a/'desk/07-add.json'
   if key in ['01','sa']:e=orig
   elif key=='05':e=edited
   else:
    e=seven(load(reference)['points'])
    if int(key)>=14:e=revised(e)
   t['orderedIDs']=[k['id'] for k in p]
   t['match']=exact(p,e)
   if f.suffix=='.csv':
    t['header']=obj['header'];t['match']&=obj['header']==header
    t['rows']=p
   else:
    t['match']&=obj['format']==sample['format'] and obj['venue']==sample['venue']
    t['selectedId']=obj['selectedId'];t['view']=obj['view']
    if key=='01':t['vsSample']=compare(sample['view'],obj['view'])
   if not t['match']:t['differences']={'actual':p,'expected':e}
   result[str(f)]=t
 return result
def review(a):
 b=Path('audit',a);d=b/'desk';w=load(d/'work.json');m=ms(w)
 details={};out=[]
 def add(ok,actual,ev):
  i=len(out)+1
  refs=[str(p) for p in ev]+[str(b/'comparison.json')]
  for p in ev:assert Path(p).is_file(),str(p)
  actual=actual.replace('比對 True','比對一致').replace('相符 True','相符').replace('比對 False','比對有異').replace('相符 False','不相符')
  out.append(dict(number=i,check=checks[i-1],status='passed' if ok else 'failed',actual=actual,evidence=refs))
 def js(name):return load(d/name)
 def same(obj,p):
  return exact(obj['points'],p) and obj['venue']==sample['venue'] and obj['format']==sample['format']
 c=controls(a);details['1']=c
 bad={s:[k for k,y in v['controls'].items() if not y] for s,v in c.items() if not v['passed']}
 xy=c['1440x900']
 add(not bad,f"離線 Leaflet 1.9.4、CRS.Simple。五尺寸原生縮放、拖曳、方向鍵、雙圖層、署名、全館與讀點逐一記錄。桌面事件 ({float(xy['event']['x']):.8f}, {float(xy['event']['y']):.8f})，顯示 {' / '.join(xy['displayed'])}。"+(f'異常 {bad}' if bad else '五組座標均符合顯示精度。'),[Path('xy-fields' if a=='V30' else 'native-final',a,'native',s,'work.json') for s in c]+[Path('xy-fields' if a=='V30' else 'native-final',a,'native','320x480','xy.png')])
 initial=js('01-original.json')
 c2=[compare(sample['view'],v) for v in [view(m,'sample'),initial['view']]]
 details['2']=c2
 add(same(initial,orig) and initial['selectedId']=='stand-b' and all(k['passed'] for k in c2),f"立即下載 {len(initial['points'])} 筆，逐欄及順序相符 {exact(initial['points'],orig)}，選取 {initial['selectedId']}，{initial['view']['layer']} z={initial['view']['zoom']}，中心最大差 {max(max(r['centerPx']) for r in c2):.5g} CSS px。",[d/'received-first.png',d/'01-original.json',d/'work.json'])
 access=Path('access2',a);al=load(access/'work.json');notes={r['label']:r['note'] for r in al if r['action']=='note'}
 detail3={key+f'{i:02}':p['note'] in notes.get(key+f'{i:02}','') for i,p in enumerate(orig[:4],1) for key in ['marker','row']}
 details['3']=detail3
 add(all(detail3.values()) and same(load(access/'same.json'),orig),f"全館查看兩入口，放大一級分辨 03/04。圖標與清單 {sum(detail3.values())}/8 次讀到對應的西門下緣、東側讀卡機、桌下電源、共用展示架備註，末次下載保留六筆。",[access/'work.json',access/'marker03.png',access/'marker04.png',access/'row02.png',access/'same.json'])
 md=js('05-short.json');mm=marker(m,'corrected');roles=actions(w,'short')['roles']
 info4=dict(exact=same(md,edited),marker=mm,selected=md['selectedId'],list='A-12 接線 X' in roles or 'A-12 接線 已固定' in roles,first=[r for r in w if r['action']=='first-input'][:4])
 details['4']=info4
 add(info4['exact'] and info4['list'] and '已完成' in mm['label'] and md['selectedId']=='stand-b',f"04 改為 A-12 接線並完成，第一輪四欄命中 {sum(r['actual']==r['expected'] for r in info4['first'])}/4。標記「{mm['label']}」。兩行備註與其餘五筆獨立逐欄比對 {info4['exact']}。",[d/'short.png',d/'05-short.json',d/'work.json'])
 delta=max(abs(x) for x in mm['deltaB'])
 details['5']=mm
 add(delta<=1 and [mm['x'],mm['y']]==[edited[3]['x'],edited[3]['y']] and exact(md['points'],edited),f"原生標記 ({mm['x']}, {mm['y']})，畫面錨點 {list(map(float,mm['anchor']))}，Leaflet 投影 {mm['expectedB']}，最大誤差 {float(delta):.6g} CSS px。座標以數值精確比較。",[d/'work.json',d/'05-short.json',d/'short.png'])
 plus=js('07-add.json');sevenPts=seven(plus['points']);lamp=next(x for x in sevenPts if x['name']=='備用燈')
 ids=[r['id'] for r in plus['points']];details['6']={'map':actions(w,'map position'),'new':lamp,'ids':ids}
 add(bool(lamp['id']) and len(set(ids))==7 and same(plus,sevenPts),f"先在圖上點選，再輸入備用燈 (180.5, 150.25)、晚場使用及待巡。新增 ID {lamp['id']}，下載 {len(ids)} 筆、{len(set(ids))} 個不同 ID。原六筆相對順序保留。",[d/'add.png',d/'added.png',d/'07-add.json'])
 removed=actions(w,'removed')['roles'];restored=js('08-undo.json')
 n=removed.count('listitem');details['7']=dict(rowsAfterRemoval=n,hasEast='809.75' in removed,undoResult=same(restored,sevenPts))
 add(n==6 and '809.75' not in removed and '復原' in removed and same(restored,sevenPts),f"刪除東側後清單 {n} 筆，復原第 2 筆 {restored['points'][1]['id']}，座標、名稱、東側讀卡機備註及完成狀態連同七筆順序比對 {same(restored,sevenPts)}。",[d/'removed.png',d/'restored.png',d/'08-undo.json',d/'work.json'])
 h,p=parsecsv(d/'09-all.csv');details['8']=dict(header=h,rows=p)
 add(h==header and exact(p,sevenPts) and exact(p,restored['points']),f"Python csv.reader 獨立解析 {','.join(h)} 與 {len(p)} 列。04 的 ASCII 逗號、換行與 🌿 在同一欄，所有點位欄位型別轉換後比對 {exact(p,sevenPts)}。",[d/'09-all.csv',d/'08-undo.json'])
 v=view(m,'chosen'); chosen=js('10-chosen.json');reload=js('11-reload.json');hand=js('12-handoff.json')
 tests=[compare(v,vv) for vv in [chosen['view'],view(m,'reloaded'),reload['view'],view(m,'reopened'),hand['view']]]
 details['9']=dict(settled=v,views=tests)
 add(v['layer']=='分區圖' and all(r['passed'] for r in tests) and all(same(obj,sevenPts) and obj['selectedId']=='stand-b' for obj in (chosen,reload,hand)),f"選 04 後中心 [y,x]={list(map(float,v['center']))}、z={v['zoom']}、{v['layer']}。重載、關頁再開及交接檔的中心最大差 {max(max(r['centerPx']) for r in tests):.6g} CSS px，七筆和選取 {hand['selectedId']}。",[d/'chosen.png',d/'reloaded.png',d/'reopened.png',d/'10-chosen.json',d/'11-reload.json',d/'12-handoff.json',d/'work.json'])
 r10={};r11={};r12={};ev10=[d/'12-handoff.json'];ev11=[];ev12=[]
 for s in sizes:
  f=b/s; g=f/'desktop';z=load(f/'work.json');zm=ms(z);dl=load(g/'work.json');dm=ms(dl)
  got=load(f/'13-received.json');first=actions(z,'received')['roles'] if any(t['action']=='received' for t in z) else actions(z,'received-first')['roles']
  c10=[compare(hand['view'],x) for x in [view(zm,'receive'),got['view']]]
  r10[s]=dict(views=c10,selected=got['selectedId'],allPoints=same(got,sevenPts),opened='A-12 接線' in first,markerVisible=bool((marker(zm,'receive') or {}).get('visible')))
  ev10.extend([f/'received-first.png',f/'13-received.json',f/'work.json'])
  current=revised(sevenPts);updated=load(f/'14-changed.json');back=load(f/'15-return.json');u=actions(z,'first-input')
  backmark=marker(zm,'back');wa=actions(z,'water')['roles'];bc=actions(z,'back')['roles']
  r11[s]=dict(touch=u['method']=='tap' and u['focus'] and u['actual']==current[3]['note'],receivedInput=u,matched=same(updated,current) and same(back,current),water='補 3 個杯子' in wa and '茶水台' in wa,back='已複查，留 1 條' in bc and back['selectedId']=='stand-b',backMarker=backmark,markerOK=bool(backmark and backmark['visible'] and '已完成' not in backmark['label'] and ('待巡' in backmark['label'] or '未完成' in backmark['label'])),controls=all(any(r.get('label')==x and r.get('v',{}).get('ok') for r in z) for x in ['全館','放大','縮小']) and view(zm,'home')['zoom']!=view(zm,'back')['zoom'],scrolls=sum(1 for r in z if r['action']=='touch-scroll'),assisted=[r for r in z if r['action']=='locator-assisted tap'])
  ev11.extend([f/'work.json',f/'changed.png',f/'water.png',f/'back.png',f/'controls.png',f/'14-changed.json',f/'15-return.json'])
  got2=load(g/'16-received.json');final=load(g/'18-final.json')
  hh,pp=parsecsv(g/'17-all.csv')
  sv=view(zm,'back')
  c12=[compare(sv,x) for x in [back['view'],view(dm,'receive'),got2['view']]]
  r12[s]=dict(views=c12,phoneView=sv,points=same(got2,current) and same(final,current),selection=got2['selectedId']==back['selectedId']=='stand-b',lamp=final['selectedId']==lamp['id'],csv=hh==header and exact(pp,current),zoom=view(dm,'zoom')['zoom']>view(dm,'lamp')['zoom'] and view(dm,'zoomout')['zoom']<view(dm,'zoom')['zoom'],pan=view(dm,'lamp')['center']!=view(dm,'zoomout')['center'])
  ev12.extend([f/'15-return.json',g/'received-first.png',g/'16-received.json',g/'17-all.csv',g/'18-final.json',g/'work.json'])
 details['10']=r10;details['11']=r11;details['12']=r12
 good10=[s for s,q in r10.items() if q['selected']=='stand-b' and q['opened'] and q['allPoints'] and all(vv['passed'] for vv in q['views'])]
 good11=[s for s,q in r11.items() if all(q[k] for k in ['touch','matched','water','back','markerOK','controls']) and not q['assisted']]
 good12=[s for s,q in r12.items() if all(q[k] for k in ['points','selection','lamp','csv','zoom','pan']) and all(vv['passed'] for vv in q['views'])]
 def worst(r):return max(max(t['centerPx']) for v in r.values() for t in v['views'])
 add(len(good10)==4,f"四個全新手機先截圖再下載。{len(good10)}/4 保留七筆、04、圖層及縮放，中心最大差 {worst(r10):.6g} CSS px。首屏地圖中 04 的錨點可見 {sum(x['markerVisible'] for x in r10.values())}/4，四個畫面均有接線記錄入口。",ev10)
 add(len(good11)==4,f"{len(good11)}/4 觸控改為兩行「已複查，留 1 條／線槽 🌿」、取消完成、轉茶水台再返回，核對 04 圖標與全館鍵。首次輸入命中 {sum(x['touch'] for x in r11.values())}/4，按 390×844、320×568、390×640、320×480 順序，實測滑動次數 {[x['scrolls'] for x in r11.values()]}。",ev11)
 add(len(good12)==4,f"{len(good12)}/4 回到全新桌面。手機到桌面中心最大差 {worst(r12):.6g} CSS px，四份回傳 CSV 逐欄比對，選取備用燈後完成平移及縮放，核對七筆與選取 ID。",ev12)
 save(b/'comparison.json',details)
 return out
if __name__=='__main__':
 result={'group':3,'reviewer':'Map3 independent','checkedAt':datetime.now(timezone.utc).isoformat(),'tokens':None,'cost':None,'products':{}}
 for a in tags:
  report=archive(a)
  Path('audit',a).mkdir(exist_ok=True,parents=True)
  save(Path('audit',a,'downloads.json'),report)
  print(a,'native files',len(report),'differences',[k for k,v in report.items() if not v['match']])
  if not (Path('audit',a,'320x480/desktop/work.json')).exists():
   print('waiting',a);continue
  tests=review(a)
  result['products'][a]={'checks':tests,'tokens':None,'cost':None}
  for x in tests:
   print(a,x['number'],x['status'],x['actual'] if x['status']!='passed' or x['number']>=9 else '')
 if len(result['products'])==4:save('functions.json',result)

