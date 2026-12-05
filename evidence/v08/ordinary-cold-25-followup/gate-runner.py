from pathlib import Path
import json,os,shutil,subprocess,sys,time
root=Path.cwd();ev=root/'evidence/v08/ordinary-cold-25-followup';run=root/'.artifacts/ordinary-cold-25-followup/verification-run';candidate=root/'docs/studies/stillwork/refinement-28'
(run/'scripts/fixtures').mkdir(parents=True,exist_ok=True);(run/'docs').mkdir(exist_ok=True)
for name in ['verify-demo.mjs','verify-quality.mjs']:
 shutil.copyfile(ev/'verification-after/scripts'/name,run/'scripts'/name)
shutil.copyfile(root/'scripts/verify-measurements.mjs',run/'scripts/verify-measurements.mjs')
shutil.copyfile(ev/'verification-after/scripts/fixtures/stillwork-workspace.json',run/'scripts/fixtures/stillwork-workspace.json')
if not (run/'skills').exists():(run/'skills').symlink_to(root/'skills',target_is_directory=True)
adapters=json.loads((ev/'H28-candidate-link-adapters.json').read_text())
for source in candidate.rglob('*'):
 if not source.is_file():continue
 rel=source.relative_to(candidate);dest=run/'docs'/rel;dest.parent.mkdir(parents=True,exist_ok=True)
 if source.suffix in ['.html','.js']:
  content=source.read_text()
  for a in adapters:
   if a.get('file','index.html')==str(rel):content=content.replace(a['candidate'],a['original'])
  dest.write_text(content)
 else:shutil.copyfile(source,dest)
def supplement(source,dest):
 for p in source.iterdir():
  d=dest/p.name
  if not d.exists():d.symlink_to(p,target_is_directory=p.is_dir())
  elif p.is_dir() and d.is_dir() and not d.is_symlink():supplement(p,d)
supplement(root/'docs',run/'docs')
env=os.environ.copy();env['DEMO_DOCS_ROOT']=str(run/'docs');env['VERIFY_OUTPUT_DIR']=str(ev/'verification-output')
checks=[]
commands=[(['node','--check',str(candidate/'demo/demo.js')],root),(['node','--check',str(candidate/'site.js')],root),(['node','--check','scripts/verify-demo.mjs'],run),(['node','--check','scripts/verify-quality.mjs'],run),(['python3','scripts/export-design-system.test.py'],root),(['node','scripts/verify-demo.mjs'],run),(['node','scripts/verify-quality.mjs'],run)]
for index,(argv,cwd) in enumerate(commands):
 start=time.time();p=subprocess.run(argv,cwd=cwd,env=env,capture_output=True,text=True)
 name=f'{index+1:02d}-'+Path(argv[-1]).name
 (ev/'verification-output').mkdir(exist_ok=True)
 (ev/'verification-output'/f'{name}.log').write_text(p.stdout+p.stderr)
 item={'argv':argv,'cwd':str(cwd.relative_to(root)),'exitCode':p.returncode,'seconds':round(time.time()-start,3),'log':str((ev/'verification-output'/f'{name}.log').relative_to(root))}
 checks.append(item);(ev/'verification-output/gates.json').write_text(json.dumps(checks,indent=2))
 print(json.dumps(item),flush=True);print((p.stdout+p.stderr)[-12000:],flush=True)
print(json.dumps({'passed':sum(x['exitCode']==0 for x in checks),'failed':sum(x['exitCode']!=0 for x in checks)}),flush=True)
sys.exit(1 if any(x['exitCode']!=0 for x in checks) else 0)
