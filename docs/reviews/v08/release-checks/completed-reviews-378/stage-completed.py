from pathlib import Path
import json,subprocess
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/completed-reviews-378'
E=R/'evidence/v08/release-checks/completed-reviews-378'
A=R/'.artifacts/release-checks/completed-reviews-378'
assert subprocess.run(['git','diff','--cached','--quiet'],cwd=R).returncode==0
selected=set()
def include_file(p):
    if p.is_file():selected.add(p.relative_to(R).as_posix())
def include_dir(rel,exclude=()):
    for p in (R/rel).rglob('*'):
        if p.is_file() and p.name not in exclude:include_file(p)
for rel in ['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html','.github/workflows/notify-search.yml','.github/workflows/publish-skill.yml']:
    include_file(R/rel)
for rel in ['docs/reviews/v08/kanso-cold-361/phase2','evidence/v08/kanso-cold-361/phase2','evidence/v08/atlas-cold-364/phase2','docs/reviews/v08/release-checks/verified-candidates-370','evidence/v08/release-checks/verified-candidates-370','docs/reviews/v08/release-checks/install-376','docs/reviews/v08/release-checks/completed-reviews-378']:
    include_dir(rel)
for p in (R/'docs/reviews/v08/atlas-cold-364').iterdir():
    if p.name.startswith('phase2'):include_file(p)
include_file(R/'evidence/v08/atlas-cold-364/phase2-entry-read.json')
include_dir('evidence/v08/release-checks/install-376',exclude=('snyk-review.html','snyk-review-visible.txt'))
include_dir('evidence/v08/release-checks/completed-reviews-378',exclude=('stage.log','source-check.log','pages-build.log','commit.log','push.log','release-process.log','public-verification.log'))
scope={'paths':sorted(selected),'files':len(selected),'excluded':['all WIP369/371/374','mixed root361/364 logs','third-party Snyk HTML cache','running publication logs','unrelated existing worktree changes']}
(E/'stage-scope.json').write_text(json.dumps(scope,indent=2)+'\n')
selected.add((E/'stage-scope.json').relative_to(R).as_posix())
subprocess.run(['git','add','--',*sorted(selected)],cwd=R,check=True)
staged=subprocess.run(['git','diff','--cached','--name-only'],cwd=R,capture_output=True,text=True,check=True).stdout.splitlines()
assert set(staged)<=selected
(E/'stage-summary.txt').write_text(subprocess.run(['git','diff','--cached','--stat'],cwd=R,capture_output=True,text=True,check=True).stdout)
clean=A/'clean-checkout';assert not clean.exists();clean.mkdir()
subprocess.run(['git','checkout-index','--all','--prefix',str(clean)+'/'],cwd=R,check=True)
print(json.dumps({'selected':len(selected),'staged':len(staged),'cleanCheckout':str(clean)}),flush=True)
