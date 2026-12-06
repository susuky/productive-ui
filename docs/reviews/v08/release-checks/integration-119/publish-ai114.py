"""Publish the completed append-only public discovery observation."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess
A=Path('/home/nvidia/ping/ai-discoverability');E=Path('/home/nvidia/ping/productive-ui/evidence/v08/release-checks/integration-119')
def run(args):return subprocess.run(args,cwd=A,capture_output=True,text=True)
assert run(['git','diff','--cached','--name-only']).stdout.strip()==''
check=run(['git','diff','--check']);(E/'ai114-diff-check.log').write_text(check.stdout+check.stderr);assert check.returncode==0
paths=['README.md','README.zh-TW.md','examples/productive-ui/README.md']
paths+=sorted(str(p.relative_to(A)) for p in (A/'examples/productive-ui/publication-114').rglob('*') if p.is_file())
stage=run(['git','add','-f','--',*paths]);assert stage.returncode==0,stage.stderr
staged=run(['git','diff','--cached','--name-only','-z']).stdout.split('\0');assert set(x for x in staged if x)<=set(paths)
commit=run(['git','commit','-m','Record published Productive UI discovery evidence for release 114'])
assert commit.returncode==0,commit.stdout+commit.stderr
revision=run(['git','rev-parse','HEAD']).stdout.strip()
push=run(['git','push','origin','HEAD:main'])
record={'at':datetime.now(timezone.utc).isoformat(),'repository':'https://github.com/susuky/ai-discoverability','commit':revision,'sourceProductiveUiCommit':'d724f3ccd43e3a7c57f68321a2dcc1beda29ef98','files':paths,'commitExitCode':commit.returncode,'commitOutput':commit.stdout+commit.stderr,'pushExitCode':push.returncode,'pushOutput':push.stdout+push.stderr}
(E/'ai114-git-publication.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print('AI114_PUBLISHED',revision,push.returncode,push.stdout,push.stderr,flush=True)
assert push.returncode==0
