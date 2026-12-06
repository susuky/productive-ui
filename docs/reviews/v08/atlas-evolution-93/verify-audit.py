from pathlib import Path
import sys,json,os,signal,time,traceback
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/atlas-evolution-93';E=R/'evidence/v08/atlas-evolution-93'
sys.path.insert(0,str(R/'evidence/v08/atlas-evolution-85/replay-source'))
import harness85 as h
h.OWN=W;h.EVID=E;h.DOC=R/'docs/reviews/v08/atlas-evolution-93'
es=(R/'skills/productive-ui/scripts/text-enlargement.mjs').read_text()
scale='('+es[es.index('export async function enlargeText'):es.index('export async function observeEnlargedText')].replace('export ','',1).strip()+')'
audit=(R/'skills/productive-ui/scripts/audit-interface.mjs').read_text()
audit='('+audit[audit.index('export function auditInterface'):].replace('export ','',1).strip()+')'
measure=(R/'skills/productive-ui/scripts/measure-workspace.mjs').read_text()
measure='('+measure[measure.index('export function measureWorkspace'):].replace('export ','',1).strip()+')'
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
servicesStart=len(json.loads((W/'owned-services.json').read_text()))
try:
 runtimes={name:h.start_runtime(name,port,dist) for name,port,dist in [('baseline',23693,R/'.artifacts/atlas-evolution-85/dist-integrated-actual'),('candidate',23694,W/'dist-frozen')]}
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=h.CHROME,headless=True,args=['--no-sandbox'])
  try:
   reports={}
   for name,port in [('baseline',23693),('candidate',23694)]:
    c=b.new_context(viewport={'width':1440,'height':960},timezone_id='Asia/Taipei');p=c.new_page()
    h.fresh(p,port,h.TRAIN);h.login(p,runtimes[name]);h.fresh(p,port,h.TRAIN);h.expand_sets(p)
    p.evaluate("document.documentElement.style.setProperty('font-size','16px','important');document.documentElement.style.setProperty('zoom','1','important')")
    scaling=p.evaluate(scale,{'factor':2,'includeRoot':False});assert scaling['complete']
    result=p.evaluate(audit,{});bounds=p.evaluate(measure,{'workspace':'select[aria-label="第 1 組 RPE"]'})
    rpe=[x for x in result['findings'] if x['rule']=='control-clipped-by-ancestor' and x.get('name')=='第 1 組 RPE']
    reports[name]={'audit':result,'measureWorkspace':bounds,'scale':scaling,'rpeFindings':rpe}
    if name=='baseline':assert rpe and rpe[0]['clippedWidth']>34 and not bounds['workspace']['fullyWithinClip']
    else:assert not rpe and bounds['workspace']['fullyWithinClip']
    save('audit-'+name,reports[name]);c.close()
   save('audit-regression',{'at':datetime.now(timezone.utc).isoformat(),'pass':True,'baselineRpeFindings':len(reports['baseline']['rpeFindings']),'candidateRpeFindings':len(reports['candidate']['rpeFindings']),'baselineLostWidth':reports['baseline']['rpeFindings'][0]['clippedWidth'],'candidateFullyWithinClip':reports['candidate']['measureWorkspace']['workspace']['fullyWithinClip']})
   print('ACTUAL_RPE_AUDIT_REGRESSION_PASS',flush=True)
  finally:b.close()
finally:
 for service in json.loads((W/'owned-services.json').read_text())[servicesStart:]:
  proc=Path('/proc')/str(service['pid'])
  if proc.exists():
   assert str(W).encode() in (proc/'environ').read_bytes()
   os.kill(service['pid'],signal.SIGTERM)
