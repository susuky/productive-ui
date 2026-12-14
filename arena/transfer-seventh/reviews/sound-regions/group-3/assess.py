from pathlib import Path
import json,csv,math,wave,struct,datetime,sys,os
from copy import deepcopy
here=Path(__file__).resolve().parent
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parents[1]
base=here/os.getenv('RUN','core')
read=lambda p:json.loads(p.read_text(encoding='utf-8'))
def write(p,data):
 p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def utc():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def rel(p):return str(p.relative_to(here))
sample=read(root/'original/session.json')
oracle=read(root/'judging/oracle.json')
checks=read(root/'judging/checks.json')
upgrade=read(root/'judging/upgrade-session.json')
aliases=['W29','W33','W11','W05']
def byid(rows):return {r['id']:r for r in rows}
def altered(id,**values):return [dict(r,**values) if r['id']==id else r for r in sample['regions']]
def compare(path,expected,history=None,tail=None):
 j=read(path);got=j['regions'];ex=byid(expected)
 ret={'file':rel(path),'count':len(got),'metadata':all(j.get(k)==v for k,v in oracle['expectedMetadata'].items()),'ids':sorted(byid(got))==sorted(ex) and len(got)==len(ex),'integers':all(type(v[k]) is int for v in got for k in ['startMs','endMs']),'records':{r['id']:r['id'] in ex and all(r.get(k)==v for k,v in ex[r['id']].items()) for r in got},'history':[(x['type'],x['id']) for x in j['history']]}
 ret['pass']=ret['metadata'] and ret['ids'] and ret['integers'] and all(ret['records'].values()) and (history is None or history==j['history']) and (not tail or ret['history'][-1:]==[tail])
 return ret
def record_range(r):return [r['startMs'],r['endMs']]
def compare_csv(f):
 with f.open(encoding='utf-8-sig',newline='') as s:
  rr=csv.DictReader(s,strict=True);cols=rr.fieldnames;rows=[{k.lower():v.replace('\r\n','\n').replace('\r','\n') for k,v in r.items()} for r in rr]
 expect=[{k.lower():str(v) for k,v in r.items() if k!='tags'} for r in oracle['H']]
 got=byid(rows)
 matched={r['id']:all(got.get(r['id'],{}).get(k)==v for k,v in r.items()) for r in expect}
 return {'file':rel(f),'header':cols,'rows':rows,'matches':matched,'pass':len(rows)==5 and all(matched.values())}
