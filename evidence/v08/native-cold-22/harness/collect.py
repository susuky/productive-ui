#!/usr/bin/env python3
import json,pathlib,re,shutil,sys
raw=pathlib.Path(sys.argv[1]);dest=pathlib.Path(sys.argv[2]);dest.mkdir(parents=True,exist_ok=True)
manifest=[]
used_names={}
for item in json.loads((raw/'attachments/manifest.json').read_text()):
    method=item['testIdentifier'].split('/')[-1].replace('()','')
    folder=dest/'attachments'/method;folder.mkdir(parents=True,exist_ok=True)
    for a in item['attachments']:
        if a['suggestedHumanReadableName'].startswith(('UI Snapshot', 'Synthesized Event', 'Screen Recording')): continue
        name=re.sub(r'_[0-9A-Fa-f-]{36}(\.[^.]+)$',r'\1',a['suggestedHumanReadableName'])
        name=re.sub(r'[^a-zA-Z0-9._-]','_',name)
        source=raw/'attachments'/a['exportedFileName']
        collision_key=(str(folder),name); used_names[collision_key]=used_names.get(collision_key,0)+1
        if used_names[collision_key]>1:
            parsed=pathlib.Path(name); name=parsed.stem+'-'+str(used_names[collision_key])+parsed.suffix
        target=folder/name
        shutil.copyfile(source,target)
        manifest.append({'path':str(target).split('/worktree/',1)[-1],'original_exported_filename':a['exportedFileName'],'test':item['testIdentifier'],'timestamp':a.get('timestamp'),'size_bytes':target.stat().st_size,'associated_with_failure':a['isAssociatedWithFailure']})
for name in ['test.log','stage.log','test-exit-code.txt','host-events.jsonl','host.log','host-health.json','cleanup-network.json','cleanup-snapshot.json','start.txt','end.txt']:
    if (raw/name).exists():shutil.copyfile(raw/name,dest/name)
(dest/'attachment-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'attachments':len(manifest),'screenshots':sum(x['path'].endswith('.png') for x in manifest),'destination':str(dest)},indent=2))
