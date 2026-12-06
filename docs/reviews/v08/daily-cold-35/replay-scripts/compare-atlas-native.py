from pathlib import Path
import json, struct
D=Path('evidence/v08/daily-cold-35')
def read_bundle(path):
    raw=path.read_bytes()
    prefix=b'TRAINING-ATLAS-BACKUP\n'
    if not raw.startswith(prefix): raise ValueError('Unexpected native format')
    pos=len(prefix); n=struct.unpack_from('<I',raw,pos)[0]; pos+=4
    manifest=json.loads(raw[pos:pos+n]); pos+=n
    chunks=[]
    while pos<len(raw):
        native_identifier=raw[pos:pos+32].hex(); pos+=32
        size=struct.unpack_from('<I',raw,pos)[0];pos+=4
        payload=raw[pos:pos+size];pos+=size
        chunks.append({'nativeIdentifier':native_identifier,'byteLength':size,'lines':[json.loads(x) for x in payload.decode().splitlines()]})
    return {'manifest':manifest,'chunks':chunks}
def diff(a,b,p='$'):
    out=[]
    if type(a)!=type(b):
        return [{'path':p,'before':a,'after':b,'change':'type'}]
    if isinstance(a,dict):
        for k in sorted(set(a)|set(b)):
            if k not in a: out.append({'path':p+'.'+k,'after':b[k],'change':'added'})
            elif k not in b: out.append({'path':p+'.'+k,'before':a[k],'change':'removed'})
            else: out+=diff(a[k],b[k],p+'.'+k)
    elif isinstance(a,list):
        for i in range(max(len(a),len(b))):
            if i>=len(a):out.append({'path':f'{p}[{i}]','after':b[i],'change':'added'})
            elif i>=len(b):out.append({'path':f'{p}[{i}]','before':a[i],'change':'removed'})
            else:out+=diff(a[i],b[i],f'{p}[{i}]')
    elif a!=b:out.append({'path':p,'before':a,'after':b,'change':'value'})
    return out
def save(name,v): (D/name).write_text(json.dumps(v,ensure_ascii=False,indent=2))
a=read_bundle(D/'atlas-native-before-fresh-signin.atlas')
b=read_bundle(D/'atlas-native-after-fresh-signin.atlas')
save('atlas-native-before-bundle-complete.json',a)
save('atlas-native-after-bundle-complete.json',b)
def rows(x):
    return [line['value'] for c in x['chunks'] for line in c['lines'] if line['type']=='record']
ra,rb=rows(a),rows(b)
ma,mb={x['id']:x for x in ra},{x['id']:x for x in rb}
rd=diff(ma,mb,'recordsById')
native=diff(a,b)
inputs=json.loads((D/'atlas-original-inputs.json').read_text())
sessions=[x for x in rb if x['kind']=='sessions']
sets=[x for x in rb if x['kind']=='sets']
foods=[x for x in rb if x['kind']=='foods']
meals=[x for x in rb if x['kind']=='nutrition_records']
live=[x for x in sets if x['deletedAt'] is None]
expected=[(73.5,8,7.5),(75,6,8),(77.5,5,8.5),(47.5,9,7),(50,7,8)]
actual=[(x['data']['weight'],x['data']['reps'],x['data']['effort']) for x in live]
refs=[]
for x in rb:
    if x['kind'] in ('sets','blocks'):
        for k in ('sessionId','blockId','exerciseId'):
            if k in x['data']: refs.append({'recordId':x['id'],'field':k,'targetId':x['data'][k],'exists':x['data'][k] in mb})
f=foods[0];m=meals[0]
foodref=m['data']['calculation']['input']['items'][0]['food']['source']['sourceId']
refs.append({'recordId':m['id'],'field':'calculation.input.items[0].food.source.sourceId','targetId':foodref,'exists':foodref==f['id']})
checks={
'sessionNameComplete':sessions[0]['data']['name']==inputs['sessionName'],
'sessionNoteComplete':sessions[0]['data']['note']==inputs['sessionNotes'],
'fiveCorrectedLiveSets':sorted(actual)==sorted(expected),
'deletedBenchSetRetainedAsTombstone':any(x['deletedAt'] and (x['data']['weight'],x['data']['reps'],x['data']['effort'])==(50,8,8) for x in sets),
'exerciseNotesInFirstSet':all(any(x['data']['note']==e['notes'] for x in live) for e in inputs['exercises']),
'foodNameComplete':f['data']['name']==inputs['meal']['name'],
'foodNoteComplete':f['data']['note']==inputs['meal']['notes'],
'mealNoteComplete':m['data']['note']==inputs['meal']['notes'],
'nutrientValuesComplete':{x['nutrientId']:x['value'] for x in f['data']['nutrients']}=={'energy':'637','protein':'31','carbohydrate':'78','fat':'19'},
'mealCalculationComplete':all(m['data']['calculation']['totals'][k]['amount']==v for k,v in {'energy':'637','protein':'31','carbohydrate':'78','fat':'19'}.items()),
'referencesResolve':all(x['exists'] for x in refs)}
result={'beforeBundleId':a['manifest']['id'],'afterBundleId':b['manifest']['id'],'sameBundleId':a['manifest']['id']==b['manifest']['id'],'beforeSnapshotRevision':a['manifest']['snapshotRevision'],'afterSnapshotRevision':b['manifest']['snapshotRevision'],'beforeRecordCount':len(ra),'afterRecordCount':len(rb),'sameRecordIds':set(ma)==set(mb),'allNativeDifferences':native,'recordFieldDifferences':rd,'authoredValueChecks':checks,'allAuthoredValueChecksPass':all(checks.values()),'references':refs,'liveSets':actual,'deletedSetIds':[x['id'] for x in sets if x['deletedAt']],'excludedFields':[],'note':'Native bundle identifiers and existing bookkeeping fields are retained; no digest or checksum is calculated by this comparison.'}
save('atlas-native-field-comparison.json',result)
print(json.dumps({k:v for k,v in result.items() if k not in ['allNativeDifferences','recordFieldDifferences','references']}|{'nativeDifferenceCount':len(native),'recordDifferenceCount':len(rd),'relationshipCount':len(refs)},ensure_ascii=False,indent=2))
