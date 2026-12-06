"""Commit only the completed catalog correction and its frozen review/evidence."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,sys
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/skill-evolution-114'
def run(argv):
    return subprocess.run(argv,cwd=R,capture_output=True,text=True)
assert json.loads((E/'integration.json').read_text())['changesIntegrated']
check=run([sys.executable,'scripts/check.py'])
(E/'publication-repository-check.log').write_text(check.stdout+check.stderr)
assert check.returncode==0,check.stderr
fixed=['skills/productive-ui/scripts/design-catalog.py','skills/productive-ui/data/design-catalog.json','README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/reviews/v08/kanso-cold-106/phase2.md','docs/reviews/v08/kanso-cold-106/phase2-result.json']
checkdiff=run(['git','diff','--check','--',*fixed])
(E/'publication-source-diff.log').write_text(checkdiff.stdout+checkdiff.stderr)
assert checkdiff.returncode==0
initial=run(['git','diff','--cached','--name-only'])
assert initial.returncode==0 and not initial.stdout.strip(),'Existing staged work requires explicit integration'
selected=set(fixed)
for dirname in ['docs/reviews/v08/skill-evolution-114','evidence/v08/skill-evolution-114','evidence/v08/kanso-cold-106/phase2']:
    for p in (R/dirname).rglob('*'):
        if p.is_file() and p.name not in ['publication-git-process.log','publication-git.json']:
            selected.add(str(p.relative_to(R)))
selected.add(str((E/'publication-scope.json').relative_to(R)))
scope={'at':datetime.now(timezone.utc).isoformat(),'paths':sorted(selected),'sourceOnlyActualProductsUntouched':True,'frozenReview':'kanso-cold-106/phase2.md'}
(E/'publication-scope.json').write_text(json.dumps(scope,ensure_ascii=False,indent=2)+'\n')
stage=run(['git','add','-f','--',*sorted(selected)])
assert stage.returncode==0,stage.stderr
staged=run(['git','diff','--cached','--name-only','-z']).stdout.split('\0')
assert set(x for x in staged if x)<=selected,'Unexpected staged path'
commit=run(['git','commit','-m','Fix framework version lookup and publish independent package review'])
assert commit.returncode==0,commit.stdout+commit.stderr
revision=run(['git','rev-parse','HEAD']).stdout.strip()
print('COMMITTED114',revision,'files',len([x for x in staged if x]),flush=True)
push=run(['git','push','origin','HEAD:main'])
result={'at':datetime.now(timezone.utc).isoformat(),'commit':revision,'stagedFiles':len([x for x in staged if x]),'commitExitCode':commit.returncode,'commitOutput':commit.stdout+commit.stderr,'pushExitCode':push.returncode,'pushOutput':push.stdout+push.stderr}
(E/'publication-git.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('PUSH114',push.returncode,push.stdout,push.stderr,flush=True)
assert push.returncode==0
