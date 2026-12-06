#!/usr/bin/env python3
"""Compare every native field and relationship; inspect archive structure without extra integrity machinery."""
from pathlib import Path
import argparse, json, struct

def read(p):
    p=Path(p)
    if p.suffix=='.json': return json.loads(p.read_text()),None
    data=p.read_bytes(); pos=len(b'TRAINING-ATLAS-BACKUP\n')
    size=struct.unpack('<I',data[pos:pos+4])[0];pos+=4
    meta=json.loads(data[pos:pos+size]);pos+=size;chunks=[]
    while pos<len(data):
        pos+=32
        size=struct.unpack('<I',data[pos:pos+4])[0];pos+=4
        chunks.append(data[pos:pos+size]);pos+=size
    return [json.loads(x) for x in b''.join(chunks).decode().splitlines() if x.strip()],meta

def differences(a,b,p=''):
    if type(a) is not type(b): return [{'path':p,'expected':a,'actual':b}]
    out=[]
    if isinstance(a,dict):
        for k in sorted(a.keys()|b.keys()):
            if k not in a or k not in b:out.append({'path':p+'/'+k,'expected':a.get(k,'<MISSING>'),'actual':b.get(k,'<MISSING>')})
            else:out+=differences(a[k],b[k],p+'/'+k)
    elif isinstance(a,list):
        if len(a)!=len(b):out.append({'path':p+'/length','expected':len(a),'actual':len(b)})
        for i,(x,y) in enumerate(zip(a,b)):out+=differences(x,y,p+'/'+str(i))
    elif a!=b:out.append({'path':p,'expected':a,'actual':b})
    return out

def leaves(a):
    if isinstance(a,dict):return sum(leaves(x) for x in a.values()) or 1
    if isinstance(a,list):return sum(leaves(x) for x in a) or 1
    return 1

def relations(records):
    ids={r['id'] for r in records};out=[]
    for r in records:
        for k in ['sessionId','blockId','exerciseId','trainingBlockId']:
            v=r['data'].get(k)
            if v:out.append({'recordId':r['id'],'kind':r['kind'],'field':k,'target':v,'targetExists':v in ids})
    return sorted(out,key=lambda x:(x['recordId'],x['field']))

def run(a,b):
    aa,ma=read(a);bb,mb=read(b)
    ra={x['value']['id']:x['value'] for x in aa if x['type']=='record'};rb={x['value']['id']:x['value'] for x in bb if x['type']=='record'}
    reports=[]
    for i in sorted(ra.keys()|rb.keys()):
        da=ra.get(i);db=rb.get(i);diff=differences(da,db)
        metadata=[x for x in diff if x['path'] in ['/userId','/createdAt','/updatedAt','/revision']]
        substantive=[x for x in diff if x not in metadata]
        reports.append({'id':i,'kind':(da or db)['kind'],'comparedLeafFields':leaves(da),'allDifferences':diff,'metadataDifferences':metadata,'substantiveDifferences':substantive})
    ar=relations(list(ra.values()));br=relations(list(rb.values()))
    return {'expectedFile':str(a),'actualFile':str(b),'expectedRecordCount':len(ra),'actualRecordCount':len(rb),'expectedRelationshipCount':len(ar),'actualRelationshipCount':len(br),'allRelationships':br,'relationshipDifferences':differences(ar,br),'headerDifferences':differences([x for x in aa if x['type']!='record'],[x for x in bb if x['type']!='record']),'recordReports':reports,'comparedLeafFields':sum(x['comparedLeafFields'] for x in reports),'substantiveDifferenceCount':sum(len(x['substantiveDifferences']) for x in reports),'metadataDifferenceCount':sum(len(x['metadataDifferences']) for x in reports)}

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('expected');p.add_argument('actual');p.add_argument('output');args=p.parse_args()
    result=run(args.expected,args.actual);Path(args.output).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:v for k,v in result.items() if k not in ['allRelationships','recordReports']},ensure_ascii=False,indent=2))
