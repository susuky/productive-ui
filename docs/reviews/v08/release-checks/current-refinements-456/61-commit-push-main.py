"""Commit the reviewed scoped index and push main through the ordinary workflow."""
from pathlib import Path
import datetime,json,subprocess
root=Path.cwd();e=root/'evidence/v08/release-checks/current-refinements-456';a=root/'.artifacts/current-refinements-456/final-publication'
out=e/'61-normal-commit-push.json';assert not out.exists(),'Observe the existing commit/push operation.'
def run(args,timeout=600):return subprocess.run(args,cwd=root,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=timeout)
def git(*args):
    p=run(['git',*args]);assert p.returncode==0,p.stderr.decode(errors='replace');return p.stdout.decode().strip()
stage=json.loads((e/'60-scoped-stage.json').read_text());assert stage['passed']
assert git('branch','--show-current')=='main'
assert git('rev-parse','HEAD')==stage['parentCommit']
staged=sorted(x for x in git('diff','--cached','--name-only','-z').split('\0') if x)
assert staged==stage['stagedPaths']
unstaged=set(x for x in git('diff','--name-only','-z').split('\0') if x)
assert not unstaged.intersection(staged),'A staged release file changed after its exact diff was prepared.'
message=a/'commit-message.txt'
message.write_text('Publish complete native product refinements and Skill 496\n\nPublish the selected Atlas and Kanso sources, complete native preservation evidence, matching visual comparisons, and independently attributed review history. Update the landing and static case studies with the selected outputs. Ship the verified 68-file Skill 496 package and preserve original failures and earlier source decisions.\n')
record={'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'parentCommit':stage['parentCommit'],'branch':'main','stagedCount':len(staged),'passed':False}
out.write_text(json.dumps(record,indent=2)+'\n')
commit=run(['git','commit','--file',str(message)])
(a/'commit.log').write_bytes(commit.stdout+commit.stderr);record['commitExitCode']=commit.returncode
if commit.returncode==0:
    record['commit']=git('rev-parse','HEAD');record['commitUrl']='https://github.com/susuky/productive-ui/commit/'+record['commit']
out.write_text(json.dumps(record,indent=2)+'\n')
assert commit.returncode==0,commit.stderr.decode(errors='replace')
push=run(['git','push','origin','main'])
(a/'push.log').write_bytes(push.stdout+push.stderr);record['pushExitCode']=push.returncode
record['finishedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat();record['passed']=push.returncode==0
out.write_text(json.dumps(record,indent=2)+'\n')
print(json.dumps(record),flush=True)
assert push.returncode==0,push.stderr.decode(errors='replace')
