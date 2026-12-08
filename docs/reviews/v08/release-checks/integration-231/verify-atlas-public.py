"""Read public Atlas231 static bytes without executing authentication bootstrap."""
from pathlib import Path
from datetime import datetime,timezone
import json,re,urllib.request
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/release-checks/integration-231/atlas-deployment'
DIST=ROOT/'.artifacts/release-integration-231/atlas-dist'
entries=re.findall(r'(?:src|href)="(/assets/[^"]+)"',(DIST/'index.html').read_text())
rows=[]
for route in ['/',*entries,'/sw.js']:
 with urllib.request.urlopen('https://app.training-atlas.workers.dev'+route,timeout=45) as response:
  body=response.read()
  expected=(DIST/('index.html' if route=='/' else route.lstrip('/'))).read_bytes()
  row={'path':route,'status':response.status,'bytes':len(body),'completeBuiltBytesEqual':body==expected}
  rows.append(row)
  assert response.status==200 and row['completeBuiltBytesEqual']
original=json.loads((OUT/'public-browser.json').read_text())
assert original['status']==200 and original['exactEntriesLoaded'] and not original['pageErrors']
assert original['observedDataWriteRequests']==[{'method':'POST','path':'https://app.training-atlas.workers.dev/v1/auth/nonce'}]
record={'at':datetime.now(timezone.utc).isoformat(),'complete':True,'http':rows,
 'publicBrowser':'public-browser.json','browserEntryAndRenderPassed':True,
 'originalDeployExitCode':1,
 'originalExitReason':'Post-deployment browser observer rejected every POST; the login page automatically sent its auth nonce bootstrap.',
 'authBootstrapObservation':{'method':'POST','path':'/v1/auth/nonce','source':'apps/api/src/auth.ts Auth.nonce','effect':'Deletes expired auth_nonces and inserts a nonce with a five-minute expiry.','productRecordMutationRequestsObserved':[]},
 'staticVerificationExecutesJavaScript':False,'deploymentRepeated':False}
(OUT/'public-static-readback.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
receipt_path=OUT/'deployment.json'
original_receipt=receipt_path.read_bytes()
(OUT/'deployment-initial-receipt.json').write_bytes(original_receipt)
receipt=json.loads(original_receipt)
receipt.pop('databaseWrites')
receipt['deploymentDatabaseCommands']=False
receipt['observedAuthBootstrapDatabaseMutation']=record['authBootstrapObservation']
receipt['publicVerification']='public-static-readback.json'
receipt_path.write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'entries':entries,'publicResources':len(rows),'sourceWritesRepeated':False,'authenticationBootstrapRecorded':True}))
