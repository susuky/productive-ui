import importlib.util,json
from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui');base=root/'evidence/v08/actual-cold-322'
spec=importlib.util.spec_from_file_location('native',root/'docs/reviews/v08/actual-cold-322/compare-native.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
a=m.atlas(root/'evidence/v08/actual-refinement-314/inputs/atlas-original.atlas');z,k=m.kanso(root/'evidence/v08/actual-refinement-323/inputs/kanso-fresh-next-edit.zip')
originals={}
for key,x in a['blobs'].items():originals.setdefault(x['name'],[]).append({'product':'atlas','id':key,'bytes':x['bytes']})
for x in k['attachments']:originals.setdefault(x['name'],[]).append({'product':'kanso','id':x['id'],'bytes':z.read('attachments/'+x['path'])})
f=k['captureDrafts'][0]['files'][0];originals.setdefault('original-unsaved-draft-attachment.txt',[]).append({'product':'kanso','id':'unfinished capture draft','bytes':z.read(f['path'])})
rows=[]
for r in json.loads((base/'NATIVE-DOWNLOAD-RECEIPTS.json').read_text()):
 p=root/r['file']
 if p.suffix in ['.atlas','.zip']:continue
 source=originals[p.name];data=p.read_bytes();matches=[x for x in source if data==x['bytes']]
 rows.append({'file':r['file'],'nativeCompletedEvent':r['event'],'actualBytes':len(data),'inputOriginalName':p.name,'matchingOriginalIds':[x['id'] for x in matches],'directBytesEqual':bool(matches),'newWorkAttachment':r['file'].startswith('evidence/v08/actual-cold-322/downloads/101-')})
result={'method':'Direct byte comparison with files extracted from the unmodified original native inputs. Files sharing the same name are matched to original IDs by exact bytes; original note relationships are separately checked by native business comparison.','downloadsCompared':len(rows),'allDirectBytesEqual':all(r['directBytesEqual'] for r in rows),'rows':rows}
(base/'ALL-NATIVE-ORIGINAL-BYTES.json').write_text(json.dumps(result,indent=2));print(json.dumps({k:v for k,v in result.items() if k!='rows'},indent=2))
