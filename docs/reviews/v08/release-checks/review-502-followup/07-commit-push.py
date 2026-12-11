"""Commit the reviewed exact index and push main through the ordinary workflow."""
from pathlib import Path
import datetime,json,subprocess
root=Path.cwd();e=root/'evidence/v08/release-checks/review-502-followup';a=root/'.artifacts/review-502-followup/publication'
out=a/'07-normal-commit-push.json'
assert not out.exists(),'Observe the existing commit/push operation.'
def run(argv):return subprocess.run(argv,cwd=root,capture_output=True,timeout=600)
def git(*args):
 result=run(['git',*args]);assert result.returncode==0,result.stderr.decode(errors='replace')
 return result.stdout.decode().strip()
stage=json.loads((e/'06-scoped-stage.json').read_text());assert stage['passed']
assert git('branch','--show-current')=='main'
assert git('rev-parse','HEAD')==stage['parentCommit']
staged=sorted(x for x in git('diff','--cached','--name-only','-z').split('\0') if x)
assert staged==stage['stagedPaths']
unstaged=set(x for x in git('diff','--name-only','-z').split('\0') if x)
assert not unstaged.intersection(staged),'Read the changed release files before committing.'
message=a/'commit-message.txt'
message.write_text('Refine native Atlas and Kanso journeys with independent reviews\n\nPublish the actual product iterations, original-data comparisons, complete source overlays and independently attributed cold reviews. Update current case studies, landing images and discoverability text while retaining every earlier view, source decision and initial failure. Keep the shipping Skill 496 package unchanged.\n')
record={'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'parentCommit':stage['parentCommit'],'branch':'main','stagedCount':len(staged),'passed':False}
out.write_text(json.dumps(record,indent=2)+'\n')
commit=run(['git','commit','--file',str(message)]);(a/'commit.log').write_bytes(commit.stdout+commit.stderr)
record['commitExitCode']=commit.returncode
if commit.returncode==0:
 record['commit']=git('rev-parse','HEAD');record['commitUrl']='https://github.com/susuky/productive-ui/commit/'+record['commit']
out.write_text(json.dumps(record,indent=2)+'\n');assert commit.returncode==0,commit.stderr.decode(errors='replace')
push=run(['git','push','origin','main']);(a/'push.log').write_bytes(push.stdout+push.stderr)
record['pushExitCode']=push.returncode;record['finishedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat();record['passed']=push.returncode==0
out.write_text(json.dumps(record,indent=2)+'\n');print(json.dumps(record),flush=True)
assert push.returncode==0,push.stderr.decode(errors='replace')
