#!/usr/bin/env python3
"""Reproduce the five affected test files, typecheck, and build using shared dependencies/media."""
from pathlib import Path
from datetime import datetime,timezone
import json,os,shutil,signal,subprocess
ROOT=Path(__file__).resolve().parents[4];DOC=ROOT/'docs/reviews/v08/atlas-evolution-78';BASE=ROOT/'.artifacts/atlas-evolution-78';EVIDENCE=ROOT/'evidence/v08/atlas-evolution-78'
percent=int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))
assert percent<80
stamp=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ');own=BASE/('verify-'+stamp);out=EVIDENCE/('verify-'+stamp);own.mkdir();out.mkdir()
code="const tests=await command(['node','--experimental-transform-types','--test','tests/meal-totals.test.ts','tests/training-save-planned.test.ts','tests/training-logging.test.ts','tests/training-batch-entry.test.ts','tests/overview-reading.test.ts'],'affected-tests.log');if(tests.code)throw Error('Affected tests failed');const types=await command(['npm','run','typecheck'],'typecheck.log');if(types.code)throw Error('Typecheck failed');const build=await thinBuild('dist-rebuilt');return {tests,types,build};"
payload=json.dumps({'id':'build-gates','code':code})+'\n'+json.dumps({'close':True})+'\n';(out/'input.jsonl').write_text(payload)
env={**os.environ,'ATLAS78_WORKSPACE':str(own),'ATLAS78_EVIDENCE':str(out),'ATLAS78_SOURCE':str(BASE/'source')}
process=None;stdout=stderr='';report={'result':'running','evidence':str(out)}
try:
 process=subprocess.Popen(['node',str(DOC/'worker.cjs')],cwd=ROOT,env=env,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,start_new_session=True)
 stdout,stderr=process.communicate(payload,timeout=240)
 rows=[json.loads(x) for x in stdout.splitlines() if x.startswith('{')];gate=next(x for x in rows if x.get('id')=='build-gates')
 report.update({'result':'completed' if gate.get('ok') and process.returncode==0 else 'failed','gate':gate,'closed':rows[-1]})
except BaseException as error:report.update({'result':'failed','error':str(error)})
finally:
 if process and process.poll() is None:
  os.killpg(process.pid,signal.SIGTERM)
  try:stdout,stderr=process.communicate(timeout=20)
  except subprocess.TimeoutExpired:os.killpg(process.pid,signal.SIGKILL);stdout,stderr=process.communicate()
 (out/'stdout.jsonl').write_text(stdout);(out/'stderr.log').write_text(stderr);shutil.rmtree(own)
 report['rebuildableWorkspaceRemoved']=True;(out/'result.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False))
raise SystemExit(0 if report['result']=='completed' else 1)
