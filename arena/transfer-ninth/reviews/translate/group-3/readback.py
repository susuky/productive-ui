import json,os,re,sys
from pathlib import Path
from datetime import datetime,timezone
load=lambda f:json.loads(Path(f).read_text())
time=lambda:datetime.now(timezone.utc).isoformat()
v=load('visual.json')
keys=['guide.hello','tour.progress','visit.hint','lantern.story','bell.caption']
def audit(d):
 def x(st):
  return load(d/(st+'.json'))
 def seen(st):
  j=x(st);return j['text']+'\n'+j['controls']
 def has(st,*words):
  s=seen(st).lower()
  return all(w.lower() in s for w in words)
 def pr(st,n):
  return has(st,str(n)+' of 20 approved')
 def native(st):
  j=x(st+'-readback')
  return not j['mismatches'] and all(a['match'] for a in j['fields']) and len(j['fields'])==(22 if st.startswith('T09') else 105)
 ev=[json.loads(l) for l in (d/'actions.ndjson').read_text().splitlines()]
 y={}
 def ck(i,*criteria):
  y[i]=[j+1 for j,a in enumerate(criteria) if not a]
 ck('T01',has('T01-original','館員的備註','draft'),has('T01-draft','guide.intro','館員的備註','draft'),any(e['type']=='draft edit' and e['value']=={'text':'館員的備註','focused':True} for e in ev),native("T01-legacy"),native("T01-zh"))
 ck('T02',has('T02-drafts',*keys),x('T02-drafts')['controls'].count('listitem:')==5,has('T02-welcome','guide.hello','Welcome','嗨，{guest}！'),has('T02-editor','Welcome','{guest}','嗨，{guest}！','guest supplies a first name'))
 ck('T03',has('T03-rejection','午安！','Missing','{guest}'),pr('T03-queue',13),not has('T03-queue','嗨，{guest}！'),has('T04-approved','午安，{guest}！'))
 ck('T04',pr('T04-undo',12),has('T04-undo','guide.hello','嗨，{guest}！','draft'),pr('T04-redo',13),has('T04-approved','guide.hello','午安，{guest}！','approved'))
 ck('T05',has('T05-empty','guide.intro','tour.done','card.title'),has('T05-two','guide.intro','tour.done'),pr('T05-two',13),has('T05-drafts','冬港明信片','card.title'),native('T05-saved'),pr('T05-approved',14))
 ck('T06',has('T06-reordered','共 {total} 站，目前第 {index} 站'),pr('T06-approved',15),native('T06-three'))
 ck('T07',pr('T07-clear',14),has('T07-clear','empty','card.title'),has('T07-restored','冬港明信片','approved'),has('T07-temporary','temporary'),has('T07-cancel','燈塔館'),pr('T07-reopened',15),native('T08-catalog'))
 ck('T08',native('T08-catalog'),pr('T08-opened',15),pr('T08-next',16),has('T08-next','港口的三件藏品。'),native('T08-received'))
 ck('T09',native('T09-pack'))
 ck('T10',has('T10-1','午安，Mina！','The keeper lit this lantern for the last ferry home.','紅燈籠'),has('T10-2','冬港明信片','共 3 站，目前第 2 站','紙上的墨與鹽。'),has('T10-3','黃銅鐘','End of tour'),has('T10-back','冬港明信片','共 3 站，目前第 2 站','紙上的墨與鹽。'))
 ck('T11',native('T11-fr'),has('T11-list','guide.hello','Bienvenue, {guest} !'),has('T11-fr-editor','Bienvenue, {guest} !'),not re.search('[\u4e00-\u9fff]',seen('T11-list')+seen('T11-start')))
 c=x('T12-cost')
 checks=[e['value'] for e in c['repeat'] if e['type']=='inspect']
 ck('T12',native('T12-edited'),[e['id'] for e in checks]==keys[:3],all(e['okay'] for e in checks),c['saved']>0,pr('T12-left',15))
 print(d,c['entry'],c['series'],{k:v for k,v in y.items() if v},len([e for e in ev if e['type']=='first interruption']))
 return y
if __name__=='__main__':
 for a in v['actualOrder']:
  for s in v['captureOrder']:
   d=Path('core',a,s)
   if (d/'T12-edited-readback.json').is_file():audit(d)
