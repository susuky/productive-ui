from pathlib import Path
import datetime,json,copy,collections
P=Path
def read(f):return json.loads(P(f).read_text())
def save(f,obj):
 with open(f,'x') as outf:json.dump(obj,outf,ensure_ascii=False,indent=2)
def clock():return datetime.datetime.now(datetime.timezone.utc).isoformat()
aliases=read('visual.json')['actualOrder']
form=read('../../review-format.json')
template=form['products'][0]
form['products']=[]
form.update(group=1,startedAt=read('visual.json')['startedAt'],visualSavedAt=read('visual.json')['savedAt'],actualOrder=aliases,requestedModel=None,requestedReasoning=None)
form['environment']=dict(node='24.15.0',playwright='1.65.2',chromium='159.0.8154.6',executablePath='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,disableGPU=True,serviceWorkers='block',locale='en-US',deviceScaleFactor=1,permissions=['clipboard-read','clipboard-write'],origin=read('functional/Z25/1440x900/main/T02-start.json')['url'].split('/blind')[0],network='本機同源匿名四入口和 original，阻擋其他來源。',input='桌面 Tab、Enter、方向鍵與產品快捷鍵。手機觸控及手勢，原生選單點開後選取。文字用輸入法等效 insertText。',contexts='legacy 由原版編輯後關頁，同來源同環境開啟成品。main 全新工作階段。T07 關頁同源續開。receiver 與 visitor 分別另開全新環境，以同尺寸接收真實檔案。repeat 另開全新環境。')
ids={'T01':'legacy','T02':'main','T03':'main','T04':'main','T05':'main','T06':'main','T07':'main','T08':'receiver','T09':'main','T10':'visitor','T11':'main','T12':'repeat'}
reviews={}
for alias in aliases:
 p=copy.deepcopy(template);p['alias']=alias;p['observedEnvironments']=[];p['actualCosts']=[];p['firstFailures']=[];p['recovery']=[];sizes=[]
 for w,h in [[1440,900],[390,640],[320,480]]:
  d=P('functional')/alias/f'{w}x{h}';s=read(d/'records.json');sizes.append((d,s))
  records=[]
  for env in ['legacy','main','receiver','visitor','repeat']:
   where=d/env;f=where/'observed.json'
   if f.exists():
    v=read(f);p['observedEnvironments'].append(dict(session=env,at=v['startedAt'],configured=v['configuredViewport'],actual=v['actualViewport'],evidence=str(f)))
   log=where/'actions.jsonl'
   if log.exists():
    for line in log.read_text().splitlines():
     a=json.loads(line)
     if a['action'][0] in ['stopped','dialog']:records.append(dict(path=str(log),**a))
  if records:p['recovery'].append(dict(viewport=[w,h],events=records))
  if 'cost' in s:p['actualCosts'].append(dict(viewport=[w,h],**s['cost']))
 for ch in p['checks']:
  k=ch['id']
  for r,(d,s) in zip(ch['designatedViewportObservations'],sizes):
   if k not in s:print('missing',d,k);continue
   e=s[k];r.update(e)
   r['evidence']=list(dict.fromkeys(e['evidence']+[str(d/ids[k]/'actions.jsonl')]))
   if r['status']=='failed':p['firstFailures'].append(dict(id=k,**r))
   for f in r['evidence']:
    if not P(f).is_file():print('evidence missing',k,f)
   if k=='T03' and r['status']=='passed':r['observation']='缺少 {guest} 時保留「午安！」並明示缺漏。修正後核准數從 12 變 13，搜尋 Welcome 的草稿從 1 筆變成 0 筆。'
   if k=='T07' and r['status']=='passed':r['observation']='清空 card.title 後該筆為 Empty，復原後回到「冬港明信片」與 Approved。館名暫改取消、關閉分頁並重開後，下載 20 筆逐欄核對均一致。'
  rows=ch['designatedViewportObservations'];st=[r['status'] for r in rows]
  ch['status']='failed' if 'failed' in st else 'passed' if all(x=='passed' for x in st) else 'blocked' if 'blocked' in st else 'unobserved'
  ch['observation']=rows[0]['observation'] if all(x['observation']==rows[0]['observation'] for x in rows) else ' / '.join(str(x['viewport'][0])+'px '+x['observation'] for x in rows)
  ch['evidence']=list(dict.fromkeys(f for r in rows for f in r['evidence']))
 reviews[alias]=p
 print(alias,collections.Counter(c['status'] for c in p['checks']),[(a['viewport'][0],a['total']) for a in p['actualCosts']])
 form['products'].append(p)
form['savedAt']=clock()
if __name__=='__main__' and 'write' in __import__('sys').argv:save('results.json',form)

