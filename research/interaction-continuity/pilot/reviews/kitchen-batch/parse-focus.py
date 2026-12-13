from parse import *
def verify_extra(a):
 records=[]
 for p in [*sorted((R/'selection').glob(a+'-*')),R/'desk-confirm'/(a+'-1440x900')]:
  events=load(p/'trace.json')
  for ev in events:
   name=ev['name']
   data=ev['data']
   if 'commit' not in data:continue
   actual=int(data['commit']['value'])
   wanted=data.get('v',1 if name in ('reverse','set-one','reset') else 3)
   plan={**exp['initialPlan'],'egg-rice':actual}
   sums={}
   for i,v in plan.items():
    rec=recipes[i]
    for row in rec['ingredients']:
     key=row['itemId']+'|'+row['unit']
     sums[key]=sums.get(key,Decimal(0))+Decimal(str(row['quantity']))*v/rec['servings']
   exp['observed']=sums
   result=csv_parse(p,name,'observed')
   records.append(dict(file=result['file'],validCSV=result['ok'],wanted=wanted,observed=actual,matched=actual==wanted,focus=data['focus']['focus'],selected=data['focus']['selection'],beforeTyping=data['beforeTyping']['selection'],rice=result['values']['rice-white|g']))
 return records
for a in ('P05','P01'):
 records=verify_extra(a)
 print(a,len(records),'CSV error',sum(not x['validCSV'] for x in records),'direct miss',[(x['file'],x['observed'],x['rice']) for x in records if not x['matched']])
 (R/(a+'-focus.json')).write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
 for p in (R/'selection').glob(a+'-320x*'):
  print(p,[(x['name'],x['data']['centerHits'],x['data']['y'],x['data']['scrolls']) for x in load(p/'trace.json') if x['name'].startswith('lime ')])

