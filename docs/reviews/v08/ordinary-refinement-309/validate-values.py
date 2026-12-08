from pathlib import Path
import json,base64
from urllib.parse import unquote_to_bytes
E=Path('evidence/v08/ordinary-refinement-309')
idx=json.loads((E/'native-index.json').read_text())
expected=json.loads((E/'new-work-expected.json').read_text())
mediafiles=json.loads((E/'new-media-sources.json').read_text())
apps=['stillwork','borrowed','morrow','manri','frame','bookshop']
fresh={k:json.loads(Path(idx[k+'Fresh']['filePath']).read_text()) for k in apps}
final={k:json.loads(Path(idx[k+'Final']['filePath']).read_text()) for k in apps}
checks=[];media_checks=[]
def scalar_count(value):
 if isinstance(value,dict):return sum(scalar_count(x) for x in value.values())
 if isinstance(value,list):return sum(scalar_count(x) for x in value)
 return 1
def check(name,actual,wanted):
 r={'check':name,'passed':actual==wanted,'valuesCompared':scalar_count(wanted)}
 if actual!=wanted:r.update(expected=wanted,actual=actual)
 checks.append(r)
def payload(s):
 head,body=s.split(',',1)
 return base64.b64decode(body) if ';base64' in head else unquote_to_bytes(body)
def mediawalk(v,p=''):
 out=[]
 if isinstance(v,dict):
  for k,x in v.items():out.extend(mediawalk(x,p+'/'+k))
 elif isinstance(v,list):
  for i,x in enumerate(v):out.extend(mediawalk(x,p+'/'+str(i)))
 elif isinstance(v,str) and v.startswith('data:image/'):out.append((p,payload(v)))
 return out
def originals(name,before,after,key='id'):
 for r in before:
  a=next((x for x in after if x.get(key)==r.get(key)),None)
  check(name+'/'+str(r.get(key)),a,r)
  if a is not None:
   bmed,amed=mediawalk(r),dict(mediawalk(a))
   for path,raw in bmed:
    got=amed.get(path,b'')
    media_checks.append({'field':name+'/'+str(r.get(key))+path,'source':'full original input carried by fresh native workspace','expectedBytes':len(raw),'actualBytes':len(got),'directBytesEqual':raw==got})
def newmedia(name,data,app):
 got=payload(data) if isinstance(data,str) and data.startswith('data:') else data.encode()
 raw=Path(mediafiles[app]).read_bytes()
 media_checks.append({'field':name,'source':mediafiles[app],'expectedBytes':len(raw),'actualBytes':len(got),'directBytesEqual':raw==got})

b=fresh['stillwork']['workspace'];f=final['stillwork']['workspace']
for k in ['tickets','notes','activity']:originals('stillwork/'+k,b[k],f[k])
check('stillwork/original-note-drafts',f['noteDrafts'],b['noteDrafts'])
w=expected['stillwork'];t=next(x for x in f['tickets'] if x['name']==w['name']);n=next(x for x in f['notes'] if x['title']==w['title'])
for key in ['subject','body','name','email']:check('stillwork/new-ticket/'+key,t[key],w[key])
check('stillwork/new-ticket/replies',t['replies'],[w['reply']]);check('stillwork/new-ticket/status',t['status'],'waiting');check('stillwork/new-document/body',n['body'],w['document']);check('stillwork/new-document/conversation',n['conversationId'],t['id']);newmedia('stillwork/new-document/original',n['attachments'][0]['dataURL'],'stillwork')

b=fresh['borrowed'];f=final['borrowed'];originals('borrowed/tools',b['tools'],f['tools']);check('borrowed/all-original-drafts',f['drafts'],b['drafts'])
w=expected['borrowed'];t=next(x for x in f['tools'] if x['id']=='T11')
for key in ['name','category','home','condition','note']:check('borrowed/new-tool/'+key,t[key],w[key])
check('borrowed/returned-loan',t['loan'],None);check('borrowed/return-location',t['location'],w['home'])
for key in ['person','contact','note']:check('borrowed/new-reservation/'+key,t['queue'][0][key],w['reservation'][key])
check('borrowed/history-actions',[x['action'] for x in t['history']],['歸還','預約','借出'])
for h in [t['history'][0],t['history'][2]]:
 for key in ['person','contact','location','due']:check('borrowed/'+h['action']+'/'+key,h['loan'][key],w[key])
 check('borrowed/'+h['action']+'/full-loan-note',h['loan']['note'],w['loanNote'])
