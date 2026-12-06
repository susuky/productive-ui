from pathlib import Path
import subprocess,json
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-86'
paths=['evidence/v08/atlas-evolution-85/replay-source/authored-fixture-v2.json', 'evidence/v08/atlas-evolution-85/replay-source/fixture-state.json', 'evidence/v08/atlas-evolution-85/replay-source/harness85.py', 'evidence/v08/ordinary-cold-88/replay-source/scaling-verified.cjs', 'evidence/v08/ordinary-cold-88/replay-source/matrix.cjs', 'docs/reviews/v08/atlas-evolution-85/README.md', 'docs/reviews/v08/ordinary-cold-88/findings.md', 'docs/reviews/v08/ordinary-cold-88/phase1-report.md', 'evidence/v08/release-checks/integration-86/ci-public-link-repair.json']
for label,cmd in [('check',['python3','scripts/check.py']),('stage',['git','add','--',*paths]),('commit',['git','commit','-m','Publish the exact replay sources referenced by frozen reviews']),('push',['git','push','origin','main'])]:
 with (E/('link-repair-'+label+'.log')).open('w') as f:r=subprocess.run(cmd,cwd=R,stdout=f,stderr=subprocess.STDOUT)
 print(label,r.returncode,flush=True)
 if r.returncode:raise SystemExit(r.returncode)
print(subprocess.check_output(['git','rev-parse','HEAD'],cwd=R,text=True),flush=True)
