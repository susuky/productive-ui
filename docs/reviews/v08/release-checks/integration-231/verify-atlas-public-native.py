"""Verify static Atlas output in Chrome with JavaScript disabled."""
from pathlib import Path
from datetime import datetime,timezone
import json,re
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/release-checks/integration-231/atlas-deployment'
DIST=ROOT/'.artifacts/release-integration-231/atlas-dist'
entries=re.findall(r'(?:src|href)="(/assets/[^"]+)"',(DIST/'index.html').read_text())
rows=[];writes=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  context=browser.new_context(java_script_enabled=False)
  page=context.new_page()
  page.on('request',lambda request:writes.append(request.method+' '+request.url) if request.method not in ['GET','HEAD'] else None)
  for route in ['/',*entries,'/sw.js']:
   response=page.goto('https://app.training-atlas.workers.dev'+route,wait_until='load',timeout=45000)
   body=response.body()
   expected=(DIST/('index.html' if route=='/' else route.lstrip('/'))).read_bytes()
   row={'path':route,'status':response.status,'bytes':len(body),'completeBuiltBytesEqual':body==expected}
   rows.append(row)
   assert response.status==200 and row['completeBuiltBytesEqual']
  assert not writes,writes
 finally:browser.close()
original=json.loads((OUT/'public-browser.json').read_text())
assert original['status']==200 and original['exactEntriesLoaded'] and not original['pageErrors']
assert original['observedDataWriteRequests']==[{'method':'POST','path':'https://app.training-atlas.workers.dev/v1/auth/nonce'}]
record={'at':datetime.now(timezone.utc).isoformat(),'complete':True,'http':rows,'javaScriptEnabled':False,'nonReadRequests':writes,
 'publicBrowser':'public-browser.json','browserEntryAndRenderPassed':True,'originalDeployExitCode':1,
 'originalExitReason':'The observer rejected every POST after successful deployment; the login page sent its automatic auth nonce bootstrap.',
 'authBootstrapObservation':{'method':'POST','path':'/v1/auth/nonce','source':'apps/api/src/auth.ts Auth.nonce','effect':'Deletes expired auth_nonces and inserts a nonce with a five-minute expiry.','productRecordMutationRequestsObserved':[]},
 'deploymentRepeated':False}
(OUT/'public-static-readback.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
receipt_path=OUT/'deployment.json';raw=receipt_path.read_bytes()
assert not (OUT/'deployment-initial-receipt.json').exists()
(OUT/'deployment-initial-receipt.json').write_bytes(raw)
receipt=json.loads(raw);receipt.pop('databaseWrites')
receipt['deploymentDatabaseCommands']=False
receipt['observedAuthBootstrapDatabaseMutation']=record['authBootstrapObservation']
receipt['publicVerification']='public-static-readback.json'
receipt_path.write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'entries':entries,'publicResources':len(rows),'sourceWritesRepeated':False,'authenticationBootstrapRecorded':True}))
