#!/usr/bin/env python3
"""Preserve complete public169 inputs for native UI runs; inspect only archive data."""
def run():
    from pathlib import Path
    import json,zipfile,datetime
    R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/kanso-evolution-198';F=E/'fixtures'
    old=R/'evidence/v08/kanso-cold-169';docs=R/'docs/reviews/v08/kanso-cold-169'
    assert not F.exists();F.mkdir(parents=True)
    pairs=[(old/name,F/name) for name in ['baseline-native-full.zip','cold-offline-native-full.zip','native-clear-reproduction-full.zip']]
    pairs += [(docs/'original-media'/name,F/name) for name in ['workshop-layout.png','material-budget.csv','capture-doorway.txt']]
    pairs += [(docs/'workload-articles.json',F/'workload-articles.json')]
    copied=[]
    for source,target in pairs:
        target.write_bytes(source.read_bytes());assert target.read_bytes()==source.read_bytes()
        copied.append({'source':str(source.relative_to(R)),'target':str(target.relative_to(R)),'bytes':target.stat().st_size,'completeOriginalBytesEqual':True})
    inventories=[]
    for name in ['baseline-native-full.zip','cold-offline-native-full.zip','native-clear-reproduction-full.zip']:
        with zipfile.ZipFile(F/name) as archive:
            names=archive.namelist();workspace_name=next(n for n in names if n.endswith('workspace.json'))
            workspace=archive.read(workspace_name)
            (F/(name.replace('.zip','')+'-workspace.json')).write_bytes(workspace)
            values=json.loads(workspace)
            inventories.append({'archive':name,'bytes':(F/name).stat().st_size,'entries':[{'name':i.filename,'uncompressedBytes':i.file_size,'compressedBytes':i.compress_size,'dateTime':list(i.date_time),'compression':i.compress_type} for i in archive.infolist()],'workspaceEntry':workspace_name,'topLevelKeys':list(values),'collectionSizes':{key:len(value) for key,value in values.items() if isinstance(value,(dict,list))}})
    result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'onlySources':'Public completed kanso-cold-169 native fixtures and original media','completeOriginalCopies':copied,'archives':inventories}
    (E/'original-fixture-inventory.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'fixtureFiles':len(copied),'originalBytes':sum(p['bytes'] for p in copied),'archives':[{'name':i['archive'],'entries':len(i['entries']),'collections':i['collectionSizes']} for i in inventories]},ensure_ascii=False))
    return result
if __name__=='__main__':run()
