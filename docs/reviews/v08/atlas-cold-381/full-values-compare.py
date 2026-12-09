"""Decode original .atlas framing and compare every value and media byte. No new digest is computed."""
import json,struct,sys,collections
from pathlib import Path
def changes(a,b,p='$'):
    if type(a)!=type(b): return [{'path':p,'before':a,'after':b}]
    if isinstance(a,dict):
        out=[]
        for k in sorted(set(a)|set(b)):
            if k not in a:out.append({'path':p+'.'+k,'added':b[k]})
            elif k not in b:out.append({'path':p+'.'+k,'removed':a[k]})
            else:out+=changes(a[k],b[k],p+'.'+k)
        return out
    if isinstance(a,list):
        if len(a)!=len(b): return [{'path':p,'before':a,'after':b}]
        return [v for i,(x,y) in enumerate(zip(a,b)) for v in changes(x,y,p+'['+str(i)+']')]
    return [] if a==b else [{'path':p,'before':a,'after':b}]
def unpack(file,out):
    b=Path(file).read_bytes();magic=b'TRAINING-ATLAS-BACKUP\n'
    assert b.startswith(magic)
    o=len(magic);n=struct.unpack_from('<I',b,o)[0];m=json.loads(b[o+4:o+4+n]);o+=4+n;chunks={}
    while o<len(b):
        token=b[o:o+32].hex();n=struct.unpack_from('<I',b,o+32)[0];o+=36;chunks[token]=b[o:o+n];o+=n
    assert o==len(b)
    out.mkdir(parents=True,exist_ok=True);rows=[];media={}
    (out/'manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2))
    for e in m['entries']:
        data=b''.join(chunks[c['sha256']] for c in e['chunks'])
        if e['type']=='records':
            rows=[json.loads(x) for x in data.decode().splitlines() if x.strip()]
            (out/'records.jsonl').write_bytes(data);(out/'records.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
        else:
            media[e['id']]={'entry':e,'bytes':data}
            target=out/'media'/e['id']/Path(e['name']).name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
    return m,rows,media
def mapped(x,old,new):
    if isinstance(x,str):return x.replace(old,new)
    if isinstance(x,list):return [mapped(v,old,new) for v in x]
    if isinstance(x,dict):return {mapped(k,old,new):mapped(v,old,new) for k,v in x.items()}
    return x
def compare(left,right,name,ev):
    lm,lr,lf=unpack(left,ev/'decoded'/(name+'-left'));rm,rr,rf=unpack(right,ev/'decoded'/(name+'-right'))
    l={x['value']['id']:x for x in lr if x['type']=='record'};r={x['value']['id']:x for x in rr if x['type']=='record'}
    old,new=lm['ownerId'],rm['ownerId'];expected=mapped(l,old,new)
    raw={i:changes(x,r.get(i)) for i,x in l.items() if x!=r.get(i)}
    after={i:changes(x,r.get(i)) for i,x in expected.items() if x!=r.get(i)}
    rawheaders=[x for x in lr if x['type']!='record'];rheaders=[x for x in rr if x['type']!='record']
    media=[]
    for i,m in lf.items():
        other=rf.get(i)
        media.append({'id':i,'name':m['entry']['name'],'leftBytes':len(m['bytes']),'rightBytes':len(other['bytes']) if other else None,'everyByteEqual':bool(other and m['bytes']==other['bytes']),'allEntryFieldDifferences':changes(m['entry'],other['entry'] if other else None)})
    result={
        'left':str(left),'right':str(right),'leftCount':len(l),'rightCount':len(r),
        'leftKinds':dict(collections.Counter(x['value']['kind'] for x in l.values())),
        'rightKinds':dict(collections.Counter(x['value']['kind'] for x in r.values())),
        'allManifestFieldDifferences':changes(lm,rm),
        'allRawRecordFieldDifferences':raw,'allRawHeaderFieldDifferences':changes(rawheaders,rheaders),
        'explicitOwnerMapping':{'from':old,'to':new},
        'allRecordDifferencesAfterExplicitOwnerMapping':after,
        'allHeaderDifferencesAfterExplicitOwnerMapping':changes(mapped(rawheaders,old,new),rheaders),
        'removedIds':sorted(l.keys()-r.keys()),'addedRecords':[r[i] for i in sorted(r.keys()-l.keys())],
        'media':media,'addedMedia':[{'id':i,'entry':rf[i]['entry'],'bytes':len(rf[i]['bytes'])} for i in rf.keys()-lf.keys()]
    }
    result['allExistingRecordsEqualAfterOwnerMapping']=not after
    result['allHeaderValuesEqualAfterOwnerMapping']=not result['allHeaderDifferencesAfterExplicitOwnerMapping']
    result['allMediaBytesEqual']=all(x['everyByteEqual'] for x in media)
    result['sameRecordSet']=not result['removedIds'] and not result['addedRecords']
    (ev/(name+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    summary={k:result[k] for k in ['leftCount','rightCount','leftKinds','rightKinds','removedIds','explicitOwnerMapping','allExistingRecordsEqualAfterOwnerMapping','allHeaderValuesEqualAfterOwnerMapping','allMediaBytesEqual','sameRecordSet']}
    summary.update({'name':name,'addedRecordCount':len(result['addedRecords']),'rawDifferencePaths':dict(collections.Counter(d['path'] for ds in raw.values() for d in ds)),'remainingRecordDifferences':after,'remainingHeaderDifferences':result['allHeaderDifferencesAfterExplicitOwnerMapping'],'manifestDifferencePaths':[d['path'] for d in result['allManifestFieldDifferences']],'media':media})
    print(json.dumps(summary,ensure_ascii=False,indent=2))
    return result
if __name__=='__main__':
    left,right,name,ev=sys.argv[1:];ev=Path(ev);ev.mkdir(parents=True,exist_ok=True);compare(Path(left),Path(right),name,ev)
