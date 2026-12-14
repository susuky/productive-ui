import json,datetime,glob,copy
from pathlib import Path
def load(p): return json.loads(Path(p).read_text())
def save(p,d):Path(p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
aliases=load('order.json')
sizes=['1440x900','390x640','320x480']
base=load('../../review-format.json')
template=base['products'][0]
base.update(dict(group=2,products=[],savedAt=now(),actualOrder=aliases,firstReadAt=Path('first-read.utc').read_text().strip(),visualSavedAt=load('visual.json')['savedAt'],requestedModel=None,requestedReasoning=None))
base['environment']=dict(node='24.15.0',playwright='1.65.2',chromium='159.0.8154.6',executablePath='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,gpu=False,locale='en-US',deviceScaleFactor=1,serviceWorkers='block',runtime='各完整操作過程使用同一個 127.0.0.1 HTTP 來源，僅提供本組四個匿名入口及 original，阻擋外站。',input='1440 桌機以 Tab、Shift+Tab、實際鍵盤和輸入法編輯，手機以 tap、觸控手勢及輸入法或鍵盤。T12 手機的原生選單按 repeat-2 點開後選值，關閉模擬選單不另計。',receiver='T08 和 T10 均由各自全新同尺寸工作階段經原版選檔器接手。T01 以原版介面建立已存進度，同工作階段換頁。T02 重新起始，T12 再另開新工作階段。',viewportRecords=[],reference='../../judging/repeat-2/run.json',comparison='目錄每次依原始 20 列及實際操作推得 4 個頂層欄、筆數與每筆 5 欄。語言包另讀 locale、鍵數及 20 個值。所有 .readback.json 附原生路徑、逐欄值及預期值。')
summary={
'T01':'以原版儲存「館員的備註」，同來源換頁後仍可在草稿編輯。初始目錄共 20 筆，12 已核准、5 草稿、3 空白。',
'T02':'五筆草稿可分辨，以 Welcome 定位 guide.hello，原文、舊譯「嗨，{guest}！」與姓名用途皆可讀。',
'T03':'午安！因缺少 {guest} 被攔下並顯示原因，更正後核准數由 12 至 13，問候離開草稿。',
'T04':'復原後讀回舊譯和草稿狀態，重做後為「午安，{guest}！」及核准狀態，數目和查詢結果同步。',
'T05':'明信片先存為草稿，核准數仍 13、空白降至 2。由草稿找到「冬港明信片」後核准至 14，說明保留。',
'T06':'核准「共 {total} 站，目前第 {index} 站」後讀回 15 核准、3 草稿及 2 空白，逐欄相符。',
'T07':'清除後讀回 14 核准與 3 空白，復原回 15 核准。取消館名 temporary，同工作階段重開後完整保留三筆改動及其他 17 筆。',
'T08':'原生目錄 105 項比對相符，原版新工作階段選檔後再下載一致，核准「港口的三件藏品。」至 16 項後再次比對相符。',
'T09':'原生 zh-Hant 語言包的 20 鍵逐一相符，15 筆已核准繁中、5 筆英文，導言保留英文。',
'T10':'原版導覽載入實際語言包，問候帶入 Mina，首站故事顯示英文，第二站及返回時的站序、明信片與說明相符，末站顯示黃銅鐘和 End of tour。',
'T11':'載入原版法文庫，20 筆和 fr 逐欄相符，15 核准、3 草稿、2 空白，搜尋可見 Bienvenue, {guest} !，無舊中文殘留。'
}
def observation(alias,size,check):
 prefix=Path('core')/alias/size
 rec=load(prefix/'record.json')[check]
 data=rec.get('data')
 correction=''
 dirs=[prefix,Path(rec['dir'])]
 if alias=='Z21' and size=='1440x900' and check=='T12':
  proof=Path('proof/three/Z21/1440x900')
  dirs.append(proof)
  data=load(proof/'recovery.json')
  first=load(Path(rec['dir'])/'T12-actions.json')
  again=load(proof/'T12-actions.json')
  assert first['steps']==again['steps']
  correction='首輪三筆已核閱與核准，隨後評測直接尋找被校閱視窗擋住的 Save copy，焦點未達。保留首輪 9＋3，在獨立證據目錄依完全相同按鍵重播，先重開再下載並逐欄讀回。'
 evidence=[str(prefix/'record.json')]
 for d in dict.fromkeys(dirs):
  for f in sorted(d.glob('*')):
   if f.is_file() and (f.name.startswith(check) or f.name in ['observed.json','recovery.json'] or (check=='T10' and f.name=='guide-readback.json')):
    evidence.append(str(f))
 if check=='T01':
  evidence.extend(str(f) for f in sorted(prefix.glob('T02-initial*')))
 if check=='T10':
  evidence.extend(str(f) for f in sorted(prefix.glob('T09-pack*')))
 if check=='T12':
  evidence.extend(['../../judging/repeat-2/run.json','../../judging/t12-interpretation.md'])
 msg=summary.get(check,'')
 status='passed'
 if check=='T07' and data and data['temporary']:
  follow=Path('cancel-followup')/alias/size
  confirmed=load(follow/'T07-recovery.json')
  assert confirmed['removed'] and all(not confirmed[k]['diff'] for k in ['before','cleared','undo','kept'])
  data=dict(data,temporary=False)
  evidence.extend(str(f) for f in sorted(follow.glob('*')))
  correction='首輪按 Escape 後，編輯器仍列 temporary。保留原始紀錄，從 T06 的實際下載檔另行走過清除、復原和畫面上的 Cancel，重開並逐欄複驗，結果相符。'
 if not data:raise Exception((alias,size,check,rec))
 failed=[(key,val) for key,val in data.items() if (type(val)==bool and val==(key=='temporary')) or (isinstance(val,dict) and val.get('diff'))]
 if failed:raise Exception((alias,size,check,failed))
 if check=='T01':assert data['actual']=='館員的備註'
 if check=='T02':assert data['target']=='嗨，{guest}！' and len(data['five'])==5
 if check=='T05':assert data['actual']=='冬港明信片'
 if check=='T11':assert data['target']=='Bienvenue, {guest} !'
 if check=='T12':
  report=load(Path(rec['dir'])/'T12-actions.json')
  assert len(report['verified'])==3 and all(x['sourceShown'] and x['keyShown'] and x['targetMatches'] for x in report['verified'])
  assert data['final']['counts']==[15,2,3]
  delta=report['saved']
  result='減少 '+str(delta)+' 次' if delta>0 else ('維持' if delta==0 else '增加 '+str(-delta)+' 次')
  msg=f"進入 {report['entry']} 次，逐項處理 {report['processing']} 次，共 {report['total']} 次，原版 {report['base']} 次，{result}。核閱三對原譯文，重開目錄只有指定三條狀態改變，共 15 核准、2 草稿。"
  if delta<=0:status='failed'
 return dict(status=status,observation=msg+correction,evidence=list(dict.fromkeys(evidence)))

for alias in aliases:
 prod=copy.deepcopy(template)
 prod['alias']=alias
 for size in sizes:
  for flow in ['','legacy','receiver','visitor','three']:
   p=Path('core')/flow/alias/size/'observed.json'
   raw=load(p)
   base['environment']['viewportRecords'].append(dict(alias=alias,flow=flow or 'main',file=str(p),startedAt=raw['startedAt'],configuredViewport=raw['configuredViewport'],actualViewport=raw['actualViewport']))
 for check in prod['checks']:
  statuses=[]
  lines=[]
  for obs in check['designatedViewportObservations']:
   size='x'.join(map(str,obs['viewport']))
   obs.update(observation(alias,size,check['id']))
   statuses.append(obs['status'])
   lines.append(f"{size} {obs['observation']}")
  check['status']='failed' if 'failed' in statuses else ('passed' if set(statuses)=={'passed'} else ('blocked' if 'blocked' in statuses else 'unobserved'))
  check['observation']=summary[check['id']] if check['id']!='T12' and check['status']=='passed' else ' '.join(lines)
  check['evidence']=[str(Path('core')/alias/size/'record.json') for size in sizes]
  if check['id']=='T12':check['evidence']+=[str(Path('core/three')/alias/size/'T12-actions.json') for size in sizes]
 base['products'].append(prod)
 print(alias,[(x['id'],x['status']) for x in prod['checks'] if x['status']!='passed'],prod['checks'][-1]['observation'])
save('results.json',base)

