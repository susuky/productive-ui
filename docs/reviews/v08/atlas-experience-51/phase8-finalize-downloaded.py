#!/usr/bin/env python3
from pathlib import Path
import json,struct,difflib,shutil
ROOT=Path('/home/nvidia/ping/productive-ui');OUT=ROOT/'.artifacts/atlas-experience-51';SRC=OUT/'source';DOC=ROOT/'docs/reviews/v08/atlas-experience-51';EVIDENCE=ROOT/'evidence/v08/atlas-experience-51'
def save_json(name,value):
 p=EVIDENCE/name;p.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n');return str(p)
checks=json.loads((EVIDENCE/'phase8-finish-results.json').read_text())
for key in ['error','traceback','failureView']:checks.pop(key,None)
checks['firstAttempt']='phase8-finish-results.json'
source2=json.loads((EVIDENCE/'phase2-resume-results.json').read_text());source3=json.loads((EVIDENCE/'phase3-transfer-results.json').read_text())
helper=(DOC/'phase3-transfer.py').read_text();exec(helper[helper.index('def deep_diff('):helper.index('def native_export(')],globals())
try:
 paths=list(EVIDENCE.glob('final-native-source-*.atlas'));assert len(paths)==1,[str(p) for p in paths]
 p=paths[0];b=p.read_bytes();magic=b'TRAINING-ATLAS-BACKUP\n';n=struct.unpack('<I',b[len(magic):len(magic)+4])[0];header=json.loads(b[len(magic)+4:len(magic)+4+n])
 decoded=[json.loads(line) for line in b[-header['entries'][0]['byteLength']:].decode('utf-8').splitlines() if line.strip()]
 save_json('final-native-source-header-complete.json',header);save_json('final-native-source-export-complete.json',decoded)
 checks['finalNative']={'path':str(p),'header':header,'records':[r['value'] for r in decoded if r['type']=='record']}
 diff=deep_diff({r['id']:r for r in source2['native']['records']},{r['id']:r for r in checks['finalNative']['records']})
 save_json('final-native-all-record-field-differences.json',diff);checks['finalNativeDifferences']=diff;assert not diff
 code=(DOC/'phase7-finish.py').read_text()
 a=code.index(" checks['stage']='source-handoff'");z=code.index("\nexcept Exception as e:",a)
 code=code[a:z].replace("'apps/web/src/components/SetLogger.css','apps/web/src/lib/meal-totals.ts'","'apps/web/src/components/SetLogger.css','apps/web/src/components/SetLogger.tsx','apps/web/src/lib/meal-totals.ts'")
 exec('if True:\n'+code,globals())
 handoff=DOC/'phase8-handoff';handoff.mkdir(exist_ok=True)
 for name in ['source-before','source-after']:shutil.copytree(DOC/name,handoff/name,dirs_exist_ok=True)
 for name in ['candidate.patch','source-manifest.json']:shutil.copy2(DOC/name,handoff/name)
 shutil.copytree(SRC/'apps/web/dist',OUT/'dist-handoff-08',dirs_exist_ok=True)
 checks['passed']=True
except Exception as e:
 import traceback
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
finally:
 save_json('phase8-finalized-results.json',checks)
 print(json.dumps({'passed':checks['passed'],'error':checks.get('error'),'records':len(checks.get('finalNative',{}).get('records',[])),'files':len(checks.get('sourceManifest',[]))},ensure_ascii=False),flush=True)
