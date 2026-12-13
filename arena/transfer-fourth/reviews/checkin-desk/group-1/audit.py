from pathlib import Path
import json, csv, datetime, copy, os
here=Path(__file__).resolve().parent
os.chdir(os.environ.get('REVIEW_RUN', here))
def read(f): return json.loads(Path(f).read_text(encoding='utf-8-sig'))
def save(f,v): Path(f).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
def utc():return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
tasks=read(here/'../../checks.json')['checks']
aliases=[e['alias'] for group in read(here/'../../comparison.json')['groups'] if group['group']==1 for e in group['entries']]
dimensions=['%sx%s'%tuple(d) for d in read(here/'../../review.json')['viewports']]
sample=read(here/'../../original/samples/evening.json')
originalnote=sample['attendees'][10]['notes']
editnote='已到場，2 人\n請備字幕'
correction='已到場，3 人\n已備字幕'
headers=['id','name','organization','session','ticket','checkedIn','notes']
def expected(tag):
 s=copy.deepcopy(sample)
 def select(n):s['selectedId']=s['attendees'][n-1]['id']
 def update(n,note):
  person=s['attendees'][n-1]
  s['undo']={'id':person['id'],'previous':{k:person[k]for k in ('checkedIn','notes')}}
  person.update(checkedIn=True,notes=note)
  select(n)
 if tag in ['01-before','01-after','01-upgrade','02-entered','02-immediate','03-restored']:return s
 if tag=='03-undone':
  s['attendees'][11].update(checkedIn=False,notes='');s['undo']=None;return s
 if tag.startswith('04-') or tag.startswith('05-'):
  session='下午' if tag in ['04-five','04-jordan','04-harbor'] else 'all'
  status='waiting' if tag in ['04-five','04-jordan','04-harbor','04-all-sessions'] else 'all'
  query={'04-five':'','04-jordan':'Jordan','04-both':'Jordan','05-open':'李佳怡','05-duplicate':'李佳怡'}.get(tag,'hARboR')
  s['filters'].update(session=session,status=status,query=query)
  return s
 s['undo']=None
 if tag=='06-undone':return s
 update(11,editnote)
 if tag in ['06-first','06-redone']:return s
 s['undo']=None
 if tag.startswith('07-'):
  select(9);s['filters']['query']='C109'
  if tag=='07-saved':update(9,'已領證件')
  return s
 if tag=='08-data':
  s['filters']['status']='done';select(9);return s
 if tag in ['09-handoff','09-complete','09-original-undo']:
  if tag=='09-original-undo':select(9)
  return s
 update(11,correction)
 if tag=='10-saved':return s
 s['undo']=None;s['filters']['query']='C114';select(14)
 if tag in ['11-saved','12-next']:update(14,'補發票卡')
 elif tag not in ['11-return','12-complete']:raise ValueError(tag)
 return s
def differences(expect,actual,key=''):
 if type(expect)!=type(actual):
  if type(expect)in [int,float] and type(actual)in [int,float] and expect==actual:return []
  return [{'field':key,'expected':expect,'actual':actual}]
 if isinstance(expect,dict):
  b=[]
  for k in dict.fromkeys([*expect,*actual]):
   if k not in expect or k not in actual:b.append({'field':key+'.'+k,'expected':expect.get(k,'<missing>'),'actual':actual.get(k,'<missing>')})
   else:b+=differences(expect[k],actual[k],key+'.'+k)
  return b
 if isinstance(expect,list):
  b=[] if len(expect)==len(actual) else [{'field':key+'.length','expected':len(expect),'actual':len(actual)}]
  for i,(e,a) in enumerate(zip(expect,actual)):b+=differences(e,a,key+'['+str(i)+']')
  return b
 return [] if expect==actual else [{'field':key,'expected':expect,'actual':actual}]
def auditjson(p,tag):
 j=read(p);e=expected(tag);diff=differences(e,j)
 return {'phase':tag,'orderedIds':[i['id']for i in j['attendees']],'event':j['event'],'filters':j['filters'],'selectedId':j['selectedId'],'undo':j['undo'],'changedAttendees':{a['id']:{k:a[k]for k in ('checkedIn','notes')} for a,b in zip(j['attendees'],sample['attendees']) if a!=b},'differences':diff}
def auditcsv(p,tag):
 target={'08-list':('09-handoff',[8,11,12]),'09-list':('09-handoff',range(8,15)),'12-list':('11-return',[14])}[tag]
 e=expected(target[0]);exp=[headers]
 for i in target[1]:
  person=e['attendees'][i-1]
  exp.append([str(person[k]).lower() if k=='checkedIn' else person[k] for k in headers])
 with p.open(encoding='utf-8-sig',newline='') as f:rows=list(csv.reader(f,strict=True))
 return {'phase':tag,'rows':rows,'differences':differences(exp,rows,'rows')}
def parse():
 files={}
 for p in sorted(Path('.').glob('**/native/*/*')):
  if p.parts[0]=='replays':continue
  try:
   tag=p.parent.name;files[str(p)]=auditjson(p,tag) if p.suffix=='.json' else auditcsv(p,tag)
  except Exception as ex:files[str(p)]={'differences':[{'parseError':str(ex)}]}
 save('native-comparisons.json',{'checkedAt':utc(),'data':'../../original/samples/evening.json','nativeFiles':len(files),'files':files})
 invalid={p:v['differences']for p,v in files.items()if v['differences']}
 print('native downloads',len(files),'differences',len(invalid));print(list(invalid.items())[:5])
 return files
if __name__=='__main__':parse()