def assess_drag(folder,code):
 out=[];before=sample['regions']
 for part in ['move','start','end']:
  name=code+'-'+part;trace=read(folder/(name+'-gesture.json'));datafile=folder/(name+'.json')
  prior=byid(before)['R04'];after=read(datafile)['regions'];got=byid(after)['R04']
  geom=trace['geometry'];aft=trace['afterGeometry'];down=trace['down'];up=trace['up']
  scale=lambda g:g['span']/g['rect']['width']
  raw=lambda g,x:g['origin']+(x-g['rect']['x']+g['rect']['scrollLeft'])*scale(g)
  rawmove=raw(aft,up['x'])-raw(geom,down['x']);delta=math.floor(rawmove+.5);eps=math.ceil(scale(aft))
  target=[prior['startMs']+(0 if part=='end' else delta),prior['endMs']+(0 if part=='start' else delta)]
  actual=record_range(got);err=[v-t for v,t in zip(actual,target)]
  inv=(actual[1]-actual[0]==2300) if part=='move' else err[1 if part=='start' else 0]==0
  ev=trace['events'];phone=code!='04'
  trusted=[e for e in ev if e['trusted']]
  events={k:sum(e['type']==k for e in trusted) for k in ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','mousedown','mousemove','mouseup']}
  complete=events['pointerdown']==1 and events['pointerup']==1 and events['pointermove']>1 and events['pointercancel']==0 and down['kind']==up['kind']==('touch' if phone else 'mouse')
  if phone:
   complete=complete and events['touchstart']==events['touchend']==1 and events['touchmove']>=1 and events['touchcancel']==0 and all(len(e['touches'])==(0 if e['type']=='touchend' else 1) for e in ev if e['type'].startswith('touch'))
  else:complete=complete and events['mousedown']==events['mouseup']==1 and events['mousemove']>1
  check=compare(datafile,altered('R04',startMs=got['startMs'],endMs=got['endMs']))
  ok=check['pass'] and complete and inv and max(map(abs,err))<=eps and 0<=actual[0]<actual[1]<=20000 and abs(delta-trace['deltaMs'])<=eps
  out.append(dict(part=part,passCheck=ok,source=rel(folder/(name+'-gesture.json')),native=check,visibleMs=geom['rangeMs'],scroll=geom['view']['scroll'],scrollLeft=geom['rect']['scrollLeft'],zoomMs=geom['span'],width=geom['rect']['width'],releaseWidth=aft['rect']['width'],down=[down['x'],down['y']],release=[up['x'],up['y']],prior=record_range(prior),goal=trace['deltaMs'],snap='無吸附控制或明示固定格線',rawDelta=rawmove,expected=target,actual=actual,errorsMs=err,toleranceMs=eps,exactInvariant=inv,trustedEvents=events,complete=complete))
  before=after
 return out
def inspect(alias):
 data=[];first=[];recover=[];errors=[];downloads=[];details={};corrections=[]
 def result(n,ok,words,sub,additional=[]):
  code=f'{n:02d}';id='SR'+code
  files=[rel(folder/'trace.json')]+[rel(t) for t in sorted(folder.glob(code+'-*'))]+additional
  status='pass' if ok else 'fail'
  details[id]=sub
  item={'id':id,'status':status,'observation':words,'evidence':files,'designatedViewportObservations':[{'viewport':trace['viewport'],'status':status,'observation':words,'evidence':files}],'subchecks':sub}
  data.append(item)
  if not ok:print(alias,id,status,json.dumps(sub,ensure_ascii=False)[:1600])
 def native(name,exp=sample['regions'],**kwargs):return compare(folder/(name+'.json'),exp,**kwargs)
 for width,height in [(1440,900),(390,640),(320,480)]:
  folder=base/(alias+'-'+str(width));trace=read(folder/'trace.json');o=trace['observations']
  print(alias,width,'程式執行',trace['failed'],len(trace['downloads']))
  if trace['failed']:raise ValueError('需核查')
  events=trace['events'];errors.extend(trace['errors']);downloads.extend(rel(folder/f) for f in trace['downloads'])
  visual=here/'visual'/folder.name;vt=read(visual/'trace.json');errors.extend(vt['errors']);downloads.extend(rel(visual/f) for f in vt['downloads'])
  assert not trace['requestsBlocked']
  measures=[e['actual'] for e in events if isinstance(e.get('actual'),dict)]
  assert measures and all(m['css']==[width,height] and m['scale']==1 for m in measures)
  if width==1440:
   u=upgrade['regions'];u1=u[:3]+[sample['regions'][3]]+u[3:];u2=u1[:-1]
   ups=[native('01-starter',u,history=upgrade['history']),native('01-upgraded',u,history=upgrade['history']),native('01-undo-1',u1,history=upgrade['history'][:2]),native('01-undo-2',u2,history=upgrade['history'][:1]),native('01-undo-3',history=[])]
   result(1,all(t['pass'] for t in ups),'原版實際匯入舊工作檔，下載核對後關閉分頁。同源同環境開啟成品，R03 為 9321–10876、R06 在、R04 不在。三次復原依序補回完整 R04、移除 R06、還原 R03。各次下載的紀錄數依序為 5、6、5、5，原始標籤、換行、音訊描述及操作歷史均吻合。',ups)
   bells={}
   for id in ['R02','R03']:
    z=o[id];p=z['plot']['rect'];r=z['r'];clip=float((z.get('clipInset') or '0px').replace('px',''))
    limits=[(r['x']+clip-p['x'])/p['width']*20000,(r['x']+r['width']-clip-p['x'])/p['width']*20000]
    shown=[q['id'] for q in z['rows'] if q['chosen']=='true'];minor=max(abs(a-b) for a,b in zip(oracle['sample'][id],limits))
    ok=shown==[id] and len(z['rows'])==2 and all(byid(sample['regions'])[q['id']]['note'] in q['text'] for q in z['rows']) and minor<=math.ceil(20000/p['width'])
    bells[id]=dict(bounds=limits,selected=shown,rows=z['rows'],matches=ok)
   with wave.open(str(root/alias/'recording.wav'),'rb') as wav:
    pcm=struct.unpack('<160000h',wav.readframes(160000))
    peak=[max(abs(v) for v in pcm[a*8:b*8]) for a,b in [(0,1000),(4200,6100),(6500,9000),(9200,10500),(10500,13500),(19000,20000)]]
   result(2,all(v['matches'] for v in bells.values()),'以 Bell 搜尋只剩 R02、R03。兩次選取分別對應北門 4200–6100、東門 9200–10500，列表註記、識別碼與波形高亮一致。全長波形在 0–1、6.5–9、10.5–13.5 秒與尾段振幅低，兩聲鈴清楚。',dict(bells=bells,pcmPeakQuietBellQuietBellQuietQuiet=peak))
   f,s,p,a=[o['03-'+k] for k in ['full','seek','preview','past']]
   ok=f['end']['paused'] and f['max']>300 and abs(s['end']['timeMs']-4200)<=150 and abs(p['start']-9200)<=150 and abs(p['end']['timeMs']-10500)<=150 and abs(p['last']-10500)<=150 and p['end']['paused'] and a['max']>11000 and abs(a['start']-9200)<=150
   result(3,ok,f"全曲播放後暫停於 {f['end']['timeMs']:.1f} ms，定位 R02 為 {s['end']['timeMs']:.1f} ms。R03 預覽從 {p['start']:.1f} 開始，末次播放樣本 {p['last']:.1f}，停止於 {p['end']['timeMs']:.1f} ms。再次定位 R03 正常播放越過終點至 {a['max']:.1f} ms。",{'normal':f,'seek':s,'preview':p,'past':a,'toleranceMs':150,'sampleEveryMs':30})
  n={1440:4,390:11,320:12}[width];code=f'{n:02d}'
  gestures=assess_drag(folder,code);ok=all(v['passCheck'] for v in gestures)
  ranges='、'.join('–'.join(map(str,v['actual'])) for v in gestures)
  words=('先用 20 秒時間窗涵蓋整次位移。' if width!=1440 and alias=='W11' else '')+f"{'滑鼠' if width==1440 else '單指觸控'}移動 R04、調左端、調右端，時間軸寬 {gestures[0]['width']} px。三次下載依序為 {ranges} ms，對照按下與放開位置，最大偏差 {max(abs(e) for t in gestures for e in t['errorsMs'])} ms，容差 {gestures[0]['toleranceMs']} ms。平移保持 2300 ms，調整時另一端及其餘四筆不動。"
  sub={'gestures':gestures}
  if width!=1440:
   exact=native(code+'-exact',altered('R04',startMs=5073,endMs=10041))
   vals=o['phoneValues'];ok=ok and exact['pass'] and vals['start']=='5073' and vals['end']=='10041'
   words+='觸碰欄位再輸入精確值，送出後重開編輯器與下載檔均為 5073–10041 ms，長 4968 ms。'
   sub.update(exact=exact,editor=vals)
  result(n,ok,words,sub)
  if width!=1440:continue
  wanted=altered('R04',startMs=5073,endMs=10041)
  files=[native('05-'+t,wanted,tail=('edit','R04')) for t in ['valid','invalid-1','invalid-2','invalid-3','invalid-4','reopened']]+[native('05-undone',history=[])]
  attempts=[o['05-invalid-'+str(i)] for i in range(1,5)]
  ok=all(x['pass'] for x in files) and all([int(x['entered']['start']),int(x['entered']['end'])]==pair and x['error'] for x,pair in zip(attempts,oracle['invalidR04']))
  result(5,ok,'R04 送出 5073–10041 ms，接著分開送出 (−1, 10041)、(5073, 5073)、(10201, 10041)、(5073, 20001)。四次顯示錯誤，取消後各次下載皆維持原提交值。關閉分頁再開仍為 5073–10041，一次復原回到 13500–15800 ms。',dict(files=files,invalid=attempts))
  submitted=altered('R03',note='East gate draft 47')
  intent=[native('06-kept'),native('06-resumed',submitted),native('06-cancelled')]
  fields={k:o.get(k) for k in ['filtered','cleared','protected','otherDraft','resumed','cancelled']}
  ok=all(x['pass'] for x in intent) and all([r['id'] for r in fields[k] if r['chosen']=='true']==['R03'] for k in ['filtered','cleared']) and o['otherDraft']['note']=='Near the north gate.' and o['resumed']['note']=='East gate draft 47' and o['cancelled']['note']=='Second bell — east gate.' and (alias=='W05' or o['protected']['note']=='East gate draft 47')
  result(6,ok,'選 R03，搜尋 Bell 再清空仍選中 R03。'+('直接在側欄輸入草稿後切換區段。' if alias=='W05' else '在對話框內切換焦點並捲動，再按關閉保留草稿。')+'R02 註記維持北門，回 R03 找到 East gate draft 47，送出後下載相符。另起樣本輸入 Withdraw this change 再取消，重開仍是東門原文。',dict(files=intent,fields=fields))
  added=read(folder/'07-added.json')
  rail=next(r for r in added['regions'] if r['label']=='Rail')
  before=dict(id=rail['id'],label='Rail',startMs=11231,endMs=12367,note='Platform',tags=[])
  edited=dict(before,note='Platform 2')
  keyboard=[native('07-added',sample['regions']+[before]),native('07-edited',sample['regions']+[edited]),native('07-deleted'),native('07-restored',sample['regions']+[edited])]
  keys=[x for x in events if x['op']=='鍵盤循序移動焦點']
  count=len(keys[0]['trail'])-1
  result(7,all(v['pass'] for v in keyboard) and rail['id'] not in byid(sample['regions']),f"從入口按 {count} 次 Tab 到新增。全程以鍵盤新增 Rail {rail['id']}，11231–12367 ms、Platform，改為 Platform 2 後刪除並復原。四份實際下載依序 6、6、5、6 筆，ID 與 1136 ms 長度一致，原五筆未改。",dict(files=keyboard,tabToAdd=count,focusTargets=[x['target'] for x in keys]))
  h1=native('08-first',oracle['afterUndo'],tail=('edit','R01'));hand=native('08-H',oracle['H'],tail=('edit','R03'))
  result(8,h1['pass'] and hand['pass'] and [t['id'] for t in o['filteredJSON']]==['R02','R03'],'經檔案選擇器開啟提供的 session.json。R01 改成 1237–3429 ms、Opening take.，再單次輸入 R03 兩行註記。Bell 篩選只顯示兩列，下載仍含五筆，毫秒皆為整數，操作記錄最後為 R03，音訊資訊、ID 和標籤完整。',dict(first=h1,H=hand,filter=o['filteredJSON']))
  csvrows=compare_csv(folder/'09-H.csv')
  result(9,csvrows['pass'] and [t['id'] for t in o['filteredCSV']]==['R02','R03'],'維持 Bell 篩選，下載 UTF-8 CSV。用可辨識引號的 CSV 讀取器還原五筆各一次，逐欄比對 ID、名稱、起訖及完整註記。R03 引號、逗號、重音與換行，R04 換行及 R05 特殊文字全數相符。',csvrows)
  continued=[native('10-received',oracle['H']),native('10-undo',oracle['afterUndo']),native('10-continued',oracle['continued']),native('10-again',oracle['continued']),native('10-again-undo',oracle['afterUndo'])]
  redo=native('10-redo',oracle['continued'])
  nextFile=native('10-next',[dict(r,endMs=6260) if r['id']=='R02' else r for r in oracle['continued']])
  if not redo['pass']:
   recovery=native('10-recovered',oracle['continued'])
   recover.append(dict(id='SR10',observation='無可見重做，Ctrl+Shift+Z 與 Ctrl+Y 後仍是已復原內容。重新開啟續編檔，恢復 4153–6254，再成功修改終點至 6260。',evidence=[rel(folder/f) for f in ['10-redo.json','10-recovered.json','10-next.json']]))
  result(10,all(v['pass'] for v in continued),'新環境開啟 H 原檔，一次 Undo 只復原 R03 註記。R01 仍為 1237–3429，R02 改為 4153–6254 ms 後再下載。另一個全新環境開啟續編檔並再復原。'+('可見 Redo 成功回到 4153–6254。' if redo['pass'] else '無可見 Redo，兩種常用重做鍵皆未生效，重新開啟續編檔恢復 4153–6254。')+'再改終點至 6260 可存。重做列為附加觀察。',dict(files=continued,redo=redo,extraEdit=nextFile))
 if alias=='W05':
  other=here/'repeated-touch/W05-320'
  rep=assess_drag(other,'12');result2=compare(other/'12-exact.json',altered('R04',startMs=5073,endMs=10041));extra=read(other/'trace.json');vals=extra['observations']['phoneValues']
  downloads.extend(rel(other/f) for f in extra['downloads']);errors.extend(extra['errors'])
  assert all(x['passCheck'] for x in rep) and result2['pass'] and vals['start']=='5073' and vals['end']=='10041'
  item=next(q for q in data if q['id']=='SR12');item['subchecks']['repeat']={'gestures':rep,'exact':result2,'editor':vals}
  item['evidence'].extend(rel(f) for f in sorted(other.glob('*')))
  msg='首次 320 右端由 143 拖至 159 px，發出 12 個中間點，留下 12 次可信觸控 pointermove、1 次 touchmove、完整起訖及真實 5044–9991 ms。初版分析器要求多次 touchmove，誤將這次完整手勢標為未過。按真實單指路徑與可信事件重查，並重新走完整流程，起終點相同，右端改以減速路徑留下 22 次 pointermove、6 次 touchmove，下載與首次一致。'
  corrections.append({'id':'SR12','observation':msg,'evidence':['core/W05-320/12-end-gesture.json','core/W05-320/12-end.json','repeated-touch/W05-320/12-end-gesture.json','repeated-touch/W05-320/12-end.json','repeated-touch/W05-320/12-exact.json']})
  item['observation']+='右端首次有 12 次觸控指標移動，等距離減速補錄有 22 次。兩輪的下載值與輸入欄一致。'
  item['designatedViewportObservations'][0]['observation']=item['observation']
 if alias=='W33':
  original=['host/first-0'+str(i)+'/result.json' for i in [1,2,3]]+['host/first-0'+str(i)+'/step-5-blocked.png' for i in [1,2,3]]
  first.append(dict(id='visual-5',viewport=[320,480],observation='主持者首試輸入後成 1067010725，第二、三次全選退格後仍為 10670。重走清單快速路徑三次，三次焦點均在 #end，卻選到整個 Edit R03 對話框，退格仍有 10670。快速連點的鉛筆與終點相距約 11 px，瀏覽器記錄到 dblclick。直接再點欄位與逐字退格的第一次恢復未奏效。',evidence=original+['focus/W33-320/list-fast-focus.json','focus/W33-320/list-fast-cleared.png','recovery/W33-320/list-recovery-focus.json','recovery/W33-320/list-recovery-2-focus.json']))
  recover.append(dict(id='visual-5',observation='在受阻的對話框按 Shift+Tab 回到 Start，再按 Tab 回到 End，全選文字變成 10670，兩輪皆能清空再輸入 10725。點選清單各留 330 ms、或直接點波形 R03 和選區旁鉛筆也能完成。四份下載皆保持起點 9401、終點 10725。固定 SR12 的 R04 精確輸入依序點 Start、End，首輪即成功。',evidence=['recovery/W33-320/list-recovery-focus.json','recovery/W33-320/list-recovery-next.json','recovery/W33-320/list-recovery-2-next.json','focus/W33-320/list-relaxed-focus.json','focus/W33-320/list-relaxed-next.json','focus/W33-320/marker-next.json','visual/W33-320/next.json','core/W33-320/12-exact.json']))
  for dirName in ('focus','recovery'):
   other=here/dirName/'W33-320';extra=read(other/'trace.json');errors.extend(extra['errors'])
   for f in extra['downloads']:
    assert compare(other/f,altered('R03',startMs=9401,endMs=10725))['pass']
    downloads.append(rel(other/f))
 if alias in ('W11','W05'):
  first.append(dict(id='SR10-extra',observation='續編檔另開後復原 R02，畫面無 Redo，Ctrl+Shift+Z 和 Ctrl+Y 未恢復此編輯。這是固定項目以外的續用觀察。',evidence=['core/'+alias+'-1440/'+f for f in ['10-again-undo.json','10-shift-z.json','10-redo.json']]))
 if alias=='W11':
  first.append(dict(id='visual-4',viewport=[[390,640],[320,480]],observation='兩種手機接收 R03 的原生檔時，Preview 仍標 R03，主圖卻在 0–5 秒，第一眼只見 R01、R02。',evidence=['visual/W11-390/step-4.png','visual/W11-320/step-4.png']))
  recover.append(dict(id='visual-4',observation='再從列表選 R03，五秒視窗移到第二個 Bell，可繼續修正。',evidence=['visual/W11-390/step-5.png','visual/W11-320/step-5.png','visual/W11-320/next.json']))
 for size in [1440,390,320]:
  vf=here/'visual'/(alias+'-'+str(size))
  assert compare(vf/'sender.json',altered('R03',startMs=9401,endMs=10670))['pass']
  assert compare(vf/'next.json',altered('R03',startMs=9401,endMs=10725))['pass']
 data.sort(key=lambda v:v['id'])
 print(alias,'通過',sum(i['status']=='pass' for i in data),'下載',len(downloads),'瀏覽器錯誤',errors,'復原觀察',recover)
 return dict(alias=alias,checks=data,actualDownloads=downloads,firstFailures=first,recovery=recover,browserErrors=errors,majorDataLoss={'observed':False,'evidence':[]},evaluatorCorrections=corrections)
if __name__=='__main__':
 final=[];env=dict(model='gpt-6.3-astra',reasoning='max',requestedModel='gpt-6.3-astra',requestedReasoning='max',viewports=[[1440,900],[390,640],[320,480]],mobile='Chromium 單指觸控模擬',locale='en-US',deviceScaleFactor=1,serviceWorkers='block',tokens=None,cost=None)
 for a in aliases:
  if (base/(a+'-320')/'trace.json').exists():
   try:final.append(inspect(a))
   except Exception as e:
    import traceback;traceback.print_exc()
 if len(final)==4:
  env['chromium']=read(base/'W29-1440/trace.json')['chromium']
  res=dict(task='sound-regions',group=3,environment=env,products=final,savedAt=utc(),tokens=None,cost=None)
  write(here/os.getenv('REPORT','analysis.json'),res)

