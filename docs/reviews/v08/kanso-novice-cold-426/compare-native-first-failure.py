import json, zipfile, re, sys
from pathlib import Path

ROOT = Path('/home/nvidia/ping/productive-ui')
OUT = ROOT / 'evidence/v08/kanso-novice-cold-426'

def load(p):
    z = zipfile.ZipFile(ROOT / p)
    return z, json.loads(z.read('workspace.json'))

def index(items, key='id'):
    return {str(x[key]): x for x in items}

def text_content(v):
    if isinstance(v, dict):
        own = v.get('text', '')
        return str(own) + ' '.join(text_content(x) for k, x in v.items() if k != 'text')
    if isinstance(v, list):
        return ' '.join(text_content(x) for x in v)
    return ''

def body(v):
    return re.sub(r'\s+', ' ', text_content(v)).strip()

def payload(z, rec):
    return z.read('attachments/' + rec['path'])

def compare(label, a_path, b_path):
    az, a = load(a_path); bz, b = load(b_path)
    report = {'label':label, 'from':a_path, 'to':b_path,
       'counts':{k:[len(a.get(k,[])), len(b.get(k,[]))] for k in ['notes','notebooks','versions','attachments','captureDrafts','links','aliases']}}
    an, bn = index(a['notes']), index(b['notes'])
    changed=[]; missing=[]
    for key, rec in an.items():
        if key not in bn:
            missing.append({'id':key,'title':rec['title']}); continue
        newer = bn[key]
        fields = [k for k in rec if rec[k] != newer.get(k)]
        if fields:
            oldtext, newtext = body(rec['content']), body(newer['content'])
            changed.append({'id':key,'title':rec['title'],'fields':fields,
                'oldTextStillPresent': bool(oldtext) and oldtext in newtext,
                'oldTextLength':len(oldtext),'newTextLength':len(newtext)})
    report['notes']={'missing':missing,'changed':changed,'added':[x['title'] for k,x in bn.items() if k not in an]}
    av,bv=index(a['versions']),index(b['versions'])
    missingv=[]; changedv=[]; binaryv=[]
    for key, rec in av.items():
        if key not in bv: missingv.append(key);continue
        if rec!=bv[key]:changedv.append({'id':key,'fields':[k for k in rec if rec[k]!=bv[key].get(k)]})
        file='versions/'+key+'.bin'
        if file in az.namelist():
            if file not in bz.namelist() or az.read(file)!=bz.read(file):binaryv.append(key)
    report['versions']={'missing':missingv,'changedRecords':changedv,'changedPayloads':binaryv}
    aa,ba=index(a['attachments']),index(b['attachments'])
    missinga=[]; changeda=[]; changedmeta=[]
    for key, rec in aa.items():
        if key not in ba:missinga.append({'id':key,'name':rec['name']});continue
        nr=ba[key]
        if payload(az,rec)!=payload(bz,nr):changeda.append({'id':key,'name':rec['name']})
        fs=[k for k in ['note_id','name','mime','size','created_at'] if rec.get(k)!=nr.get(k)]
        if fs:changedmeta.append({'id':key,'name':rec['name'],'fields':fs})
    report['attachments']={'missing':missinga,'changedPayloads':changeda,'changedMetadata':changedmeta}
    ac,bc=index(a.get('captureDrafts',[]),'key'),index(b.get('captureDrafts',[]),'key')
    drafts=[]
    for key, rec in ac.items():
        if key not in bc:drafts.append({'key':key,'missing':True});continue
        nr=bc[key]
        paths=[p for p in az.namelist() if p.startswith('capture-drafts/'+key+'/')]
        preserved=[p for p in paths if p in bz.namelist() and az.read(p)==bz.read(p)]
        datachanges=[k for k in rec.get('data',{}) if rec['data'][k]!=nr.get('data',{}).get(k)]
        origtext=rec.get('data',{}).get('text', '')
        newtext=nr.get('data',{}).get('text','')
        drafts.append({'key':key,'missing':False,'dataKeys':list(rec.get('data',{})),
            'changedDataFields':datachanges,'originalTextStillPresent':bool(origtext) and origtext in newtext,
            'fileCount':[len(rec.get('files',[])),len(nr.get('files',[]))],
            'originalFilePayloadsPreserved':len(preserved)==len(paths),'originalPayloadCount':len(paths)})
    report['drafts']=drafts
    report['notebooksExact']=a['notebooks']==b['notebooks']
    for key in ['links','aliases']:
        ia,ib=index(a.get(key,[])),index(b.get(key,[]))
        report[key]={'missingIds':list(ia.keys()-ib.keys()),'changedRecords':[k for k in ia.keys()&ib.keys() if ia[k]!=ib[k]]}
    az.close();bz.close()
    return report

pairs=[
 ('builder input to 419 working output','evidence/v08/novice-builder-419/natives/input-complete-workspace.zip','evidence/v08/novice-builder-419/natives/final-working-workspace.zip'),
 ('419 working output to reviewer source','evidence/v08/novice-builder-419/natives/final-working-workspace.zip','evidence/v08/kanso-novice-cold-426/downloads/source-native.zip'),
 ('reviewer source to fresh recipient after new work','evidence/v08/kanso-novice-cold-426/downloads/source-native.zip','evidence/v08/kanso-novice-cold-426/downloads/recipient-final-native.zip')
]
reports=[compare(*pair) for pair in pairs]
(OUT/'native-comparison.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2))
print(json.dumps(reports,ensure_ascii=False,indent=2))
