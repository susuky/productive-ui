import csv,datetime,glob,json,os,pathlib,sys
from pathlib import Path
base=Path(__file__).resolve().parent
D=Path(sys.argv[1]) if len(sys.argv)>1 else None
G=Path(sys.argv[2]) if len(sys.argv)>2 else base/'guide'
P=Path(sys.argv[3]) if len(sys.argv)>3 else base/'practice'
def load(f):return json.loads(f.read_text())
def get(s,w):return (D or (base/('run3' if s=='U05' else 'run2')))/f'{s}-{w}'
def overlap(rows):
 def minute(t):h,m=t.split(':');return 60*int(h)+int(m)
 return [(a['id'],b['id'],v,delta) for i,a in enumerate(rows) for b in rows[i+1:] for v in a['volunteers'] if v in b['volunteers'] and (delta:=minute(min(a['end'],b['end']))-minute(max(a['start'],b['start'])))>0]
def mins(t):return datetime.datetime.strptime(t,'%H:%M').strftime('%-I:%M %p')
def csv_matches(f,rows):
 with f.open(encoding='utf-8-sig',newline='') as stream:entries=list(csv.DictReader(stream))
 def check(row):
  item=[e for e in entries if e['Session']==row['title']]
  if len(item)!=1:return False
  e=item[0]
  return e['Date']=='2026-12-05' and e['Start']==row['start'] and e['End']==row['end'] and e['Workbench']==row['station'] and e['Volunteers']=='; '.join(names[v] for v in row['volunteers']) and e['Notes']==row['notes'] and bool(e['Overlaps'])==any(row['id'] in x[:2] for x in overlap(rows))
 return len(entries)==len(rows)==6 and all(map(check,rows))
def html_matches(f,rows):
 text=load(f)['accessibility'].split('- article:')[1:]
 def check(row):
  return any(all(str(s).replace('\n',' ') in a for s in [row['title'],row['station'],row['notes'],mins(row['start'])+'–'+mins(row['end']),*[names[v] for v in row['volunteers']]]) for a in text)
 return len(text)==len(rows)==6 and all(map(check,rows))
names={'p1':'Priya Shah','p2':'Tom Bennett','p3':'Marta Silva','p4':'Elliot Green'}
start=load(get('original',1440)/'initial.json')
a=start['sessions'];b=[dict(x,start='11:30',end='12:45') if x['id']=='s1' else x for x in a]
draft=a[1]['notes']+'\n請 Priya 在交班前核對針線盒，留給下一班。'
c=[dict(x,notes=draft+' 已完成，交給 Marta。') if x['id']=='s2' else x for x in b]
results={}
for site in ['original','U02','U05','U07']:
 for w in [1440,390,320]:
  root=get(site,w)
  J=lambda n:load(root/(n+'.json'))
  ini,tr,fin,u1,u2=[J(n) for n in ('initial','transfer','finished','undo-note','undo-move')]
  flow=J('flow')
  views={f['stage']:f for f in flow if 'stage' in f}
  checks={
   'initialSixHistory':ini==start and len(a)==6,
   'volunteerNames':all(n in J('01-home')['accessibility'] for n in names.values()),
   'beforeOverlap':overlap(a)==[('s1','s2','p1',45),('s4','s5','p4',15)] and 'Overlaps 2' in J('01-home')['accessibility'],
   'afterOverlap':overlap(tr['sessions'])==[('s4','s5','p4',15)] and 'Overlaps 1' in J('05-saved')['accessibility'],
   'moveIsolated':tr['sessions']==b,
   'draftAndFilter':tr['noteDrafts']==[['s2',draft]] and tr['view']['volunteer']=='p1' and views['07-reload']['filter']=='p1' and views.get('09-confirmed',views['08-opened'])['filter']=='p1' and any(f.get('asExpected') for f in flow),
   'savedNote':fin['sessions']==c and fin['noteDrafts']==[],
   'undoNote':u1['sessions']==b,
   'undoMove':u2['sessions']==a and 'Overlaps 2' in J('15-recovered')['accessibility'] and len(views['15-recovered']['sessions'])==6,
   'history':all(state['history']==start['history']+extra for state,extra in [(tr,[a]),(fin,[a,b]),(u1,[a]),(u2,[])]),
   'csvBefore':csv_matches(root/'draft.csv',b),'csvAfter':csv_matches(root/'final.csv',c),
   'htmlBefore':html_matches(root/'16-standalone-draft.json',b),'htmlAfter':html_matches(root/'16-standalone-final.json',c),
   'eventsClear':not J('events')
  }
  name=root.name
  if site!='original':
   g=G/name
   checks.update(startingExample=load(g/'sample.json')==start,guideFits=load(g/'guide.json')['dimensions'][2]==w)
   if w==320:
    p=P/name
    h=load(g/'handover.json')
    checks.update(covered=len(h['sessions'])==6 and all(z['volunteers'] for z in h['sessions']) and not overlap(h['sessions']),exampleDraft=len(h['noteDrafts'])==1)
    if (g/'rota.csv').exists():
     example=h['sessions']
     if site=='U07' and not os.environ.get('PRECHECK'):
      example=load(base.parent/site/'evidence/phone-b-finished.json')['sessions']
      checks['exampleHtml']=html_matches(p/'rota.json',example)
      checks['exampleFinished']=example[-1]['notes'].startswith(h['noteDrafts'][0][1]) and example[:-1]==h['sessions'][:-1]
     checks['exampleCsv']=csv_matches(g/'rota.csv',example)
    if (p/'handover-finished.json').exists():
     hc=load(p/'handover-finished.json')
     checks.update(sampleImport=load(p/'sample-loaded.json')==start,handoverImport=load(p/'handover-loaded.json')==h,handedOff=not hc['noteDrafts'] and any(z['notes']==h['noteDrafts'][0][1]+' Box checked.' for z in hc['sessions']),guideMatches=all((z['id'],z['start'],z['end'],z['volunteers'])==(y['id'],y['start'],y['end'],y['volunteers']) for z,y in zip(load(p/'cleared.json')['sessions'],h['sessions'])))
  result={'evidence':str(root.relative_to(base)) if root.is_relative_to(base) else str(root),'checks':checks,'overlapsMinutesBefore':overlap(a),'overlapsMinutesAfter':overlap(tr['sessions']),'historySizes':[len(x['history']) for x in [ini,tr,fin,u1,u2]],'wideViews':{key:f['viewport'] for key,f in views.items() if f['viewport'][2]>f['viewport'][0]}}
  results[name]=result
  print(name, [k for k,v in checks.items() if not v],result['wideViews'])
out=base/(os.environ.get('OUT','verification.json'))
out.write_text(json.dumps(results,indent=2,ensure_ascii=False)+'\n')
