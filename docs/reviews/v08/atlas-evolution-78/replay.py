#!/usr/bin/env python3
"""One command, fresh empty workspaces, frozen build, all native fields, automatic cleanup."""
from pathlib import Path
from datetime import datetime,timezone
import importlib.util,json,os,shutil,signal,socket,subprocess
ROOT=Path(__file__).resolve().parents[4];DOC=ROOT/'docs/reviews/v08/atlas-evolution-78';BASE=ROOT/'.artifacts/atlas-evolution-78';EVIDENCE=ROOT/'evidence/v08/atlas-evolution-78';DIST=BASE/'dist-frozen'
def listening(port):
 with socket.socket() as sock:sock.settimeout(.3);return sock.connect_ex(('127.0.0.1',port))==0
for port in [23078,23079,23081]:
 if listening(port):raise SystemExit('A replay port is occupied: '+str(port))
if not (DIST/'index.html').exists():raise SystemExit('Frozen distribution is missing')
stamp=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ');own=BASE/('replay-'+stamp);out=EVIDENCE/('replay-'+stamp);own.mkdir();out.mkdir()
archive=ROOT/'evidence/v08/atlas-evolution-67/originals/complete61-source.atlas';shutil.copy2(archive,own/'complete61-source.atlas')
spec=importlib.util.spec_from_file_location('native',DOC/'compare-native.py');native=importlib.util.module_from_spec(spec);spec.loader.exec_module(native);rows,_=native.read(archive);(own/'original-native.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
actions=[json.loads(line) for line in (DOC/'replay-actions.jsonl').read_text().splitlines() if line.strip()];actions=[a for a in actions if a.get('id') not in ['affected-tests','typecheck-selected','build-selected'] and not a.get('close')]
for a in actions:a['code']=a['code'].replace("path.join(own,'dist-candidate')",json.dumps(str(DIST)))
actions.append({'id':'planned-partial-finish','code':"return await eval(fs.readFileSync(path.join(docs,'planned-ui.js'),'utf8'))"})
payload='\n'.join(json.dumps(a,ensure_ascii=False) for a in actions)+'\n'+json.dumps({'close':True})+'\n';(out/'input.jsonl').write_text(payload)
env={**os.environ,'ATLAS78_WORKSPACE':str(own),'ATLAS78_EVIDENCE':str(out),'ATLAS78_SOURCE':str(BASE/'source'),'ATLAS78_DIST':str(DIST)}
report={'startedAt':datetime.now(timezone.utc).isoformat(),'dist':str(DIST),'workspace':str(own),'evidence':str(out),'result':'running','actionCount':len(actions)};stdout=stderr='';process=None
try:
 process=subprocess.Popen(['node',str(DOC/'worker.cjs')],cwd=ROOT,env=env,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,start_new_session=True)
 try:stdout,stderr=process.communicate(payload,timeout=900)
 except subprocess.TimeoutExpired:
  os.killpg(process.pid,signal.SIGTERM);stdout,stderr=process.communicate(timeout=20);raise RuntimeError('Replay exceeded 900 seconds; captured output retained')
 results=[json.loads(x) for x in stdout.splitlines() if x.startswith('{')];report['completedActions']=len([x for x in results if 'id'in x]);report['actionFailures']=[x for x in results if x.get('ok') is False];report['closed']=results[-1] if results else None
 report['comparisons']=[]
 for name,a,b in [('compare-first-import.json',own/'original-native.json',out/'source-imported.atlas'),('compare-source-final.json',own/'expected-final-native.json',out/'source-final.atlas'),('compare-transfer-final.json',out/'source-final.atlas',out/'transfer-final.atlas')]:
  comparison=native.run(a,b);(out/name).write_text(json.dumps(comparison,ensure_ascii=False,indent=2));report['comparisons'].append({'file':name,**{k:comparison[k] for k in ['actualRecordCount','actualRelationshipCount','comparedLeafFields','substantiveDifferenceCount','metadataDifferenceCount','relationshipDifferences']}})
  if comparison['actualRecordCount']!=16 or comparison['actualRelationshipCount']!=24 or comparison['substantiveDifferenceCount'] or comparison['relationshipDifferences']:raise RuntimeError('Native content differs: '+name)
 before,_=native.read(out/'workflow-before-finish.atlas');after,_=native.read(out/'workflow-after-finish.atlas');state=json.loads((out/'planned-workflow.json').read_text());session_id=state['sessionId'];before_rows=[x['value'] for x in before if x['type']=='record'];after_rows=[x['value'] for x in after if x['type']=='record'];before_session=next(x for x in before_rows if x['id']==session_id);after_session=next(x for x in after_rows if x['id']==session_id)
 if before_session['data']['status']!='active' or after_session['data']['status']!='completed':raise RuntimeError('Finish did not exclusively transition the session')
 sets=sorted([x for x in after_rows if x['kind']=='sets' and x['data']['sessionId']==session_id],key=lambda x:x['data']['position'])
 for actual,expected in zip(sets,state['expected']):
  if any(actual['data'].get(k)!=v for k,v in expected.items()):raise RuntimeError('Recorded/planned row changed: '+actual['id'])
 if len(sets)!=state['count']:raise RuntimeError('Set count changed')
 before_session['data']['status']='completed';before_session['data']['recordedAt']=after_session['data']['recordedAt'];expected_path=out/'workflow-expected-finished.json';expected_path.write_text(json.dumps(before,ensure_ascii=False,indent=2));comparison=native.run(expected_path,out/'workflow-after-finish.atlas');(out/'compare-planned-finish.json').write_text(json.dumps(comparison,ensure_ascii=False,indent=2));report['plannedFinish']={k:comparison[k] for k in ['actualRecordCount','actualRelationshipCount','comparedLeafFields','substantiveDifferenceCount','metadataDifferenceCount','relationshipDifferences']};report['plannedFinish']['setStatuses']=[x['data']['status'] for x in sets]
 if comparison['substantiveDifferenceCount'] or comparison['relationshipDifferences']:raise RuntimeError('Partial Finish changed a non-target field')
 if report['actionFailures'] or report['completedActions']!=len(actions) or process.returncode:raise RuntimeError('An action did not complete successfully')
 report['result']='completed'
except BaseException as error:
 report['result']='failed';report['error']=str(error)
finally:
 if process and process.poll() is None:
  os.killpg(process.pid,signal.SIGTERM)
  try:process.wait(timeout=20)
  except subprocess.TimeoutExpired:os.killpg(process.pid,signal.SIGKILL);process.wait()
 (out/'stdout.jsonl').write_text(stdout);(out/'stderr.log').write_text(stderr)
 for name in ['original-native.json','expected-final-native.json','complete61-source.atlas']:
  if (own/name).exists():shutil.copy2(own/name,out/name)
 report['finishedAt']=datetime.now(timezone.utc).isoformat();report['portsClosed']={str(p):not listening(p) for p in [23078,23079,23081]};report['runtimeCleanup']='owned runtime databases and browser profiles removed after preserving native archives, expected records, screenshots and complete output';shutil.rmtree(own);(out/'replay-result.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));(EVIDENCE/'latest-replay.json').write_text(json.dumps({'evidence':str(out),'result':report['result']},indent=2));print(json.dumps(report,ensure_ascii=False))
raise SystemExit(0 if report['result']=='completed' else 1)
