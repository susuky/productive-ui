from pathlib import Path
import sys,json
sys.path.insert(0,'/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-308')
from kanso_roundtrip_compare import pair,canon,TABLES,identity
from native_business import kanso,OUT,ROOT
from compare_native import diff,attachment_file
a=OUT/'downloads/kanso-genuine-new-work-native-export/kanso-workspace-2026-12-08.zip'
b=OUT/'downloads/kanso-second-empty-restored-native-export/kanso-workspace-2026-12-08.zip'
pair(a,b,'kanso-second-empty-full-roundtrip')
original,of=kanso(ROOT/'evidence/v08/actual-refinement-294/inputs/kanso-fresh-next-edit.zip');final,ff=kanso(b)
oc,fc=canon(original),canon(final);preserved=dict(fc);new={}
for t in TABLES:
 if isinstance(oc.get(t),list):
  wanted={identity(x) for x in oc[t]};new[t]=[x for x in fc.get(t,[]) if identity(x) not in wanted];preserved[t]=[x for x in fc.get(t,[]) if identity(x) in wanted]
changes=diff(oc,preserved)
downloads=[]
payloads={}
for att in original['attachments']:payloads.setdefault(att['name'],[]).append(attachment_file(att,of)[0])
for d in original.get('captureDrafts',[]):
 for f in d.get('files',[]):payloads.setdefault(f['name'],[]).append(of[f['path']])
for receipt in sorted((OUT/'downloads').glob('kanso-*.json')):
 d=json.loads(receipt.read_text());p=Path(d.get('completed',{}).get('filePath',''))
 if p.is_file() and p.name in payloads:
  actual=p.read_bytes();downloads.append({'receipt':str(receipt),'path':str(p),'bytes':len(actual),'originalBytesEqual':any(actual==x for x in payloads[p.name])})
report={'originalInput':str(ROOT/'evidence/v08/actual-refinement-294/inputs/kanso-fresh-next-edit.zip'),'finalNativeExport':str(b),'allOriginalBusinessDifferences':changes,'newNativeBusinessRows':new,'actualOriginalDownloadReadbacks':downloads,'method':'All native business fields, no string trimming; same explicit portable address mappings as roundtrip report. Every actual completed original-file download read directly and compared to original bytes.'}
(OUT/'kanso-final-complete-original-preservation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
summary={'originalBusinessDifferences':len(changes),'paths':[x['path'] for x in changes],'finalCounts':{t:len(final[t]) for t in TABLES if isinstance(final.get(t),list)},'newCounts':{t:len(v) for t,v in new.items()},'actualOriginalDownloads':len(downloads),'allActualOriginalDownloadsExact':all(d['originalBytesEqual'] for d in downloads),'newLinks':new.get('links'),'newNoteIds':[x['id'] for x in new.get('notes',[])]}
(OUT/'kanso-final-complete-original-preservation-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2));print(json.dumps(summary,ensure_ascii=False))
