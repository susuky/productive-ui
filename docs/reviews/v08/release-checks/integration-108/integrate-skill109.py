from pathlib import Path
from datetime import datetime,timezone
import json,shutil,subprocess
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-108'
m=json.loads((R/'docs/reviews/v08/ordinary-evolution-109/manifest.json').read_text())
rows=m['shippingPatch']['files']
for row in rows:assert (R/row['source']).read_bytes()==(R/row['preimage']).read_bytes(),row['source']
for row in rows:shutil.copy2(R/row['staged'],R/row['source'])
queries=[('台南獨立書店選書預留取書',True),('independent bookshop books reservation pickup',True),('急診 病床 分流',False)]
checks=[]
for query,expected in queries:
 result=subprocess.run(['python3','skills/productive-ui/scripts/design-catalog.py','search',query,'--kind','style'],cwd=R,capture_output=True,text=True)
 value=json.loads(result.stdout)
 checks.append({'query':query,'exitCode':result.returncode,'result':value,'expectFieldNotes':expected})
 assert result.returncode==0
 serialized=json.dumps(value,ensure_ascii=False)
 assert ('field-notes' in serialized)==expected,(query,value)
record={'at':datetime.now(timezone.utc).isoformat(),'files':[{'source':x['source'],'preimage':x['preimage'],'stagedSource':x['staged']} for x in rows],'sourceMatchesFrozenStaging':all((R/x['source']).read_bytes()==(R/x['staged']).read_bytes() for x in rows),'cliChecks':checks}
(E/'shipping-skill109-integration.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print('SHIPPING_SKILL109_INTEGRATED',len(rows),'CLI',len(checks))
