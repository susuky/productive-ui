import json,sys,zipfile
from pathlib import Path

a_path,b_path,out_path=sys.argv[1:4]
a_zip,b_zip=zipfile.ZipFile(a_path),zipfile.ZipFile(b_path)
a,b=json.loads(a_zip.read('workspace.json')),json.loads(b_zip.read('workspace.json'))
diffs=[]
def compare(x,y,p):
    if type(x) is not type(y):
        diffs.append({'path':p,'before':x,'after':y}); return
    if isinstance(x,dict):
        for k in sorted(set(x)|set(y)):
            if k not in x or k not in y: diffs.append({'path':p+'/'+k,'before':x.get(k),'after':y.get(k),'missing':('before' if k not in x else 'after')})
            else: compare(x[k],y[k],p+'/'+k)
    elif isinstance(x,list):
        identity='id' if all(isinstance(v,dict) and 'id' in v for v in x+y) else ('key' if all(isinstance(v,dict) and 'key' in v for v in x+y) else None)
        if identity and (x or y) and p in ('/workspaces','/notebooks','/notes','/versions','/attachments','/captureDrafts'): compare({str(v[identity]):v for v in x},{str(v[identity]):v for v in y},p)
        elif x!=y:
            if len(x)!=len(y): diffs.append({'path':p+'/length','before':len(x),'after':len(y)})
            for i in range(max(len(x),len(y))):
                if i>=len(x) or i>=len(y): diffs.append({'path':p+'/'+str(i),'before':x[i] if i<len(x) else None,'after':y[i] if i<len(y) else None})
                else: compare(x[i],y[i],p+'/'+str(i))
    elif x!=y: diffs.append({'path':p,'before':x,'after':y})
compare(a,b,'')
checks=[]
def bytes_pair(kind,key,pa,pb):
    try:
        va,vb=a_zip.read(pa),b_zip.read(pb)
        checks.append({'kind':kind,'id':key,'beforePath':pa,'afterPath':pb,'beforeBytes':len(va),'afterBytes':len(vb),'equal':va==vb})
    except KeyError as e: checks.append({'kind':kind,'id':key,'beforePath':pa,'afterPath':pb,'equal':False,'missing':str(e)})
att_b={v['id']:v for v in b.get('attachments',[])}
for v in a.get('attachments',[]):
    w=att_b.get(v['id'])
    if w: bytes_pair('attachment',v['id'],'attachments/'+v['path'],'attachments/'+w['path'])
    else: checks.append({'kind':'attachment','id':v['id'],'equal':False,'missing':'record'})
for name in a_zip.namelist():
    if name.startswith(('versions/','documents/','capture-drafts/','html-assets/')): bytes_pair(name.split('/')[0],name,name,name)
result={'before':str(a_path),'after':str(b_path),'manifestSections':list(a),'beforeCounts':{k:len(v) for k,v in a.items() if isinstance(v,(list,dict))},'afterCounts':{k:len(v) for k,v in b.items() if isinstance(v,(list,dict))},'fieldDifferences':diffs,'byteComparisons':checks,'byteSummary':{kind:{'total':sum(c['kind']==kind for c in checks),'equal':sum(c['kind']==kind and c['equal'] for c in checks)} for kind in sorted({c['kind'] for c in checks})}}
Path(out_path).write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({'file':str(out_path),'beforeCounts':result['beforeCounts'],'afterCounts':result['afterCounts'],'differenceCount':len(diffs),'differencePaths':[v['path'] for v in diffs],'byteSummary':result['byteSummary']},ensure_ascii=False))
