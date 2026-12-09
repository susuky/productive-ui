"""Stage only completed, explicitly owned publication paths."""
from pathlib import Path
import json,subprocess
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/verified-candidates-370'
E=R/'evidence/v08/release-checks/verified-candidates-370'
A=R/'.artifacts/release-checks/verified-candidates-370'
assert not subprocess.check_output(['git','diff','--cached','--name-only'],cwd=R,text=True).strip(),'Index has other work'
assert (E/'release-assets.json').exists()
fixed=['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html']
dirs=['skills/productive-ui']
labels=['actual-refinement-358','skill-refinement-359','actual-refinement-365','actual-refinement-368','release-checks/skill-integration-363','release-checks/verified-candidates-362','release-checks/verified-candidates-370']
for label in labels:dirs.extend(['docs/reviews/v08/'+label,'evidence/v08/'+label])
dirs.extend(['docs/reviews/v08/kanso-cold-361','evidence/v08/kanso-cold-361','evidence/v08/atlas-cold-364'])
for name in ['criteria-sealed.json','first-impression-blank.md','first-impression-complete.md','phase1-final.md','phase1-score.json','phase1-seal.json','PUBLIC-MATERIALS.md']:
 fixed.append('docs/reviews/v08/atlas-cold-364/'+name)
files=set(fixed)
excluded=[]
for rel in dirs:
 base=R/rel
 assert base.exists(),rel
 for p in base.rglob('*'):
  if not p.is_file() or p.is_symlink():continue
  name=p.relative_to(R).as_posix();parts=p.relative_to(base).parts
  reason=None
  if any('phase2' in x for x in parts):reason='ongoing phase2'
  if any(x in {'private','__pycache__','node_modules','vite-cache'} for x in parts):reason='private or generated runtime'
  if p.name.endswith('-private.log') or 'access-private' in p.name:reason='local access material'
  if name.startswith('evidence/v08/kanso-cold-361/') and p.name in {'worker-input.jsonl','worker-output.jsonl','owned-process-timeline.jsonl'}:reason='ongoing shared reviewer log'
  if name=='evidence/v08/atlas-cold-364/actions.jsonl':reason='ongoing shared reviewer actions'
  if reason:excluded.append({'path':name,'reason':reason});continue
  files.add(name)
missing=[p for p in sorted(files) if not (R/p).is_file()]
assert not missing,missing
large=[{'path':p,'bytes':(R/p).stat().st_size} for p in files if (R/p).stat().st_size>=100*1024*1024]
assert not large,large
staged_skill={p.relative_to(R/'skills/productive-ui').as_posix():p.read_bytes() for p in (R/'skills/productive-ui').rglob('*') if p.is_file() and '__pycache__' not in p.parts}
used_skill={p.relative_to(R/'docs/reviews/v08/skill-refinement-359/after').as_posix():p.read_bytes() for p in (R/'docs/reviews/v08/skill-refinement-359/after').rglob('*') if p.is_file() and '__pycache__' not in p.parts}
assert staged_skill==used_skill and len(staged_skill)==60
(E/'stage-scope.json').write_text(json.dumps({'files':sorted(files),'excluded':excluded,'skillFiles':60,'completeSkillFilesEqual':True},indent=2))
files.add(str((E/'stage-scope.json').relative_to(R)))
paths=A/'stage-paths.bin';paths.write_bytes(b''.join(p.encode()+b'\0' for p in sorted(files)))
p=subprocess.run(['git','add','--pathspec-from-file='+str(paths),'--pathspec-file-nul'],cwd=R,text=True,capture_output=True)
(E/'stage.log').write_text(p.stdout+p.stderr);assert p.returncode==0
summary=subprocess.check_output(['git','diff','--cached','--stat'],cwd=R,text=True)
(E/'stage-summary.txt').write_text(summary)
print(json.dumps({'selectedFiles':len(files),'excludedFiles':len(excluded),'skillFiles':60,'summaryTail':summary.splitlines()[-1]},ensure_ascii=False),flush=True)
clean=A/'clean-checkout';assert not clean.exists()
clean.mkdir()
p=subprocess.run(['git','checkout-index','--all','--prefix='+str(clean)+'/'],cwd=R,text=True,capture_output=True)
(E/'clean-export.log').write_text(p.stdout+p.stderr);assert p.returncode==0
print('CLEAN_STAGED_EXPORT',str(clean),flush=True)
