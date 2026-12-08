import json, struct, zipfile
from pathlib import Path
ROOT=Path('/home/nvidia/ping/productive-ui')
EV=ROOT/'evidence/v08/actual-cold-264'
INPUT=ROOT/'evidence/v08/actual-refinement-262/inputs'
def read_atlas(path):
    b=path.read_bytes();h=b'TRAINING-ATLAS-BACKUP\n'
    assert b.startswith(h)
    n=struct.unpack('<I',b[len(h):len(h)+4])[0]
    m=json.loads(b[len(h)+4:len(h)+4+n]);pos=len(h)+4+n;blobs={}
    for entry in m['entries']:
        pieces=[]
        for _ in entry['chunks']:
            size=struct.unpack('<I',b[pos+32:pos+36])[0]
            pieces.append(b[pos+36:pos+36+size]);pos+=36+size
        blobs[entry['id']]=b''.join(pieces)
    rows=[json.loads(x) for x in blobs['records'].splitlines()]
    return m,blobs,rows
am,ab,ar=read_atlas(INPUT/'atlas-after-review.atlas')
bm,bb,br=read_atlas(EV/'downloads/atlas-review264.atlas')
a={r['value']['id']:r['value'] for r in ar if r['type']=='record'}
b={r['value']['id']:r['value'] for r in br if r['type']=='record'}
def delta(x,y,p=''):
    if isinstance(x,dict) and isinstance(y,dict):
        result=[]
        for k in x.keys()|y.keys():
            result.extend(delta(x.get(k),y.get(k),p+'.'+k))
        return result
    if x==y:return []
    return [{'field':p,'before':x,'after':y}]
atlas={'originalRecords':len(a),'exportRecords':len(b),'missingOriginalIds':sorted(a.keys()-b.keys()),'newRecords':[{'id':i,'kind':b[i]['kind']} for i in b.keys()-a.keys()],
'originalAttachmentBytes':[{'id':e['id'],'name':e.get('name'),'bytes':len(ab[e['id']]),'equal':ab[e['id']]==bb.get(e['id'])} for e in am['entries'] if e['id']!='records'],
'changedOriginalBusinessData':[{'id':i,'kind':a[i]['kind'],'changes':delta(a[i]['data'],b[i]['data'])} for i in a.keys()&b.keys() if a[i]['data']!=b[i]['data']],
'originalHeader':{k:v for k,v in ar[0].items() if k not in ['type','exportedAt']},'exportHeader':{k:v for k,v in br[0].items() if k not in ['type','exportedAt']}}
with zipfile.ZipFile(INPUT/'kanso-after-review.zip') as az, zipfile.ZipFile(EV/'downloads/kanso-review264.zip') as bz:
    aw=json.loads(az.read('workspace.json'));bw=json.loads(bz.read('workspace.json'))
    an={n['id']:n for n in aw['notes']};bn={n['id']:n for n in bw['notes']}
    bt={x['id']:x for x in bw['attachments']}
    attachments=[]
    for x in aw['attachments']:
        y=bt.get(x['id']);original=az.read('attachments/'+x['path'])
        restored=bz.read('attachments/'+y['path']) if y else None
        attachments.append({'id':x['id'],'name':x['name'],'bytes':len(original),'equal':original==restored})
    drafts=[]
    for original in aw['captureDrafts']:
        new=next((d for d in bw['captureDrafts'] if d['key']==original['key']),None)
        drafts.append({'key':original['key'],'originalTextPreserved':new and new['data']['text'].startswith(original['data']['text']),'files':[{'name':f['name'],'bytes':len(az.read(f['path'])),'equal':az.read(f['path'])==bz.read(next(q['path'] for q in new['files'] if q['name']==f['name']))} for f in original['files']]})
    kanso={'originalNotes':len(an),'exportNotes':len(bn),'missingOriginalIds':sorted(an.keys()-bn.keys()),'newNotes':[{'id':i,'title':bn[i]['title']} for i in bn.keys()-an.keys()],'originalAttachmentBytes':attachments,'captureDrafts':drafts,
    'changedOriginalNoteFields':[{'id':i,'title':an[i]['title'],'changes':delta({k:an[i].get(k) for k in ['title','content','notebook_id','favorite','trashed','tags']},{k:bn[i].get(k) for k in ['title','content','notebook_id','favorite','trashed','tags']})} for i in an.keys()&bn.keys() if any(an[i].get(k)!=bn[i].get(k) for k in ['title','content','notebook_id','favorite','trashed','tags'])]}
(EV/'native-export-comparison.json').write_text(json.dumps({'atlas':atlas,'kanso':kanso},ensure_ascii=False,indent=2))
print(json.dumps({'atlas':{'originalRecords':len(a),'exportRecords':len(b),'missingOriginalIds':atlas['missingOriginalIds'],'newCount':len(atlas['newRecords']),'attachments':atlas['originalAttachmentBytes'],'changed':[(r['kind'],r['id'],[c['field'] for c in r['changes']]) for r in atlas['changedOriginalBusinessData']],'headerKeys':list(br[0])},'kanso':{'originalNotes':len(an),'exportNotes':len(bn),'missingOriginalIds':kanso['missingOriginalIds'],'attachments':attachments,'drafts':drafts,'changed':[(r['title'],[c['field'] for c in r['changes']]) for r in kanso['changedOriginalNoteFields']]}},ensure_ascii=False))
