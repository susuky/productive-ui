from pathlib import Path
import json,sys,collections
def differences(a,b,path=''):
    if type(a)!=type(b): return [{'path':path,'before':a,'after':b}]
    if isinstance(a,dict):
        out=[]
        for k in sorted(a.keys()|b.keys()):
            if k not in a or k not in b: out.append({'path':path+'/'+k,'before':a.get(k),'after':b.get(k),'missingBefore':k not in a,'missingAfter':k not in b})
            else: out+=differences(a[k],b[k],path+'/'+k)
        return out
    if isinstance(a,list):
        out=[]
        for i in range(max(len(a),len(b))):
            if i>=len(a) or i>=len(b): out.append({'path':path+'/'+str(i),'before':a[i] if i<len(a) else None,'after':b[i] if i<len(b) else None,'missingBefore':i>=len(a),'missingAfter':i>=len(b)})
            else: out+=differences(a[i],b[i],path+'/'+str(i))
        return out
    return [] if a==b else [{'path':path,'before':a,'after':b}]
def compare(before,after):
    a=json.loads(Path(before).read_text()); b=json.loads(Path(after).read_text())
    ai={el['id']:el for el in a['elements']};bi={el['id']:el for el in b['elements']}
    byid=[]
    for ident in sorted(ai.keys()|bi.keys()):
        changes=differences(ai.get(ident),bi.get(ident))
        if changes:byid.append({'id':ident,'type':ai.get(ident,bi.get(ident))['type'],'differences':changes})
    meaningful=[{'id':el['id'],**d} for el in byid for d in el['differences'] if d['path'] not in ['/version','/versionNonce','/updated']]
    raw=differences(a,b)
    return {'before':str(before),'after':str(after),'beforeElementCount':len(ai),'afterElementCount':len(bi),'addedIds':sorted(bi.keys()-ai.keys()),'removedIds':sorted(ai.keys()-bi.keys()),'elementOrderEqual':list(ai)==list(bi),'allDocumentDifferences':raw,'elementDifferences':byid,'meaningfulElementDifferences':meaningful,'summary':{'allDocumentDifferences':len(raw),'meaningfulElementDifferences':len(meaningful),'bindings':len([d for d in meaningful if 'Binding' in d['path'] or 'boundElements' in d['path']]),'fields':dict(collections.Counter(d['path'] for d in meaningful))}}
if __name__=='__main__':
    out=compare(sys.argv[1],sys.argv[2]);Path(sys.argv[3]).write_text(json.dumps(out,ensure_ascii=False,indent=2));print(json.dumps(out['summary'],ensure_ascii=False))
