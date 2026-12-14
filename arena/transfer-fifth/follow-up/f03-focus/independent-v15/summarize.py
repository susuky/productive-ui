from pathlib import Path
import json,sys
from xml.etree import ElementTree as ET
base=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.')
replay=base!=Path('.')
sizes=(1440,390,320)
controls={
 'first':['documents','units','focus','fast','timeline'],
 'revised':['mixed','spinner','identity','ime-Control','ime-Meta','glyphs','text-bank','text-moss','text-trail','drawing','input-Control','input-Meta'],
 'extended':['visible','unitmatrix']
}
def load(p):
 return json.loads(p.read_text())
def path_for(group,w,case):
 if case=='unitmatrix' and (w!=1440 or replay):
  group='serial'
 elif replay and group in controls:
  group='main'
 return base/group/str(w)/case/'run.json'
def summary(p):
 data=load(p)
 wrong=[c for c in data['checks'] if not c['ok']]
 downloads=[]
 for d in data['downloads']:
  ext='.json' if d['orig'].lower().endswith('.json') else '.svg'
  file=p.parent/(d['n']+ext)
  detail={'path':str(file.relative_to(base)),'name':d['orig']}
  if ext=='.svg':
   doc=ET.parse(file).getroot()
   ids=[x.get('id') for x in doc.iter() if x.get('id')]
   detail.update(size=[doc.get('width'),doc.get('height')],xml=doc.tag=='{http://www.w3.org/2000/svg}svg',unique=len(ids)==len(set(ids)))
  else:
   detail.update(json=load(file))
  downloads.append(detail)
 return {'path':str(p.relative_to(base)),'checks':len(data['checks']),'failed':wrong,'errors':data['errors'],'downloads':downloads}
def contrast(p):
 data=load(p)
 return {'path':str(p.relative_to(base)),'rows':[e['row'] for e in data['events'] if isinstance(e,dict) and 'row' in e],'controls':[e for e in data['events'] if isinstance(e,dict) and 'control' in e], 'errors':data['errors']}
output={'entry':'reviewed-v15/site/index.html','initial':'preliminary.md','locale':'en-US','dpr':1,'source_files':678,'screens':{},'issues':[]}
for width in sizes:
 panel={'core':{},'comparison':{},'supplement':{}}
 if (base/('main' if replay else 'first')).exists():
  for group,cases in controls.items():
   for case in cases:
    p=path_for(group,width,case)
    panel['core'][case]=summary(p)
  for case in ['drafts','invalid']:
   p=path_for('supplement' if replay else 'revised',width,case)
   panel['supplement'][case]=summary(p)
 for product in ('v15','original'):
  p=base/('comparison-'+product)/str(width)/'compare'/'run.json'
  panel['comparison'][product]=contrast(p)
 v=panel['comparison']['v15']['rows']
 old=panel['comparison']['original']['rows']
 if len(v)<11 or len(old)<11:
  output['issues'].append({'width':width,'reason':'對照流程中斷'})
 elif float(v[3]['attr']['width'])<0:
  output['issues'].append({'width':width,'reason':'合法 0.5px 草稿按下方向鍵產生負寬，向下按鈕在同一草稿停用','v15':v[3]['serial'],'upstream':old[3]['serial'],'evidence':'comparison-v15/'+str(width)+'/compare/cmp-3.svg'})
 for case,item in panel['core'].items():
  if item['failed'] or item['errors']:
   output['issues'].append({'width':width,'reason':case+' 有未通過項目'})
 output['screens'][str(width)]=panel
px=base/('main' if replay else 'extended')/'pixels.json'
if px.exists():
 output['pixels']=load(px)
 if not all(e['ok'] for e in output['pixels']): output['issues'].append({'reason':'渲染像素未通過'})
runs=[r for s in output['screens'].values() for r in s['core'].values()]
downloads=[f for r in runs for f in r['downloads']]
output['coreCounts']={'cases':len(runs),'checks':sum(r['checks'] for r in runs),'failed':sum(len(r['failed']) for r in runs),'errors':sum(len(r['errors']) for r in runs),'svg':sum('xml'in f for f in downloads),'json':sum('json'in f for f in downloads)}
output['verdict']='FAIL' if output['issues'] else 'PASS'
if not replay:
 output['classification']={'阻斷':'合法小數單位草稿經鍵盤數值箭頭產生負寬度。','上游已有':'直接輸入 0，以及一次貼上負值，均會儲存這些寬度。','待區分':'外層矩形寬高沒有明列 min，內部 Elix 的 min=1 限制按鈕。0.5px 直接提交可呈現。','額外精度':'單位轉換顯示兩位小數，19.625px 加一成 20.63。未把第三位精度當成驗收條件。','首次結果':'first/、extended/、upstream/ 和 sides-*/ 保留原始輸出與驅動失敗。各項歸類見 review.md。'}
(base/'results.json').write_text(json.dumps(output,indent=2,ensure_ascii=False)+'\n')
print(output['verdict'],output['coreCounts']);print(output['issues'])

