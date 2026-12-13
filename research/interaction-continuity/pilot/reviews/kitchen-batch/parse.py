from pathlib import Path
from decimal import Decimal
import csv, json, re
R=Path('review')
load=lambda p:json.loads(p.read_text('utf-8-sig'))
exp=load(Path('kitchen-expectations.json'))
recipes={r['id']:r for r in map(load,[*Path('input/samples').glob('*.json'),Path('lime-egg.json')])}
fields={x['itemId']+'|'+x['unit']:(x['name'],x['variant']) for r in recipes.values() for x in r['ingredients']}
expect=lambda name:{k:Decimal(v) for k,v in exp[name].items()}
def csv_parse(d,name,stage):
 p=d/(name+'.csv')
 with p.open('r',encoding='utf-8-sig',newline='') as f:
  data=list(csv.reader(f,strict=True))
 header=data.pop(0)
 vals={i+'|'+u:Decimal(v) for i,n,r,v,u in data}
 names=all(fields.get(i+'|'+u)==(n,r) for i,n,r,v,u in data)
 ok=header==['itemId','name','variant','quantity','unit'] and len(data)==len(vals) and names and vals==expect(stage)
 return dict(file=str(p.relative_to(R)),ok=ok,header=header,rows=len(data),names=names,values={k:str(v) for k,v in vals.items()})
def show(d,name,stage):
 p=d/(name+'.json')
 data=load(p)
 raw=data['visibleText'].split('下載 CSV')[-1]
 expected=expect(stage)
 checks={}
 for k,q in expected.items():
  n,v=fields[k]
  extra=r'(?:–|[0-9.]+)\s+' if 'P05' in str(d) else ''
  regex=r'(?:^|\n)'+n+r'\s*'+v+r'\s+'+extra+r'([0-9.]+)\s*'+k.split('|')[1]+r'(?=\s|$)'
  obs=re.findall(regex,raw)
  checks[k]=obs
 ok=(len(data['rows'])==len(expected) and all(len(checks[k])==1 and Decimal(checks[k][0])==q for k,q in expected.items()))
 return dict(file=str(p.relative_to(R)),ok=ok,checks=checks,heading=data['heading']['text'],spin=data['spin']['value'],rows=len(data['rows']))
def work(p,back=False,reimport=False):
 obj=load(p)
 src={i:recipes[i] for i in (['egg-rice'] if reimport else recipes)}
 plan={'egg-rice':2} if reimport else {**exp['initialPlan'],**({'egg-rice':3,'lime-egg':1} if back else {})}
 actual={row['id']:row['servings'] for row in obj['plan']}
 active=obj.get('active',obj.get('activeId'))
 full=({r['id']:r for r in obj['recipes']}==src and len(obj['recipes'])==len(src))
 ok=full and plan==actual and len(obj['plan'])==len(plan) and active==('lime-egg' if back else 'egg-rice')
 return dict(file=str(p.relative_to(R)),ok=ok,recipes=full,yields={i['id']:i['servings'] for i in obj['recipes']},active=active,plan=actual)
def enter(d,name):
 o=load(d/(name+'-first.json'))
 return dict(wanted=o['wanted'],original=o['before']['value'],focused=o['tap']['focused'],typed=o['typed']['value'],commit=o['commit']['value'],matched=str(o['wanted'])==o['commit']['value'])
def geometry(d):
 o=load(d/'received.json')
 visible=all(o[k]['inView'] and o[k]['centerHits'] for k in ['heading','spin','plus','minus','csv'])
 ok=visible and o['heading']['text']=='蔥花蛋拌飯' and o['spin']['value']=='1' and o['spin']['enabled'] and o['plus']['enabled']
 moves={r['name']:dict(inView=r['data']['inView'],hit=r['data']['centerHits'],y=r['data']['y'],height=r['data']['height']) for r in load(d/'trace.json') if r['name'] in ['add lime','finish','lime minus','recipe list']}
 return dict(ok=ok,heading=o['heading']['text'],spin=o['spin']['value'],scrollY=o['spin']['scrollY'],y=o['spin']['y'],moves=moves)
def verify(a):
 d=R/'tests'/(a+'-1440x900')
 out={'downloads':[],'screen':[],'work':[],'entry':{},'phone':{}}
 def both(d,n,stage):
  out['downloads'].append(csv_parse(d,n,stage))
  out['screen'].append(show(d,n,stage))
 for name,st in [('initial','initialTotals'),('at-three','eggRiceThree'),('at-one','initialTotals'),('removed','withoutSoup'),('restored','initialTotals')]:both(d,name,st)
 for n in ('reloaded','before-reload','returned'):out['screen'].append(show(d,n,'initialTotals'))
 out['screen'].append(show(d,'switch-three','eggRiceThree'))
 out['work'].append(work(d/'work.json'))
 out['original']=load(d/'original.json')==recipes['egg-rice']
 out['work'].append(work(R/'reimport'/d.name/'reimported-work.json',reimport=True))
 out['entry']['1440x900']=[enter(d,n) for n in ['forward','reverse','switch-input']]
 for w,h in load(Path('state.json'))['viewports'][1:]:
  size=f'{w}x{h}'
  p=R/'tests'/(a+'-'+size)
  q=R/('return-'+size)/d.name
  out['phone'][size]=geometry(p)
  out['entry'][size]=[enter(p,n) for n in ['forward','reverse','after-mode']]
  for name,st in [('received','initialTotals'),('mode-return','initialTotals'),('after-mode-three','eggRiceThree')]:out['screen'].append(show(p,name,st))
  for n,st in [('at-three','eggRiceThree'),('at-one','initialTotals'),('receiving','receiving'),('reopened','receiving')]:both(p,n,st)
  out['work'].extend([work(p/'return-work.json',back=True),work(q/'desktop-return.json',back=True)])
  both(q,'desktop-received','receiving')
 out['errors']=[x['file'] for cat in ['downloads','screen','work'] for x in out[cat] if not x['ok']]
 out['firstInputErrors']=sum(not x['matched'] for cases in out['entry'].values() for x in cases)
 return out
if __name__=='__main__':
 for a in ('P05','P01'):
  out=verify(a)
  (R/(a+'-analysis.json')).write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n')
  print(a, 'csv',len(out['downloads']),'screens',len(out['screen']),'work',len(out['work']),'original',out['original'],'errors',out['errors'],'firstInputErrors',out['firstInputErrors'])
  for k,v in out['phone'].items():print(k,v)

