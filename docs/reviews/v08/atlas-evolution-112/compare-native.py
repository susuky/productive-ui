#!/usr/bin/env python3
"""Compare original native .atlas downloads by value, ID, order and relationship.
Decodes the already-downloaded record frame. Does not compute or verify any digest.
"""
import json, sys
from pathlib import Path
from collections import Counter
def decode(path):
    b=Path(path).read_bytes()
    marker=b'TRAINING-ATLAS-BACKUP\n'
    header_n=int.from_bytes(b[len(marker):len(marker)+4],'little')
    header=json.loads(b[len(marker)+4:len(marker)+4+header_n])
    pos=len(marker)+4+header_n
    frames=[]
    while pos<len(b):
        pos+=32
        n=int.from_bytes(b[pos:pos+4],'little');pos+=4
        frames.append(b[pos:pos+n]);pos+=n
    rows=[json.loads(line) for frame in frames for line in frame.decode('utf8').splitlines() if line]
    return header,rows
def differences(a,b,path=''):
    out=[]
    if type(a) is not type(b):return [{'path':path,'before':a,'after':b}]
    if isinstance(a,dict):
        for k in sorted(set(a)|set(b)):
            p=path+'/'+k
            if k not in a or k not in b:out.append({'path':p,'before':a.get(k),'after':b.get(k),'missing':('source' if k not in a else 'restored')})
            else:out+=differences(a[k],b[k],p)
    elif isinstance(a,list):
        if len(a)!=len(b):out.append({'path':path+'/length','before':len(a),'after':len(b)})
        for i,(x,y) in enumerate(zip(a,b)):out+=differences(x,y,path+'/'+str(i))
    elif a!=b:out.append({'path':path,'before':a,'after':b})
    return out
def relationships(records):
    ids={r['id'] for r in records};edges=[]
    def walk(v,p,source):
        if isinstance(v,dict):
            for k,val in v.items():
                if isinstance(val,str) and (k.endswith('Id') or k=='id'):
                    edges.append({'source':source,'path':p+'/'+k,'target':val,'target_record_present':val in ids})
                else:walk(val,p+'/'+k,source)
        elif isinstance(v,list):
            for i,x in enumerate(v):walk(x,p+'/'+str(i),source)
    for r in records:walk(r['data'],'data',r['id'])
    return edges
def ordering(records):
    out={}
    for session in sorted([r for r in records if r['kind']=='sessions'],key=lambda r:(r['data']['date'],r['id'])):
        blocks=sorted([r for r in records if r['kind']=='blocks' and r['data']['sessionId']==session['id']],key=lambda r:r['data']['position'])
        out[session['id']]=[]
        for block in blocks:
            sets=sorted([r for r in records if r['kind']=='sets' and r['data']['blockId']==block['id']],key=lambda r:r['data']['position'])
            out[session['id']].append({'block_id':block['id'],'exercise_id':block['data']['exerciseId'],'position':block['data']['position'],'sets':[{'id':r['id'],'position':r['data']['position'],'weight':r['data']['weight'],'reps':r['data']['reps'],'effort':r['data']['effort'],'effortScale':r['data']['effortScale'],'status':r['data']['status']} for r in sets]})
    out['template_target_order']={r['id']:[{'exerciseId':t['exerciseId'],'setPrescriptions':t.get('setPrescriptions',[])} for t in r['data']['targets']] for r in records if r['kind']=='plan_versions'}
    return out
def run(source,restored,outdir):
    outdir=Path(outdir)
    ha,a=decode(source);hb,b=decode(restored)
    ar=[x['value'] for x in a if x['type']=='record'];br=[x['value'] for x in b if x['type']=='record']
    am={r['id']:r for r in ar};bm={r['id']:r for r in br}
    per=[];diff=[]
    for rid in sorted(set(am)&set(bm)):
        r,s=am[rid],bm[rid]
        rd=differences(r,s,'records/'+rid)
        diff+=rd
        per.append({'id':rid,'kind':r['kind'],'full_record_equal':r==s,'full_payload_equal':r['data']==s['data'],'differences':rd})
    relation_a,relation_b=relationships(ar),relationships(br)
    order_a,order_b=ordering(ar),ordering(br)
    fixture=json.loads((outdir/'expected-fixtures.json').read_text())
    sessions={r['data']['name']:r for r in ar if r['kind']=='sessions'}
    note_checks=[]
    for name,expected in [('基礎力量 A · Squat / Press — cold107',fixture['note1_current']),('下一堂 B · 完整動作與訓練節奏回顧 / Follow-through cold107',fixture['note2'])]:
        actual=sessions[name]['data']['note']
        note_checks.append({'name':name,'expected_codepoints':len(expected),'actual_codepoints':len(actual),'full_equal':expected==actual})
    report={
        'source_records':len(ar),'restored_records':len(br),'kinds':dict(Counter(r['kind'] for r in ar)),
        'all_ids_equal':set(am)==set(bm),'export_record_sequence_equal':[r['id'] for r in ar]==[r['id'] for r in br],
        'all_payloads_equal':all(x['full_payload_equal'] for x in per),
        'all_records_equal':all(x['full_record_equal'] for x in per),
        'source_owner':ha['ownerId'],'restored_owner':hb['ownerId'],
        'header_differences':differences({k:v for k,v in ha.items() if k not in ['checksum','entries']},{k:v for k,v in hb.items() if k not in ['checksum','entries']},'envelope'),
        'all_field_differences':diff,'per_record':per,'source_relationships':relation_a,'restored_relationships':relation_b,
        'relationships_equal':relation_a==relation_b,'all_relationship_targets_present':all(e['target_record_present'] for e in relation_a+relation_b),
        'source_ordering':order_a,'restored_ordering':order_b,'ordering_equal':order_a==order_b,'authored_note_checks':note_checks,
        'timestamp_differences':[d for d in diff if any(k in d['path'] for k in ['createdAt','updatedAt','recordedAt','/date'])],
        'owner_remaps':[d for d in diff if any(k in d['path'] for k in ['/userId','/ownerId'])]
    }
    (outdir/'native-restored-records.json').write_text(json.dumps(b,ensure_ascii=False,indent=2))
    (outdir/'native-value-order-relationship-comparison.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    summary={k:v for k,v in report.items() if k not in ['per_record','source_relationships','restored_relationships','source_ordering','restored_ordering','all_field_differences','owner_remaps']}
    summary['field_difference_count']=len(diff)
    summary['owner_remap_count']=len(report['owner_remaps'])
    summary['difference_fields']=dict(Counter(d['path'].rsplit('/',1)[-1] for d in diff))
    print(json.dumps(summary,ensure_ascii=False,indent=2))
    return report
if __name__=='__main__':run(*sys.argv[1:4])