check('borrowed/full-return-note',t['history'][0]['note'],w['returnNote']);newmedia('borrowed/new-original',t['photo']['dataURL'],'borrowed')

b=fresh['morrow'];f=final['morrow'];originals('morrow/jobs',b['jobs'],f['jobs']);check('morrow/all-original-drafts',f['drafts'],b['drafts'])
for k,v in b['artworks'].items():
 check('morrow/original-artwork/'+k,f['artworks'][k],v)
 media_checks.append({'field':'morrow/artworks/'+k,'source':'full original SVG input','expectedBytes':len(v.encode()),'actualBytes':len(f['artworks'][k].encode()),'directBytesEqual':v.encode()==f['artworks'][k].encode()})
w=expected['morrow'];t=next(x for x in f['jobs'] if x['title']==w['title'])
for key in ['title','client','contact','email','format','paper','due','status','notes']:check('morrow/new/'+key,t[key],w[key])
for key in ['quantity','sides']:check('morrow/new/'+key,t[key],int(w[key]))
check('morrow/new/inks',t['inks'],[w['ink1'],w['ink2']]);check('morrow/new/trim',t['trim'],True);newmedia('morrow/new-original',f['artworks'][t['art']],'morrow')

b=fresh['frame'];f=final['frame'];originals('frame/records',b['records'],f['records']);originals('frame/drafts',b['drafts'],f['drafts'])
w=expected['frame'];t=next(x for x in f['records'] if x['title']==w['title'])
for key in ['title','customer','phone','due','notes']:check('frame/new/'+key,t[key],w[key])
for key in ['width','height']:check('frame/new/'+key,t[key],w[key])
for key,v in {'frame':'aluminum','glass':'low','status':'ready'}.items():check('frame/new/'+key,t[key],v)
newmedia('frame/new-original',t['photo']['data'],'frame')

b=fresh['manri'];f=final['manri'];originals('manri/inquiries',b['inquiries'],f['inquiries']);check('manri/all-original-drafts',f['drafts'],b['drafts'])
w=expected['manri'];t=next(x for x in f['inquiries'] if x['inquiry']['name']==w['name']);q=t['inquiry']
for key in ['service','people','month','timing','location','purpose','notes','name','contact']:check('manri/new/'+key,q[key],w[key])
check('manri/new/status',t['status'],'booked');check('manri/new/followup-date',t['nextDate'],'2027-02-04');check('manri/new/followup-full-text',t['notes'],w['followup']);check('manri/new/history-to',t['history'][0]['to'],{'status':'booked','nextDate':'2027-02-04','notes':w['followup']});newmedia('manri/new-original',q['clientReferences'][0]['dataUrl'],'manri')

b=fresh['bookshop']['data'];f=final['bookshop']['data'];originals('bookshop/books',b['books'],f['books']);originals('bookshop/reservations',b['reservations'],f['reservations'])
for key in ['draft','recordDrafts','bookDraft','bookDrafts']:check('bookshop/all-original-'+key,f[key],b[key])
w=expected['bookshop'];t=next(x for x in f['reservations'] if x['name']==w['customerName'])
for key,wkey in [('name','customerName'),('contact','customerContact'),('pickupDate','pickupDate'),('notes','reservationNotes')]:check('bookshop/new/'+key,t[key],w[wkey])
check('bookshop/new/status',t['status'],'pending');check('bookshop/new/pickup',t['pickup'],{**b['shop'],'hours':'週二至週日 13:00–20:00；週一休息'})
book=next(x for x in b['books'] if x['id']==w['bookId'])
check('bookshop/new/item',{key:t['items'][0][key] for key in ['title','author','price','cover','coverMedia']},{key:book[key] for key in ['title','author','price','cover','coverMedia']});check('bookshop/new/qty',t['items'][0]['qty'],1);newmedia('bookshop/new-reservation-original-cover',t['items'][0]['coverMedia']['dataURL'],'bookshop')
out={'checks':checks,'media':media_checks,'passed':all(x['passed'] for x in checks) and all(x['directBytesEqual'] for x in media_checks),'valueCheckCount':len(checks),'scalarValuesCompared':sum(x['valuesCompared'] for x in checks),'directMediaByteComparisons':len(media_checks)}
(E/'all-new-and-original-values.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in out.items() if k not in ['checks','media']},ensure_ascii=False));print('failed checks',[x['check'] for x in checks if not x['passed']]);print('failed media',[x['field'] for x in media_checks if not x['directBytesEqual']])
