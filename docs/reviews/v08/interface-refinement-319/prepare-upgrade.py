from pathlib import Path
import json, subprocess, tarfile, io
repo=Path('/home/nvidia/ping/productive-ui')
D=repo/'docs/reviews/v08/interface-refinement-319'
E=repo/'evidence/v08/interface-refinement-319'
A=repo/'.artifacts/interface-refinement-319'
inputs=repo/'docs/reviews/v08/ordinary-refinement-309/reviewer-inputs'
files={'stillwork':'stillwork-workspace.json','borrowed':'borrowed-all.json','morrow':'morrow-workspace.json','manri':'manri-tracking.json','frame':'frame-all.json','bookshop':'bookshop-all.json'}
def compare(a,b,p=''):
    changed=[];added=[]
    if isinstance(a,dict) and isinstance(b,dict):
        for k,v in a.items():
            q=p+'/'+k
            if q=='/exportedAt':continue
            if k not in b:changed.append({'path':q,'kind':'missing'})
            else:
                c,n=compare(v,b[k],q);changed+=c;added+=n
        for k in b.keys()-a.keys():added.append({'path':p+'/'+k,'value':b[k]})
    elif isinstance(a,list) and isinstance(b,list):
        if len(a)!=len(b):changed.append({'path':p,'kind':'length','before':len(a),'after':len(b)})
        for i,(x,y) in enumerate(zip(a,b)):
            c,n=compare(x,y,p+'/'+str(i));changed+=c;added+=n
    elif a!=b:changed.append({'path':p,'kind':'value','before':a,'after':b})
    return changed,added
rows=[]
for item in json.loads((E/'candidate-original-native-exports.json').read_text()):
    original=json.loads((inputs/files[item['product']]).read_text())
    exported=json.loads(Path(item['filePath']).read_text())
    changed,added=compare(original,exported)
    rows.append({'product':item['product'],'nativeFile':item['filePath'],'originalValueDifferences':changed,'addedFields':added,'completeOriginalValuesPreserved':not changed})
(E/'candidate-original-direct-comparison.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
promoted=json.loads((E/'source-promotion.json').read_text())['copied']
paths=[x['candidate'] for x in promoted]+['docs/studies/plain-brief-bookshop/refinement-3/'+x for x in ['catalog.js','styles.css','refinement.css','display.woff2']]
tracked=subprocess.check_output(['git','ls-files','-z','--',*paths],cwd=repo).decode().split('\0')
tracked=[p for p in tracked if p]
revision='14e0c8684764c5c9e62588515df855f3b4c7aa95'
archive=subprocess.run(['git','archive',revision,'--',*tracked],cwd=repo,capture_output=True,check=True)
before=A/'published-before'
assert not before.exists(),before
before.mkdir(parents=True)
with tarfile.open(fileobj=io.BytesIO(archive.stdout),mode='r:') as bundle:
    bundle.extractall(before,filter='data')
(E/'upgrade-preparation.json').write_text(json.dumps({'beforeRevision':revision,'beforeRoot':str(before/'docs'),'afterRoot':str(repo/'.artifacts/integration-318-exact-source/docs'),'port':26344,'trackedFiles':tracked,'cachePolicy':'max-age=600 for app files; no-cache for sw.js'},indent=2)+'\n')
print(json.dumps({'comparison':[{'product':x['product'],'preserved':x['completeOriginalValuesPreserved'],'changedPaths':[y['path'] for y in x['originalValueDifferences']],'addedPaths':[y['path'] for y in x['addedFields']]} for x in rows],'beforeFiles':len(tracked),'beforeRoot':str(before)}))
