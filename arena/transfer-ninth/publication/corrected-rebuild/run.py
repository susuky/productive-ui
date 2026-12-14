from pathlib import Path
import json,subprocess,shutil,sys,datetime
ROOT=Path.cwd();PUB=ROOT/'arena/transfer-ninth';HERE=PUB/'publication/corrected-rebuild';WORK=ROOT/'.artifacts/joint-iteration/transfer-ninth/publication/corrected-rebuild-work'
rows=json.loads((PUB/'follow-up/manifest.json').read_text())['rows']
assert len(rows)==6
manifest=json.loads((PUB/'publication/editable-sources.json').read_text())['runs']
result={'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'Public helper prepares preserved first sources, applies separate reviewed patches, restores pinned dependencies and produces actual selectable offline SVG. Independent behavior reviews remain separate.','runs':[]}
for r in rows:
 rid=r['id'];out=WORK/rid;rec={'id':rid,'steps':[]};result['runs'].append(rec)
 cmds=[[sys.executable,str(PUB/'prepare-corrected.py'),rid,'--output',str(out)]]
 for name,argv,cwd in [('prepare',cmds[0],ROOT),('install',['npm','install','--prefix',manifest[rid]['dependencyDirectory'],'--ignore-scripts','--package-lock=false','--no-audit','--no-fund'],out),('build',manifest[rid]['buildArgv'],out),('browser',['node',str(HERE/'probe.cjs'),rid,str(out/'site')],ROOT)]:
  step=subprocess.run(argv,cwd=cwd,capture_output=True,text=True,timeout=90)
  (HERE/f'{rid}-{name}.log').write_text(step.stdout+step.stderr);rec['steps'].append({'name':name,'argv':argv,'exitCode':step.returncode})
  (HERE/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
  if step.returncode:print(json.dumps(rec),flush=True);sys.exit(step.returncode)
 rec['status']='pass';rec['artifact']=f'{rid}/export.svg';rec['browser']=f'{rid}/result.json'
 shutil.rmtree(out);rec['regenerableCopyRemoved']=True
 (HERE/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(rec),flush=True)
result['endedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
(HERE/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
