import json,struct,sys
from pathlib import Path

def read_native(path,out=None):
    b=Path(path).read_bytes()
    offset=len(b'TRAINING-ATLAS-BACKUP\n')
    size=struct.unpack_from('<I',b,offset)[0];offset+=4
    manifest=json.loads(b[offset:offset+size]);offset+=size
    chunks={}
    while offset<len(b):
        ref=b[offset:offset+32].hex();size=struct.unpack_from('<I',b,offset+32)[0];offset+=36
        chunks[ref]=b[offset:offset+size];offset+=size
    records=[];header={};media={}
    if out:Path(out).mkdir(parents=True,exist_ok=True)
    for entry in manifest['entries']:
        value=b''.join(chunks[part['sha256']] for part in entry['chunks'])
        if entry['type']=='records':
            lines=[json.loads(line) for line in value.decode().splitlines()]
            header=next(x['value'] for x in lines if x['type']=='header')
            records=[x['value'] for x in lines if x['type']=='record']
            if out:(Path(out)/'records.jsonl').write_bytes(value)
        else:
            media[entry['id']]={'name':entry.get('name'), 'bytes':value}
            if out:(Path(out)/entry['id']).write_bytes(value)
    return {'manifest':manifest,'header':header,'records':records,'media':media}

def replace_owner(value,old,new):
    if isinstance(value,str):return value.replace(old,new)
    if isinstance(value,list):return [replace_owner(v,old,new) for v in value]
    if isinstance(value,dict):return {replace_owner(k,old,new):replace_owner(v,old,new) for k,v in value.items()}
    return value

def compare(old,new):
    oldmap={x['id']:x for x in old['records']}
    newmap={x['id']:x for x in new['records']}
    changed=[];meta=[];equal=[]
    for key,row in oldmap.items():
        r=newmap.get(key)
        if r is None:changed.append({'id':key,'missing':True});continue
        a={k:v for k,v in row.items() if k not in ['userId','revision','createdAt','updatedAt']}
        b={k:v for k,v in r.items() if k not in ['userId','revision','createdAt','updatedAt']}
        if a!=b:changed.append({'id':key,'kind':row['kind'],'before':a,'after':b})
        else:equal.append(key)
        diffs={k:{'before':row.get(k),'after':r.get(k)} for k in ['userId','revision','createdAt','updatedAt'] if row.get(k)!=r.get(k)}
        if diffs:meta.append({'id':key,'changes':diffs})
    media=[{'id':key,'name':m['name'],'beforeBytes':len(m['bytes']),'afterBytes':len(new['media'][key]['bytes']) if key in new['media'] else None,'equal':key in new['media'] and m['bytes']==new['media'][key]['bytes']} for key,m in old['media'].items()]
    oldheader=replace_owner(old['header'],old['header']['ownerId'],new['header']['ownerId'])
    headerDiff={k:{'before':oldheader.get(k),'after':new['header'].get(k)} for k in set(oldheader)|set(new['header']) if oldheader.get(k)!=new['header'].get(k)}
    return {'beforeCount':len(oldmap),'afterCount':len(newmap),'allPriorPayloadsEqual':not changed,'payloadsEqualCount':len(equal),'changedPayloads':changed,'newRecordIds':[k for k in newmap if k not in oldmap],'metadataChanges':meta,'media':media,'headerEqualAfterOwnershipMapping':not headerDiff,'headerDifferences':headerDiff}

if __name__=='__main__':
    a=read_native(sys.argv[1],sys.argv[3]+'/before')
    b=read_native(sys.argv[2],sys.argv[3]+'/after')
    result=compare(a,b)
    Path(sys.argv[3]+'/comparison.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print(json.dumps({k:v for k,v in result.items() if k not in ['metadataChanges','changedPayloads','headerDifferences']},ensure_ascii=False))
